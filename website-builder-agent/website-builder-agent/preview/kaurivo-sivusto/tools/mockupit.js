// Mockupit valmiiksi kuviksi (img/mockup/): teksti ei voi rivittyä, vaihtaa fonttia eikä asettua eri tavalla eri laitteilla. Lähde: tools/mockupit.html.
// python3 -m http.server 8771 -d .. & node tools/mockupit.js <väliaikaiskansio> [nimi]
const { chromium } = require('playwright'), { execFileSync } = require('child_process'), fs = require('fs'), path = require('path');
(async () => {
  const tmp = process.argv[2], ulos = path.join(__dirname, '../img/mockup'), b = await chromium.launch(), p = await b.newPage({ viewport: { width: 500, height: 900 }, deviceScaleFactor: 3 }); fs.mkdirSync(ulos, { recursive: true });
  await p.goto('http://localhost:8771/kaurivo-sivusto/tools/mockupit.html');
  const viat = await p.evaluate(async () => { // väärä fontti tai rivittynyt teksti ei päädy kuvaan
    await document.fonts.ready; await Promise.all([...document.images].map(i => i.decode())); const viat = [...document.fonts].filter(f => f.status !== 'loaded').map(f => 'fontti puuttuu: ' + f.family), r = document.createRange(), w = document.createTreeWalker(document.body, 4);
    for (let n; (n = w.nextNode());) { if (!n.data.trim()) continue; r.selectNodeContents(n); const k = n.parentNode.closest('[data-kuva]').getBoundingClientRect(), l = r.getBoundingClientRect(); if (r.getClientRects().length > 1 || l.left < k.left || l.right > k.right || l.bottom > k.bottom + 1) viat.push('ei mahdu: ' + n.data); }
    return viat;
  });
  if (viat.length) { console.log(viat.join('\n')); process.exit(1); }
  for (const e of await p.$$('[data-kuva]')) {
    const nimi = await e.getAttribute('data-kuva'), tarkka = await e.getAttribute('data-tarkka') !== null; if (process.argv[3] && nimi !== process.argv[3]) continue;
    await e.screenshot({ path: `${tmp}/${nimi}.png`, omitBackground: true });
    execFileSync('python3', ['-c', `from PIL import Image\ni=Image.open('${tmp}/${nimi}.png'); i=i if i.getextrema()[-1][0]<255 else i.convert('RGB'); print('${nimi}',*i.size); i.save('${ulos}/${nimi}.webp',${tarkka ? 'lossless=True,quality=100' : 'quality=82'},method=6)`], { stdio: 'inherit' }); console.log('  ', fs.statSync(`${ulos}/${nimi}.webp`).size);
  }
  await b.close();
})();
