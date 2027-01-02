// Samassa paikassa vaihtuvat tekstit (omistaja 29.12.2026): vanha otsikko ylös maskin taakse, sitten uusi alhaalta rivi kerrallaan ja leipäteksti perässä, yhteensä noin 0,6 s.
// Yhdessäkään ruudussa ei näy kahta tekstiä. Ylös vieritettäessä teksti on heti valmis, ja kesken jäänyt vaihto palautuu ehjänä.
// Puhelimen Mitä tarvitsemme -tekstit ehtii lukea myös pysähtymättä vieritettäessä: jokainen näkyy yli 1,1 s nopeudella 420 px/s (29.12.2026).
// python3 -m http.server 8771 -d .. & node tools/vuorotesti.js [390x660,…]
const { chromium } = require('playwright'), KOOT = (process.argv[2] || '390x660,360x560,820x1180,1440x900,660x390').split(',');
const RYHMAT = [['index', '.hero .matka', '.t1,.lava>.t2', [0, .4]], ['prosessi', '.aika', '.vaihe', [.05, .28, .6, .93]], ['prosessi', '.kokoa', '.need-l>div', [.1, .3, .5, .75]], ['palvelut', '.esittely', '.selite', [.45, .56, .67]]];

function mittari() {
  const webgl = HTMLCanvasElement.prototype.getContext, animate = Element.prototype.animate; HTMLCanvasElement.prototype.getContext = function (t, ...x) { return /webgl/.test(t) ? null : webgl.call(this, t, ...x); };
  const m = window.mittari = { valitsin: '', liikkeet: [], kaksi: [], ruutuja: 0 };
  Element.prototype.animate = function (...x) { const a = animate.apply(this, x); if (!this.closest('.kortti')) m.liikkeet.push({ pois: x[1].fill === 'forwards', loppu: x[1].delay + x[1].duration, teksti: this.textContent.trim().slice(0, 18) }); return a; };
  m.nakyvat = () => [...document.querySelectorAll(m.valitsin)].map(e => { // jokaisen tekstin näkyvin osa 0–1: rivistä se, mikä maskista näkyy
    let o = 1; for (let k = e; k; k = k.parentElement) { const s = getComputedStyle(k); if (s.visibility === 'hidden') return 0; o *= s.opacity; }
    const osat = [...e.querySelectorAll('h1,h2,h3,dt,p,dd,.btn')].filter(x => x.getClientRects().length).map(x => x.matches('.riveina') ? Math.max(...[...x.children].map(r => { const a = r.getBoundingClientRect(), b = r.firstChild.getBoundingClientRect(); return Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top)) / b.height; })) : +getComputedStyle(x).opacity);
    return osat.length ? [o * Math.max(...osat), o * Math.min(...osat), e.querySelector('h1,h2,h3,dt').textContent.slice(0, 14)] : 0;
  }).map(x => x || [0, 0, '']);
  const k = new MessageChannel(); k.port1.onmessage = () => { // heti ruudun piirron jälkeen
    if (m.valitsin) { const n = m.nakyvat().filter(x => x[0] > .02); m.ruutuja++; if (n.length > 1) m.kaksi.push(n.map(x => `${x[2]} ${x[0].toFixed(2)}`).join(' + ')); } requestAnimationFrame(() => k.port2.postMessage(0));
  }; requestAnimationFrame(() => k.port2.postMessage(0));
  m.tila = () => ({ nakyvat: m.nakyvat(), kesken: document.querySelectorAll('.riveina').length });
  window.liuu = (y, ms) => new Promise(ok => { const a = scrollY, t0 = performance.now(), f = t => { const x = Math.min(1, Math.max(0, (t - t0) / ms)); scrollTo(0, a + (y - a) * x); if (x < 1) requestAnimationFrame(f); else ok(); }; requestAnimationFrame(f); });
}

