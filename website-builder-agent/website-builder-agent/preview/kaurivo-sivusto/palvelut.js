// Palvelut-sivun paketit; kohtaus.js ajaa. Kortit liikkuvat vieritettäessä sivuttain ja esittäytyvät yksi kerrallaan: keskimmäinen on suurin ja kirkkain.
window.palvelut = ({ $, $$, c1, va, vuoro }) => {
  const naytos = $('.naytos'), kortit = $$('.kortti', naytos), selitteet = $$('.selite', naytos), lause = $('.esimerkit', naytos), varjot = kortit.map(e => $('.varjo', e)), esitelty = new Set(); let K;
  // Tasanne: kohde pysyy hetken paikallaan
  const tasanne = (x, a, max) => { const k = Math.min(max - 1, Math.floor(x)); return k + va(x - k, a, 1 - a); };
  function mittaa(W, H, S, kapea) {
    const matala = !kapea && S < 500; // puhelin vaakatasossa: teksti vasemmalla, kortit oikealla
    const alku = matala ? 96 : Math.max(...selitteet.map(e => e.offsetTop + e.offsetHeight)) + (kapea ? 22 : 30), tila = S - alku - 46 - 58 - (matala ? 0 : lause.offsetHeight), w = Math.min(W * (kapea ? .8 : W < 1100 ? .42 : .3), tila / 1.42);
    K = { w, x: W * (matala ? .72 : .5), raja: matala ? 1.3 : 2.6, y: alku + Math.max(0, (tila - w * 1.42) * .4) }; lause.style.top = (matala ? alku : K.y + w * 1.42 + 44) + 'px'; kortit.forEach(e => { e.style.width = w + 'px'; });
  }
  function piirra(p) {
    const x = tasanne(c1((p - .03) / .92) * (kortit.length - 1), .14, kortit.length - 1);
    kortit.forEach((e, i) => {
      const d = i - x, a = Math.abs(d), l = Math.min(a, 1), y = Math.max(0, a - 1), m = Math.sign(d);
      e.style.visibility = a > K.raja ? 'hidden' : 'visible'; e.style.zIndex = a < .5 ? 9 : 8 - Math.ceil(a - .5); // vaihtuu vain puolivälissä: jokainen muutos piirtää koko kohtauksen uudelleen
      e.style.transform = `translate3d(${Math.round(K.x - K.w / 2) + m * K.w * (l * .92 + y * .62)}px,${Math.round(K.y)}px,0) perspective(${K.w * 3}px) translateZ(${-K.w * (.5 * l + .5 * y)}px) rotateY(${-m * 34 * l}deg)`;
      varjot[i].style.opacity = Math.min(.86, l * .5 + y * .3); e.lastElementChild.style.opacity = c1(1 - a * 2.4);
      if (a < .55 && !esitelty.has(e)) { esitelty.add(e); e.firstElementChild.dispatchEvent(new Event('esiin')); } // parts/kortit.js
    });
    vuoro(selitteet, x < 2.5 ? 0 : 1);
  }
  return { pehmeys: 130, kohtaukset: [{ osa: naytos.closest('.esittely'), piirra, mittaa }] };
};
