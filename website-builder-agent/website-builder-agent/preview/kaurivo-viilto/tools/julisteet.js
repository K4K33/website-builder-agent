// Renderöi heron julisteet (läpinäkyvä tausta) samalla kameralla kuin elävä 3D: node julisteet.js <img-kansio>
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const L = [['poster-1440', 1300, 900, '', 1], ['poster-2600', 1300, 900, '', 2], ['poster-390', 700, 485, '&m', 1]];
  for (const [name, w, h, m, dpr] of [...L, ...L.map(([n, ...r]) => [n.replace('poster-', 'poster-uusi-'), ...r])]) { // uusi = loppuasento p=1
    const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: dpr });
    await p.goto(`http://localhost:8771/kaurivo-viilto/vertailu/still.html?c=a&p=${name.includes('uusi') ? 1 : 0}&t&nocut${m}`); // juliste ilman viivaa (2o)
    await p.waitForFunction(() => document.title === 'valmis', null, { timeout: 30000 });
    await p.waitForTimeout(300);
    await p.screenshot({ path: `${process.argv[2]}/${name}.png`, omitBackground: true });
    await p.close();
  }
  await b.close();
})();
