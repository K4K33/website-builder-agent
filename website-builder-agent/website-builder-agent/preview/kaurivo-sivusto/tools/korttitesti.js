// Palvelut-sivun kortit: vieritys tuo jokaisen vuorollaan keskelle ja takaisin, kortti esittäytyy kerran ja jää valmiiksi. Ilman liikettä kaikki ovat ruudukkona. node tools/korttitesti.js
const { chromium } = require('playwright'), assert = require('assert');
(async () => {
  const b = await chromium.launch();
  for (const [width, height, reducedMotion] of [[1728, 900], [1366, 768], [1140, 787], [912, 630], [390, 844], [360, 560], [844, 390], [1440, 900, 'reduce'], [390, 844, 'reduce']]) {
    const p = await b.newPage({ viewport: { width, height }, reducedMotion }), virheet = []; p.on('pageerror', e => virheet.push(e.message)); await p.goto('http://localhost:8771/kaurivo-sivusto/palvelut.html'); await p.waitForTimeout(600);
    const tila = () => p.evaluate(() => [...document.querySelectorAll('.kortti .sk')].map(e => { const r = e.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y, ala: r.bottom, w: r.width, nakyy: getComputedStyle(e).visibility === 'visible', varjo: +getComputedStyle(e.parentNode.querySelector('.varjo')).opacity, liikkeet: e.getAnimations({ subtree: true }).length, osat: [...e.querySelectorAll('.rivi,.valinta,.teksti,.paino')].map(x => { const s = getComputedStyle(x); return s.opacity + s.transform.replace('matrix(1, 0, 0, 1, 0, 0)', 'none'); }).join() }; }));
    if (reducedMotion) { const t = await tila(); assert(t.every(k => k.nakyy && !k.varjo && !k.liikkeet && k.w > 120 && k.x < width)); } else {
      const vie = k => p.evaluate(k => { const r = document.querySelector('.esittely').getBoundingClientRect(); scrollTo({ top: r.top + scrollY + k * (r.height - innerHeight), behavior: 'instant' }); }, k), KOHDAT = [0, 1, 2, 3, 4].map(i => .03 + .92 * i / 4); let lepo;
      for (const i of [0, 1, 2, 3, 4, 3, 2, 1, 0]) {
        const taas = lepo?.[i]; await vie(KOHDAT[i]); await p.waitForTimeout(taas ? 1200 : 1500); let t = await tila();
        const keski = (width >= 768 || height > 500) && height > 500 || width < 500 ? width / 2 : width * .72; assert(Math.abs(t[i].x - keski) < 3 && t[i].varjo < .01 && t[i].y > 60 && t[i].ala < height, `${width}x${height} kortti ${i} keskellä ${JSON.stringify(t[i])}`);
        assert(t.every((k, j) => j === i || k.varjo > .4 || !k.nakyy), 'muut himmeinä'); if (taas) assert(!t[i].liikkeet, 'esittely vain kerran'); else if (i) { assert(t[i].liikkeet >= 2, 'esittely alkaa'); await p.waitForTimeout(4200); t = await tila(); assert(!t[i].liikkeet && !/^0|,0/.test(t[i].osat), 'valmis'); } if (i === 4) lepo = [1, 1, 1, 1, 1];
      }
      assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), width);
    }
    assert.deepEqual(virheet, []); console.log('OK', width, height, reducedMotion || ''); await p.close();
  }
  await b.close();
})();
