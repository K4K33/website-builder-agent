// Yhteinen: jälkilataus, seinän valo, valikko etusivun alun jälkeen, otsikoiden nousu.
(() => {
  const d = document.documentElement, $$ = s => [...document.querySelectorAll(s)];
  const rm = matchMedia('(prefers-reduced-motion: reduce)').matches, hero = document.querySelector('.hero'), y1 = $$('.y1'), y2 = $$('.y2');
  if (rm || !('IntersectionObserver' in window)) d.classList.add('static');

  // Vasta ensilatauksen jälkeen: alun tarkka kuva pienen tilalle, kohtausten kuvat ja tabletin demo
  const lataa = () => {
    d.classList.add('ladattu');
    const hae = e => {
      if (!e.getClientRects().length || e.matches('.liike .poyta')) return; // toisen esitystavan kuvia (liike / pysäytetty) ei haeta
      if (e.tagName !== 'IMG') { e.src = e.dataset.src; return; }
      const i = new Image(); i.src = innerWidth > 899 && devicePixelRatio > 1.4 && e.dataset.iso || e.dataset.src; i.decode().then(() => { e.src = i.src; e.removeAttribute('data-src'); }, () => {});
    };
    // Korttien kuvat ja fontit haetaan vasta, kun ne lähestyvät ruutua
    const es = document.querySelector('.esittely'), kortit = () => { es.classList.add('haettu'); es.querySelectorAll('[data-src]').forEach(hae); };
    $$('[data-src]').forEach(e => { if (!es?.contains(e)) hae(e); });
    if (es && 'IntersectionObserver' in window) { const io = new IntersectionObserver(x => { if (x.some(e => e.isIntersecting)) { io.disconnect(); kortit(); } }, { rootMargin: '60% 0px' }); io.observe(es); } else if (es) kortit();
  };
  if (document.readyState === 'complete') lataa(); else addEventListener('load', () => setTimeout(lataa)); // vasta load-tapahtuman jälkeen, jotta kuvat eivät kilpaile ensilatauksen kanssa

  // Etusivun kokeilut: valinnat pysyvät tällä sivulla, mitään ei lähetetä eikä tallenneta.
  $$('.koe').forEach(k => {
    const q = s => k.querySelector(s), arvo = n => q(`[name=${n}]:checked`), koko = q('[type=range]'), valinta = q('.valinta'), ok = q('.vahvistus');
    k.addEventListener('input', () => { if (koko) q('output').textContent = koko.value + ' m²'; else document.querySelector('.nakyma').style.filter = `brightness(${1.42 - (parseFloat(arvo('aika').value) - 16) * .17})`; }); // myöhempi aika, hämärämpi sali
    const vaihda = valmis => { valinta.classList.toggle('pois', valmis); ok.hidden = !valmis; (valmis ? ok : q('.valinta .btn')).focus({ preventScroll: true }); };
    q('.valinta .btn').addEventListener('click', () => {
      ok.children[0].textContent = koko ? 'Tarjouspyyntö valmis' : `Pöytä varattu, ${arvo('pv').value.toLowerCase()} klo ${arvo('aika').value}`;
      ok.children[1].textContent = koko ? `Kylpyhuone ${koko.value} m², aloitus: ${q('select').value.toLowerCase()}` : arvo('hlo').getAttribute('aria-label'); vaihda(true);
    });
    ok.lastElementChild.addEventListener('click', () => vaihda(false));
  });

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
    // Hinnan numerot rullaavat paikalleen kerran. Oikea luku on HTML:ssä ja ruudunlukijalla koko ajan; rullan jälkeen palautetaan alkuperäinen teksti.
    const rullaa = async h => {
      const luku = h.textContent; let n = 0; await Promise.race([document.fonts.load('700 40px Hinta', luku), new Promise(r => setTimeout(r, 1200))]).catch(() => {}); h.classList.add('esilla');
      h.innerHTML = `<span class="vain-lukija">${luku}</span><span aria-hidden="true">${luku.replace(/\d/g, x => `<span class="nro"><i style="--r:${+x + 10};--d:${n++}">${Array.from({ length: +x + 11 }, (_, k) => `<b>${k % 10}</b>`).join('')}</i></span>`)}</span>`;
      setTimeout(() => { h.textContent = luku; }, 1500 + n * 70);
    };
    const sisaan = el => { if (el.classList.contains('in')) return; el.classList.add('in'); if (el.matches('.hinta')) rullaa(el); };
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { sisaan(e.target); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    const nakyvat = () => $$('.rise:not(.in),.asteikko:not(.in),.hinta:not(.in)').forEach(el => el.getBoundingClientRect().top < innerHeight ? sisaan(el) : io.observe(el));
    // Siirtymä lähtee vain, jos selain on jo piirtänyt alkutilan: ensimmäinen tarkistus ensimmäisen ruudun jälkeen. Oikeat kirjaimet siirtävät rivejä: mitataan uudelleen.
    requestAnimationFrame(() => setTimeout(() => { nakyvat(); document.fonts.ready.then(nakyvat); }));
  }
})();
