// Vierityskokemus (moduuli H, 8.12.2026). Klassinen skripti, ei riippuvuuksia, ei brändin sanoja.
// Merkinnät sivulla:
//   [data-xp="rise|mask|lines"]  paljastuu kerran, kun se tulee näkyviin, ja jää valmiiksi (luokka xp-in, ei poisteta koskaan)
//   [data-count-from="300"]  luku laskee kerran (2 s) HTML:ssä olevaan lopulliseen arvoon
//   [data-intro] svg [data-intro-mark] + [data-logo] svg  logo piirtyy, täyttyy, lentää yläpalkin logoon ja vaihtuu siihen
//   Jokainen liike kuvaa jotain: data-depicts="kuva|sivu|muutos|teksti|logo: mitä" elementissä tai sen esivanhemmassa (experience.test k).
//   body[data-bar-flip] + [data-tone=light]  html.xp-bar-light, kun vaalea osio on yläpalkin kohdalla
// <head>-skripti lisää html.xp-js (ei reduced motionilla) ja html.xp-intro (vain jos intro ei ole vielä näkynyt tässä istunnossa).
(() => {
  const H = document.documentElement, rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const els = [...document.querySelectorAll('[data-xp]')];
  const counts = [...document.querySelectorAll('[data-count-from]')];
  let started = false;
  const show = e => e.classList.add('xp-in');
  if (rm || !H.classList.contains('xp-js')) { els.forEach(show); }
  // luku lähtöarvoon vain, jos se lasketaan
  const finals = counts.map(c => c.textContent);
  if (!rm && H.classList.contains('xp-js')) counts.forEach(c => { c.textContent = c.dataset.countFrom; });
  const fmt = (n, like) => like.includes(' ') || like.includes(' ') ? String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') : String(n);
  const count = (c, i) => { if (c.dataset.counted) return; c.dataset.counted = 1; const to = parseInt(finals[i].replace(/\D/g, ''), 10), from = +c.dataset.countFrom, t0 = performance.now();
    const f = t => { const k = Math.min(1, (t - t0) / 2000), v = Math.round(from + (to - from) * (1 - Math.pow(1 - k, 3))); c.textContent = k < 1 ? fmt(v, finals[i]) : finals[i]; if (k < 1) requestAnimationFrame(f); };
    requestAnimationFrame(f); };
  const tick = () => {
    if (!started) return; const vh = innerHeight;
    for (const e of els) if (!e.classList.contains('xp-in')) { const r = e.getBoundingClientRect(); if (r.top < vh && (r.bottom > 0 || r.top < 0)) show(e); }
    counts.forEach((c, i) => { const r = c.getBoundingClientRect(); if (r.top < vh && r.bottom > 0) { if (rm || !H.classList.contains('xp-js')) return; count(c, i); } });
  };
  let q = false; const onScroll = () => { if (!q) { q = true; requestAnimationFrame(() => { q = false; tick(); flip(); }); } };
  // yläpalkki tummaksi tekstiksi vaalean osion kohdalla
  const bar = document.querySelector('[role="banner"]'), lights = document.body.hasAttribute('data-bar-flip') ? [...document.querySelectorAll('[data-tone="light"]')] : [];
  const flip = () => { if (!bar || !lights.length) return; const y = bar.getBoundingClientRect().height / 2; H.classList.toggle('xp-bar-light', lights.some(s => { const r = s.getBoundingClientRect(); return r.top <= y && r.bottom >= y; })); };
  const begin = () => { started = true; H.classList.remove('xp-intro'); window.__intro = { phase: 'done' }; tick(); flip(); };
  addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll);
  flip();

  // intro
  const it = document.querySelector('[data-intro]'), k = it && it.querySelector('svg'), marks = it ? [...it.querySelectorAll('[data-intro-mark]')] : [];
  const logo = document.querySelector('[data-logo] svg');
  if (!it || !H.classList.contains('xp-intro') || rm || !k || !logo || !k.animate) { begin(); return; }
  try { sessionStorage.setItem('xp-intro', '1'); } catch (e) { /* yksityinen tila: intro voi toistua, ei haittaa */ }
  window.__intro = { phase: 'running' };
  const D = +it.dataset.draw || 1400, F = +it.dataset.fly || 800;
  const box = list => { const rs = list.map(e => e.getBoundingClientRect()); const l = Math.min(...rs.map(r => r.left)), t = Math.min(...rs.map(r => r.top)), r = Math.max(...rs.map(r => r.right)), b = Math.max(...rs.map(r => r.bottom)); return { l, t, w: r - l, h: b - t, cx: (l + r) / 2, cy: (t + b) / 2 }; };
  const ink = getComputedStyle(marks[0]).stroke;
  marks.forEach(m => { m.animate([{ strokeDashoffset: 1900 }, { strokeDashoffset: 0 }], { duration: D, delay: 100, easing: 'cubic-bezier(.2,.7,.1,1)', fill: 'forwards' });
    m.animate([{ fill: 'transparent', stroke: ink }, { fill: ink, stroke: 'transparent' }], { duration: 600, delay: D - 200 + 100, easing: 'ease', fill: 'forwards' }); });
  setTimeout(() => {
    const a = box(marks), b = box([...logo.querySelectorAll('path')]), kr = k.getBoundingClientRect(), s = b.w / a.w;
    k.style.transformOrigin = `${a.cx - kr.left}px ${a.cy - kr.top}px`;
    const tx = b.cx - a.cx, ty = b.cy - a.cy;
    it.animate([{ backgroundColor: getComputedStyle(it).backgroundColor }, { backgroundColor: 'transparent' }], { duration: F * .9, easing: 'ease-in-out', fill: 'forwards' });
    const fl = k.animate([{ transform: 'none' }, { transform: `translate(${tx * .9}px,${ty * .9}px) scale(${s * 1.35})`, offset: .8 }, { transform: `translate(${tx}px,${ty}px) scale(${s})` }], { duration: F, easing: 'cubic-bezier(.7,0,.2,1)', fill: 'forwards' });
    fl.onfinish = () => requestAnimationFrame(() => { // yksi ruutu loppuasennossa, sitten vaihto oikeaan logoon (8.12.: ei koristekipinöitä, ne eivät kuvaa mitään)
      H.classList.remove('xp-intro'); it.style.display = 'none';
      begin();
    });
  }, D + 500);
})();
