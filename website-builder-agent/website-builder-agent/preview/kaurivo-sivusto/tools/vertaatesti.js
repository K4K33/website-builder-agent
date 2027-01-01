// Palvelut-sivun ennen ja jälkeen -kortti: liike näkyy kerran, hiiri, kosketus ja näppäimet siirtävät rajaa, pysäytetty versio ei liiku itse. node tools/vertaatesti.js [osoite]
const { chromium } = require('playwright'), assert = require('assert'), url = (process.argv[2] || 'http://localhost:8771/kaurivo-sivusto') + '/palvelut.html';
(async () => {
  const b = await chromium.launch();
  for (const [nimi, o] of [['kone', { viewport: { width: 1728, height: 900 } }], ['puhelin', { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }], ['pysäytetty', { viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' }]]) {
    const c = await b.newContext(o), p = await c.newPage(), virheet = []; p.on('pageerror', e => virheet.push(e.message));
    await p.goto(url, { waitUntil: 'load' }); await p.waitForTimeout(400);
    const k = p.locator('.vertaa'), raja = () => k.evaluate(e => +getComputedStyle(e).getPropertyValue('--p')); await k.scrollIntoViewIfNeeded(); await k.evaluate(e => e.scrollIntoView({ block: 'center' }));
    const arvot = []; for (let i = 0; i < 50; i++) { arvot.push(await raja()); await p.waitForTimeout(100); }
    const ala = Math.min(...arvot), yla = Math.max(...arvot); console.log(nimi, 'itse', ala.toFixed(2), yla.toFixed(2), 'lopuksi', await raja());
    if (o.reducedMotion) assert(ala === .5 && yla === .5); else assert(ala < .2 && yla > .8 && Math.abs(await raja() - .5) < .01);
    if (process.env.KUVA) await k.screenshot({ path: `${process.env.KUVA}-${nimi}.png` });
    const r = await k.boundingBox(), y = r.y + r.height / 2, kohta = f => r.x + r.width * f;
    if (o.hasTouch) {
      const s = await c.newCDPSession(p), t = (type, x, yy = y) => s.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y: yy }] });
      await t('touchStart', kohta(.5)); for (let i = 1; i <= 8; i++) await t('touchMove', kohta(.5 + i * .035)); await t('touchEnd');
      const y0 = await p.evaluate(() => scrollY); assert(await raja() > .7, 'kosketus ' + await raja());
      await t('touchStart', kohta(.5)); for (let i = 1; i <= 8; i++) await t('touchMove', kohta(.5), y - i * 25); await t('touchEnd'); await p.waitForTimeout(300); assert(await p.evaluate(() => scrollY) > y0 + 80, 'pystyveto vierittää');
    } else {
      await p.mouse.move(kohta(.5), y); await p.mouse.down(); await p.mouse.move(kohta(.3), y, { steps: 5 }); await p.mouse.move(kohta(.2), y); await p.mouse.up();
      const kx = await k.evaluate(e => e.querySelector('.kahva').getBoundingClientRect().x + 1.5 - e.getBoundingClientRect().x); assert(Math.abs(kx - r.width * .2) < 4, `kahva seuraa hiirtä ${kx} ${r.width * .2}`);
      const e = await raja(); await p.keyboard.press('ArrowRight'); assert(await raja() > e, 'nuoli');
      if (process.env.KUVA) await k.screenshot({ path: `${process.env.KUVA}-${nimi}-vedetty.png` });
    }
    assert.deepStrictEqual(virheet, []); await c.close();
  }
  await b.close(); console.log('OK');
})();
