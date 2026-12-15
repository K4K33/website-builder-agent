// Detail rules (owner 15.12.2026, kierros 11): general builder rules, not fixes of one site.
//   node engine/scroll/test/details.test.mjs <site/index.html> <page.html> [...] [--widths 390,768,1100,1440,1920]
// D1 top line  side-by-side siblings of one kind (same tag and classes; steps, cards, columns) start on one top line (±2 px), unless their
//              container (or an ancestor) is marked [data-stagger] as an intended stagger. Judged with reduced motion (no reveals).
// D2 FAQ lines a FAQ (an element with >= 2 <details> children) draws the same separator lines on every row at every width:
//              each item has a line directly above it (its own border-top, the FAQ's border-top or the bottom border of the
//              item above it) and the same for below; every item must have the same pair.
// D4 card fx   [data-card-fx] is the one card interaction component (engine/experience: zoom = the picture scales inside its
//              frame on hover/focus; a tap toggles it on touch). One interaction per card: one token, no nested fx, and while
//              active exactly one descendant changes (its transform); no layout shift (the card, its siblings and the text
//              keep their boxes, the content is unchanged), nothing paints outside the card, and with reduced motion the
//              change has no transition (duration 0).
//              Every other picture link in <main> (an <a> holding an image, outside [data-card-fx]) has no hover interaction at all:
//              nothing changes and nothing is revealed on hover, so a card never gets a second or undeclared interaction.
// The signature-moment count (D3) is site-wide and lives in signature.test.mjs.
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');

export const LIM = { top: 2, line: 2 };
const args = process.argv.slice(2);
const wi = args.indexOf('--widths'), widths = wi >= 0 ? args.splice(wi, 2)[1].split(',').map(Number) : [390, 768, 1100, 1440, 1920];
const [home, ...pages] = args;
if (!home || !pages.length) { console.error('usage: node details.test.mjs <site/index.html> <page.html> [...] [--widths ...]'); process.exit(2); }
const site = resolve(dirname(home));
let failures = 0;
const check = (ok, msg) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); if (!ok) failures++; };

function measure(LIM) {
  const SKIP = '[data-demo-frame],[data-demo-thumb],[aria-hidden="true"],header,footer,nav,[hidden]';
  const shown = e => { const r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width > 0 && r.height > 0 && c.visibility !== 'hidden' && c.display !== 'none'; };
  const name = e => `${e.tagName.toLowerCase()}${e.id ? '#' + e.id : ''}${e.classList.length ? '.' + [...e.classList].join('.') : ''}`;
  const where = e => { const s = e.closest('section'); return s && s.id ? '#' + s.id : name(e.parentElement); };
  // D1: rows of side-by-side siblings of one kind: same tag and same classes (state classes xp-in/is-* and step classes s1, p2 … ignored)
  const kind = e => e.tagName + '.' + [...e.classList].filter(c => !/^(xp-|is-|fx-)/.test(c) && !/^[a-z]{1,2}\d+$/.test(c)).sort().join('.');
  const rows = [];
  for (const box of document.querySelectorAll('main *')) {
    if (box.closest(SKIP) || box.closest('[data-stagger]')) continue;
    const kids = [...box.children].filter(k => shown(k) && !['absolute', 'fixed'].includes(getComputedStyle(k).position));
    if (kids.length < 2) continue;
    const used = new Set();
    for (const a of kids) {
      if (used.has(a)) continue;
      const ra = a.getBoundingClientRect();
      const row = kids.filter(b => b.tagName === a.tagName && kind(b) === kind(a) && !used.has(b) && (() => { const rb = b.getBoundingClientRect();
        return rb.top < ra.bottom - 1 && rb.bottom > ra.top + 1; })());
      // side by side: no two in the row overlap horizontally
      const rs = row.map(e => e.getBoundingClientRect());
      const apart = rs.every((r, i) => rs.every((q, j) => i === j || r.right <= q.left + 1 || q.right <= r.left + 1));
      if (row.length >= 2 && apart) { row.forEach(e => used.add(e)); const tops = rs.map(r => r.top);
        rows.push({ at: `${where(box)} ${name(box)} > ${row.length} × ${a.tagName.toLowerCase()}`, spread: Math.max(...tops) - Math.min(...tops), tops: tops.map(Math.round) }); }
    }
  }
  // D2: FAQ separator lines
  const vis = (e, side) => { const c = getComputedStyle(e); return parseFloat(c[`border${side}Width`]) > 0 && c[`border${side}Style`] !== 'none' && !/rgba\([^)]*,\s*0\)$/.test(c[`border${side}Color`]); };
  const faqs = [];
  for (const f of document.querySelectorAll('main *')) {
    const items = [...f.children].filter(k => k.tagName === 'DETAILS' && shown(k));
    if (items.length < 2 || f.closest(SKIP)) continue;
    const fr = f.getBoundingClientRect(), R = items.map(i => i.getBoundingClientRect());
    const sig = items.map((it, i) => { const r = R[i];
      const over = (q) => q.left < r.right - 1 && q.right > r.left + 1;
      const above = vis(it, 'Top') || (vis(f, 'Top') && Math.abs(r.top - fr.top - parseFloat(getComputedStyle(f).borderTopWidth)) <= LIM.line)
        || items.some((o, j) => j !== i && over(R[j]) && Math.abs(R[j].bottom - r.top) <= LIM.line && vis(o, 'Bottom'));
      const below = vis(it, 'Bottom') || (vis(f, 'Bottom') && Math.abs(fr.bottom - parseFloat(getComputedStyle(f).borderBottomWidth) - r.bottom) <= LIM.line)
        || items.some((o, j) => j !== i && over(R[j]) && Math.abs(R[j].top - r.bottom) <= LIM.line && vis(o, 'Top'));
      return `${above ? 'line' : 'none'} above / ${below ? 'line' : 'none'} below`; });
    faqs.push({ at: `${where(f)} ${name(f)}`, sig, same: sig.every(s => s === sig[0]) });
  }
  return { rows, faqs };
}

