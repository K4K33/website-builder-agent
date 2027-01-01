// Etusivun loppu (omistaja 1.1.2027): nimi ja vapaa ala näkyvät tabletilla kirjoittaessa ilman sivupohjaa tai kuvia, pitkät mahtuvat, ja ne siirtyvät lomakkeeseen vain välilehden muistissa.
// Puhelimen näppäimistö ei peitä näyttöä (visualViewport on jäljitelty: oikeaa näppäimistöä ei voi avata täällä). Lisäksi vähennetty liike ja sivu ilman JavaScriptiä.
// python3 -m http.server 8771 -d .. & node tools/nimitesti.js [390x660,…] [3d]
const { chromium } = require('playwright'), KOOT = (process.argv[2] || '390x660,360x560,820x1180,660x390,1180x820').split(','), kolme = process.argv[3] === '3d', OSOITE = 'http://localhost:8771/kaurivo-sivusto/';
const NIMET = ['Oy', 'Ravintola Meri', 'Kiinteistönhuoltopalveluyhtiö Virtanen', 'Etelä-Pohjanmaan Kylpyhuone- ja Saunaremontit Virtanen & Pojat Osakeyhtiö Vaasa', 'W'.repeat(80), 'ÅÄÖ Čafé 寿司'], ALAT = ['LVI', 'Koirahoitola', 'Eläinten hieronta, kuntoutus ja uimakoulu Pohjois-Karjalassa', 'M'.repeat(60)], LAUSE = 'Teemme demon juuri sinun alasi mukaan.';
const alkuun = kolme => { // näppäimistön jäljitelmä: window.nappaimisto(korkeus)
  const v = window.vv = Object.assign(new EventTarget(), { offsetTop: 0, offsetLeft: 0, pageLeft: 0, scale: 1 }); let kiinni = 0;
  for (const [k, f] of [['width', () => innerWidth], ['height', () => innerHeight - kiinni], ['pageTop', () => scrollY]]) Object.defineProperty(v, k, { get: f });
  Object.defineProperty(window, 'visualViewport', { value: v }); window.nappaimisto = h => { kiinni = h; v.dispatchEvent(new Event('resize')); };
  if (!kolme) { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...x) { return /webgl/.test(t) ? null : g.call(this, t, ...x); }; }
};
(async () => {
  const b = await chromium.launch({ args: kolme ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] : [] }); let kaikki = true;
  await Promise.all(KOOT.map(async koko => {
    const [width, height] = koko.split('x').map(Number), ok = (n, e, x) => { kaikki &&= !!e; console.log(e ? 'PASS' : 'FAIL', koko, n + (x === undefined || e && x === '' ? '' : ': ' + x)); }, ulos = [];
    const avaa = async (muuta, haku = kolme ? '?3d' : '') => {
      const c = await b.newContext({ viewport: { width, height }, ...muuta }), p = await c.newPage(); p.on('pageerror', e => ok('virhe', false, e.message)); p.on('request', r => { if (r.method() !== 'GET' || !/^(http:\/\/localhost|data:|blob:)/.test(r.url()) || /[?#]./.test(r.url()) && !r.url().endsWith(haku)) ulos.push(r.method() + ' ' + r.url()); });
      if (muuta?.javaScriptEnabled !== false) { await c.addInitScript(alkuun, kolme); await p.goto(OSOITE + 'index.html' + haku); await p.waitForSelector('#oma', { state: 'attached' }); if (kolme) await p.waitForFunction(() => document.documentElement.classList.contains('kolme'), null, { timeout: 60000 }); } else await p.goto(OSOITE + 'index.html');
      p.alas = async () => { await p.evaluate(() => { const o = document.querySelector('.oma').getBoundingClientRect(), l = document.querySelector('.loppu').getBoundingClientRect(), r = document.querySelector('.alue').getBoundingClientRect().left > o.right; scrollTo(0, scrollY + (r ? l.top : o.top - document.querySelector('.bar').offsetHeight - 8)); }); await p.waitForTimeout(1300); };
      p.tila = () => p.evaluate(() => { // tekstien omat paikat: tabletti on vinossa, joten ruudun mitat menisivät ristiin
        const q = s => document.querySelector(s), n = q('.naytto'), osa = s => { const e = q(s), b = e.firstChild, c = getComputedStyle(e), m = new DOMMatrix(getComputedStyle(b).transform); return { teksti: b.textContent, mahtuu: b.scrollWidth <= b.clientWidth && b.offsetHeight <= e.clientHeight, ala: e.offsetTop + e.offsetHeight - parseFloat(c.paddingBottom), yla: e.offsetTop + parseFloat(c.paddingTop), koko: parseFloat(c.fontSize) / n.clientWidth * 100, esilla: Math.abs(m.f) < 1 }; };
        return { iso: osa('.n-iso'), nimi: osa('.n-nimi'), ala: osa('.n-ala'), lause: osa('.n-lause'), sisalla: osa('.n-lause').ala <= n.clientHeight, kuvia: n.querySelectorAll('img,svg,button,input').length, liikkeet: document.getAnimations().filter(a => n.contains(a.effect?.target)).length, korkeus: q('.loppu').offsetHeight, leveys: document.documentElement.scrollWidth - innerWidth, demo: sessionStorage.demo };
      });
      return p;
    };
    let p = await avaa(); await p.alas(); let t = await p.tila(); const korkeus = t.korkeus, kentta = p.getByRole('textbox', { name: 'Yrityksesi nimi', exact: true }), ala = p.getByRole('textbox', { name: 'Mikä alasi on?', exact: true });
    ok('kaksi aina näkyvää kenttää, ei valintoja eikä ehdotuksia', await kentta.isVisible() && await ala.isVisible() && await p.locator('.loppu :is(input,button,select,datalist,[role=radiogroup])').count() === 2 && await ala.getAttribute('maxlength') === '60' && !await ala.getAttribute('placeholder') && !await ala.getAttribute('list'));
    ok('ala on nimen alla', await p.evaluate(() => document.querySelector('#ala').getBoundingClientRect().top > document.querySelector('#oma').getBoundingClientRect().bottom));
    ok('tyhjänä vain lause isona, ei kuvia', t.iso.teksti === LAUSE && t.iso.esilla && t.iso.mahtuu && !t.nimi.teksti && !t.ala.teksti && !t.lause.esilla && !t.kuvia, JSON.stringify(t));
    const kirjaimet = []; for (const m of 'Kuura') { await kentta.press(m); kirjaimet.push((await p.tila()).nimi.teksti); } ok('nimi ilmestyy kirjain kerrallaan', kirjaimet.join() === 'K,Ku,Kuu,Kuur,Kuura', kirjaimet.join());
    await ala.click(); await p.keyboard.type('koirahoitola'); await p.waitForTimeout(1000); t = await p.tila(); ok('ala näkyy nimen alla pienempänä, lause alareunassa', t.ala.teksti === 'Koirahoitola' && t.nimi.esilla && t.ala.esilla && t.lause.esilla && !t.iso.esilla && t.nimi.ala <= t.ala.yla && t.nimi.koko > t.ala.koko * 1.4 && !t.liikkeet, JSON.stringify(t));
    const eivat = []; for (const n of ['', ...NIMET]) for (const a of ['', ...ALAT]) { if (!n && !a) continue; await kentta.fill(n); await ala.fill(a); t = await p.tila();
      if (t.nimi.teksti !== n || t.ala.teksti !== a || n && (!t.nimi.mahtuu || t.nimi.koko < (/W{9}/.test(n) ? 2.5 : 6.7)) || a && (!t.ala.mahtuu || t.ala.koko < (/M{9}/.test(a) ? 1.5 : 4.2)) || n && a && t.nimi.ala > t.ala.yla || t[a ? 'ala' : 'nimi'].ala > t.lause.yla || !t.sisalla || t.korkeus !== korkeus || t.leveys > 0) eivat.push(`${n.slice(0, 10)}/${a.slice(0, 8)} ${JSON.stringify(t)}`); }
    ok('lyhyet ja pitkät nimet ja alat mahtuvat päällekkäin menemättä, asettelu ei muutu', !eivat.length, eivat.slice(0, 2).join('; '));
    await kentta.fill('   '); await ala.fill(' '); await p.waitForTimeout(900); t = await p.tila(); ok('pelkät välilyönnit = tyhjä', t.iso.esilla && !t.lause.esilla && !t.nimi.teksti);
    // Näppäimistö: noin 45 % pystyruudusta, vaakatasossa yli puolet. Molemmissa kentissä sama tabletti.
    const h = Math.round(height > width ? Math.min(400, height * .47) : height * .55), paikat = s => p.evaluate(s => { const r = s => { const { left, right, top, bottom } = document.querySelector(s).getBoundingClientRect(); return [left, top, right, bottom].map(Math.round); }; return { k: r(s), n: r('.naytto'), ala: vv.height, bar: getComputedStyle(document.querySelector('.bar')).visibility, valikko: r('.bar')[3], muunnos: document.querySelector('.kehys').style.transform }; }, s);
    await kentta.fill('Virtasen Tassut & Poika'); await ala.fill('koirahoitola'); await kentta.focus(); await p.evaluate(h => nappaimisto(h), h); await p.waitForTimeout(1500);
    for (const s of ['#oma', '#ala']) { const m = await paikat(s), [x1, y1, x2, y2] = m.n, vieressa = x1 >= m.k[2], alin = (await paikat('#ala')).k[3];
      ok(`näppäimistö auki, ${s}: kenttä ja koko tabletti näkyvät irti toisistaan`, y1 >= 0 && y2 <= m.ala && x1 >= 0 && x2 <= width && m.k[1] >= 0 && m.k[3] <= m.ala && (vieressa || y1 >= alin) && (y2 - y1) > m.ala * .3 && m.bar === 'hidden', JSON.stringify([m, alin]));
      await p.keyboard.press('Enter'); await p.waitForTimeout(900); ok(s === '#oma' ? 'rivinvaihto vie nimestä alaan' : 'rivinvaihto alassa sulkee näppäimistön', await p.evaluate(() => document.activeElement.id) === (s === '#oma' ? 'ala' : '')); }
    await p.evaluate(() => nappaimisto(0)); await p.waitForTimeout(1400); const m = await paikat('#oma'); ok('näppäimistö kiinni: tabletti palaa, kenttä ei jää valikon alle', !m.muunnos && m.bar === 'visible' && m.k[1] >= m.valikko, JSON.stringify(m));
    await p.locator('.loppu .cta a').click(); await p.waitForURL('**/yhteys.html'); ok('nimi ja ala lomakkeella', await p.inputValue('#yritys') === 'Virtasen Tassut & Poika' && await p.inputValue('#ala') === 'Koirahoitola' && await p.locator('#ala').isVisible());
    await p.goto(OSOITE + 'index.html' + (kolme ? '?3d' : '')); await p.waitForSelector('#oma', { state: 'attached' }); t = await p.tila(); ok('paluu etusivulle: nimi ja ala tallella', t.nimi.teksti === 'Virtasen Tassut & Poika' && t.ala.teksti === 'Koirahoitola'); await p.alas(); ok('loppuun ennen 3D:tä: tabletin runko näkyy silti', await p.evaluate(() => !!(document.querySelector('.kehys canvas') || document.querySelector('.tyhja>img')?.naturalWidth))); ok('mitään ei lähetetty eikä nimi mennyt osoitteeseen', !ulos.length, ulos.join());
    { await p.goto(OSOITE + 'yhteys.html'); // lähetys jäljitelmään: mitään ei mene verkkoon. Runko tulostuu vastaanoton testille: node tools/vastaanotto.test.mjs '<runko>'
      let runko; await p.route('**/functions/v1/**', r => { runko = r.request().postData(); return r.fulfill({ status: 201, headers: { 'Access-Control-Allow-Origin': '*' }, body: 'ok' }); }); await p.fill('#nimi', 'Testi Testinen'); await p.fill('#sposti', 'testi@example.com'); await p.fill('#palvelut', 'Hoito'); await p.check('#lupa'); await p.click('.ask .btn'); await p.waitForSelector('#tila:not([hidden])');
      ok('lomake lähettää alan', new URLSearchParams(runko).get('ala') === 'Koirahoitola' && ulos.length === 1, runko); console.log('RUNKO', runko); ulos.length = 0;
    }
    await p.context().close();
    if (!kolme) {
      p = await avaa({ reducedMotion: 'reduce' }); await p.alas(); await p.fill('#oma', 'Meri'); await p.fill('#ala', 'kalakauppa'); t = await p.tila(); ok('vähennetty liike: valmis heti, ei animaatioita', t.nimi.esilla && t.ala.esilla && t.lause.esilla && !t.iso.esilla && !t.liikkeet, JSON.stringify(t)); await p.context().close();
      p = await avaa({ javaScriptEnabled: false }); ok('ilman JavaScriptiä vain otsikko ja painike', (await p.locator('.loppu').innerText()).split(/\n+/).join('|') === 'Kirjoita yrityksesi nimi.|Pyydä demo' && !await p.locator('.paikka').isVisible()); await p.goto(OSOITE + 'yhteys.html'); ok('ilman JavaScriptiä lomakkeella on alakenttä', await p.locator('#ala').isVisible()); await p.context().close();
    }
  }));
  await b.close(); process.exit(kaikki ? 0 : 1);
})();
