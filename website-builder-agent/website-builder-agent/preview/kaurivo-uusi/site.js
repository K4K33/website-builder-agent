// Kaurivo: valikko, tekstin paljastus, vierityssidonnainen liike. Natiivi vieritys, ei kiinnitystä paitsi yksi kohtaus.
(() => {
  const $ = (s, r = document) => [...r.querySelectorAll(s)];
  const rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  // valikko
  const btn = $('.menu-btn')[0], nav = $('.bar nav')[0];
  if (btn && nav) {
    const set = o => { nav.classList.toggle('open', o); btn.setAttribute('aria-expanded', o); btn.textContent = o ? 'Sulje' : 'Valikko'; document.body.style.overflow = o ? 'hidden' : ''; };
    btn.addEventListener('click', () => set(!nav.classList.contains('open')));
    nav.addEventListener('click', e => { if (e.target.closest('a')) set(false); });
    addEventListener('keydown', e => { if (e.key === 'Escape') set(false); });
  }
  // sanat: jaetaan .stmt-lause sanoiksi (tähtimerkit säilyvät)
  $('.stmt[data-words]').forEach(el => {
    const walk = n => [...n.childNodes].forEach(c => {
      if (c.nodeType === 3) { const f = document.createDocumentFragment(); c.textContent.split(/(\s+)/).forEach(t => { if (!t) return; if (/^\s+$/.test(t)) f.append(t); else { const s = document.createElement('span'); s.className = 'wd'; s.textContent = t; f.append(s); } }); c.replaceWith(f); }
      else if (c.nodeType === 1 && !c.classList.contains('st')) walk(c); else if (c.classList && c.classList.contains('st')) { c.classList.add('wd'); }
    });
    walk(el);
  });
  // paljastus kun näkyviin (kerran)
  const io = 'IntersectionObserver' in window && !rm ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px', threshold: .08 }) : null;
  const reveal = el => io ? io.observe(el) : el.classList.add('on');
  $('[data-rv], .rows, .steps>li, .ln').forEach(el => { if (!el.closest('#tunnus')) reveal(el); });
  window.kvRevealHero = () => $('.hero-txt, [data-hero]').forEach(el => el.classList.add('on'));
  if (!document.querySelector('#tunnus')) { requestAnimationFrame(() => requestAnimationFrame(window.kvRevealHero)); }
  // vierityssidonnainen
  const stm = $('.stmt[data-words]'), ex = $('.ex-grid'), steps = $('.steps'), pin = $('.pin');
  let tick = false;
  const frame = () => {
    tick = false; const vh = innerHeight;
    stm.forEach(el => { const r = el.getBoundingClientRect(), p = rm ? 1 : clamp((vh * .86 - r.top) / (vh * .4 + r.height)), w = el.querySelectorAll('.wd'), n = w.length;
      w.forEach((x, i) => x.classList.toggle('lit', i < p * (n + 1))); });
    ex.forEach(el => { const r = el.getBoundingClientRect(); el.style.setProperty('--p', rm ? 1 : clamp((vh * .98 - r.top) / (vh * .62)).toFixed(3)); });
    steps.forEach(el => { const r = el.getBoundingClientRect(); el.style.setProperty('--p', rm ? 1 : clamp((vh * .62 - r.top) / r.height).toFixed(3)); });
    pin.forEach(el => { const r = el.getBoundingClientRect(), p = rm ? 1 : clamp(-(r.top - 0) / Math.max(1, r.height - vh)), N = 4;
      el.style.setProperty('--p', p.toFixed(3));
      $('[data-stage]', el).forEach(s => s.style.setProperty('--q', clamp(p * N * 1.0 - (+s.dataset.stage)).toFixed(3)));
      const idx = rm ? N - 1 : Math.min(N - 1, Math.floor(p * N + .0001)); $('.pin-list li', el).forEach((li, i) => li.classList.toggle('on', i <= idx)); });
  };
  const req = () => { if (!tick) { tick = true; requestAnimationFrame(frame); } };
  addEventListener('scroll', req, { passive: true }); addEventListener('resize', req); frame();
  // yhteyslomake: mailto, ei ulkoista palvelua
  const form = $('form.form')[0];
  if (form) form.addEventListener('submit', e => {
    e.preventDefault(); const f = new FormData(form), g = k => (f.get(k) || '').toString().trim();
    const body = `Nimi: ${g('nimi')}\nSähköposti: ${g('sposti')}\nYritys: ${g('yritys')}\nNykyinen verkkosivu: ${g('sivu') || '-'}\nKolme tärkeintä palvelua:\n${g('palvelut')}`;
    location.href = 'mailto:hello@kaurivo.com?subject=' + encodeURIComponent('Demopyyntö: ' + g('yritys')) + '&body=' + encodeURIComponent(body);
  });
})();
