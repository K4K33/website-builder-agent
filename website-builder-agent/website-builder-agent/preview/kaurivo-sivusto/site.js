// Yhteinen: jälkilataus, seinän valo, valikko etusivun alun jälkeen, otsikoiden nousu.
(() => {
  const d = document.documentElement, $$ = s => [...document.querySelectorAll(s)];
  const rm = matchMedia('(prefers-reduced-motion: reduce)').matches, hero = document.querySelector('.hero'), y1 = $$('.y1'), y2 = $$('.y2');
  if (rm || !('IntersectionObserver' in window)) d.classList.add('static');

  // Vasta ensilatauksen jälkeen: alun tarkka kuva pienen tilalle, kohtausten kuvat ja tabletin demo
  const lataa = () => {
    const nakyva = e => e.getClientRects().length; // toisen esitystavan kuvia (liike / pysäytetty) ei haeta
    const hae = e => {
      if (e.tagName !== 'IMG') { e.src = e.dataset.src; return; }
      const i = new Image(); i.src = innerWidth > 899 && devicePixelRatio > 1.4 && !e.matches('.liike .poyta *') && e.dataset.iso || e.dataset.src; /* liikkeessä 3D korvaa pöydän kuvat */ i.decode().then(() => { e.src = i.src; e.removeAttribute('data-src'); }, () => {});
    };
    // Korttien kuvat ja fontit haetaan vasta, kun ne lähestyvät ruutua
    const es = document.querySelector('.esittely'), kortit = () => { const k = $$('.esittely [data-src]').filter(nakyva); es.classList.add('haettu'); k.forEach(hae); };
    const heti = $$('[data-src]').filter(e => !es?.contains(e) && nakyva(e)); d.classList.add('ladattu'); heti.forEach(hae); // luokka vasta luvun jälkeen: muuten selain laskisi koko sivun asettelun kahdesti
    if (es && 'IntersectionObserver' in window) { const io = new IntersectionObserver(x => { if (x.some(e => e.isIntersecting)) { io.disconnect(); kortit(); } }, { rootMargin: '60% 0px' }); io.observe(es); } else if (es) kortit();
  };
  if (document.readyState === 'complete') lataa(); else addEventListener('load', () => setTimeout(lataa)); // vasta load-tapahtuman jälkeen, jotta kuvat eivät kilpaile ensilatauksen kanssa

  // Sama seinä koko sivulla: valo kulkee vierityksen mukana.
  const valo = () => {
    if (hero && !d.classList.contains('liike')) { const k = scrollY / innerHeight; d.classList.toggle('ohi', k > .7); d.classList.toggle('vetaytyy', k > .2 && k <= .7); } // logo väistyy, kun otsikko vierii sen kohdalta
    if (rm) return;
    const k = Math.min(1, Math.max(0, scrollY / Math.max(1, d.scrollHeight - innerHeight))), s = Math.min(1, Math.max(0, (k - .1) / .8)), v = s * s * (3 - 2 * s);
    y1.forEach(e => { e.style.opacity = 1 - v; e.style.transform = `translate(${k * 6}%,${k * 4}%)`; });
    y2.forEach(e => { e.style.opacity = v; e.style.transform = `translate(${(1 - k) * 6 - 3}%,${-k * 5}%)`; });
  };
  let odottaa = false;
  requestAnimationFrame(valo); addEventListener('resize', valo); // ennen ensimmäistä ruutua, mutta vasta asettelun jälkeen
  addEventListener('scroll', () => { if (odottaa) return; odottaa = true; requestAnimationFrame(() => { odottaa = false; valo(); }); }, { passive: true });

  // Tekstit ja hinnat ilmestyvät kerran ja jäävät näkyviin myös ylös vieritettäessä.
  if (!d.classList.contains('static')) {
    // Hinta nousee kymppi kerrallaan 2,5 s, kun se on ruudun keskivaiheilla (omistaja 28.12.2026). Kesken poistunut alkaa palatessa alusta, valmis jää. Valmis luku pitää leveyden, ja ruudunlukija saa aina oikean hinnan.
    const hinnat = new Set($$('.hinta')), esilla = new Set(); let lepo;
    const nosta = async h => {
      hinnat.delete(h); const hinta = h.textContent; await Promise.race([document.fonts.load('700 40px Hinta', hinta), new Promise(r => setTimeout(r, 1200))]).catch(() => {});
      h.innerHTML = `<span class="vain-lukija">${hinta}</span><span aria-hidden="true">${hinta.replace(/\d[\d ]*\d/g, n => `<span>${n.replace(/\d/g, '<b>$&</b>')}</span>`)}</span>`;
      const luvut = [...h.lastChild.children].map(e => [...e.children]).map(m => [m, +m.map(b => b.textContent).join('')]); let alku, askel = 0;
      const ruutu = t => {
        if (!esilla.has(h)) { h.textContent = hinta; h.classList.remove('esilla'); hinnat.add(h); return; }
        const k = Math.min(1, Math.max(0, t - (alku ??= t) - 200) / 2500); askel = Math.min(89, askel + 2, Math.round(89 * k * (2 - k))); // ensin 0,2 s esiin; hitaallakin laitteella luku nousee enintään 20 kerrallaan eikä hyppää
        for (const [m, n] of luvut) { const nyt = String(Math.max(0, n - (89 - askel) * 10)).padStart(m.length); m.forEach((b, k) => { b.dataset.n = nyt[k]; }); }
        h.classList.add('esilla'); if (askel < 89) requestAnimationFrame(ruutu); else h.textContent = hinta;
      };
      requestAnimationFrame(ruutu);
    };
    // Sivun alussa ja lopussa hinta ei aina pääse keskelle: silloin riittää, että vieritys on levännyt hetken.
    const katso = levossa => hinnat.forEach(h => { const r = h.getBoundingClientRect(), k = (r.top + r.bottom) / 2 / innerHeight; if (esilla.has(h) && (k > .15 && k < .58 || levossa && k > 0 && k < 1)) nosta(h); });
    const seuraa = () => { clearTimeout(lepo); if (esilla.size) { katso(); lepo = setTimeout(katso, 600, true); } };
    const hio = new IntersectionObserver(es => { es.forEach(e => esilla[e.isIntersecting ? 'add' : 'delete'](e.target)); seuraa(); }); hinnat.forEach(h => hio.observe(h)); addEventListener('scroll', seuraa, { passive: true });
    const sisaan = el => el.classList.add('in');
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { sisaan(e.target); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    const nakyvat = () => $$('.rise:not(.in),.asteikko:not(.in)').forEach(el => el.getBoundingClientRect().top < innerHeight ? sisaan(el) : io.observe(el));
    // Siirtymä lähtee vain jo piirretystä alkutilasta. Oikeat kirjaimet siirtävät rivejä: mitataan uudelleen.
    requestAnimationFrame(() => setTimeout(() => { nakyvat(); document.fonts.ready.then(nakyvat); }));
  }
})();
