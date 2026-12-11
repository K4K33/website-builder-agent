// Portfolio gate (7.12.2026): pages in one portfolio must not share one skeleton in different colours.
//   node engine/scroll/test/portfolio.test.mjs <page.html> <page.html> [...]   (paths from the repo root)
// Each page gets a fingerprint at 1440x900 (scrollbar visible) over these axes; any two pages may be equal
// on at most half of them:
//   order      top-level section kinds in order (form / list / picture+text / text ...)
//   count      number of top-level sections
//   hfont      first family of the h1 font
//   hcase      h1 text-transform + whether most headings end with a full stop
//   button     primary button shape (pill / rounded / square) and fill (solid / outline / text)
//   form       form fields and height bucket, or none
//   lists      list treatment (hairline rows / bullets / plain / none)
//   footer     footer type (giant name / small) + link count + underlined links
//   caption    where picture captions sit (below / over / none)
//   nav        header navigation (links / menu button / none)
//   ground     base background (dark / light)
//   compose    section compositions in order (data-composition, see docs/section-library); counted only when both pages mark them
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');

const ROOT = fileURLToPath(new URL('../../../', import.meta.url));
const pages = process.argv.slice(2);
if (pages.length < 2) { console.error('usage: node portfolio.test.mjs <page.html> <page.html> [...]'); process.exit(2); }
const MIME = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.webp': 'image/webp', '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml' };
const server = createServer(async (req, res) => {
  const file = normalize(join(ROOT, decodeURIComponent(req.url.split('?')[0])));
  if (!file.startsWith(ROOT)) { res.writeHead(403).end(); return; }
  try { res.writeHead(200, { 'content-type': MIME[extname(file)] || 'application/octet-stream' }).end(await readFile(file)); } catch { res.writeHead(404).end(); }
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}/`;

const print = () => {
  const shown = e => { const r = e.getBoundingClientRect(), cs = getComputedStyle(e); return r.width > 2 && r.height > 2 && cs.display !== 'none' && cs.visibility !== 'hidden'; };
  const lum = c => { const m = c.match(/[\d.]+/g).map(Number); return (0.2126 * m[0] + 0.7152 * m[1] + 0.0722 * m[2]) / 255; };
  const main = document.querySelector('main') || document.body;
  const secs = [...main.querySelectorAll('section')].filter(s => !s.parentElement.closest('section') && shown(s));
  const kind = s => s.querySelector('form') ? 'form' : s.querySelector('ul li,ol li,dl dt') ? (s.querySelector('img,picture,svg[role="img"]') ? 'list+pic' : 'list') : s.querySelector('img,picture,video') ? 'pic' : 'text';
  const h1 = document.querySelector('h1');
  const heads = [...document.querySelectorAll('h1,h2')].filter(shown);
  const dots = heads.filter(h => /\.\s*$/.test(h.textContent.trim())).length;
  const btn = [...document.querySelectorAll('a,button')].filter(e => shown(e) && e.closest('section') && (getComputedStyle(e).backgroundColor !== 'rgba(0, 0, 0, 0)' || getComputedStyle(e).borderTopStyle !== 'none') && e.textContent.trim().length > 2)[0];
  let button = 'none';
  if (btn) { const cs = getComputedStyle(btn), h = btn.getBoundingClientRect().height, r = parseFloat(cs.borderTopLeftRadius); const shape = r >= h / 2 - 1 ? 'pill' : r > 4 ? 'rounded' : 'square'; const fill = cs.backgroundColor !== 'rgba(0, 0, 0, 0)' ? 'solid' : cs.borderTopStyle !== 'none' ? 'outline' : 'text'; button = `${shape}/${fill}`; }
  const f = document.querySelector('form');
  const form = f && shown(f) ? `${f.querySelectorAll('input:not([type=hidden]),select,textarea').length}f/${Math.round(f.getBoundingClientRect().height / 80)}` : 'none';
  const li = [...main.querySelectorAll('li,dt')].filter(shown)[0];
  let lists = 'none';
  if (li) { const cs = getComputedStyle(li), ul = li.parentElement, ucs = getComputedStyle(ul); lists = (cs.borderTopStyle !== 'none' && parseFloat(cs.borderTopWidth) > 0) || (cs.borderBottomStyle !== 'none' && parseFloat(cs.borderBottomWidth) > 0) ? 'hairline' : cs.listStyleType !== 'none' && ucs.listStyleType !== 'none' ? 'bullets' : 'plain'; }
  const ft = document.querySelector('footer');
  let footer = 'none';
  if (ft) { const big = Math.max(...[...ft.querySelectorAll('*')].filter(shown).map(e => parseFloat(getComputedStyle(e).fontSize))); const links = [...ft.querySelectorAll('a')].filter(shown); footer = `${big >= 64 ? 'giant' : 'small'}/${links.length}/${links.some(a => getComputedStyle(a).textDecorationLine.includes('underline')) ? 'u' : 'nu'}`; }
  const fc = [...document.querySelectorAll('figcaption,[class*=cap]')].filter(shown)[0];
  let caption = 'none';
  if (fc) { const fig = fc.closest('figure') || fc.parentElement, im = fig.querySelector('img,picture'); if (im) { const a = im.getBoundingClientRect(), b = fc.getBoundingClientRect(); caption = b.top >= a.bottom - 2 ? 'below' : b.bottom <= a.top + 2 ? 'above' : 'over'; } }
  const hd = document.querySelector('header');
  const nav = !hd ? 'none' : hd.querySelector('button[aria-expanded],[aria-controls]') && ![...hd.querySelectorAll('nav a')].some(shown) ? 'menu' : `links${[...hd.querySelectorAll('a')].filter(shown).length}`;
  return {
    order: secs.map(kind).join(' '), count: String(secs.length),
    compose: secs.some(s => s.dataset.composition) ? secs.map(s => s.dataset.composition || '-').join(' ') : '',
    hfont: h1 ? getComputedStyle(h1).fontFamily.split(',')[0].replace(/["']/g, '').trim() : 'none',
    hcase: `${h1 ? getComputedStyle(h1).textTransform : 'none'}/${dots > heads.length / 2 ? 'dot' : 'nodot'}`,
    button, form, lists, footer, caption, nav,
    ground: lum(getComputedStyle(document.body).backgroundColor) < .35 ? 'dark' : 'light',
  };
};

const browser = await chromium.launch({ ignoreDefaultArgs: ['--hide-scrollbars'] });
const prints = {};
for (const pg of pages) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  const page = await ctx.newPage(); await page.goto(base + pg, { waitUntil: 'load' }); await page.waitForTimeout(500);
  prints[pg] = await page.evaluate(print); await ctx.close();
  console.log(`      ${pg}: ${JSON.stringify(prints[pg])}`);
}
await browser.close(); server.close();
let failures = 0;
const names = Object.keys(prints);
for (let i = 0; i < names.length; i++) for (let j = i + 1; j < names.length; j++) {
  const a = prints[names[i]], b = prints[names[j]], axes = Object.keys(a).filter(k => k !== 'compose' || (a.compose && b.compose)), same = axes.filter(k => a[k] === b[k]);
  const ok = same.length <= axes.length / 2;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${names[i].split('/').pop()} vs ${names[j].split('/').pop()}: same on ${same.length}/${axes.length} axes (max ${Math.floor(axes.length / 2)})${same.length ? ' - ' + same.join(', ') : ''}`);
  if (!ok) failures++;
}
console.log(failures ? `\n${failures} FAILED` : '\nALL PASS');
process.exit(failures ? 1 : 0);
