// Hinta on oikein jokaisessa ruudussa (omistaja 1.1.2027): vain sen ilmestyminen animoidaan. Myös ilman liikettä ja ilman JavaScriptiä.
// python3 -m http.server 8771 -d .. & node tools/hintatesti.js [390x660]
const { chromium } = require('playwright'), KOOT = (process.argv[2] || '390x660,360x560,1440x900,1366x768').split(','), SIVUT = ['index.html', 'hinnat.html'], OIKEAT = JSON.stringify(['990 €', '1 900–3 500 €']);
(async () => {
  const b = await chromium.launch(); let kaikki = true;
  await Promise.all(KOOT.flatMap(koko => SIVUT.flatMap(sivu => [{}, { reducedMotion: 'reduce' }, { javaScriptEnabled: false }].map(async tapa => {
    const [width, height] = koko.split('x').map(Number), p = await (await b.newContext({ viewport: { width, height }, ...tapa })).newPage(), nimi = Object.keys(tapa)[0] || 'liike', nahdyt = [], lue = async () => nahdyt.push(JSON.stringify(await p.locator('.hinta').allInnerTexts().then(t => t.map(x => x.replace(/\s+/g, ' ').trim()))));
    await p.goto('http://localhost:8771/kaurivo-sivusto/' + sivu); await lue();
    if (nimi === 'javaScriptEnabled') { for (const h of await p.locator('.hinta').all()) { await h.evaluate(e => e.scrollIntoView()); await p.waitForTimeout(1300); kaikki &&= await h.evaluate(e => getComputedStyle(e).clipPath === 'none'); await lue(); } } else {
      for (const suunta of [1, -1]) nahdyt.push(...await p.evaluate(suunta => new Promise(ok => { const s = new Set(), H = document.documentElement.scrollHeight - innerHeight; let y = suunta > 0 ? 0 : H; const f = () => { scrollTo({ top: y, behavior: 'instant' }); s.add(JSON.stringify([...document.querySelectorAll('.hinta')].map(e => e.innerText.replace(/\s+/g, ' ').trim()))); y += suunta * 40; y < 0 || y > H ? ok([...s]) : requestAnimationFrame(f); }; f(); }), suunta));
      for (const h of await p.locator('.hinta').all()) { await h.scrollIntoViewIfNeeded(); await p.waitForTimeout(900); kaikki &&= await h.evaluate(e => { let o = 1; for (let k = e; k; k = k.parentElement) o *= getComputedStyle(k).opacity; return o === 1; }); }
    }
    const eri = [...new Set(nahdyt)], hyva = eri.length === 1 && eri[0] === OIKEAT; kaikki &&= hyva; console.log(hyva ? 'PASS' : 'FAIL', koko, sivu, nimi, hyva ? '' : eri.join(' | ')); await p.context().close();
  }))));
  await b.close(); console.log(kaikki ? 'kaikki oikein' : 'VIKA'); process.exit(kaikki ? 0 : 1);
})();