// D4: hover/focus a card and compare
async function cardFx(p) {
  await p.evaluate(() => { let i = 0; for (const a of document.querySelectorAll('main a')) if (!a.closest('[data-card-fx],[data-demo-frame]') && !a.querySelector('[data-card-fx]') && a.querySelector('img,picture') && a.getClientRects().length) a.setAttribute('data-card-probe', i++); });
  const SEL = '[data-card-fx],[data-card-probe]';
  // finish every scroll reveal first (a running .96 -> 1 rise would read as a layout shift)
  if (await p.evaluate(() => { const x = document.querySelectorAll('[data-xp]:not(.xp-in)'); x.forEach(e => e.classList.add('xp-in')); return x.length; })) await p.waitForTimeout(1600);
  const n = await p.evaluate(S => document.querySelectorAll(S).length, SEL);
  const out = [];
  for (let i = 0; i < n; i++) {
    const snap = () => p.evaluate(i => { const c = document.querySelectorAll('[data-card-fx],[data-card-probe]')[i]; c.scrollIntoView({ block: 'center' });
      const all = [c, ...c.querySelectorAll('*')], sib = c.parentElement ? [...c.parentElement.children] : [];
      const box = e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map(v => Math.round(v * 2) / 2).join(','); };
      return { fx: c.hasAttribute('data-card-fx'), tok: (c.getAttribute('data-card-fx') || '').trim(), nested: c.querySelectorAll('[data-card-fx]').length, text: c.innerText,
        boxes: sib.map(box).concat([...c.querySelectorAll('h1,h2,h3,h4,p,figcaption,span')].map(box)),
        tf: all.map(e => { const s = getComputedStyle(e); return `${s.transform}|${s.opacity}|${s.filter}`; }),
        dur: all.map(e => getComputedStyle(e).transitionDuration),
        frame: (() => { const r = c.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; })(),
        paint: [...c.querySelectorAll('img,picture,video,canvas,svg')].map(e => { const r = e.getBoundingClientRect(); let a = e.parentElement, clip = null;
          while (a && a !== c.parentElement) { const s = getComputedStyle(a); if (/hidden|clip/.test(s.overflow + s.overflowX + s.overflowY)) { const q = a.getBoundingClientRect(); clip = [q.left, q.top, q.right, q.bottom]; break; } a = a.parentElement; }
          return { r: [r.left, r.top, r.right, r.bottom], clip }; }),
        name: (c.querySelector('h1,h2,h3,h4,figcaption,[data-name]') || c).innerText.replace(/\s+/g, ' ').trim().slice(0, 30) }; }, i);
    const a = await snap();
    const box = await p.evaluate(i => { const r = document.querySelectorAll('[data-card-fx],[data-card-probe]')[i].getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, i);
    await p.mouse.move(box[0], box[1]); await p.waitForTimeout(700);
    const b = await snap();
    await p.mouse.move(0, 0); await p.waitForTimeout(50);
    const changed = a.tf.map((t, j) => t !== b.tf[j]).filter(Boolean).length;
    const spill = b.paint.filter(x => { const lim = x.clip || b.frame; return x.r[0] < lim[0] - 1 && x.clip === null || x.r[1] < lim[1] - 1 && x.clip === null || (x.clip === null && (x.r[2] > lim[2] + 1 || x.r[3] > lim[3] + 1)); }).length;
    out.push({ i, fx: a.fx, name: a.name, tok: a.tok, nested: a.nested, changed, shift: a.boxes.join(';') !== b.boxes.join(';'), textSame: a.text === b.text,
      spill, maxDur: Math.max(...b.dur.flatMap(d => d.split(',').map(parseFloat))) });
  }
  return out;
}

