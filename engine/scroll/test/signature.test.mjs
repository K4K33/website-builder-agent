// Signature moment (owner 15.12.2026, kierros 11): a site has exactly one marked signature moment, and it shows the brand's own subject.
//   node engine/scroll/test/signature.test.mjs <site/index.html> <page.html> [...]
// S1 count     exactly one [data-signature] element over all the given pages (0 = no signature, 2+ = none is the signature).
// S2 subject   it says what brand subject it shows: data-signature="<subject>" (>= 3 words) and data-depicts="kuva|sivu|muutos|teksti|logo: …".
// When the signature is the logo intro ([data-intro], module H):
// S3 once      on a fresh arrival (?intro=1) it plays (shown within 1 s) and ends; scrolling down and back up never shows it again.
// S4 restore   a reload that restores a scrolled position still plays it (a restored position is not the visitor scrolling).
// S5 reduced   with prefers-reduced-motion it is never shown and the bar logo is visible at once.
// When the signature is the scroll-bound mark ([data-scrub], kierros 13: state from scrollY, the only motion that may run backwards):
// S3 no capture  a wheel scroll moves the page by its full amount at once (no preventDefault, no lock, no overflow:hidden),
//                and scrolling back to the top shows the big mark again and hides the bar logo (marked data-motion-exception="scrub")
// S4 restore     the state comes from scrollY alone: it does not change while the visitor stands still, and a reload at a scrolled
//                position draws the same frame as scrolling there (+-2 px)
// S5 static      with reduced motion or without JavaScript the mark is not shown, content starts at once and the bar logo is visible
// S6 frames      at progress 0, .25, .5, .75 and 1 the mark only shrinks and nears the bar logo (transform/opacity only: its box
//                styles stay fixed), the phase is <= 1.5 screen heights, at 1 it lands on the bar logo (every edge +-2 px), hides and
//                the bar logo shows; the landing burst fires once going down. --shots <dir> saves the five frames.
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');

const argv = process.argv.slice(2), si = argv.indexOf('--shots'), shots = si >= 0 ? argv.splice(si, 2)[1] : '';
const [home, ...pages] = argv.filter(a => !a.startsWith('--'));
if (!home || !pages.length) { console.error('usage: node signature.test.mjs <site/index.html> <page.html> [...]'); process.exit(2); }
const site = resolve(dirname(home));
let failures = 0;
const check = (ok, msg) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); if (!ok) failures++; };

