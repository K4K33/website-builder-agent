// Layout rules gate (owner 8.12.2026): no bar-like page, no hard colour switches, no pale or small text, no repeated demos.
//   node engine/scroll/test/layout_rules.test.mjs <dir/first.html> <page.html> [page.html ...] [--widths 390,1440] [--only A1,A3]
// Pages are measured with reduced motion (everything shown, nothing mid-animation).
//  A1 at most 3 consecutive sibling rows separated by horizontal lines (border or hr); UKK (details/summary,
//     sections marked practical in sections.json) and forms are the exception
//  A2 no bands (owner 24.12.2026): measured from the picture a visitor sees, not from CSS. The whole page is photographed
//     screen by screen (half a screen at a time), with reduced motion and with motion:
//     A2 no hard background change anywhere (>= 85 % of the width and both margins change by >= 5 L* within 4 px and stays changed);
//     A2b dark and light do not alternate (the page may turn from dark to light, or back, at most once);
//     A2c the bar is not a strip of its own (no such edge at the bar's lower edge)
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
  const out = { rows: [], contrast: [], small: [], media: [] };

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

// A2: runs in a blank page; takes one screenshot, returns the hard full-width edges and the tone of the background
const bandsIn = async src => {
  const im = new Image(); im.src = src; await im.decode();
  const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0);
  const { data } = g.getImageData(0, 0, c.width, c.height), W = c.width, H = c.height, N = 64, lin = new Float32Array(256).map((_, v) => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; });
  const rows = Array.from({ length: H }, (_, y) => { const r = new Float32Array(N); for (let i = 0; i < N; i++) { const x0 = Math.floor(i * W / N), x1 = Math.floor((i + 1) * W / N); let s = 0; for (let x = x0; x < x1; x++) { const o = (y * W + x) * 4; s += .2126 * lin[data[o]] + .7152 * lin[data[o + 1]] + .0722 * lin[data[o + 2]]; } const Y = s / (x1 - x0); r[i] = Y > .008856 ? 116 * Math.cbrt(Y) - 16 : 903.3 * Y; } return r; });
  const mean = (a, b, i) => { let s = 0; for (let y = a; y < b; y++) s += rows[y][i]; return s / (b - a); };
  const share = (a, b, c, d) => { let up = 0, down = 0, side = 0, sum = 0; for (let i = 0; i < N; i++) { const v = mean(c, d, i) - mean(a, b, i); if (v >= 5) up++; if (v <= -5) down++; if (!i || i === N - 1) side += v >= 5 ? 1 : v <= -5 ? -1 : 0; sum += v; } return [Math.abs(side) === 2 ? Math.max(up, down) / N : 0, sum / N]; }; // both page margins must change too: a picture inside the margins is content, not a band
  const edges = [];
  for (let y = 12; y < H - 12; y++) {
    if (share(y - 3, y - 2, y + 2, y + 3)[0] < .85) continue;
    const [f, d] = share(y - 12, y - 4, y + 4, y + 12); if (f < .85) continue; // a thin line comes back, a band stays
    const last = edges[edges.length - 1]; if (last && y - last.y < 16) { if (Math.abs(d) > Math.abs(last.d)) Object.assign(last, { y, d }); } else edges.push({ y, d });
  }
  // the page margins show the background
  const tone = []; for (let y = 0; y < H; y += 8) { const a = rows[y][0], b = rows[y][N - 1]; tone.push(a < 35 && b < 35 ? 'dark' : a > 65 && b > 65 ? 'light' : ''); }
  return { edges, tone };
};
async function bands(page, eye) {
  const vh = page.viewportSize().height, cw = await page.evaluate(() => document.documentElement.clientWidth) /* without the scrollbar */, H = await page.evaluate(() => document.documentElement.scrollHeight), edges = [], strip = [], tones = [];
  const bar = await page.evaluate(() => { const b = document.querySelector('header[role=banner],[role=banner],body > header'); return b && ['fixed', 'sticky'].includes(getComputedStyle(b).position) ? Math.round(b.getBoundingClientRect().bottom) : 0; });
  for (let y = 0; ; y = Math.min(y + vh / 2, H - vh)) {
    await page.evaluate(y => scrollTo({ top: y, behavior: 'instant' }), y); await page.waitForTimeout(60);
    const r = await eye.evaluate(bandsIn, 'data:image/png;base64,' + (await page.screenshot({ clip: { x: 0, y: 0, width: cw, height: vh } })).toString('base64'));
    for (const e of r.edges) if (bar && y > 0 && Math.abs(e.y - bar) <= 6) strip.push(Math.round(y)); else if (!(bar && e.y < bar) && !edges.some(o => Math.abs(o.at - y - e.y) < 24)) edges.push({ at: Math.round(y + e.y), d: Math.round(e.d) });
    r.tone.forEach((t, i) => { if (t && !(bar && i * 8 < bar)) tones[Math.round((y + i * 8) / 8)] = t; });
    if (y >= H - vh) break;
  }
  const runs = []; for (const t of tones.filter(Boolean)) { const l = runs[runs.length - 1]; if (l?.t === t) l.n++; else runs.push({ t, n: 1 }); }
  const big = runs.filter(r => r.n * 8 >= vh * .2).filter((r, i, a) => !i || a[i - 1].t !== r.t).map(r => r.t); // a dark picture lower than a fifth of the screen is not a block
  return { edges, strip, turns: Math.max(0, big.length - 1), order: big };
}

const browser = await chromium.launch({ ignoreDefaultArgs: ['--hide-scrollbars'] });
const media = {}, eye = await browser.newPage();
for (const pg of pages) {
  for (const w of widths) {
    const ctx = await browser.newContext({ viewport: { width: w, height: w < 600 ? 844 : 900 }, reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    await page.goto(new URL(pg, base).href, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    const m = await page.evaluate(measure, PRACTICAL);
    const tag = `${pg} @${w}`;
    if (on('A1')) check(!m.rows.length, `${tag} A1: no more than 3 line-separated rows in a row outside UKK/form${m.rows.length ? ' - ' + m.rows.slice(0, 4).join(' | ') : ''}`);
    if (on('A2')) for (const mode of ['reduce', 'no-preference']) {
      if (mode !== 'reduce') { await page.emulateMedia({ reducedMotion: mode }); await page.goto(new URL(pg, base).href, { waitUntil: 'networkidle' }); await page.evaluate(() => document.fonts.ready); }
      const b = await bands(page, eye), t = `${tag}${mode === 'reduce' ? '' : ' (motion)'}`;
      check(!b.edges.length, `${t} A2: no hard background change (${b.edges.length})${b.edges.length ? ' - ' + b.edges.slice(0, 8).map(e => `${e.at}px ${e.d > 0 ? 'to light' : 'to dark'} ${Math.abs(e.d)} L*`).join(' | ') : ''}`);
      check(b.turns <= 1, `${t} A2b: dark and light do not alternate (${b.turns} turns)${b.turns > 1 ? ' - ' + b.order.join(' > ') : ''}`);
      check(!b.strip.length, `${t} A2c: the bar is not a strip of its own${b.strip.length ? ` - edge under the bar at scroll ${b.strip.slice(0, 6).join(', ')}` : ''}`);
    }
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
