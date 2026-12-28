// Etusivun esimerkkikuvat ajan mukaan (omistaja 28.12.2026): "ennen" noin 1,5 s, vaihto noin 2,5 s, valmis jää, napautus toistaa, linkki vie yhä demoon.
// python3 -m http.server 8771 -d .. & node tools/esimtesti.js
const { chromium } = require('playwright');
const KOOT = [[390, 660], [360, 560], [1440, 900]];
async function testaa(b, [w, h]) {
  const puhelin = w < 700, p = await (await b.newContext({ viewport: { width: w, height: h }, ...(puhelin ? { isMobile: true, hasTouch: true } : {}) })).newPage(), tulos = [], ok = (n, e, x = '') => tulos.push([n, e, x]); p.on('pageerror', e => ok('virhe', false, e.message)); p.setDefaultTimeout(6000);
  await p.addInitScript(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...x) { return /webgl/.test(t) ? null : g.call(this, t, ...x); }; }); // ilman 3D:tä, jotta ajat ovat tarkkoja
  // osuus: 0 = ennen, 1 = valmis
  const osuus = s => p.evaluate(s => { const i = document.querySelector(s + ' img:last-of-type'), c = getComputedStyle(i); return s === '.pari' ? Math.max(0, (parseFloat(c.clipPath.split(',')[1]) + 2) / 136) : c.filter === 'none' ? 1 : (+c.filter.match(/[\d.]+/)[0] - .3) / .7; }, s);
  const vie = (s, kohta) => p.evaluate(([s, kohta]) => { const r = document.querySelector(s).getBoundingClientRect(); scrollTo(0, scrollY + r.top - (innerHeight - r.height) * kohta); }, [s, kohta]), odota = ms => p.waitForTimeout(ms), napauta = s => puhelin ? p.tap(s) : p.click(s), yla = () => p.evaluate(() => scrollTo(0, 0));
  for (const s of ['.pari', '.nakyma']) {
    await p.goto('http://localhost:8771/kaurivo-sivusto/index.html'); await p.waitForFunction(() => document.documentElement.classList.contains('ladattu') && !document.querySelector('.esim [data-src]')); // leveällä kuvat näkyvät yhtä aikaa
    const alku = await osuus(s); await vie(s, .5); await odota(1200); const pito = await osuus(s); await p.evaluate(() => scrollBy(0, 30)); await odota(1450); const puoli = await osuus(s); await odota(1700); const valmis = await osuus(s);
    ok(`${s} ennen näkyy ensin 1,5 s`, alku === 0 && pito === 0, `${alku}, ${pito}`); ok(`${s} vaihtuu ajalla, ei vierityksellä`, puoli > .2 && puoli < .85 && valmis === 1, `${puoli.toFixed(2)}, ${valmis}`);
    await yla(); await odota(250); await vie(s, .5); await odota(250); ok(`${s} valmis jää näkyviin`, await osuus(s) === 1);
    const osoite = p.url(); await napauta(s + ' button'); await odota(60); const heti = await osuus(s); await odota(2900); const kesken = await osuus(s); await odota(1500); ok(`${s} napautus toistaa eikä avaa demoa`, heti === 0 && kesken > .2 && await osuus(s) === 1 && p.url() === osoite, `${heti}, ${kesken.toFixed(2)}`);
    await p.focus(s + ' button'); await p.keyboard.press('Enter'); await odota(700); ok(`${s} näppäimistö toistaa`, await osuus(s) === 0); await yla(); await odota(3000); const poissa = await osuus(s); await vie(s, .5); await odota(1000); const uusi = await osuus(s); await odota(3300); ok(`${s} kesken jäänyt alkaa alusta palatessa`, poissa === 0 && uusi === 0 && await osuus(s) === 1, `${poissa}, ${uusi}`);
  }
  for (const [n, osoite] of [[1, 'kuura.html'], [2, 'sauma.html']]) { await p.goto('http://localhost:8771/kaurivo-sivusto/index.html'); await napauta(`.esim figure:nth-of-type(${n}) .go`); await p.waitForURL('**/' + osoite + '*', { timeout: 5000 }).then(() => ok(`linkki avaa demon ${osoite}`, true), () => ok(`linkki avaa demon ${osoite}`, false, p.url())); }
  const r = await (await b.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce' })).newPage(); await r.goto('http://localhost:8771/kaurivo-sivusto/index.html'); await r.waitForFunction(() => document.documentElement.classList.contains('ladattu') && !document.querySelector('.esim [data-src]'));
  ok('vähennetty liike: ennen ja jälkeen vierekkäin, ei painiketta', await r.evaluate(() => { const [a, b] = [...document.querySelectorAll('.pari img')].map(i => i.getBoundingClientRect()); return !document.querySelector('.esim button') && b.left >= a.right && getComputedStyle(document.querySelector('.nakyma img')).filter === 'none' && getComputedStyle(document.querySelector('.uusi')).clipPath === 'none'; }));
  console.log(`${w}x${h}\n` + tulos.map(([n, e, x]) => `  ${e ? 'PASS' : 'FAIL'} ${n}${x && ': ' + x}`).join('\n')); return tulos.every(t => t[1]);
}
(async () => { const b = await chromium.launch(), ok = await Promise.all(KOOT.filter(k => !process.argv[2] || k.join() === process.argv[2]).map(k => testaa(b, k))); await b.close(); process.exit(ok.every(Boolean) ? 0 : 1); })();
