// Mekaaninen päällekkäisyystarkistus: viilto (K-haara) ja yläpalkin K eivät saa koskaan peittää tekstiä.
// Elokuva: heron teksti ei saa osua kuvan laitealueeseen (kuvan x 6–94 %, y 11–86 %, kaikkien avainkuvien yhdiste) missään vierityskohdassa. node paallekkaisyys.js [index,palvelut,... | url]
const { chromium } = require('playwright');
const SIZES = [[390, 844], [768, 1024], [1100, 800], [1440, 900], [1920, 1080]];
const BASE = 'http://localhost:8771/kaurivo-viilto-elokuva/';
const urls = (process.argv[2] || 'index,palvelut,prosessi,hinnat,yhteys,tietosuoja').split(',').map(u => u.startsWith('http') ? u : BASE + u + '.html');
const probe = () => {
  const vis = el => { for (let e = el; e && e !== document.body; e = e.parentElement) { const cs = getComputedStyle(e); if (cs.visibility === 'hidden' || cs.display === 'none' || +cs.opacity < .05) return false; } return true; };
  const under = document.querySelector('.under');
  const texts = [];
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n; (n = w.nextNode());) {
    const el = n.parentElement; if (!n.textContent.trim() || !vis(el) || el.closest('.cut,.skip,script,style,[hidden]')) continue;
    if (el.closest('.under') && document.documentElement.matches('.js:not(.static)') && !under.classList.contains('in')) continue; // pyyhkäisy piilottaa
    const r = document.createRange(); r.selectNodeContents(n);
    const barB = document.querySelector('.bar').getBoundingClientRect().bottom, inBar = !!el.closest('.bar');
    // umpinainen palkki peittää sen alle vierivän tekstin: se ei ole näkyvissä
    for (const b of r.getClientRects()) if (b.width > 1 && b.bottom > (inBar ? 0 : barB) && b.top < innerHeight) { const y = inBar ? b.top : Math.max(b.top, barB); texts.push({ t: n.textContent.trim().slice(0, 30), x: b.left, y, w: b.width, h: b.bottom - y, bar: inBar, step: !!el.closest('.stepline li') }); }
  }
  // Kaikki näkyvät viivat (etusivun lentävä viilto, alasivujen hero-viillot, liitokset, vaiheviivat).
  // getScreenCTM muuntaa viewBox-koordinaatit näkymään myös preserveAspectRatio="none"-tapauksessa.
  const segs = [];
  for (const ln of document.querySelectorAll('svg.cut line')) {
    const svg = ln.ownerSVGElement; if (!vis(svg) || getComputedStyle(svg).display === 'none') continue;
    const m = ln.getScreenCTM(); if (!m) continue;
    const P = (x, y) => { const q = new DOMPoint(+ln.getAttribute(x), +ln.getAttribute(y)).matrixTransform(m); return [q.x, q.y]; };
    // palkin alle vierivä viiva ei voi osua palkin tekstiin; vain kiinteä lentoviiva voi
    segs.push({ k: svg.classList.contains('fly') ? 'viilto' : 'viiva ' + (svg.closest('[id]')?.id || ''), a: P('x1', 'y1'), b: P('x2', 'y2'), under: getComputedStyle(svg).position !== 'fixed' });
  }
  const logo = document.querySelector('.logo svg'); const boxes = [];
  if (vis(logo)) { const r = logo.getBoundingClientRect(); boxes.push({ k: 'palkin K', x: r.left, y: r.top, w: r.width, h: r.height }); }
  const fb = document.querySelector('.film-box'), sr = fb && fb.getBoundingClientRect();
  return { texts, segs, boxes, slab: sr && sr.width && { x: sr.left + sr.width * .06, y: sr.top + sr.height * .11, w: sr.width * .88, h: sr.height * .75 } };
};
const hitSeg = (s, r, pad = 2) => { // segmentti vs laatikko (Liang–Barsky)
  let t0 = 0, t1 = 1; const dx = s.b[0] - s.a[0], dy = s.b[1] - s.a[1];
  for (const [p, q] of [[-dx, s.a[0] - (r.x - pad)], [dx, r.x + r.w + pad - s.a[0]], [-dy, s.a[1] - (r.y - pad)], [dy, r.y + r.h + pad - s.a[1]]]) {
    if (p === 0) { if (q < 0) return false; } else { const t = q / p; if (p < 0) t0 = Math.max(t0, t); else t1 = Math.min(t1, t); if (t0 > t1) return false; }
  } return true;
};
const hitBox = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
(async () => {
  const br = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  let fails = 0, checks = 0;
  for (const url of urls) for (const rm of [false, true]) for (const [w, h] of SIZES) {
    const p = await br.newPage({ viewport: { width: w, height: h }, reducedMotion: rm ? 'reduce' : 'no-preference' });
    await p.addInitScript(() => { Object.defineProperty(Navigator.prototype, 'hardwareConcurrency', { get: () => 8 }); Object.defineProperty(Navigator.prototype, 'deviceMemory', { get: () => 8 }); });
    await p.goto(url); await p.waitForTimeout(600);
    if (!rm && /index/.test(url)) await p.waitForFunction(() => document.documentElement.dataset.film, null, { timeout: 20000 });
    const total = await p.evaluate(() => document.documentElement.scrollHeight - innerHeight);
    const steps = Math.ceil(total / (h * 0.04)); // askel 4 % näkymän korkeudesta
    let worst = []; let slabHit = null;
    for (let i = 0; i <= steps; i++) {
      await p.evaluate(y => scrollTo(0, y), Math.round(total * i / steps));
      await p.waitForTimeout(40); await p.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
      const d = await p.evaluate(probe); checks++;
      for (const t of d.texts) {
        for (const s of d.segs) if (!(s.under && t.bar) && hitSeg(s, t)) worst.push(`${s.k} × "${t.t}" @${i}`);
        for (const b of d.boxes) if (hitBox(b, t)) worst.push(`${b.k} × "${t.t}" @${i}`);
      }
      // viivan varrelle sijoitetut vaihenimet eivät saa osua muuhun tekstiin
      for (const a of d.texts) if (a.step) for (const t of d.texts) if (t !== a && !t.step && !t.bar && hitBox(a, t)) worst.push(`vaihe "${a.t}" × "${t.t}" @${i}`);
      if (d.slab) for (const t of d.texts) if (!t.bar && !/Havainnekuva/.test(t.t) && hitBox(d.slab, t)) slabHit = `kuva × "${t.t}" @${i}`;
    }
    const ok = !worst.length && !slabHit; if (!ok) fails++;
    console.log(`${ok ? 'PASS' : 'FAIL'} ${url.split('/').pop()} ${w}x${h}${rm ? ' reduced' : ''} askelia ${steps + 1}` + (worst.length ? ' :: ' + [...new Set(worst.map(x => x.replace(/ @\d+$/, '')))].slice(0, 6).join(' | ') : '') + (slabHit ? ' :: ' + slabHit : ''));
    await p.close();
  }
  console.log(fails ? `YHTEENSÄ FAIL (${fails})` : 'YHTEENSÄ PASS: nolla päällekkäisyyttä', `mittauksia ${checks}`);
  await br.close(); process.exit(fails ? 1 : 0);
})();
