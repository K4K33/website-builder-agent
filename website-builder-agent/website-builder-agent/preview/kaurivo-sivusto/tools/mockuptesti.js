// Mockupit eivät riipu laitteen fonteista eivätkä asennosta: kehyksissä ei ole tekstiä HTML:nä, kuvat ovat oikeissa mitoissaan, tarjouspaperin omat tekstit mahtuvat myös varafontilla (fonttihaut estetään),
// ja jokaisessa vaiheessa laite on kokonaan ruudulla, riittävän iso ja irti tekstistä.
// python3 -m http.server 8771 -d .. & node tools/mockuptesti.js [390x660,…]
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); let ok = true;
  await Promise.all((process.argv[2] || '390x660,360x560,820x1180,660x390,560x360').split(',').map(async koko => {
    const [width, height] = koko.split('x').map(Number), c = await b.newContext({ viewport: { width, height } }); await c.route(/\.woff2?$/, r => r.abort());
    for (const sivu of ['prosessi', 'palvelut']) {
      const p = await c.newPage(); await p.goto(`http://localhost:8771/kaurivo-sivusto/${sivu}.html`); await p.waitForFunction(() => document.documentElement.classList.contains('ladattu'));
      const viat = [], [osa, esine, teksti, kohdat] = sivu === 'prosessi' ? ['.aika', '.esineet>*', '.vaihe.nyt', [.05, .33, .72, .95]] : ['.esittely', '.kortti .sk', '.selite.nyt', [.03, .265, .97]];
      for (const [i, k] of kohdat.entries()) {
        await p.evaluate(([o, k]) => { const r = document.querySelector(o).getBoundingClientRect(); scrollTo(0, r.top + scrollY + k * (r.height - innerHeight)); }, [osa, k]); await p.waitForTimeout(k === .72 ? 4500 : 1500);
        viat.push(...await p.evaluate(([esine, teksti, i, sivu]) => {
          const n = document.querySelectorAll(esine), e = n[sivu === 'prosessi' ? i : [0, 1, n.length - 1][i]], r = e.getBoundingClientRect(), v = [], nimi = `${sivu} ${i + 1}`;
          if (r.width < 110 || r.width * r.height < innerWidth * innerHeight * .055) v.push(`${nimi}: laite pieni ${Math.round(r.width)}x${Math.round(r.height)}`);
          if (r.left < -2 || r.right > innerWidth + 2 || r.top < 60 || r.bottom > innerHeight + 2) v.push(`${nimi}: laite ei ole kokonaan ruudulla ${[r.left, r.top, r.right, r.bottom].map(Math.round)}`);
          for (const t of document.querySelectorAll(teksti + '>:is(h2,h3,p)')) { const a = document.createRange(); a.selectNodeContents(t); for (const x of a.getClientRects()) if (x.width && Math.min(x.right, r.right) - Math.max(x.left, r.left) > 2 && Math.min(x.bottom, r.bottom) - Math.max(x.top, r.top) > 2) { v.push(`${nimi}: laite tekstin päällä (${t.textContent.slice(0, 20)})`); break; } }
          return v;
        }, [esine, teksti, i, sivu]));
      }
      await p.waitForFunction(() => !document.querySelector('[data-demo-frame] [data-src]'), null, { timeout: 15000 });
      viat.push(...await p.evaluate(() => {
        const v = [], kehykset = [...document.querySelectorAll('[data-demo-frame]')]; if (!kehykset.length) v.push('ei mockupeja');
        for (const k of kehykset) { const w = document.createTreeWalker(k, 4); for (let n; (n = w.nextNode());) if (n.data.trim() && !n.parentNode.closest('noscript,.vertaa b')) v.push('teksti kehyksessä: ' + n.data.trim()); }
        for (const i of document.querySelectorAll('[data-demo-frame] img')) { const s = i.naturalWidth / i.naturalHeight, a = i.getAttribute('width') / i.getAttribute('height'); if (!(Math.abs(s / a - 1) < .01)) v.push(`mitat eivät täsmää: ${i.src} ${i.naturalWidth}x${i.naturalHeight}`); }
        const t = document.querySelector('.tarjous'); if (t) { const k = t.offsetWidth; for (const e of t.querySelectorAll('.otsake>*,li>span,strong')) if (!e.offsetWidth || e.offsetWidth > k - 12) v.push(`ei mahdu paperille: ${e.textContent} ${e.offsetWidth} > ${k}`); }
        return v;
      }));
      ok &&= !viat.length; console.log(viat.length ? 'FAIL' : 'PASS', koko, sivu, viat.join('; ')); await p.close();
    }
  }));
  await b.close(); process.exit(ok ? 0 : 1);
})();
