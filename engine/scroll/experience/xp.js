// Vierityskokemus (moduuli H, 8.12.2026). Klassinen skripti, ei riippuvuuksia, ei brändin sanoja.
// Merkinnät sivulla:
//   [data-xp="rise|mask|lines"]  paljastuu kerran, kun se tulee näkyviin, ja jää valmiiksi (luokka xp-in, ei poisteta koskaan)
//   [data-xp-line] > .xp-fill + [data-xp-step]  pystyaikajana: vaiheet syttyvät kerran, viiva täyttyy eikä tyhjene
//   [data-count-from="300"]  luku laskee kerran (2 s) HTML:ssä olevaan lopulliseen arvoon
//   [data-intro] svg [data-intro-mark] + [data-logo] svg  logo piirtyy, täyttyy, lentää yläpalkin logoon ja vaihtuu siihen
//   body[data-bar-flip] + [data-tone=light]  html.xp-bar-light, kun vaalea osio on yläpalkin kohdalla
// <head>-skripti lisää html.xp-js (ei reduced motionilla) ja html.xp-intro (vain jos intro ei ole vielä näkynyt tässä istunnossa).
(() => {
  const H = document.documentElement, rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const els = [...document.querySelectorAll('[data-xp]')];
  const steps = [...document.querySelectorAll('[data-xp-step]')];
  const counts = [...document.querySelectorAll('[data-count-from]')];
  let started = false;
  const show = e => e.classList.add('xp-in');
  if (rm || !H.classList.contains('xp-js')) { els.forEach(show); steps.forEach(show); }
  // luku lähtöarvoon vain, jos se lasketaan
  const finals = counts.map(c => c.textContent);
  if (!rm && H.classList.contains('xp-js')) counts.forEach(c => { c.textContent = c.dataset.countFrom; });
  const fmt = (n, like) => like.includes(' ') || like.includes(' ') ? String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') : String(n);
  const count = (c, i) => { if (c.dataset.counted) return; c.dataset.counted = 1; const to = parseInt(finals[i].replace(/\D/g, ''), 10), from = +c.dataset.countFrom, t0 = performance.now();
    const f = t => { const k = Math.min(1, (t - t0) / 2000), v = Math.round(from + (to - from) * (1 - Math.pow(1 - k, 3))); c.textContent = k < 1 ? fmt(v, finals[i]) : finals[i]; if (k < 1) requestAnimationFrame(f); };
    requestAnimationFrame(f); };
  const lines = [...document.querySelectorAll('[data-xp-line]')].map(l => ({ l, fill: l.querySelector('.xp-fill'), max: 0 }));
  const tick = () => {
    if (!started) return; const vh = innerHeight;
    for (const e of els) if (!e.classList.contains('xp-in')) { const r = e.getBoundingClientRect(); if (r.top < vh && (r.bottom > 0 || r.top < 0)) show(e); }
    for (const L of lines) { const lr = L.l.getBoundingClientRect();
      for (const s of L.l.querySelectorAll('[data-xp-step]')) { const r = s.getBoundingClientRect(); if (r.top < vh * .8 || rm) { show(s); L.max = Math.max(L.max, r.top - lr.top + 22); } }
      if (L.fill) L.fill.style.setProperty('--xp-h', Math.min(L.max, lr.height - 16) + 'px'); }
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
  const D = +it.dataset.draw || 1400, F = +it.dataset.fly || 800, B = +it.dataset.burst || 700;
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
    fl.onfinish = () => requestAnimationFrame(() => { // yksi ruutu loppuasennossa, sitten vaihto oikeaan logoon
      H.classList.remove('xp-intro'); it.style.display = 'none';
      const ring = document.createElement('div'); ring.className = 'xp-ring'; ring.setAttribute('data-motion-exception', 'intro'); ring.style.cssText = `left:${b.cx}px;top:${b.cy}px;width:10px;height:10px;margin:-5px 0 0 -5px`; document.body.append(ring);
      ring.animate([{ transform: 'scale(1)', opacity: .9 }, { transform: 'scale(9)', opacity: 0 }], { duration: B, easing: 'cubic-bezier(.1,.7,.2,1)' }).onfinish = () => ring.remove();
      for (let i = 0; i < 18; i++) { const sp = document.createElement('div'); sp.className = 'xp-spark'; sp.setAttribute('data-motion-exception', 'intro'); sp.style.left = b.cx + 'px'; sp.style.top = b.cy + 'px'; document.body.append(sp);
        const an = i / 18 * Math.PI * 2 + Math.random() * .3, dist = 40 + Math.random() * 70, rot = an * 180 / Math.PI + 90;
        sp.animate([{ transform: `translate(-50%,-50%) rotate(${rot}deg) translateY(0)`, opacity: 1 }, { transform: `translate(-50%,-50%) rotate(${rot}deg) translateY(-${dist}px) scaleY(.2)`, opacity: 0 }], { duration: B - 50, easing: 'cubic-bezier(.1,.7,.2,1)' }).onfinish = () => sp.remove(); }
      begin();
    });
  }, D + 500);
})();
