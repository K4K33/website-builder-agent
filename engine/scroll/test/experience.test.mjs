// Scroll-experience gate (owner 8.12.2026): a page is an experience, not a list.
//   node engine/scroll/test/experience.test.mjs <dir/first.html> <page.html> [page.html ...] [--widths 390,1440] [--only a,b,...] [--shots <dir>]
// Widths 390, 1100, 1366, 1440, 1920 by default, scrollbar visible. Checks:
//  a  once: an element that has been revealed never goes back (opacity, clip, position) when scrolling up
//  b  finished view at every scroll stop: once motion settles, nothing in view is half-revealed or unrevealed, and
//     the viewport is <= 70 % empty, <= 75 % above 1700 px wide (text block boxes + pictures/frames/controls on a 24 px grid; the top bar does not count)
//     10.12. owner: very wide screens have more natural empty space, and decorative icons ([aria-hidden]) are not content, so they stay uncounted
//  c  text >= 16 px everywhere (only the mandatory "Havainnekuva..." label may be smaller; demo frames are pictures)
//  d  one motion: every reveal transition (opacity/transform/clip-path) uses one duration and one easing;
//     an exception is marked on the element or an ancestor with data-motion-exception="<reason>"
//  e  two tones: large backgrounds (>= 5 % of the viewport, outside demo frames) are --role-base or --role-ink
//  f  a demo frame ([data-demo-frame]) covers no text, button or other frame at any scroll stop
//  g  logo intro ([data-intro] holding [data-intro-mark] paths): ends on the bar logo ([data-logo] svg paths, every
//     edge < 2 px off), is over within 4 s of navigation, plays again on a fresh load (owner 9.12.: every first load), does not
//     replay when the visitor comes back from another page of the same site, is skipped with reduced motion
// Owner 8.12.2026, second round:
//  h  top bar: nothing shows through a fixed/sticky bar (opaque background, no gradient) and no text sits on top of it, at every scroll stop
//  i  no separate caption under 18 px right under a picture or heading (only the "Havainnekuva..." label)
//  j  home page (the first path): demo frames, thumbnails and [data-compare] strips (their own boxes, vertical spans merged,
//     wherever they sit; owner 14.12.) take <= 25 % of the page height,
//     and the row of demos is <= 55 % of the viewport height
//     owner 11.12.: on a services page (<main data-page="palvelut">) demos sit inside the service they illustrate; all demo frames/thumbnails
//     (with their figure) take <= 10 % of the page height and each <= 30 % of the viewport height
//  k  every animation says what it shows: data-depicts="kuva|sivu|muutos|teksti|logo|eteneminen: <what>" on the moving element
//     or an ancestor, and the moving element holds that thing (text, a picture, a page shot, the logo; eteneminen = a timeline
//     fill inside [data-xp-line] that holds [data-xp-step] steps, owner 9.12.); "ei mitään" fails
//  l  each e-mail address is shown at most once across the pages given (the whole site when the runner passes every page)
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { extname, join, normalize, dirname } from 'node:path';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const { chromium, devices } = createRequire(import.meta.url)('playwright');

const ROOT = fileURLToPath(new URL('../../../', import.meta.url));
const argv = process.argv.slice(2);
const opt = k => { const i = argv.indexOf(k); return i >= 0 ? argv.splice(i, 2)[1] : null; };
const widths = (opt('--widths') || '390,1100,1366,1440,1920').split(',').map(Number);
const only = new Set((opt('--only') || 'a,b,c,d,e,f,g,h,i,j,k,l').split(','));
const shots = opt('--shots'), todayArg = opt('--today');
const [pagePath, ...pages] = argv, home = (pagePath || '').split('/').pop();
if (!pagePath || !pages.length) { console.error('usage: node experience.test.mjs <dir/first.html> <page.html> [...] [--widths ...] [--only a,b] [--shots dir]'); process.exit(2); }
if (shots) await mkdir(shots, { recursive: true });