(async () => {
  const b = await chromium.launch(), jono = KOOT.flatMap(k => RYHMAT.map(r => [k, ...r])); let kaikki = true;
  const testaa = async (koko, sivu, osa, valitsin, kohdat) => {
    const [width, height] = koko.split('x').map(Number), c = await b.newContext({ viewport: { width, height } }), tulos = [], ok = (n, e, x) => tulos.push([n, e, x]); await c.addInitScript(mittari);
    const avaa = async () => { // sivu ensimmäisen tekstin kohdalla, teksti valmiina
      const p = await c.newPage(); p.on('pageerror', e => ok('virhe', false, e.message)); await p.goto(`http://localhost:8771/kaurivo-sivusto/${sivu}.html`); await p.waitForFunction(() => document.documentElement.classList.contains('ladattu')); await p.waitForTimeout(300);
      p.vie = (k, ms) => p.evaluate(([o, k, ms]) => { const r = document.querySelector(o).getBoundingClientRect(), y = r.top + scrollY + k * (r.height - innerHeight); return liuu(y, ms || Math.max(200, Math.abs(y - scrollY) / innerHeight * 330)); }, [osa, k, ms]);
      p.lue = () => p.evaluate(() => { const m = mittari; return { liikkeet: m.liikkeet.splice(0), ...m.tila() }; }); await p.vie(kohdat[0]); await p.waitForTimeout(1300); await p.evaluate(v => { mittari.valitsin = v; mittari.liikkeet.length = mittari.kaksi.length = 0; }, valitsin); return p;
    };
    const ehja = (t, i) => t.nakyvat.every((x, j) => j === i ? x[1] > .99 : x[0] < .02), lyhyt = t => JSON.stringify(t.nakyvat.map(x => +x[0].toFixed(2))), kaksi = async (p, n) => { const [k, r] = await p.evaluate(() => [mittari.kaksi[0], mittari.ruutuja]); ok(n + ': ei koskaan kahta tekstiä', !k, k || `${r} ruutua`); await p.close(); };
    let p = await avaa(), t = await p.lue(); const n = t.nakyvat.length, viim = n - 1; // pystyssä etusivun alussa on vain yksi teksti
    if (await p.evaluate(v => getComputedStyle(document.querySelector(v)).position !== 'absolute', valitsin)) { console.log('OHI ', koko, sivu, osa, 'tekstit ovat eri paikoissa'); await c.close(); return; }
    const kestot = [], esilla = t => t.nakyvat.findIndex(x => x[1] > .99); let edellinen = esilla(t);
    for (const k of kohdat.slice(1)) { await p.vie(k); await p.waitForTimeout(1100); t = await p.lue(); const f = x => Math.max(0, ...t.liikkeet.filter(l => l.pois === x).map(l => l.loppu)), nyt = esilla(t); if (nyt === edellinen && t.liikkeet.length === 0) continue; kestot.push(f(true) + f(false)); ok('vaihto valmis', n === 1 ? !t.nakyvat[0][0] : ehja(t, nyt) && nyt > edellinen, lyhyt(t)); edellinen = nyt; }
    ok('kesto noin 0,6 s', kestot.length >= Math.max(1, viim) && kestot.every(k => k >= (n === 1 ? 200 : 500) && k <= 720), kestot.map(Math.round).join(', ') + ' ms');
    await p.vie(kohdat[0]); await p.waitForTimeout(400); t = await p.lue(); ok('ylös: heti valmis, ei liikettä', ehja(t, 0) && !t.liikkeet.length, lyhyt(t));
    await p.vie(kohdat.at(-1), 250); await p.waitForTimeout(500); t = await p.lue(); ok('uudelleen alas: heti valmis', !t.liikkeet.length && (n === 1 ? !t.nakyvat[0][0] : ehja(t, viim)), lyhyt(t)); await kaksi(p, 'edestakaisin');
    p = await avaa(); for (const k of kohdat.slice(1)) { await p.vie(k, 90); if (await p.evaluate(() => new Promise(r => { const t0 = performance.now(), f = () => { const l = mittari.liikkeet.some(l => l.pois); if (l || performance.now() - t0 > 350) r(l); else requestAnimationFrame(f); }; f(); }))) break; } // poistuminen on juuri alkanut
    await p.vie(kohdat[0], 40); await p.waitForTimeout(350); t = await p.lue(); ok('kesken jäänyt vaihto palautuu ehjänä', ehja(t, 0), lyhyt(t)); await p.waitForTimeout(500); ok('rivijako purkautuu', !(await p.lue()).kesken); await kaksi(p, 'keskeytys');
    p = await avaa(); await p.vie(kohdat.at(-1), 200); await p.waitForTimeout(1100); t = await p.lue(); ok('nopea pyyhkäisy läpi: viimeinen teksti ehjä', !t.kesken && (n === 1 ? !t.nakyvat[0][0] : ehja(t, viim)), lyhyt(t)); await kaksi(p, 'pyyhkäisy');
    if (osa === '.kokoa' && width < 700 && height > width) { p = await avaa(); await p.vie(-.15); await p.waitForTimeout(400); const ajat = await p.evaluate(async o => { const e = document.querySelector(o), r = e.getBoundingClientRect(), matka = 1.2 * (r.height - innerHeight), s = []; let ed = performance.now(), kay = true; const f = t => { mittari.nakyvat().forEach((x, i) => { s[i] = (s[i] || 0) + (x[1] > .9 ? t - ed : 0); }); ed = t; if (kay) requestAnimationFrame(f); }; requestAnimationFrame(f); await liuu(scrollY + matka, matka / .42); kay = false; return s.map(Math.round); }, osa); ok('jokainen teksti ehtii lukea', ajat.every(a => a > 1100), ajat.join(', ') + ' ms'); await p.close(); }
    await c.close(); for (const [n, e, x] of tulos) { kaikki &&= !!e; console.log(e ? 'PASS' : 'FAIL', koko, sivu, osa, n + (x ? ': ' + x : '')); }
  };
  await Promise.all([0, 1, 2, 3].map(async () => { for (let t; t = jono.shift();) await testaa(...t); })); await b.close(); process.exit(kaikki ? 0 : 1);
})();
