// Real-input test for the drag compare module (F). Edge drags stop 0.5 % inside: touch points are rounded to whole px.: mouse drag, finger drag (CDP touch events),
// keyboard, pixel check at 0/25/50/75/100 %, vertical page scroll still works on touch, no-JS
// and reduced-motion fallbacks.
//   node engine/scroll/test/compare.test.mjs <page.html>
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
const { chromium, devices } = createRequire(import.meta.url)('playwright'); // global install: ESM import ignores NODE_PATH

const ROOT = fileURLToPath(new URL('../../../', import.meta.url));
const pagePath = process.argv[2];
if (!pagePath) { console.error('usage: node compare.test.mjs <page.html>'); process.exit(2); }
const MIME = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.webp': 'image/webp', '.woff': 'font/woff' };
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
for (const [name, opts] of Object.entries({
  desktop: { viewport: { width: 1440, height: 900 } },
  mobile: { ...devices['iPhone 13'], viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 },
})) {
  const ctx = await browser.newContext(opts);
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => m.type() === 'error' && errors.push(m.text()));
  await page.goto(url, { waitUntil: 'load' });
  const cdp = await ctx.newCDPSession(page);
  const frame = page.locator('.k-cmp__frame').first();
  await frame.scrollIntoViewIfNeeded();
  await page.waitForTimeout(200);
  const box = await frame.boundingBox();
  const val = () => page.locator('.k-cmp__handle').first().getAttribute('aria-valuenow').then(Number);
  const y = box.y + box.height * 0.3;                         // wall between the windows: before != after here
  const probe = () => page.screenshot({ clip: { x: box.x + box.width * 0.5 - 3, y: y - 3, width: 6, height: 6 } });

  const drag = async (fromF, toF) => {
    const x0 = box.x + box.width * fromF, x1 = box.x + box.width * toF;
    if (name === 'mobile') {
      const t = (type, x) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
      await t('touchStart', x0);
      for (let k = 1; k <= 12; k++) { await t('touchMove', x0 + (x1 - x0) * k / 12); await page.waitForTimeout(16); }
      await t('touchEnd');
    } else {
      await page.mouse.move(x0, y); await page.mouse.down();
      await page.mouse.move(x1, y, { steps: 12 }); await page.mouse.up();
    }
    await page.waitForTimeout(80);
  };

  await drag(0.5, 0.995); const shotBefore = await probe(); check(await val() >= 99, `${name}: drag to right edge -> ${await val()}`);
  await drag(0.995, 0.005); const shotAfter = await probe(); check(await val() <= 1, `${name}: drag to left edge -> ${await val()}`);
  check(!shotBefore.equals(shotAfter), `${name}: probe pixels differ between before and after`);
  for (const f of [0.25, 0.5, 0.75]) {
    await drag(0.005, f);
    const v = await val(), shot = await probe();
    check(Math.abs(v - f * 100) <= 2, `${name}: drag 0 -> ${f * 100}% gives ${v}`);
    // probe sits at 50 %: handle left of it shows AFTER there, right of it shows BEFORE
    if (f !== 0.5) check(shot.equals(f < 0.5 ? shotAfter : shotBefore), `${name}: at ${f * 100}% the 50% probe shows ${f < 0.5 ? 'after' : 'before'} pixels`);
  }
  check(await page.evaluate(() => getComputedStyle(document.querySelector('.k-cmp__after')).opacity === '1'), `${name}: after layer is clipped, not faded (opacity 1)`);

  if (name === 'mobile') {   // vertical swipe on the image must scroll the page, not get trapped
    const v0 = await val(), y0 = await page.evaluate(() => scrollY);
    const t = (type, yy) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: box.x + box.width * 0.6, y: yy }] });
    // finger moves down = page scrolls up (always possible here; the section sits near the page end)
    await t('touchStart', y - 60); for (let k = 1; k <= 10; k++) { await t('touchMove', y - 60 + k * 15); await page.waitForTimeout(16); } await t('touchEnd');
    await page.waitForTimeout(300);
    check(y0 - await page.evaluate(() => scrollY) > 50, `mobile: vertical swipe on image scrolls the page (${y0} -> ${await page.evaluate(() => scrollY)})`);
    check(Math.abs(await val() - v0) <= 3, `mobile: vertical swipe does not move the handle much (${v0} -> ${await val()})`);
  } else {
    await page.locator('.k-cmp__handle').first().focus();
    await page.keyboard.press('Home'); check(await val() === 0, 'desktop: Home -> 0');
    await page.keyboard.press('ArrowRight'); check(await val() === 2, 'desktop: ArrowRight -> 2');
    await page.keyboard.press('PageUp'); check(await val() === 12, 'desktop: PageUp -> 12');
    await page.keyboard.press('End'); check(await val() === 100, 'desktop: End -> 100');
  }
  check(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${name}: no horizontal overflow`);
  check(errors.length === 0, `${name}: no console errors ${errors.join(' | ')}`);
  await ctx.close();
}

// Reduced motion: comparison still works (it is user-driven), nothing animates on its own.
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  const page = await ctx.newPage(); await page.goto(url, { waitUntil: 'load' });
  check(await page.evaluate(() => document.querySelector('.k-cmp').classList.contains('k-cmp--live') && getComputedStyle(document.querySelector('.k-cmp__grip')).transitionDuration === '0s'),
    'reduced-motion: compare live, grip transition off');
  await ctx.close();
}
// No JS: both photos visible side by side, labels in flow.
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, javaScriptEnabled: false });
  const page = await ctx.newPage(); await page.goto(url, { waitUntil: 'load' });
  const r = await page.evaluate(() => { const [a, b] = document.querySelectorAll('.k-cmp img'); const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
    return { side: ra.right <= rb.left + 1, handle: getComputedStyle(document.querySelector('.k-cmp__handle')).display }; });
  check(r.side && r.handle === 'none', 'no-JS: before and after side by side, no handle');
  await ctx.close();
}
await browser.close(); server.close();
console.log(failures ? `\n${failures} check(s) failed` : '\nall checks passed');
process.exit(failures ? 1 : 0);
