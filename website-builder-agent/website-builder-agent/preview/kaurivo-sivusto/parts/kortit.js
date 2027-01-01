(() => { // Muut kortit esittävät, mitä sivulla tehdään: hinnat ja aukioloajat tulevat rivi kerrallaan, varaus valitaan ja tarjouspyyntö täytetään. Seitsemän sekunnin kierros, viisi kertaa aina kun kortti tulee näkyviin. Alku ja loppu ovat valmis kuva, joten pysäytettynäkin kaikki näkyy.
  const T = 7000;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  // [aika ms, tyyli] → kierroksen avainruudut
  const aja = (e, viive, ...r) => e.animate([[0, r[0][1]], ...r, [T, r.at(-1)[1]]].map(([t, tyyli]) => ({ offset: t / T, easing: 'cubic-bezier(.25,.6,.3,1)', ...tyyli })), { duration: T, delay: viive, iterations: 5 });
  const nakyy = { opacity: 1, transform: 'none' }, poissa = { opacity: 0, transform: 'none' };
  const osat = {
    'k>img': (e, i, v) => aja(e, v, [0, { transform: 'none', easing: 'ease-in-out' }], [3800, { transform: 'scale(1.14)', easing: 'ease-in-out' }], [T, { transform: 'none' }]),
    rivi: (e, i, v) => aja(e, v, [300, nakyy], [650, poissa], [900 + i * 550, { opacity: 0, transform: 'translateX(-14%)' }], [1500 + i * 550, nakyy]),
    valinta: (e, i, v) => aja(e, v, [300, nakyy], [650, poissa], [1400 + i * 900, poissa], [1650 + i * 900, nakyy]),
    paino: (e, i, v) => aja(e, v, [4300, nakyy], [4480, { opacity: 1, transform: 'scale(.9)' }], [4900, nakyy]),
    teksti: (e, i, v) => { const s = getComputedStyle(e), y = s.getPropertyValue('--y'), a = s.getPropertyValue('--a'), n = o => ({ clipPath: `inset(${y} ${o} ${a} 0)` });
      aja(e, v, [300, { ...n('0%'), opacity: 1 }], [650, { ...n('0%'), opacity: 0 }], [660, { ...n('94%'), opacity: 0 }], [1200 + i * 950, { ...n('94%'), opacity: 1, easing: 'linear' }], [1850 + i * 950, { ...n('40%'), opacity: 1 }], [1860 + i * 950, { ...n('0%'), opacity: 1 }]); },
    valo: (e, i, v) => aja(e, v, [4300, { opacity: 0 }], [4450, { opacity: 1 }], [4900, { opacity: 0 }]),
  };
  const io = new IntersectionObserver(x => x.forEach(({ target: k, isIntersecting }) => {
    k.getAnimations({ subtree: true }).forEach(a => a.cancel()); if (!isIntersecting) return;
    for (const [nimi, liike] of Object.entries(osat)) k.querySelectorAll('.' + nimi).forEach((e, i) => liike(e, i, k.vuoro * 600));
  }), { threshold: .5 });
  document.querySelectorAll('.kortti .sk:not(.vertaa)').forEach((k, i) => { k.vuoro = i; io.observe(k); });
})();
