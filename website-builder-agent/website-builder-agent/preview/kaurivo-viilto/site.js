// Yhteinen: valikko, kerran tapahtuvat tekstiliikkeet, alasivujen viiltoherot, vaiheviiva, laskurit, demopyyntö.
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

  // Palkki luunvalkoiseksi, kun yöpuoli on vieritetty sen alta (alasivut; etusivulla hero.js hoitaa).
  const ch = $('.cuthero'), bar = $('#bar');
  if (ch) addEventListener('scroll', () => bar.classList.toggle('on-bone', ch.getBoundingClientRect().bottom < innerHeight * .35 || scrollY > ch.offsetHeight * .55), { passive: true });

  // Tekstiliikkeet kerran
  const io = 'IntersectionObserver' in window && new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); if (e.target.matches('[data-stepline],.end')) e.target.classList.add('drawn'); } }), { rootMargin: '0px 0px -12% 0px' });
  if (io) $$('.rise,.rise-list,.shot,.join,.end,[data-stepline]:not([data-follow-hero])').forEach(el => io.observe(el));

  // Viiltohero: viiva heron vasemmasta alakulmasta ylös oikealle. Heron korkeus kasvaa niin, että teksti jää yöpuolelle
  // ja objekti luupuolelle (luvut lasketaan, ei arvata). Kapealla objekti siirtyy heron alle.
  function layoutHero() {
    if (!ch) return;
    const ht = ch.querySelector('.ht'), ho = ch._ho || (ch._ho = ch.querySelector('.ho')), sl = ch.querySelector('[data-follow-hero]');
    const W = ch.clientWidth, gut = parseFloat(getComputedStyle(ht).left) || 20, bar = 64;
    ch.style.height = ''; if (ho) { ho.classList.remove('below'); ho.style.cssText = ''; if (ho.parentNode !== ch) ch.insertBefore(ho, ch.querySelector(':scope > .cut')); }
    const r = ht.getBoundingClientRect(), top = ch.getBoundingClientRect().top;
    const px = Math.min(W, r.right + 40), py = r.bottom - top + 40;
    // Viiva kulkee tekstilohkon oikean alakulman ohi: y = c - x*T (vasemman reunan leikkaus c).
    const c = py + px * T;
    let H = Math.max(innerHeight, c + 24);
    if (ho) {
      const ar = ho.offsetWidth / ho.offsetHeight;
      // vasen yläkulma vähintään 40 px viivan alapuolella: H-32-h >= c - ox*T + 40
      let w = Math.min(ho.offsetWidth, (H - 72 - c + (W - gut) * T) / (T + 1 / ar));
      if (w < Math.min(260, W * .5)) { ho.classList.add('below'); ch.after(ho); } // kapealla heron alle
      else {
        const h = w / ar, ox = W - gut - w;
        H = Math.max(H, bar + 72 + h);
        ho.style.cssText = `position:absolute;left:${ox}px;top:${H - 32 - h}px;width:${w}px`;
      }
    }
    // Ilman heron sisäistä kohdetta tai vaiheita koko näytön korkeus jättäisi tyhjän luukolmion.
    if ((!ho || ho.classList.contains('below')) && !sl) H = Math.max(c + 24, innerHeight * .6);
    ch.style.height = H + 'px'; ch.style.minHeight = '0'; // CSS:n 100svh on vain ilman JS:ää
    const ln = ch.querySelector(':scope > .cut line');
    const x1 = c > H ? (c - H) / T : 0, y1 = Math.min(c, H);
    const xTop = c / T, x2 = Math.min(W, xTop), y2 = xTop <= W ? 0 : c - W * T;
    ln.setAttribute('x1', x1); ln.setAttribute('y1', y1); ln.setAttribute('x2', x2); ln.setAttribute('y2', y2);
    ch.style.setProperty('--tri', `polygon(${x2}px ${y2}px, ${W}px ${y2}px, ${W}px ${H}px, ${x1 > 0 ? x1 + 'px' : 0} ${H}px${x1 > 0 ? '' : `, 0 ${y1}px`})`);
    ch.querySelector(':scope > .cut').setAttribute('viewBox', `0 0 ${W} ${H}`);
    if (sl) placeSteps(sl, [x1, y1], [x2, y2], W, gut);
  }
  // Vaiheet viivan varrelle, luupuolelle (siirto viivan normaalin suuntaan).
  function placeSteps(sl, a, b, W, gut) {
    const lis = [...sl.querySelectorAll('li')], len = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / len, uy = (b[1] - a[1]) / len;
    const nx = -uy, ny = ux; // alas oikealle
    const maxW = Math.max(...lis.map(li => li.offsetWidth));
    // käytettävä osuus: alku 8 % ja loppu niin, että nimi mahtuu leveyteen
    let sEnd = Math.min(len * .62, (W - gut - maxW - 30) / ux);
    const s0 = Math.min(len * .1, sEnd * .2), gap = (sEnd - s0) / (lis.length - 1);
    lis.forEach((li, i) => {
      const s = s0 + gap * i, x = a[0] + ux * s + nx * 22, y = a[1] + uy * s + ny * 22;
      li.style.left = x + 'px'; li.style.top = y + 'px'; li.style.setProperty('--tx', `${(a[0] + ux * s).toFixed(1)}px`);
    });
    sl.classList.add('placed', 'in', 'drawn');
  }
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
  const all = () => { layoutHero(); layoutMini(); layoutEnd(); };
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
