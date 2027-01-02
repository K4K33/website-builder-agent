// Yläpalkki on näkyvissä ja klikattavissa koko vierityksen ajan. Poikkeus: etusivun alun tablettianimaatio.
const { chromium } = require('playwright'), assert = require('assert'); const OSOITE = process.argv[2] || 'http://localhost:8771/kaurivo-sivusto/';
(async () => {
  const b = await chromium.launch();
  for (const [width, height] of [[1538, 790], [1140, 787], [390, 844]]) for (const sivu of ['index', 'palvelut', 'prosessi', 'hinnat', 'yhteys', 'tietosuoja']) for (const reducedMotion of ['no-preference', 'reduce']) {
    const p = await b.newPage({ viewport: { width, height }, reducedMotion }); await p.goto(OSOITE + sivu + '.html'); await p.waitForTimeout(700);
    const [pituus, alku] = await p.evaluate(() => { const h = document.querySelector('.hero'); return [document.documentElement.scrollHeight - innerHeight, document.documentElement.matches('.koti') && h ? h.offsetHeight : 0]; });
    const nakyy = () => p.evaluate(() => [...document.querySelectorAll('.bar .nav a')].filter(a => { const r = a.getBoundingClientRect(), e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return r.width && r.top >= 0 && getComputedStyle(a).visibility === 'visible' && e && a.contains(e); }).length);
    const paikat = []; for (let y = alku; y < pituus; y += height * .6) paikat.push(y); paikat.push(pituus);
    for (const y of [...paikat, ...paikat.slice().reverse()]) {
      await p.evaluate(y => scrollTo({ top: y, behavior: 'instant' }), y); await p.waitForTimeout(y === alku ? 600 : 60);
      assert(await nakyy() >= 4, `${sivu} ${width} ${reducedMotion} y=${y | 0}: palkin linkkejä näkyvissä ${await nakyy()}`);
    }
    await p.close();
  }
  await b.close(); console.log('palkki ok');
})();
