// Koeruutu ennen 3D:tä (nayttamo.js, kaynnista): nopea laite saa 3D:n, liian hidas ja katkennut yhteys jäävät kuvaan, eikä taustavälilehti vie 3D:tä.
// python3 -m http.server 8771 -d .. & node tools/koeruutu.js
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); let ok = true;
  for (const [nimi, o, odotus] of [['nopea', {}, '3d'], ['hidas', { viive: 80 }, 'kuva'], ['yhteys katkeaa', { katko: true }, 'kuva'], ['avattu taustalle', { piilossa: true }, '3d'], ['piiloutuu mittauksen aikana', { piiloon: true }, '3d']]) {
    const p = await b.newPage({ viewport: { width: 390, height: 844 } }); p.on('pageerror', e => { ok = false; console.log('VIRHE', e.message); });
    await p.addInitScript(o => { if (top !== self) return;
      let piilossa = !!o.piilossa, n = 0; const G = WebGL2RenderingContext.prototype, aita = G.fenceSync, tila = G.getSyncParameter, st = setTimeout.bind(window);
      Object.defineProperty(document, 'hidden', { get: () => piilossa });
      window.setTimeout = (f, ms = 0, ...x) => st(f, piilossa ? Math.max(1000, ms) : ms, ...x); // selain hidastaa taustavälilehden ajastimet
      window.nakyviin = v => { piilossa = !v; document.dispatchEvent(new Event('visibilitychange')); };
      G.fenceSync = function (...x) { this.alku = performance.now(); if (o.katko) this.getExtension('WEBGL_lose_context').loseContext(); if (o.piiloon && !n++) nakyviin(false); return aita.apply(this, x); };
      G.getSyncParameter = function (...x) { return o.viive && performance.now() - this.alku < o.viive ? 0 : tila.apply(this, x); };
    }, o);
    await p.goto('http://localhost:8771/kaurivo-sivusto/index.html'); await p.waitForTimeout(o.piilossa ? 9000 : 3000); await p.evaluate(() => nakyviin(true));
    await p.waitForFunction(() => document.documentElement.dataset.hero, null, { timeout: 9000 }).catch(() => {}); await p.waitForTimeout(800);
    const tulos = await p.evaluate(() => document.documentElement.dataset.hero); ok &&= tulos === odotus; console.log(tulos === odotus ? 'PASS' : 'FAIL', nimi, tulos); await p.close();
  }
  await b.close(); process.exit(ok ? 0 : 1); })();
