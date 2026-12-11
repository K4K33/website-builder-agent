// Layout rules gate (owner 8.12.2026): no bar-like page, no hard colour switches, no pale or small text, no repeated demos.
//   node engine/scroll/test/layout_rules.test.mjs <dir/first.html> <page.html> [page.html ...] [--widths 390,1440] [--only A1,A3]
// Pages are measured with reduced motion (everything shown, nothing mid-animation).
//  A1 at most 3 consecutive sibling rows separated by horizontal lines (border or hr); UKK (details/summary,
//     sections marked practical in sections.json) and forms are the exception
//  A2 at most one hard background switch per page: two vertically adjacent full-width bands with solid colours
//     whose contrast ratio is >= 3 (a gradient band or a photo between them makes the change soft)
//  A3 text contrast against its background: body text (< 24 px) >= 7:1 on a dark background, >= 4.5:1 on a light one;
//     large text >= 4.5:1 (opacity of the text and its ancestors counts); no faded text: colour alpha x opacity
//     under 0.9 (the page's text colour made pale) fails at any ratio
//  A4 no text under 18 px; exceptions: the bar/header and nav links, the logo (data-logo), buttons and controls,
//     labels and fields, demo frames and thumbnails, elements marked data-allow-small
//  A5 across the given pages: one demo (demot/<name>/ link or shots/<name>-* picture) or one content picture
//     (img/source or CSS background in main, not header/footer) appears on at most two pages
// A6 (clear text for a stranger) has no machine check: it is read by a person.
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');

const ROOT = fileURLToPath(new URL('../../../', import.meta.url));
const LIB = JSON.parse(readFileSync(join(ROOT, 'docs/section-library/sections.json'), 'utf8'));
const PRACTICAL = Object.keys(LIB).filter(k => LIB[k].practical);
const argv = process.argv.slice(2), opt = n => { const i = argv.indexOf(n); return i < 0 ? null : argv.splice(i, 2)[1]; };
const widths = (opt('--widths') || '390,1440').split(',').map(Number), only = opt('--only')?.split(',');
const [pagePath, ...pages] = argv;
if (!pagePath || !pages.length) { console.error('usage: node layout_rules.test.mjs <dir/first.html> <page.html> [...] [--widths 390,1440] [--only A1,A2]'); process.exit(2); }
const on = g => !only || only.includes(g);

