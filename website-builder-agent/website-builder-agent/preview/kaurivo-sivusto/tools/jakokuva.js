// Jakokuva 1200 × 630 heron 3D-tabletista ja hyväksytystä otsikosta: node tools/jakokuva.js <kohde.jpg>  (palvelin: portti 8771, kansio preview/)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), n = await b.newPage({ viewport: { width: 1200, height: 630 } });
  await n.goto('http://localhost:8771/kaurivo-sivusto/tools/koe.html'); await n.waitForFunction(() => document.title === 'ok', null, { timeout: 60000 }); await n.evaluate(() => window.n.piirra(.42, { x: 721, y: 25, w: 408, h: 526 }));
  const nayttamo = (await n.screenshot()).toString('base64'), s = await b.newPage({ viewport: { width: 1200, height: 630 } }), logo = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8').match(/<a class="logo"[^>]*>(.*?)<\/a>/s)[1];
  await s.goto('http://localhost:8771/kaurivo-sivusto/tietosuoja.html');
  await s.setContent(`<base href="http://localhost:8771/kaurivo-sivusto/"><link rel="stylesheet" href="site.css"><style>
    body{margin:0;width:1200px;height:630px;overflow:hidden;background:url(data:image/png;base64,${nayttamo});color:var(--luu);position:relative}
    .logo{position:absolute;color:var(--luu);left:64px;top:52px;transform:scale(1.5);transform-origin:0 0}
    h1{position:absolute;left:64px;top:228px;width:640px;margin:0;font:700 118px/.92 var(--otsikko)}
    p{position:absolute;right:52px;bottom:18px;width:446px;margin:0;text-align:center;font:500 20px/1.3 var(--leipa);color:#dfe2e6}</style>
    <div class="logo">${logo}</div><h1>Tarvitseeko yrityksesi uudet verkkosivut?</h1><p>Havainnekuva, kuvitteellinen yritys</p>`); // jakokuva näkyy ilman sivua ja sen alalaidan mainintaa
  await s.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map(i => i.decode())); });
  await s.waitForTimeout(300); await s.screenshot({ path: process.argv[2], type: 'jpeg', quality: 86 }); await b.close();
})();
