// Generic page rules for Kaurivo single-page sites whose views are switched by URL hash.
//   node engine/scroll/test/page_rules.test.mjs <page.html> <hash1> [hash2 ...]
// Per view, at 390x844 and 1440x900: clean console/network, self-hosted assets only, no horizontal overflow,
// calm first viewport (one CTA, one logo, readable text), one sticky element, no decorative numbering,
// scroll-up freedom. Over all views: at most one "not X but Y" contrast. Reduced motion: h1 visible.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
const { chromium, devices } = createRequire(import.meta.url)('playwright'); // global install: ESM import ignores NODE_PATH

const CONTRAST_RE = /\bei\b[^.!?]{0,80}\bvaan\b/gi;
const NUMBERING_RE = /^\s*0[1-9](\s|$)/;

// self-check of the two text patterns
assert.equal('Ei hinta vaan hyöty.'.match(CONTRAST_RE)?.length, 1);
assert.equal('Se ei ole nopea. Mutta se on vaan hyvä.'.match(CONTRAST_RE), null);
assert.equal('Ei tämä, ei tuo, vaan toinen. Ei se vaan tämä.'.match(CONTRAST_RE)?.length, 2);
assert.ok(NUMBERING_RE.test('01 Otsikko') && NUMBERING_RE.test(' 02') && NUMBERING_RE.test('09 asia'));
assert.ok(!NUMBERING_RE.test('10 asiaa') && !NUMBERING_RE.test('0') && !NUMBERING_RE.test('012') && !NUMBERING_RE.test('Vaihe 01'));

const ROOT = fileURLToPath(new URL('../../../', import.meta.url));
// --widths 821,900,1024 adds in-between desktop widths (all rules run at each); default 390 + 1440
const argv = process.argv.slice(2), wi = argv.indexOf('--widths');
const extraWidths = wi >= 0 ? argv.splice(wi, 2)[1].split(',').map(Number) : [];
// --empty-grid N: sample step of the 'section <= 60 % empty' rule (default 8 px; 24 px aliased with 17-21 px text lines, owner 14.12.)
const gi = argv.indexOf('--empty-grid'), EMPTY_GRID = gi >= 0 ? +argv.splice(gi, 2)[1] : 8;
// --require-faq: the source site has an FAQ, so every view must carry one (>= 3); otherwise an FAQ is optional but must match its JSON-LD
const fi = argv.indexOf('--require-faq'), requireFaq = fi >= 0; if (requireFaq) argv.splice(fi, 1);
// --report build/report.md: every top-level section must have an id that the build report names (hero type + text model reasoning)
const ri = argv.indexOf('--report'), reportText = ri >= 0 ? (await import('node:fs')).readFileSync(argv.splice(ri, 2)[1], 'utf8') : null;
const [pagePath, ...hashes] = argv;
if (!pagePath || !hashes.length) { console.error('usage: node page_rules.test.mjs <page.html> <hash1> [hash2 ...]'); process.exit(2); }
const MIME = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.webp': 'image/webp', '.woff': 'font/woff', '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg', '.json': 'application/json', '.svg': 'image/svg+xml' };
const server = createServer(async (req, res) => {
  const file = normalize(join(ROOT, decodeURIComponent(req.url.split('?')[0])));
  if (!file.startsWith(ROOT)) { res.writeHead(403).end(); return; }
  try { const body = await readFile(file); res.writeHead(200, { 'content-type': MIME[extname(file)] || 'application/octet-stream' }).end(body); }
  catch { res.writeHead(404).end(); }
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const host = `127.0.0.1:${server.address().port}`;
const base = `http://${host}/${pagePath}`;
// a view ending in .html is a separate page next to <page> (multi-page sites); anything else is a #hash view
const urlFor = v => v.endsWith('.html') ? new URL(v, base).href : `${base}#${v}`;

let failures = 0;
const check = (ok, msg) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); if (!ok) failures++; };

// runs in the page: the displayed view element, or body when the page has no views
const inPage = {
  firstViewport() {
    const root = [...document.querySelectorAll('[data-view]')].find(v => getComputedStyle(v).display !== 'none') || document.body;
    const vw = innerWidth, vh = innerHeight;
    const shown = el => {
      const cs = getComputedStyle(el), r = el.getBoundingClientRect();
      return cs.visibility !== 'hidden' && cs.display !== 'none' && r.width > 0 && r.height > 0;
    };
    const inView = el => { const r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < vh && r.right > 0 && r.left < vw; };
    const eff = el => { let o = 1; for (let e = el; e; e = e.parentElement) o *= parseFloat(getComputedStyle(e).opacity); return o; };
    const label = el => `${el.tagName.toLowerCase()}${el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/)[0] : ''} "${(el.textContent || '').trim().slice(0, 30)}"`;
    const visible = sel => [...document.querySelectorAll(sel)].filter(el => shown(el) && inView(el));
    const faint = visible('h1,h2,p,li,a').map(el => [el, eff(el)]).filter(([, o]) => o < 0.4).map(([el, o]) => `${label(el)} opacity ${o.toFixed(2)}`);
    const stickyUp = el => { for (let p = el.parentElement; p && p !== root.parentElement; p = p.parentElement) if (getComputedStyle(p).position === 'sticky') return true; return false; };
    const sticky = [...root.querySelectorAll('*')].filter(el => shown(el) && getComputedStyle(el).position === 'sticky' && !stickyUp(el));
    return {
      ctas: visible('a.btn, button.btn, [data-cta]').map(label),
      logos: visible('[data-logo]').length,
      faint,
      sticky: sticky.map(label),
      overflow: Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) - innerWidth,
    };
  },
  numbering(reSrc) {
    const re = new RegExp(reSrc);
    const root = [...document.querySelectorAll('[data-view]')].find(v => getComputedStyle(v).display !== 'none') || document.body;
    return [...root.querySelectorAll('*')].filter(el => {
      const cs = getComputedStyle(el), r = el.getBoundingClientRect();
      if (cs.visibility === 'hidden' || r.width === 0 || r.height === 0) return false;
      const own = [...el.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join('');
      return re.test(own);
    }).map(el => (el.textContent || '').trim().slice(0, 30));
  },
  viewText() {
    const root = [...document.querySelectorAll('[data-view]')].find(v => getComputedStyle(v).display !== 'none') || document.body;
    return root.innerText;
  },
  h1State() {
    const h = [...document.querySelectorAll('h1')].find(el => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0; });
    if (!h) return null;
    let o = 1; for (let e = h; e; e = e.parentElement) o *= parseFloat(getComputedStyle(e).opacity);
    return { opacity: o, visibility: getComputedStyle(h).visibility };
  },
};

