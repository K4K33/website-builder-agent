// Demo quality gate (owner 11.12.2026, kierros 4, phase B). WRITTEN, NOT YET IN run_gates: switched on after the owner
// approves the phase B plan (one flagship demo or real companies).
//   node engine/scroll/test/demo_quality.test.mjs <demo.html> [<demo.html> ...]
// Every demo declares in <head>:
//   <meta name="kaurivo:industry" content="kylpyhuoneremontit">   what the company does, in the words its customer uses
//   <meta name="kaurivo:place" content="Tampere">                    where it works (city or area)
// D1 concrete hero: the first view (h1 + the first paragraph in the hero) names the industry and the place, or the industry
//    and a concrete benefit with a number (time, price, area, count); the h1 is not only the company name, and no stock
//    slogan from the list below (they say nothing about this company).
// D2 no light box over a picture: no opaque light panel (luminance > .8, alpha > .85) that covers a picture with a short text
//    or a button on it (the white "Varaa aika" box); text on a picture sits on the picture's calm area (page_rules) or beside it.
// D3 portfolio: every pair of demos equal on at most 5 axes (portfolio.test.mjs, run here on the same files).
import { createRequire } from 'node:module';
import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');

export const SLOGANS = ['vuodenajan mukaan', 'yksi vaihe kerrallaan', 'purusta valmiiseen', 'aikaa on sinulle', 'laatua', 'intohimo', 'elämys',
  'ammattitaidolla', 'luotettava kumppani', 'sydämellä', 'tervetuloa', 'kokemus', 'unelma', 'parasta', 'laadukas'];
const files = process.argv.slice(2);
if (!files.length) { console.error('usage: node demo_quality.test.mjs <demo.html> [...]'); process.exit(2); }
let failures = 0;
const check = (ok, msg) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); if (!ok) failures++; };
const stem = w => w.toLowerCase().replace(/[^a-zåäö0-9 ]/g, '').split(' ').filter(Boolean).map(x => x.slice(0, Math.max(4, x.length - 3)));

const browser = await chromium.launch();
for (const f of files) {
  const p = await browser.newPage({ viewport: { width: 1440, height: 900 } }); await p.emulateMedia({ reducedMotion: 'reduce' });
  await p.goto(pathToFileURL(resolve(f)).href); await p.waitForTimeout(200);
  const d = await p.evaluate(() => {
    const meta = n => document.querySelector(`meta[name="kaurivo:${n}"]`)?.content?.trim() || '';
    const h1 = document.querySelector('h1'), hero = h1?.closest('section') || document.querySelector('main section, section');
    const para = [...(hero?.querySelectorAll('p') || [])].find(x => x.textContent.trim().length > 10);
    const lum = c => { const m = c.match(/[\d.]+/g); if (!m) return [0, 0]; const [r, g, b, a = 1] = m.map(Number); const L = v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }; return [.2126 * L(r) + .7152 * L(g) + .0722 * L(b), +a]; };
    const pics = [...document.querySelectorAll('img,video,picture')].map(e => e.getBoundingClientRect()).filter(r => r.width > 200 && r.height > 120);
    const boxes = [...document.querySelectorAll('body *')].filter(e => { const [l, a] = lum(getComputedStyle(e).backgroundColor); if (l <= .8 || a <= .85) return false;
      const r = e.getBoundingClientRect(); if (r.width < 60 || r.height < 30) return false;
      const over = pics.some(q => { const w = Math.min(r.right, q.right) - Math.max(r.left, q.left), h = Math.min(r.bottom, q.bottom) - Math.max(r.top, q.top); return w > 0 && h > 0 && w * h > r.width * r.height * .5 && r.width * r.height < q.width * q.height * .6; });
      return over && (e.innerText.trim().length < 160 || !!e.querySelector('a,button'));
    }).filter((e, i, a) => !a.some(o => o !== e && o.contains(e))).map(e => e.innerText.trim().replace(/\s+/g, ' ').slice(0, 40));
    return { industry: meta('industry'), place: meta('place'), h1: h1?.textContent.replace(/\s+/g, ' ').trim() || '', para: para?.textContent.replace(/\s+/g, ' ').trim() || '', name: document.title.split(/[·|–-]/)[0].trim(), boxes };
  });
  const first = `${d.h1} ${d.para}`.toLowerCase(), has = w => !!w && stem(w).some(s => first.includes(s));
  const benefit = /\d/.test(first);
  check(!!d.industry && !!d.place, `${f}: declares kaurivo:industry and kaurivo:place (${d.industry || '-'} / ${d.place || '-'})`);
  check(has(d.industry) && (has(d.place) || benefit), `${f}: first view names the industry and the place or a concrete benefit — "${d.h1}" / "${d.para.slice(0, 60)}"`);
  check(d.h1.toLowerCase() !== d.name.toLowerCase() && !d.name.toLowerCase().endsWith(d.h1.toLowerCase()), `${f}: h1 "${d.h1}" is more than the company name`);
  const stock = SLOGANS.filter(s => first.includes(s));
  check(!stock.length, `${f}: no stock slogan in the first view${stock.length ? ' — ' + stock.join(', ') : ''}`);
  check(!d.boxes.length, `${f}: no light box over a picture${d.boxes.length ? ' — ' + d.boxes.join('; ') : ''}`);
  await p.close();
}
await browser.close();
if (files.length > 1) {
  const r = spawnSync(process.execPath, [fileURLToPath(new URL('./portfolio.test.mjs', import.meta.url)), ...files], { encoding: 'utf8' });
  const fails = (r.stdout || '').split('\n').filter(l => l.startsWith('FAIL'));
  check(r.status === 0, `portfolio: every pair of demos equal on at most 5 axes${fails.length ? '\n      ' + fails.join('\n      ') : ''}`);
}
console.log(failures ? `\n${failures} FAIL` : '\nALL PASS');
process.exit(failures ? 1 : 0);
