// Yhteinen: jälkilataus, seinän valo, valikko etusivun alun jälkeen, tekstien ja hintojen nousu.
(() => {
  const d = document.documentElement, $$ = s => [...document.querySelectorAll(s)];
  const rm = matchMedia('(prefers-reduced-motion: reduce)').matches, hero = document.querySelector('.hero'), y1 = $$('.y1'), y2 = $$('.y2');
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

  // Seinän valo kulkee vierityksen mukana
  const valo = () => {
    if (hero && !d.classList.contains('liike')) { const k = scrollY / innerHeight; d.classList.toggle('ohi', k > .7); d.classList.toggle('vetaytyy', k > .2 && k <= .7); } // logo väistyy otsikon tieltä
    if (rm) return;
    const k = Math.min(1, Math.max(0, scrollY / Math.max(1, d.scrollHeight - innerHeight))), s = Math.min(1, Math.max(0, (k - .1) / .8)), v = s * s * (3 - 2 * s);
    y1.forEach(e => { e.style.opacity = 1 - v; e.style.transform = `translate(${k * 6}%,${k * 4}%)`; });
    y2.forEach(e => { e.style.opacity = v; e.style.transform = `translate(${(1 - k) * 6 - 3}%,${-k * 5}%)`; });
  };
  let odottaa = false;
  requestAnimationFrame(valo); addEventListener('resize', valo); // asettelun jälkeen, ennen ensimmäistä ruutua
  addEventListener('scroll', () => { if (odottaa) return; odottaa = true; requestAnimationFrame(() => { odottaa = false; valo(); }); }, { passive: true });

  // Tekstit ja hinnat ilmestyvät kerran. Aloitettu menee loppuun, ohitettu on valmis.
  if (!d.classList.contains('static')) {
    // Hinta nousee 2,5 s: puhelimella ruudun keskivaiheilla, leveällä heti kun koko luku näkyy. Valmis luku pitää leveyden ja on ruudunlukijalle.
    const hinnat = new Set($$('.hinta')), asteikko = document.querySelector('.asteikko');
    const palkki = document.querySelector('.bar'), nosta = async h => {
      hinnat.delete(h); const hinta = h.textContent; await Promise.race([document.fonts.load('700 40px Hinta', hinta), new Promise(r => setTimeout(r, 1200))]).catch(() => {});
      h.innerHTML = `<span class="vain-lukija">${hinta}</span><span aria-hidden="true">${hinta.replace(/\d[\d ]*\d/g, n => `<span>${n.replace(/\d/g, '<b>$&</b>')}</span>`)}</span>`;
      const luvut = [...h.lastChild.children].map(e => [...e.children]).map(m => [m, +m.map(b => b.textContent).join('')]); let ed, yla, ohi, k = -.08, askel = 0; // ensin 0,2 s esiin
      const ruutu = t => {
        const r = h.getBoundingClientRect(), H = innerHeight, perilla = .1 + (palkki.offsetHeight + r.height / 2) / H, p = Math.max(perilla, (r.top + r.bottom) / 2 / H); k = Math.min(1, k + (t - (ed ?? t)) / 2500); ed = t; yla ??= Math.min(Math.max(.38, perilla + .03), p);
        if (r.bottom < 0) k = ohi = 1; else if (p < yla) { k = 1 - (1 - k) * (p - perilla) / (yla - perilla); yla = p; ohi = 1; } // ohi vieritettäessä loppunousu seuraa paikkaa: perillä, kun yläpalkkiin on 10 % ruudusta
        const x = Math.max(0, k); askel = Math.min(askel + (ohi ? 89 : 2), Math.round(89 * x * (2 - x))); // muuten enintään 20 € kerrallaan
        for (const [m, n] of luvut) { const nyt = String(Math.max(0, n - (89 - askel) * 10)).padStart(m.length); m.forEach((b, k) => { b.dataset.n = nyt[k]; }); }
        h.classList.add('esilla'); if (askel < 89) requestAnimationFrame(ruutu); else h.textContent = hinta;
      };
      requestAnimationFrame(ruutu);
    };
    // Otsikko nousee rivi kerrallaan maskin takaa, muu teksti perässä. Rivit ovat omina osinaan vain nousun ajan.
    let tekstit = [], nyt, vapaa = 0, heti = Infinity, y0 = 0, lepo, kesto, vali;
    const rivit = ({ firstChild: n }) => { const r = document.createRange(), tulos = []; let y; for (const m of n.data.matchAll(/\S+\s*/g)) { r.setStart(n, m.index); r.setEnd(n, m.index + 1); const { top } = r.getBoundingClientRect(); if (Math.abs(top - y) < 5) tulos[tulos.length - 1] += m[0]; else tulos.push(m[0]); y = top; } return tulos; };
    const nouse = (e, y, opacity) => { const l = e.animate([{ transform: `translateY(${y})`, opacity }, { transform: 'none', opacity: 1 }], { duration: kesto, delay: vapaa - nyt, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' }); vapaa += vali; return l; };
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
      [kesto, vali] = vaihto ? [340, 40] : [700, 80];
      nyt = performance.now(); const H = innerHeight, hyppy = nyt < heti, uudet = [];
      tekstit = tekstit.filter(e => {
        const k = e.closest('.liike :is(.vaihe,.selite,.kokoa .need-l>div,.lava>.t2)'), r = e.getBoundingClientRect(); // k: teksti odottaa vuoroaan (kohtaus.js)
        if (r.top >= H * (hyppy ? 1 : levossa ? .95 : .8) || k && !k.matches('.nyt,.tullut')) return true;
        uudet.push([e, !hyppy && r.bottom > 0 && (!k || k.matches('.nyt')) && (e.matches('h2,h3,dt,span') ? rivit(e) : 1)]);
      });
      hinnat.forEach(h => { const r = h.getBoundingClientRect(), k = (r.top + r.bottom) / 2 / H; if (r.bottom < 0) { hinnat.delete(h); h.classList.add('esilla'); } else if (k > .15 && (innerWidth > 899 ? r.bottom < H * .92 : k < .58) || levossa && k > 0 && k < 1) nosta(h); }); // sivun päissä hinta ei pääse keskelle: lepo riittää
      if (asteikko?.getBoundingClientRect().top < H) asteikko.classList.add('in');
      vapaa = vaihto ? nyt : Math.min(Math.max(vapaa, nyt), nyt + 400);
      for (const [e, r] of uudet) {
        e.classList.remove('tulossa'); if (!r) continue; if (r === 1) { nouse(e, '20px', 0); continue; }
        jaa(e, r); [...e.children].map(x => nouse(x.firstChild, 'calc(100% + .4em)', 1)).pop().onfinish = () => kokoa(e);
      }
    };
    const seuraa = () => { const matka = Math.abs(scrollY - y0); if (matka) heti = matka > innerHeight * .9 ? performance.now() + 800 : heti === Infinity ? 0 : heti; y0 = scrollY; clearTimeout(lepo); katso(); lepo = setTimeout(katso, 600, true); }; // ensinäkymä ja hyppy (ankkuri, palautettu kohta) näkyvät heti
    // Ensimmäisen piirron jälkeen: ensinäkymä ei piiloudu, ja jana lähtee piirretystä alkutilasta
    requestAnimationFrame(() => setTimeout(() => {
      tekstit = $$('main :is(h2:not(.portaat),h3,dt,p,dd,details,figcaption,.portaat>span,figure>.go,.maksaa .palvelu)').filter(e => !e.matches('form *,.tarjous *,.kortti *,details *,.hinta') && !e.querySelector('.hinta')); y0 = scrollY;
      katso(true); tekstit.forEach(e => e.classList.add('tulossa')); window.tekstit = Object.assign(katso, { poistu }); addEventListener('scroll', seuraa, { passive: true }); document.fonts.addEventListener('loadingdone', seuraa); new ResizeObserver(seuraa).observe(document.body); // rivitys muuttuu, kun fontti vaihtuu tai vastaus avataan
    }));
  }
})();