// 7.12. owner: Windows shows a 15-17 px scrollbar; headless Chromium hides it, so vw-sized text that wrapped there passed here
const browser = await chromium.launch({ ignoreDefaultArgs: ['--hide-scrollbars'] });
const allText = [];
const heroTypes = {}, heroComps = {};
const sizes = {
  '390': { ...devices['iPhone 13'], viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 },
  '1440': { viewport: { width: 1440, height: 900 } },
};
// 7.12. desktop range 1100-1920 with 1366 (common Windows width) always checked, scrollbar on
for (const w of [1100, 1366, 1920]) sizes[String(w)] = { viewport: { width: w, height: Math.round(w * .62) } };
for (const w of extraWidths) sizes[String(w)] = { viewport: { width: w, height: Math.round(w * .62) } };
for (const [w, opts] of Object.entries(sizes)) {
  for (const hash of hashes) {
    const tag = `${hash}@${w}`;
    const ctx = await browser.newContext(opts);
    const page = await ctx.newPage();
    const errors = [], foreign = [], bad = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => m.type() === 'error' && errors.push(m.text()));
    page.on('request', r => { const u = new URL(r.url()); if (/^https?:$/.test(u.protocol) && u.host !== host) foreign.push(u.host); });
    page.on('requestfailed', r => bad.push(`${r.url()} ${r.failure()?.errorText}`));
    page.on('response', r => { if (r.status() >= 400) bad.push(`${r.url()} ${r.status()}`); });
    await page.goto(urlFor(hash), { waitUntil: 'load' });
    await page.waitForTimeout(600);
    // a brand-flight intro (module G) hides the hero until it lands: play it out, then judge the page
    if (await page.evaluate(() => ['idle', 'flying'].includes(window.__brandFlight?.phase))) {
      await page.mouse.move(100, 300); await page.mouse.wheel(0, 120);
      await page.waitForFunction(() => window.__brandFlight.phase === 'landed', null, { timeout: 15000 }); await page.waitForTimeout(1000);
    }
    // 8.12. a self-playing logo intro (module H, engine/scroll/experience) covers the page until it lands; its own < 4 s limit is checked by experience.test.mjs
    if (await page.evaluate(() => window.__intro?.phase === 'running')) {
      await page.waitForFunction(() => window.__intro.phase === 'done', null, { timeout: 8000 }); await page.waitForTimeout(1300);
    }
    await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(300);

    const fv = await page.evaluate(inPage.firstViewport);
    check(fv.ctas.length <= 1, `${tag} at most one CTA in first viewport (${fv.ctas.length}${fv.ctas.length ? ': ' + fv.ctas.join(' | ') : ''})`);
    check(fv.logos <= 1, `${tag} at most one logo in first viewport (${fv.logos})`);
    check(fv.faint.length === 0, `${tag} first-viewport text opacity >= 0.4${fv.faint.length ? ' - ' + fv.faint.join(' | ') : ''}`);
    check(fv.sticky.length <= 1, `${tag} at most one outermost sticky element (${fv.sticky.length}${fv.sticky.length ? ': ' + fv.sticky.join(' | ') : ''})`);
    check(fv.overflow <= 1, `${tag} no horizontal overflow at load (${fv.overflow}px)`);
    const nums = await page.evaluate(inPage.numbering, NUMBERING_RE.source);
    check(nums.length === 0, `${tag} no decorative numbering${nums.length ? ' - ' + nums.join(' | ') : ''}`);
    allText.push(await page.evaluate(inPage.viewText));

    // whole active view: filled-button links share one label, no repeated heading, title and description
    const vw = await page.evaluate(() => {
      const view = document.querySelector('[data-view].on') || document.body;
      const shown = el => { const r = el.getBoundingClientRect(), cs = getComputedStyle(el); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none'; };
      const alpha = c => { const m = c.match(/rgba?\(([^)]+)\)/); if (!m) return 0; const p = m[1].split(',').map(Number); return p.length > 3 ? p[3] : 1; };
      const label = t => t.replace(/[^\p{L}\p{N} ]/gu, '').replace(/\s+/g, ' ').trim().toLowerCase();
      // navigation blocks with their own heading or image are not buttons
      const filled = [...view.querySelectorAll('a')].filter(a => shown(a) && !a.closest('header, nav, [aria-hidden="true"]') && !a.querySelector('h2, h3, img') && alpha(getComputedStyle(a).backgroundColor) >= 0.5).map(a => label(a.textContent));
      const heads = [...view.querySelectorAll('h1, h2, h3')].filter(shown).map(h => label(h.textContent));
      const dup = heads.filter((h, i) => h && heads.indexOf(h) !== i);
      const desc = document.querySelector('meta[name="description"]');
      // drag handles only inside a before/after comparison ([data-compare] or module F), no sideways-scrolling lists
      const sliders = [...view.querySelectorAll('[role=slider], input[type=range]')].filter(e => !e.closest('[data-compare], .k-cmp')).map(e => e.getAttribute('aria-label') || e.className);
      const hscroll = [...view.querySelectorAll('*')].filter(e => shown(e) && /(auto|scroll)/.test(getComputedStyle(e).overflowX) && e.scrollWidth > e.clientWidth + 2).map(e => e.tagName.toLowerCase() + '.' + e.className);
      // the same picture twice on one page (size/density variants of one file count as one picture)
      const base = u => (u || '').split('/').pop().split('?')[0].replace(/(-\d{3,4}w?)?(-[12]x)?(@[12]x)?\.(webp|jpe?g|png|avif)$/i, '');
      // a poster/screenshot declares the pictures inside it with data-contains="a.png b.png"; those count as shown too
      const pics = [...view.querySelectorAll('img')].filter(i => i.getBoundingClientRect().width > 40 && !i.closest('[aria-hidden="true"]')).flatMap(i => [base(i.currentSrc || i.src), ...(i.dataset.contains || '').split(/\s+/).filter(Boolean).map(base)]);
      const dupPics = [...new Set(pics.filter((p, i) => p && pics.indexOf(p) !== i))];
      // 7.12. (omistaja, kohta 9) varauslomake, UKK ja hinnasto vain jos yritys tarvitsee: osio kirjaa päätöksen ja perustelun data-need-attribuuttiin
      const needless = [...view.querySelectorAll('[data-section="S09"], [data-section="S11"], [data-section="S17"]')].filter(e => (e.dataset.need || '').trim().length < 20).map(e => `${e.dataset.section} #${e.id}`);
      // 7.12. page screenshots ([data-shot] or img/shots/) are never cut sideways: an HTML height attribute beats CSS aspect-ratio and object-fit:cover then crops the sides (index strip showed "jan", "ru")
      const shotCrop = [...view.querySelectorAll('img')].filter(i => (i.hasAttribute('data-shot') || /\/shots\//.test(i.currentSrc || i.src)) && i.naturalWidth && i.getBoundingClientRect().width > 40 && !i.closest('[aria-hidden="true"]')).flatMap(i => {
        const r = i.getBoundingClientRect(), fit = getComputedStyle(i).objectFit; if (fit !== 'cover') return [];
        const vis = Math.min(1, (r.width / r.height) / (i.naturalWidth / i.naturalHeight)); return vis < .98 ? [`${(i.currentSrc || i.src).split('/').pop()} shows ${(vis * 100).toFixed(0)} % of its width`] : []; });
      // AI-generated pictures ([data-ai]) must say they are illustrations: in their alt or in their figure/caption group
      // the label must be visible text next to the picture (figure / [data-ai-group] / two levels up), not only alt (owner 6.12.)
      const shownText = el => !!el && el.getBoundingClientRect().height > 0 && getComputedStyle(el).visibility !== 'hidden';
      // 27.12. (omistaja): kuvien viereen ei toisteta merkintää; sen korvaa yksi luettava maininta, joka on sivun viimeinen näkyvä teksti
      let aiLast; for (const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); tw.nextNode();) { const n = tw.currentNode; if (n.data.trim() && !n.parentElement.closest('script, style, noscript') && shownText(n.parentElement)) aiLast = n; }
      const aiMention = !!aiLast && /havainnekuv/i.test(aiLast.data) && parseFloat(getComputedStyle(aiLast.parentElement).fontSize) >= 16;
      const aiUnlabelled = aiMention ? [] : [...view.querySelectorAll('img[data-ai]')].filter(i => { if (i.getBoundingClientRect().width < 40) return false;
        const box = i.closest('figure, [data-ai-group]') || i.parentElement?.parentElement || i.parentElement;
        return ![...box.querySelectorAll('*')].some(e => e !== i && shownText(e) && [...e.childNodes].some(n => n.nodeType === 3 && /havainnekuva/i.test(n.textContent))); }).map(i => (i.currentSrc || i.src).split('/').pop());
      // CSS brace balance per stylesheet: one stray '}' silently drops every rule after it (v10 intro bug)
      const cssBad = []; for (const el of document.querySelectorAll('style')) { const c = el.textContent.replace(/\/\*[\s\S]*?\*\//g, '').replace(/"[^"]*"|'[^']*'/g, ''); let d = 0; for (const ch of c) { if (ch === '{') d++; else if (ch === '}' && --d < 0) break; } if (d !== 0) cssBad.push('inline <style> ' + (d < 0 ? 'extra }' : 'unclosed {')); }
      const sents = (view.innerText || '').split(/(?<=[.!?])\s+|\n+/).map(x => x.trim().toLowerCase().replace(/\s+/g, ' ')).filter(x => x.split(' ').length >= 6);
      const repeated = [...new Set(sents.filter((x, i) => sents.indexOf(x) !== i))].map(x => x.slice(0, 50));
      return { filled: [...new Set(filled)], dup, repeated, viewText: (view.innerText || '').toLowerCase(), title: document.title, desc: desc ? desc.content : '', sliders, hscroll, std: document.compatMode === 'CSS1Compat', iw: innerWidth, dupPics, shotCrop, needless, cssBad, aiUnlabelled };
    });
    check(vw.filled.length <= 1, `${tag} filled-button links use one label (${vw.filled.join(' | ')})`);
    check(vw.sliders.length === 0 && vw.hscroll.length === 0, `${tag} no sliders outside a before/after comparison, no sideways-scrolling lists${vw.sliders.length + vw.hscroll.length ? ' - ' + [...vw.sliders, ...vw.hscroll].join(' | ') : ''}`);
    // without <!doctype> + viewport meta a phone lays the page out 980 px wide (quirks mode, tiny text)
    check(vw.std && vw.iw <= page.viewportSize().width + 1, `${tag} standards mode and device-width viewport (${vw.std ? 'doctype ok' : 'QUIRKS'}, layout width ${vw.iw})`);
    vw.cssBad.push(...await page.evaluate(async () => { const out = []; for (const l of document.querySelectorAll('link[rel=stylesheet]')) { if (new URL(l.href).host !== location.host) continue;
      const c = (await (await fetch(l.href)).text()).replace(/\/\*[\s\S]*?\*\//g, '').replace(/"[^"]*"|'[^']*'/g, ''); let d = 0; for (const ch of c) { if (ch === '{') d++; else if (ch === '}' && --d < 0) break; } if (d !== 0) out.push(l.getAttribute('href') + (d < 0 ? ' extra }' : ' unclosed {')); } return out; }));
    check(vw.cssBad.length === 0, `${tag} stylesheets have balanced braces${vw.cssBad.length ? ' - ' + vw.cssBad.join(' | ') : ''}`);
    check(vw.aiUnlabelled.length === 0, `${tag} AI pictures ([data-ai]) are marked: one readable havainnekuva mention as the last text of the page, or a visible label by the picture (not only alt)${vw.aiUnlabelled.length ? ' - ' + vw.aiUnlabelled.join(' | ') : ''}`);
    check(vw.needless.length === 0, `${tag} form/FAQ/price-list sections record why the business needs them (data-need, >= 20 chars)${vw.needless.length ? ' - ' + vw.needless.join(' | ') : ''}`);
    check(vw.shotCrop.length === 0, `${tag} page screenshots are not cropped sideways (object-fit:cover vs height attribute)${vw.shotCrop.length ? ' - ' + vw.shotCrop.join(' | ') : ''}`);
    check(vw.dupPics.length === 0, `${tag} no picture shown twice on the page${vw.dupPics.length ? ' - ' + vw.dupPics.join(' | ') : ''}`);
    // --- 8.12. owner rules: frames never cover each other or page content; screenshots whole and declared; heading clear of the next rule; example frames example-sized ---
    const fr = await page.evaluate(async () => {
      const shown = e => { const q = e.getBoundingClientRect(); if (q.width < 2 || q.height < 2) return false; for (let a = e; a && a.nodeType === 1; a = a.parentElement) { const cs = getComputedStyle(a); if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity < .05) return false; } return true; };
      const hit = (a, b, m = 1) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > m && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > m;
      const frames = [...document.querySelectorAll('[data-demo-frame]')].filter(shown);
      const cover = new Set();
      // parallax moves frames while scrolling: test with the page at the top and with each frame's centre in the viewport centre
      const stops = [0, ...frames.map(f => Math.max(0, f.getBoundingClientRect().top + scrollY + f.offsetHeight / 2 - innerHeight / 2))];
      for (const y of [...new Set(stops.map(Math.round))]) { scrollTo(0, y); await new Promise(r => setTimeout(r, 120));
        const fr = frames.map(f => [f, f.getBoundingClientRect()]);
        for (let i = 0; i < fr.length; i++) for (let k = i + 1; k < fr.length; k++) if (hit(fr[i][1], fr[k][1])) cover.add(`frame over frame (${fr[i][0].dataset.relates || i} / ${fr[k][0].dataset.relates || k})`);
        // content outside the frame: text lines, buttons/links, inputs, the havainnekuva label
        const own = [];
        for (const e of document.querySelectorAll('main *')) { if (!shown(e) || e.closest('[data-demo-frame]')) continue;
          if (e.matches('a, button, input, select, textarea, [data-cta]')) own.push([e, e.getBoundingClientRect(), (e.textContent || e.tagName).trim().slice(0, 24)]);
          for (const n of e.childNodes) if (n.nodeType === 3 && n.textContent.trim().length > 1) { const r = document.createRange(); r.selectNodeContents(n); for (const q of r.getClientRects()) if (q.width > 2) own.push([e, q, n.textContent.trim().slice(0, 24)]); } }
        for (const [f, q] of fr) for (const [e, r, t] of own) if (!f.contains(e) && hit(q, r, 2)) cover.add(`frame over "${t}"`); }
      scrollTo(0, 0);
      // screenshots: whole (no crop of their own height or width), declared capture bounds
      const shots = [...document.querySelectorAll('img')].filter(i => (i.hasAttribute('data-shot') || /\/shots\//.test(i.currentSrc || i.src) || i.closest('[data-compare]')) && shown(i) && i.naturalWidth);
      const cutH = [], undeclared = [];
      for (const i of shots) { const r = i.getBoundingClientRect(), fit = getComputedStyle(i).objectFit, name = (i.currentSrc || i.src).split('/').pop();
        let vis = fit === 'cover' ? Math.min(1, (r.height / r.width) / (i.naturalHeight / i.naturalWidth)) : fit === 'none' ? Math.min(1, r.height / i.naturalHeight) : 1;
        let top = r.top, bot = r.bottom; for (let a = i.parentElement; a && a !== document.body; a = a.parentElement) { const cs = getComputedStyle(a); if (cs.overflowY !== 'visible' || cs.clipPath !== 'none') { const c = a.getBoundingClientRect(); top = Math.max(top, c.top); bot = Math.min(bot, c.bottom); } }
        vis *= Math.max(0, bot - top) / r.height;
        if (vis < .98) cutH.push(`${name} shows ${(vis * 100).toFixed(0)} % of its height`);
        // capture bounds: 'element' = a whole element of the demo; 'screen' = a device screen, only inside a frame that shows that screen
        // 8.12. or inside a small link to the demo ([data-demo-thumb]): a preview, read by opening the demo, so the .85 scale rule (frames only) does not apply
        const src = i.parentElement.tagName === 'PICTURE' ? [...i.parentElement.querySelectorAll('source')].find(x => (i.currentSrc || '').endsWith(x.srcset.trim().split(/\s+/)[0].split('/').pop())) : null;
        const clip = (src && src.dataset.shotClip) || i.dataset.shotClip;
        if ((i.hasAttribute('data-shot') || /\/shots\//.test(i.currentSrc || i.src)) && !(clip === 'element' || (clip === 'screen' && i.closest('[data-demo-frame],[data-demo-thumb]')))) undeclared.push(`${name} (${clip || 'none'})`); }
      // a before/after pair ([data-compare]) is shown at one size
      const pairs = [];
      for (const c of document.querySelectorAll('[data-compare]')) { const r = [...c.querySelectorAll('img')].filter(shown).map(i => i.getBoundingClientRect());
        if (r.length > 1 && r.some(q => Math.abs(q.width - r[0].width) > r[0].width * .02 || Math.abs(q.height - r[0].height) > r[0].height * .02)) pairs.push(r.map(q => `${Math.round(q.width)}x${Math.round(q.height)}`).join(' vs ')); }
      // heading ink (descenders included) clear of the next hairline rule below it
      const tight = [], ctx = document.createElement('canvas').getContext('2d');
      for (const h of [...document.querySelectorAll('main h1, main h2, main h3')].filter(shown)) {
        let nx = h.nextElementSibling; if (!nx) continue;
        h.scrollIntoView({ block: 'center' }); await new Promise(r => setTimeout(r, 900));   // reveal transforms settle before measuring
        const ruled = [nx, ...nx.querySelectorAll('*')].find(e => shown(e) && (parseFloat(getComputedStyle(e).borderTopWidth) > 0 || e.tagName === 'HR') && e.getBoundingClientRect().top >= h.getBoundingClientRect().top);
        if (!ruled) continue;
        const cs = getComputedStyle(h); ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
        const tn = [...h.childNodes].filter(n => n.nodeType === 3 && n.textContent.trim()).pop(); if (!tn) continue;
        const rg = document.createRange(); rg.selectNodeContents(tn); const rs = [...rg.getClientRects()]; const last = rs[rs.length - 1]; if (!last) continue;
        const m = ctx.measureText(h.textContent.trim()), fA = m.fontBoundingBoxAscent, fD = m.fontBoundingBoxDescent;
        const base = last.top + (last.height - (fA + fD)) / 2 + fA, ink = base + m.actualBoundingBoxDescent;
        const gap = ruled.getBoundingClientRect().top - ink, need = Math.max(16, parseFloat(cs.fontSize) * .2);
        if (gap < need) tight.push(`"${h.textContent.trim().slice(0, 24)}" ${gap.toFixed(0)}px < ${need.toFixed(0)}px`); }
      // an example frame outside the hero is example-sized: at most 70 % of the viewport height
      const big = [...document.querySelectorAll('[data-demo-frame]')].filter(f => shown(f) && !f.closest('[data-hero]') && f.getBoundingClientRect().height > innerHeight * .7).map(f => `${f.dataset.relates || 'frame'} ${Math.round(f.getBoundingClientRect().height)}px`);
      return { cover: [...cover].slice(0, 6), cutH, undeclared, pairs, tight, big };
    });
    check(fr.cover.length === 0, `${tag} demo frames cover no other frame, text, button or havainnekuva label (scrolled to top and to each frame)${fr.cover.length ? ' - ' + fr.cover.join(' | ') : ''}`);
    check(fr.cutH.length === 0, `${tag} screenshots and compared pictures show their whole height (no bottom crop)${fr.cutH.length ? ' - ' + fr.cutH.join(' | ') : ''}`);
    check(fr.undeclared.length === 0, `${tag} screenshots declare capture bounds (data-shot-clip="element", or "screen" inside a device frame)${fr.undeclared.length ? ' - ' + fr.undeclared.join(' | ') : ''}`);
    check(fr.pairs.length === 0, `${tag} before/after pictures ([data-compare]) are the same size${fr.pairs.length ? ' - ' + fr.pairs.join(' | ') : ''}`);
    check(fr.tight.length === 0, `${tag} heading ink clears the next rule by >= max(16px, .2em)${fr.tight.length ? ' - ' + fr.tight.join(' | ') : ''}`);
    check(fr.big.length === 0, `${tag} example frames outside the hero are <= 70 % of the viewport height${fr.big.length ? ' - ' + fr.big.join(' | ') : ''}`);
    check(vw.repeated.length === 0, `${tag} no sentence repeated on the page${vw.repeated.length ? ' - ' + vw.repeated.join(' | ') : ''}`);
    { const fi = JSON.parse((await import('node:fs')).readFileSync(new URL('../../../docs/fi-kielenhuolto.json', import.meta.url), 'utf8')).patterns.filter(p => vw.viewText.includes(p.re.toLowerCase()));
      check(fi.length === 0, `${tag} no known clumsy Finnish (docs/fi-kielenhuolto.json)${fi.length ? ' - ' + fi.map(p => `"${p.re}": ${p.why}`).join(' | ') : ''}`); }
    check(vw.dup.length === 0, `${tag} no repeated heading in the view${vw.dup.length ? ' - ' + vw.dup.join(' | ') : ''}`);
    check(vw.title.length >= 15 && vw.desc.length >= 50, `${tag} descriptive <title> and meta description (${vw.title.length}/${vw.desc.length} chars)`);

    // big links stay inside the viewport horizontally once scrolled to (clipped call-to-action text)
    const bigCount = await page.evaluate(() => { const view = document.querySelector('[data-view].on') || document.body;
      return [...view.querySelectorAll('a, button')].filter(el => { const r = el.getBoundingClientRect(); return r.width > innerWidth * 0.4 || parseFloat(getComputedStyle(el).fontSize) >= 40; }).length; });
    for (let i = 0; i < bigCount; i++) {
      const res = await page.evaluate(async i => {
        const view = document.querySelector('[data-view].on') || document.body;
        const el = [...view.querySelectorAll('a, button')].filter(e => { const r = e.getBoundingClientRect(); return r.width > innerWidth * 0.4 || parseFloat(getComputedStyle(e).fontSize) >= 40; })[i];
        el.scrollIntoView({ block: 'center' }); await new Promise(r => setTimeout(r, 450));
        const out = [el, ...el.querySelectorAll('*')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 0 && (r.left < -1 || r.right > innerWidth + 1); });
        return out.length ? el.textContent.trim().slice(0, 40) : null;
      }, i);
      check(res === null, `${tag} big link inside the viewport when in view${res ? ' - "' + res + '"' : ''}`);
    }

    // mandatory labels: not covered by fixed elements and readable (contrast >= 4.5)
    const labels = await page.evaluate(async () => {
      const view = document.querySelector('[data-view].on') || document.body;
      const lum = c => { const p = c.match(/[\d.]+/g).map(Number).slice(0, 3).map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * p[0] + 0.7152 * p[1] + 0.0722 * p[2]; };
      const bgOf = el => { for (let e = el; e; e = e.parentElement) { const c = getComputedStyle(e).backgroundColor; const a = (c.match(/[\d.]+/g) || []).map(Number); if (a.length && (a.length < 4 || a[3] > 0.5)) return c; } return 'rgb(255,255,255)'; };
      const out = [];
      for (const el of view.querySelectorAll('[data-required-label]')) {
        el.scrollIntoView({ block: 'center' }); await new Promise(r => setTimeout(r, 450));
        const r = el.getBoundingClientRect(), hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
        const covered = !(hit && (el === hit || el.contains(hit)));
        const L1 = lum(getComputedStyle(el).color), L2 = lum(bgOf(el)), ratio = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
        out.push({ text: el.textContent.trim().slice(0, 30), covered, ratio: Math.round(ratio * 10) / 10 });
      }
      return out;
    });
    for (const l of labels) check(!l.covered && l.ratio >= 4.5, `${tag} required label "${l.text}" visible (covered=${l.covered}, contrast ${l.ratio})`);

    // scroll-up freedom: wheel down, then back up (start from the top: the checks above scrolled the page)
    await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(400);
    await page.mouse.move(opts.viewport.width / 2, opts.viewport.height / 2);
    for (let i = 0; i < 25; i++) { await page.mouse.wheel(0, 100); await page.waitForTimeout(25); }
    await page.waitForTimeout(250);
    const down = await page.evaluate(() => scrollY);
    const ovf = await page.evaluate(() => Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) - innerWidth);
    for (let i = 0; i < 25; i++) { await page.mouse.wheel(0, -100); await page.waitForTimeout(25); }
    await page.waitForTimeout(500);
    const up = await page.evaluate(() => scrollY);
    check(up < 50, `${tag} scroll-up returns to top (down ${Math.round(down)} -> up ${Math.round(up)})`);
    check(ovf <= 1, `${tag} no horizontal overflow after scrolling (${ovf}px)`);

    // --- 2.12. owner rules: empty gaps, clipped/small text, demo tags, hero type, per-view FAQ ---
    const lay = await page.evaluate(async () => {
      const view = document.querySelector('[data-view].on') || document.body, H = innerHeight;
      const effOp = el => { let o = 1; for (let e = el; e && e.nodeType === 1; e = e.parentElement) { const cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden') return 0; o *= +cs.opacity; } return o; };
      const hasText = el => [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim().length > 1);
      const cand = [...view.querySelectorAll('*')].filter(el => /^(IMG|CANVAS|VIDEO|IFRAME|svg|PICTURE)$/.test(el.tagName) || hasText(el) || getComputedStyle(el).backgroundImage !== 'none');
      // walk the page like a reader: viewport positions with nothing visible in them, summed into runs
      let run = 0, worst = 0, worstAt = 0; const step = H / 4, max = document.documentElement.scrollHeight - H;
      for (let y = 0; y <= max + 1; y += step) {
        scrollTo(0, y); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
        const any = cand.some(el => { const r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < H && r.width > 4 && r.height > 4 && effOp(el) > .1; });
        if (any) run = 0; else { run += step; if (run > worst) { worst = run; worstAt = y; } }
      }
      scrollTo(0, 0);
      // 8.12. reveals started by the walk are still at opacity ~0: let finite animations end before judging static layout
      await Promise.all(document.getAnimations().filter(a => a.effect?.getTiming?.().iterations !== Infinity).map(a => a.finished.catch(() => {})));
      const vis = el => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && effOp(el) > .1; };
      const texts = [...view.querySelectorAll('*')].filter(el => hasText(el) && vis(el));
      const clipped = texts.filter(el => { const cs = getComputedStyle(el); return cs.overflowX !== 'visible' && el.scrollWidth > el.clientWidth + 1; }).map(el => el.textContent.trim().slice(0, 30));
      // 5.12. kaurivo-uusi: a word wider than its own grid cell spills out (and is cut off by a clip-path / neighbour); text must stay inside its own box
      const spill = texts.filter(el => { const b = el.getBoundingClientRect(); return [...el.childNodes].some(n => { if (n.nodeType !== 3 || !n.textContent.trim()) return false; const r = document.createRange(); r.selectNodeContents(n); const q = r.getBoundingClientRect(); return q.width > 0 && (q.right > b.right + 2 || q.left < b.left - 2); }); }).map(el => el.textContent.trim().slice(0, 30));
      // 7.12. a single token (word, e-mail, URL, price) must not break across lines ("hello@kaurivo.co / m"); Finnish hyphens:auto may split plain words only
      const broken = []; for (const el of texts) { const hy = getComputedStyle(el).hyphens === 'auto'; for (const n of el.childNodes) { if (n.nodeType !== 3) continue; const re = /[^\s\u00ad]+/g; /* a soft hyphen (&shy;) is a deliberate break point */ let m; while ((m = re.exec(n.textContent))) { const tok = m[0]; if (tok.length < 2 || (hy && /^[\p{L}-]+[.,:;!?]?$/u.test(tok))) continue; const r = document.createRange(); r.setStart(n, m.index); r.setEnd(n, m.index + tok.length); let rs = [...r.getClientRects()].filter(q => q.width > 0); if (n.textContent[m.index - 1] === '\u00ad' && rs.length > 1) rs = rs.slice(1); /* Chromium gives the rendered hyphen of a soft hyphen to the next piece */ const tops = new Set(rs.map(q => Math.round(q.top))); if (tops.size > 1) broken.push(tok.slice(0, 30)); } } }
      const scaleOf = el => el.offsetHeight ? el.getBoundingClientRect().height / el.offsetHeight : 1;
      const small = []; for (const el of texts) { const eff = parseFloat(getComputedStyle(el).fontSize) * scaleOf(el), floor = el.closest('[data-demo-frame]') ? 14 : 12; if (eff < floor - .2) small.push(`${el.textContent.trim().slice(0, 20)} ${eff.toFixed(1)}px`); }
      // page screenshots inside demo frames ([data-shot]): shown at >= .85 of their pixels (a readable crop, not a whole page shrunk)
      // 7.12. a 2x screenshot's naturalWidth can report device pixels; data-shot-width (CSS px it was captured at, on the img or its matching <source>) is the truth
      const shotW = im => { const so = im.parentElement.tagName === 'PICTURE' ? [...im.parentElement.querySelectorAll('source[data-shot-width]')].find(x => im.currentSrc.endsWith(x.srcset.trim().split(/\s+/)[0].split('/').pop())) : null; return +((so || im).dataset.shotWidth) || im.naturalWidth; };
      for (const im of view.querySelectorAll('[data-demo-frame] img[data-shot]')) { if (!vis(im) || !im.naturalWidth) continue; const r = im.getBoundingClientRect(), fit = getComputedStyle(im).objectFit, NW = shotW(im), NH = im.naturalHeight * NW / im.naturalWidth;
        const sc = fit === 'cover' ? Math.max(r.width / NW, r.height / NH) : fit === 'none' ? 1 : Math.min(r.width / NW, r.height / NH); if (sc < .85) small.push(`shot ${im.getAttribute('src').split('/').pop()} scale ${sc.toFixed(2)}`);
        if (r.width / (NW * sc) < .98) small.push(`shot ${im.getAttribute('src').split('/').pop()} cropped sideways (${Math.round(r.width / (NW * sc) * 100)} % of its width shown: words get cut)`); }
      for (const f of view.querySelectorAll('[data-demo-frame] iframe')) { if (!vis(f)) continue; const sc = f.getBoundingClientRect().width / f.offsetWidth; if (16 * sc < 14) small.push(`iframe scale ${sc.toFixed(2)}`); }
      const tagHits = []; for (const fr of view.querySelectorAll('[data-demo-frame]')) { const fb = fr.getBoundingClientRect(); for (const tg of view.querySelectorAll('[data-tag]')) { if (!vis(tg)) continue; const b = tg.getBoundingClientRect(); if (b.left < fb.right - 1 && b.right > fb.left + 1 && b.top < fb.bottom - 1 && b.bottom > fb.top + 1) tagHits.push(tg.textContent.trim()); } }
      // static gaps between content blocks (a pinned scene's container counts as content: it is filled while scrolling)
      const pinned = [...view.querySelectorAll('*')].filter(e => getComputedStyle(e).position === 'sticky').map(e => e.parentElement);
      // 17.12. a scroll-bound signature stage ([data-scrub]) is filled by the mark while scrolling, like a pinned scene
      pinned.push(...[...view.querySelectorAll('[data-scrub]')].filter(e => getComputedStyle(e).display !== 'none'));
      const iv = [...cand.filter(vis), ...pinned].map(el => { const r = el.getBoundingClientRect(); return [r.top + scrollY, r.bottom + scrollY]; }).filter(([a, b]) => b - a > 2).sort((p, q) => p[0] - q[0]);
      let end = iv.length ? iv[0][1] : 0, gap = 0, gapAt = 0; for (const [a, b] of iv) { if (a - end > gap) { gap = a - end; gapAt = end; } end = Math.max(end, b); }
      const hero = view.querySelector('[data-hero]');
      const faq = [...view.querySelectorAll('details > summary')].filter(vis).map(s => s.textContent.trim());
      const ld = [...view.querySelectorAll('script[type="application/ld+json"]')].map(s => { try { return JSON.parse(s.textContent); } catch { return null; } }).filter(j => j && j['@type'] === 'FAQPage');
      const ldQ = ld.flatMap(j => (j.mainEntity || []).map(q => q.name));
      return { gap: Math.round(gap), gapAt: Math.round(gapAt), worst: worst / H, worstAt: Math.round(worstAt), clipped: [...new Set(clipped)], spill: [...new Set(spill)], broken: [...new Set(broken)], small: [...new Set(small)].slice(0, 6), tagHits, hero: hero ? hero.dataset.hero : null, heroComp: hero ? hero.dataset.composition || '' : '', faq, ldQ };
    });
    // --- 5.12. V10 rules: small text, bands, body size, empty area <= 60 %, text model per section ---
    const sec = await page.evaluate(async G => {
      const view = document.querySelector('[data-view].on') || document.querySelector('main') || document.body, vw = innerWidth;
      const effOp = el => { let o = 1; for (let e = el; e && e.nodeType === 1; e = e.parentElement) { const cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden') return 0; o *= +cs.opacity; } return o; };
      const ownText = el => [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim().length > 1);
      const scale = el => el.offsetHeight ? el.getBoundingClientRect().height / el.offsetHeight : 1;
      const tops = [...view.querySelectorAll('section, header, footer, [data-section]')].filter(e => !e.parentElement.closest('section, [data-section]') && !e.closest('nav, .pill, .sheet'));
      const out = [];
      for (const s of tops) {
        s.scrollIntoView({ block: 'start' }); await new Promise(r => setTimeout(r, 450));
        const sticky = [...s.querySelectorAll('*')].find(e => getComputedStyle(e).position === 'sticky');
        const box = (sticky || s).getBoundingClientRect(); if (box.height < 4 || effOp(s) < .1) continue;
        const name = s.id || s.className.toString().split(' ')[0] || s.tagName.toLowerCase();
        const texts = [...s.querySelectorAll('*')].filter(e => ownText(e) && effOp(e) > .1 && e.getBoundingClientRect().width > 0);
        const small = texts.filter(e => !e.closest('[data-allow-small], [aria-hidden="true"]') && parseFloat(getComputedStyle(e).fontSize) * scale(e) < 13.8).map(e => e.textContent.trim().slice(0, 24));
        const bodyMin = vw >= 1024 ? 18 : 16;
        const bodySmall = texts.filter(e => /^(P|LI)$/.test(e.tagName) && e.textContent.trim().length >= 60 && !e.closest('[data-allow-small], footer') && parseFloat(getComputedStyle(e).fontSize) * scale(e) < bodyMin - .2).map(e => e.textContent.trim().slice(0, 24));
        // decoration does not fill a section (owner 5.12.): aria-hidden / alt="" / [data-decor] visuals do not count as content
        const decor = e => !!e.closest('[aria-hidden="true"], [data-decor]') || (e.tagName === 'IMG' && e.getAttribute('alt') === '');
        const visuals = [...s.querySelectorAll('img, canvas, svg, video, iframe, picture, input, textarea, select, button, [data-visual]')].filter(e => effOp(e) > .1 && !decor(e));
        const bgs = [s, ...s.querySelectorAll('*')].filter(e => getComputedStyle(e).backgroundImage !== 'none' && !/gradient/.test(getComputedStyle(e).backgroundImage) && !decor(e));
        const hasVisual = visuals.length + bgs.length > 0;
        const band = box.height < 140 && texts.length && !s.querySelector('h1, h2, h3') && !hasVisual && !s.closest('[data-allow-band]');
        // caption strips: a short small line right after a picture/frame (the 'little band after every block')
        const vis = el => el.matches('img, picture, iframe, canvas, video, svg, figure, [data-demo-frame]') || !!el.querySelector('img, picture, iframe, canvas, video, [data-demo-frame]');
        const caps = [...s.querySelectorAll('figcaption, p, small, span, div')].filter(e => e.textContent.trim().length > 1 && effOp(e) > .1 && !e.closest('[data-allow-small], [data-allow-band]') && e.textContent.trim().length < 220
          && parseFloat(getComputedStyle(e).fontSize) * scale(e) < 16 && e.previousElementSibling && vis(e.previousElementSibling)).map(e => e.textContent.trim().slice(0, 24));
        // covered area: tight text line boxes (Range client rects) + visual boxes, sampled on a G px grid (EMPTY_GRID) inside the section box
        const rects = [];
        for (const e of texts) for (const n of e.childNodes) if (n.nodeType === 3 && n.textContent.trim()) { const r = document.createRange(); r.selectNodeContents(n); for (const q of r.getClientRects()) rects.push(q); }
        for (const e of [...visuals, ...bgs]) rects.push(e.getBoundingClientRect());
        let tot = 0, cov = 0;
        for (let y = box.top + G / 2; y < box.bottom; y += G) for (let x = box.left + G / 2; x < box.right; x += G) { tot++; if (rects.some(q => x >= q.left && x <= q.right && y >= q.top && y <= q.bottom)) cov++; }
        const cut = [], overShot = [];
        // text may sit on a picture only if the picture is declared text-free ([data-text-free]); posters/screenshots hold their own text
        const shots = [...s.querySelectorAll('img')].filter(e => effOp(e) > .1 && !decor(e) && !e.closest('[data-text-free]') && !e.hasAttribute('data-text-free')).map(e => Object.assign(e.getBoundingClientRect().toJSON(), { el: e }));
        // 9.12.: text on its own opaque panel laid over the picture (e.g. a hover caption) does not sit on the picture.
        // The panel must cover the text's box and be stacked above the picture where the text is (hit test, top first).
        const panelOver = (e, im, q) => { for (let a = e; a && !a.contains(im); a = a.parentElement) { const m = getComputedStyle(a).backgroundColor.match(/[\d.]+/g); if (!m || (m[3] !== undefined && +m[3] < .95)) continue;
          const p = a.getBoundingClientRect(); if (q.left < p.left - 1 || q.right > p.right + 1 || q.top < p.top - 1 || q.bottom > p.bottom + 1) continue;
          const st = document.elementsFromPoint((q.left + q.right) / 2, (q.top + q.bottom) / 2), ia = st.findIndex(x => a.contains(x)), ii = st.indexOf(im);
          if (ia >= 0 && (ii < 0 || ia < ii)) return true; } return false; };
        // ink, not the advance box: with tight tracking a glyph's ink can stick out of its range box and be cut by overflow:hidden
        const ink = (n, q) => { const cs = getComputedStyle(n.parentElement); const c = (window.__inkCtx ||= document.createElement('canvas').getContext('2d'));
          c.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; c.letterSpacing = cs.letterSpacing === 'normal' ? '0px' : cs.letterSpacing; /* canvas rejects 'normal' and would keep the previous tracking */ const m = c.measureText(n.textContent.trim());
          return { left: Math.min(q.left, q.left - m.actualBoundingBoxLeft), right: Math.max(q.right, q.left + m.actualBoundingBoxRight) }; };
        for (const e of texts) for (const n of e.childNodes) { if (n.nodeType !== 3 || !n.textContent.trim()) continue;
          const r = document.createRange(); r.selectNodeContents(n); const q0 = r.getBoundingClientRect(); if (!q0.width) continue;
          const q = r.getClientRects().length === 1 ? { ...ink(n, q0), top: q0.top, bottom: q0.bottom } : q0;   // multi-line: line boxes only
          if (q.right > innerWidth + 1 || q.left < -1) cut.push(n.textContent.trim().slice(0, 20));
          for (let a = e; a && a !== document.body; a = a.parentElement) { const cs = getComputedStyle(a); if (cs.overflowX !== 'visible' || cs.clipPath !== 'none') { const c = a.getBoundingClientRect(); if (q.right > c.right + 1 || q.left < c.left - 1) { cut.push(n.textContent.trim().slice(0, 20)); break; } } }
          if (getComputedStyle(e).visibility !== 'hidden') for (const im of shots) if (!panelOver(e, im.el, q) && q.left < im.right - 2 && q.right > im.left + 2 && q.top < im.bottom - 2 && q.bottom > im.top + 2) { overShot.push(n.textContent.trim().slice(0, 20)); break; } }
        // two different text elements whose rendered lines overlap (e.g. a long label running into a price on a phone)
        // per text node (a label and a price nested in it can collide too); vertical extent = glyph ink, not the tall line box of giant type
        // closed <details> content is hidden by the UA (content-visibility), not by opacity/display: skip it
        const lines = []; for (const e of texts.filter(x => !(x.closest('details:not([open])') && !x.closest('summary')))) for (const n of e.childNodes) if (n.nodeType === 3 && n.textContent.trim()) {
          const cs = getComputedStyle(e), c = (window.__inkCtx ||= document.createElement('canvas').getContext('2d')); c.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; c.letterSpacing = '0px';
          const m = c.measureText(n.textContent.trim()), pad = m.fontBoundingBoxAscent - m.actualBoundingBoxAscent, inkH = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
          const r = document.createRange(); r.selectNodeContents(n);
          for (const q of r.getClientRects()) if (q.width > 2) { const top = q.top + (q.height - (m.fontBoundingBoxAscent + m.fontBoundingBoxDescent)) / 2 + pad; lines.push([n, { left: q.left, right: q.right, top, bottom: top + inkH, height: inkH }, n.textContent.trim().slice(0, 18)]); } }
        const overlap = [];
        for (let i = 0; i < lines.length; i++) for (let j = i + 1; j < lines.length; j++) { const [ea, a, ta] = lines[i], [eb, b, tb] = lines[j]; if (ea === eb) continue;
          const w = Math.min(a.right, b.right) - Math.max(a.left, b.left), h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top); if (w > 3 && h > Math.min(a.height, b.height) * .35) overlap.push(ta + ' / ' + tb); }
        out.push({ name, id: s.id, model: s.dataset.textModel || null, small: [...new Set(small)].slice(0, 4), bodySmall: [...new Set(bodySmall)].slice(0, 3), band, caps: [...new Set(caps)].slice(0, 3), cut: [...new Set(cut)].slice(0, 4), overlap: [...new Set(overlap)].slice(0, 4), overShot: [...new Set(overShot)].slice(0, 4), empty: tot ? 1 - cov / tot : 0 });
      }
      scrollTo(0, 0); return out;
    }, EMPTY_GRID);
    const fails = (f, fmt) => sec.filter(f).map(fmt);
    check(!fails(x => x.small.length, x => 1).length, `${tag} no text under 14px effective outside [data-allow-small]${fails(x => x.small.length, x => ` [${x.name}: ${x.small.join(' | ')}]`).join('')}`);
    check(!fails(x => x.bodySmall.length, x => 1).length, `${tag} body text >= ${page.viewportSize().width >= 1024 ? 18 : 16}px${fails(x => x.bodySmall.length, x => ` [${x.name}: ${x.bodySmall.join(' | ')}]`).join('')}`);
    check(!fails(x => x.caps.length, x => 1).length, `${tag} no small caption strips after pictures${fails(x => x.caps.length, x => ` [${x.name}: ${x.caps.join(' | ')}]`).join('')}`);
    check(!fails(x => x.cut.length, x => 1).length, `${tag} rendered text not cut by a clipping box or the viewport${fails(x => x.cut.length, x => ` [${x.name}: ${x.cut.join(' | ')}]`).join('')}`);
    check(!fails(x => x.overlap.length, x => 1).length, `${tag} no two text lines overlap${fails(x => x.overlap.length, x => ` [${x.name}: ${x.overlap.join(' | ')}]`).join('')}`);
    check(!fails(x => x.overShot.length, x => 1).length, `${tag} text sits on a picture only if it is declared text-free ([data-text-free])${fails(x => x.overShot.length, x => ` [${x.name}: ${x.overShot.join(' | ')}]`).join('')}`);
    check(!fails(x => x.band, x => 1).length, `${tag} no label bands between blocks${fails(x => x.band, x => ` [${x.name}]`).join('')}`);
    check(!fails(x => x.empty > .6, x => 1).length, `${tag} every section <= 60 % empty (text line boxes + visuals sampled on a ${EMPTY_GRID}px grid)${fails(x => x.empty > .6, x => ` [${x.name} ${(x.empty * 100).toFixed(0)} %]`).join('')}`);
    if (reportText) {
      check(sec.every(x => x.model), `${tag} every section declares data-text-model${fails(x => !x.model, x => ` [${x.name}]`).join('')}`);
      check(sec.every(x => x.id && reportText.includes(x.id)), `${tag} build report names every section id (hero + text model reasoning)${fails(x => !(x.id && reportText.includes(x.id)), x => ` [${x.name}]`).join('')}`);
    }
    // picture weight on the page (owner 6.12.): each loaded picture <= 300 kB, all pictures of the page <= 1.5 MB (read after the scroll walk, so lazy ones count)
    const wt = await page.evaluate(() => performance.getEntriesByType('resource').filter(r => /\.(png|jpe?g|webp|avif|gif)(\?|$)/i.test(r.name)).map(r => [r.name.split('/').pop(), r.encodedBodySize || r.transferSize || 0]));
    const heavy = wt.filter(([, b]) => b > 300 * 1024).map(([n, b]) => `${n} ${Math.round(b / 1024)} kB`), total = wt.reduce((a, [, b]) => a + b, 0);
    check(heavy.length === 0 && total <= 1.5 * 1024 * 1024, `${tag} picture weight: each <= 300 kB, page total <= 1.5 MB (total ${Math.round(total / 1024)} kB${heavy.length ? '; heavy: ' + heavy.join(' | ') : ''})`);
    check(lay.worst <= 1.2, `${tag} no empty stretch over 1.2 x viewport height while scrolling (worst ${lay.worst.toFixed(2)} at ${lay.worstAt}px)`);
    { const lim = innerW => innerW < 700 ? 110 : 160; const W = page.viewportSize().width;
      check(lay.gap <= lim(W), `${tag} largest empty gap between content blocks <= ${lim(W)}px (${lay.gap}px at ${lay.gapAt}px)`); }
    check(lay.clipped.length === 0, `${tag} no clipped text${lay.clipped.length ? ' - ' + lay.clipped.join(' | ') : ''}`);
    // 7.12. owner: a frame laid over a screenshot must not hide its heading or its havainnekuva label; data-keep="x,y,w,h" (CSS px of the shot)
    { const hid = await page.evaluate(async () => { const out = []; for (const im of document.querySelectorAll('img[data-keep]')) { const r0 = im.getBoundingClientRect(); if (!r0.width || !im.naturalWidth) continue; const srcEl = im.parentElement.tagName === 'PICTURE' ? [...im.parentElement.querySelectorAll('source[data-keep]')].find(so => im.currentSrc.endsWith(so.srcset.trim().split(/\s+/)[0].split('/').pop())) : null; const keepS = (srcEl || im).dataset.keep, NWk = +((srcEl || im).dataset.shotWidth) || im.naturalWidth; if (!keepS) continue; for (const reg of keepS.split(';')) { const [x, y, w, h] = reg.split(',').map(Number);
        { const q = im.getBoundingClientRect(), kk = q.width / NWk; scrollTo(0, q.top + scrollY + (y + h / 2) * kk - innerHeight / 2); } /* centre the region itself: a sticky bar must not count as covering */ await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); const r = im.getBoundingClientRect(), k = r.width / NWk;
        const pts = [[.1, .5], [.5, .5], [.9, .5], [.5, .15], [.5, .85]].map(([a, b]) => [r.left + (x + w * a) * k, r.top + (y + h * b) * k]);
        if (pts.some(([px, py]) => { const e = document.elementFromPoint(px, py); return px < 0 || py < 0 || px > innerWidth || py > innerHeight || (e !== im && !im.contains(e) && e !== im.parentElement); })) out.push(`${im.getAttribute('src').split('/').pop()} [${reg}]`); } } scrollTo(0, 0); return out; });
      check(hid.length === 0, `${tag} screenshot areas marked data-keep (heading, havainnekuva label) are not covered${hid.length ? ' - ' + hid.join(' | ') : ''}`); }
    check(lay.broken.length === 0, `${tag} no word, e-mail or URL broken across two lines (scrollbar visible)${lay.broken.length ? ' - ' + lay.broken.join(' | ') : ''}`);
    check(lay.spill.length === 0, `${tag} no text spills out of its own box (word wider than its column)${lay.spill.length ? ' - ' + lay.spill.join(' | ') : ''}`);
    // 5.12. placeholder pictures must be named in the build report (data-pending-photo = temporary, replaced by the owner's real picture)
    if (reportText) { const pend = await page.evaluate(() => [...document.querySelectorAll('[data-pending-photo]')].map(e => e.dataset.pendingPhoto)); check(pend.every(n => reportText.includes(n) && /väliaikai/i.test(reportText)), `${tag} every data-pending-photo is listed as temporary in the report${pend.filter(n => !reportText.includes(n)).length ? ' - ' + pend.filter(n => !reportText.includes(n)).join(' | ') : ''}`); }
    check(lay.small.length === 0, `${tag} effective text size >= 14px in demo frames, >= 12px elsewhere${lay.small.length ? ' - ' + lay.small.join(' | ') : ''}`);
    check(lay.tagHits.length === 0, `${tag} demo tags sit outside the demo frame${lay.tagHits.length ? ' - ' + lay.tagHits.join(' | ') : ''}`);
    check(!!lay.hero, `${tag} first section declares its hero type (data-hero)`);
    heroTypes[hash] = lay.hero; heroComps[hash] = lay.heroComp;
    if (requireFaq) check(lay.faq.length >= 3 && lay.faq.every(q => lay.ldQ.includes(q)), `${tag} own FAQ (>= 3 questions) mirrored in FAQPage JSON-LD (${lay.faq.length} visible, ${lay.ldQ.length} in JSON-LD)`);
    else if (lay.faq.length) check(lay.faq.every(q => lay.ldQ.includes(q)), `${tag} FAQ mirrored in FAQPage JSON-LD (${lay.faq.length} visible, ${lay.ldQ.length} in JSON-LD)`);

    check(errors.length === 0, `${tag} no console/page errors${errors.length ? ' - ' + errors.slice(0, 3).join(' | ') : ''}`);
    check(bad.length === 0, `${tag} no failed requests${bad.length ? ' - ' + bad.slice(0, 3).join(' | ') : ''}`);
    check(foreign.length === 0, `${tag} no request to a foreign host${foreign.length ? ' - ' + [...new Set(foreign)].join(', ') : ''}`);
    await ctx.close();
  }
}

// owner 11.12.: the deep hero types are fewer than the pages, so two views may share a hero type when their compositions
// (data-composition) differ, e.g. a text statement (hajautettu) and a statement with a form (lomake); same type + same composition fails
{ const v = Object.entries(heroTypes).map(([k, x]) => x + '|' + (heroComps[k] || '')); check(new Set(v).size === v.length, `every view has its own hero (type + composition: ${Object.entries(heroTypes).map(([k, x]) => k + '=' + x + '/' + (heroComps[k] || '-')).join(', ')})`); }
const hits = allText.join('\n').match(CONTRAST_RE) || [];
check(hits.length <= 1, `at most one "ei ... vaan" contrast over all views (${hits.length}${hits.length ? ': ' + hits.join(' | ') : ''})`);

for (const hash of hashes) {
  const ctx = await browser.newContext({ ...sizes['390'], reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  await page.goto(urlFor(hash), { waitUntil: 'load' });
  await page.waitForTimeout(500);
  const h1 = await page.evaluate(inPage.h1State);
  const ovf = await page.evaluate(() => Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) - innerWidth);
  check(!!h1 && h1.opacity === 1 && h1.visibility === 'visible', `reduced-motion ${hash}@390 h1 visible with opacity 1 (${h1 ? h1.opacity : 'no h1'})`);
  check(ovf <= 1, `reduced-motion ${hash}@390 no horizontal overflow (${ovf}px)`);
  await ctx.close();
}

await browser.close(); server.close();
console.log(failures ? `\n${failures} FAILED` : '\nALL PASS');
process.exit(failures ? 1 : 0);
