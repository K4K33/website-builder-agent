// Yhteinen: valikko, kerran tapahtuvat tekstiliikkeet, vaiheviiva, laskurit, demopyyntö.
(() => {
  const d = document.documentElement, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (rm || !('IntersectionObserver' in window)) d.classList.add('static');
  const T = Math.tan(39 * Math.PI / 180); // K-haaran kulma

  // Valikko alle 768 px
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
  matchMedia('(min-width:768px)').addEventListener('change', e => { if (e.matches && !sheet.hidden) setMenu(false); });

  // Palkki luunvalkoiseksi, kun tumma ensimmäinen näkymä on vieritetty sen alta (alasivut; etusivulla hero.js hoitaa).
  const ph = $('.phero.night'), bar = $('#bar');
  if (ph) addEventListener('scroll', () => bar.classList.toggle('on-bone', ph.getBoundingClientRect().bottom < bar.offsetHeight), { passive: true });

  // Tekstiliikkeet kerran
  // Kuvallinen paljastus vasta, kun kuva on purettu: ei tyhjää harmaata laatikkoa hitaalla yhteydellä (arvio 2p M4).
  const reveal = (el, ...c) => { const im = el.matches('.shot,.join') ? [...el.querySelectorAll('img')] : []; if (!im.length) return el.classList.add(...c); Promise.all(im.map(i => { i.loading = 'eager'; return i.decode().catch(() => {}); })).then(() => el.classList.add(...c)); };
  const io = 'IntersectionObserver' in window && new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { reveal(e.target, 'in'); io.unobserve(e.target); if (e.target.matches('[data-stepline],.end')) e.target.classList.add('drawn'); } }), { rootMargin: '0px 0px -12% 0px' });
  // Ensimmäisessä näkymässä jo näkyvä teksti on valmis heti (lyhyiden herojen alta näkyy seuraava osio); muu paljastuu kerran.
  if (io) $$('.rise,.rise-list,.shot,.join,.end,[data-stepline]').forEach(el => { if (el.getBoundingClientRect().top < innerHeight) { reveal(el, 'in', 'now'); if (el.matches('[data-stepline],.end')) el.classList.add('drawn'); } else io.observe(el); });

  // Pieni vaiheviiva (etusivu): oma laatikko, viiva vasemmasta alakulmasta.
  function layoutMini() {
    $$('.stepline.mini').forEach(sl => {
      // Vaakaväli niin leveä kuin laatikko sallii (kapealla vähintään 50 px): portaat luetaan vasemmalta oikealle.
      const W = sl.clientWidth, lis = [...sl.querySelectorAll('li')], n = lis.length, cs = Math.cos(39 * Math.PI / 180);
      const maxW = Math.max(...lis.map(li => li.offsetWidth)), dx = Math.min(140, Math.max(64 * cs, (W - maxW - 40) / (n - 1)));
      const step = dx / cs, H = (30 / cs + (n - 1) * step) * Math.sin(39 * Math.PI / 180) + 100;
      sl.style.height = H + 'px';
      const ln = sl.querySelector('line'), x2 = Math.min(W, H / T), y2 = H - x2 * T;
      ln.setAttribute('x1', 0); ln.setAttribute('y1', H); ln.setAttribute('x2', x2); ln.setAttribute('y2', Math.max(0, y2));
      sl.querySelector('svg').setAttribute('viewBox', `0 0 ${W} ${H}`);
      const len = Math.hypot(x2, H - y2), ux = x2 / len, uy = -(H - y2) / len;
      lis.forEach((li, i) => { const s = 30 + i * step; li.style.left = (ux * s + 22 * -uy) + 'px'; li.style.top = (H + uy * s + 22 * ux) + 'px'; });
      sl.classList.add('placed');
    });
  }
  // Lopetus: viiva vasemmasta alakulmasta painikkeen vasempaan alakulmaan tasan 39°:ssa (alareunan tila säädetään).
  function layoutEnd() {
    $$('.end').forEach(sec => {
      const btn = sec.querySelector('.btn'), svg = sec.querySelector('.endcut'); if (!btn || !svg) return;
      sec.style.paddingBottom = '';
      let s = sec.getBoundingClientRect(), b = btn.getBoundingClientRect();
      const x = b.left - s.left, need = x * T - (s.bottom - b.bottom);
      sec.style.paddingBottom = (parseFloat(getComputedStyle(sec).paddingBottom) + need) + 'px';
      s = sec.getBoundingClientRect(); b = btn.getBoundingClientRect();
      const ln = svg.querySelector('line');
      svg.setAttribute('viewBox', `0 0 ${s.width} ${s.height}`);
      ln.setAttribute('x1', 0); ln.setAttribute('y1', s.height); ln.setAttribute('x2', x); ln.setAttribute('y2', b.bottom - s.top);
    });
  }
  // Työprosessin aikajana: viiva pikseleinä vasemmasta alakulmasta oikeaan yläkulmaan (venytetty viewBox rikkoisi viivan paksuuden).
  function layoutTl() {
    $$('.tl').forEach(tl => { const svg = tl.querySelector('svg'), W = svg.clientWidth, H = svg.clientHeight, ln = svg.querySelector('line');
      svg.setAttribute('viewBox', `0 0 ${W} ${H}`); ln.setAttribute('x1', 0); ln.setAttribute('y1', H); ln.setAttribute('x2', W); ln.setAttribute('y2', 0); });
  }
  const all = () => { layoutTl(); layoutMini(); layoutEnd(); };
  all(); addEventListener('resize', all);
  if (document.fonts) document.fonts.ready.then(all);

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
