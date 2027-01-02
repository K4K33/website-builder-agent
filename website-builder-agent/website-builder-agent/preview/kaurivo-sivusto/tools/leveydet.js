// Rivien leveydet New Title -fontilla kirjainkokoa kohti: node tools/leveydet.js > tools/leveydet.tsv
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(), p = await b.newPage(); await p.goto('http://localhost:8771/kaurivo-sivusto/index.html?kuva');
  console.log(await p.evaluate(async () => { await document.fonts.load('700 1000px NewTitle'); const c = document.createElement('canvas').getContext('2d'); c.font = '700 1000px NewTitle';
    return ['Yrityssivu', 'Laajempi', 'sivusto', 'Vanhan sivun', 'uudistus', 'Ylläpito', 'Kartoitus', 'Demo', 'Tarjous', 'Julkaisu'].map(r => r + '\t' + (c.measureText(r).width / 1000).toFixed(3)).join('\n'); })); await b.close(); })();
