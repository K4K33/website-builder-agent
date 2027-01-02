// Proof gate (owner 15.12.2026, kierros 11 B6): a page shows only measured numbers from build data as proof; no invented
// references, reviews or client logos.   node engine/scroll/test/proof.test.mjs <site/index.html> <page.html> [...]
// P1 measured  a proof block ([data-proof]) shows numbers only with data-measure="<file>#<dot.path>": the file is in the build
//              folder (build/<slug>/, e.g. gates.json) and the shown number equals the value there (rounded as shown).
//              Allowed kinds: kB, ms/s load time, accessibility and gate results; data-measure on a sentence without a number fails.
// P2 claims    outside [data-proof] no performance or popularity claim: a number with %, ms, kB, "asiakas", "tähte", "arvio",
//              "projekti", "vuotta kokemusta", "tyytyväi" or "x nopeampi" fails unless it carries data-measure (P1 rules).
// P3 no social proof without a source: no <blockquote>/<q>, review markup (itemprop/itemtype Review, AggregateRating),
//              star rows (★), or logo walls ([class*=logo] lists of images in <main>) unless marked data-source="research:<n>"
//              with a row "| <n> |" in build/<slug>/research.md.
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { readFileSync, existsSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');

const [home, ...pages] = process.argv.slice(2).filter(a => !a.startsWith('--'));
if (!home || !pages.length) { console.error('usage: node proof.test.mjs <site/index.html> <page.html> [...]'); process.exit(2); }
const site = resolve(dirname(home)), build = dirname(site);
let failures = 0;
const check = (ok, msg) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); if (!ok) failures++; };
const research = existsSync(join(build, 'research.md')) ? readFileSync(join(build, 'research.md'), 'utf8') : '';
const rows = new Set([...research.matchAll(/^\|\s*(\w+)\s*\|/gm)].map(m => m[1]));
const value = ref => { const [f, path] = ref.split('#'); const file = join(build, f);
  if (!f || !path || !file.startsWith(build) || !existsSync(file)) return undefined;
  try { return path.split('.').reduce((o, k) => o == null ? undefined : o[/^\d+$/.test(k) ? +k : k], JSON.parse(readFileSync(file, 'utf8'))); } catch { return undefined; } };
const num = t => { const m = t.replace(/\s/g, '').replace(',', '.').match(/-?\d+(\.\d+)?/); return m ? +m[0] : null; };

const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
for (const pg of pages) {
  await p.goto(pathToFileURL(join(site, pg)).href + '?intro=0');
  const r = await p.evaluate(() => {
    const CLAIM = /\d[\d\s,.]*\s*(%|ms\b|kb\b|asiakas|tähte|arvio|projekti|vuotta kokemusta|tyytyväi|x nopeampi|kertaa nopeampi)/i;
    const own = e => [...e.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join(' ').replace(/\s+/g, ' ').trim();
    const measured = [...document.querySelectorAll('[data-measure]')].map(e => ({ ref: e.getAttribute('data-measure'), t: e.textContent.replace(/\s+/g, ' ').trim(), inProof: !!e.closest('[data-proof]') }));
    const loose = [];
    for (const e of document.querySelectorAll('[data-proof] *, [data-proof]')) { const t = own(e); if (/\d/.test(t) && !e.closest('[data-measure]')) loose.push(t); }
    const claims = [];
    for (const e of document.querySelectorAll('main *')) { const t = own(e); if (CLAIM.test(t) && !e.closest('[data-measure],[data-proof],[data-demo-frame],[data-demo-thumb]')) claims.push(t.slice(0, 80)); }
    const social = [...document.querySelectorAll('main blockquote, main q, [itemprop=review], [itemtype*="Review"], [itemtype*="AggregateRating"], main [class*=logo]:not([data-logo])')]
      .filter(e => e.tagName !== 'Q' && e.tagName !== 'BLOCKQUOTE' ? (e.matches('[class*=logo]') ? e.querySelectorAll('img,svg').length >= 2 : true) : true)
      .map(e => ({ what: e.tagName.toLowerCase() + (e.className ? '.' + String(e.className).split(' ')[0] : ''), src: (e.closest('[data-source]') || e).getAttribute('data-source') || '' }));
    for (const e of document.querySelectorAll('main *')) if (/★{2,}|☆/.test(own(e))) social.push({ what: 'star row "' + own(e).slice(0, 30) + '"', src: (e.closest('[data-source]') || e).getAttribute('data-source') || '' });
    return { measured, loose, claims, social, proof: document.querySelectorAll('[data-proof]').length };
  });
  const badM = r.measured.filter(m => { const v = value(m.ref), n = num(m.t); return v === undefined || n === null || typeof v !== 'number' || Math.abs(v - n) > Math.max(.5, Math.abs(v) * .005) && Math.round(v) !== n; });
  check(!badM.length && !r.loose.length, `${pg} P1: proof numbers are measured build data (${r.proof} proof blocks, ${r.measured.length} measured)${badM.length ? ' — ' + badM.map(m => `"${m.t}" ≠ ${m.ref} (${JSON.stringify(value(m.ref))})`).join('; ') : ''}${r.loose.length ? ' — number without data-measure: ' + r.loose.slice(0, 4).map(t => `"${t}"`).join(', ') : ''}`);
  check(!r.claims.length, `${pg} P2: no unsourced performance or popularity claim${r.claims.length ? ' — ' + r.claims.slice(0, 4).map(t => `"${t}"`).join(', ') : ''}`);
  const badS = r.social.filter(s => { const n = (s.src.match(/^research:(\w+)$/) || [])[1]; return !n || !rows.has(n); });
  check(!badS.length, `${pg} P3: no quote, review, rating or logo wall without a research source${badS.length ? ' — ' + badS.slice(0, 4).map(s => s.what).join(', ') : ''}`);
}
await b.close();
console.log(failures ? `\n${failures} FAIL` : '\nALL PASS');
process.exit(failures ? 1 : 0);
