// Sirun demon ensinäkymä levyn näyttöön. node kaappaa-siru.js <ulos.png> <leveysxkorkeus>
// Kuvaan ei tule Kaurivon ilmoituspalkkia eikä päivästä riippuvaa aukiolotekstiä: tilalla on sivun oma staattinen aukiolorivi.
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const [w, h] = process.argv[3].split('x').map(Number);
  const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
  const url = 'http://localhost:8771/kaurivo-viilto-elokuva/demot/siru.html';
  const kiintea = (await (await p.request.get(url)).text()).match(/<p id="today"[^>]*>([^<]+)</)[1];
  await p.goto(url, { waitUntil: 'load' });
  await p.evaluate(t => { document.querySelector('.fic').remove(); document.getElementById('today').textContent = t; }, kiintea);
  await p.waitForTimeout(2000);
  const teksti = await p.evaluate(() => document.getElementById('koti').innerText);
  if (/Tänään/.test(teksti) || !/Havainnekuva, kuvitteellinen yritys/.test(teksti)) throw new Error('väärä teksti: ' + teksti);
  await p.screenshot({ path: process.argv[2] }); await b.close(); })();
