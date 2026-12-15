// Demo picture gate (owner 15.12.2026, kierros 11 B5): a demo picture (a screenshot of a demo page, img/shots/*) shows only text
// that comes from the company's real services or from research data, with the source marked, and it is not half empty.
//   node engine/scroll/test/demo_shots.test.mjs <site/index.html> <page.html> [...]
// Every img/shots/<name>.webp used on the pages has an entry in img/shots/meta.json with "from": the demo region it was captured
// from ("demot/kuura.html#ruoka", or "demot/siru.html@966x434" for the first view at that viewport; "before" for the picture of
// an old page that a renewal replaces: its own old text is not judged, E1 still is).
// E1 empty     the largest single flat colour (16 px cells whose colour range is < 8) covers <= 50 % of the picture.
// E2 source    every text in the region is (a) a plain label naming what the section holds (LABELS below, the company name
//              in the h1, a price marked "esimerkkihinta"), (b) the "Havainnekuva …" caption, or (c) marked
//              data-source="research:<n>" (on it or an ancestor) where <n> is a row "| <n> |" of build/<slug>/research.md.
//              A stock slogan (demo_quality SLOGANS) always fails, sourced or not.
// E3 whole lines  (owner 15.12.2026: card text must not stop mid-line) meta.json "frame" {vw, vh, mobile, x, y, w, h} is the page
//              rect the picture was cut from (CSS px, viewport vw x vh, the "Esimerkkisivu:" bar hidden as when capturing). No text
//              line of the "from" page may cross an edge of that rect: the crop runs between whole elements. Fixed/sticky text is skipped.
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { readFileSync, existsSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');

export const LIM = { empty: .5, cell: 16, flat: 8 };
export const SLOGANS = ['vuodenajan mukaan', 'yksi vaihe kerrallaan', 'purusta valmiiseen', 'aikaa on sinulle', 'laatua', 'intohimo', 'elämys',
  'ammattitaidolla', 'luotettava kumppani', 'sydämellä', 'tervetuloa', 'kokemus', 'unelma', 'parasta', 'laadukas', 'suorat linjat', 'tarkkaan työhön', 'rauhassa'];
// plain labels: say what the section holds, claim nothing about the company
export const LABELS = ['palvelut', 'hinnasto', 'hinnat', 'ruokalista', 'menu', 'varaa aika', 'varaa pöytä', 'ajanvaraus', 'pöytävaraus', 'pyydä tarjous',
  'tarjouspyyntö', 'aukioloajat', 'yhteystiedot', 'yhteys', 'työvaiheet', 'työnäyte', 'työnäytteet', 'lähetä', 'nimi', 'sähköposti', 'puhelin', 'viesti',
  'palvelu', 'aika', 'päivä', 'henkilömäärä', 'valitse aika', 'osoite', 'nykyinen sivu', 'uusi sivu'];

const [home, ...pages] = process.argv.slice(2).filter(a => !a.startsWith('--'));
if (!home || !pages.length) { console.error('usage: node demo_shots.test.mjs <site/index.html> <page.html> [...]'); process.exit(2); }
const site = resolve(dirname(home));
let failures = 0;
const check = (ok, msg) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); if (!ok) failures++; };
const metaFile = join(site, 'img/shots/meta.json'), meta = existsSync(metaFile) ? JSON.parse(readFileSync(metaFile, 'utf8')) : {};
const researchFile = join(dirname(site), 'research.md'), research = existsSync(researchFile) ? readFileSync(researchFile, 'utf8') : '';
const rows = new Set([...research.matchAll(/^\|\s*(\w+)\s*\|/gm)].map(m => m[1]));

const shots = new Map();
for (const pg of pages) for (const m of readFileSync(join(site, pg), 'utf8').matchAll(/src="(img\/shots\/([\w-]+)\.(?:webp|png|jpe?g))"/g)) if (!shots.has(m[2])) shots.set(m[2], { src: m[1], pg });

