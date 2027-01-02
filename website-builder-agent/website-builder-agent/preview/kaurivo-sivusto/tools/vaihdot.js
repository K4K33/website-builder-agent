// Vierityksen aikana joka ruudulla: tekstiä näkyy aina, eikä tabletti osu siihen. node tools/vaihdot.js <leveysxkorkeus> <kansio>
// Kulut: hidas alas, nopea ylös, hyppy loppuun ja takaisin.
const { chromium } = require('playwright');
(async () => {
  const [koko, out] = process.argv.slice(2), [w, h] = koko.split('x').map(Number);
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), s = await b.newPage({ viewport: { width: w, height: h } });
  s.on('pageerror', e => { console.log('VIRHE', e.message); process.exitCode = 1; });
  await s.goto('http://localhost:8771/kaurivo-sivusto/index.html?3d=1'); await s.waitForFunction(() => document.documentElement.dataset.hero === '3d', null, { timeout: 60000 });
  const r = await s.evaluate(async () => {
    const hero = document.querySelector('.hero'), L = hero.offsetHeight - innerHeight, r = { ruutuja: 0, tyhja: 0, osuma: 0, esim: [] };
    const katso = () => { const T = window.__hero.tabletti; let px = 0; r.ruutuja++;
      for (const t of document.querySelectorAll('.lava .t')) { const [y, , a = y] = t.style.clipPath.match(/-?[\d.]+(?=px)/g).map(Number), b = t.getBoundingClientRect(), y0 = b.top + Math.max(0, y), y1 = b.bottom - Math.max(0, a); if (y1 <= y0) continue; px += y1 - y0;
        if (T.y < y1 - 1 && T.y + T.h > y0 && T.x < b.right && T.x + T.w > b.left) { r.osuma++; r.esim.push([window.__hero.p.toFixed(3), t.textContent.trim().slice(0, 12), Math.round(y1 - T.y)].join(' ')); } }
      if (!(px >= 40)) { r.tyhja++; r.esim.push('tyhjä ' + window.__hero.p.toFixed(3)); } };
    const kulje = (a, z, ms) => new Promise(ok => { const t0 = performance.now(); const f = t => { const k = Math.min(1, Math.max(0, (t - t0) / ms)); scrollTo({ top: (a + (z - a) * k) * L, behavior: 'instant' }); if (window.__hero) katso(); k < 1 || window.__hero.liikkuu ? requestAnimationFrame(f) : ok(); }; requestAnimationFrame(f); });
    await kulje(0, 1, 9000); await kulje(1, 0, 3000); await kulje(0, 1, 1); await kulje(1, 0, 1); r.esim = r.esim.slice(0, 5); return r; });
  const ok = !r.tyhja && !r.osuma; console.log(koko, ok ? 'PASS' : 'FAIL', JSON.stringify(r)); if (!ok) process.exitCode = 1;
  if (out) for (const [i, q] of [[1, .16], [2, .83]]) { await s.evaluate(q => { const e = document.querySelector('.hero'); scrollTo({ top: q * (e.offsetHeight - innerHeight), behavior: 'instant' }); }, q); for (const n of [0, 1, 2, 3]) { await s.waitForTimeout(120); await s.screenshot({ path: `${out}/v${w}-${i}${n}.png` }); } }
  await b.close();
})();
