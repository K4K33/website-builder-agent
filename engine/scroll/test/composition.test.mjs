// Composition, calm and repetition (owner 11.12.2026, kierros 4). Applies to every client site.
//   node engine/scroll/test/composition.test.mjs <site>/index.html page.html [page.html ...] [--widths 390,1440]
// Sections = top-level <section> elements in <main>. Measured with reduced motion (final state), file:// load.
// A2a side    (>= 1100 px) the content blocks of each section (paragraphs, lists, pictures, columns: everything visible
//             outside the dominant heading) sit left, center or right, or spread wide (> .6 of the content width, no side);
//             at most 2 consecutive sections with all content on the same side. Headings may all stay left (owner 14.12.2026,
//             kierros 9; before that the heading's own place was measured). A section with no content but its heading: NOTE.
// A2b one     the largest text of a section is its h1/h2 or inside [data-dominant], no other text is as large, and it is
//     dominant >= 1.4x the next size at >= 900 px, >= 1.25x below (two steps of a 1.2 scale; phone scales are compressed).
// A2c mass    consecutive paragraphs / list items without a heading between: <= 280 characters, or <= 560 when the run
//             carries a highlight (<strong>, <b>, <mark>): emphasise, do not delete.
// A1  calm    a section with a call to action (a.btn, [data-cta]) outside a form has no FAQ (details) and no form fields;
//             the space between the content of two sections is 56-144 px at >= 1100 px and 40-112 px below.
// A3  repeat  a demo company (demot/<slug>.html) is named or pictured (visible text, or an image file starting with the slug);
//             a [data-compare] figure with exactly two pictures (before/after) is one picture
//             at most N_PAGE times per page and N_SITE times on the site; the site is about the studio, demos are a part.
//     mood    an AI picture (img[data-ai]) outside a demo frame or thumbnail is a mood picture: it needs data-mood with the
//             reason (>= 30 characters) on the img or its figure, at most one per page. A mood picture that does not show
//             a real page has to earn its place; otherwise it goes.
import { createRequire } from 'node:module';
import { existsSync, readdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');

export const LIM = { side: 2, ratioWide: 1.4, ratioNarrow: 1.25, mass: 280, massHl: 560, gapWide: [56, 144], gapNarrow: [40, 112], nPage: 3, nSite: 6, mood: 30 };
const args = process.argv.slice(2), wi = args.indexOf('--widths');
const widths = wi >= 0 ? args.splice(wi, 2)[1].split(',').map(Number) : [390, 1440];
const [home, ...pages] = args;
if (!home || !pages.length) { console.error('usage: node composition.test.mjs <site/index.html> <page.html> [...] [--widths 390,1440]'); process.exit(2); }
const site = resolve(dirname(home));
const slugs = existsSync(join(site, 'demot')) ? readdirSync(join(site, 'demot')).filter(f => f.endsWith('.html')).map(f => f.slice(0, -5)) : [];
let failures = 0;
const check = (ok, msg) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); if (!ok) failures++; };

