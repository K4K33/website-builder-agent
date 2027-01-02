// Kaappaa Sirun vanha ja uusi sivu 3D-tekstuureiksi (DPR 2). Aja: node kaappaa.mjs <vanha.html> <uusi-url> <kohdekansio>
const { chromium } = require('playwright');
// 2o: kuvaan ei polteta havainnekuvamerkintää; sivun figcaption kantaa sen (arvio 2j kohta 14). Demoja ei muuteta.
const hideMark = () => { const re = () => /\s*·?\s*havainnekuva( vanhentuneesta sivusta)?, kuvitteellinen yritys/i, w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), ns = [];
  while (w.nextNode()) if (re().test(w.currentNode.data)) ns.push(w.currentNode);
  ns.forEach(t => { const e = t.parentElement; if (!e.textContent.replace(re(), '').trim()) e.style.color = 'transparent'; else t.data = t.data.replace(re(), ''); }); };
(async () => {
const [, , oldFile, newUrl, out] = process.argv;
const b = await chromium.launch();
for (const [name, url] of [['siru-vanha', 'file://' + oldFile], ['siru-uusi', newUrl]]) {
  const p = await b.newPage({ viewport: { width: 1100, height: 688 }, deviceScaleFactor: 2 });
  await p.goto(url); await p.waitForTimeout(1500); await p.evaluate(hideMark);
  await p.screenshot({ path: `${out}/${name}.png` }); await p.close();
}
await b.close();
})();
