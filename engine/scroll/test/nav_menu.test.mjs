// Navigation gate (owner 17.12.2026, kierros 13 A1): the chosen nav style works by name, size, contrast and keyboard.
//   node engine/scroll/test/nav_menu.test.mjs <site/index.html> <page.html> [...] [--widths 390,1440] [--style hamburger|inline]
// Style: --style, else build/<slug>/project.json "nav_style", else hamburger when the banner has a button[aria-controls].
// hamburger  N1 name: the button has an accessible name, aria-expanded and aria-controls pointing at the menu
//            N2 size: the button is >= 44x44 px and draws an icon (svg), at every width
//            N3 contrast: the icon colour against the bar background >= 3:1
//            N4 open: a click sets aria-expanded=true, the menu covers the viewport below its top (>= 90 % wide, >= 80 % tall),
//               its links are >= 24 px and focus moves into the menu; the icon changes (lines -> X)
//            N5 trap: Tab and Shift+Tab keep focus inside the menu and its button while it is open
//            N6 Esc: Escape closes it (aria-expanded=false, menu hidden) and returns focus to the button
// inline     N1 every nav link visible with a name, N2 >= 44 px tall hit area, N3 contrast >= 4.5:1, N5 every link reachable by Tab
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { existsSync, readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args.splice(i, 2)[1] : d; };
const widths = opt('--widths', '390,1440').split(',').map(Number);
let style = opt('--style', '');
const [home, ...pages] = args;
if (!home || !pages.length) { console.error('usage: node nav_menu.test.mjs <site/index.html> <page.html> [...] [--widths ...] [--style hamburger|inline]'); process.exit(2); }
const site = resolve(dirname(home)), proj = join(site, '..', 'project.json');
if (!style && existsSync(proj)) style = JSON.parse(readFileSync(proj, 'utf8')).nav_style || '';
let failures = 0;
const check = (ok, msg) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); if (!ok) failures++; };

