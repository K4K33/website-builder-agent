// Yhteinen: jälkilataus, yläpalkki, tekstien ja hintojen nousu.
(() => {
  const d = document.documentElement, $$ = s => [...document.querySelectorAll(s)];
  const rm = matchMedia('(prefers-reduced-motion: reduce)').matches, hero = document.querySelector('.hero');
  if (rm || !('IntersectionObserver' in window)) d.classList.add('static');

  // Ensilatauksen jälkeen: alun tarkka kuva, kohtausten kuvat ja tabletin demo
  const lataa = () => {
    const nakyva = e => e.getClientRects().length; // toisen esitystavan kuvia ei haeta
    const hae = e => {
      if (e.tagName !== 'IMG') { e.src = e.dataset.src; return; }
      const i = new Image(), nayta = () => { e.src = i.src; e.removeAttribute('data-src'); }; i.src = innerWidth > 899 && e.dataset.iso || e.dataset.src;
      i.decode().catch(() => { i.src = i.src.replace('.avif', '.webp'); return i.decode(); }).then(nayta, () => {}); // vanha selain ei tunne AVIFia
    };
    // Korttien kuvat vasta, kun ne lähestyvät
    const es = document.querySelector('.esittely'), kortit = () => { const k = $$('.esittely [data-src]').filter(nakyva); k.forEach(hae); };
    const heti = $$('[data-src]').filter(e => !es?.contains(e) && nakyva(e)); d.classList.add('ladattu'); heti.forEach(hae); // luokka vasta luvun jälkeen: asettelu lasketaan kerran
    if (es && 'IntersectionObserver' in window) { const io = new IntersectionObserver(x => { if (x.some(e => e.isIntersecting)) { io.disconnect(); kortit(); } }, { rootMargin: '60% 0px' }); io.observe(es); } else if (es) kortit();
  };
  if (document.readyState === 'complete') lataa(); else addEventListener('load', () => setTimeout(lataa)); // ei kilpaile ensilatauksen kanssa

  // Esimerkkisivulta (paluu.js) ja selaimen takaisin-painikkeella palataan samaan kohtaan, vaikka sivu latautuisi uudelleen
  addEventListener('click', e => {
    const a = e.target.closest?.('a[href*="demot/"]'); if (!a || e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    history.replaceState({ y: scrollY }, ''); try { sessionStorage.paluu = location.href.split('#')[0]; } catch { /* muisti estetty: demosta pääsee etusivulle */ }
  });
  addEventListener('pageshow', e => { const y = history.state?.y; if (y == null) return; history.replaceState(null, ''); if (!e.persisted) scrollTo({ top: y, behavior: 'instant' }); });

  // Yläpalkki on peittävä. Alas vieritettäessä se väistyy, joten teksti ei leikkaudu sen reunaan, ja palaa ylös vieritettäessä. Etusivun alussa se on paikallaan.
  const pysaytetty = hero && !d.classList.contains('liike'); let ed = scrollY, odottaa = false;
  const palkki = () => {
    const y = Math.max(0, scrollY), alku = hero && !pysaytetty ? hero.firstElementChild.offsetHeight - innerHeight : 0, kuvalla = pysaytetty && y < innerHeight * .7; // pysäytetyn alun päälle palkki ei palaa kesken
    if (pysaytetty) d.classList.toggle('ohi', !kuvalla);
    if (y <= alku + 8) d.classList.remove('alas'); else if (kuvalla) d.classList.add('alas'); else if (Math.abs(y - ed) > 6) d.classList.toggle('alas', y > ed); else return;
    ed = y;
  };
  requestAnimationFrame(palkki);
  addEventListener('scroll', () => { if (odottaa) return; odottaa = true; requestAnimationFrame(() => { odottaa = false; palkki(); }); }, { passive: true });

  // Tekstit ja hinnat ilmestyvät kerran. Aloitettu menee loppuun, ohitettu on valmis.
  if (!d.classList.contains('static')) {
    // Otsikko nousee rivi kerrallaan maskin takaa, muu teksti perässä. Rivit ovat omina osinaan vain nousun ajan.
    let tekstit = [], nyt, vapaa = 0, heti = Infinity, y0 = 0, lepo, kesto, vali;
    const rivit = ({ firstChild: n }) => { const r = document.createRange(), tulos = []; let y; for (const m of n.data.matchAll(/\S+\s*/g)) { r.setStart(n, m.index); r.setEnd(n, m.index + 1); const { top } = r.getBoundingClientRect(); if (Math.abs(top - y) < 5) tulos[tulos.length - 1] += m[0]; else tulos.push(m[0]); y = top; } return tulos; };
    const nouse = (e, y, opacity) => { const l = e.animate(e.matches('.hinta') ? [{ transform: 'translateY(100%)', clipPath: 'inset(0 0 100%)' }, { transform: 'none', clipPath: 'inset(0)' }] : [{ transform: `translateY(${y})`, opacity }, { transform: 'none', opacity: 1 }], { duration: kesto, delay: vapaa - nyt, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' }); vapaa += vali; return l; };
    const jaa = (e, r) => { e.classList.add('riveina'); e.innerHTML = r.map(x => `<span class="rivi"><span>${x}</span></span>`).join(''); }, kokoa = e => { e.textContent = e.textContent; e.classList.remove('riveina'); };
    // Vaihtuva teksti poistuu ylös, sitten valmis(). Palauttaa keskeytyksen, tai ei mitään, jos vaihto tehdään heti.
    const poistu = (e, valmis) => {
      if (performance.now() < heti || e.querySelector('.tulossa')) return;
      const pois = (x, muoto, viive = 0) => x.animate(muoto, { duration: 200, delay: viive, easing: 'cubic-bezier(.3,0,.8,.7)', fill: 'forwards' }), osat = [...e.querySelectorAll('h1,h2,h3,dt,p,dd,.btn')].filter(x => x.getClientRects().length), otsikot = osat.filter(x => x.matches('h1,h2,h3,dt')), rivitys = otsikot.map(x => x.matches('.riveina') ? 0 : rivit(x));
      otsikot.forEach((x, i) => { if (rivitys[i]) jaa(x, rivitys[i]); else x.lastChild.firstChild.getAnimations().forEach(a => { a.onfinish = null; }); }); // kesken noussut jatkaa siitä
      const liikkeet = osat.flatMap(x => x.matches('.riveina') ? [...x.children].map((r, i) => pois(r.firstChild, { transform: 'translateY(calc(-100% - .4em))' }, i * 20)) : pois(x, { opacity: 0, transform: 'translateY(-12px)' })), lopeta = () => { liikkeet.forEach(a => a.cancel()); otsikot.forEach(kokoa); };
      Promise.all(liikkeet.map(a => a.finished)).then(() => { valmis(true); lopeta(); }, () => {}); return lopeta;
    };
    const katso = (levossa, vaihto) => { // ensin luetaan, sitten kirjoitetaan. vaihto: edellinen poistui juuri tästä
      [kesto, vali] = vaihto ? [340, 40] : [600, 45];
      nyt = performance.now(); const H = innerHeight, hyppy = nyt < heti, uudet = [];
      tekstit = tekstit.filter(e => {
        const k = e.closest('.liike :is(.vaihe,.selite,.kokoa .need-l>div,.lava>.t2)'), r = e.getBoundingClientRect(); // k: teksti odottaa vuoroaan (kohtaus.js)
        if (r.top >= H * (hyppy ? 1 : levossa ? .97 : .92) || k && !k.matches('.nyt,.tullut')) return true;
        uudet.push([e, !hyppy && r.bottom > 0 && (!k || k.matches('.nyt')) && (e.matches('h2,h3,dt,span:not(.hinta)') ? rivit(e) : 1)]);
      });
      vapaa = vaihto ? nyt : Math.min(Math.max(vapaa, nyt), nyt + 120);
      for (const [e, r] of uudet) {
        e.classList.remove('tulossa'); if (!r) continue; if (r === 1) { nouse(e, '20px', 0); continue; }
        jaa(e, r); [...e.children].map(x => nouse(x.firstChild, 'calc(100% + .4em)', 1)).pop().onfinish = () => kokoa(e);
      }
    };
    const seuraa = () => { const matka = Math.abs(scrollY - y0); if (matka) heti = matka > innerHeight * .9 ? performance.now() + 800 : heti === Infinity ? 0 : heti; y0 = scrollY; clearTimeout(lepo); katso(); lepo = setTimeout(katso, 600, true); }; // ensinäkymä ja hyppy (ankkuri, palautettu kohta) näkyvät heti
    // Ensimmäisen piirron jälkeen: ensinäkymä ei piiloudu, ja jana lähtee piirretystä alkutilasta
    requestAnimationFrame(() => setTimeout(() => {
      tekstit = $$('main :is(h2:not(.portaat),h3,dt,p,dd,details,figcaption,.portaat>span,figure>.go,.hinta)').filter(e => !e.matches('form *,.tarjous *,.kortti *,details *') && !e.querySelector('.hinta')); y0 = scrollY;
      katso(true); tekstit.forEach(e => e.classList.add('tulossa')); window.tekstit = Object.assign(katso, { poistu }); addEventListener('scroll', seuraa, { passive: true }); document.fonts.addEventListener('loadingdone', seuraa); new ResizeObserver(seuraa).observe(document.body); // rivitys muuttuu, kun fontti vaihtuu tai vastaus avataan
    }));
  }
})();
