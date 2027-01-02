// node tools/merkinnat.js : jokainen havainnekuvamerkintä (.mark) näkyy kävijälle, kun sen kohdalle vieritetään: merkinnän poisto muuttaa ruudun pikseleitä.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); let bad = 0;
  await Promise.all(['liike', 'static', 'nojs'].map(async mode => {
    for (const [w, h] of [[390, 844], [768, 1024], [1440, 900]]) for (const f of ['index', 'palvelut', 'prosessi', 'hinnat', 'yhteys']) {
      const x = await b.newContext({ viewport: { width: w, height: h }, reducedMotion: mode === 'static' ? 'reduce' : 'no-preference', javaScriptEnabled: mode !== 'nojs' });
      const p = await x.newPage(); await p.goto(`http://localhost:8771/kaurivo-viilto-elokuva/${f}.html`);
      for (const m of await p.locator('main .mark').all()) {
        const s = m; await s.evaluate(e => e.scrollIntoView({ block: 'center' })); await p.waitForTimeout(1700);
        const r = await s.boundingBox(); if (!r) { bad++; console.log('FAIL ei laatikkoa', mode, w, f); continue; }
        const clip = { x: Math.max(0, r.x), y: r.y, width: Math.min(r.width, w - Math.max(0, r.x)), height: r.height };
        const a = await p.screenshot({ clip }); await s.evaluate(e => { e.style.visibility = 'hidden'; }); const c = await p.screenshot({ clip });
        await s.evaluate(e => { e.style.visibility = ''; });
        const ok = !a.equals(c); if (!ok) bad++; console.log(ok ? 'PASS' : 'FAIL', mode, w, f, (await s.textContent()).trim().slice(0, 40));
      }
      await x.close();
    }
  }));
  await b.close(); console.log(bad ? 'FAIL ' + bad : 'KAIKKI PASS'); process.exit(bad ? 1 : 0);
})();