// runs in the page: colours and boxes
const probe = () => {
  const rgb = s => (s.match(/[\d.]+/g) || [0, 0, 0, 0]).map(Number);
  const lum = c => { const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
  const bg = e => { for (; e; e = e.parentElement) { const c = rgb(getComputedStyle(e).backgroundColor); if (c.length < 4 || c[3] > 0.5) return c; } return [255, 255, 255]; };
  window.__contrast = (e, fg) => { const a = lum(fg || rgb(getComputedStyle(e).color)), b = lum(bg(e)); return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05); };
  window.__iconColor = b => { const p = b.querySelector('svg path, svg line, svg rect') || b.querySelector('svg'); const s = getComputedStyle(p); const v = s.stroke && s.stroke !== 'none' ? s.stroke : s.fill; return rgb(v === 'none' || !v ? getComputedStyle(b).color : v); };
  window.__iconState = b => [...b.querySelectorAll('svg *')].map(n => { const s = getComputedStyle(n); return s.transform + s.opacity + (n.getAttribute('d') || ''); }).join('|');
  window.__shown = e => { if (!e) return false; const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none'; };
};

const browser = await chromium.launch();
for (const page of pages) {
  const url = pathToFileURL(join(site, page)).href;
  if (!style) { const h = readFileSync(join(site, page), 'utf8'); style = /<button[^>]*aria-controls/.test(h) ? 'hamburger' : 'inline'; }
  for (const w of widths) {
    const ctx = await browser.newContext({ viewport: { width: w, height: w < 600 ? 844 : 900 }, reducedMotion: 'reduce' });
    const p = await ctx.newPage(); await p.goto(url); await p.waitForTimeout(300); await p.evaluate(probe);
    const tag = `${page} @${w} ${style}`;
    if (style === 'hamburger') {
      const b = await p.evaluate(() => { const b = document.querySelector('[role=banner] button[aria-controls], header button[aria-controls]'); if (!b) return null;
        const r = b.getBoundingClientRect(), name = (b.getAttribute('aria-label') || b.textContent || '').trim(), m = document.getElementById(b.getAttribute('aria-controls'));
        return { name, exp: b.getAttribute('aria-expanded'), menu: !!m, w: r.width, h: r.height, svg: !!b.querySelector('svg'), shown: __shown(b), c: __contrast(b, __iconColor(b)), icon: __iconState(b) }; });
      if (!b) { check(false, `N1 name: ${tag}: no menu button (button[aria-controls] in the banner)`); await ctx.close(); continue; }
      check(b.name.length >= 3 && b.exp === 'false' && b.menu, `N1 name: ${tag}: button "${b.name}" aria-expanded=${b.exp} menu=${b.menu}`);
      check(b.shown && b.w >= 44 && b.h >= 44 && b.svg, `N2 size: ${tag}: ${Math.round(b.w)}x${Math.round(b.h)} px, icon ${b.svg ? 'svg' : 'missing'}, visible ${b.shown} (>= 44x44, svg)`);
      check(b.c >= 3, `N3 contrast: ${tag}: icon ${b.c.toFixed(2)}:1 (>= 3)`);
      await p.focus('[role=banner] button[aria-controls], header button[aria-controls]'); await p.keyboard.press('Enter'); await p.waitForTimeout(350);
      const o = await p.evaluate(() => { const b = document.querySelector('[role=banner] button[aria-controls], header button[aria-controls]'), m = document.getElementById(b.getAttribute('aria-controls')), r = m.getBoundingClientRect();
        const links = [...m.querySelectorAll('a')].filter(__shown);
        return { exp: b.getAttribute('aria-expanded'), shown: __shown(m), cw: r.width / innerWidth, ch: r.height / (innerHeight - Math.max(0, r.top)), fs: Math.min(...links.map(a => parseFloat(getComputedStyle(a).fontSize))), n: links.length, inside: m.contains(document.activeElement), icon: __iconState(b) }; });
      check(o.exp === 'true' && o.shown && o.cw >= 0.9 && o.ch >= 0.8 && o.n > 0 && o.fs >= 24 && o.inside && o.icon !== b.icon,
        `N4 open: ${tag}: expanded=${o.exp}, covers ${Math.round(o.cw * 100)} % x ${Math.round(o.ch * 100)} %, ${o.n} links >= ${o.fs} px, focus inside ${o.inside}, icon changes ${o.icon !== b.icon}`);
      let trapped = true;
      for (const k of [...Array(o.n + 2).fill('Tab'), ...Array(o.n + 2).fill('Shift+Tab')]) { await p.keyboard.press(k); if (!(await p.evaluate(() => { const b = document.querySelector('[role=banner] button[aria-controls], header button[aria-controls]'); return b === document.activeElement || document.getElementById(b.getAttribute('aria-controls')).contains(document.activeElement); }))) { trapped = false; break; } }
      check(trapped, `N5 trap: ${tag}: Tab/Shift+Tab stay in the open menu`);
      await p.keyboard.press('Escape'); await p.waitForTimeout(350);
      const c = await p.evaluate(() => { const b = document.querySelector('[role=banner] button[aria-controls], header button[aria-controls]'); return { exp: b.getAttribute('aria-expanded'), hidden: !__shown(document.getElementById(b.getAttribute('aria-controls'))), focus: document.activeElement === b }; });
      check(c.exp === 'false' && c.hidden && c.focus, `N6 Esc: ${tag}: expanded=${c.exp}, menu hidden ${c.hidden}, focus on button ${c.focus}`);
    } else {
      const ls = await p.evaluate(() => { const n = document.querySelector('[role=banner] nav, header nav'); return n ? [...n.querySelectorAll('a')].map(a => { const r = a.getBoundingClientRect(); return { t: a.textContent.trim(), shown: __shown(a), h: r.height, c: __contrast(a), href: a.href }; }) : null; });
      if (!ls || !ls.length) { check(false, `N1 name: ${tag}: no nav links in the banner`); await ctx.close(); continue; }
      const bad = k => ls.filter(k).map(l => l.t || '(no name)').join(', ');
      check(!bad(l => !l.shown || l.t.length < 2), `N1 name: ${tag}: ${ls.length} links visible with names${bad(l => !l.shown || l.t.length < 2) ? ' – not: ' + bad(l => !l.shown || l.t.length < 2) : ''}`);
      check(!bad(l => l.h < 44), `N2 size: ${tag}: link hit areas >= 44 px tall${bad(l => l.h < 44) ? ' – not: ' + bad(l => l.h < 44) : ''}`);
      check(!bad(l => l.c < 4.5), `N3 contrast: ${tag}: links >= 4.5:1${bad(l => l.c < 4.5) ? ' – not: ' + ls.filter(l => l.c < 4.5).map(l => `${l.t} ${l.c.toFixed(2)}`).join(', ') : ''}`);
      const seen = new Set(); for (let i = 0; i < 30 && seen.size < ls.length; i++) { await p.keyboard.press('Tab'); const h = await p.evaluate(() => document.activeElement.closest('[role=banner] nav, header nav') ? document.activeElement.href : ''); if (h) seen.add(h); }
      check(seen.size >= new Set(ls.map(l => l.href)).size, `N5 keyboard: ${tag}: ${seen.size}/${new Set(ls.map(l => l.href)).size} links reached by Tab`);
    }
    await ctx.close();
  }
}
await browser.close();
console.log(failures ? `\n${failures} FAILED` : '\nALL PASS'); process.exit(failures ? 1 : 0);
