(() => { // Ennen ja jälkeen -kortti: rajaa siirretään vetämällä tai nuolinäppäimillä. Kun kortti on näkyvissä, raja käy molemmilla puolilla seitsemän sekunnin välein (viisi kertaa, kuten muut kortit: kortit.js), kunnes kävijä siirtää sitä itse.
  const k = document.querySelector('.vertaa'), s = k.querySelector('input'); let ajo, io;
  const nayta = p => { k.style.setProperty('--p', p / 100); }, seis = () => cancelAnimationFrame(ajo);
  const arvo = () => { seis(); io?.disconnect(); nayta(+s.value); s.setAttribute('aria-valuetext', `Ennen ${s.value} %, jälkeen ${100 - s.value} %`); };
  s.addEventListener('input', arvo); s.addEventListener('pointerdown', arvo); arvo();
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  io = new IntersectionObserver(x => {
    seis(); nayta(50); if (!x.at(-1).isIntersecting) return; let alku;
    const kuvat = [...k.querySelectorAll('.puoli>img')], kulje = t => {
      if (!kuvat.every(i => i.naturalWidth)) { ajo = requestAnimationFrame(kulje); return; } // kuvat haetaan vasta lähestyttäessä (site.js)
      alku ??= t; const u = Math.min(1, Math.max(0, (t - alku) % 7000 - 400) / 3600); nayta(50 + 38 * Math.sin(2 * Math.PI * u * u * (3 - 2 * u))); if (t - alku < 32000) ajo = requestAnimationFrame(kulje);
    };
    ajo = requestAnimationFrame(kulje);
  }, { threshold: .5 });
  io.observe(k);
})();
