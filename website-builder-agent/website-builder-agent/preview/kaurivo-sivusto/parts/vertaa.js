(() => { // Ennen ja jälkeen -kortti: rajaa siirretään vetämällä tai nuolinäppäimillä. Ensimmäisellä näkymällä raja käy kerran molemmilla puolilla, jotta kuva näyttää liikkuvan.
  const k = document.querySelector('.vertaa'), s = k.querySelector('input'); let ajo;
  const nayta = p => { k.style.setProperty('--p', p / 100); }, seis = () => cancelAnimationFrame(ajo);
  const arvo = () => { seis(); nayta(+s.value); s.setAttribute('aria-valuetext', `Ennen ${s.value} %, jälkeen ${100 - s.value} %`); };
  s.addEventListener('input', arvo); s.addEventListener('pointerdown', arvo); arvo();
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return; io.disconnect(); let alku;
    const kuvat = [...k.querySelectorAll('.puoli>img')], kulje = t => {
      if (!kuvat.every(i => i.naturalWidth)) { ajo = requestAnimationFrame(kulje); return; } // kuvat haetaan vasta lähestyttäessä (site.js)
      alku ??= t; const u = Math.min(1, Math.max(0, t - alku - 400) / 3600); nayta(50 + 38 * Math.sin(2 * Math.PI * u * u * (3 - 2 * u))); if (u < 1) ajo = requestAnimationFrame(kulje);
    };
    ajo = requestAnimationFrame(kulje);
  }, { threshold: .7 });
  io.observe(k);
})();
