// Kaurivo, kierros 14. Ei kirjastoja, ei evästeitä, ei ulkoisia pyyntöjä.
(() => {
  const d = document, root = d.documentElement;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Paljastus kerran: .in lisätään, kun elementti tulee näkyviin, eikä sitä koskaan poisteta.
  const items = [...d.querySelectorAll('[data-r]')];
  if (still || !('IntersectionObserver' in window)) items.forEach(e => e.classList.add('in'));
  else {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }), { rootMargin: '0px 0px -12% 0px' });
    items.forEach(e => { if (!e.closest('[data-hold]')) io.observe(e); });
  }

  // 2. Puhelinvalikko: aria-expanded, Esc sulkee, fokus valikkoon ja takaisin painikkeeseen.
  const btn = d.querySelector('.menu'), sheet = d.getElementById('valikko');
  if (btn && sheet) {
    const links = () => [...sheet.querySelectorAll('a')];
    const set = open => {
      btn.setAttribute('aria-expanded', String(open)); sheet.hidden = !open;
      d.body.style.overflow = open ? 'hidden' : '';
      if (open) links()[0].focus(); else btn.focus();
    };
    btn.addEventListener('click', () => set(btn.getAttribute('aria-expanded') !== 'true'));
    d.addEventListener('keydown', e => {
      if (sheet.hidden) return;
      if (e.key === 'Escape') set(false);
      if (e.key === 'Tab') { // fokus pysyy valikossa ja painikkeessa
        const f = [btn, ...links()], i = f.indexOf(d.activeElement);
        if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
      }
    });
    matchMedia('(min-width: 768px)').addEventListener('change', m => { if (m.matches && !sheet.hidden) set(false); });
  }

  // 3. K-avaus (vain etusivu): iso K siirtyy ensimmäisellä vierityksellä yläpalkin logoksi.
  //    Edistyminen vain kasvaa, joten ylös vieritettäessä K ei palaa isoksi.
  const fly = d.querySelector('.kfly svg'), dock = d.querySelector('.bar .logo svg'), hold = d.querySelector('[data-hold]');
  const release = () => hold && hold.querySelectorAll('[data-r]').forEach(e => e.classList.add('in'));
  if (!fly || !dock) return;
  if (still) { release(); return; }
  root.classList.add('k-on');
  let p = 0, from = null, ticking = false;
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const measure = () => { fly.style.transform = ''; from = fly.getBoundingClientRect(); };
  const draw = () => {
    ticking = false;
    p = Math.max(p, Math.min(1, scrollY / (innerHeight * .5)));
    if (p > .35) release();
    if (p >= 1) { root.classList.add('k-docked'); removeEventListener('scroll', onScroll); return; }
    const to = dock.getBoundingClientRect(), e = ease(p), s = 1 + (to.width / from.width - 1) * e;
    fly.style.transform = `translate(${(to.left - from.left) * e}px,${(to.top - from.top) * e}px) scale(${s})`;
  };
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(draw); } };
  measure(); draw();
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', () => { if (p < 1) { measure(); draw(); } });
})();

(() => {
  // Demopyyntö: avaa oman sähköpostiohjelman valmiilla viestillä. Mitään ei lähetetä sivulta.
  const form = document.querySelector('form.ask');
  if (!form) return;
  form.addEventListener('submit', e => {
    e.preventDefault();
    if (!form.reportValidity()) return;
    const v = new FormData(form), g = k => (v.get(k) || '').toString().trim();
    const body = `Nimi: ${g('nimi')}\nSähköposti: ${g('sposti')}\nYritys: ${g('yritys')}\nNykyinen verkkosivu: ${g('sivu') || '-'}\nKolme tärkeintä palvelua:\n${g('palvelut')}`;
    location.href = 'mailto:hello@kaurivo.com?subject=' + encodeURIComponent('Demopyyntö: ' + g('yritys')) + '&body=' + encodeURIComponent(body);
  });
})();
