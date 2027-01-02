// Salonki Sirun demosivu tabletin näytölle: node tools/naytto.js <ulos.png> [leveys] [skaala]
// Sivun sisältö on demon omaa. Kaurivon ilmoituspalkki poistetaan (merkintä on herossa), ja päiväkohtaiset tekstit
// (tänään auki, päivämäärät) näytetään ilman päivää, jotta kuva ei vanhene.
const { chromium } = require('playwright');
(async () => {
  const [out, w = 480, k = 1024 / 480] = process.argv.slice(2), url = 'http://localhost:8771/kaurivo-viilto-elokuva/demot/siru.html';
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: +w, height: 672 }, deviceScaleFactor: +k });
  const today = (await (await p.request.get(url)).text()).match(/<p id="today"[^>]*>([^<]+)</)[1];
  await p.goto(url, { waitUntil: 'load' });
  await p.evaluate(async t => {
    document.querySelector('.fic').remove(); document.getElementById('today').textContent = t;
    const ti = [...document.querySelectorAll('#days .ch')].find(b => b.textContent.startsWith('Ti')); ti.click();
    document.querySelectorAll('#days .ch').forEach(b => b.firstChild.data = b.firstChild.data.slice(0, 2));
    const s = document.getElementById('sum'); s.textContent = s.textContent.replace(/ \d+\.\d+\./, '');
    const st = document.createElement('style'); st.textContent = '*{animation:none!important;transition:none!important}[data-xp]{opacity:1!important;transform:none!important;clip-path:none!important}html{scrollbar-width:none}'; document.head.append(st);
    document.querySelectorAll('img').forEach(i => i.loading = 'eager');
    await Promise.all([...document.images].map(i => i.decode())); await document.fonts.ready;
  }, today);
  await p.waitForTimeout(500);
  console.log(await p.evaluate(() => [document.documentElement.scrollHeight, ...[...document.querySelectorAll('main>section,footer')].map(s => (s.id || s.className) + '@' + Math.round(s.getBoundingClientRect().top + scrollY))]));
  await p.screenshot({ path: out, fullPage: true }); await b.close();
})();
