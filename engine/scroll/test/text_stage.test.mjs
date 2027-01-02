// Text on a pedestal (owner 17.12.2026, kierros 13 B): each section carries one lead sentence and at most one short support text.
//   node engine/scroll/test/text_stage.test.mjs <site/index.html> <page.html> [...] [--widths 390,768,1440] [--report] [--only T1,T2,T3,T5]
// Judged with reduced motion (every reveal finished). Practical sections are exempt: a FAQ (>= 2 <details>) or a form (inputs).
// A section's lead is its largest heading (h1-h3), or a [data-dominant] statement of >= 3 words when that is larger; support is any other text block outside lists, steps
// ([data-xp-step]) and labels (.lbl, [data-allow-small], "Havainnekuva…", "esimerkkihinta"). A [data-dominant] fact is a visual.
// T1 lead     the lead is one sentence (at most one sentence end inside it)
// T2 support  at most one support block per section, and it is <= LIM.support words
// T3 lists    a list (ul/ol/dl children) or a group of steps has <= LIM.items items
// T4 viewport at scroll stops every half screen, practical sections left out (a list item or step with its name and line is one block): words in view <= LIM.words[width class], text blocks in view <= LIM.blocks[width class]
// T5 order    where the page reveals text ([data-xp]), the support never starts before its lead (its --d delay >= the lead's)
// Limits come from the kierros 13 measurement (preview/kaurivo-uusi/kierros13/raportti.md, kohta B), not from taste: see LIM below.
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');

// Measured 17.12.2026 before trimming (Kaurivo, 6 pages, this gate's own counting): support blocks 4-11 words; per page the most
// words in view 11-57 at 390 and 11-77 wide, the most text blocks 2-10 at 390 and 2-14 wide. Limits: phone = the level of the
// best current pages (palvelut 38 words / 5 blocks, yhteys 7 blocks), wide = the median of the pages' maxima (55 words, 8 blocks),
// support = the longest current support text (11 -> 12), items = owner's 4. Text has to come down to them and cannot grow back.
export const LIM = { support: 12, items: 4, words: { phone: 40, wide: 55 }, blocks: { phone: 7, wide: 8 } };
const args = process.argv.slice(2);
const wi = args.indexOf('--widths'), widths = wi >= 0 ? args.splice(wi, 2)[1].split(',').map(Number) : [390, 768, 1440];
const ri = args.indexOf('--report'), report = ri >= 0 && !!args.splice(ri, 1);
const oi = args.indexOf('--only'), only = oi >= 0 ? new Set(args.splice(oi, 2)[1].split(',')) : null, on = r => !only || only.has(r);
const [home, ...pages] = args;
if (!home || !pages.length) { console.error('usage: node text_stage.test.mjs <site/index.html> <page.html> [...] [--widths ...] [--report]'); process.exit(2); }
const site = resolve(dirname(home));
let failures = 0;
const check = (ok, msg) => { if (!on(msg.slice(0, 2))) return; console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); if (!ok) failures++; };

