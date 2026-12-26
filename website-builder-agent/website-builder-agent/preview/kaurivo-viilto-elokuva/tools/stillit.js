// Renderöi konseptistillit: node stillit.js <kohdekansio>
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 1200, height: 750 }, deviceScaleFactor: 1 });
  p.on('console', m => m.type() === 'error' && console.log('KONSOLI', m.text()));
  p.on('pageerror', e => console.log('VIRHE', e.message));
  for (const [c, prog] of [['a', 0], ['a', 0.16], ['b', 0.16], ['c', 0.2]]) {
    await p.goto(`http://localhost:8771/kaurivo-viilto/vertailu/still.html?c=${c}&p=${prog}`);
    await p.waitForFunction(() => document.title === 'valmis', null, { timeout: 30000 });
    await p.waitForTimeout(300);
    await p.screenshot({ path: `${process.argv[2]}/konsepti-${c}-${Math.round(prog * 100)}.png` });
  }
  await b.close();
})();
