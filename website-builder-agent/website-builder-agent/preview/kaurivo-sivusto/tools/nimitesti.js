// Etusivun loppu (omistaja 29.12.2026): nimi näkyy tabletilla kirjoittaessa, pitkä nimi mahtuu, valinta rakentaa alan sivun, nimi ja ala siirtyvät lomakkeeseen vain välilehden muistissa,
// eikä puhelimen näppäimistö peitä näyttöä (visualViewport on jäljitelty: oikeaa näppäimistöä ei voi avata täällä). Lisäksi vähennetty liike ja sivu ilman JavaScriptiä.
// python3 -m http.server 8771 -d .. & node tools/nimitesti.js [390x660,…] [3d]
const { chromium } = require('playwright'), KOOT = (process.argv[2] || '390x660,360x560,820x1180,660x390,1180x820').split(','), kolme = process.argv[3] === '3d', OSOITE = 'http://localhost:8771/kaurivo-sivusto/';
const NIMET = ['Oy', 'Ravintola Meri', 'Kiinteistönhuoltopalveluyhtiö Virtanen', 'Etelä-Pohjanmaan Kylpyhuone- ja Saunaremontit Virtanen & Pojat Osakeyhtiö Vaasa', 'W'.repeat(80), 'ÅÄÖ Čafé 寿司'];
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
      p.tila = () => p.evaluate(() => {
        const q = s => document.querySelector(s), t = q('.n-nimi b'), n = q('.n-nimi'), nay = e => { let o = 1; for (let k = e; k && k !== document.body; k = k.parentElement) o *= getComputedStyle(k).opacity; return o; }, kuvat = [...document.querySelectorAll('.naytto img')];
        return { teksti: t.textContent, mahtuu: t.scrollWidth <= t.clientWidth && t.offsetHeight <= n.clientHeight, koko: parseFloat(getComputedStyle(t).fontSize) / q('.naytto').clientWidth * 100, fontti: getComputedStyle(t).fontFamily, ala: q('.naytto').dataset.ala, nimiAla: n.dataset.ala, valo: nay(q('.naytto')), siirto: getComputedStyle(t).transform,
          kuvat: kuvat.filter(i => +getComputedStyle(i).opacity > .99 && i.naturalWidth).map(i => i.className.split(' ')[0]), jaanne: kuvat.filter(i => +getComputedStyle(i).opacity > .01 && +getComputedStyle(i).opacity < .99).length, liikkeet: document.getAnimations().filter(a => q('.naytto').contains(a.effect?.target)).length, korkeus: q('.loppu').offsetHeight, leveys: document.documentElement.scrollWidth - innerWidth, demo: sessionStorage.demo };
      });
      return p;
    };
    let p = await avaa(); await p.alas(); let t = await p.tila(); const korkeus = t.korkeus, kentta = p.getByRole('textbox', { name: 'Yrityksesi nimi', exact: true });
    ok('kentällä ja valinnoilla on nimet', await kentta.count() === 1 && await p.getByRole('radiogroup', { name: 'Yrityksesi ala' }).getByRole('radio').count() === 3);
    ok('ennen kirjoittamista tyhjä pohja', t.teksti === 'Yrityksesi nimi' && !t.ala && !t.kuvat.length && t.valo > .99, JSON.stringify([t.teksti, t.ala, t.kuvat, t.valo]));
    const kirjaimet = []; for (const m of 'Kuura') { await kentta.press(m); kirjaimet.push((await p.tila()).teksti); } ok('nimi ilmestyy kirjain kerrallaan', kirjaimet.join() === 'K,Ku,Kuu,Kuur,Kuura', kirjaimet.join());
    const eivat = []; for (const ala of [null, 'ravintola', 'kampaamo', 'remontti']) {
      if (ala) { await p.locator(`label[for=ala-${ala}]`).click(); await p.waitForTimeout(1800); t = await p.tila(); const n = { ravintola: 2, kampaamo: 2, remontti: 4 }[ala]; ok(`${ala}: sivu rakentuu`, t.ala === ala && t.nimiAla === ala && t.kuvat.length === n && t.kuvat.every(k => k === ala) && !t.jaanne && t.siirto === 'none' && t.fontti.includes({ ravintola: 'Fraunces', kampaamo: 'Familjen', remontti: 'Barlow' }[ala]), JSON.stringify([t.kuvat, t.jaanne, t.siirto])); }
      for (const n of NIMET) { await kentta.fill(n); t = await p.tila(); if (t.teksti !== n || !t.mahtuu || t.koko < (/W{9}/.test(n) ? 3 : 7.9) || t.korkeus !== korkeus || t.leveys > 0) eivat.push(`${ala} ${n.slice(0, 12)} ${JSON.stringify([t.mahtuu, t.koko, t.korkeus - korkeus, t.leveys])}`); }
    }
    ok('pitkät ja lyhyet nimet mahtuvat, asettelu ei muutu', !eivat.length, eivat.join('; ')); await kentta.fill('   '); ok('pelkät välilyönnit = tyhjä', (await p.tila()).teksti === 'Yrityksesi nimi');
    await kentta.fill('Ravintola Meri & Poika'); for (const a of ['ravintola', 'kampaamo', 'remontti', 'ravintola']) { await p.locator(`label[for=ala-${a}]`).click(); await p.waitForTimeout(110); } await p.waitForTimeout(1900); t = await p.tila(); ok('nopeat valinnat: viimeinen jää, ei jäänteitä', t.ala === 'ravintola' && t.nimiAla === 'ravintola' && t.kuvat.length === 2 && !t.jaanne && t.siirto === 'none' && !t.liikkeet, JSON.stringify([t.ala, t.nimiAla, t.kuvat, t.jaanne, t.siirto, t.liikkeet]));
    // Näppäimistö: noin 45 % pystyruudusta, vaakatasossa yli puolet
    const nappaimisto = Math.round(height > width ? Math.min(400, height * .47) : height * .55), paikat = () => p.evaluate(() => { const r = s => { const { left, right, top, bottom } = document.querySelector(s).getBoundingClientRect(); return [left, top, right, bottom].map(Math.round); }; return { k: r('#oma'), n: r('.naytto'), ala: vv.height, bar: getComputedStyle(document.querySelector('.bar')).visibility, peite: getComputedStyle(document.querySelector('.peite')).visibility, valikko: r('.bar')[3], muunnos: document.querySelector('.kehys').style.transform }; });
    await kentta.focus(); await p.evaluate(h => nappaimisto(h), nappaimisto); await p.waitForTimeout(1500); let m = await paikat(); await kentta.press('End'); await p.keyboard.type(' Oy'); await p.waitForTimeout(700); const ennen = m; m = await paikat(); const [x1, y1, x2, y2] = m.n;
    ok('näppäimistö auki: koko näyttö ja kenttä näkyvät irti toisistaan', y1 >= 0 && y2 <= m.ala && x1 >= 0 && x2 <= width && m.k[1] >= 0 && m.k[3] <= m.ala && (y1 >= m.k[3] || x1 >= m.k[2]) && (y2 - y1) > m.ala * .35 && m.peite === 'hidden' && Math.abs(ennen.k[1] - m.k[1]) < 3 && (x1 >= m.k[2] || m.k[1] < 20), `näyttö ${m.n}, kenttä ${m.k}, näppäimistön yläreuna ${m.ala}`);
    ok('kirjoitus näkyy näppäimistön ollessa auki', (await p.tila()).teksti === 'Ravintola Meri & Poika Oy');
    await kentta.press('Enter'); await p.evaluate(() => nappaimisto(0)); await p.waitForTimeout(1400); m = await paikat(); ok('näppäimistö kiinni: tabletti palaa, kenttä ei jää valikon alle', !m.muunnos && m.bar === 'visible' && m.peite === 'visible' && m.k[1] >= m.valikko, JSON.stringify(m));
    await p.locator('.loppu .cta a').click(); await p.waitForURL('**/yhteys.html'); ok('lomake esitäytetty', await p.inputValue('#yritys') === 'Ravintola Meri & Poika Oy' && await p.inputValue('#ala') === 'Ravintola' && await p.locator('#ala').isVisible());
    await p.goto(OSOITE + 'index.html' + (kolme ? '?3d' : '')); await p.waitForSelector('#oma', { state: 'attached' }); t = await p.tila(); ok('paluu etusivulle: nimi ja ala tallella', t.teksti === 'Ravintola Meri & Poika Oy' && t.ala === 'ravintola' && await p.locator('#ala-ravintola').isChecked()); await p.alas(); ok('loppuun ennen 3D:tä: tabletin runko näkyy silti', await p.evaluate(() => !!(document.querySelector('.kehys canvas') || document.querySelector('.tyhja>img')?.naturalWidth))); ok('mitään ei lähetetty eikä nimi mennyt osoitteeseen', !ulos.length, ulos.join()); await p.context().close();
    if (!kolme) {
      p = await avaa({ reducedMotion: 'reduce' }); await p.alas(); await p.fill('#oma', 'Meri'); await p.locator('label[for=ala-remontti]').click(); await p.waitForTimeout(400); t = await p.tila(); ok('vähennetty liike: valmis heti, ei animaatioita', t.valo === 1 && t.teksti === 'Meri' && t.kuvat.length === 4 && !t.liikkeet && t.siirto === 'none', JSON.stringify([t.valo, t.kuvat, t.liikkeet])); await p.context().close();
      p = await avaa({ javaScriptEnabled: false }); ok('ilman JavaScriptiä vain otsikko ja painike', (await p.locator('.loppu').innerText()).split(/\n+/).join('|') === 'Kirjoita yrityksesi nimi.|Pyydä demo' && !await p.locator('.paikka').isVisible()); await p.context().close();
    }
  }));
  await b.close(); process.exit(kaikki ? 0 : 1);
})();
