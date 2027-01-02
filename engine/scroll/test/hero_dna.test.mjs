// Hero DNA gate (7.12.2026): the page is built on its hero, not only labelled so.
//   node engine/scroll/test/hero_dna.test.mjs <dir/first.html> <page.html> [page.html ...]
// Per page at 1440x900, scrollbar visible:
//  - the hero (data-hero) has deep DNA in docs/animation-references/hero/dna.json
//  - every top-level section has data-section from docs/section-library/sections.json (any section; outside the hero's usual family
//    it is logged as INFO and justified in design-notes.md, see design_notes.test.mjs)
//    (restricted "block" sections only with data-reason); exempt ones (footer) skip inheritance
//  - data-inherits names what it inherits (type, columns, color) and the COMPUTED styles must match the hero's
//    DNA: heading/body font-size ratio, number of side-by-side content columns, background colour role
//    (roles are :root --role-<name> custom properties)
//  - no saturated colour as a section background
//  - every content picture carries data-relates (its recorded link to the company's own work)
// Across pages: no two pages with the same section order.
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');

const ROOT = fileURLToPath(new URL('../../../', import.meta.url));
const DNA = JSON.parse(readFileSync(join(ROOT, 'docs/animation-references/hero/dna.json'), 'utf8'));
const LIB = JSON.parse(readFileSync(join(ROOT, 'docs/section-library/sections.json'), 'utf8'));
const [pagePath, ...pages] = process.argv.slice(2);
if (!pagePath || !pages.length) { console.error('usage: node hero_dna.test.mjs <dir/first.html> <page.html> [page.html ...]'); process.exit(2); }

