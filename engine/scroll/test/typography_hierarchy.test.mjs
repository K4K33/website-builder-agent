// Text hierarchy (owner 13.12.2026, kierros 6). Applies to every client site: the eye must know where to start.
//   node engine/scroll/test/typography_hierarchy.test.mjs <site>/index.html page.html [...] [--widths 390,1100,1440,1920] [--table]
// Sections = top-level <section> in <main>; the first one (or [data-hero]) is the hero. Measured from computed styles,
// reduced motion (final state), file:// load. A text block = an element with its own visible text that is not inline
// inside another text block (a <b> or <a> inside a paragraph is emphasis of that paragraph, not a level of its own).
// Not counted: demo frames and thumbnails, aria-hidden, .chip, buttons and a.btn/[data-cta], labels and form fields,
// figcaptions, closed <details> answers (not visible).
// T1 ratio   largest text / body text (the size carrying most characters among p, li, dd; else the smallest size):
//            hero >= 2.8, other sections >= 2.2 at >= 900 px; phone (< 900 px) hero >= 2.0, others >= 1.7.
// T2 levels  at most 3 distinct text levels per section (size rounded to 1 px + weight 400/500/600+ + colour).
// T3 paras   no two consecutive text blocks over 120 characters with the same level and no heading between.
// T4 intro   the first text block after the main heading (if it is not a heading) is the intro: one sentence, <= 140 chars.
// T5 budget  visible characters: hero <= 220, other sections <= 400.
// T6 space   heading -> intro gap is smaller than intro -> next element gap (only when the intro sits under the heading).
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');

export const LIM = { heroWide: 2.8, wide: 2.2, heroPhone: 2.0, phone: 1.7, levels: 3, para: 120, intro: 140, heroChars: 220, chars: 400 };
const args = process.argv.slice(2), table = args.includes('--table'); if (table) args.splice(args.indexOf('--table'), 1);
const wi = args.indexOf('--widths'), widths = wi >= 0 ? args.splice(wi, 2)[1].split(',').map(Number) : [390, 1100, 1440, 1920];
const [home, ...pages] = args;
if (!home || !pages.length) { console.error('usage: node typography_hierarchy.test.mjs <site/index.html> <page.html> [...] [--widths ...] [--table]'); process.exit(2); }
const site = resolve(dirname(home));
let failures = 0;
const check = (ok, msg) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); if (!ok) failures++; };

const measure = () => {
  const SKIP = '[data-demo-frame],[data-demo-thumb],[aria-hidden="true"],.chip,button,a.btn,[data-cta],label,input,textarea,select,figcaption,.sr-only,[hidden]';
  const shown = e => { const r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width > 0 && r.height > 0 && c.visibility !== 'hidden' && +c.opacity > .01; };
  const ownText = e => [...e.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join('').replace(/\s+/g, ' ').trim();
  const isInline = e => getComputedStyle(e).display.startsWith('inline') && !/^(inline-block|inline-flex|inline-grid)$/.test(getComputedStyle(e).display);
  const closedAnswer = e => { const d = e.closest('details'); return d && !d.open && !e.closest('summary'); };
  const secs = [...document.querySelectorAll('main section')].filter(s => !s.parentElement.closest('section'));
  const heroOf = secs.find(s => s.hasAttribute('data-hero')) || secs[0];
  return secs.map(s => {
    const all = [...s.querySelectorAll('*')].filter(e => !e.closest(SKIP) && !closedAnswer(e) && shown(e) && ownText(e).length > 1);
    // blocks: drop inline elements whose nearest text-carrying ancestor is also a candidate (emphasis inside a paragraph)
    const set = new Set(all), blocks = all.filter(e => !(isInline(e) && (() => { for (let a = e.parentElement; a && a !== s; a = a.parentElement) if (set.has(a) || !isInline(a)) return set.has(a) || ownText(a).length > 1; return false; })()));
    const txt = e => { let t = ''; const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); for (let n; (n = w.nextNode());) { const p = n.parentElement; if (!p.closest(SKIP) && !closedAnswer(p) && shown(p)) t += n.textContent; } return t.replace(/\s+/g, ' ').trim(); };
    const style = e => { const c = getComputedStyle(e), w = +c.fontWeight; return { fs: Math.round(parseFloat(c.fontSize)), w: w >= 600 ? 600 : w >= 500 ? 500 : 400, col: c.color }; };
    const info = blocks.map(e => { const st = style(e); return { e, ...st, key: `${st.fs}/${st.w}/${st.col}`, text: txt(e), tag: e.tagName, heading: /^H[1-6]$|^SUMMARY$/.test(e.tagName) || e.hasAttribute('data-dominant') }; })
      .filter((b, i, a) => b.text && !a.some(o => o !== b && o.e.contains(b.e) && o.key === b.key)); // nested same-style wrappers count once
    if (!info.length) return { id: s.id || 'section', hero: s === heroOf, empty: true };
    const largest = Math.max(...info.map(b => b.fs));
    const bodyCand = info.filter(b => /^(P|LI|DD)$/.test(b.tag) && !b.heading), bySize = {};
    for (const b of bodyCand) bySize[b.fs] = (bySize[b.fs] || 0) + b.text.length;
    const smaller = info.filter(b => b.fs < largest);
    // a section of one size only (a single statement or heading) has no body to compare with
    const body = bodyCand.length ? +Object.entries(bySize).sort((a, b) => b[1] - a[1])[0][0] : smaller.length ? Math.min(...smaller.map(b => b.fs)) : null;
    const levels = [...new Set(info.map(b => b.key))];
    // consecutive equal paragraphs (document order, a heading resets)
    let prev = null, twin = null;
    for (const b of info) { if (b.heading) { prev = null; continue; } if (prev && prev.key === b.key && prev.text.length > 120 && b.text.length > 120 && prev.e.parentElement === b.e.parentElement) twin = twin || `${prev.text.slice(0, 30)}… / ${b.text.slice(0, 30)}…`; prev = b; }
    // intro: the block right after the main heading
    const top = info.find(b => b.fs === largest), mainEl = top.e.closest('h1,h2,h3,[data-dominant]') || top.e, main = { e: mainEl };
    const mi = info.findIndex(b => mainEl.contains(b.e)), intro = info.slice(mi + 1).find(b => !mainEl.contains(b.e));
    let introInfo = null;
    if (intro && !intro.heading && intro.fs < largest && /^(P|DIV|SPAN)$/.test(intro.tag)) {
      const sentences = (intro.text.match(/[.!?](\s+|$)(?=[A-ZÅÄÖ0-9]|$)/g) || []).length || 1;
      const hr = main.e.getBoundingClientRect(), ir = intro.e.getBoundingClientRect();
      let space = null;
      if (ir.top >= hr.bottom - 1 && ir.left < hr.right && ir.right > hr.left) { // intro under the heading
        const nexts = [...s.querySelectorAll('p,li,dd,h2,h3,h4,summary,a.btn,[data-cta],img,figure,ul,ol,dl,form,details,svg')].filter(e => shown(e) && !intro.e.contains(e) && !e.contains(intro.e) && !main.e.contains(e) && e.getBoundingClientRect().top >= ir.bottom - 1
          && e.getBoundingClientRect().left < ir.right && e.getBoundingClientRect().right > ir.left); // same column only: a neighbour column is not 'next'
        if (nexts.length) { const nt = Math.min(...nexts.map(e => e.getBoundingClientRect().top)); space = { a: Math.round(ir.top - hr.bottom), b: Math.round(nt - ir.bottom) }; }
      }
      introInfo = { len: intro.text.length, sentences, text: intro.text.slice(0, 50), space };
    }
    const chars = info.filter((b, i, a) => !a.some(o => o !== b && o.e.contains(b.e))).reduce((n, b) => n + b.text.length, 0);
    return { id: s.id || 'section', hero: s === heroOf, largest, body, ratio: body ? largest / body : null, levels: levels.length, levelList: levels, twin, intro: introInfo, chars };
  });
};

