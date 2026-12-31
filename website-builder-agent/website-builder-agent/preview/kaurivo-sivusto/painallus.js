// Painallus näkyy heti joka sivulla ja demossa: kosketuksella selaimen oma :active tulee myöhään tai ei lainkaan. Himmennys alkaa kosketuksesta ja on täysi 60 ms:ssa; vierityksen aloitus palauttaa sen kesken, joten nappi ei välähdä.
(() => {
  let tila, kello; const paasta = () => { clearTimeout(kello); if (tila?.currentTime) { tila.playbackRate = .25; tila.reverse(); } else tila?.cancel(); tila = null; }; // reverse() nollasta hyppäisi täyteen himmennykseen
  addEventListener('pointerdown', e => {
    paasta(); const k = e.target.closest?.('a,button,summary,label'); if (!k || e.pointerType === 'mouse' || k.disabled || k.matches('label') && !/radio|checkbox/.test(k.control?.type)) return;
    const kuva = k.matches(':is(.nakyma,.pari)>button'); // läpinäkyvä toistonappi: laite painuu
    tila = (kuva ? k.closest('.laite') : k).animate({ ...(!kuva && { opacity: .5 }), ...(!k.matches('a:not(.btn),summary') && { scale: .97 }) }, { duration: 60, fill: 'forwards' }); // linkki vain himmenee: scale siirtäisi sen laajennetun kosketusalueen kesken painalluksen
  });
  addEventListener('pointercancel', paasta); // vieritys alkoi
  addEventListener('pointerup', () => { kello = setTimeout(paasta, 300); }); // näkyy, kunnes uusi sivu vaihtuu
  document.documentElement.style.webkitTapHighlightColor = 'transparent';
})();
