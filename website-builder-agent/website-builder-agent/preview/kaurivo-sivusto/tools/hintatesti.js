// Hinnat (omistaja 28.12.2026): nousu alkaa puhelimella ruudun keskivaiheilla, kestää noin 2,5 s ja näkyy myös nopean pyyhkäisyn jälkeen. Leveällä se alkaa heti, kun koko luku näkyy (29.12.2026).
// Ohi vierittävä ehtii nähdä oikean hinnan ennen yläpalkkia. Luku vain nousee, leveys pysyy, ja ruudunlukija saa aina oikean hinnan.
// python3 -m http.server 8771 -d .. & node tools/hintatesti.js [390x660]
const { chromium } = require('playwright'), KOOT = process.argv[2] ? [process.argv[2].split('x').map(Number)] : [[390, 660], [360, 560], [1440, 900], [1366, 768]];
async function testaa(b, [w, h], sivu) {
  const levea = w > 899;
  const p = await (await b.newContext({ viewport: { width: w, height: h }, ...(w < 700 ? { isMobile: true, hasTouch: true } : {}) })).newPage(), tulos = [], ok = (n, e, x = '') => tulos.push([n, e, x]); p.on('pageerror', e => ok('virhe', false, e.message));
  await p.addInitScript(() => {
    const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...x) { return /webgl/.test(t) ? null : g.call(this, t, ...x); };
    window.loki = []; // jokaisen ruudun hinta, paikka ja leveys
    addEventListener('DOMContentLoaded', () => { const hs = [...document.querySelectorAll('.hinta')], oikeat = hs.map(h => h.textContent); const lue = t => { hs.forEach((h, i) => { const a = h.querySelector('[aria-hidden]'), v = h.querySelector('.vain-lukija'), r = h.getBoundingClientRect(), l = document.createRange(); l.selectNodeContents(a || h); let nyt = ''; const kulku = n => { for (const x of n.childNodes) x.nodeType === 3 ? nyt += x.data : x.tagName === 'B' ? nyt += x.dataset.n ?? x.textContent : kulku(x); }; kulku(a || h);
      loki.push({ i, t, nyt, oikea: oikeat[i], nakyy: h.classList.contains('esilla'), lukija: v ? v.textContent : h.textContent, k: (r.top + r.bottom) / 2 / innerHeight, lev: l.getBoundingClientRect().width, kork: r.height, y: scrollY }); }); requestAnimationFrame(lue); }; requestAnimationFrame(lue); });
    window.liuu = (y, ms, kayra) => new Promise(ok => { const a = scrollY, t0 = performance.now(); const f = t => { const x = Math.min(1, (t - t0) / ms); scrollTo(0, a + (y - a) * kayra(x)); x < 1 ? requestAnimationFrame(f) : ok(performance.now()); }; requestAnimationFrame(f); });
    window.kohta = (i, k) => { const r = document.querySelectorAll('.hinta')[i].getBoundingClientRect(); return scrollY + (r.top + r.bottom) / 2 - innerHeight * k; };
  });
  const avaa = async () => { await p.goto('http://localhost:8771/kaurivo-sivusto/' + sivu); await p.waitForFunction(() => document.documentElement.classList.contains('ladattu')); await p.waitForTimeout(400); }, loki = i => p.evaluate(i => loki.filter(x => x.i === i), i), luku = x => +x.nyt.match(/\d[\d ]*\d/)[0].replace(/ /g, '');
  await avaa(); const n = await p.evaluate(() => document.querySelectorAll('.hinta').length), yla = await p.evaluate(() => [...document.querySelectorAll('.hinta')].map((_, i) => kohta(i, .95)));
  for (let i = 0; i < n; i++) {
    if (i) await avaa(); const nimi = `${sivu} hinta ${i + 1}`;
    if (yla[i] > 0) { // tasainen vieritys alhaalta keskelle
      await p.evaluate(async i => { scrollTo(0, kohta(i, 1.15)); await new Promise(r => setTimeout(r, 100)); await liuu(kohta(i, .5), 1200, x => x); }, i); await p.waitForTimeout(3000);
      const r = await loki(i), a = r.findIndex(x => x.nakyy), v = r.slice(a), z = v.find(x => x.nyt === x.oikea), arvot = v.map(luku), erot = arvot.slice(1).map((x, j) => x - arvot[j]), vaihtelu = k => Math.max(...v.map(x => x[k])) - Math.min(...v.map(x => x[k]));
      const ala = r[a].k + r[a].kork / 2 / h; ok(levea ? `${nimi} alkaa heti, kun koko luku näkyy` : `${nimi} alkaa ruudun keskivaiheilla`, levea ? ala > .85 && ala < .93 : r[a].k > .4 && r[a].k < .6, `keskikohta ${(r[a].k * 100).toFixed(0)} %, alareuna ${(ala * 100).toFixed(0)} % korkeudesta`); ok(`${nimi} kestää noin 2,5 s`, z.t - r[a].t > 2300 && z.t - r[a].t < 3000, `${Math.round(z.t - r[a].t)} ms`);
      ok(`${nimi} vain nousee, enintään 20 kerrallaan`, Math.min(...erot) >= 0 && Math.max(...erot) <= 20 && v[0].nyt !== v[0].oikea, `${v[0].nyt.trim()} → ${v.at(-1).nyt}`); ok(`${nimi} leveys ja korkeus pysyvät`, vaihtelu('lev') < .6 && vaihtelu('kork') < .6);
      // tasainen vieritys ohi (420 px/s): viimeinen kokonaan näkyvä luku on oikea hinta
      await avaa(); await p.evaluate(async i => { scrollTo(0, kohta(i, 1.15)); await new Promise(r => setTimeout(r, 100)); const y = kohta(i, -.2); await liuu(y, (y - scrollY) / .42, x => x); }, i); const palkki = await p.evaluate(() => document.querySelector('.bar, header').getBoundingClientRect().bottom), o = (await loki(i)).filter(x => x.nakyy && x.k * h - x.kork / 2 > palkki), oikein = o.filter(x => x.nyt === x.oikea), aika = oikein.length ? oikein.at(-1).t - oikein[0].t : 0;
      ok(`${nimi} oikea hinta näkyy myös ohi vierittävälle`, o.at(-1).nyt === o[0].oikea && aika > 80, `${Math.round(aika)} ms kokonaan näkyvissä, nousu ${Math.round(oikein[0]?.t - o[0].t)} ms`);
      // nopea pyyhkäisy: 2,5 ruutua, hidastuu kuten puhelimessa
      await avaa(); const loppui = await p.evaluate(async i => { const y = kohta(i, .4); scrollTo(0, Math.max(0, y - innerHeight * 2.5)); await new Promise(r => setTimeout(r, 100)); return liuu(y, 1200, x => (1 - Math.exp(-5 * x)) / (1 - Math.exp(-5))); }, i); await p.waitForTimeout(3000); const q = await loki(i), e = q.find(x => x.nakyy), f = q.find(x => x.nakyy && x.nyt === x.oikea);
      ok(`${nimi} näkyy nopean pyyhkäisyn jälkeen`, f.t - loppui > 1500 && q.filter(x => x.t >= e.t && x.t <= f.t).every(x => x.k > 0 && x.k < (levea ? .9 : .7)), `${Math.round(f.t - loppui)} ms pysähtymisen jälkeen`);
      // poistuu kesken → nousee loppuun; valmis ei toistu
      await avaa(); await p.evaluate(i => scrollTo(0, kohta(i, .4)), i); await p.waitForTimeout(1200); const ennen = (await loki(i)).length; for (const [k, ms] of [[1.6, 500], [.4, 2200], [1.6, 300], [.4, 500]]) { await p.evaluate(([i, k]) => scrollTo(0, Math.max(0, kohta(i, k))), [i, k]); await p.waitForTimeout(ms); } const taas = (await loki(i)).slice(ennen - 1);
      ok(`${nimi} kesken jäänyt nousee loppuun, ei ala alusta eikä toistu`, taas[0].nyt !== taas[0].oikea && taas.every((x, j) => x.nakyy && luku(x) >= luku(taas[Math.max(0, j - 1)])) && taas.at(-1).nyt === taas[0].oikea);
      // ruutu heitetään ohi heti nousun alettua: luku on valmis, kun siihen palataan
      await avaa(); await p.evaluate(async i => { const ruutu = () => new Promise(r => requestAnimationFrame(r)); scrollTo(0, kohta(i, .5)); await ruutu(); scrollTo(0, kohta(i, -.3)); await new Promise(r => setTimeout(r, 150)); scrollTo(0, kohta(i, .4)); await ruutu(); await ruutu(); }, i); const heitto = (await loki(i)).at(-1); ok(`${nimi} on valmis, kun ohi heitetty palaa`, heitto.nyt === heitto.oikea, heitto.nyt.trim());
      // ei pääse keskelle: levossa nousee silti
      await avaa(); await p.evaluate(([i, k]) => scrollTo(0, kohta(i, k)), [i, levea ? .95 : .8]); await p.waitForTimeout(350); const lepo = (await loki(i)).at(-1); await p.waitForTimeout(3700); const l = (await loki(i)).at(-1); ok(`${nimi} nousee levossa myös ruudun alaosassa`, !lepo.nakyy && l.nakyy && l.nyt === l.oikea);
    } else { await p.waitForTimeout(3800); const r = await loki(i), v = r.filter(x => x.nakyy); ok(`${nimi} heti näkyvä hinta nousee`, v.length > 60 && v[0].nyt !== v[0].oikea && v.at(-1).nyt === v[0].oikea); }
    ok(`${nimi} ruudunlukijalla aina oikea hinta`, (await loki(i)).every(x => x.lukija === x.oikea));
  }
  await p.context().close(); return [`${w}x${h}`, tulos];
}
(async () => { const b = await chromium.launch(), kaikki = await Promise.all(KOOT.flatMap(k => ['index.html', 'hinnat.html'].map(s => testaa(b, k, s)))); let ok = true;
  for (const [k, t] of kaikki) for (const [n, e, x] of t) { ok &&= e; console.log(e ? 'PASS' : 'FAIL', k, n + (x && ': ' + x)); }
  for (const o of [{ reducedMotion: 'reduce' }, { javaScriptEnabled: false }]) for (const s of ['index.html', 'hinnat.html']) { const p = await (await b.newContext({ viewport: { width: 390, height: 660 }, ...o })).newPage(); await p.goto('http://localhost:8771/kaurivo-sivusto/' + s); const e = (await Promise.all((await p.locator('.hinta').all()).map(async h => /^(990 €|1 900–3 500 €)$/.test((await h.innerText()).replace(/\s/g, ' ').trim()) && await h.isVisible()))).every(Boolean); ok &&= e; console.log(e ? 'PASS' : 'FAIL', Object.keys(o)[0], s, 'oikea hinta heti'); }
  await b.close(); process.exit(ok ? 0 : 1); })();
