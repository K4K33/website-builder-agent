// First-load weight and image-ready reveals (owner 11.12.2026, kierros 4: "animaatio ei toiminut ensimmäisellä kerralla").
//   node engine/scroll/test/load.test.mjs <site>/index.html page.html [page.html ...]
// Each page is loaded like a first visitor on a slow phone: 390x844, 150 ms RTT, 1.6 Mbps down, 4x CPU, cache off,
// arriving from outside the site (the intro runs). The visitor starts scrolling 300 ms after load, a screen every 450 ms.
// - first load (everything fetched before the first scroll) <= FIRST_KB; every image file <= IMG_KB
// - no [data-xp] element gets xp-in while an image inside it is not loaded (no empty frame rising)
// - the intro must not hold back scrolled content: the first reveal comes <= 1200 ms after the first scroll,
//   and after scrolling to the end every [data-xp] element is revealed
// --record writes build/<slug>/measure.json (first-load kB and load-event seconds per page, same conditions) for a
// "Mitattu" proof block (proof.test P1). Without --record an existing snapshot must still hold: kB within ±3 %, load
// within ±35 % (load time varies run to run), else FAIL until re-recorded (owner 16.12.2026, kierros 12 B).
// Limits from the measurement 11.12.: index first load 297 KB, largest image 148 KB; the limits leave ~1.5x room for the
// first view and stop one uncompressed photo (a 1440 px webp at good quality is 80-150 KB).
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, extname, join, normalize } from 'node:path';
const { chromium } = createRequire(import.meta.url)('playwright');

export const FIRST_KB = 450, IMG_KB = 160;
const record = process.argv.includes('--record');
const [home, ...pages] = process.argv.slice(2).filter(a => !a.startsWith('--'));
if (!home || !pages.length) { console.error('usage: node load.test.mjs <site/index.html> <page.html> [...]'); process.exit(2); }
const site = dirname(home), mfile = join(dirname(site), 'measure.json');
const snap = existsSync(mfile) ? JSON.parse(readFileSync(mfile, 'utf8')) : null, rec = { pages: {} };
const MIME = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.avif': 'image/avif', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.json': 'application/json', '.mp4': 'video/mp4' };
const server = createServer(async (req, res) => {
  const f = normalize(join(site, decodeURIComponent(req.url.split('?')[0])));
  if (!f.startsWith(normalize(site))) { res.writeHead(403); return res.end(); }
  try { const d = await readFile(f); res.writeHead(200, { 'content-type': MIME[extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' }); res.end(d); }
  catch { res.writeHead(404); res.end(); }
}).listen(0);
const port = server.address().port;
let failures = 0;
const check = (ok, msg) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); if (!ok) failures++; };

const browser = await chromium.launch();
for (const pg of pages) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } }), p = await ctx.newPage(), c = await ctx.newCDPSession(p);
  await c.send('Network.enable'); await c.send('Network.setCacheDisabled', { cacheDisabled: true });
  await c.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 1638400 / 8, uploadThroughput: 675000 / 8 });
  await c.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  const done = [], url = {}; c.on('Network.responseReceived', e => { url[e.requestId] = e.response.url; }); c.on('Network.loadingFinished', e => done.push(e));
  await p.addInitScript(() => {
    window.__log = [];
    const mo = new MutationObserver(ms => { for (const m of ms) { const e = m.target; if (!e.classList?.contains('xp-in') || e.__l || !e.hasAttribute('data-xp')) continue; e.__l = 1;
      const imgs = (e.tagName === 'IMG' ? [e] : [...e.querySelectorAll('img')]).filter(i => i.getClientRects().length);
      window.__log.push({ t: performance.now(), el: e.id || String(e.className).split(' ')[0] || e.tagName, notReady: imgs.filter(i => !(i.complete && i.naturalWidth)).map(i => (i.currentSrc || i.src).split('/').pop()) }); } });
    addEventListener('DOMContentLoaded', () => mo.observe(document.documentElement, { subtree: true, attributes: true, attributeFilter: ['class'] }));
  });
  await p.goto(`http://localhost:${port}/${pg}?intro=1`, { waitUntil: 'load', timeout: 120000 });
  const first = done.reduce((a, r) => a + r.encodedDataLength, 0);
  const kb = Math.round(first / 1024), loadS = Math.round(await p.evaluate(() => performance.getEntriesByType('navigation')[0].loadEventEnd) / 100) / 10;
  const key = pg.replace(/\.html$/, ''), old = snap?.pages?.[key];
  rec.pages[key] = { kb, load_s: loadS };
  if (old && !record) check(Math.abs(kb - old.kb) <= old.kb * .03 && Math.abs(loadS - old.load_s) <= old.load_s * .35,
    `${pg}: measure.json snapshot still holds (now ${kb} kB, ${loadS} s; recorded ${old.kb} kB, ${old.load_s} s; re-run with --record after changes)`);
  await p.waitForTimeout(300);
  const t0 = await p.evaluate(() => performance.now()), sh = await p.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 300; y < sh + 844; y += 675) { await p.evaluate(y => scrollTo(0, y), y); await p.waitForTimeout(450); }
  await p.waitForTimeout(3000);
  const log = await p.evaluate(() => window.__log), left = await p.evaluate(() => [...document.querySelectorAll('[data-xp]:not(.xp-in)')].map(e => e.id || String(e.className).split(' ')[0] || e.tagName));
  const imgs = await p.evaluate(() => performance.getEntriesByType('resource').filter(r => /\.(webp|jpe?g|png|avif)(\?|$)/.test(r.name)).map(r => ({ n: r.name.split('/').pop(), kb: r.encodedBodySize / 1024 })));
  check(first / 1024 <= FIRST_KB, `${pg}: first load ${Math.round(first / 1024)} KB <= ${FIRST_KB} KB`);
  const big = imgs.filter(i => i.kb > IMG_KB);
  check(!big.length, `${pg}: every image <= ${IMG_KB} KB${big.length ? ' — ' + big.map(i => `${i.n} ${Math.round(i.kb)} KB`).join(', ') : ''}`);
  const early = log.filter(r => r.notReady.length);
  check(!early.length, `${pg}: no reveal before its image is loaded${early.length ? ' — ' + early.map(r => `${r.el} (${r.notReady.join(',')})`).join('; ') : ''}`);
  const after = log.filter(r => r.t > t0).map(r => r.t - t0), firstReveal = after.length ? Math.round(Math.min(...after)) : null;
  if (log.length) check(firstReveal !== null && firstReveal <= 1200, `${pg}: first reveal ${firstReveal} ms after the first scroll (<= 1200 ms, the intro does not hold content back)`);
  check(!left.length, `${pg}: every [data-xp] revealed after scrolling to the end${left.length ? ' — left: ' + left.join(', ') : ''}`);
  await ctx.close();
}
await browser.close(); server.close();
if (record) { writeFileSync(mfile, JSON.stringify({ at: new Date().toISOString().slice(0, 10), conditions: '390x844, 150 ms RTT, 1.6 Mbit/s, CPU 4x, cache off, intro on', ...rec }, null, 1) + '\n'); console.log('recorded ' + mfile); }
console.log(failures ? `\n${failures} FAIL` : '\nALL PASS');
process.exit(failures ? 1 : 0);