const found = [];
for (const pg of pages) {
  const html = readFileSync(join(site, pg), 'utf8');
  for (const m of html.matchAll(/<[a-z][^>]*\sdata-signature(?:="([^"]*)")?[^>]*>/gi)) found.push({ pg, tag: m[0], subject: (m[1] || '').trim(), intro: /\sdata-intro[\s>=]/.test(m[0]), scrub: /\sdata-scrub[\s>=]/.test(m[0]), exc: (m[0].match(/\sdata-motion-exception="([^"]*)"/) || [])[1] || '',
    depicts: (m[0].match(/\sdata-depicts="([^"]*)"/) || [])[1] || '' });
}
check(found.length === 1, `S1: exactly one signature moment on the site (${found.length}${found.length ? ': ' + found.map(f => f.pg).join(', ') : ''})`);
const sig = found.length === 1 ? found[0] : null;
if (sig) {
  check(sig.subject.split(/\s+/).filter(Boolean).length >= 3, `S2: ${sig.pg} signature names its brand subject (data-signature="${sig.subject}")`);
  check(/^(kuva|sivu|muutos|teksti|logo):\s*\S/.test(sig.depicts), `S2: ${sig.pg} signature says what it depicts (data-depicts="${sig.depicts}")`);
}
if (sig && sig.intro) {
  const url = pathToFileURL(join(site, sig.pg)).href;
  const b = await chromium.launch();
  const state = p => p.evaluate(() => { const it = document.querySelector('[data-signature]'), c = getComputedStyle(it);
    return { shown: c.display !== 'none' && c.visibility !== 'hidden' && it.getBoundingClientRect().height > 0, phase: (window.__intro || {}).phase, y: Math.round(scrollY) }; });
  const watch = async (p, ms) => { const seen = []; for (let t = 0; t < ms; t += 100) { seen.push(await state(p)); await p.waitForTimeout(100); } return seen; };
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  await p.goto(url + '?intro=1');
  let s = await watch(p, 1000);
  const played = s.some(x => x.shown);
  s = s.concat(await watch(p, 4000));
  check(played && s.at(-1).phase === 'done' && !s.at(-1).shown, `S3: ${sig.pg} signature plays on a fresh arrival and ends (shown ${played}, phase ${s.at(-1).phase})`);
  for (const y of [900, 2400, 1200, 0]) { await p.evaluate(y => scrollTo(0, y), y); await p.waitForTimeout(250); }
  const back = await watch(p, 600);
  check(back.every(x => !x.shown && x.phase === 'done'), `S3: ${sig.pg} signature plays once: scrolling down and back up does not show it again`);
  await p.evaluate(() => scrollTo(0, 1500)); await p.waitForTimeout(300);
  await p.reload();
  const re = await watch(p, 1000);
  check(re.slice(6).some(x => x.shown), `S4: ${sig.pg} a reload at a scrolled position still plays the signature (still shown 0.6-1 s after the reload, not skipped by the restored scroll)`);
  await p.close();
  const r = await b.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  await r.goto(url + '?intro=1');
  const rs = await watch(r, 800), logo = await r.evaluate(() => { const l = document.querySelector('[data-logo] svg'); return l ? +getComputedStyle(l).opacity : 1; });
  check(rs.every(x => !x.shown) && logo > .9, `S5: ${sig.pg} with reduced motion the signature is not shown and the bar logo is visible (opacity ${logo})`);
  await b.close();
}
if (sig && sig.scrub) {
  const url = pathToFileURL(join(site, sig.pg)).href;
  check(sig.exc === 'scrub', `S2: ${sig.pg} scroll-bound signature is marked as the one motion exception (data-motion-exception="${sig.exc}")`);
  const b = await chromium.launch();
  const K = () => { const k = document.querySelector('[data-scrub] svg'), l = document.querySelector('[data-logo] svg'), st = document.querySelector('[data-scrub]');
    const op = e => { let o = 1; for (let a = e; a && a.nodeType === 1; a = a.parentElement) o *= +getComputedStyle(a).opacity; return o; };
    const vis = e => { const c = getComputedStyle(e); return c.display !== 'none' && c.visibility !== 'hidden' && op(e) > .05 && e.getBoundingClientRect().width > 0; };
    const r = e => { const x = e.getBoundingClientRect(); return { l: x.left, t: x.top, r: x.right, b: x.bottom, w: x.width }; };
    return { k: r(k), l: r(l), kv: vis(k) && getComputedStyle(st).display !== 'none', lo: op(l), y: scrollY, vh: innerHeight, sc: window.__scrub || null,
      box: ['position', 'left', 'top', 'width', 'height'].map(p => getComputedStyle(k)[p]).join(' '), lock: [document.documentElement, document.body].some(e => getComputedStyle(e).overflowY === 'hidden') }; };
  for (const [W, Hh] of [[390, 844], [1440, 900]]) {
    const p = await b.newPage({ viewport: { width: W, height: Hh } }); const tag = `${sig.pg}@${W}`;
    await p.goto(url); await p.waitForTimeout(500);
    let s0 = await p.evaluate(K);
    if (!s0.sc) { check(false, `S6 frames: ${tag}: no scroll progress (window.__scrub) – the mark is not driven by scroll`); await p.close(); continue; }
    const ph = s0.sc.phase, frames = [];
    for (const q of [0, .25, .5, .75, 1]) { await p.evaluate(y => scrollTo(0, y), Math.ceil(q * ph)); await p.waitForTimeout(250); frames.push({ q, ...(await p.evaluate(K)) });
      if (shots) await p.screenshot({ path: `${shots}/scrub-${W}-${q}.png` }); }
    const d = f => Math.hypot(f.k.l - f.l.l, f.k.t - f.l.t), last = frames[4], first = frames[0];
    const mono = frames.slice(1).every((f, i) => f.k.w <= frames[i].k.w + .5 && d(f) <= d(frames[i]) + .5), boxSame = frames.every(f => f.box === first.box);
    const land = Math.max(...['l', 't', 'r', 'b'].map(k => Math.abs(last.k[k] - last.l[k])));
    check(ph <= 1.5 * s0.vh && ph > 0, `S6 frames: ${tag}: phase ${Math.round(ph)} px <= 1.5 screen heights (${Math.round(1.5 * s0.vh)} px)`);
    check(first.kv && first.lo < .1 && first.k.w > first.l.w * 3, `S6 frames: ${tag}: at 0 the big mark shows (${Math.round(first.k.w)} px) and the bar logo is hidden (opacity ${first.lo.toFixed(2)})`);
    check(mono && boxSame, `S6 frames: ${tag}: 0/.25/.5/.75/1 only shrink and near the logo (widths ${frames.map(f => Math.round(f.k.w)).join('/')}, distance ${frames.map(f => Math.round(d(f))).join('/')}), transform only ${boxSame}`);
    check(land <= 2 && !last.kv && last.lo > .9 && last.sc && last.sc.fired === true, `S6 frames: ${tag}: at 1 it lands on the bar logo (largest edge offset ${land.toFixed(2)} px), hands over (mark hidden ${!last.kv}, logo ${last.lo.toFixed(2)}) and the burst fired ${last.sc && last.sc.fired}`);
    // S3: scrolling is never captured, and the motion runs back
    await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(250); await p.mouse.move(W / 2, Hh / 2);
    await p.mouse.wheel(0, 400); await p.waitForTimeout(350); const wy = await p.evaluate(() => scrollY), lock = (await p.evaluate(K)).lock;
    check(Math.abs(wy - 400) <= 40 && !lock, `S3 no capture: ${tag}: a 400 px wheel scroll moved the page ${Math.round(wy)} px, no overflow lock ${!lock}`);
    await p.evaluate(y => scrollTo(0, y), Math.ceil(ph * 1.2)); await p.waitForTimeout(250); await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(300);
    const back = await p.evaluate(K);
    check(back.kv && back.lo < .1 && Math.abs(back.k.w - first.k.w) <= 2, `S3 no capture: ${tag}: back at the top the big mark shows again (${Math.round(back.k.w)} px) and the bar logo hides`);
    // S4: state from scrollY only
    await p.evaluate(y => scrollTo(0, y), Math.ceil(ph * .5)); await p.waitForTimeout(250); const a1 = await p.evaluate(K); await p.waitForTimeout(900); const a2 = await p.evaluate(K);
    await p.reload(); await p.waitForTimeout(700); const a3 = await p.evaluate(K);
    const still = Math.max(Math.abs(a1.k.t - a2.k.t), Math.abs(a1.k.w - a2.k.w)), re = a3.y > 0 ? Math.max(Math.abs(a1.k.t - (a3.k.t)), Math.abs(a1.k.w - a3.k.w)) : 99;
    check(still <= 2 && re <= 2, `S4 restore: ${tag}: standing still moves it ${still.toFixed(1)} px; a reload at the same scroll (y ${Math.round(a3.y)}) draws the same frame (${re === 99 ? 'scroll not restored' : re.toFixed(1) + ' px'})`);
    await p.close();
  }
  for (const [what, opts] of [['reduced motion', { reducedMotion: 'reduce' }], ['no JavaScript', { javaScriptEnabled: false }]]) {
    const c = await b.newContext({ viewport: { width: 390, height: 844 }, ...opts }), p = await c.newPage(); await p.goto(url); await p.waitForTimeout(400);
    const st = await p.evaluate(() => { const s = document.querySelector('[data-scrub]'), l = document.querySelector('[data-logo] svg'); let o = 1; for (let a = l; a && a.nodeType === 1; a = a.parentElement) o *= +getComputedStyle(a).opacity; return { shown: getComputedStyle(s).display !== 'none' && s.getBoundingClientRect().height > 0, lo: o }; });
    check(!st.shown && st.lo > .9, `S5 static: ${sig.pg} with ${what} the mark is not shown (content starts at once) and the bar logo is visible (opacity ${st.lo.toFixed(2)})`);
    await c.close();
  }
  await b.close();
}
console.log(failures ? `\n${failures} FAIL` : '\nALL PASS');
process.exit(failures ? 1 : 0);
