// Työprosessin sivupyyhkäisy (omistaja 29.12.2026): vasemmalle seuraava vaihe, oikealle edellinen, sama vieritysasema ja alaviiva. Pystyvieritys, vino vieritys ja selaimen reunaele ennallaan.
// python3 -m http.server 8771 -d .. & node tools/pyyhkaisytesti.js [390x660,…]   Chromium: oikeat kosketukset (CDP). Muut selaimet: jäljitellyt tapahtumat, joten selaimen oma vieritys ei ole mukana.
const { chromium } = require('playwright'), KOOT = (process.argv[2] || '390x660,360x560,820x1180,660x390,1180x820').split(','), OSOITE = 'http://localhost:8771/kaurivo-sivusto/prosessi.html', NIMET = ['Kartoitus', 'Demo', 'Tarjous', 'Julkaisu'];
(async () => {
  const b = await chromium.launch(); let kaikki = true;
  await Promise.all(KOOT.map(async koko => {
    const [width, height] = koko.split('x').map(Number), ok = (n, e, x = '') => { kaikki &&= !!e; console.log(e ? 'PASS' : 'FAIL', koko, n + (e || !x ? '' : ': ' + x)); };
    const sivu = async osat => { const c = await b.newContext({ viewport: { width, height }, hasTouch: true, isMobile: !process.env.SELAIN }), p = await c.newPage(); p.on('pageerror', e => ok('virhe', false, e.message)); await Promise.all([p.waitForResponse(/pyyhkaisy\.js/), p.goto(OSOITE)]); await p.waitForTimeout(700);
    const d = await c.newCDPSession(p).catch(() => null), odota = ms => p.waitForTimeout(ms);
    await p.evaluate(() => { window.estetty = 0; for (const t of ['touchstart', 'touchmove', 'touchend']) addEventListener(t, e => { estetty += e.defaultPrevented; }); });
    const kosketa = (type, ...pisteet) => d ? d.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : pisteet.map(([x, y], id) => ({ x, y, id })) })
      : p.evaluate(([type, pisteet]) => { const l = pisteet.map(([clientX, clientY]) => ({ clientX, clientY })), e = new Event(type.toLowerCase(), { bubbles: true, cancelable: true }); Object.assign(e, { touches: type === 'touchEnd' ? [] : l, changedTouches: l }); document.querySelector('.otos').dispatchEvent(e); }, [type, pisteet]);
    const ele = async (x, y, dx, dy, ms = 160) => { const n = 10; await kosketa('touchStart', [x, y]); for (let i = 1; i <= n; i++) { await odota(ms / n); await kosketa('touchMove', [x + dx * i / n, y + dy * i / n]); } await kosketa('touchEnd', [x + dx, y + dy]); };
    const tila = () => p.evaluate(() => { const a = document.querySelector('.aika'), o = a.querySelector('.otos'), r = document.querySelector('.rata i').getBoundingClientRect(), R = document.querySelector('.rata').getBoundingClientRect(); return { y: scrollY, p: -a.getBoundingClientRect().top / (a.offsetHeight - o.offsetHeight), nyt: [...a.querySelectorAll('.vaihe.nyt h2')].map(e => e.textContent).join(), nakyvat: [...a.querySelectorAll('.vaihe')].filter(e => +getComputedStyle(e).opacity > .01).length, viiva: r.width / R.width, osat: [...document.querySelectorAll('.esineet .tarjous li, .esineet .tarjous strong')].filter(e => getComputedStyle(e).visibility !== 'hidden' && +getComputedStyle(e).opacity === 1).length, liike: document.getAnimations().length }; });
    const lepo = async () => { let ennen, nyt = await tila(), sama = 0; while (sama < 3) { await odota(150); ennen = nyt; nyt = await tila(); sama = ennen.y === nyt.y && ennen.nyt === nyt.nyt && nyt.nakyvat === 1 && !nyt.liike ? sama + 1 : 0; } return nyt; }; // sivu ja tekstit ovat pysähtyneet
    const alkuun = async k => { await p.evaluate(k => { const a = document.querySelector('.aika'), o = a.querySelector('.otos'); scrollTo({ top: scrollY + a.getBoundingClientRect().top + k * (a.offsetHeight - o.offsetHeight), behavior: 'instant' }); }, k); await odota(900); };
    const X = width / 2, Y = height * .6, D = Math.min(180, width * .4), KOHTA = [.05, .21, .67, .85]; let t, u; const kestot = [];
    const vaiheessa = (t, i) => t.nyt === NIMET[i] && t.nakyvat === 1 && Math.abs(t.p - KOHTA[i]) < .003 && Math.abs(t.viiva - i / 3) < .01, kerro = t => JSON.stringify(t);
    if (osat === 'pyyhkäisyt') {
    await alkuun(.03);
    for (const i of [1, 2, 3]) {
      await p.evaluate(k => { window.perilla = 0; document.querySelector('.otos').addEventListener('touchend', () => { const t0 = performance.now(), a = document.querySelector('.aika'), m = a.offsetHeight - a.firstElementChild.offsetHeight, katso = () => { if (Math.abs(-a.getBoundingClientRect().top / m - k) < .003) perilla = Math.round(performance.now() - t0); else requestAnimationFrame(katso); }; katso(); }, { once: true }); }, KOHTA[i]);
      await ele(X + D / 2, Y, -D, 8); t = await lepo(); kestot.push(await p.evaluate(() => perilla)); ok(`vasemmalle: ${NIMET[i]}, sama kohta ja alaviiva`, vaiheessa(t, i), kerro(t)); if (i === 2) { for (let k = 0; k < 20 && t.osat < 4; k++) { await odota(300); t = await tila(); } ok('tarjous kokoontuu valmiiksi ilman vieritystä', t.osat === 4 && t.p === (await tila()).p, kerro(t)); }
    }
    ok(`perillä ajoissa (${kestot.map(k => k + ' ms').join(', ')})`, kestot.every(k => k && k < (d ? 800 : 2500))); // muut selaimet piirtävät tällä koneella ilman näytönohjainta
    u = await tila(); await ele(X + D / 2, Y, -D, 0); await odota(900); t = await tila(); ok('viimeisestä ei eteenpäin', t.y === u.y && t.nyt === 'Julkaisu', kerro(t));
    for (const i of [2, 1, 0]) { await ele(X - D / 2, Y, D, -8); t = await lepo(); ok(`oikealle: ${NIMET[i]}`, vaiheessa(t, i), kerro(t)); }
    u = await tila(); await ele(X - D / 2, Y, D, 0); await odota(900); t = await tila(); ok('ensimmäisestä ei taaksepäin', t.y === u.y && t.nyt === 'Kartoitus', kerro(t));
    await ele(X + D / 2, Y, -D, 0, 90); await odota(120); await ele(X + D / 2, Y, -D, 0, 90); t = await lepo(); ok('kaksi nopeaa pyyhkäisyä: kaksi vaihetta', vaiheessa(t, 2), kerro(t));
    await ele(X + D / 2, Y, -D, 0, 90); await odota(200); u = await tila(); await kosketa('touchStart', [X, Y]); await odota(150); const v = await tila(); await odota(100); t = await tila(); await kosketa('touchEnd', [X, Y]); ok('kosketus pysäyttää kesken olevan vaihdon', u.p > .67 && u.p < .85 && Math.abs(t.y - v.y) < 1, kerro([u.p, v.p, t.p])); t = await lepo(); ok('napautuksen jälkeen vaihto menee loppuun', vaiheessa(t, 3), kerro(t));
    } else {
    // Ei pyyhkäisyjä: lyhyt, hidas, reunat, kaksi sormea
    await alkuun(.28); const ei = async (nimi, f) => { u = await tila(); await f(); await odota(700); t = await tila(); ok(nimi + ' ei vaihda vaihetta', t.nyt === u.nyt && Math.abs(t.y - u.y) < 2, kerro([u.y, t.y, t.nyt])); };
    await ei('lyhyt siirtymä', () => ele(X, Y, -40, 0)); await ei('hidas veto', () => ele(X + D / 2, Y, -D, 0, 1200)); await ei('vasemmasta reunasta alkava', () => ele(8, Y, D + 40, 0)); await ei('oikeasta reunasta alkava', () => ele(width - 8, Y, -D - 40, 0));
    await ei('kahden sormen ele', async () => { await kosketa('touchStart', [X - 30, Y], [X + 30, Y]); for (let i = 1; i <= 8; i++) { await odota(16); await kosketa('touchMove', [X - 30 - i * 9, Y], [X + 30 - i * 9, Y]); } await kosketa('touchEnd', [X - 102, Y], [X - 42, Y]); });
    if (d) { // selaimen oma pystyvieritys: suora, vino ja 45 astetta
      const pysty = async (nimi, dx, dy) => { await alkuun(.21); u = await tila(); await ele(X - dx / 2, height * .5 - dy / 2, dx, dy, 400); await odota(1500); t = await tila(); await odota(300); const w = await tila(); ok(`${nimi}: sivu vierii sormen mukana, ei pyyhkäisyä`, Math.sign(t.y - u.y) === -Math.sign(dy) && Math.abs(t.y - u.y) >= Math.abs(dy) * .5 && !KOHTA.some(k => k !== .21 && Math.abs(t.p - k) < .003) && Math.abs(t.y - w.y) < 1, kerro([dx, dy, u.y, t.y, t.p])); return t; }, L = height * .4;
      await pysty('pystyvieritys', 0, -L); await pysty('vino pystyvieritys 20°', -L * .36, -L); await pysty('vino pystyvieritys 35° ylös', L * .7, L); await pysty('45 astetta', -L * .8, -L * .8);
      await alkuun(.21); await ele(X + D / 2, Y, -D, 0); u = await lepo(); await ele(X, height * .7, 0, -100, 400); await odota(900); t = await tila(); ok('pyyhkäisyn jälkeen pystyvieritys jatkuu samasta kohdasta', t.y - u.y > 60 && t.y - u.y < 400, kerro([u.y, t.y]));
      await alkuun(.21); await ele(X + D / 2, Y, -D, 0, 90); await odota(150); await kosketa('touchStart', [X, height * .8]); for (let i = 1; i <= 12; i++) { await odota(25); await kosketa('touchMove', [X, height * .8 - i * height * .03]); } u = await tila(); await odota(150); await kosketa('touchEnd', [X, 0]); await odota(900); t = await tila(); ok('pystyvieritys kesken vaihdon: vaihto loppuu ja sivu seuraa sormea', Math.abs(t.y - u.y) < 60, kerro([u.y, t.y]));
    }
    }
    ok(osat + ': mitään selaimen elettä ei estetty', await p.evaluate(() => estetty) === 0); await c.close(); };
    await Promise.all([sivu('pyyhkäisyt'), sivu('muut eleet')]);
    const r = await b.newContext({ viewport: { width, height }, hasTouch: true, reducedMotion: 'reduce' }), q = await r.newPage(); await q.goto(OSOITE); await q.waitForTimeout(400); ok('vähennetty liike: kaikki vaiheet näkyvät allekkain', await q.evaluate(() => { const v = [...document.querySelectorAll('.vaihe')].map(e => e.getBoundingClientRect()); return v.length === 4 && v.every((r, i) => r.height > 100 && (!i || r.top >= v[i - 1].bottom)) && document.getAnimations().length === 0; })); await r.close();
  }));
  await b.close(); process.exit(kaikki ? 0 : 1);
})();