const browser = await chromium.launch(), rows = [];
for (const w of widths) {
  const p = await browser.newPage({ viewport: { width: w, height: w < 500 ? 844 : Math.round(w * .62) } });
  await p.emulateMedia({ reducedMotion: 'reduce' });
  for (const pg of pages) {
    await p.goto(pathToFileURL(join(site, pg)).href); await p.waitForTimeout(150);
    for (const s of await p.evaluate(measure)) {
      if (s.empty) continue;
      const at = `${pg} @${w} #${s.id}`, phone = w < 900, min = s.hero ? (phone ? LIM.heroPhone : LIM.heroWide) : (phone ? LIM.phone : LIM.wide);
      rows.push({ page: pg, w, id: s.id, hero: s.hero, ratio: s.ratio && +s.ratio.toFixed(2), largest: s.largest, body: s.body, levels: s.levels, chars: s.chars, intro: s.intro?.len ?? null });
      if (table) continue;
      if (s.ratio !== null) check(s.ratio >= min - 1e-6, `${at}: largest ${s.largest}px / body ${s.body}px = ${s.ratio.toFixed(2)} (>= ${min}${s.hero ? ', hero' : ''})`);
      check(s.levels <= LIM.levels, `${at}: ${s.levels} text levels (<= ${LIM.levels})${s.levels > LIM.levels ? ' — ' + s.levelList.join(' | ') : ''}`);
      check(!s.twin, `${at}: no two equal paragraphs over ${LIM.para} chars in a row${s.twin ? ' — ' + s.twin : ''}`);
      if (s.intro) check(s.intro.len <= LIM.intro && s.intro.sentences <= 1, `${at}: intro one sentence <= ${LIM.intro} chars (${s.intro.sentences} sentences, ${s.intro.len} chars: "${s.intro.text}")`);
      if (w === widths[0]) check(s.chars <= (s.hero ? LIM.heroChars : LIM.chars), `${pg} #${s.id}: ${s.chars} visible characters (<= ${s.hero ? LIM.heroChars : LIM.chars}${s.hero ? ', hero' : ''})`);
      if (s.intro?.space) check(s.intro.space.a < s.intro.space.b, `${at}: heading→intro ${s.intro.space.a}px < intro→next ${s.intro.space.b}px`);
    }
  }
  await p.close();
}
await browser.close();
if (table) { console.log(JSON.stringify(rows)); process.exit(0); }
console.log(failures ? `\n${failures} FAIL` : '\nALL PASS');
process.exit(failures ? 1 : 0);
