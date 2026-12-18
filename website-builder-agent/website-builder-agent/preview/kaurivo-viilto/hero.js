// Viilto-hero: viiva jakaa näytön, vieritys liu'uttaa puolikkaat erilleen, viiva lentää yläpalkin K-haaraksi.
// Edistyminen on yksisuuntainen (maksimi): paljastus ei kelaudu takaisin. Natiivi vieritys säilyy.
(() => {
  const d = document.documentElement;
  const rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const A = 39 * Math.PI / 180, dir = [Math.cos(A), -Math.sin(A)], n = [Math.sin(A), Math.cos(A)]; // dir ylös oikealle, n alas oikealle
  const $ = s => document.querySelector(s);
  const hero = $('.hero'), stage = $('.stage'), ha = $('.half.a'), hb = $('.half.b'), slab = $('.slab'), under = $('.under');
  const svg = $('.cut'), line = $('#cutline'), bar = $('#bar'), br = $('.logo .br'), wordmark = $('.wordmark');
  const clamp = v => Math.max(0, Math.min(1, v)), ease = t => 1 - Math.pow(1 - t, 3), inOut = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const isStatic = rm || !('IntersectionObserver' in window);
  if (isStatic) d.classList.add('static');

  // Valikko alle 768 px
  const burger = $('.burger'), sheet = $('#valikko');
  burger.addEventListener('click', () => { const o = sheet.hidden; sheet.hidden = !o; burger.setAttribute('aria-expanded', o); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !sheet.hidden) { sheet.hidden = true; burger.setAttribute('aria-expanded', false); burger.focus(); } });

  let W, H, C, ends, maxP = 0, landed = false, gl = null, opened = false;

  function clipPoly(side) { // näyttämön suorakaide viivan toisella puolella
    const pts = [[0, 0], [W, 0], [W, H], [0, H]], f = p => ((p[0] - C[0]) * n[0] + (p[1] - C[1]) * n[1]) * side, out = [];
    for (let i = 0; i < 4; i++) {
      const a = pts[i], b = pts[(i + 1) % 4], fa = f(a), fb = f(b);
      if (fa >= 0) out.push(a);
      if ((fa >= 0) !== (fb >= 0)) { const t = fa / (fa - fb); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
    }
    return 'polygon(' + out.map(p => `${p[0].toFixed(1)}px ${p[1].toFixed(1)}px`).join(',') + ')';
  }
  function lineEnds() { // viiva C:n kautta, rajattuna näyttämöön
    const ts = [];
    for (const [k, lim] of [[0, 0], [0, W], [1, 0], [1, H]]) { if (dir[k]) { const t = (lim - C[k]) / dir[k], x = C[0] + dir[0] * t, y = C[1] + dir[1] * t; if (x >= -.5 && x <= W + .5 && y >= -.5 && y <= H + .5) ts.push(t); } }
    const a = Math.min(...ts), b = Math.max(...ts);
    return [C[0] + dir[0] * a, C[1] + dir[1] * a, C[0] + dir[0] * b, C[1] + dir[1] * b];
  }
  function branch() { // yläpalkin K-haaran keskilinja näytön koordinaateissa (viewBox 28 22 428 300)
    const r = br.ownerSVGElement.getBoundingClientRect(), sx = r.width / 428, sy = r.height / 300, s = Math.min(sx, sy);
    const ox = r.left + (r.width - 428 * s) / 2, oy = r.top + (r.height - 300 * s) / 2, m = (x, y) => [ox + (x - 28) * s, oy + (y - 22) * s];
    return [...m(30, 314), ...m(389, 24.5)];
  }

  function measure() {
    W = stage.clientWidth; H = stage.clientHeight;
    const s = slab.getBoundingClientRect(), st = stage.getBoundingClientRect();
    C = [s.left - st.left + s.width / 2, s.top - st.top + s.height / 2];
    ends = lineEnds();
    if (!isStatic) { ha.style.clipPath = clipPoly(-1); hb.style.clipPath = clipPoly(1); }
    if (gl) gl.setSize(slab.clientWidth, slab.clientHeight);
    update();
  }

  function update() {
    if (isStatic) { setLine(ends, 2.5); return; } // svg on heron sisällä, koordinaatit näyttämöön nähden
    const top = hero.getBoundingClientRect().top, span = hero.offsetHeight - innerHeight;
    maxP = Math.max(maxP, clamp(-top / span));
    // Järjestys: puolikkaat erilleen → viilto lentää palkkiin → vasta sitten uusi teksti (viiva ei koskaan ylitä tekstiä).
    const s = inOut(clamp((maxP - .02) / .55)), f = clamp((maxP - .5) / .25);
    const D = Math.hypot(W, H);
    const off = (sg) => `translate3d(${(sg * (n[0] * .55 - dir[0] * .9) * D * s).toFixed(1)}px,${(sg * (n[1] * .55 - dir[1] * .9) * D * s).toFixed(1)}px,0)`;
    ha.style.transform = off(-1); hb.style.transform = off(1);
    if (gl) gl.setProgress(s);
    bar.classList.toggle('on-bone', s > .45);
    if (s > .7 && !opened) { opened = true; hero.classList.add('opened'); }
    if (landed) return;
    const st = stage.getBoundingClientRect(), from = ends.map((v, i) => v + (i % 2 ? st.top : st.left)), to = branch(), k = inOut(f);
    setLine(from.map((v, i) => v + (to[i] - v) * k), 2.5 - k * .5);
    if (f >= 1) { landed = true; svg.classList.add('gone'); bar.classList.add('landed', 'pop'); under.classList.add('in'); }
  }
  function setLine(c, w) { line.setAttribute('x1', c[0]); line.setAttribute('y1', c[1]); line.setAttribute('x2', c[2]); line.setAttribute('y2', c[3]); line.style.strokeWidth = w; }

  if (isStatic) {
    // Staattinen: viiva kulkee heron mukana; logo palkkiin vasta kun sanamerkki on poistunut näkyvistä.
    svg.style.position = 'absolute'; svg.style.width = '100%'; svg.style.height = '100%'; ha.appendChild(svg);
    const io = new IntersectionObserver(([e]) => { if (!e.isIntersecting) { bar.classList.add('landed'); io.disconnect(); } });
    io.observe(wordmark);
    const io2 = new IntersectionObserver(es => es.forEach(e => bar.classList.toggle('on-bone', e.isIntersecting && e.boundingClientRect.top < 64)), { rootMargin: '0px 0px -95% 0px' });
    io2.observe(under); measure(); addEventListener('resize', measure); return;
  }

  // Muut tekstiliikkeet: kerran, kun ne tulevat näkyviin.
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
  document.querySelectorAll('.rise,.rise-list').forEach(el => io.observe(el));

  let raf = 0;
  addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; update(); }); }, { passive: true });
  addEventListener('resize', measure);
  measure();

  // 3D ladataan vasta ensimmäisen piirron jälkeen; juliste on näkyvissä siihen asti.
  const canGL = (() => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; } })();
  const weak = (navigator.hardwareConcurrency || 4) <= 2 || (navigator.deviceMemory || 4) <= 2 || (navigator.connection && navigator.connection.saveData);
  if (!canGL || weak || new URLSearchParams(location.search).has('no3d')) return;
  const start = () => import('./hero3d.js').then(async m => {
    const c = document.createElement('canvas'); c.setAttribute('aria-hidden', 'true'); slab.appendChild(c);
    const mobile = innerWidth < 768;
    const big = slab.clientWidth * Math.min(devicePixelRatio, 2) > 900;
    gl = await m.create(c, { oldSrc: 'img/siru-vanha' + (big ? '' : '-m') + '.webp', newSrc: 'img/siru-uusi' + (big ? '' : '-m') + '.webp', mobile });
    gl.setSize(slab.clientWidth, slab.clientHeight); update(); gl.renderNow();
    requestAnimationFrame(() => { slab.classList.add('gl'); d.dataset.gl = 'ready'; });
    if (matchMedia('(pointer:fine)').matches) addEventListener('pointermove', e => gl.setTilt((e.clientX / innerWidth - .5) * .1, (e.clientY / innerHeight - .5) * .06), { passive: true });
  }).catch(() => { d.dataset.gl = 'failed'; });
  const idle = window.requestIdleCallback || (f => setTimeout(f, 200));
  if (document.readyState === 'complete') idle(start); else addEventListener('load', () => idle(start));
})();
