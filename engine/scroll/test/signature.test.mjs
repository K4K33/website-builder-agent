// Signature moment (owner 15.12.2026, kierros 11): a site has exactly one marked signature moment, and it shows the brand's own subject.
//   node engine/scroll/test/signature.test.mjs <site/index.html> <page.html> [...]
// S1 count     exactly one [data-signature] element over all the given pages (0 = no signature, 2+ = none is the signature).
// S2 subject   it says what brand subject it shows: data-signature="<subject>" (>= 3 words) and data-depicts="kuva|sivu|muutos|teksti|logo: …".
// When the signature is the logo intro ([data-intro], module H):
// S3 once      on a fresh arrival (?intro=1) it plays (shown within 1 s) and ends; scrolling down and back up never shows it again.
// S4 restore   a reload that restores a scrolled position still plays it (a restored position is not the visitor scrolling).
// S5 reduced   with prefers-reduced-motion it is never shown and the bar logo is visible at once.
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');

const [home, ...pages] = process.argv.slice(2).filter(a => !a.startsWith('--'));
if (!home || !pages.length) { console.error('usage: node signature.test.mjs <site/index.html> <page.html> [...]'); process.exit(2); }
const site = resolve(dirname(home));
let failures = 0;
const check = (ok, msg) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); if (!ok) failures++; };

const found = [];
for (const pg of pages) {
  const html = readFileSync(join(site, pg), 'utf8');
  for (const m of html.matchAll(/<[a-z][^>]*\sdata-signature(?:="([^"]*)")?[^>]*>/gi)) found.push({ pg, tag: m[0], subject: (m[1] || '').trim(), intro: /\sdata-intro[\s>=]/.test(m[0]),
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
console.log(failures ? `\n${failures} FAIL` : '\nALL PASS');
process.exit(failures ? 1 : 0);