const measure = (slugs) => {
  const shown = e => { const r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width > 0 && r.height > 0 && c.visibility !== 'hidden' && +c.opacity > .01; };
  const own = e => [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim().length > 1);
  const SKIP = '[data-demo-frame],[data-demo-thumb],[aria-hidden="true"],.chip,button,a.btn,[data-cta],label,input,textarea,select,figcaption,.sr-only';
  const secs = [...document.querySelectorAll('main section')].filter(s => !s.parentElement.closest('section'));
  let prevBottom = null;
  const out = secs.map(s => {
    const id = s.id || s.className || 'section';
    const els = [...s.querySelectorAll('*')].filter(e => shown(e) && own(e) && !e.closest(SKIP));
    const sizes = els.map(e => ({ e, fs: parseFloat(getComputedStyle(e).fontSize) })).sort((a, b) => b.fs - a.fs);
    const top = sizes[0], o = { id };
    if (top) {
      const dom = top.e.closest('h1,h2,[data-dominant]'), unit = dom || top.e;
      const others = sizes.filter(x => !unit.contains(x.e) && !x.e.contains(unit));
      o.dominantOk = !!dom && !!(dom.matches('[data-dominant]') || dom.closest('section') === s);
      o.top = `${top.fs}px ${top.e.tagName}`; o.next = others[0] ? `${others[0].fs}px ${others[0].e.tagName} "${others[0].e.textContent.trim().slice(0, 30)}"` : '-';
      o.ratio = others[0] ? top.fs / others[0].fs : 9;
      const sr = s.getBoundingClientRect(), cs = getComputedStyle(s), wrap = s.querySelector(':scope > .wrap') || s, ws = getComputedStyle(wrap), wr = wrap.getBoundingClientRect();
      const cl = wr.left + parseFloat(ws.paddingLeft), cw = wr.width - parseFloat(ws.paddingLeft) - parseFloat(ws.paddingRight);
      const hr = unit.getBoundingClientRect(), rel = (hr.left - cl) / cw;
      o.head = getComputedStyle(top.e).textAlign === 'center' && Math.abs((hr.left + hr.right) / 2 - (cl + cw / 2)) < cw * .1 ? 'center' : rel < .2 ? 'left' : rel > .4 ? 'right' : 'indent';
      // A2a (owner 14.12., kierros 9): the place of the content blocks (paragraphs, lists, pictures, columns), not of the heading.
      // Content = visible text or media outside the dominant heading unit. Spread over > .6 of the width = wide (no side).
      const MEDIA = 'img,picture,video,canvas,svg,input,textarea,select,details,a.btn,[data-cta],[data-demo-frame],[data-demo-thumb]';
      const blocks = [...s.querySelectorAll('*')].filter(e => shown(e) && !unit.contains(e) && !e.contains(unit) && !e.closest('[aria-hidden="true"],.sr-only') && !e.parentElement.closest('svg')
        && (e.matches(MEDIA) || own(e))).flatMap(e => {
          if (e.matches(MEDIA)) return [e.getBoundingClientRect()];
          // text: the line boxes of its own text, not the block box (a short line in a full-width <p> sits on one side)
          return [...e.childNodes].filter(n => n.nodeType === 3 && n.textContent.trim()).flatMap(n => { const r = document.createRange(); r.selectNodeContents(n); return [...r.getClientRects()]; });
        }).filter(r => r.width > 0 && r.height > 0);
      if (blocks.length) {
        const L = (Math.min(...blocks.map(r => r.left)) - cl) / cw, R = (Math.max(...blocks.map(r => r.right)) - cl) / cw, mid = (L + R) / 2;
        o.side = R - L > .6 ? 'wide' : Math.abs(mid - .5) < .1 ? 'center' : mid < .5 ? 'left' : 'right';
        o.rel = `${L.toFixed(2)}-${R.toFixed(2)}`;
      } else { o.side = null; o.rel = 'no content apart from the heading'; }
    }
    // text mass
    let run = 0, hl = false, worst = { n: 0, over: -1e9 };
    // visible text only: hover duplicates, demo thumbnails and hidden labels do not count
    const txt = e => { let t = ''; const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); for (let n; (n = w.nextNode());) if (!n.parentElement.closest(SKIP) && shown(n.parentElement)) t += n.textContent; return t.replace(/\s+/g, ' ').trim(); };
    for (const e of s.querySelectorAll('h1,h2,h3,h4,h5,h6,summary,dt,p,li,dd')) {
      if (!shown(e) || e.closest(SKIP)) continue;
      if (/^(H\d|SUMMARY|DT)$/.test(e.tagName)) { run = 0; hl = false; continue; }
      if (e.tagName === 'LI' && e.querySelector('h3,h4,h5,p')) continue;
      if (e.parentElement.closest('p,li,dd')) continue;
      const t = txt(e); if (!t) continue; run += t.length; hl = hl || !!e.querySelector('strong,b,mark');
      const over = run - (hl ? 560 : 280); if (over > worst.over) worst = { n: run, hl, over, at: t.slice(0, 40) };
    }
    o.mass = worst;
    // calm
    const ctas = [...s.querySelectorAll('a.btn,[data-cta]')].filter(a => shown(a) && !a.closest('form'));
    o.ctaCrowd = ctas.length && [...s.querySelectorAll('details,input,select,textarea')].some(shown) ? ctas[0].textContent.trim() : null;
    const content = [...s.querySelectorAll('*')].filter(e => shown(e) && (own(e) || e.matches('img,picture,svg,video,input,textarea,a.btn,details'))).map(e => e.getBoundingClientRect());
    if (content.length) { const ct = Math.min(...content.map(r => r.top)), cb = Math.max(...content.map(r => r.bottom)); o.gap = prevBottom == null ? null : Math.round(ct - prevBottom); prevBottom = cb; }
    return o;
  });
  // repetition: visible text in the whole body (footer included) and visible pictures
  const text = document.body.innerText.toLowerCase(), rep = {};
  for (const sl of slugs) {
    const words = (text.match(new RegExp(`(^|[^a-zåäö])${sl}`, 'g')) || []).length;
    // a before/after pair ([data-compare] holding exactly two pictures) is one depiction (owner 14.12., hero B); any other picture counts alone
    const pics = new Set([...document.querySelectorAll('img')].filter(i => shown(i) && (i.currentSrc || i.src).split('/').pop().startsWith(sl)).map(i => { const c = i.closest('[data-compare]'); return c && c.querySelectorAll('img').length === 2 ? c : i; })).size;
    rep[sl] = { words, pics, n: words + pics, where: [...document.querySelectorAll('img')].filter(i => shown(i) && (i.currentSrc || i.src).split('/').pop().startsWith(sl)).map(i => i.src.split('/').pop()).join(',') };
  }
  const mood = [...document.querySelectorAll('img[data-ai]')].filter(i => !i.closest('[data-demo-frame],[data-demo-thumb]'))
    .map(i => ({ src: i.src.split('/').pop(), why: (i.closest('[data-mood]')?.getAttribute('data-mood') || '').trim() }));
  return { secs: out, rep, mood };
};

