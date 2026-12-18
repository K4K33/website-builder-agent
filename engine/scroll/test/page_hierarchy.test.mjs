// Page-level text hierarchy (owner 13.12.2026, kierros 8). typography_hierarchy judges one section; this judges the whole page:
// one display text (the hero), a fixed ladder of heading sizes below it, list names above their descriptions, no clipped text.
//   node engine/scroll/test/page_hierarchy.test.mjs <site>/index.html page.html [...] [--widths 390,768,1100,1366,1440,1920] [--table]
// Headings = visible h1-h4, summary, [data-dominant] with own text, outside demo frames/thumbs, aria-hidden, buttons and labels.
// Sizes are clustered: sizes within LIM.same (10 %) of each other are one level. hero = largest heading in the first section
// (or [data-hero]) — any text in it, a giant price in a <p> too; closing = the heading of the last section in <main> (or [data-closing]), allowed between h2 and display.
// P1 levels   2..5 heading levels on the page, counting display (a page with no h3 has 2), and with body text >= 3 roles.
// P2 ladder   consecutive heading levels (closing excluded) differ by >= 1.5 at >= 900 px, >= 1.3 on a phone;
//             every h2-level heading / body >= 2.2 (phone 1.7), the section limit of typography_hierarchy.
// P3 display  only the hero is display size: nothing outside the hero >= 0.8 x hero; the closing heading <= 0.75 x hero.
// P4 big      headings >= 0.6 x hero (phone 0.75: a phone scale is tighter): at most 2 per page (the hero and the closing).
// P5 lists    a list item's name (h3/h4/strong/b/dt/[data-name]) is >= 1.35 x its description (phone 1.25), or >= 1.15 x and 200 heavier.
// P6 clip     no text outside the viewport, no horizontal page scroll, no text cut by an overflow-hidden ancestor or ellipsis.
// P7 quiet    pages with >= 4 sections have at least one quiet section: its largest text <= 0.75 x the largest such text (not hero/closing);
//             only a short marked [data-dominant] that is no heading and holds none (an address) is left out.
//             Or (owner 14.12.2026, kierros 9): every such section's largest text is one size (±2 px) and the closing heading is
//             >= 1.4 x that size; sizes that are nearly but not quite equal (56 vs 50 px) fail both ways.
//             Kierros 10 (owner 15.12.2026): a closing is a call to action: the last section (or [data-closing]) with a.btn,
//             [data-cta] or a submit button and no FAQ or form (details, summary, form, inputs, [data-faq]). A page that ends with a
//             FAQ or a form needs no closing (NOTE); the front page (index.html or body[data-front]) always does; a FAQ or form
//             marked [data-closing] fails.
//             Judged at >= 900 px only: below that, body >= 18 px and heading/body >= 1.7 (typography_hierarchy) leave no room for a smaller
//             section heading, so a phone shows quietness by space and weight.
import { createRequire } from 'node:module';
import { basename, dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');

export const LIM = { same: 1.1, step: 1.5, stepPhone: 1.3, body: 2.2, bodyPhone: 1.7, display: 0.8, closing: 0.75, big: 0.6, bigPhone: 0.75, bigMax: 2, list: 1.35, listPhone: 1.25, listWeighted: 1.15, quiet: 0.75, sameSec: 2, closeOverSec: 1.4, maxLevels: 5, minLevels: 2 };
const args = process.argv.slice(2), table = args.includes('--table'); if (table) args.splice(args.indexOf('--table'), 1);
const wi = args.indexOf('--widths'), widths = wi >= 0 ? args.splice(wi, 2)[1].split(',').map(Number) : [390, 768, 1100, 1366, 1440, 1920];
const [home, ...pages] = args;
if (!home || !pages.length) { console.error('usage: node page_hierarchy.test.mjs <site/index.html> <page.html> [...] [--widths ...] [--table]'); process.exit(2); }
const site = resolve(dirname(home));
let failures = 0;
const check = (ok, msg) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); if (!ok) failures++; };