const MIME = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript', '.webp': 'image/webp', '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.json': 'application/json' };
const server = createServer(async (req, res) => {
  const file = normalize(join(ROOT, decodeURIComponent(req.url.split('?')[0])));
  if (!file.startsWith(ROOT)) { res.writeHead(403).end(); return; }
  try { res.writeHead(200, { 'content-type': MIME[extname(file)] || 'application/octet-stream' }).end(await readFile(file)); } catch { res.writeHead(404).end(); }
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}/${pagePath}`;

let failures = 0;
const check = (ok, msg) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); if (!ok) failures++; };
// j-temporary (owner 14.12.2026): a narrow, dated exemption from j for one before/after strip in the home hero of Kaurivo's own site only.
// data-j-temporary="asetettu YYYY-MM-DD; vanhenee YYYY-MM-DD; syy: <at least 30 chars>"; project setting build/<slug>/project.json {"kaurivo_own_site": true}.
// --today YYYY-MM-DD is for the self-test only (run_gates never passes it).
const today = todayArg || new Date().toISOString().slice(0, 10), exempt = new Set();
const ownSite = (() => { try { return JSON.parse(readFileSync(join(ROOT, dirname(dirname(pagePath)), 'project.json'))).kaurivo_own_site === true; } catch { return false; } })();
function jTemp(tags, H) {
  if (tags.length > 1) return { error: `${tags.length} tagged elements (at most one per site)` };
  const t = tags[0], m = /^asetettu (\d{4}-\d{2}-\d{2}); vanhenee (\d{4}-\d{2}-\d{2}); syy: (.+)$/.exec((t.attr || '').trim());
  if (!ownSite) return { error: 'the project is not marked as Kaurivo\'s own site (project.json kaurivo_own_site)' };
  if (!m) return { error: 'format is "asetettu YYYY-MM-DD; vanhenee YYYY-MM-DD; syy: ..."' };
  const [, set, expires, why] = m, days = (Date.parse(expires) - Date.parse(set)) / 864e5;
  if (!t.compare || t.imgs !== 2) return { error: `only a [data-compare] with exactly two pictures (${t.compare ? t.imgs + ' pictures' : 'not [data-compare]'})` };
  if (!t.inHero) return { error: 'only inside the hero (section[data-hero])' };
  if (why.trim().length < 30) return { error: `reason under 30 characters (${why.trim().length})` };
  if (!(days > 0 && days <= 30)) return { error: `expiry must be 1-30 days after it was set (${days} days)` };
  if (set > today) return { error: `set in the future (${set})` };
  if (expires < today) return { error: `expired ${expires}` };
  if (t.h > H * .2) return { error: `the strip takes ${(t.h / H * 100).toFixed(1)} % of the page (<= 20 %)` };
  return { ok: true, expires, why: why.trim(), h: t.h };
}
const sizeFor = w => w <= 500 ? { ...devices['iPhone 13'], viewport: { width: w, height: 844 }, deviceScaleFactor: 1 } : { viewport: { width: w, height: w === 1440 ? 900 : Math.round(w * .62) } };

// in-page helpers, installed before any page script runs
const INIT = () => {
  const X = window.__xp = { frames: [] };
  const shown = e => { if (!e.isConnected) return false; const cs = getComputedStyle(e), r = e.getBoundingClientRect(); return cs.display !== 'none' && cs.visibility !== 'hidden' && r.width > 0 && r.height > 0; };
  const effOp = e => { let o = 1; for (let a = e; a && a.nodeType === 1; a = a.parentElement) o *= +getComputedStyle(a).opacity; return o; };
  const union = els => { const rs = els.map(e => e.getBoundingClientRect()).filter(r => r.width > 0); if (!rs.length) return null; return { l: Math.min(...rs.map(r => r.left)), t: Math.min(...rs.map(r => r.top)), r: Math.max(...rs.map(r => r.right)), b: Math.max(...rs.map(r => r.bottom)) }; };
  // g: watch the intro every frame for 9 s
  const loop = () => {
    const it = document.querySelector('[data-intro]');
    if (it) { const marks = [...it.querySelectorAll('[data-intro-mark]')]; const vis = shown(it) && marks.some(m => effOp(m) > .05);
      X.frames.push({ t: performance.now(), vis, mark: vis ? union(marks) : null }); }
    if (performance.now() < 9000) requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
  X.shown = shown; X.effOp = effOp; X.union = union;
  // k: elements moved by script (inline style changes), and what each moving element declares it shows
  X.styled = new Set();
  new MutationObserver(ms => ms.forEach(m => { const t = m.target; if (t !== document.documentElement && t !== document.body) X.styled.add(t); }))
    .observe(document, { subtree: true, attributes: true, attributeFilter: ['style'] });
  X.depicts = (t, pseudo) => {
    const d = t.closest?.('[data-depicts]'), v = (d?.getAttribute('data-depicts') || '').trim(), m = v.match(/^(kuva|sivu|muutos|teksti|logo|eteneminen):\s*(\S.{2,})$/i);
    const name = `${t.tagName.toLowerCase()}.${(t.className?.baseVal ?? t.className ?? '').toString().split(' ')[0]}${pseudo ? pseudo : ''}`;
    if (!m || /ei mit/i.test(m[2])) return `${name} ${v ? `"${v.slice(0, 30)}"` : 'declares nothing'}`;
    if (pseudo) return `${name} is a pseudo-element: it holds no ${m[1]}`;
    const has = s => t.matches(s) || !!t.querySelector(s), k = m[1].toLowerCase();
    const ok = k === 'teksti' ? t.textContent.trim().length > 0 : k === 'kuva' ? has('img,picture,video,canvas,svg[role="img"]')
      : k === 'sivu' ? has('img[data-shot],iframe,[data-demo-frame],[data-demo-thumb]') || !!t.closest('[data-demo-frame],[data-demo-thumb]')
      : k === 'logo' ? !!t.closest('[data-intro],[data-logo],[data-scrub]') : k === 'eteneminen' ? t.matches('.xp-fill') && !!t.closest('[data-xp-line]')?.querySelector('[data-xp-step]') /* only the line's fill moves as progress */ : has('img,picture,video,canvas,svg');
    return ok ? null : `${name} declares "${v.slice(0, 30)}" but holds no ${k}`;
  };
};

// in-page: content elements (text leaves and pictures), tagged once
const TAG = () => {
  const X = window.__xp, own = e => [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim().length > 0);
  const els = [...document.body.querySelectorAll('*')].filter(e => !e.closest('[data-intro],[data-scrub],[role="banner"],script,style,[aria-hidden="true"]') && !e.parentElement.closest('[data-demo-frame]')
    && (e.matches('img,svg[role="img"],video,canvas,[data-demo-frame],input,textarea,select,button,[data-visual]') || (own(e) && !e.closest('button,select'))));
  X.els = els; X.fixedUp = e => { for (let a = e; a && a !== document.body; a = a.parentElement) { const p = getComputedStyle(a).position; if (p === 'sticky' || p === 'fixed') return true; } return false; };
  return els.length;
};

// in-page: state of every tagged element at this scroll stop
const STATE = () => {
  const X = window.__xp, vh = innerHeight, vw = innerWidth;
  const clipped = e => { for (let a = e; a && a !== document.body; a = a.parentElement) { const c = getComputedStyle(a).clipPath; if (c && c !== 'none' && !/^inset\(0(px)?( 0(px)?)*\)$/.test(c)) return c; } return null; };
  // a text element pushed out of an overflow-hidden parent (line masks)
  const masked = e => { const r = e.getBoundingClientRect(); for (let a = e.parentElement; a && a !== document.body; a = a.parentElement) { const cs = getComputedStyle(a); if (cs.overflow === 'visible' && cs.overflowY === 'visible') continue; const q = a.getBoundingClientRect(); const h = Math.max(0, Math.min(r.bottom, q.bottom) - Math.max(r.top, q.top)); return r.height ? h / r.height : 1; } return 1; };
  const isText = e => !e.matches('img,svg,video,canvas,[data-demo-frame],input,textarea,select,button,[data-visual]');
  return X.els.map((e, i) => {
    if (!X.shown(e)) return { i, gone: true };
    const r = e.getBoundingClientRect(), op = X.effOp(e), cl = clipped(e), mk = isText(e) ? masked(e) : 1;
    const inView = Math.max(0, Math.min(r.bottom, vh) - Math.max(r.top, 0)) * Math.max(0, Math.min(r.right, vw) - Math.max(r.left, 0)) / Math.max(1, r.width * r.height);
    return { i, op: +op.toFixed(3), cl, mk: +mk.toFixed(3), top: Math.round(r.top + scrollY), inView: +inView.toFixed(2), fixed: X.fixedUp(e), label: `${e.tagName.toLowerCase()} "${(e.getAttribute('alt') || e.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 28)}"` };
  });
};

// in-page: viewport emptiness (b), small text (c), large backgrounds (e), frames covering things (f)
const VIEW = () => {
  const X = window.__xp, vh = innerHeight, vw = innerWidth;
  const isText = e => !e.matches('img,svg,video,canvas,[data-demo-frame],input,textarea,select,button,[data-visual]');
  const live = X.els.filter(e => X.shown(e) && X.effOp(e) > .5);
  // kierros 13: the scroll-bound signature mark is a drawn visual while it shows (not in X.els: it may run backwards by design)
  const sigMark = [...document.querySelectorAll('[data-scrub] svg')].filter(e => X.shown(e) && X.effOp(e) > .5);
  const boxes = [...live, ...sigMark].map(e => { if (!isText(e)) return e.getBoundingClientRect(); const rg = document.createRange(); rg.selectNodeContents(e); return rg.getBoundingClientRect(); }).filter(r => r.width > 0 && r.bottom > 0 && r.top < vh);
  let tot = 0, cov = 0;
  for (let y = 12; y < vh; y += 24) for (let x = 12; x < vw; x += 24) { tot++; if (boxes.some(r => x >= r.left && x <= r.right && y >= r.top && y <= r.bottom)) cov++; }
  // f: frames on top of text, buttons or other frames
  const cover = [];
  const frames = [...document.querySelectorAll('[data-demo-frame]')].filter(f => X.shown(f) && X.effOp(f) > .1);
  const targets = [...frames.map(f => ({ e: f, frame: true })), ...live.filter(e => isText(e) || e.matches('button,a.btn')).map(e => ({ e, frame: false }))];
  for (const f of frames) { const fr = f.getBoundingClientRect(); if (fr.bottom < 0 || fr.top > vh) continue;
    for (const { e, frame } of targets) { if (e === f || f.contains(e) || e.contains(f)) continue;
      const rs = frame || !isText(e) ? [e.getBoundingClientRect()] : (() => { const rg = document.createRange(); rg.selectNodeContents(e); return [...rg.getClientRects()]; })();
      for (const q of rs) { const l = Math.max(q.left, fr.left), r = Math.min(q.right, fr.right), t = Math.max(q.top, fr.top, 0), b = Math.min(q.bottom, fr.bottom, vh); if (r - l < 3 || b - t < 3) continue;
        const top = document.elementFromPoint((l + r) / 2, (t + b) / 2); if (top && f.contains(top) && !e.contains(top)) { cover.push(`frame "${(f.getAttribute('data-relates') || f.className).slice(0, 30)}" covers ${frame ? 'frame' : e.tagName.toLowerCase()} "${(e.textContent || '').trim().slice(0, 24)}"`); break; } } } }
  // h: the top bar hides what passes under it, and no text is drawn over it
  const bar = document.querySelector('[role="banner"]'), barBad = [];
  if (bar && X.shown(bar)) { const cs = getComputedStyle(bar), br = bar.getBoundingClientRect();
    if (/fixed|sticky/.test(cs.position) && br.top < 5) {
      const m = cs.backgroundColor.match(/[\d.]+/g), opaque = !!m && (m[3] === undefined || +m[3] >= .99) && cs.backgroundImage === 'none' && X.effOp(bar) >= .99;
      for (const e of live) { const rs = isText(e) ? (() => { const rg = document.createRange(); rg.selectNodeContents(e); return [...rg.getClientRects()]; })() : [e.getBoundingClientRect()];
        for (const q of rs) { const l = Math.max(q.left, br.left), r = Math.min(q.right, br.right), t = Math.max(q.top, br.top), b = Math.min(q.bottom, br.bottom); if (r - l < 2 || b - t < 2) continue;
          if (!opaque) { barBad.push(`${e.tagName.toLowerCase()} "${(e.getAttribute('alt') || e.textContent || '').trim().slice(0, 24)}" shows through the bar (${cs.backgroundImage !== 'none' ? 'gradient' : cs.backgroundColor})`); break; }
          const top = document.elementFromPoint((l + r) / 2, (t + b) / 2); if (isText(e) && top && !bar.contains(top)) { barBad.push(`${e.tagName.toLowerCase()} "${e.textContent.trim().slice(0, 24)}" over the bar`); break; } } } } }
  return { empty: tot ? 1 - cov / tot : 0, cover, barBad };
};
const ONCE = () => {
  const X = window.__xp, A = vw => vw;
  const small = X.els.filter(e => X.shown(e) && !e.matches('img,svg,video,canvas,[data-demo-frame],[data-visual]') && [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()))
    .filter(e => !/^Havainnekuva/i.test(e.textContent.trim()) && parseFloat(getComputedStyle(e).fontSize) < 15.8).map(e => `"${e.textContent.trim().slice(0, 24)}" ${getComputedStyle(e).fontSize}`);
  const probe = document.createElement('i'); document.body.append(probe);
  const rgb = c => { probe.style.color = ''; probe.style.color = c; return (getComputedStyle(probe).color.match(/[\d.]+/g) || []).slice(0, 3).map(Number); };
  const rs = getComputedStyle(document.documentElement), bs = getComputedStyle(document.body);
  const tones = [rgb(rs.getPropertyValue('--role-base').trim() || bs.backgroundColor), rgb(rs.getPropertyValue('--role-ink').trim() || bs.color)]; probe.remove();
  const area = innerWidth * innerHeight, bad = new Set();
  for (const e of document.body.querySelectorAll('*')) { if (e.closest('[data-demo-frame],[data-intro]') || !X.shown(e)) continue;
    const cs = getComputedStyle(e), m = cs.backgroundColor.match(/[\d.]+/g); if (!m || (m[3] !== undefined && +m[3] < .5)) continue;
    const r = e.getBoundingClientRect(); if (Math.min(r.width, innerWidth) * Math.min(r.height, innerHeight) < area * .05) continue;
    const c = m.slice(0, 3).map(Number); if (!tones.some(t => Math.hypot(...t.map((v, i) => v - c[i])) <= 12)) bad.add(`${e.tagName.toLowerCase()}${e.id ? '#' + e.id : ''} rgb(${c})`); }
  // i: small captions right under a picture or heading
  const isText = e => !e.matches('img,svg,video,canvas,[data-demo-frame],input,textarea,select,button,[data-visual]');
  const anchors = [...document.querySelectorAll('h1,h2,h3,h4,h5,h6,summary,dt,img,picture,video,canvas,svg[role="img"],figure,[data-demo-frame],[data-demo-thumb]')].filter(X.shown).map(e => e.getBoundingClientRect());
  const caps = X.els.filter(e => X.shown(e) && isText(e) && !e.closest('[role="banner"],label,form,button,a.btn,[data-cta],[data-demo-frame]') && !/^Havainnekuva/i.test(e.textContent.trim()) && parseFloat(getComputedStyle(e).fontSize) < 17.8)
    .filter(e => { const r = e.getBoundingClientRect(); return anchors.some(a => r.top >= a.bottom - 4 && r.top - a.bottom <= 56 && Math.min(r.right, a.right) - Math.max(r.left, a.left) > 8); })
    .map(e => `"${e.textContent.trim().slice(0, 28)}" ${getComputedStyle(e).fontSize}`);
  // j: demo sections and the row of demos
  const secs = new Set([...document.querySelectorAll('[data-demos],[data-demo-frame],[data-demo-thumb]')].map(e => e.hasAttribute('data-demos') ? e : e.closest('section')).filter(Boolean));
  const demos = [...secs].map(s => { const u = X.union([...s.querySelectorAll('[data-demo-frame],[data-demo-thumb]')]); return { id: s.id || s.className, h: s.getBoundingClientRect().height, row: u ? u.b - u.t : 0 }; });
  // owner 14.12.: the demo share is the pictures' own boxes (frames, thumbnails, [data-compare] strips), wherever they sit, not the whole section;
  // their vertical spans are merged so side-by-side pictures count once
  const merged = els => { const sp = els.filter(e => X.shown(e)).map(e => { const r = e.getBoundingClientRect(); return [r.top + scrollY, r.bottom + scrollY]; }).filter(([t, b]) => b > t).sort((p, q) => p[0] - q[0]);
    let h = 0, cur = null; for (const [t, b] of sp) { if (cur && t <= cur[1]) cur[1] = Math.max(cur[1], b); else { if (cur) h += cur[1] - cur[0]; cur = [t, b]; } } return cur ? h + cur[1] - cur[0] : h; };
  const demoEls = [...document.querySelectorAll('[data-demo-frame],[data-demo-thumb],[data-compare]')], demoH = merged(demoEls);
  // j-temporary (owner 14.12.): what is tagged, and the demo share without the tagged strip
  const jtemp = [...document.querySelectorAll('[data-j-temporary]')].map(e => ({ attr: e.getAttribute('data-j-temporary'), compare: e.matches('[data-compare]'), imgs: e.querySelectorAll('img').length, inHero: !!e.closest('section[data-hero]'), h: e.getBoundingClientRect().height }));
  const demoHx = merged(demoEls.filter(e => !e.closest('[data-j-temporary]')));
  // j2: a services page (<main data-page="palvelut">): every demo frame/thumbnail, with its figure, sums to <= 10 % of the page, each <= 30 % of the screen
  const svc = !!document.querySelector('main[data-page="palvelut"]'), svcDemos = svc ? [...new Set([...document.querySelectorAll('[data-demo-frame],[data-demo-thumb]')].map(e => e.closest('figure') || e))].map(e => e.getBoundingClientRect().height) : [];
  return { small: [...new Set(small)].slice(0, 5), tones: [...bad].slice(0, 5), caps: [...new Set(caps)].slice(0, 5), demos, demoH, demoHx, jtemp, svc, svcDemos, H: document.documentElement.scrollHeight, vh: innerHeight };
};
const ANIMS = () => {
  const out = [], undecl = []; let running = 0;
  for (const a of document.getAnimations()) { const t = a.effect?.getTiming?.(); if (!t || t.iterations === Infinity) continue;
    if (a.playState === 'running' || a.playState === 'pending') running++;
    const tg = a.effect.target, prop = a.transitionProperty || (a.animationName ? '@' + a.animationName : 'script');
    if (tg && /^(opacity|transform|translate|scale|rotate|clip-path|stroke-dashoffset|height|width|background-color|script)$/.test(prop) || prop.startsWith('@')) { const u = tg && window.__xp.depicts(tg, a.effect.pseudoElement); if (u) undecl.push(u); }
    if (tg?.closest?.('[data-motion-exception],[data-intro]')) continue;
    if (/^(opacity|transform|translate|scale|clip-path|script)$/.test(prop) || prop.startsWith('@')) out.push(`${t.duration}ms ${t.easing}|${prop} on ${tg?.tagName?.toLowerCase()}.${(tg?.className?.baseVal ?? tg?.className ?? '').toString().split(' ')[0]}`); }
  for (const t of window.__xp.styled) { if (!t.isConnected || t.closest('[role="banner"]')) continue; const u = window.__xp.depicts(t, null); if (u) undecl.push(u + ' (moved by script)'); }
  return { running, out, undecl };
};

const browser = await chromium.launch({ ignoreDefaultArgs: ['--hide-scrollbars'] });
for (const pg of pages) {
  const url = new URL(pg, base).href;
  for (const W of widths) {
    const tag = `${pg}@${W}`;
    const ctx = await browser.newContext(sizeFor(W)); await ctx.addInitScript(INIT);
    const page = await ctx.newPage(); const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(url, { waitUntil: 'load' });
    const hasIntro = await page.evaluate(() => !!document.querySelector('[data-intro]'));
    // g: the intro, if any, before anything else is judged
    if (hasIntro) {
      await page.waitForFunction(() => { const f = window.__xp.frames; return f.length && f.some(x => x.vis) && !f[f.length - 1].vis; }, null, { timeout: 9000 }).catch(() => {});
      await page.waitForTimeout(300);
      const g = await page.evaluate(() => { const f = window.__xp.frames, endI = f.findLastIndex(x => x.vis), end = f[endI], after = f[endI + 1];
        const logo = window.__xp.union([...document.querySelectorAll('[data-logo] svg path, [data-logo] svg')].filter(p => p.tagName === 'path'));
        return { seen: endI >= 0, endT: after ? after.t : null, mark: end?.mark, logo }; });
      if (only.has('g')) {
        check(g.seen && g.endT !== null && g.endT < 4000, `${tag} g: intro is over within 4 s of navigation (${g.endT ? (g.endT / 1000).toFixed(2) + ' s' : 'never ended'})`);
        const d = g.mark && g.logo ? Math.max(...['l', 't', 'r', 'b'].map(k => Math.abs(g.mark[k] - g.logo[k]))) : 99;
        check(d < 2, `${tag} g: intro logo lands on the bar logo (largest edge offset ${d.toFixed(2)} px)`);
      }
    }
    await page.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; scrollTo(0, 0); });
    await page.evaluate(TAG);
    const timings = new Set(), undecl = new Set(), barBad = [];
    const settle = async () => { await page.waitForTimeout(60); const t0 = Date.now(); for (;;) { const a = await page.evaluate(ANIMS); a.out.forEach(x => timings.add(x)); a.undecl.forEach(x => undecl.add(x)); if (!a.running || Date.now() - t0 > 5000) break; await page.waitForTimeout(90); } await page.waitForTimeout(60); };
    await settle();
    const H = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight), vh = sizeFor(W).viewport.height;
    const stops = []; for (let y = 0; y < H; y += Math.round(vh * .5)) stops.push(y); stops.push(H);
    // 10.12. owner: more natural empty space on very wide screens; decorative icons still do not count as content
    const emptyMax = W > 1700 ? .75 : .7;
    const shown = new Map(), half = [], unrev = [], empty = [], cover = [];
    for (const [k, y] of stops.entries()) {
      await page.evaluate(y => scrollTo(0, y), y); await settle();
      const st = await page.evaluate(STATE), v = await page.evaluate(VIEW);
      for (const s of st) { if (s.gone) continue;
        if (s.op > .95 && !s.cl && s.mk > .95 && !shown.has(s.i)) shown.set(s.i, s);
        if (s.inView >= .5) { if ((s.op > .05 && s.op < .95) || (s.mk > .05 && s.mk < .95)) half.push(`@${y} ${s.label} op ${s.op} mask ${s.mk}`);
          else if (s.op <= .05 || s.cl || s.mk <= .05) unrev.push(`@${y} ${s.label}${s.cl ? ' clip ' + s.cl : ''} op ${s.op}`); } }
      if (v.empty > emptyMax) empty.push(`@${y} ${(v.empty * 100).toFixed(0)} %`);
      cover.push(...v.cover.map(c => `@${y} ${c}`)); barBad.push(...v.barBad.map(c => `@${y} ${c}`));
      if (shots && (k === Math.round(stops.length / 3) || k === Math.round(stops.length * 2 / 3))) await page.screenshot({ path: `${shots}/${pg.replace(/\W+/g, '-')}-${W}-${y}.png` });
    }
    // a: scroll back up; anything revealed must stay revealed and in place
    const back = [];
    for (const y of [...stops].reverse()) {
      await page.evaluate(y => scrollTo(0, y), y); await page.waitForTimeout(350);
      for (const s of await page.evaluate(STATE)) { const was = shown.get(s.i); if (!was || s.gone) continue;
        if (s.op < .9 || s.cl || s.mk < .9) back.push(`@${y} ${s.label} hidden again (op ${s.op}${s.cl ? ', clip' : ''}${s.mk < .9 ? ', mask ' + s.mk : ''})`);
        else if (!s.fixed && !was.fixed && Math.abs(s.top - was.top) > 4) back.push(`@${y} ${s.label} moved ${s.top - was.top}px`); }
    }
    const once = await page.evaluate(ONCE);
    if (only.has('a')) check(back.length === 0, `${tag} a: nothing revealed goes back when scrolling up${back.length ? ' - ' + [...new Set(back)].slice(0, 4).join(' | ') : ''}`);
    if (only.has('b')) {
      check(half.length === 0 && unrev.length === 0, `${tag} b: finished view at every scroll stop (no half-revealed or unrevealed content in view)${half.length + unrev.length ? ' - ' + [...half, ...unrev].slice(0, 4).join(' | ') : ''}`);
      check(empty.length === 0, `${tag} b: viewport <= ${emptyMax * 100} % empty at every scroll stop (${stops.length} stops)${empty.length ? ' - ' + empty.slice(0, 4).join(' | ') : ''}`);
    }
    if (only.has('c')) check(once.small.length === 0, `${tag} c: text >= 16 px (Havainnekuva label exempt)${once.small.length ? ' - ' + once.small.join(' | ') : ''}`);
    if (only.has('d')) { const keys = new Set([...timings].map(x => x.split('|')[0])); check(keys.size <= 1, `${tag} d: one reveal duration and easing (${keys.size ? [...keys].join(' ; ') : 'no reveal motion'})${keys.size > 1 ? ' - ' + [...timings].slice(0, 4).join(' | ') : ''}`); }
    if (only.has('e')) check(once.tones.length === 0, `${tag} e: large backgrounds only in the two tones (base, ink)${once.tones.length ? ' - ' + once.tones.join(' | ') : ''}`);
    if (only.has('f')) check(cover.length === 0, `${tag} f: demo frames cover no text, button or other frame${cover.length ? ' - ' + [...new Set(cover)].slice(0, 3).join(' | ') : ''}`);
    if (only.has('h')) check(barBad.length === 0, `${tag} h: nothing shows through or sits on the top bar${barBad.length ? ' - ' + [...new Set(barBad)].slice(0, 3).join(' | ') : ''}`);
    if (only.has('i')) check(once.caps.length === 0, `${tag} i: no caption under 18 px below a picture or heading${once.caps.length ? ' - ' + once.caps.join(' | ') : ''}`);
    if (only.has('j') && once.jtemp.length && pg !== home) check(false, `${tag} j: j-temporary only on the home page hero (found ${once.jtemp.length} here)`);
    if (only.has('j') && pg === home) { const badJ = once.demos.filter(d => d.row > once.vh * .55);
      const jt = once.jtemp.length ? jTemp(once.jtemp, once.H) : null; if (jt?.error) check(false, `${tag} j: j-temporary refused - ${jt.error}`);
      const dh = jt?.ok ? once.demoHx : once.demoH, note = jt?.ok ? ` - PASS vapautuksella (j-temporary, vanhenee ${jt.expires}; vapautettu nauha ${(jt.h / once.H * 100).toFixed(1)} %, kaikki demot ${(once.demoH / once.H * 100).toFixed(1)} %)` : '';
      if (jt?.ok) exempt.add(`EXEMPT  j-temporary vanhenee ${jt.expires}: ${jt.why}`);
      check(dh <= once.H * .25 && badJ.length === 0, `${tag} j: demo pictures take <= 25 % of the home page (${(dh / once.H * 100).toFixed(1)} %${jt?.ok ? ' without the exempted strip' : ''}; was per section: ${once.demos.map(d => `${d.id} ${(d.h / once.H * 100).toFixed(0)} %`).join(', ') || '-'}) and one row <= 55 % of the screen (${once.demos.map(d => `${d.id} ${(d.row / once.vh * 100).toFixed(0)} % vh`).join('; ') || 'no demos'})${note}`); }
    if (only.has('j') && once.svc) { const sum = once.svcDemos.reduce((a, h) => a + h, 0), big = once.svcDemos.filter(h => h > once.vh * .3);
      check(sum <= once.H * .1 && big.length === 0, `${tag} j: services page - demos <= 10 % of the page (${(sum / once.H * 100).toFixed(1)} %) and each <= 30 % of the screen (${once.svcDemos.map(h => (h / once.vh * 100).toFixed(0) + ' %').join(', ') || 'no demos'})`); }
    if (only.has('k')) check(undecl.size === 0, `${tag} k: every animation says what it shows (data-depicts)${undecl.size ? ' - ' + [...undecl].slice(0, 4).join(' | ') : ''}`);
    check(errors.length === 0, `${tag} no page errors${errors.length ? ' - ' + errors.slice(0, 2).join(' | ') : ''}`);
    // g: same session again, then reduced motion (once per page, at the widest run's first width)
    if (hasIntro && only.has('g') && W === widths[0]) {
      await page.goto(url, { waitUntil: 'load' }); await page.waitForTimeout(400);
      check(await page.evaluate(() => window.__xp.frames.some(x => x.vis)), `${pg} g: intro plays again on a fresh load`);
      await page.goto(url, { waitUntil: 'load', referer: new URL('toinen-sivu.html', url).href }); await page.waitForTimeout(400);
      check(!(await page.evaluate(() => window.__xp.frames.some(x => x.vis))), `${pg} g: intro does not replay when coming back from another page of the site`);
      // no referrer at all (Referrer-Policy no-referrer): an internal link click still counts as internal, a bare load still plays
      await page.evaluate(h => { const a = document.createElement('a'); a.href = h; a.referrerPolicy = 'no-referrer'; a.id = 'xp-noref'; a.textContent = 'x'; a.style.cssText = 'position:fixed;left:0;top:0;z-index:99999'; document.body.append(a); }, url + (url.includes('?') ? '&' : '?') + 'noref=1');
      await Promise.all([page.waitForNavigation({ waitUntil: 'load' }), page.click('#xp-noref')]); await page.waitForTimeout(400);
      const nr = await page.evaluate(() => ({ ref: document.referrer, vis: window.__xp.frames.some(x => x.vis) }));
      check(nr.ref === '' && !nr.vis, `${pg} g: intro does not replay on an internal link click without a referrer (referrer "${nr.ref}")`);
      await page.goto(url + (url.includes('?') ? '&' : '?') + 'noref=2', { waitUntil: 'load' }); await page.waitForTimeout(400);
      check(await page.evaluate(() => window.__xp.frames.some(x => x.vis)), `${pg} g: intro plays on an arrival without a referrer after that (one-shot marker)`);
      const rctx = await browser.newContext({ ...sizeFor(W), reducedMotion: 'reduce' }); await rctx.addInitScript(INIT);
      const rp = await rctx.newPage(); await rp.goto(url, { waitUntil: 'load' }); await rp.waitForTimeout(400);
      check(!(await rp.evaluate(() => window.__xp.frames.some(x => x.vis))), `${pg} g: reduced motion skips the intro`);
      await rctx.close();
    }
    await ctx.close();
  }
}
// l: each e-mail address at most once across the pages given (text after scripts, styles and tags are removed)
if (only.has('l')) { const seen = new Map(), dir = pagePath.replace(/[^/]*$/, '');
  for (const pg of new Set([home, ...pages])) { const html = await readFile(join(ROOT, dir, pg), 'utf8').catch(() => '');
    const txt = html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' ');
    for (const m of txt.matchAll(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g)) seen.set(m[0], [...(seen.get(m[0]) || []), pg]); }
  const many = [...seen].filter(([, v]) => v.length > 1);
  check(many.length === 0, `site l: each e-mail address shown at most once across ${new Set([home, ...pages]).size} pages${many.length ? ' - ' + many.map(([k, v]) => `${k} ${v.length}x (${v.join(', ')})`).join(' | ') : ''}`); }
await browser.close(); server.close();
console.log(failures ? `\n${failures} FAILED` : '\nALL PASS');
for (const e of exempt) console.log(e);
process.exit(failures ? 1 : 0);
