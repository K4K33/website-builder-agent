// Paluu esimerkkisivuilta (omistaja 1.1.2027): sama sivu ja sama kohta, vaikka demossa on liikuttu, ladattu uudelleen tai käytetty selaimen takaisin-painiketta. Suoraan tulleen linkki vie etusivulle.
// Linkki näkyy koko ajan eikä ole tekstin tai painikkeen päällä. node tools/paluutesti.js [390x660,…] [vähennetty]
const { chromium } = require('playwright'), KOOT = (process.argv[2] || '390x660,1440x900').split(','), reducedMotion = process.argv[3] ? 'reduce' : 'no-preference', O = 'http://localhost:8771/kaurivo-sivusto/';
const MISTA = [['index.html', 'kuura'], ['index.html', 'sauma'], ['palvelut.html', 'siru'], ['palvelut.html', 'sauma'], ['hinnat.html', 'kuura']];
(async () => {
  const b = await chromium.launch(); let kaikki = true;
  await Promise.all(KOOT.flatMap(koko => MISTA.map(async ([sivu, demo]) => {
    const [width, height] = koko.split('x').map(Number), ok = (n, e, x = '') => { kaikki &&= !!e; console.log(e ? 'PASS' : 'FAIL', koko, sivu, demo, n + (e ? '' : ': ' + x)); };
    const c = await b.newContext({ viewport: { width, height }, reducedMotion }), p = await c.newPage(); p.on('pageerror', e => ok('virhe', false, e.message));
    const tila = () => p.evaluate(() => [location.pathname.split('/').pop() + location.hash, Math.round(scrollY)]), odota = n => p.waitForURL('**/' + n + '*').then(() => p.waitForTimeout(900));
    const linkki = p.locator(`main a[href^="demot/${demo}"]`).first(), lahde = async () => { await linkki.evaluate(e => scrollTo({ top: e.getBoundingClientRect().top + scrollY - innerHeight * .7, behavior: 'instant' })); await p.waitForTimeout(1500); const t = await tila(); await linkki.click(); await odota(demo + '.html'); return t; };
    await p.goto(O + sivu); await p.waitForFunction(() => document.documentElement.classList.contains('ladattu')); await p.waitForTimeout(800);
    const sama = async (n, t0) => { await odota(sivu); const t = await tila(); ok(n, t[0] === t0[0] && Math.abs(t[1] - t0[1]) <= 2, `${t} ≠ ${t0}`); };
    let t0 = await lahde(); const ankkurit = p.locator('.ft nav a, footer nav a'), takaisin = p.getByRole('link', { name: 'Takaisin Kaurivoon' });
    for (const i of [0, 1, 1, 0]) { await ankkurit.nth(i).click(); await p.waitForTimeout(150); } await p.goBack(); await p.waitForTimeout(150); await p.reload(); await p.waitForTimeout(300); await ankkurit.nth(1).click(); await p.mouse.wheel(0, -600); await p.waitForTimeout(300);
    await takaisin.click(); await sama('linkki palauttaa samaan kohtaan, kun demossa on liikuttu', t0);
    t0 = await lahde(); await takaisin.click(); await sama('linkki palauttaa heti', t0);
    t0 = await lahde(); await p.goBack(); await sama('selaimen takaisin-painike palauttaa samaan kohtaan', t0);
    await p.goForward(); await odota(demo + '.html'); await takaisin.click(); await sama('eteenpäin ja linkki', t0);
    t0 = await lahde(); await takaisin.focus(); await p.keyboard.press('Enter'); await sama('näppäimistöllä', t0);
    await p.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); await p.waitForTimeout(200); await p.reload(); await p.waitForTimeout(900); ok('uudelleenlataus ei hyppää vanhaan kohtaan', (await tila())[1] < 5, await tila());

    const s = await (await b.newContext({ viewport: { width, height }, reducedMotion })).newPage(); await s.goto(O + `demot/${demo}.html`); await s.waitForTimeout(1200);
    const r = await s.evaluate(async () => {
      const a = document.querySelector('.fic a'), viat = [], k = a.getBoundingClientRect(), ruutu = () => new Promise(r => requestAnimationFrame(() => setTimeout(r, 60))), leikkaa = q => q.width && q.left < k.right && q.right > k.left && q.top < k.bottom && q.bottom > k.top;
      if (k.height < 44 || k.right > innerWidth) viat.push('koko ' + k.height); if (document.documentElement.scrollWidth > innerWidth) viat.push('vaakavieritys');
      const w = document.createTreeWalker(document.querySelector('main'), NodeFilter.SHOW_TEXT), v = document.createRange(); while (w.nextNode()) if (w.currentNode.data.trim()) { v.selectNodeContents(w.currentNode); for (const { left, right, top, bottom, width, height } of v.getClientRects()) if (leikkaa({ left, right, top: top + height * .2, bottom, width })) /* fontin laatikko on kirjaimia korkeampi */ viat.push('alussa päällä: ' + w.currentNode.data.trim().slice(0, 30)); }
      for (let y = 0; y <= document.documentElement.scrollHeight - innerHeight; y += innerHeight * .6) { scrollTo({ top: y, behavior: 'instant' }); await ruutu(); if (document.elementFromPoint((k.left + k.right) / 2, (k.top + k.bottom) / 2) !== a || a.getBoundingClientRect().top !== k.top) viat.push('ei näy kohdassa ' + Math.round(y)); }
      for (const e of [...document.querySelectorAll('main :is(a,button,input,select,textarea),footer a,.ft a')].reverse()) { e.focus(); const q = e.getBoundingClientRect(); if (e.offsetParent && q.height > 1 && document.activeElement === e && !e.matches('.hd,[role=slider]') && q.top < k.bottom - 1 && q.top + scrollY > k.bottom) viat.push('kohdistus linkin alla: ' + (e.textContent.trim() || e.name || e.id).slice(0, 20) + ' ' + Math.round(q.top)); }
      return viat;
    });
    ok('linkki näkyy koko matkan eikä ole minkään päällä', !r.length, r.join('; '));
    await s.getByRole('link', { name: 'Takaisin Kaurivoon' }).click(); await s.waitForURL('**/index.html'); ok('suoraan tullut pääsee etusivulle', true); await s.context().close(); await c.close();
  })));
  await b.close(); process.exit(kaikki ? 0 : 1);
})();