function measure() {
  const TB = 'h1,h2,h3,h4,p,li,dt,dd,figcaption,summary,blockquote,address,td,th';
  const label = e => e.matches('.lbl,[data-allow-small]') || !!e.closest('.lbl,[data-allow-small]') || /^Havainnekuva|esimerkkihinta/i.test(e.innerText.trim());
  const shown = e => e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden';
  const blocks = [...document.querySelectorAll('main :is(' + TB + ')')].filter(e => !e.parentElement.closest(TB) && !e.closest('[aria-hidden=true],[data-demo-frame],[data-demo-thumb],[hidden],form,button,a.btn,[data-cta]') && e.innerText.trim() && shown(e));
  const words = e => e.innerText.trim().split(/\s+/).length, sentences = t => (t.replace(/\b(esim|mm|ns|n|klo|ma|ti|ke|to|pe|la|su)\./gi, '$1').match(/[.!?](\s|$)/g) || []).length;
  const d = e => { const x = e.closest('[data-xp]'); return x ? { xp: x, d: parseFloat(getComputedStyle(x).getPropertyValue('--d')) || 0 } : null; };
  const secs = [];
  for (const s of document.querySelectorAll('main section')) {
    if (s.querySelectorAll('details').length >= 2 || s.querySelector('input,textarea,select')) continue;
    const stmt = b => b.closest('[data-dominant]') && words(b) >= 3, own = blocks.filter(b => b.closest('section') === s && !label(b) && (!b.closest('[data-dominant]') || stmt(b)));
    const heads = [...s.querySelectorAll('h1,h2,h3,[data-dominant]')].filter(b => shown(b) && !label(b) && b.innerText.trim() && (b.tagName === 'H1' || ((/^H[23]$/.test(b.tagName) || stmt(b)) && !b.closest('li,dl,[data-xp-step]'))));
    const fs = e => parseFloat(getComputedStyle(e).fontSize), lead = heads.sort((a, b) => fs(b) - fs(a))[0];
    const support = own.filter(b => b !== lead && !b.closest('li,dt,dd,[data-xp-step]') && !/^(LI|DT|DD)$/.test(b.tagName) && !(lead && lead.contains(b)));
    const lists = [...s.querySelectorAll('ul,ol,dl')].filter(shown).map(l => [...l.children].filter(c => !/^(DD)$/.test(c.tagName)).length);
    const stepGroups = [...new Set([...s.querySelectorAll('[data-xp-step]')].map(x => x.parentElement))].map(p => p.querySelectorAll(':scope > [data-xp-step]').length);
    const dl = lead && d(lead), late = lead && dl ? support.filter(b => { const x = d(b); return x && x.xp !== dl.xp && x.d < dl.d; }).map(b => b.innerText.trim().slice(0, 30)) : [];
    secs.push({ id: s.id || s.className || 'section', lead: lead ? lead.innerText.trim().replace(/\s+/g, ' ').slice(0, 60) : '', leadS: lead ? sentences(lead.innerText.trim()) : 0,
      support: support.map(b => ({ t: b.innerText.trim().replace(/\s+/g, ' ').slice(0, 50), w: words(b) })), items: Math.max(0, ...lists, ...stepGroups), late });
  }
  const vh = innerHeight, H = document.documentElement.scrollHeight, bar = document.querySelector('[role=banner]')?.getBoundingClientRect().bottom || 0;
  const grp = b => b.closest('li,[data-xp-step]') || (b.tagName === 'DD' ? b.previousElementSibling : b); // a list item or step (name + line) is one text block
  const practical = b => { const s = b.closest('section'); return !!s && (s.querySelectorAll('details').length >= 2 || !!s.querySelector('input,textarea,select')); };
  const info = blocks.filter(b => !label(b) && !practical(b)).map(b => { const r = b.getBoundingClientRect(); return { t: r.top + scrollY, b: r.bottom + scrollY, w: words(b), g: grp(b) }; });
  const views = []; for (let y = 0; y < Math.max(1, H - vh * .3); y += Math.round(vh / 2)) { const v = info.filter(i => i.b > y + bar && i.t < y + vh); views.push({ y, words: v.reduce((a, i) => a + i.w, 0), blocks: new Set(v.map(i => i.g)).size }); }
  return { secs, views };
}

const browser = await chromium.launch();
for (const page of pages) {
  for (const w of widths) {
    const ctx = await browser.newContext({ viewport: { width: w, height: w < 600 ? 844 : w < 1000 ? 1024 : 900 }, reducedMotion: 'reduce' });
    const p = await ctx.newPage(); await p.goto(pathToFileURL(join(site, page)).href); await p.waitForTimeout(400);
    const r = await p.evaluate(measure), cls = w < 600 ? 'phone' : 'wide', tag = `${page}@${w}`;
    if (report) { console.log(`REPORT ${tag} views words ${r.views.map(v => v.words).join(',')} blocks ${r.views.map(v => v.blocks).join(',')}`);
      for (const s of r.secs) console.log(`REPORT ${tag} #${s.id} lead "${s.lead}" (${s.leadS} sentence) support [${s.support.map(x => x.w).join(',')}] items ${s.items}`); }
    for (const s of r.secs) {
      check(!!s.lead && s.leadS <= 1, `T1 lead: ${tag} #${s.id}: ${s.lead ? `"${s.lead}" is ${s.leadS} sentence${s.leadS === 1 ? '' : 's'}` : 'no lead heading'}`);
      const sup = s.support, long = sup.filter(x => x.w > LIM.support);
      check(sup.length <= 1 && !long.length, `T2 support: ${tag} #${s.id}: ${sup.length} support block${sup.length === 1 ? '' : 's'} (<= 1), each <= ${LIM.support} words${sup.length ? ' – ' + sup.map(x => `"${x.t}" ${x.w}`).join(' | ') : ''}`);
      check(s.items <= LIM.items, `T3 lists: ${tag} #${s.id}: longest list or step group ${s.items} items (<= ${LIM.items})`);
      check(!s.late.length, `T5 order: ${tag} #${s.id}: support starts after the lead${s.late.length ? ' – earlier: ' + s.late.join(' | ') : ''}`);
    }
    const wv = r.views.filter(v => v.words > LIM.words[cls] || v.blocks > LIM.blocks[cls]), bv = [];
    check(!wv.length && !bv.length, `T4 viewport: ${tag}: words in view <= ${LIM.words[cls]} and text blocks <= ${LIM.blocks[cls]} at ${r.views.length} stops (max ${Math.max(...r.views.map(v => v.words))} words, ${Math.max(...r.views.map(v => v.blocks))} blocks)${wv.length + bv.length ? ' – ' + [...wv, ...bv].slice(0, 4).map(v => `@${v.y} ${v.words} w/${v.blocks} b`).join(', ') : ''}`);
    await ctx.close();
  }
}
await browser.close();
console.log(failures ? `\n${failures} FAILED` : '\nALL PASS'); process.exit(failures ? 1 : 0);
