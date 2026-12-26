// Rule test for the procedural 3D build (module C), sampled through the whole timeline:
//  - demolition: pieces vanish in place, top rows before lower rows (never falling: only scale changes)
//  - tiling: a tile only appears where its row's mortar already is, rows in order
//  - fixtures: carried low, lifted to the laser line, pushed to the wall only after the lift, laser on while lifting
//  - reduced motion: static final state; no WebGL: poster + captions, no page errors
//   node docs/animation-examples/bathroom/realtime-3d/build3d.test.mjs [page=demos/c-kylpyhuone/index.html]
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright'); // global install: ESM import ignores NODE_PATH

const ROOT = fileURLToPath(new URL('../../../../', import.meta.url));
const pagePath = process.argv[2] || 'demos/c-kylpyhuone/index.html';
const MIME = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.webp': 'image/webp', '.woff': 'font/woff', '.png': 'image/png' };
const server = createServer(async (req, res) => {
  const file = normalize(join(ROOT, decodeURIComponent(req.url.split('?')[0])));
  if (!file.startsWith(ROOT)) { res.writeHead(403).end(); return; }
  try { res.writeHead(200, { 'content-type': MIME[extname(file)] || 'application/octet-stream' }).end(await readFile(file)); }
  catch { res.writeHead(404).end(); }
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const url = `http://127.0.0.1:${server.address().port}/${pagePath}`;
let failures = 0;
const check = (ok, msg) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); if (!ok) failures++; };

const browser = await chromium.launch();
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('response', r => r.status() >= 400 && errors.push(`${r.status()} ${r.url()}`));
  await page.goto(url, { waitUntil: 'load' });
  await page.waitForFunction(() => document.querySelector('[data-k-build3d]').__k3d, null, { timeout: 15000 });
  check(await page.evaluate(() => document.querySelector('[data-k-build3d]').classList.contains('k-build3d--gl')), 'WebGL scene mounted');
  const samples = await page.evaluate(() => {
    const room = document.querySelector('[data-k-build3d]').__k3d, out = [];
    for (let t = 0; t <= 1.0001; t += 0.005) { room.apply(t); out.push(room.debug()); }
    return out;
  });
  let topDown = true, mortarFirst = true, rowOrder = true, liftBeforePush = true, laserWhileLift = true, carriedLow = true, end = samples[samples.length - 1];
  for (const d of samples) {
    d.old.slice(0, 2).forEach(cells => {   // walls: a gone tile in row r => every tile in higher rows is gone
      const lowestGone = Math.min(...cells.filter(c => c.gone).map(c => c.row));
      if (cells.some(c => !c.gone && c.row > lowestGone)) topDown = false;
    });
    d.tiling.forEach(L => { const { mortar, tiles } = L;
      tiles.forEach(c => {
        if (c.k <= 0) return;
        const m = mortar.find(r => r.row === c.row);
        if (m.k * c.U < c.a + c.w / 2 - 1e-3) mortarFirst = false;   // tile right edge must be on spread mortar
      });
      const order = row => L.farFirst ? L.rows - 1 - row : row;   // walls bottom-up, floor from the far wall
      const started = tiles.filter(c => c.k > 0).map(c => order(c.row)), waiting = tiles.filter(c => c.k <= 0).map(c => order(c.row));
      if (started.length && waiting.length && Math.max(...started) > Math.min(...waiting)) rowOrder = false;
    });
    d.fixtures.forEach(f => {
      if (f.k > 0 && f.k < 0.4 && Math.abs(f.y + 0.3) > 0.02) carriedLow = false;
      if (f.z < 0.349 && f.k > 0 && f.k < 1 && f.y < -1e-3) liftBeforePush = false;
      if (f.k > 0.45 && f.k < 0.7 && f.laser <= 0) laserWhileLift = false;
    });
  }
  check(topDown, 'demolition: wall pieces vanish top rows first (no gone tile below a remaining one)');
  check(mortarFirst, 'tiling: every tile sits on mortar already spread in its row');
  check(rowOrder, 'tiling: rows are laid in order (walls bottom-up, floor far-to-near)');
  check(carriedLow, 'fixtures: carried in below their mount height');
  check(liftBeforePush, 'fixtures: pushed to the wall only after reaching the laser line');
  check(laserWhileLift, 'fixtures: laser line visible while lifting');
  check(end.old.every(L => L.every(c => c.gone)) && end.tiling.every(L => L.tiles.every(c => c.k >= 1)) && end.fixtures.every(f => f.k >= 1 && Math.abs(f.z) < 1e-6 && f.laser === 0),
    'end state: all old tiles gone, all new tiles placed, fixtures on the wall, lasers off');
  check(errors.length === 0, `no page/network errors ${errors.join(' | ')}`);
  await page.close();
}
{ // reduced motion: static final frame, captions readable
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
  await page.goto(url, { waitUntil: 'load' });
  await page.waitForFunction(() => document.querySelector('[data-k-build3d]').__k3d, null, { timeout: 15000 });
  const r = await page.evaluate(() => { const el = document.querySelector('[data-k-build3d]'), d = el.__k3d.debug();
    return { stat: el.classList.contains('k-pin--static'), t: d.t, hidden: [...el.querySelectorAll('[data-k-at]')].filter(e => getComputedStyle(e).opacity !== '1').length,
      overflow: document.documentElement.scrollWidth > innerWidth }; });
  check(r.stat && r.t === 1, 'reduced motion: static, final state rendered');
  check(r.hidden === 0 && !r.overflow, 'reduced motion: all captions visible, no horizontal overflow');
  await page.close();
}
await browser.close();
{ // no WebGL: poster instead of the canvas, captions still there
  const b = await chromium.launch({ args: ['--disable-webgl', '--disable-3d-apis'] });
  const page = await b.newPage({ viewport: { width: 1440, height: 900 } });
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.goto(url, { waitUntil: 'load' }); await page.waitForTimeout(800);
  const r = await page.evaluate(() => { const el = document.querySelector('[data-k-build3d]'), poster = el.querySelector('.k-build3d__poster');
    return { nogl: el.classList.contains('k-build3d--nogl'), posterShown: getComputedStyle(poster).display !== 'none' && poster.naturalWidth > 0, captions: el.querySelectorAll('[data-k-at]').length }; });
  check(r.nogl && r.posterShown && r.captions > 0, 'no WebGL: poster shown, captions in the DOM');
  check(errors.length === 0, `no WebGL: no uncaught errors ${errors.join(' | ')}`);
  await b.close();
}
server.close();
console.log(failures ? `\n${failures} check(s) failed` : '\nall checks passed');
process.exit(failures ? 1 : 0);
