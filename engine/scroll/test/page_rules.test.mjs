// Generic page rules for Kaurivo single-page sites whose views are switched by URL hash.
//   node engine/scroll/test/page_rules.test.mjs <page.html> <hash1> [hash2 ...]
// Per view, at 390x844 and 1440x900: clean console/network, self-hosted assets only, no horizontal overflow,
// calm first viewport (one CTA, one logo, readable text), one sticky element, no decorative numbering,
// scroll-up freedom. Over all views: at most one "not X but Y" contrast. Reduced motion: h1 visible.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
const { chromium, devices } = createRequire(import.meta.url)('playwright'); // global install: ESM import ignores NODE_PATH

const CONTRAST_RE = /\bei\b[^.!?]{0,80}\bvaan\b/gi;
const NUMBERING_RE = /^\s*0[1-9](\s|$)/;

// self-check of the two text patterns
assert.equal('Ei hinta vaan hyöty.'.match(CONTRAST_RE)?.length, 1);
assert.equal('Se ei ole nopea. Mutta se on vaan hyvä.'.match(CONTRAST_RE), null);
assert.equal('Ei tämä, ei tuo, vaan toinen. Ei se vaan tämä.'.match(CONTRAST_RE)?.length, 2);
assert.ok(NUMBERING_RE.test('01 Otsikko') && NUMBERING_RE.test(' 02') && NUMBERING_RE.test('09 asia'));
assert.ok(!NUMBERING_RE.test('10 asiaa') && !NUMBERING_RE.test('0') && !NUMBERING_RE.test('012') && !NUMBERING_RE.test('Vaihe 01'));

const ROOT = fileURLToPath(new URL('../../../', import.meta.url));
const [pagePath, ...hashes] = process.argv.slice(2);
if (!pagePath || !hashes.length) { console.error('usage: node page_rules.test.mjs <page.html> <hash1> [hash2 ...]'); process.exit(2); }
const MIME = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.webp': 'image/webp', '.woff': 'font/woff', '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg', '.json': 'application/json', '.svg': 'image/svg+xml' };
const server = createServer(async (req, res) => {
  const file = normalize(join(ROOT, decodeURIComponent(req.url.split('?')[0])));
  if (!file.startsWith(ROOT)) { res.writeHead(403).end(); return; }
  try { const body = await readFile(file); res.writeHead(200, { 'content-type': MIME[extname(file)] || 'application/octet-stream' }).end(body); }
  catch { res.writeHead(404).end(); }
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const host = `127.0.0.1:${server.address().port}`;
const base = `http://${host}/${pagePath}`;

let failures = 0;
const check = (ok, msg) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); if (!ok) failures++; };

// runs in the page: the displayed view element, or body when the page has no views
const inPage = {
  firstViewport() {
    const root = [...document.querySelectorAll('[data-view]')].find(v => getComputedStyle(v).display !== 'none') || document.body;
    const vw = innerWidth, vh = innerHeight;
    const shown = el => {
      const cs = getComputedStyle(el), r = el.getBoundingClientRect();
      return cs.visibility !== 'hidden' && cs.display !== 'none' && r.width > 0 && r.height > 0;
    };
    const inView = el => { const r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < vh && r.right > 0 && r.left < vw; };
    const eff = el => { let o = 1; for (let e = el; e; e = e.parentElement) o *= parseFloat(getComputedStyle(e).opacity); return o; };
    const label = el => `${el.tagName.toLowerCase()}${el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/)[0] : ''} "${(el.textContent || '').trim().slice(0, 30)}"`;
    const visible = sel => [...document.querySelectorAll(sel)].filter(el => shown(el) && inView(el));
    const faint = visible('h1,h2,p,li,a').map(el => [el, eff(el)]).filter(([, o]) => o < 0.4).map(([el, o]) => `${label(el)} opacity ${o.toFixed(2)}`);
    const stickyUp = el => { for (let p = el.parentElement; p && p !== root.parentElement; p = p.parentElement) if (getComputedStyle(p).position === 'sticky') return true; return false; };
    const sticky = [...root.querySelectorAll('*')].filter(el => shown(el) && getComputedStyle(el).position === 'sticky' && !stickyUp(el));
    return {
      ctas: visible('a.btn, button.btn, [data-cta]').map(label),
      logos: visible('[data-logo]').length,
      faint,
      sticky: sticky.map(label),
      overflow: Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) - innerWidth,
    };
  },
  numbering(reSrc) {
    const re = new RegExp(reSrc);
    const root = [...document.querySelectorAll('[data-view]')].find(v => getComputedStyle(v).display !== 'none') || document.body;
    return [...root.querySelectorAll('*')].filter(el => {
      const cs = getComputedStyle(el), r = el.getBoundingClientRect();
      if (cs.visibility === 'hidden' || r.width === 0 || r.height === 0) return false;
      const own = [...el.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join('');
      return re.test(own);
    }).map(el => (el.textContent || '').trim().slice(0, 30));
  },
  viewText() {
    const root = [...document.querySelectorAll('[data-view]')].find(v => getComputedStyle(v).display !== 'none') || document.body;
    return root.innerText;
  },
  h1State() {
    const h = [...document.querySelectorAll('h1')].find(el => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0; });
    if (!h) return null;
    let o = 1; for (let e = h; e; e = e.parentElement) o *= parseFloat(getComputedStyle(e).opacity);
    return { opacity: o, visibility: getComputedStyle(h).visibility };
  },
};

