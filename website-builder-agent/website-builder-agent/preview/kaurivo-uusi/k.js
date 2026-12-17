// Kaurivo: valikko, kertapaljastus ja heron laitteiden vierityssidonnainen liike. Natiivi vieritys, ei kiinnitystä.
(() => {
  const $ = (s, r = document) => [...r.querySelectorAll(s)];
  const rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const btn = $('.menu-btn')[0], nav = $('.bar nav')[0], H = document.documentElement;
  if (btn && nav) {
    // koko ruudun valikko: Esc sulkee, fokus pysyy valikossa ja palaa painikkeeseen
    const set = (o, back) => { nav.classList.toggle('open', o); H.classList.toggle('menu-open', o); btn.setAttribute('aria-expanded', o); document.body.style.overflow = o ? 'hidden' : ''; if (o) nav.querySelector('a').focus(); else if (back) btn.focus(); };
    btn.addEventListener('click', () => set(!nav.classList.contains('open'), true));
    nav.addEventListener('click', e => { if (e.target.closest('a')) set(false); });
    addEventListener('keydown', e => {
      if (!nav.classList.contains('open')) return;
      if (e.key === 'Escape') return set(false, true);
      if (e.key !== 'Tab') return;
      const f = [btn, ...$('a', nav)], i = f.indexOf(document.activeElement);
      const n = e.shiftKey ? (i <= 0 ? f.length - 1 : i - 1) : (i === -1 || i === f.length - 1 ? 0 : i + 1);
      e.preventDefault(); f[n].focus();
    });
  }
  // yläpalkin "Pyydä oma demo" näkyy vain, kun sivun oma kehotuspainike ei ole ruudulla (yksi kehotus näkymässä)
  const barCta = $('.bar-cta')[0], mains = $('main a.btn, main [data-cta]');
  if (barCta) {
    if (!mains.length || !('IntersectionObserver' in window)) H.classList.add('cta-out');
    else { const seen = new Set(); const ob = new IntersectionObserver(es => { es.forEach(e => e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)); H.classList.toggle('cta-out', !seen.size); }); mains.forEach(m => ob.observe(m)); }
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
// 8.12. vierityssidonnainen eteneminen, natiivi vieritys: [data-scrub] saa --p 0..1 ("pin" = kiinnitetty kohtaus, "line" = heron viiva)
(() => {
  const sc = [...document.querySelectorAll('[data-scrub]')]; if (!sc.length) return;
  const rm = matchMedia('(prefers-reduced-motion: reduce)').matches, cl = x => Math.min(1, Math.max(0, x));
  let t = false;
  const f = () => { t = false; const vh = innerHeight;
    sc.forEach(el => { const r = el.getBoundingClientRect(), m = el.dataset.scrub;
      const p = rm ? 1 : cl(m === 'pin' ? -r.top / Math.max(1, r.height - vh) : m === 'line' ? (vh - r.top) / (vh * .5) : m === 'pass' ? (vh * .9 - r.top) / (vh * .75) : (vh * .75 - r.top) / Math.max(1, r.height));
      el.style.setProperty('--p', p.toFixed(3));
      el.querySelectorAll('[data-stage]').forEach(s => s.style.setProperty('--q', cl(p * 3.4 + 1 - +s.dataset.stage).toFixed(3)));
      const st = el.querySelectorAll('[data-step]'); st.forEach((li, i) => li.classList.toggle('on', rm || p >= i / st.length - .001)); }); };
  addEventListener('scroll', () => { if (!t) { t = true; requestAnimationFrame(f); } }, { passive: true }); addEventListener('resize', f); f();
})();
(() => {
  // yhteyslomake: avaa sähköpostiohjelman valmiiksi täytettynä, ei ulkoista palvelua
  const form = document.querySelector('form.ask');
  if (form) form.addEventListener('submit', e => { e.preventDefault(); const d = new FormData(form), g = k => (d.get(k) || '').toString().trim();
    const body = `Nimi: ${g('nimi')}\nSähköposti: ${g('sposti')}\nYritys: ${g('yritys')}\nNykyinen verkkosivu: ${g('sivu') || '-'}\nKolme tärkeintä palvelua:\n${g('palvelut')}`;
    location.href = 'mailto:hello@kaurivo.com?subject=' + encodeURIComponent('Demopyyntö: ' + g('yritys')) + '&body=' + encodeURIComponent(body); });
})();
