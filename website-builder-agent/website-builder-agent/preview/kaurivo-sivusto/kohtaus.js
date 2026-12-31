// Vierityskohtaukset. Tilat lasketaan vierityskohdasta, vieritys on selaimen oma. Vain, kun html-luokka on "liike".
(() => {
  const juuri = document.documentElement; if (!juuri.classList.contains('liike')) return;
  const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
  const c1 = x => Math.min(1, Math.max(0, x)), va = (p, a, b) => { const t = c1((p - a) / (b - a)); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
  const YLA = 92, leveana = matchMedia('(min-width:768px),(min-width:500px) and (max-height:500px)'); let W, H, S, kapea; // YLA: valikon alareuna. W ja H: kiinnitetty näkymä, S: korkeus iPhonen osoitepalkin ollessa esillä. leveana: raja kuin site.css:ssä
  const koko = (e, w, suhde = 1.393) => { e.style.setProperty('--w', w + 'px'); e.style.width = w + 'px'; e.style.height = w * suhde + 'px'; };
  // Laitteen paksuus: päällekkäiset levyt
  $$('.laite[data-paksu]').forEach(l => l.insertAdjacentHTML('afterbegin', [0, 1, 2, 3, 4, 5, 6].map(i => `<b style="transform:translateZ(${-i * 1.7 - .6}px)"></b>`).join('')));

  // Samassa paikassa vuorottelevat tekstit: .nyt näkyy, .tullut on jo näytetty tai ohitettu. Ensin vanha poistuu (site.js), sitten uusi nousee. Takaisin vaihto on heti valmis.
  const vuoro = (t, nyt, heti) => {
    if (t.nyt === nyt && !(heti && t.poistuu)) return; t.nyt = nyt; const eteen = !heti && nyt > t.esilla;
    const vaihda = poistui => { t.poistuu = null; t.esilla = t.nyt; t.forEach((e, i) => { e.classList.toggle('nyt', i === t.nyt); if (i <= t.nyt) e.classList.add('tullut'); }); window.tekstit?.(false, poistui); };
    if (t.poistuu) { if (!eteen) { t.poistuu(); vaihda(); } return; } // eteenpäin: poistuminen menee loppuun, ja tilalle nousee viimeisin
    if (eteen && !t[nyt].matches('.tullut') && getComputedStyle(t[t.esilla]).position === 'absolute') t.poistuu = window.tekstit?.poistu(t[t.esilla], vaihda);
    if (!t.poistuu) vaihda();
  };

  // Tasanne: kohde pysyy hetken paikallaan
  const tasanne = (x, a, max) => { const k = Math.min(max - 1, Math.floor(x)); return k + va(x - k, a, 1 - a); };

  // Paketit: kortit liikkuvat sivuttain, keskimmäinen on suurin ja kirkkain
  const naytos = $('.naytos'), kortit = naytos ? $$('.kortti', naytos) : [], selitteet = naytos ? $$('.selite', naytos) : [], lause = naytos && $('.esimerkit', naytos); let K;
  function mittaaKortit() {
    const matala = !kapea && S < 500; // puhelin vaakatasossa: teksti vasemmalla, kortit oikealla
    const alku = matala ? 96 : Math.max(...selitteet.map(e => e.offsetTop + e.offsetHeight)) + (kapea ? 22 : 30), tila = S - alku - 46 - 58 - (matala ? 0 : lause.offsetHeight), w = Math.min(W * (kapea ? .8 : W < 1100 ? .42 : .3), tila / 1.42);
    K = { w, x: W * (matala ? .72 : .5), raja: matala ? 1.3 : 2.6, y: alku + Math.max(0, (tila - w * 1.42) * .4) }; lause.style.top = (matala ? alku : K.y + w * 1.42 + 44) + 'px'; kortit.forEach(e => { e.style.width = w + 'px'; });
  }
  function piirraKortit(p) {
    const x = tasanne(c1((p - .03) / .92) * (kortit.length - 1), .24, kortit.length - 1), nyt = x < 2.5 ? 0 : 1;
    kortit.forEach((e, i) => {
      const d = i - x, a = Math.abs(d), l = Math.min(a, 1), y = Math.max(0, a - 1), m = Math.sign(d);
      e.style.visibility = a > K.raja ? 'hidden' : 'visible'; e.style.zIndex = 100 - Math.round(a * 20);
      e.style.transform = `translate3d(${K.x - K.w / 2 + m * K.w * (l * .92 + y * .62)}px,${K.y}px,0) perspective(${K.w * 3}px) translateZ(${-K.w * (.5 * l + .5 * y)}px) rotateY(${-m * 34 * l}deg)`;
      e.querySelector('.varjo').style.opacity = Math.min(.86, l * .5 + y * .3); e.lastElementChild.style.opacity = c1(1 - a * 2.4);
    });
    vuoro(selitteet, nyt);
  }

  // Pehmeä seuranta. Ruudun ulkopuolella kohtaus siirtyy suoraan kohdalleen.
  // ennen: kohtaus alkaa jo, kun osa nousee ruutuun.
  const oma = (window.etusivu || window.prosessi)?.({ $, $$, c1, va, mix, koko, YLA, vuoro }); // alku.js tai prosessi.js
  const kohtaukset = oma?.kohtaukset || [{ osa: naytos.closest('.esittely'), piirra: piirraKortit, mittaa: mittaaKortit }];
  let kaynnissa = false, edellinen = 0;
  // Ensin luetaan, sitten kirjoitetaan: asettelu lasketaan kerran ruudussa
  const lue = s => { const { top, bottom, height } = s.osa.getBoundingClientRect(), e = (s.ennen || 0) * H; s.lahi = bottom > 0 && top < H; s.kohde = c1((e - top) / (height - H + e)); };
  const askel = nyt => {
    const vali = nyt - edellinen, osuus = 1 - Math.exp(-Math.min(64, vali) / 85); edellinen = nyt; let kesken = false; kohtaukset.forEach(lue);
    oma?.ennen?.(kaynnissa === 2 && vali);
    for (const s of kohtaukset) { const ero = s.kohde - s.p; if (!ero && !s.elaa) continue; s.p = Math.abs(ero) < .0004 || !s.lahi ? s.kohde : s.p + ero * osuus; s.elaa = s.piirra(s.p, s.lahi ? Math.min(200, vali) : Infinity); if (s.p !== s.kohde || s.elaa) kesken = true; } // elaa: aloitettu liike menee loppuun, vaikka vieritys pysähtyy
    if (oma?.vaihda?.()) kesken = true; kaynnissa = kesken && 2; juuri.classList.toggle('kulkee', kesken); if (kesken) requestAnimationFrame(askel);
  };
  const lava = $('.lava'), svh = document.body.appendChild(document.createElement('i')); svh.style.cssText = 'position:fixed;top:0;height:100svh;visibility:hidden';
  const mitat = () => [lava.clientWidth, lava.clientHeight, svh.offsetHeight || innerHeight], mittaa = () => { [W, H, S] = mitat(); kapea = !leveana.matches; for (const s of kohtaukset) s.mittaa?.(W, H, S, kapea); kohtaukset.forEach(lue); for (const s of kohtaukset) s.piirra(s.p = s.kohde); };
  // iPhonen osoitepalkki muuttaa ikkunaa: mitataan vain, jos kohtausten koko muuttui
  mittaa(); addEventListener('resize', () => { if (mitat().join() !== [W, H, S].join()) mittaa(); }); document.fonts.ready.then(mittaa);
  addEventListener('scroll', () => { if (kaynnissa) return; kaynnissa = true; edellinen = performance.now() - 16; requestAnimationFrame(askel); }, { passive: true });
})();
