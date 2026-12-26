// Real-input test for the brand flight module (G). Generic: any page that mounts mountBrandFlight.
//   node engine/scroll/test/brand-flight.test.mjs <page.html> [--shots DIR]
// Checks: target hidden until arrival, star ends on the target's rect at the target's size, no layout
// shift, flight touches only transform/opacity, 4x-CPU mobile long frames < 10 %, plays once (scroll up,
// view switch), keys work after landing, resize mid-flight still lands on target, reduced motion skips.
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
const { chromium, devices } = createRequire(import.meta.url)('playwright');

const ROOT = fileURLToPath(new URL('../../../', import.meta.url));
const pagePath = process.argv[2]; const shots = process.argv.includes('--shots') ? process.argv[process.argv.indexOf('--shots') + 1] : null;
if (!pagePath) { console.error('usage: node brand-flight.test.mjs <page.html> [--shots DIR]'); process.exit(2); }
const MIME = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.woff2': 'font/woff2', '.svg': 'image/svg+xml' };
const server = createServer(async (req, res) => {
  const file = normalize(join(ROOT, decodeURIComponent(req.url.split('?')[0])));
  if (!file.startsWith(ROOT)) { res.writeHead(403).end(); return; }
  try { res.writeHead(200, { 'content-type': MIME[extname(file)] || 'application/octet-stream' }).end(await readFile(file)); } catch { res.writeHead(404).end(); }
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const url = `http://127.0.0.1:${server.address().port}/${pagePath}`;
let failures = 0; const check = (ok, msg) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); if (!ok) failures++; };

// Instrument before any page script: layout shifts, inline-style writes, frame times.
const INSTR = () => {
  window.__cls = 0; window.__styleProps = new Set(); window.__frames = [];
  new PerformanceObserver(l => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: 'layout-shift', buffered: true });
  // records are only stored during flight (cheap); the old/new diff runs once afterwards, so the
  // instrumentation does not eat the frame budget it is measuring
  window.__recs = []; const watch = () => new MutationObserver(ms => { if (window.__brandFlight?.phase !== 'flying' || window.__resizing) return;
    for (const m of ms) window.__recs.push([m.target, m.oldValue, m.target.getAttribute('style')]); })
    .observe(document.documentElement, { attributes: true, attributeOldValue: true, attributeFilter: ['style'], subtree: true });
  window.__diffStyles = () => { const a = document.createElement('i'), b = document.createElement('i');
    for (const [el, o, n] of window.__recs) { a.style.cssText = o || ''; b.style.cssText = n || '';
      for (const p of new Set([...a.style, ...b.style])) if (a.style.getPropertyValue(p) !== b.style.getPropertyValue(p)) window.__styleProps.add(`${p}@${(el.className?.baseVal ?? el.className) || el.tagName}`); } };
  document.readyState === 'loading' ? addEventListener('DOMContentLoaded', watch) : watch();
  let last = 0; const f = t => { if (window.__brandFlight?.phase === 'flying') { if (last) window.__frames.push(t - last); last = t; } else last = 0; requestAnimationFrame(f); }; requestAnimationFrame(f);
};
const state = p => p.evaluate(() => ({ ...window.__brandFlight, tgtOpacity: (() => { const e = document.querySelector('[data-bf-target]'); return e ? +getComputedStyle(e).opacity : null; })() }));
const waitPhase = (p, ph, ms = 8000) => p.waitForFunction(x => window.__brandFlight?.phase === x, ph, { timeout: ms });