const browser = await chromium.launch(), site_rep = {};
for (const w of widths) {
  const p = await browser.newPage({ viewport: { width: w, height: w < 500 ? 844 : Math.round(w * .62) } });
  await p.emulateMedia({ reducedMotion: 'reduce' });
  for (const pg of pages) {
    await p.goto(pathToFileURL(join(site, pg)).href); await p.waitForTimeout(150);
    const { secs, rep, mood } = await p.evaluate(measure, slugs), wide = w >= 1100, at = `${pg} @${w}`;
    const min = w >= 900 ? LIM.ratioWide : LIM.ratioNarrow, [g0, g1] = wide ? LIM.gapWide : LIM.gapNarrow;
    secs.forEach((s, i) => {
      if (s.top) {
        check(s.dominantOk, `${at} #${s.id}: the largest text (${s.top}) is the section heading or [data-dominant]`);
        check(s.ratio >= min - 1e-6, `${at} #${s.id}: one dominant heading ${s.top} vs ${s.next} = ${s.ratio.toFixed(2)} (>= ${min})`);
      }
      check(s.mass.over <= 0, `${at} #${s.id}: text mass ${s.mass.n} chars${s.mass.hl ? ' with a highlight' : ''} (<= ${s.mass.hl ? LIM.massHl : LIM.mass})${s.mass.over > 0 ? ` at "${s.mass.at}"` : ''}`);
      check(!s.ctaCrowd, `${at} #${s.id}: call to action has room (no FAQ or form fields in the same section)${s.ctaCrowd ? ` — "${s.ctaCrowd}"` : ''}`);
      if (s.gap != null) check(s.gap >= g0 && s.gap <= g1, `${at} #${s.id}: space above ${s.gap} px (${g0}-${g1})`);
    });
    if (wide) {
      let n = 1; secs.forEach((s, i) => { if (i && s.side && s.side !== 'wide' && s.side === secs[i - 1].side) n++; else n = 1;
        if (s.top && !s.side) console.log(`NOTE  ${at} #${s.id}: content place not judged (${s.rel})`);
        else if (s.side) check(n <= LIM.side, `${at} #${s.id}: content place ${s.side} (${s.rel} of the width; heading ${s.head}), ${n} in a row (<= ${LIM.side})`); });
    }
    if (w === widths[0]) {
      for (const [sl, r] of Object.entries(rep)) { check(r.n <= LIM.nPage, `${pg}: demo "${sl}" ${r.n} times (${r.words} named, ${r.pics} pictures ${r.where}; <= ${LIM.nPage} per page)`); site_rep[sl] = (site_rep[sl] || 0) + r.n; }
      check(mood.length <= 1, `${pg}: at most one mood picture (${mood.length})`);
      for (const m of mood) check(m.why.length >= LIM.mood, `${pg}: mood picture ${m.src} has data-mood with its reason (>= ${LIM.mood} chars)`);
    }
  }
  await p.close();
}
for (const [sl, n] of Object.entries(site_rep)) check(n <= LIM.nSite, `site: demo "${sl}" ${n} times on all pages (<= ${LIM.nSite})`);
await browser.close();
console.log(failures ? `\n${failures} FAIL` : '\nALL PASS');
process.exit(failures ? 1 : 0);
