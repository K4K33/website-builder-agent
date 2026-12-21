// Kuvat heron vaiheista: node vaiheet.js <leveys> <korkeus> <kohde> [query]
const { chromium } = require('playwright');
(async () => {
  const [w, h, out, q = ''] = process.argv.slice(2);
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: +w, height: +h } });
  p.on('console', m => m.type() === 'error' && console.log('KONSOLI', m.text()));
  p.on('pageerror', e => console.log('VIRHE', e.message));
  await p.goto('http://localhost:8771/kaurivo-viilto/index.html' + q);
  await p.waitForFunction(() => document.documentElement.dataset.gl || location.search.includes('no3d'), null, { timeout: 20000 }).catch(() => console.log('gl ei valmis'));
  console.log('gl', await p.evaluate(() => document.documentElement.dataset.gl));
  const span = await p.evaluate(() => document.querySelector('.hero').offsetHeight - innerHeight);
  for (const f of [0, .12, .28, .45, .55, .66, .8, .95]) {
    await p.evaluate(y => scrollTo(0, y), Math.round(span * f)); await p.waitForTimeout(450);
    await p.screenshot({ path: `${out}/v${w}-${String(Math.round(f * 100)).padStart(2, '0')}.png` });
  }
  await b.close();
})();
