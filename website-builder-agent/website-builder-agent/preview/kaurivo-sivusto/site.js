// Yhteinen: jälkilataus, seinän valo, valikko etusivun alun jälkeen, otsikoiden nousu.
(() => {
  const d = document.documentElement, $$ = s => [...document.querySelectorAll(s)];
  const rm = matchMedia('(prefers-reduced-motion: reduce)').matches, hero = document.querySelector('.hero'), y1 = $$('.y1'), y2 = $$('.y2');
  if (rm || !('IntersectionObserver' in window)) d.classList.add('static');

  // Vasta ensilatauksen jälkeen: heron tarkka valokuva pienen tilalle, kohtausten kuvat ja tabletin demo
  const lataa = () => {
    d.classList.add('ladattu');
    $$('[data-src]').forEach(e => {
      if (!e.getClientRects().length) return; // toisen esitystavan kuvia (liike / pysäytetty) ei haeta
      if (e.tagName !== 'IMG') { e.src = e.dataset.src; return; }
      const i = new Image(); i.src = e.dataset.src; i.decode().then(() => { e.src = i.src; e.removeAttribute('data-src'); }, () => {});
    });
  };
  if (document.readyState === 'complete') lataa(); else addEventListener('load', () => setTimeout(lataa)); // vasta load-tapahtuman jälkeen, jotta kuvat eivät kilpaile ensilatauksen kanssa

  // Sama seinä koko sivulla: valo kulkee sen yli vierityksen mukana. Vähennetyllä liikkeellä valo pysyy paikallaan.
  const valo = () => {
    if (hero && !d.classList.contains('liike')) { const k = scrollY / innerHeight; d.classList.toggle('ohi', k > .7); d.classList.toggle('vetaytyy', k > .2 && k <= .7); } // logo väistyy, kun otsikko vierii sen kohdalta
    if (rm) return;
    const k = Math.min(1, Math.max(0, scrollY / Math.max(1, d.scrollHeight - innerHeight))), s = Math.min(1, Math.max(0, (k - .1) / .8)), v = s * s * (3 - 2 * s);
    y1.forEach(e => { e.style.opacity = 1 - v; e.style.transform = `translate(${k * 6}%,${k * 4}%)`; });
    y2.forEach(e => { e.style.opacity = v; e.style.transform = `translate(${(1 - k) * 6 - 3}%,${-k * 5}%)`; });
  };
  let odottaa = false;
  valo(); addEventListener('resize', valo);
  addEventListener('scroll', () => { if (odottaa) return; odottaa = true; requestAnimationFrame(() => { odottaa = false; valo(); }); }, { passive: true });

  // Tekstit ja hinnat ilmestyvät kerran ja jäävät näkyviin myös ylös vieritettäessä.
  if (!d.classList.contains('static')) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    const nakyvat = () => $$('.rise:not(.in),.asteikko:not(.in)').forEach(el => el.getBoundingClientRect().top < innerHeight ? el.classList.add('in') : io.observe(el));
    nakyvat(); document.fonts.ready.then(nakyvat); // oikeat kirjaimet siirtävät rivejä: mitataan uudelleen
  }
})();
