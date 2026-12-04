// Real-browser test for Kaurivo scroll modules: loads a page, scrolls with real input
// (mouse wheel on desktop, CDP touch scroll gesture on mobile), and asserts the modules
// initialise, follow the scroll, do not overflow horizontally and degrade under reduced motion.
//
//   node engine/scroll/test/modules.test.mjs <page.html> [--shots DIR]
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
const { chromium, devices } = createRequire(import.meta.url)('playwright'); // global install: ESM import ignores NODE_PATH

const ROOT = fileURLToPath(new URL('../../../', import.meta.url));
const args = process.argv.slice(2);
const shotsDir = args.includes('--shots') ? args[args.indexOf('--shots') + 1] : null;
const pagePath = args.find((a, i) => !a.startsWith('--') && args[i - 1] !== '--shots') ;
const SAMPLES = [0, 0.25, 0.5, 0.75, 1];
const MIME = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.webp': 'image/webp', '.woff': 'font/woff', '.png': 'image/png', '.jpg': 'image/jpeg', '.json': 'application/json' };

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
if (shotsDir) await mkdir(shotsDir, { recursive: true });

const VIEWPORTS = {
  mobile: { ...devices['iPhone 13'], viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 },
  desktop: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 },
};

async function realScrollTo(page, cdp, mobile, targetY) {
  for (let i = 0; i < 30; i++) {
    // wait until queued input has landed (heavy WebGL frames delay wheel/touch scrolling)
    for (let y0 = -1, k = 0; k < 20; k++) { const y1 = await page.evaluate(() => scrollY); if (y1 === y0) break; y0 = y1; await page.waitForTimeout(80); }
    const delta = targetY - await page.evaluate(() => scrollY);
    if (Math.abs(delta) < 6) return;
    if (mobile) { // raw finger drag (synthesizeScrollGesture 'touch' does not scroll headless); hold still before lifting = no fling
      const dist = Math.max(-600, Math.min(600, delta)), from = dist > 0 ? 760 : 120;
      const touch = (type, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: 195, y }] });
      await touch('touchStart', from);
      for (let k = 1, n = Math.ceil(Math.abs(dist) / 20); k <= n; k++) { await touch('touchMove', from - dist * k / n); await page.waitForTimeout(16); }
      await page.waitForTimeout(150);
      await touch('touchEnd');
    } else {
      for (let left = delta; Math.abs(left) > 1;) { const step = Math.sign(left) * Math.min(Math.abs(left), 360); await page.mouse.wheel(0, step); left -= step; await page.waitForTimeout(16); }
    }
    await page.waitForTimeout(60);
  }
}

async function settle(page, i) {
  await page.waitForFunction(i => { const s = KaurivoScroll.scenes[i]; return Math.abs(s.target - s.p) < 0.002; }, i, { timeout: 4000 }).catch(() => {});
}