const MIME = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.webp': 'image/webp', '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.json': 'application/json' };
const server = createServer(async (req, res) => {
  const file = normalize(join(ROOT, decodeURIComponent(req.url.split('?')[0])));
  if (!file.startsWith(ROOT)) { res.writeHead(403).end(); return; }
  let body; try { body = await readFile(file); } catch { res.writeHead(404).end(); return; }
  res.writeHead(200, { 'content-type': MIME[extname(file)] || 'application/octet-stream' }).end(body);
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}/${pagePath}`;

let failures = 0;
const check = (ok, msg) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); if (!ok) failures++; };

const measure = PRACTICAL => {
  const shown = e => { const r = e.getBoundingClientRect(), cs = getComputedStyle(e); return r.width > 2 && r.height > 2 && cs.visibility !== 'hidden' && cs.display !== 'none'; };
  const name = e => e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (e.classList[0] ? '.' + e.classList[0] : '');
  const where = e => { const s = e.closest('[id]'); return (s && s !== e ? `#${s.id} ` : '') + name(e); };
  const parse = c => { const m = c.match(/[\d.]+/g); return m ? { rgb: m.slice(0, 3).map(Number), a: m[3] === undefined ? 1 : +m[3] } : null; };
  const L = ([r, g, b]) => { const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }; return .2126 * f(r) + .7152 * f(g) + .0722 * f(b); };
  const ratio = (a, b) => { const x = L(a), y = L(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
  const mix = (fg, a, bg) => fg.map((v, i) => v * a + bg[i] * (1 - a));
  const practical = e => e.closest('details,form,fieldset') || e.closest(PRACTICAL.map(c => `[data-section="${c}"]`).join(',') || 'x-none');
  const out = { rows: [], switches: [], contrast: [], small: [], media: [] };

  // A1: runs of siblings separated by horizontal lines
  const lined = e => { const cs = getComputedStyle(e); const w = s => parseFloat(cs[`border${s}Width`]) >= .5 && cs[`border${s}Style`] !== 'none' && parse(cs[`border${s}Color`])?.a > .05; return w('Top') || w('Bottom'); };
  for (const p of document.querySelectorAll('body *')) {
    const kids = [...p.children].filter(k => shown(k) && k.tagName !== 'DD');
    if (kids.length < 4 || practical(p)) continue;
    let run = 0, best = 0;
    for (const k of kids) { if (k.tagName === 'HR' || lined(k)) { run += k.tagName === 'HR' ? 0 : 1; best = Math.max(best, run); } else run = 0; }
    const hrs = kids.filter(k => k.tagName === 'HR').length; if (hrs >= 3) best = Math.max(best, hrs + 1);
    if (best > 3) out.rows.push(`${where(p)} (${best} rows)`);
  }
  // A2: full-width bands at the page's centre line, deepest band wins
  const W = innerWidth, sy = scrollY, bands = [];
  for (const e of document.querySelectorAll('body, body *')) {
    const cs = getComputedStyle(e); if (cs.position === 'fixed' || cs.position === 'sticky' && e.closest('[role=banner],header') ) continue;
    const r = e.getBoundingClientRect(); if (r.width < W * .9 || r.height < 40 || !shown(e)) continue;
    const c = parse(cs.backgroundColor), img = cs.backgroundImage;
    const kind = img.includes('gradient') ? 'soft' : img.includes('url(') || e.matches('img,picture,video,canvas') || (e.querySelector(':scope > img,:scope > picture,:scope > video') && e.querySelector(':scope > img,:scope > picture,:scope > video').getBoundingClientRect().width >= W * .9) ? 'soft' : c && c.a > .5 ? 'solid' : null;
    if (!kind) continue;
    let depth = 0; for (let a = e; a; a = a.parentElement) depth++;
    bands.push({ top: r.top + sy, bottom: r.bottom + sy, depth, kind, rgb: c?.rgb, el: where(e) });
  }
  const H = document.documentElement.scrollHeight, segs = [];
  for (let y = 0; y < H; y += 8) {
    const b = bands.filter(b => b.top <= y && b.bottom > y).sort((a, b) => b.depth - a.depth)[0]; if (!b) continue;
    const last = segs[segs.length - 1];
    if (!last || last.b !== b) segs.push({ b, y });
  }
  for (let i = 1; i < segs.length; i++) {
    const a = segs[i - 1].b, b = segs[i].b;
    if (a.kind === 'solid' && b.kind === 'solid' && ratio(a.rgb, b.rgb) >= 3) out.switches.push(`${a.el} -> ${b.el} at ${segs[i].y}px (${ratio(a.rgb, b.rgb).toFixed(1)}:1)`);
  }
  // A3 + A4: every shown element with its own text
  const ownText = e => [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim().length > 1);
  const exemptSmall = e => e.closest('[role=banner],header,nav,button,a.btn,[data-cta],label,input,select,textarea,option,[data-demo-frame],[data-demo-thumb],[data-allow-small],[data-logo],.sr-only,[aria-hidden="true"]');
  const bgOf = e => { const layers = []; for (let a = e; a; a = a.parentElement) { const cs = getComputedStyle(a); if (cs.backgroundImage.includes('url(') || cs.backgroundImage.includes('gradient')) return null; const c = parse(cs.backgroundColor); if (c && c.a > 0) { layers.push(c); if (c.a >= .99) break; } } let bg = [255, 255, 255]; for (const c of layers.reverse()) bg = mix(c.rgb, c.a, bg); return bg; };
  const overPicture = e => { const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; if (y < 0 || y > innerHeight) return false; return document.elementsFromPoint(x, y).some(u => u !== e && !e.contains(u) && u.matches('img,picture,video,canvas')); };
  for (const e of document.querySelectorAll('body *')) {
    if (!ownText(e) || !shown(e) || e.closest('[data-demo-frame],[data-demo-thumb],[aria-hidden="true"],.sr-only,script,style,noscript')) continue;
    const cs = getComputedStyle(e), fs = parseFloat(cs.fontSize), txt = e.textContent.trim().replace(/\s+/g, ' ').slice(0, 40);
    if (fs < 17.8 && !exemptSmall(e)) out.small.push(`${where(e)} ${fs.toFixed(1)}px "${txt}"`);
    const bg = bgOf(e); if (!bg) continue;
    e.scrollIntoView({ block: 'center' }); if (overPicture(e)) continue;
    let op = 1; for (let a = e; a; a = a.parentElement) op *= +getComputedStyle(a).opacity;
    const c = parse(cs.color); if (!c) continue;
    const fg = mix(c.rgb, c.a * op, bg), r = ratio(fg, bg), dark = L(bg) < .18, big = fs >= 24 || (fs >= 18.6 && +cs.fontWeight >= 700);
    const need = big ? 4.5 : dark ? 7 : 4.5;
    if (c.a * op < .9 && !e.closest('[role=banner],header,nav')) out.contrast.push(`${where(e)} faded text (alpha ${(c.a * op).toFixed(2)}, ${r.toFixed(1)}:1) "${txt}"`);
    if (r < need) out.contrast.push(`${where(e)} ${r.toFixed(2)}:1 < ${need} on ${dark ? 'dark' : 'light'} (${fs.toFixed(0)}px "${txt}")`);
  }
  scrollTo(0, 0);
  // A5: demos and content pictures in main
  const main = document.querySelector('main') || document.body;
  for (const a of main.querySelectorAll('a[href*="demot/"]')) { const m = a.getAttribute('href').match(/demot\/([^/?#]+)/); if (m && !a.closest('header,footer,nav,[role=banner]')) out.media.push('demo:' + m[1]); }
  for (const im of main.querySelectorAll('img,source')) {
    if (im.closest('header,footer,nav,[role=banner]')) continue;
    const src = (im.getAttribute('src') || im.getAttribute('srcset') || '').split(/[ ,]/)[0]; if (!src || src.startsWith('data:')) continue;
    const file = src.split('/').pop().split('?')[0], stem = file.replace(/\.\w+$/, '').replace(/-(t|\d+w|\d+)$/, '');
    const shot = src.match(/shots\/([a-z0-9]+)-/); if (shot) out.media.push('demo:' + shot[1]);
    out.media.push('img:' + stem);
  }
  for (const e of main.querySelectorAll('*')) { if (e.closest('header,footer,nav,[role=banner]')) continue; const u = getComputedStyle(e).backgroundImage.match(/url\("?([^")]+)/); if (u) out.media.push('img:' + u[1].split('/').pop().replace(/\.\w+$/, '').replace(/-(t|\d+w|\d+)$/, '')); }
  out.media = [...new Set(out.media)];
  return out;
};

const browser = await chromium.launch({ ignoreDefaultArgs: ['--hide-scrollbars'] });
const media = {};
for (const pg of pages) {
  for (const w of widths) {
    const ctx = await browser.newContext({ viewport: { width: w, height: w < 600 ? 844 : 900 }, reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    await page.goto(new URL(pg, base).href, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    const m = await page.evaluate(measure, PRACTICAL);
    const tag = `${pg} @${w}`;
    if (on('A1')) check(!m.rows.length, `${tag} A1: no more than 3 line-separated rows in a row outside UKK/form${m.rows.length ? ' - ' + m.rows.slice(0, 4).join(' | ') : ''}`);
    if (on('A2')) check(m.switches.length <= 1, `${tag} A2: at most one hard background switch (${m.switches.length})${m.switches.length > 1 ? ' - ' + m.switches.join(' | ') : ''}`);
    if (on('A3')) check(!m.contrast.length, `${tag} A3: text contrast (body text >= 7:1 on dark, >= 4.5:1 on light, no faded text)${m.contrast.length ? ' - ' + m.contrast.slice(0, 5).join(' | ') + (m.contrast.length > 5 ? ` (+${m.contrast.length - 5})` : '') : ''}`);
    if (on('A4')) check(!m.small.length, `${tag} A4: no text under 18 px outside the bar, controls and demo frames${m.small.length ? ' - ' + m.small.slice(0, 5).join(' | ') + (m.small.length > 5 ? ` (+${m.small.length - 5})` : '') : ''}`);
    if (w === widths[widths.length - 1]) for (const k of m.media) (media[k] ||= []).push(pg);
    await ctx.close();
  }
}
if (on('A5') && pages.length > 1) {
  const over = Object.entries(media).filter(([, p]) => p.length > 2);
  check(!over.length, `A5: every demo and picture on at most two pages${over.length ? ' - ' + over.map(([k, p]) => `${k} on ${p.length} (${p.join(', ')})`).join(' | ') : ''}`);
}
await browser.close(); server.close();
console.log(failures ? `\n${failures} FAILED` : '\nALL PASS');
process.exit(failures ? 1 : 0);
