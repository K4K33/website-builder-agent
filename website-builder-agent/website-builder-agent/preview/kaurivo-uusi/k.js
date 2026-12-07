// Kaurivo: valikko, kertapaljastus ja heron laitteiden vierityssidonnainen liike. Natiivi vieritys, ei kiinnitystä.
(() => {
  const $ = (s, r = document) => [...r.querySelectorAll(s)];
  const rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const btn = $('.menu-btn')[0], nav = $('.bar nav')[0];
  if (btn && nav) {
    const set = o => { nav.classList.toggle('open', o); btn.setAttribute('aria-expanded', o); btn.textContent = o ? 'Sulje' : 'Valikko'; document.body.style.overflow = o ? 'hidden' : ''; };
    btn.addEventListener('click', () => set(!nav.classList.contains('open')));
    nav.addEventListener('click', e => { if (e.target.closest('a')) set(false); });
    addEventListener('keydown', e => { if (e.key === 'Escape') set(false); });
  }
  const io = 'IntersectionObserver' in window && !rm ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -10% 0px' }) : null;
  $('[data-rv], .h12').forEach(el => io ? io.observe(el) : el.classList.add('on'));
  // H8: selain ja puhelin liikkuvat eri nopeuksilla heron poistuessa (ero <= 60 px)
  const stage = $('.stage')[0];
  // 8.12. vain kun kehykset ovat otsikon vieressä (>= 1400): pinottuna nousu veisi kehyksen tekstin tai toisen kehyksen päälle
  if (stage && !rm && matchMedia('(min-width:1400px)').matches) {
    const br = stage.querySelector('.br'), ph = stage.querySelector('.ph'); let t = false;
    const f = () => { t = false; const p = Math.min(1, Math.max(0, scrollY / innerHeight)); br.style.transform = `translateY(${(-p * 18).toFixed(1)}px)`; ph.style.transform = `translateY(${(-p * 72).toFixed(1)}px)`; };
    addEventListener('scroll', () => { if (!t) { t = true; requestAnimationFrame(f); } }, { passive: true });
  }
})();