const measure = () => {
  const SKIP = '[data-demo-frame],[data-demo-thumb],[aria-hidden="true"],button,a.btn,[data-cta],label,input,textarea,select,.sr-only,[hidden],header,footer,nav';
  const shown = e => { const r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width > 0 && r.height > 0 && c.visibility !== 'hidden' && +c.opacity > .01 && c.display !== 'none'; };
  const own = e => [...e.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join('').replace(/\s+/g, ' ').trim();
  const fs0 = e => parseFloat(getComputedStyle(e).fontSize), fw = e => +getComputedStyle(e).fontWeight;
  // a heading's size is its largest visible text (a giant <span> inside a small <h1> counts as the span)
  const fs = e => Math.max(own(e).length ? fs0(e) : 0, ...[...e.querySelectorAll('*')].filter(c => !c.closest(SKIP) && shown(c) && own(c).length).map(fs0));
  const name = e => `${e.tagName.toLowerCase()}${e.id ? '#' + e.id : ''} "${(e.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 34)}"`;
  const secs = [...document.querySelectorAll('main section')].filter(s => !s.parentElement.closest('section'));
  const heroSec = secs.find(s => s.hasAttribute('data-hero')) || secs[0];
  // owner 15.12.2026 (kierros 10): a closing is a call to action. A FAQ or a form at the end of a page is no closing, even if marked.
  const FAQFORM = 'details,summary,form,input,textarea,select,[data-faq]', CTA = 'a.btn,[data-cta],button[type=submit]';
  const marked = secs.find(s => s.hasAttribute('data-closing')), lastSec = secs[secs.length - 1], cand = marked || lastSec;
  const faqForm = s => !!(s && s.querySelector(FAQFORM));
  const closeSec = cand && cand !== heroSec && !faqForm(cand) && cand.querySelector(CTA) ? cand : null;
  const closeInfo = { real: !!closeSec, markedFaqForm: !!marked && faqForm(marked), lastFaqForm: faqForm(lastSec), front: document.body.hasAttribute('data-front') };
  const heads = [...document.querySelectorAll('main :is(h1,h2,h3,h4,summary,[data-dominant])')]
    .filter(e => !e.closest(SKIP) && shown(e) && (e.innerText || '').trim().length > 1 && !e.parentElement.closest('h1,h2,h3,h4,summary,[data-dominant]'))
    .map(e => { const sec = e.closest('section'); const top = secs.find(s => s.contains(e)); return { e, fs: fs(e), tag: e.tagName, name: name(e), sec: top, hero: top === heroSec, closing: !!closeSec && top === closeSec }; });
  // body: the size carrying most characters among p, li, dd
  const bySize = {};
  for (const e of document.querySelectorAll('main :is(p,li,dd)')) if (!e.closest(SKIP) && shown(e) && own(e).length > 1) { const k = Math.round(fs(e)); bySize[k] = (bySize[k] || 0) + own(e).length; }
  const body = +(Object.entries(bySize).sort((a, b) => b[1] - a[1])[0] || [16])[0];
  // hero = the largest visible text in the hero section, heading or not (a giant price in a <p> is display text too)
  const hero = Math.max(0, ...[...heroSec.querySelectorAll('*')].filter(e => !e.closest(SKIP) && shown(e) && own(e).length > 1).map(fs0));
  // clusters: sort sizes descending, a new level starts when the size drops below the level's top / LIM.same
  const levels = []; for (const h of heads.filter(h => !h.closing).sort((a, b) => b.fs - a.fs)) { const L = levels[levels.length - 1]; if (L && L.top / h.fs < 1.1) L.items.push(h); else levels.push({ top: h.fs, items: [h] }); }
  const lv = levels.map(L => ({ top: L.top, low: Math.min(...L.items.map(i => i.fs)), n: L.items.length, ex: L.items[0].name, tags: [...new Set(L.items.map(i => i.tag))].join('/') }));
  // list items: a name element and a description paragraph inside one li / dt+dd / [data-item]
  const lists = [];
  for (const it of document.querySelectorAll('main :is(li,[data-item])')) {
    if (it.closest(SKIP) || !shown(it)) continue;
    const nm = it.querySelector(':scope :is(h3,h4,h5,strong,b,dt,[data-name])'), ds = it.querySelector(':scope p, :scope dd');
    if (!nm || !ds || nm.contains(ds) || ds.contains(nm) || !shown(nm) || !shown(ds) || own(ds).length < 8 || nm.closest(SKIP)) continue;
    if (ds.closest('li,[data-item]') !== it) continue;
    lists.push({ name: name(nm), r: fs(nm) / fs(ds), dw: fw(nm) - fw(ds), nf: fs(nm), df: fs(ds) });
  }
  // clipping: text rects outside the viewport or outside an overflow-clipping ancestor
  const clip = [], W = document.documentElement.clientWidth;
  if (document.documentElement.scrollWidth > W + 1) clip.push(`page scrolls sideways (${document.documentElement.scrollWidth} > ${W})`);
  const tw = document.createTreeWalker(document.querySelector('main') || document.body, NodeFilter.SHOW_TEXT);
  const seen = new Set();
  for (let n; (n = tw.nextNode());) {
    const p = n.parentElement; if (!n.textContent.trim() || !p || p.closest(SKIP) || seen.has(p) || !shown(p)) continue;
    let o = 1; for (let a = p; a; a = a.parentElement) o *= +getComputedStyle(a).opacity; if (o < .1) continue;
    const r = document.createRange(); r.selectNodeContents(n); const rs = [...r.getClientRects()].filter(q => q.width > 0);
    if (!rs.length) continue;
    const right = Math.max(...rs.map(q => q.right)), left = Math.min(...rs.map(q => q.left));
    let why = '';
    if (right > W + 1 || left < -1) why = `outside the viewport (${Math.round(left)}..${Math.round(right)} of ${W})`;
    if (!why && getComputedStyle(p).textOverflow === 'ellipsis' && p.scrollWidth > p.clientWidth + 1) why = 'cut with an ellipsis';
    if (!why) for (let a = p; a && a !== document.body; a = a.parentElement) {
      const c = getComputedStyle(a); if (c.overflowX === 'visible' && c.overflowY === 'visible' && c.clipPath === 'none') continue;
      const ar = a.getBoundingClientRect(), cut = rs.some(q => (c.overflowX !== 'visible' && (q.right > ar.right + 1 || q.left < ar.left - 1)) || (c.overflowY !== 'visible' && (q.bottom > ar.bottom + 1 || q.top < ar.top - 1)));
      if (cut && !(c.overflowY === 'auto' || c.overflowY === 'scroll' || c.overflowX === 'auto' || c.overflowX === 'scroll')) { why = `cut by ${a.tagName.toLowerCase()}${a.className ? '.' + String(a.className).split(' ')[0] : ''} (overflow ${c.overflowX}/${c.overflowY})`; break; }
    }
    if (why) { seen.add(p); clip.push(`${name(p)} ${why}`); }
  }
  // quiet section: a non-hero, non-closing section whose largest text is <= quiet x the largest such text. Only a marked, short,
  // non-heading [data-dominant] (an address, a number: <= 40 chars, no heading inside) is left out; any other big text counts
  const exempt = e => { const d = e.closest('[data-dominant]'); return !!d && !d.matches('h1,h2,h3,h4') && !d.querySelector('h1,h2,h3,h4') && !d.closest('h1,h2,h3,h4') && (d.innerText || '').trim().length <= 40; };
  const secTop = secs.filter(s => s !== heroSec && s !== closeSec).map(s => Math.max(0, ...[...s.querySelectorAll('*')].filter(e => !e.closest(SKIP) && shown(e) && own(e).length > 1 && !exempt(e)).map(fs0))).filter(x => x > 0);
  const quiet = secTop.length ? Math.min(...secTop) / Math.max(...secTop) : null;
  const closing = heads.filter(h => h.closing).sort((a, b) => b.fs - a.fs)[0];
  return { hero, body, lv, sections: secs.length, outside: heads.filter(h => !h.hero && !h.closing && h.fs >= .8 * hero - .01).map(h => `${h.name} ${Math.round(h.fs)}px`),
    closing: closing ? { fs: closing.fs, name: closing.name } : null, bigs: heads.map(h => ({ r: h.fs / hero, t: `${h.name} ${Math.round(h.fs)}px` })),
    lists, clip: clip.slice(0, 12), quiet, closeInfo, secRange: secTop.length ? [Math.min(...secTop), Math.max(...secTop)] : [0, 0], all: heads.map(h => ({ name: h.name, fs: Math.round(h.fs), hero: h.hero, closing: h.closing })) };
};

const browser = await chromium.launch(), rows = [];
for (const w of widths) {
  const p = await browser.newPage({ viewport: { width: w, height: w < 500 ? 844 : Math.round(w * .62) } });
  await p.emulateMedia({ reducedMotion: 'reduce' });
  for (const pg of pages) {
    await p.goto(pathToFileURL(join(site, pg)).href); await p.waitForTimeout(150);
    const m = await p.evaluate(measure), at = `${pg} @${w}`, phone = w < 900, step = phone ? LIM.stepPhone : LIM.step;
    if (table) { rows.push({ page: pg, w, hero: Math.round(m.hero), body: m.body, levels: m.lv.map(l => `${Math.round(l.top)}${l.low < l.top - .5 ? '-' + Math.round(l.low) : ''}px ×${l.n} ${l.tags} (${l.ex})`), closing: m.closing && Math.round(m.closing.fs), all: m.all }); continue; }
    const n = m.lv.length, roles = n + 1;
    check(n >= LIM.minLevels && n <= LIM.maxLevels && roles >= 3, `${at}: ${n} heading levels (${LIM.minLevels}-${LIM.maxLevels}, with body ${roles} roles >= 3): ${m.lv.map(l => Math.round(l.top) + 'px').join(' / ')} / body ${m.body}px`);
    for (let i = 1; i < n; i++) { const r = m.lv[i - 1].low / m.lv[i].top; check(r >= step - 1e-6, `${at}: level ${Math.round(m.lv[i - 1].low)}px → ${Math.round(m.lv[i].top)}px = ${r.toFixed(2)} (>= ${step}) [${m.lv[i].ex}]`); }
    const h2 = m.lv[1]; if (h2) { const r = h2.low / m.body, min = phone ? LIM.bodyPhone : LIM.body; check(r >= min - 1e-6, `${at}: section heading ${Math.round(h2.low)}px / body ${m.body}px = ${r.toFixed(2)} (>= ${min})`); }
    check(!m.outside.length, `${at}: only the hero is display size (>= ${LIM.display} x ${Math.round(m.hero)}px)${m.outside.length ? ' — ' + m.outside.join('; ') : ''}`);
    if (m.closing) check(m.closing.fs <= LIM.closing * m.hero + .5, `${at}: closing ${Math.round(m.closing.fs)}px <= ${LIM.closing} x hero ${Math.round(m.hero)}px [${m.closing.name}]`);
    { const lim = phone ? LIM.bigPhone : LIM.big, big = m.bigs.filter(b => b.r >= lim - 1e-4).map(b => b.t); check(big.length <= LIM.bigMax, `${at}: ${big.length} headings >= ${lim} x hero (<= ${LIM.bigMax})${big.length > LIM.bigMax ? ' — ' + big.join('; ') : ''}`); }
    for (const l of m.lists) { const min = phone ? LIM.listPhone : LIM.list, ok = l.r >= min - 1e-6 || (l.r >= LIM.listWeighted && l.dw >= 200); check(ok, `${at}: list name dominates description ${Math.round(l.nf)}/${Math.round(l.df)}px = ${l.r.toFixed(2)}, weight +${l.dw} (>= ${min}, or >= ${LIM.listWeighted} and +200) [${l.name}]`); }
    check(!m.clip.length, `${at}: no clipped or overflowing text${m.clip.length ? ' — ' + m.clip.join('; ') : ''}`);
    // owner 15.12. (kierros 10): a FAQ/form marked [data-closing] is no closing; the front page must end with a closing call to action.
    if (m.closeInfo.markedFaqForm) check(false, `${at}: [data-closing] marks a FAQ or form section: that is no closing (a closing is a call to action)`);
    if (m.closeInfo.front || basename(pg) === 'index.html') check(m.closeInfo.real, `${at}: the front page ends with a closing (a last section with a call to action, no FAQ or form)`);
    if (w >= 900 && m.sections >= 4 && m.quiet !== null) {
      // owner 14.12. (kierros 9): one section-heading size (±2 px) is allowed instead of a quiet section, but then the closing
      // carries the page's contrast: >= 1.4 x that size. Nearly equal (e.g. 56 vs 50 px) is neither and fails.
      const [lo, hi] = m.secRange, same = hi - lo <= LIM.sameSec + 1e-6;
      // owner 15.12. (kierros 10): a page that ends with a FAQ or a form (and is not the front page) needs no closing.
      if (same && !m.closing && m.closeInfo.lastFaqForm && !m.closeInfo.markedFaqForm && !(m.closeInfo.front || basename(pg) === 'index.html'))
        console.log(`NOTE  ${at}: one section-heading size ${Math.round(lo)}-${Math.round(hi)}px; the page ends with a FAQ or form, so no closing is required`);
      else if (same) check(!!m.closing && m.closing.fs >= LIM.closeOverSec * hi - .5, `${at}: a quiet section: one section-heading size ${Math.round(lo)}-${Math.round(hi)}px (±${LIM.sameSec}), so the closing ${m.closing ? Math.round(m.closing.fs) + 'px [' + m.closing.name + ']' : '(none)'} >= ${LIM.closeOverSec} x ${Math.round(hi)}px`);
      else check(m.quiet <= LIM.quiet + 1e-6, `${at}: a quiet section (quietest section's largest text / loudest = ${m.quiet.toFixed(2)} <= ${LIM.quiet}; or one size ±${LIM.sameSec} px: here ${Math.round(lo)}-${Math.round(hi)}px)`);
    }
  }
  await p.close();
}
await browser.close();
if (table) { console.log(JSON.stringify(rows)); process.exit(0); }
console.log(failures ? `\n${failures} FAIL` : '\nALL PASS');
process.exit(failures ? 1 : 0);
