const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const [w, h] = process.argv[3].split('x').map(Number);
  const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
  await p.goto('http://localhost:8771/kaurivo-viilto-elokuva/demot/siru.html', { waitUntil: 'load' }); await p.waitForTimeout(2000);
  await p.screenshot({ path: process.argv[2] }); await b.close(); })();
