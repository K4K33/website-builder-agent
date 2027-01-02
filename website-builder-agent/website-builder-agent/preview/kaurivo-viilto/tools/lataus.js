// Kuristettu ensilataus (150 ms RTT, 1,6 Mbit/s, CPU 4x): node lataus.js
const { chromium } = require('playwright');
const runs = [['K14 (kaurivo-claude)', 'kaurivo-claude/index.html', false], ['Viilto ilman 3D:tä', 'kaurivo-viilto/index.html?no3d', false], ['Viilto + 3D', 'kaurivo-viilto/index.html', true], ...['palvelut', 'prosessi', 'hinnat', 'yhteys', 'tietosuoja'].map(s => ['Viilto ' + s, 'kaurivo-viilto/' + s + '.html', false])];
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  for (const [vw, vh] of [[390, 844], [1440, 900]]) for (const [name, path, gl] of runs) {
    const ctx = await b.newContext({ viewport: { width: vw, height: vh } }); const p = await ctx.newPage();
    const c = await ctx.newCDPSession(p);
    await c.send('Network.enable'); await c.send('Network.setCacheDisabled', { cacheDisabled: true });
    await c.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 1.6e6 / 8, uploadThroughput: 750e3 / 8 });
    await c.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    let bytes = 0; c.on('Network.loadingFinished', e => bytes += e.encodedDataLength);
    await p.addInitScript(() => { window.__lcp = 0; new PerformanceObserver(l => { for (const e of l.getEntries()) window.__lcp = e.startTime; }).observe({ type: 'largest-contentful-paint', buffered: true }); });
    const t0 = Date.now();
    await p.goto('http://localhost:8771/' + path, { waitUntil: 'load', timeout: 90000 });
    const loadMs = Date.now() - t0, loadBytes = bytes;
    let glMs = '-';
    if (gl) { await p.waitForFunction(() => document.documentElement.dataset.gl, null, { timeout: 90000 }); glMs = Date.now() - t0; }
    await p.waitForTimeout(1500);
    const m = await p.evaluate(() => ({ fcp: Math.round(performance.getEntriesByName('first-contentful-paint')[0]?.startTime || 0), lcp: Math.round(window.__lcp) }));
    console.log(`${vw} | ${name} | FCP ${m.fcp} ms | LCP ${m.lcp} ms | load ${loadMs} ms, ${Math.round(loadBytes / 1024)} kB | 3D valmis ${glMs} ms | kaikki ${Math.round(bytes / 1024)} kB`);
    await ctx.close();
  }
  await b.close();
})();
