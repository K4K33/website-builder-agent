// Kaappaa Sirun vanha ja uusi sivu 3D-tekstuureiksi (DPR 2). Aja: node kaappaa.mjs <vanha.html> <uusi-url> <kohdekansio>
const { chromium } = require('playwright');
(async () => {
const [, , oldFile, newUrl, out] = process.argv;
const b = await chromium.launch();
for (const [name, url] of [['siru-vanha', 'file://' + oldFile], ['siru-uusi', newUrl]]) {
  const p = await b.newPage({ viewport: { width: 1100, height: 688 }, deviceScaleFactor: 2 });
  await p.goto(url); await p.waitForTimeout(1500);
  await p.screenshot({ path: `${out}/${name}.png` }); await p.close();
}
await b.close();
})();
