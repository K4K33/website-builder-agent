(() => { // Kun kortti tulee vieritettäessä keskelle (palvelut.js lähettää tapahtuman esiin), se esittää kerran, mitä sivulla tehdään: hinnat ja aukioloajat tulevat rivi kerrallaan, varaus valitaan ja tarjouspyyntö täytetään. Loppu on valmis kuva, samoin ilman liikettä.
  const T = 5000;
  // [aika ms, tyyli] → kierroksen avainruudut
  const aja = (e, ...r) => e.animate([[0, r[0][1]], ...r, [T, r.at(-1)[1]]].map(([t, tyyli]) => ({ offset: t / T, easing: 'cubic-bezier(.25,.6,.3,1)', ...tyyli })), T);
  const nakyy = { opacity: 1, transform: 'none' }, poissa = { opacity: 0, transform: 'none' };
  const osat = {
    'k>img': (e, i) => aja(e, [0, { transform: 'none', easing: 'ease-in-out' }], [2500, { transform: 'scale(1.14)', easing: 'ease-in-out' }], [T, { transform: 'none' }]),
    rivi: (e, i) => aja(e, [1, poissa], [250 + i * 400, { opacity: 0, transform: 'translateX(-14%)' }], [850 + i * 400, nakyy]),
    valinta: (e, i) => aja(e, [1, poissa], [650 + i * 850, poissa], [900 + i * 850, nakyy]),
    paino: (e, i) => aja(e, [3400, nakyy], [3580, { opacity: 1, transform: 'scale(.9)' }], [4000, nakyy]),
    teksti: (e, i) => { const s = getComputedStyle(e), y = s.getPropertyValue('--y'), a = s.getPropertyValue('--a'), n = o => ({ clipPath: `inset(${y} ${o} ${a} 0)` });
      aja(e, [1, { ...n('94%'), opacity: 0 }], [600 + i * 850, { ...n('94%'), opacity: 1, easing: 'linear' }], [1250 + i * 850, { ...n('40%'), opacity: 1 }], [1260 + i * 850, { ...n('0%'), opacity: 1 }]); },
    valo: (e, i) => aja(e, [3400, { opacity: 0 }], [3550, { opacity: 1 }], [4000, { opacity: 0 }]),
  };
  document.querySelectorAll('.kortti .sk').forEach(k => k.addEventListener('esiin', () => {
    for (const [nimi, liike] of Object.entries(osat)) k.querySelectorAll('.' + nimi).forEach((e, i) => liike(e, i));
  }));
})();
