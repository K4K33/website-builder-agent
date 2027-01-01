// Palvelut-sivun kortit: jokainen liikkuu näkyvissä ollessaan ja palaa samaan valmiiseen kuvaan; pysäytetty versio ei liiku. node tools/korttitesti.js [kuvien alku]
const { chromium } = require('playwright'), assert = require('assert');
(async () => {
  const b = await chromium.launch();
  for (const [nimi, o] of [['kone', { viewport: { width: 1728, height: 900 } }], ['lappari', { viewport: { width: 1366, height: 768 } }], ['puhelin', { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }], ['pysäytetty', { viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' }]]) {
    const p = await b.newPage(o), virheet = []; p.on('pageerror', e => virheet.push(e.message)); await p.goto('http://localhost:8771/kaurivo-sivusto/palvelut.html');
    const kortit = await p.locator('.kortti .sk:not(.vertaa)').all(); assert.equal(kortit.length, 4);
    for (const [i, k] of kortit.entries()) {
      await k.evaluate(e => e.scrollIntoView({ block: 'center', behavior: 'instant' })); await p.waitForFunction(e => [...e.querySelectorAll('img')].every(x => x.naturalWidth), await k.elementHandle()); await p.waitForTimeout(300);
      const n = await k.evaluate(e => e.getAnimations({ subtree: true }).length), kuva = async t => { await k.evaluate((e, t) => e.getAnimations({ subtree: true }).forEach(a => { a.pause(); a.currentTime = a.effect.getTiming().delay + t; }), t); return k.screenshot(process.argv[2] ? { path: `${process.argv[2]}-${nimi}-${i}-${t}.png` } : {}); };
      const tila = () => k.evaluate(e => JSON.stringify([...e.querySelectorAll('img')].map(x => { const s = getComputedStyle(x); return [s.opacity, s.transform, s.clipPath]; }))), kuvat = []; for (const t of [0, 800, 2000, 3000, 4480]) kuvat.push((await kuva(t)).toString('base64'));
      if (o.reducedMotion) assert(n === 0 && new Set(kuvat).size === 1); else { assert(n > 2, 'liikkeitä ' + n); assert(new Set(kuvat).size === 5, 'kuvat vaihtuvat'); await kuva(34999.9); const loppu = await tila(); await k.evaluate(e => e.getAnimations({ subtree: true }).forEach(a => a.cancel())); assert.equal(loppu.replace(/matrix\(1(\.0\d*)?, 0, 0, 1(\.0\d*)?, 0, 0\)/g, 'none').replace(/ 0% ([\d.]+%) 0px/g, ' 0px $1'), await tila(), 'loppu on valmis kuva'); }
    }
    await p.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); await p.waitForTimeout(300); assert.equal(await p.evaluate(() => document.getAnimations().filter(a => a.effect.target.closest('.kortti')).length), 0, 'pysähtyy poissa näkyvistä');
    assert.deepEqual(virheet, []); console.log('OK', nimi); await p.close();
  }
  await b.close();
})();