const MIME = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.webp': 'image/webp', '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.json': 'application/json' };
const server = createServer(async (req, res) => {
  const file = normalize(join(ROOT, decodeURIComponent(req.url.split('?')[0])));
  if (!file.startsWith(ROOT)) { res.writeHead(403).end(); return; }
  try { res.writeHead(200, { 'content-type': MIME[extname(file)] || 'application/octet-stream' }).end(await readFile(file)); } catch { res.writeHead(404).end(); }
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}/${pagePath}`;

let failures = 0;
const check = (ok, msg) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); if (!ok) failures++; };
const inRange = (v, [a, b]) => v >= a - 1e-9 && v <= b + 1e-9;

// runs in the page: measures every top-level section
const measure = () => {
  const H = innerHeight;
  const shown = e => { const r = e.getBoundingClientRect(), cs = getComputedStyle(e); return r.width > 2 && r.height > 2 && cs.visibility !== 'hidden' && cs.display !== 'none' && +cs.opacity > .05; };
  const decor = e => e.closest('[aria-hidden="true"],[data-decor]') || (e.tagName === 'IMG' && e.getAttribute('alt') === '');
  const ownText = e => [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim().length > 1);
  // colour roles from :root --role-*
  const probe = document.createElement('i'); document.body.append(probe);
  const rgb = c => { probe.style.color = ''; probe.style.color = c; const m = getComputedStyle(probe).color.match(/[\d.]+/g); return m ? m.slice(0, 3).map(Number) : null; };
  const rootCs = getComputedStyle(document.documentElement), roles = {};
  for (const sheet of document.styleSheets) { let rules; try { rules = sheet.cssRules; } catch { continue; } for (const r of rules) if (r.style) for (const p of r.style) if (p.startsWith('--role-')) roles[p.slice(7)] = rgb(rootCs.getPropertyValue(p).trim()); }
  probe.remove();
  const bgOf = e => { for (let a = e; a; a = a.parentElement) { const cs = getComputedStyle(a); if (cs.backgroundImage.includes('url(')) return { image: true }; const m = cs.backgroundColor.match(/[\d.]+/g); if (m && (m[3] === undefined || +m[3] > .5)) return { rgb: m.slice(0, 3).map(Number) }; } return { rgb: [255, 255, 255] }; };
  const roleOf = bg => { if (bg.image) return 'image'; let best = null, d0 = 1e9; for (const [k, v] of Object.entries(roles)) { if (!v) continue; const d = Math.hypot(...v.map((x, i) => x - bg.rgb[i])); if (d < d0) { d0 = d; best = k; } } return d0 <= 10 ? best : null; };
  const sat = ([r, g, b]) => { r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, s = mx === mn ? 0 : (mx - mn) / (1 - Math.abs(2 * l - 1)); return { s, l }; };
  const top = [...document.querySelectorAll('section,[data-section],footer')].filter(e => !e.parentElement.closest('section,[data-section],footer'));
  const out = [];
  for (const s of top) {
    const r = s.getBoundingClientRect(); if (r.height < 40) continue;
    // type: largest own-text font size vs the most common body size (weighted by text length)
    const txt = [...s.querySelectorAll('*')].filter(e => ownText(e) && shown(e) && !e.closest('[data-demo-frame]') && !decor(e));
    let head = 0, headEl = null; for (const e of txt) { const f = parseFloat(getComputedStyle(e).fontSize); if (f > head) { head = f; headEl = e; } }
    const w = {}; for (const e of txt) { if (e === headEl || /^H[1-6]$/.test(e.tagName)) continue; const f = Math.round(parseFloat(getComputedStyle(e).fontSize)); w[f] = (w[f] || 0) + e.textContent.trim().length; }
    const body = +Object.entries(w).sort((a, b) => b[1] - a[1])[0]?.[0] || 0;
    // columns: content blocks (text leaves, pictures, forms, demo frames as one block); max side-by-side clusters seen on >= 3 scan lines
    const blocks = [...s.querySelectorAll('*')].filter(e => shown(e) && !decor(e) && !e.parentElement.closest('[data-demo-frame]') && (e.matches('[data-demo-frame],img,picture,video,canvas,svg[role="img"],form,iframe') || (ownText(e) && !e.closest('form')))).map(e => e.getBoundingClientRect());
    const tally = {};
    for (let y = r.top + 12; y < r.bottom - 12; y += 24) {
      const iv = blocks.filter(q => q.top <= y && q.bottom >= y).map(q => [q.left, q.right]).sort((a, b) => a[0] - b[0]);
      let n = 0, end = -1e9; for (const [a, b] of iv) { if (a > end + 24) n++; end = Math.max(end, b); }
      if (n) tally[n] = (tally[n] || 0) + 1;
    }
    const most = Math.max(0, ...Object.values(tally)), need = Math.min(3, most); // short sections: as many scan lines as they have
    const cols = Math.max(0, ...Object.entries(tally).filter(([, c]) => c >= need).map(([n]) => +n));
    const bg = bgOf(s), role = roleOf(bg), hsl = bg.rgb ? sat(bg.rgb) : null;
    // pictures that must state their link to the company's own work
    const pics = [...s.querySelectorAll('img,video,canvas,svg[role="img"]')].filter(e => shown(e) && !decor(e) && !e.closest('[data-relates]')).map(e => (e.getAttribute('src') || e.getAttribute('aria-label') || e.tagName).split('/').pop());
    out.push({ id: s.id || s.tagName.toLowerCase(), hero: s.dataset.hero || null, code: s.dataset.section || null, inherits: (s.dataset.inherits || '').split(/[\s,]+/).filter(Boolean), reason: s.dataset.reason || '', head, body, cols, role, saturated: !!(hsl && hsl.s > .55 && hsl.l > .2 && hsl.l < .7), bgrgb: bg.rgb, pics, text: s.textContent.replace(/\s+/g, ' ').trim().slice(0, 300) });
  }
  return { roles: Object.keys(roles), secs: out };
};

const browser = await chromium.launch({ ignoreDefaultArgs: ['--hide-scrollbars'] });
const orders = {}, endings = {};
for (const pg of pages) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  await page.goto(new URL(pg, base).href, { waitUntil: 'load' }); await page.waitForTimeout(500);
  const { roles, secs } = await page.evaluate(measure);
  const heroSec = secs.find(s => s.hero), H = heroSec?.hero, dna = H && DNA[H];
  check(!!heroSec, `${pg} has a hero (data-hero)`);
  check(!!(dna && DNA.deep.includes(H)), `${pg} hero ${H} has deep DNA in dna.json${H && !DNA.deep.includes(H) ? ' (short card only: write its DNA first)' : ''}`);
  check(roles.length >= 2, `${pg} declares colour roles as :root --role-* (${roles.join(', ') || 'none'})`);
  const seq = [];
  for (const s of secs) {
    const tag = `${pg} #${s.id}`;
    check(!s.saturated, `${tag} background is not a saturated colour (rgb ${s.bgrgb?.join(',')})`);
    check(s.pics.length === 0, `${tag} every picture has data-relates (its link to the company's own work)${s.pics.length ? ' - missing: ' + s.pics.join(' | ') : ''}`);
    if (s === heroSec || !dna) continue;
    const lib = s.code && LIB[s.code];
    check(!!lib, `${tag} has a data-section code from the section library (${s.code || 'none'})`);
    if (!lib) continue;
    if (lib.exempt) continue;
    seq.push(s.code);
    if (lib.restricted) { check(s.reason.length >= 20, `${tag} ${s.code} (${lib.name}) is a restricted block section: needs data-reason`); continue; }
    // 8.12. owner: the library is inspiration - any section may follow any hero; the choice is justified in design-notes (design_notes.test)
    if (!dna.families.includes(s.code)) console.log(`INFO  ${tag} ${s.code} (${lib.name}) is outside hero ${H}'s usual family: justify it in design-notes.md`);
    const known = s.inherits.filter(k => ['type', 'columns', 'color'].includes(k));
    check(known.length > 0, `${tag} data-inherits names what it takes from the hero (type, columns, color): "${s.inherits.join(',')}"`);
    const S = dna.sections;
    if (known.includes('type')) { const ratio = s.body ? s.head / s.body : 0; check(s.body > 0 && inRange(ratio, S.typeRatio), `${tag} inherits type: heading/body ${ratio.toFixed(2)} (${s.head}px/${s.body}px) within ${H} ${S.typeRatio.join('–')}`); }
    if (known.includes('columns')) check(S.columns.includes(s.cols), `${tag} inherits columns: ${s.cols} side-by-side within ${H} [${S.columns}]`);
    if (known.includes('color')) check(S.backgrounds.includes(s.role), `${tag} inherits color: background role ${s.role || 'none (not a declared role)'} within ${H} [${S.backgrounds}]`);
  }
  orders[pg] = seq.join(' ');
  const last = [...secs].reverse().find(s => s !== heroSec && s.code && LIB[s.code] && !LIB[s.code].exempt);
  if (last) endings[pg] = { code: last.code, text: last.text };
  await ctx.close();
}
const seen = {};
for (const [pg, o] of Object.entries(orders)) { if (!o) continue; check(!seen[o], `${pg} section order differs from other pages (${o})${seen[o] ? ' - same as ' + seen[o] : ''}`); seen[o] ||= pg; }
// 7.12. owner: the closing section varies across the site - one code ends at most half of the pages, never the same closing twice
{ const E = Object.entries(endings), by = {}; for (const [pg, e] of E) (by[e.code] ||= []).push(pg);
  for (const [code, pgs] of Object.entries(by)) check(pgs.length <= Math.max(1, Math.floor(E.length / 2)), `closing section ${code} (${LIB[code].name}) ends at most half of the pages (${pgs.join(', ')})`);
  for (let i = 0; i < E.length; i++) for (let j = i + 1; j < E.length; j++) check(!(E[i][1].code === E[j][1].code && E[i][1].text === E[j][1].text), `${E[i][0]} and ${E[j][0]} do not end with the identical section`); }
await browser.close(); server.close();
console.log(failures ? `\n${failures} FAILED` : '\nALL PASS');
process.exit(failures ? 1 : 0);