const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
await p.emulateMedia({ reducedMotion: 'reduce' });
for (const [name, s] of shots) {
  // E1: flat area of the picture file itself
  await p.goto(pathToFileURL(join(site, s.src)).href);
  const e1 = await p.evaluate(async L => { const im = document.querySelector('img'); await im.decode();
    const c = document.createElement('canvas'), w = c.width = im.naturalWidth, h = c.height = im.naturalHeight, x = c.getContext('2d'); x.drawImage(im, 0, 0);
    const d = x.getImageData(0, 0, w, h).data, bins = new Map(); let cells = 0;
    for (let y = 0; y + L.cell <= h; y += L.cell) for (let xx = 0; xx + L.cell <= w; xx += L.cell) { cells++;
      let mn = [255, 255, 255], mx = [0, 0, 0];
      for (let j = 0; j < L.cell; j += 2) for (let i = 0; i < L.cell; i += 2) { const k = ((y + j) * w + xx + i) * 4; for (let ch = 0; ch < 3; ch++) { mn[ch] = Math.min(mn[ch], d[k + ch]); mx[ch] = Math.max(mx[ch], d[k + ch]); } }
      if (mx.every((v, ch) => v - mn[ch] < L.flat)) { const key = mn.map(v => v >> 3).join(','); bins.set(key, (bins.get(key) || 0) + 1); } }
    const top = Math.max(0, ...bins.values()); return { share: cells ? top / cells : 0, w, h }; }, LIM);
  check(e1.share <= LIM.empty, `${name} E1: one flat colour covers ${Math.round(e1.share * 100)} % of the demo picture (<= ${LIM.empty * 100} %; ${e1.w}x${e1.h})`);
  // E2: the texts of the region it shows
  const from = meta[name] && meta[name].from;
  // the "before" picture of an old page (the problem a renewal fixes) shows that old page's own text: E1 only
  if (from === 'before') { console.log(`NOTE  ${name} E2: "before" picture of an old page, text not judged`); continue; }
  if (!from) { check(false, `${name} E2: img/shots/meta.json names the demo region it was captured from ("from")`); continue; }
  const [, file, id, vw, vh] = from.match(/^([^#@]+)(?:#([\w-]+))?(?:@(\d+)x(\d+))?$/) || [];
  if (!file || !existsSync(join(site, file))) { check(false, `${name} E2: region ${from} exists`); continue; }
  await p.setViewportSize({ width: +vw || 1280, height: +vh || 800 });
  await p.goto(pathToFileURL(join(site, file)).href); await p.waitForTimeout(150);
  const texts = await p.evaluate(([id, vh]) => {
    const root = id ? document.getElementById(id) : document.body; if (!root) return null;
    const fic = [...document.body.children].find(e => /^Esimerkkisivu:/.test(e.textContent.trim())); if (fic && !id) fic.style.display = 'none';
    const out = [];
    const walk = n => { for (const c of n.childNodes) {
      if (c.nodeType === 3) { const t = c.textContent.replace(/\s+/g, ' ').trim(); if (!t) continue; const e = c.parentElement, r = e.getBoundingClientRect(), cs = getComputedStyle(e);
        if (!r.width || cs.visibility === 'hidden' || (!id && r.top > +vh)) continue;
        const src = e.closest('[data-source]'); out.push({ t, tag: e.tagName, h1: !!e.closest('h1'), src: src ? src.getAttribute('data-source') : '' }); }
      else if (c.nodeType === 1 && !['SCRIPT', 'STYLE'].includes(c.tagName) && getComputedStyle(c).display !== 'none') walk(c); } };
    walk(root); return out; }, [id, vh]);
  // E3: no text line crosses the crop edge
  const fr = meta[name].frame;
  if (!fr) check(false, `${name} E3: img/shots/meta.json gives the cropped page rect ("frame")`);
  else {
    const c = await b.newContext({ viewport: { width: fr.vw, height: fr.vh }, isMobile: !!fr.mobile, hasTouch: !!fr.mobile, reducedMotion: 'reduce' }), q = await c.newPage();
    await q.goto(pathToFileURL(join(site, file)).href); await q.waitForTimeout(900);
    const cut = await q.evaluate(fr => {
      for (const e of document.querySelectorAll('body *')) if (/^Esimerkkisivu:/.test(e.textContent.trim()) && e.getBoundingClientRect().top < 5 && e.getBoundingClientRect().height < 160) { e.style.display = 'none'; break; }
      const out = [], w = document.createTreeWalker(document.body, 4); let n;
      while ((n = w.nextNode())) { if (!n.textContent.trim()) continue; const e = n.parentElement; if (!e || e.closest('script,style')) continue;
        let fx = false; for (let a = e; a; a = a.parentElement) { const p = getComputedStyle(a).position; if (p === 'fixed' || p === 'sticky') { fx = true; break; } } if (fx) continue;
        const cs = getComputedStyle(e); if (cs.visibility === 'hidden' || +cs.opacity === 0) continue;
        const r = document.createRange(); r.selectNodeContents(n);
        for (const k of r.getClientRects()) { if (k.width <= 1 || k.height <= 1) continue; const l = k.left + scrollX, rr = k.right + scrollX, t = k.top + scrollY, bo = k.bottom + scrollY;
          if (rr > fr.x + 1 && l < fr.x + fr.w - 1 && bo > fr.y + 1 && t < fr.y + fr.h - 1 && (t < fr.y - 1 || bo > fr.y + fr.h + 1 || l < fr.x - 1 || rr > fr.x + fr.w + 1))
            out.push(`"${n.textContent.trim().slice(0, 30)}" at ${Math.round(t)}-${Math.round(bo)}`); } }
      return out; }, fr);
    await c.close();
    check(!cut.length, `${name} E3: the crop ${fr.w}x${fr.h} at ${Math.round(fr.x)},${Math.round(fr.y)} of ${file} (${fr.vw}x${fr.vh}) cuts no text line${cut.length ? ' — ' + cut.slice(0, 4).join('; ') : ''}`);
  }
  if (!texts) { check(false, `${name} E2: region ${from} exists`); continue; }
  const bad = [];
  for (const x of texts) {
    const t = x.t.toLowerCase().replace(/[.!:]+$/, ''), slogan = SLOGANS.find(w => t.includes(w));
    if (slogan) { bad.push(`"${x.t}" (stock slogan "${slogan}")`); continue; }
    if (x.src) { const n = (x.src.match(/^research:(\w+)$/) || [])[1]; if (!n || !rows.has(n)) bad.push(`"${x.t}" (data-source "${x.src}" is no row of research.md)`); continue; }
    if (LABELS.includes(t) || x.h1 || /^esimerkkihinta\b/.test(t) || /^havainnekuva\b/.test(t) || /^kuvitteellinen yritys/.test(t)) continue;
    bad.push(`"${x.t}" (no source)`);
  }
  check(!bad.length, `${name} E2: every text in ${from} is a plain label or comes from a marked source${bad.length ? ' — ' + bad.slice(0, 6).join('; ') : ` (${texts.length} texts)`}`);
}
await b.close();
console.log(failures ? `\n${failures} FAIL` : '\nALL PASS');
process.exit(failures ? 1 : 0);
