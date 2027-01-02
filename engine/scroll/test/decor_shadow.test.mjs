// Decorative shadow gate (owner 17.12.2026, kierros 13 A2): no soft shadows, glows or blurred gradient backgrounds.
//   node engine/scroll/test/decor_shadow.test.mjs <site/index.html> <page.html> [...] [--widths 390,1440]
// F1 rendered  no element has a computed box-shadow, text-shadow or filter drop-shadow with blur > 0, no filter/backdrop-filter blur(),
//              and no radial-gradient background (a soft glow behind a picture, frame or block). Judged at each width.
// F2 states    the same for every stylesheet rule, so :hover/:active/open states cannot bring a glow back. Rules whose selector
//              is a focus state (:focus, :focus-visible, :focus-within) are exempt: the focus ring is functional.
// Allowed: zero-blur shadows (focus ring, underline/accent bar as inset 0 -2px, 1 px hairline ring). Separation comes from the base colour.
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');

const args = process.argv.slice(2);
const wi = args.indexOf('--widths'), widths = wi >= 0 ? args.splice(wi, 2)[1].split(',').map(Number) : [390, 1440];
const [home, ...pages] = args;
if (!home || !pages.length) { console.error('usage: node decor_shadow.test.mjs <site/index.html> <page.html> [...] [--widths ...]'); process.exit(2); }
const site = resolve(dirname(home));
let failures = 0;
const check = (ok, msg) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); if (!ok) failures++; };

function scan() {
  // blur of each shadow layer: the 3rd length once colours, functions and 'inset' are removed
  const strip = v => { let s = v, o; do { o = s; s = s.replace(/\b[a-z-]+\([^()]*\)/gi, m => /^drop-shadow|^blur/i.test(m) ? m : ' '); } while (s !== o); return s; };
  const layers = v => strip(v).split(',');
  const len = t => /^-?[\d.]+(px|em|rem|vw|vh)?$/.test(t) ? parseFloat(t) : null;
  const shadowBlur = v => !v || v === 'none' ? 0 : Math.max(0, ...layers(v).map(l => { const n = l.trim().split(/\s+/).map(len).filter(x => x !== null); return n[2] || 0; }));
  const filterBlur = v => { if (!v || v === 'none') return 0; let m = 0; for (const f of v.matchAll(/drop-shadow\(((?:[^()]|\([^()]*\))*)\)/g)) { const n = strip(f[1]).trim().split(/\s+/).map(len).filter(x => x !== null); m = Math.max(m, n[2] || 0); } for (const f of v.matchAll(/blur\(([^)]*)\)/g)) m = Math.max(m, parseFloat(f[1]) || 0); return m; };
  const name = e => `${e.tagName.toLowerCase()}${e.id ? '#' + e.id : ''}${e.classList.length ? '.' + [...e.classList].slice(0, 3).join('.') : ''}`;
  const bad = (st, where) => { const out = [];
    const b = shadowBlur(st.boxShadow), t = shadowBlur(st.textShadow), f = Math.max(filterBlur(st.filter), filterBlur(st.backdropFilter || st.webkitBackdropFilter));
    if (b > 0) out.push(`${where} box-shadow blur ${b}px`); if (t > 0) out.push(`${where} text-shadow blur ${t}px`); if (f > 0) out.push(`${where} filter blur ${f}px`);
    if (/radial-gradient/.test(st.backgroundImage || st.background || '')) out.push(`${where} radial-gradient background`);
    return out; };
  const rendered = [];
  for (const e of document.querySelectorAll('body, body *')) {
    for (const pseudo of [null, '::before', '::after']) { const st = getComputedStyle(e, pseudo); if (pseudo && st.content === 'none') continue; rendered.push(...bad(st, name(e) + (pseudo || ''))); }
  }
  const rules = [], FOCUS = /:focus/;
  const walk = list => { for (const r of list) { if (r.cssRules && !r.selectorText) walk(r.cssRules); else if (r.style && r.selectorText && !FOCUS.test(r.selectorText)) rules.push(...bad(r.style, `rule "${r.selectorText.slice(0, 70)}"`)); } };
  for (const s of document.styleSheets) { try { walk(s.cssRules); } catch { /* cross-origin sheet */ } }
  return { rendered: [...new Set(rendered)], rules: [...new Set(rules)] };
}

const browser = await chromium.launch();
for (const page of pages) {
  const url = pathToFileURL(join(site, page)).href;
  let rulesDone = false;
  for (const w of widths) {
    const p = await browser.newPage({ viewport: { width: w, height: 900 } });
    await p.goto(url); await p.waitForTimeout(400);
    const r = await p.evaluate(scan);
    check(!r.rendered.length, `F1 rendered: ${page}@${w}: no blurred shadow, glow or radial-gradient${r.rendered.length ? ' – ' + r.rendered.slice(0, 8).join('; ') : ''}`);
    if (!rulesDone) { rulesDone = true; check(!r.rules.length, `F2 states: ${page}: no stylesheet rule (hover/open states included, focus exempt) adds one${r.rules.length ? ' – ' + r.rules.slice(0, 8).join('; ') : ''}`); }
    await p.close();
  }
}
await browser.close();
console.log(failures ? `\n${failures} FAILED` : '\nALL PASS'); process.exit(failures ? 1 : 0);
