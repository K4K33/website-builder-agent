// Ensilataus ≤ 100 kt, 3D ≤ 500 kt ja järjestys (3D vasta pysäytyskuvan ja latauksen jälkeen). Mobiiliverkko 1,6 Mbit/s, 150 ms.
// python3 tools/lataus.py 8773 & node tools/lataus.js
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); let ok = true;
  await Promise.all([['liike', '?3d=1', 390, 3], ['kuva 1x', '?kuva=1', 390, 1], ['kuva 3x', '?kuva=1', 390, 3], ['kuva leveä 2x', '?kuva=1', 1440, 2]].map(async ([n, q, w, k]) => {
    const c = await b.newContext({ viewport: { width: w, height: 844 }, deviceScaleFactor: k }), p = await c.newPage(), d = await c.newCDPSession(p); await d.send('Network.enable'); await d.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 2e5, uploadThroughput: 1e5 });
    const r = {}, koot = []; let t0, load = 0; d.on('Network.requestWillBeSent', e => { t0 ??= e.timestamp; r[e.requestId] = { u: e.request.url.split('/').pop(), a: e.timestamp - t0 }; }); d.on('Network.loadingFinished', e => koot.push({ ...r[e.requestId], kt: e.encodedDataLength / 1000, l: e.timestamp - t0 })); d.on('Page.loadEventFired', e => load = e.timestamp - t0); await d.send('Page.enable');
    await p.goto('http://localhost:8773/kaurivo-tabletti/index.html' + q); if (n === 'liike') await p.waitForFunction(() => document.documentElement.dataset.hero, null, { timeout: 60000 }); else await p.waitForTimeout(1500);
    const tila = await p.evaluate(() => document.documentElement.dataset.hero), valmis = await p.evaluate(() => performance.now() / 1000), alku = koot.filter(x => x.a <= load), loput = koot.filter(x => x.a > load), s = a => a.reduce((x, y) => x + y.kt, 0);
    const pass = s(alku) <= 100 && s(loput) <= 500 && !alku.some(x => /three|siru|nayttamo/.test(x.u)); ok &&= pass;
    console.log(pass ? 'PASS' : 'FAIL', n, 'ensilataus', s(alku).toFixed(1), 'kt, load', load.toFixed(2), 's; 3D', s(loput).toFixed(1), 'kt', tila || '', n === 'liike' ? 'valmis ' + valmis.toFixed(1) + ' s' : ''); if (n === 'liike') console.log(koot.map(x => `${x.u} ${x.kt.toFixed(1)}`).join(', ')); }));
  await b.close(); process.exit(ok ? 0 : 1); })();
