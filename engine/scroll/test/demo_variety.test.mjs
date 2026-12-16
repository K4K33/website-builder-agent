// Demo variety gate (owner 16.12.2026, kierros 12): the example demos are each their own company, not one template recoloured.
//   node engine/scroll/test/demo_variety.test.mjs <site/index.html>        (judges every demot/*.html, >= 2 needed)
// V1 palette   page background colours differ pairwise by CIE76 ΔE > 15 (body background, 1440x900).
// V2 type      the first font family of the h1 differs pairwise.
// V3 hero      the hero's data-hero code (first [data-hero] in <main>) exists and differs pairwise.
// V4 one       exactly one [data-demo-interaction="<what it does>"] (>= 3 words) per demo, holding a keyboard-focusable control
//              (button, input, select, a[href], [tabindex>=0], [role=slider][tabindex]).
// V5 static    with JavaScript off the interaction still shows content (text or a loaded picture), so it reads without motion.
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { readdirSync, existsSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');

const home = process.argv[2];
if (!home) { console.error('usage: node demo_variety.test.mjs <site/index.html>'); process.exit(2); }
const dir = join(resolve(dirname(home)), 'demot');
const demos = existsSync(dir) ? readdirSync(dir).filter(f => f.endsWith('.html')).sort() : [];
let failures = 0;
const check = (ok, msg) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); if (!ok) failures++; };
check(demos.length >= 2, `at least two demos to compare (${demos.length} in demot/)`);

const lab = ([r, g, b]) => { // sRGB -> CIE Lab (D65)
  const l = v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4;
  const [R, G, B] = [l(r), l(g), l(b)];
  const f = t => t > 216 / 24389 ? Math.cbrt(t) : (24389 / 27 * t + 16) / 116;
  const x = f((R * .4124 + G * .3576 + B * .1805) / .95047), y = f(R * .2126 + G * .7152 + B * .0722), z = f((R * .0193 + G * .1192 + B * .9505) / 1.08883);
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
};
const dE = (a, b) => Math.hypot(...lab(a).map((v, i) => v - lab(b)[i]));

const b = await chromium.launch(), info = {};
for (const d of demos) {
  const url = pathToFileURL(join(dir, d)).href;
  const p = await b.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  await p.goto(url); await p.waitForTimeout(300);
  info[d] = await p.evaluate(() => {
    const rgb = c => (c.match(/[\d.]+/g) || []).slice(0, 3).map(Number);
    let bg = getComputedStyle(document.body).backgroundColor;
    if (/rgba\(0, 0, 0, 0\)|transparent/.test(bg)) bg = getComputedStyle(document.documentElement).backgroundColor;
    const h1 = document.querySelector('h1'), hero = document.querySelector('main [data-hero]');
    const ix = [...document.querySelectorAll('[data-demo-interaction]')];
    const FOC = 'button,input,select,textarea,a[href],[tabindex]:not([tabindex^="-"])';
    return { bg: rgb(bg), font: h1 ? getComputedStyle(h1).fontFamily.split(',')[0].replace(/["']/g, '').trim().toLowerCase() : '',
      hero: hero ? hero.getAttribute('data-hero') : '', ix: ix.map(e => ({ what: e.getAttribute('data-demo-interaction') || '', focus: !!e.querySelector(FOC) || e.matches(FOC) })) };
  });
  await p.close();
  const c = await b.newContext({ viewport: { width: 1440, height: 900 }, javaScriptEnabled: false }), q = await c.newPage();
  await q.goto(url); await q.waitForTimeout(300);
  info[d].static = await q.evaluate(() => { const e = document.querySelector('[data-demo-interaction]'); if (!e) return false;
    const r = e.getBoundingClientRect(), s = getComputedStyle(e);
    return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && +s.opacity > .5 && (e.innerText.trim().length > 0 || [...e.querySelectorAll('img')].some(i => i.complete && i.naturalWidth)); });
  await c.close();
}
await b.close();

for (const d of demos) {
  const i = info[d];
  check(!!i.hero, `${d} V3: hero has a data-hero code${i.hero ? ` (${i.hero})` : ''}`);
  check(i.ix.length === 1 && i.ix[0].what.trim().split(/\s+/).length >= 3 && i.ix[0].focus,
    `${d} V4: exactly one [data-demo-interaction] that says what it does and has a keyboard control (${i.ix.length} found${i.ix.map(x => `: "${x.what}"${x.focus ? '' : ', no focusable control'}`).join('')})`);
  if (i.ix.length) check(i.static, `${d} V5: the interaction shows content with JavaScript off`);
}
for (let a = 0; a < demos.length; a++) for (let c = a + 1; c < demos.length; c++) {
  const [A, B] = [info[demos[a]], info[demos[c]]], pair = `${demos[a]} / ${demos[c]}`, e = dE(A.bg, B.bg);
  check(e > 15, `${pair} V1: backgrounds differ (ΔE ${e.toFixed(1)} > 15; rgb(${A.bg}) vs rgb(${B.bg}))`);
  check(A.font && A.font !== B.font, `${pair} V2: different heading font (${A.font || '?'} vs ${B.font || '?'})`);
  check(!A.hero || A.hero !== B.hero, `${pair} V3: different hero (${A.hero || '?'} vs ${B.hero || '?'})`);
}
console.log(failures ? `\n${failures} FAIL` : '\nALL PASS');
process.exit(failures ? 1 : 0);