const browser = await chromium.launch();
for (const [name, opts] of Object.entries({
  desktop: { viewport: { width: 1440, height: 900 } },
  mobile: { ...devices['iPhone 13'], viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 },
})) {
  const ctx = await browser.newContext(opts); await ctx.addInitScript(INSTR);
  const page = await ctx.newPage(); const errors = [];
  page.on('pageerror', e => errors.push(e.message)); page.on('console', m => m.type() === 'error' && errors.push(m.text()));
  const cdp = await ctx.newCDPSession(page);
  await page.goto(url, { waitUntil: 'load' }); await page.waitForTimeout(450);
  if (!(await page.evaluate(() => !!window.__brandFlight))) { console.log('SKIP  page does not mount brand-flight'); await browser.close(); server.close(); process.exit(0); }
  let s = await state(page);
  check(s.phase === 'idle', `${name}: waits for the first gesture (phase ${s.phase})`);
  check(s.tgtOpacity === 0, `${name}: target logo hidden before the star arrives (opacity ${s.tgtOpacity})`);
  if (shots) await page.screenshot({ path: `${shots}/bf-${name}-0.png` });
  if (name === 'mobile') { const t = (type, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: 200, y }] });
    await t('touchStart', 600); for (let k = 1; k <= 5; k++) await t('touchMove', 600 - k * 30); await t('touchEnd'); }
  else { await page.mouse.move(700, 500); await page.mouse.wheel(0, 120); }
  await waitPhase(page, 'flying', 2000).catch(() => {});
  check((await state(page)).phase === 'flying', `${name}: first gesture starts the flight`);
  if (name === 'desktop') {   // resize mid-flight: still lands on the (moved) target
    await page.waitForTimeout(900); await page.evaluate(() => { window.__resizing = true; }); await page.setViewportSize({ width: 1200, height: 860 }); await page.waitForTimeout(250); await page.evaluate(() => { window.__resizing = false; });
  }
  if (shots) for (const ms of [600, 1500]) { await page.waitForTimeout(ms === 600 ? 600 : 900); await page.screenshot({ path: `${shots}/bf-${name}-${ms}.png` }); }
  // last frame before landing: head and size against the target rect
  await page.waitForFunction(() => window.__brandFlight.t > .985 || window.__brandFlight.phase === 'landed', null, { timeout: 12000 });
  s = await state(page); await waitPhase(page, 'landed'); await page.waitForTimeout(900);
  const r = await page.evaluate(() => { const b = document.querySelector('[data-bf-target]').getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2, w: b.width }; });
  const dist = Math.hypot(s.head[0] - r.x, s.head[1] - r.y);
  check(dist <= 3, `${name}: flight path ends on the target rect centre (off by ${dist.toFixed(1)} px)`);
  check(Math.abs(s.headSize - r.w) <= Math.max(3, r.w * .15), `${name}: star arrives at the target's size (${s.headSize.toFixed(1)} vs ${r.w.toFixed(1)} px)`);
  s = await state(page);
  check(s.tgtOpacity === 1, `${name}: target logo visible after landing`);
  const m = await page.evaluate(() => (window.__diffStyles(), { cls: window.__cls, props: [...window.__styleProps], frames: window.__frames }));
  check(m.cls < 0.01, `${name}: no layout shift during intro (CLS ${m.cls.toFixed(4)})`);
  const bad = m.props.filter(p => !/^(transform|opacity|--[\w-]+)@/.test(p));   // resize-time writes are excluded (window.__resizing)
  check(bad.length === 0, `${name}: flight writes only transform/opacity (+custom props)${bad.length ? ' bad: ' + bad.join(', ') : ''}`);
  if (name === 'desktop') { const long = m.frames.filter(d => d > 25).length / Math.max(1, m.frames.length);
    check(long < 0.10, `desktop: long frames ${(long * 100).toFixed(1)} % of ${m.frames.length}`); }
  check(await page.evaluate(() => !document.querySelector('.bf-logo,.bf-cv,.bf-hint') && document.documentElement.style.overflow === ''), `${name}: intro layers removed, page scroll unlocked`);
  if (shots) await page.screenshot({ path: `${shots}/bf-${name}-landed.png` });
  if (name === 'desktop') {
    const y0 = await page.evaluate(() => scrollY); await page.keyboard.press('ArrowDown'); await page.keyboard.press('PageDown'); await page.waitForTimeout(700);
    check(await page.evaluate(() => scrollY) > y0, 'desktop: ArrowDown/PageDown scroll the page after landing (keys not swallowed)');
  }
  // plays once: scrolling back up and switching views do not bring it back
  await page.mouse.wheel(0, 1600); await page.waitForTimeout(400); await page.evaluate(() => scrollTo(0, 0)); await page.mouse.wheel(0, -400); await page.mouse.wheel(0, 200); await page.waitForTimeout(500);
  const links = await page.evaluate(() => [...document.querySelectorAll('a[href^="#"]')].map(a => a.getAttribute('href')).filter(h => h.length > 1));
  if (links.length) { await page.evaluate(h => { location.hash = h; }, links.find(h => h !== '#') ); await page.waitForTimeout(400); await page.evaluate(() => { location.hash = ''; }); await page.waitForTimeout(400); }
  check(await page.evaluate(() => window.__brandFlight.phase === 'landed' && !document.querySelector('.bf-logo,.bf-cv')), `${name}: plays only once (scroll up + view switch)`);
  check(errors.length === 0, `${name}: no console errors ${errors.join(' | ')}`);
  await ctx.close();
}
// Mobile 4x CPU frame budget: five fresh runs, median (a shared CI box is noisy; the 10 % limit stays).
{
  const runs = [];
  for (let k = 0; k < 5; k++) {
    const ctx = await browser.newContext({ ...devices['iPhone 13'], viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }); await ctx.addInitScript(INSTR);
    const page = await ctx.newPage(); const cdp = await ctx.newCDPSession(page);
    await page.goto(url, { waitUntil: 'load' }); await page.waitForTimeout(450); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    const t = (type, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: 200, y }] });
    await t('touchStart', 600); for (let i = 1; i <= 5; i++) await t('touchMove', 600 - i * 30); await t('touchEnd');
    await waitPhase(page, 'landed', 20000).catch(() => {});
    const f = await page.evaluate(() => window.__frames); runs.push(f.filter(d => d > 25).length / Math.max(1, f.length)); await ctx.close();
  }
  const med = [...runs].sort((a, b) => a - b)[2];
  check(med < 0.10, `mobile 4x CPU: long frames median ${(med * 100).toFixed(1)} % (runs ${runs.map(r => (r * 100).toFixed(0)).join('/')} %)`);
}
// Animation guide (5.12.2026): duration, velocity profile and arc, measured with a rAF sampler (no resize, own run per device).
for (const [name, opts, maxMs] of [['desktop', { viewport: { width: 1440, height: 900 } }, 2100], ['mobile', { ...devices['iPhone 13'], viewport: { width: 390, height: 844 } }, 1700]]) {
  const ctx = await browser.newContext(opts); const page = await ctx.newPage(); const cdp = await ctx.newCDPSession(page);
  await page.addInitScript(() => { window.__g0 = 0; window.__samples = []; window.__landedAt = 0;
    const g = () => { window.__g0 ||= performance.now(); }; addEventListener('wheel', g, true); addEventListener('touchmove', g, true); addEventListener('keydown', g, true);
    let lastT = -1; const f = () => { const b = window.__brandFlight; if (b) { if (b.phase === 'flying' && b.head && b.t !== lastT) { lastT = b.t; window.__samples.push([b.t, b.head[0], b.head[1]]); }
      if (b.phase === 'landed' && !window.__landedAt) window.__landedAt = performance.now(); } requestAnimationFrame(f); }; requestAnimationFrame(f); });
  await page.goto(url, { waitUntil: 'load' }); await page.waitForTimeout(450);
  if (name === 'mobile') { const t = (type, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: 200, y }] });
    await t('touchStart', 600); for (let k = 1; k <= 5; k++) await t('touchMove', 600 - k * 30); await t('touchEnd'); }
  else { await page.mouse.move(700, 500); await page.mouse.wheel(0, 120); }
  await waitPhase(page, 'landed', 6000).catch(() => {}); await page.waitForTimeout(100);
  const m = await page.evaluate(() => ({ ms: window.__landedAt - window.__g0, s: window.__samples, W: innerWidth, H: innerHeight, tg: window.__brandFlight.target }));
  check(m.ms > 0 && m.ms <= maxMs, `${name}: gesture to landed ${m.ms.toFixed(0)} ms (<= ${maxMs})`);
  const S = m.s, sp = []; for (let i = 1; i < S.length; i++) sp.push([S[i][0], Math.hypot(S[i][1] - S[i - 1][1], S[i][2] - S[i - 1][2])]);
  const peak = sp.reduce((a, b) => b[1] > a[1] ? b : a, [0, 0]), mid = sp.filter(([t]) => t >= .1 && t <= .85);
  check(peak[0] <= .4, `${name}: peak head speed ${peak[1].toFixed(1)} px/frame at t=${peak[0].toFixed(2)} (first 40 % of the flight)`);
  const slow = mid.filter(([, v]) => v < .3);
  check(mid.length > 10 && slow.length === 0, `${name}: no standstill t .1-.85 (min ${Math.min(...mid.map(x => x[1])).toFixed(2)} px/frame, ${mid.length} samples)`);
  const jumps = sp.filter(([, v], i) => i > 1 && v > 3 * sp[i - 1][1] && v > 8);
  check(jumps.length === 0, `${name}: no velocity jumps (${jumps.length})`);
  const x0 = m.W / 2, y0 = m.H / 2, dx = m.tg.x - x0, dy = m.tg.y - y0, L = Math.hypot(dx, dy);
  const dev = Math.max(...S.map(([, x, y]) => Math.abs((x - x0) * dy - (y - y0) * dx) / L));
  check(dev >= .08 * L, `${name}: path arcs ${dev.toFixed(0)} px = ${(100 * dev / L).toFixed(1)} % of start-end line (>= 8 %)`);
  await ctx.close();
}
// No input at all: the intro starts by itself (~1 s) and lands; the logo never stays and the hero is visible.
// Keyboard: Space starts it. Desktop 1200 (owner's width) and phone.
for (const [nm, op] of [['1200', { viewport: { width: 1200, height: 800 } }], ['phone', { ...devices['iPhone 13'] }]]) {
  const ctx = await browser.newContext(op); const page = await ctx.newPage(); await page.goto(url, { waitUntil: 'load' });
  if (!(await page.evaluate(() => !!window.__brandFlight && window.__brandFlight.phase !== 'skipped'))) { await ctx.close(); continue; }
  const ok = await page.waitForFunction(() => window.__brandFlight.phase === 'landed', null, { timeout: 4500 }).then(() => true).catch(() => false);
  await page.waitForTimeout(900);
  const r = await page.evaluate(() => ({ layers: !!document.querySelector('.bf-logo,.bf-cv,.bf-hint'), h1: (() => { const h = document.querySelector('h1'); if (!h) return 1; let o = 1; for (let e = h; e; e = e.parentElement) o *= +getComputedStyle(e).opacity; return o; })(), lock: document.documentElement.style.overflow }));
  check(ok && !r.layers && r.h1 > .9 && r.lock === '', `${nm}: without any input the intro starts itself and lands within 4.5 s, logo gone, hero visible (${JSON.stringify(r)})`);
  await ctx.close();
}
{
  const ctx = await browser.newContext({ viewport: { width: 1200, height: 800 } }); const page = await ctx.newPage(); await page.goto(url, { waitUntil: 'load' }); await page.waitForTimeout(300);
  if (await page.evaluate(() => window.__brandFlight?.phase === 'idle')) { await page.keyboard.press(' '); await page.waitForTimeout(150);
    check(await page.evaluate(() => window.__brandFlight.phase !== 'idle'), 'keyboard: Space starts the intro'); }
  await ctx.close();
}
// 6.12. owner: no replay in the same session; full K before the flight; content early; no crawling landing.
{
  const ctx = await browser.newContext({ viewport: { width: 1200, height: 800 } }); await ctx.addInitScript(() => {
    window.__t0 = performance.now(); window.__h1At = null; window.__tail = [];
    const tick = () => { const h = document.querySelector('h1'); if (h && window.__h1At === null) { let o = 1; for (let e = h; e; e = e.parentElement) o *= +getComputedStyle(e).opacity; const tw = document.createTreeWalker(h, NodeFilter.SHOW_TEXT); let n = tw.nextNode(); while (n && !n.textContent.trim()) n = tw.nextNode(); if (n && o > .9) { const rg = document.createRange(); rg.selectNodeContents(n); const q = rg.getClientRects()[0]; if (q && q.bottom > 0 && q.top < innerHeight) { const hit = document.elementFromPoint(q.left + Math.min(q.width / 2, 40), q.top + q.height / 2); if (hit && h.contains(hit) && !document.querySelector('.bf-logo,.bf-cv')) window.__h1At = performance.now() - window.__t0; } } }
      const S = window.__brandFlight; if (S && S.phase === 'flying' && S.head && S.target) window.__tail.push([performance.now(), Math.hypot(S.head[0] - S.target.x, S.head[1] - S.target.y)]); requestAnimationFrame(tick); }; requestAnimationFrame(tick); });
  const page = await ctx.newPage(); await page.goto(url, { waitUntil: 'load' });
  if (await page.evaluate(() => window.__brandFlight?.phase === 'idle')) {
    await page.waitForTimeout(900);
    const fill = await page.evaluate(() => Math.min(...[...document.querySelectorAll('.bf-logo path')].map(p => +getComputedStyle(p).fillOpacity)));
    check(fill >= .95, `1200: logo fully drawn and filled before the automatic flight (fill-opacity ${fill.toFixed(2)} at 0.9 s)`);
    await page.waitForFunction(() => window.__brandFlight.phase === 'landed', null, { timeout: 6000 }).catch(() => {}); await page.waitForTimeout(1200);
    const h1At = await page.evaluate(() => window.__h1At);
    check(h1At !== null && h1At <= 2600, `1200: without input the heading is readable by 2.6 s (${h1At === null ? 'never' : Math.round(h1At) + ' ms'})`);
    const tail = await page.evaluate(() => { const T = window.__tail; if (T.length < 3) return null; const d0 = Math.max(...T.map(x => x[1])), end = T[T.length - 1][0]; const enter = T.find(x => x[1] <= d0 * .03); return enter ? end - enter[0] : 0; });
    check(tail !== null && tail <= 250, `1200: landing does not crawl (final 3 % of the path in ${tail === null ? '?' : Math.round(tail)} ms, limit 250)`);
    // same session, back to the page: no replay, header logo and heading at once
    const links = await page.evaluate(() => [...document.querySelectorAll('a[href]')].map(a => a.href).filter(h => h.startsWith(location.origin) && !h.includes('#')));
    const here = page.url(); await page.goto(links.find(h => h.split('#')[0] !== here.split('#')[0]) || url, { waitUntil: 'load' }); await page.goto(url, { waitUntil: 'load' }); await page.waitForTimeout(500);
    const r = await page.evaluate(() => ({ ph: window.__brandFlight?.phase, layers: !!document.querySelector('.bf-logo,.bf-cv,.bf-hint'), tgt: (() => { const e = document.querySelector('[data-bf-target]'); return e ? +getComputedStyle(e).opacity : 1; })(), h1: window.__h1At }));
    check(r.ph !== 'idle' && r.ph !== 'flying' && !r.layers && r.tgt === 1 && r.h1 !== null && r.h1 <= 800, `1200: revisit in the same session does not replay the intro (${JSON.stringify(r)})`);
  }
  await ctx.close();
}
// Pressing any other control (e.g. a mobile menu button) before the flight ends the intro at once.
{
  const ctx = await browser.newContext({ ...devices['iPhone 13'], viewport: { width: 390, height: 844 } }); const page = await ctx.newPage();
  await page.goto(url, { waitUntil: 'load' }); await page.waitForTimeout(450);
  const sel = await page.evaluate(() => { const b = [...document.querySelectorAll('button, a')].find(e => !e.classList.contains('bf-hint') && e.getBoundingClientRect().width > 0 && getComputedStyle(e).visibility !== 'hidden'); if (!b) return null; b.setAttribute('data-bf-probe', ''); return '[data-bf-probe]'; });
  if (sel) { await page.tap(sel).catch(() => {}); await page.waitForTimeout(300);
    check(await page.evaluate(() => window.__brandFlight.phase === 'landed' && !document.querySelector('.bf-logo,.bf-cv,.bf-hint')), 'pressing another control before the flight ends the intro (menu never covered)'); }
  await ctx.close();
}
// Navigation mid-flight finishes the intro at once (never blocks the menu).
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } }); const page = await ctx.newPage();
  await page.goto(url, { waitUntil: 'load' }); await page.waitForTimeout(450); await page.mouse.move(700, 500); await page.mouse.wheel(0, 120);
  await page.waitForTimeout(500); const h = await page.evaluate(() => [...document.querySelectorAll('nav a[href^="#"], a[href^="#"]')].map(a => a.getAttribute('href')).find(h => h.length > 1 && h !== '#etusivu'));
  if (h) { await page.evaluate(x => { location.hash = x; }, h); await page.waitForTimeout(300);
    check(await page.evaluate(() => window.__brandFlight.phase === 'landed' && document.documentElement.style.overflow === ''), `navigation to ${h} mid-flight ends the intro at once`); }
  await ctx.close();
}
// Reduced motion: nothing flies, target and page content visible immediately.
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' }); const page = await ctx.newPage();
  await page.goto(url, { waitUntil: 'load' }); await page.waitForTimeout(600);
  const r = await page.evaluate(() => ({ ph: window.__brandFlight?.phase, layers: !!document.querySelector('.bf-logo,.bf-cv,.bf-hint'), h1: +getComputedStyle(document.querySelector('h1')).opacity,
    tgt: (() => { const e = document.querySelector('[data-bf-target]'); return e ? +getComputedStyle(e).opacity : 1; })() }));
  check(r.ph === 'skipped' && !r.layers && r.tgt === 1 && r.h1 > .9, `reduced-motion: skipped, no layers, target and h1 visible (${JSON.stringify(r)})`);
  await ctx.close();
}
await browser.close(); server.close();
console.log(failures ? `\n${failures} check(s) failed` : '\nall checks passed');
process.exit(failures ? 1 : 0);