const browser = await chromium.launch();
for (const w of widths) {
  for (const reduce of [true, false]) {
    const p = await browser.newPage({ viewport: { width: w, height: w < 500 ? 844 : Math.round(w * .62) }, hasTouch: false });
    await p.emulateMedia({ reducedMotion: reduce ? 'reduce' : 'no-preference' });
    for (const pg of pages) {
      await p.goto(pathToFileURL(join(site, pg)).href + '?intro=0'); await p.waitForTimeout(200);
      const at = `${pg} @${w}`;
      if (reduce) {
        const m = await p.evaluate(measure, LIM);
        for (const r of m.rows) if (r.spread > LIM.top) check(false, `${at} D1 top line: ${r.at} start ${Math.round(r.spread)} px apart (<= ${LIM.top}; tops ${r.tops.join('/')}; an intended stagger is marked [data-stagger])`);
        check(m.rows.every(r => r.spread <= LIM.top), `${at} D1: side-by-side siblings start on one top line (${m.rows.length} rows)`);
        for (const f of m.faqs) check(f.same, `${at} D2 FAQ lines: ${f.at} every row has the same separator lines${f.same ? '' : ' — ' + f.sig.map((s, i) => `${i + 1}: ${s}`).join('; ')}`);
      }
      for (const c of await cardFx(p)) {
        if (!c.fx) { check(!c.changed && !c.shift && c.textSame, `${at}${reduce ? ' (reduced motion)' : ''} D4 picture link "${c.name}": no undeclared hover interaction (changed ${c.changed}, layout shift ${c.shift}, content same ${c.textSame}); use [data-card-fx]`); continue; }
        const id = `${at}${reduce ? ' (reduced motion)' : ''} D4 card fx "${c.name}"`;
        check(['zoom'].includes(c.tok) && !c.nested, `${id}: one known interaction (data-card-fx="${c.tok}", nested ${c.nested})`);
        check(c.changed === 1, `${id}: exactly one element changes while active (${c.changed})`);
        check(!c.shift && c.textSame, `${id}: no layout shift, content unchanged`);
        check(!c.spill, `${id}: nothing paints outside the card or its frame`);
        if (reduce) check(c.maxDur === 0, `${id}: no transition with reduced motion (longest ${c.maxDur}s)`);
      }
    }
    await p.close();
  }
}
await browser.close();
console.log(failures ? `\n${failures} FAIL` : '\nALL PASS');
process.exit(failures ? 1 : 0);
