// Yhteinen: valikko, palkin sävy, otsikoiden nousu, hintalaskuri, demopyyntö.
(() => {
  const d = document.documentElement, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (rm || !('IntersectionObserver' in window)) d.classList.add('static');

  const go = () => d.classList.add('ladattu'); document.readyState === 'complete' ? go() : addEventListener('load', go); // heron jälkeinen kuva vasta ensilatauksen jälkeen

  // Valikko alle 900 px
  const burger = $('.burger'), sheet = $('#valikko');
  // Avattu valikko peittää ruudun: fokus valikkoon, Tab kiertää painikkeen ja linkkien välillä, Esc sulkee.
  const setMenu = o => { sheet.hidden = !o; burger.setAttribute('aria-expanded', o); d.classList.toggle('menu-open', o); $$('main, footer, .skip').forEach(e => { e.inert = o; }); /* ruudunlukija ei pääse valikon taakse */ if (o) sheet.querySelector('a').focus(); };
  burger.addEventListener('click', () => setMenu(sheet.hidden));
  addEventListener('keydown', e => {
    if (sheet.hidden) return;
    if (e.key === 'Escape') { setMenu(false); burger.focus(); return; }
    if (e.key !== 'Tab') return;
    const f = [burger, ...sheet.querySelectorAll('a')], i = f.indexOf(document.activeElement);
    const n = i < 0 ? 0 : (i + (e.shiftKey ? -1 : 1) + f.length) % f.length;
    e.preventDefault(); f[n].focus();
  });
  matchMedia('(min-width:900px)').addEventListener('change', e => { if (e.matches && !sheet.hidden) setMenu(false); });

  // Palkki on aina sen osion sävyinen, jonka päällä se on.
  const bar = $('#bar'), hero = $('.hero'), yot = $$('main .night, .end + .foot');
  const savy = () => { const y = bar.offsetHeight / 2; bar.classList.toggle('on-bone', !yot.some(e => { const r = e.getBoundingClientRect(); return r.top <= y && r.bottom > y; })); if (hero) bar.classList.toggle('lavalla', hero.getBoundingClientRect().bottom > innerHeight - 1); };
  savy(); addEventListener('scroll', savy, { passive: true }); addEventListener('resize', savy);

  // Otsikko nousee kerran; jo näkyvä on valmis heti.
  if (!d.classList.contains('static')) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    $$('.rise').forEach(el => el.getBoundingClientRect().top < innerHeight ? el.classList.add('in') : io.observe(el));
  }

  // Hinnat liikkuvat: laskuri kerran, kun luku tulee näkyviin. Lopullinen arvo on HTML:ssä (toimii ilman JS:ää).
  const fmt = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0');
  const nums = $$('[data-count]');
  if (!d.classList.contains('static') && nums.length) {
    const cio = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return; cio.unobserve(e.target);
      const el = e.target, to = +el.dataset.count, t0 = performance.now(), dur = 1100;
      el.style.minWidth = el.offsetWidth + 'px';
      const tick = t => { const k = Math.min(1, (t - t0) / dur), v = Math.round(to * (1 - Math.pow(1 - k, 3))); el.textContent = fmt(v); if (k < 1) requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    }), { threshold: .6 });
    nums.forEach(n => cio.observe(n));
  }

  // Demopyyntö: avaa oman sähköpostiohjelman valmiilla viestillä. Sivu ei lähetä mitään.
  const form = $('form.ask');
  if (form) form.addEventListener('submit', e => {
    e.preventDefault();
    if (!form.reportValidity()) return;
    const v = new FormData(form), g = k => (v.get(k) || '').toString().trim();
    const body = `Nimi: ${g('nimi')}\nSähköposti: ${g('sposti')}\nYritys: ${g('yritys')}\nNykyinen verkkosivu: ${g('sivu') || '-'}\nKolme tärkeintä palvelua:\n${g('palvelut')}`;
    location.href = 'mailto:hello@kaurivo.com?subject=' + encodeURIComponent('Demopyyntö: ' + g('yritys')) + '&body=' + encodeURIComponent(body);
  });
})();