const browser = await chromium.launch();
const allText = [];
const sizes = {
  '390': { ...devices['iPhone 13'], viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 },
  '1440': { viewport: { width: 1440, height: 900 } },
};
for (const [w, opts] of Object.entries(sizes)) {
  for (const hash of hashes) {
    const tag = `${hash}@${w}`;
    const ctx = await browser.newContext(opts);
    const page = await ctx.newPage();
    const errors = [], foreign = [], bad = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => m.type() === 'error' && errors.push(m.text()));
    page.on('request', r => { const u = new URL(r.url()); if (/^https?:$/.test(u.protocol) && u.host !== host) foreign.push(u.host); });
    page.on('requestfailed', r => bad.push(`${r.url()} ${r.failure()?.errorText}`));
    page.on('response', r => { if (r.status() >= 400) bad.push(`${r.url()} ${r.status()}`); });
    await page.goto(`${base}#${hash}`, { waitUntil: 'load' });
    await page.waitForTimeout(600);
    await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(300);

    const fv = await page.evaluate(inPage.firstViewport);
    check(fv.ctas.length <= 1, `${tag} at most one CTA in first viewport (${fv.ctas.length}${fv.ctas.length ? ': ' + fv.ctas.join(' | ') : ''})`);
    check(fv.logos <= 1, `${tag} at most one logo in first viewport (${fv.logos})`);
    check(fv.faint.length === 0, `${tag} first-viewport text opacity >= 0.4${fv.faint.length ? ' - ' + fv.faint.join(' | ') : ''}`);
    check(fv.sticky.length <= 1, `${tag} at most one outermost sticky element (${fv.sticky.length}${fv.sticky.length ? ': ' + fv.sticky.join(' | ') : ''})`);
    check(fv.overflow <= 1, `${tag} no horizontal overflow at load (${fv.overflow}px)`);
    const nums = await page.evaluate(inPage.numbering, NUMBERING_RE.source);
    check(nums.length === 0, `${tag} no decorative numbering${nums.length ? ' - ' + nums.join(' | ') : ''}`);
    allText.push(await page.evaluate(inPage.viewText));

    // scroll-up freedom: wheel down, then back up
    await page.mouse.move(opts.viewport.width / 2, opts.viewport.height / 2);
    for (let i = 0; i < 25; i++) { await page.mouse.wheel(0, 100); await page.waitForTimeout(25); }
    await page.waitForTimeout(250);
    const down = await page.evaluate(() => scrollY);
    const ovf = await page.evaluate(() => Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) - innerWidth);
    for (let i = 0; i < 25; i++) { await page.mouse.wheel(0, -100); await page.waitForTimeout(25); }
    await page.waitForTimeout(500);
    const up = await page.evaluate(() => scrollY);
    check(up < 50, `${tag} scroll-up returns to top (down ${Math.round(down)} -> up ${Math.round(up)})`);
    check(ovf <= 1, `${tag} no horizontal overflow after scrolling (${ovf}px)`);

    check(errors.length === 0, `${tag} no console/page errors${errors.length ? ' - ' + errors.slice(0, 3).join(' | ') : ''}`);
    check(bad.length === 0, `${tag} no failed requests${bad.length ? ' - ' + bad.slice(0, 3).join(' | ') : ''}`);
    check(foreign.length === 0, `${tag} no request to a foreign host${foreign.length ? ' - ' + [...new Set(foreign)].join(', ') : ''}`);
    await ctx.close();
  }
}

const hits = allText.join('\n').match(CONTRAST_RE) || [];
check(hits.length <= 1, `at most one "ei ... vaan" contrast over all views (${hits.length}${hits.length ? ': ' + hits.join(' | ') : ''})`);

for (const hash of hashes) {
  const ctx = await browser.newContext({ ...sizes['390'], reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  await page.goto(`${base}#${hash}`, { waitUntil: 'load' });
  await page.waitForTimeout(500);
  const h1 = await page.evaluate(inPage.h1State);
  const ovf = await page.evaluate(() => Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) - innerWidth);
  check(!!h1 && h1.opacity === 1 && h1.visibility === 'visible', `reduced-motion ${hash}@390 h1 visible with opacity 1 (${h1 ? h1.opacity : 'no h1'})`);
  check(ovf <= 1, `reduced-motion ${hash}@390 no horizontal overflow (${ovf}px)`);
  await ctx.close();
}

await browser.close(); server.close();
console.log(failures ? `\n${failures} FAILED` : '\nALL PASS');
process.exit(failures ? 1 : 0);