const browser = await chromium.launch();
for (const [name, opts] of Object.entries(VIEWPORTS)) {
  const ctx = await browser.newContext(opts);
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => m.type() === 'error' && errors.push(m.text()));
  page.on('response', r => r.status() >= 400 && errors.push(`${r.status()} ${r.url()}`));
  await page.goto(url, { waitUntil: 'load' });
  const cdp = await ctx.newCDPSession(page);
  const mobile = name === 'mobile';
  // a page without the scroll engine chose module 'none' (decision tree): nothing to test, not a failure
  if (!(await page.evaluate(() => !!window.KaurivoScroll))) { console.log('SKIP  page does not load the scroll engine (module "none")'); await browser.close(); process.exit(0); }
  const count = await page.evaluate(() => KaurivoScroll.scenes.length);
  check(count > 0, `${name}: ${count} scroll scene(s) initialised`);
  check(await page.evaluate(() => [...document.querySelectorAll('.k-pin')].every(e => e.classList.contains('k-pin--live'))), `${name}: every .k-pin is live`);
  check(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${name}: no horizontal overflow`);

  for (let i = 0; i < count; i++) {
    const geo = await page.evaluate(i => { const r = KaurivoScroll.scenes[i].root.getBoundingClientRect(); return { top: r.top + scrollY, len: r.height - innerHeight }; }, i);
    for (const p of SAMPLES) {
      await realScrollTo(page, cdp, mobile, Math.round(geo.top + p * geo.len));
      await settle(page, i);
      const st = await page.evaluate(i => { const s = KaurivoScroll.scenes[i];
        const cv = s.root.matches('[data-k-reveal]') ? s.root.querySelector('canvas') : null; let revealed = null;   // 2D reveal canvas only
        if (cv) { const d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; revealed = 0; for (let k = 3; k < d.length; k += 4 * 97) revealed += d[k] > 0; revealed /= d.length / (4 * 97); }
        return { p: s.p, active: s.root.querySelectorAll('[data-k-at].is-active').length, revealed,
          overflow: document.documentElement.scrollWidth > innerWidth }; }, i);
      check(Math.abs(st.p - p) < 0.06, `${name}: scene ${i} real scroll to ${p} -> p=${st.p.toFixed(3)}`);
      check(st.active > 0, `${name}: scene ${i} p=${p} has an active caption`);
      check(!st.overflow, `${name}: scene ${i} p=${p} no horizontal overflow`);
      if (st.revealed !== null && p >= 0.25) check(st.revealed > 0.02, `${name}: scene ${i} canvas revealed ${(st.revealed * 100).toFixed(1)}%`);
      if (st.revealed !== null && p === 0) check(st.revealed < 0.01, `${name}: scene ${i} canvas empty at start`);
      if (shotsDir) await page.screenshot({ path: join(shotsDir, `${name}-scene${i}-p${String(p).replace('.', '')}.png`) });
    }
  }

  // Mobile performance: frame times during a touch scroll with 4x CPU throttling (headless proxy, not a device).
  if (mobile && count) {
    await page.evaluate(() => scrollTo(0, 0));
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    await page.evaluate(() => { window.__frames = []; let t0 = performance.now(); (function f(t) { __frames.push(t - t0); t0 = t; if (__frames.length < 400) requestAnimationFrame(f); })(t0); });
    const geo = await page.evaluate(() => { const r = KaurivoScroll.scenes[0].root.getBoundingClientRect(); return r.top + scrollY + r.height * 0.6; });
    await realScrollTo(page, cdp, true, Math.round(geo));
    const frames = await page.evaluate(() => __frames.slice(2));
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
    const slow = frames.filter(f => f > 50).length, avg = frames.reduce((a, b) => a + b, 0) / frames.length;
    console.log(`INFO  mobile 4x CPU: ${frames.length} frames, avg ${avg.toFixed(1)} ms, >50 ms: ${slow}`);
    check(slow / frames.length < 0.1, `mobile: under 10% long frames while scrolling (4x CPU throttle)`);
  }
  check(errors.length === 0, `${name}: no console/page/network errors${errors.length ? ': ' + errors.join(' | ') : ''}`);
  await ctx.close();
}

// Reduced motion: static final state, everything readable, nothing pinned.
for (const [name, opts] of Object.entries(VIEWPORTS)) {
  const ctx = await browser.newContext({ ...opts, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  await page.goto(url, { waitUntil: 'load' });
  const r = await page.evaluate(() => ({
    roots: document.querySelectorAll('.k-pin').length,
    static: [...document.querySelectorAll('.k-pin')].every(e => e.classList.contains('k-pin--static')),
    hidden: [...document.querySelectorAll('.k-pin [data-k-at]')].filter(e => getComputedStyle(e).opacity !== '1').length,
    overflow: document.documentElement.scrollWidth > innerWidth }));
  check(r.roots > 0 && r.static, `${name} reduced-motion: all modules static`);
  check(r.hidden === 0, `${name} reduced-motion: all captions visible (${r.hidden} hidden)`);
  check(!r.overflow, `${name} reduced-motion: no horizontal overflow`);
  if (shotsDir) await page.screenshot({ path: join(shotsDir, `${name}-reduced.png`), fullPage: true });
  await ctx.close();
}
await browser.close();
server.close();
console.log(failures ? `\n${failures} check(s) failed` : '\nall checks passed');
process.exit(failures ? 1 : 0);
