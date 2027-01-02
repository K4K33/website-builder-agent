// Design notes gate (owner 8.12.2026): the library is inspiration, and every choice is written down.
//   node engine/scroll/test/design_notes.test.mjs <build/<slug>/site/index.html> <page.html> [page.html ...]
// Reads build/<slug>/design-notes.md. Every element with data-hero or data-section (footer S16 exempt) on the given
// pages needs a block:
//   ## <page.html> #<id>
//   Inspiraatiot: H5, H16, S12          at least 3 library codes (heroes or sections)
//   Muulta alalta: ...                  at least one adapted from another industry
//   Valinta: H5                         one of the inspirations, equal to the element's data-hero / data-section
//   Miksi tälle yritykselle: ...        why it fits this company
//   Sovitus: sommittelu ...; kuvasuhde ...; rytmi ...; liike ...
//   Sommittelu: nayttamo                id from sections.json _compositions, equal to the element's data-composition;
//                                       row compositions (rivit, haitari, lomake) only in practical sections (UKK, form)
// Across builds: a page whose composition sequence equals a page of another build/*/design-notes.md needs
// "Perustelu samalle sommittelulle: ..." in one of its blocks.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname, basename } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../../../', import.meta.url));
const DNA = JSON.parse(readFileSync(join(ROOT, 'docs/animation-references/hero/dna.json'), 'utf8'));
const LIB = JSON.parse(readFileSync(join(ROOT, 'docs/section-library/sections.json'), 'utf8'));
const COMP = LIB._compositions;
const [home, ...pages] = process.argv.slice(2);
if (!home || !pages.length) { console.error('usage: node design_notes.test.mjs <build/<slug>/site/index.html> <page.html> [...]'); process.exit(2); }
const site = join(ROOT, dirname(home)), build = dirname(site), notesFile = join(build, 'design-notes.md');

let failures = 0;
const check = (ok, msg) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); if (!ok) failures++; };
const known = c => (/^H\d+$/.test(c) && DNA.principles[c]) || (/^S\d+$/.test(c) && LIB[c] && !LIB[c].restricted);

const parse = text => { // "## page #id" blocks -> { 'page#id': { field: value } }
  const blocks = {}; let cur = null;
  for (const line of text.split('\n')) {
    const h = line.match(/^##\s+(\S+\.html)\s+#(\S+)/);
    if (h) { cur = blocks[`${h[1]}#${h[2]}`] = { _page: h[1] }; continue; }
    const f = cur && line.match(/^([A-ZÄÖÅa-zäöå ]+):\s*(.*)$/);
    if (f) cur[f[1].trim().toLowerCase()] = f[2].trim();
  }
  return blocks;
};
const seqs = blocks => { const by = {}; for (const b of Object.values(blocks)) (by[b._page] ||= []).push(b.sommittelu || '?'); return by; };

check(existsSync(notesFile), `design notes exist: ${notesFile.slice(ROOT.length)}`);
const notes = existsSync(notesFile) ? parse(readFileSync(notesFile, 'utf8')) : {};
const used = new Set();
for (const pg of pages) {
  const html = readFileSync(join(site, pg), 'utf8');
  const tags = [...html.matchAll(/<(\w+)\b([^>]*\bdata-(?:section|hero)="[^"]*"[^>]*)>/g)].map(m => {
    const a = n => (m[2].match(new RegExp(`\\b${n}="([^"]*)"`)) || [])[1];
    return { id: a('id'), hero: a('data-hero'), sec: a('data-section'), comp: a('data-composition') };
  }).filter(t => t.sec !== 'S16');
  for (const t of tags) {
    const code = t.hero || t.sec, tag = `${pg} #${t.id || '(no id)'} ${code}`, key = `${pg}#${t.id}`, b = notes[key];
    check(!!t.id, `${tag} has an id (design-notes refers to it)`);
    check(!!b, `${tag} has a design-notes block "## ${pg} #${t.id}"`);
    if (!b) continue;
    used.add(key);
    const insp = [...new Set((b.inspiraatiot || '').match(/\b[HS]\d+\b/g) || [])];
    check(insp.length >= 3 && insp.every(known), `${tag} lists at least 3 library inspirations (${insp.join(', ') || 'none'})${insp.filter(c => !known(c)).length ? ' - unknown: ' + insp.filter(c => !known(c)).join(', ') : ''}`);
    check((b['muulta alalta'] || '').length >= 20, `${tag} adapts at least one inspiration from another industry ("Muulta alalta:")`);
    check(!!b.valinta && insp.includes(b.valinta) && b.valinta === code, `${tag} choice "${b.valinta || ''}" is one of the inspirations and equals the page's ${t.hero ? 'data-hero' : 'data-section'} (${code})`);
    check((b['miksi tälle yritykselle'] || '').length >= 40, `${tag} explains why the choice fits this company ("Miksi tälle yritykselle:", at least 40 characters)`);
    const sov = (b.sovitus || '').toLowerCase(), miss = ['sommittelu', 'kuvasuhde', 'rytmi', 'liike'].filter(w => !sov.includes(w));
    check(!miss.length && sov.length >= 80, `${tag} adaptation covers sommittelu, kuvasuhde, rytmi, liike${miss.length ? ' - missing: ' + miss.join(', ') : sov.length < 80 ? ' - too short' : ''}`);
    const c = COMP[b.sommittelu];
    check(!!c, `${tag} composition "${b.sommittelu || ''}" is in the vocabulary (sections.json _compositions)`);
    check(t.comp === b.sommittelu, `${tag} data-composition="${t.comp || ''}" on the page equals the notes (${b.sommittelu || ''})`);
    if (c?.row) check(!!(t.sec && LIB[t.sec]?.practical), `${tag} row composition "${b.sommittelu}" only in a practical section (UKK, form), not ${code}`);
  }
}
for (const k of Object.keys(notes)) if (pages.includes(notes[k]._page)) check(used.has(k), `design-notes block "${k}" matches a section on the page (no stale notes)`);
// across builds: the same composition sequence as another client's page needs a reason
const mine = seqs(notes);
for (const other of readdirSync(dirname(build))) {
  const f = join(dirname(build), other, 'design-notes.md');
  if (other === basename(build) || !existsSync(f)) continue;
  const theirs = seqs(parse(readFileSync(f, 'utf8')));
  for (const [pg, seq] of Object.entries(mine)) for (const [op, os] of Object.entries(theirs)) if (seq.join(' ') === os.join(' ')) {
    const why = Object.values(notes).filter(b => b._page === pg).map(b => b['perustelu samalle sommittelulle'] || '').join('');
    check(why.length >= 30, `${pg} composition sequence (${seq.join(' ')}) equals ${other}/${op}: needs "Perustelu samalle sommittelulle:"`);
  }
}
console.log(failures ? `\n${failures} FAILED` : '\nALL PASS');
process.exit(failures ? 1 : 0);
