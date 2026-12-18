// Renderöi heron julisteet (läpinäkyvä tausta) samalla kameralla kuin elävä 3D: node julisteet.js <img-kansio>
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  for (const [name, w, h, m] of [['poster-1440', 1300, 900, ''], ['poster-390', 700, 485, '&m']]) {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    await p.goto(`http://localhost:8771/kaurivo-viilto/vertailu/still.html?c=a&p=0&t${m}`);
    await p.waitForFunction(() => document.title === 'valmis', null, { timeout: 30000 });
    await p.waitForTimeout(300);
    await p.screenshot({ path: `${process.argv[2]}/${name}.png`, omitBackground: true });
    await p.close();
  }
  await b.close();
})();
