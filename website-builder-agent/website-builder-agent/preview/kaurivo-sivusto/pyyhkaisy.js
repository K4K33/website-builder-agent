// Työprosessi kosketusnäytöllä: sivupyyhkäisy vasemmalle vie seuraavaan vaiheeseen ja oikealle edelliseen. prosessi.js hakee tämän latauksen jälkeen.
// Pyyhkäisy vain vierittää sivua, joten vaihe, alaviiva ja pystyvieritys ovat aina samassa kohdassa. Selaimen eleitä ei estetä.
export default (otos, tasot, kohta) => {
  const aika = otos.closest('.aika'), paikka = () => [-aika.getBoundingClientRect().top, aika.offsetHeight - otos.offsetHeight]; let ele, maali = null, ajo;
  const vie = i => {
    const [y, matka] = paikka(), alku = scrollY - y; let p = y / matka, viime = performance.now(); maali = i;
    const kulje = t => {
      for (let ms = Math.min(50, t - viime); ms > 0 && maali !== null; ms--) { // vaiheesta toiseen noin 0,55 s, tasanteella nopeasti
        const ero = tasot[i][2] - p, x = kohta(p) % 1, v = x ? (1.6 - 1.2 * (ero > 0 ? x : 1 - x)) / 2400 : 1 / 400; if (Math.abs(ero) > v) p += Math.sign(ero) * v; else { p += ero; maali = null; }
      }
      viime = t; scrollTo(0, alku + p * matka); if (maali !== null) ajo = requestAnimationFrame(kulje);
    };
    ajo = requestAnimationFrame(kulje);
  };
  otos.addEventListener('touchstart', ({ touches, timeStamp: t }) => { // kosketus pysäyttää kesken olevan vaihdon
    const { clientX: x, clientY: y } = touches[0]; cancelAnimationFrame(ajo);
    ele = touches.length < 2 && { x, y, t, s: scrollY, kesken: maali, ohi: Math.min(x, innerWidth - x) < 30 || visualViewport?.scale > 1.05 }; maali = null; // ohi: selaimen takaisin-ele alkaa reunasta, ja lähennetty sivu liikkuu sivusuunnassa itse
  }, { passive: true });
  otos.addEventListener('touchend', ({ changedTouches, timeStamp }) => {
    if (!ele) return; const { x, y, t, s, kesken, ohi } = ele, { clientX, clientY } = changedTouches[0], [q, matka] = paikka(); ele = null;
    const dx = Math.abs(clientX - x), dy = Math.max(Math.abs(clientY - y), Math.abs(scrollY - s)), i = (kesken ?? Math.round(kohta(q / matka))) + (clientX < x ? 1 : -1); // dy: sormi tai selaimen oma vieritys
    if (!ohi && dx > 48 && dx > dy * 1.5 && timeStamp - t < 1000 && tasot[i]) vie(i); else if (kesken !== null && dy < 9) vie(kesken); // napautus ei jätä vaihtoa kesken
  }, { passive: true });
};
