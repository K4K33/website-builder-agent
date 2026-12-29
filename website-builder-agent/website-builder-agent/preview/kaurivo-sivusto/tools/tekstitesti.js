// Tekstien nousu (omistaja 28.12.2026): otsikko rivi kerrallaan maskin takaa (0,7 s, rivien väli 80 ms), leipäteksti perässä, vain kerran. Ylös vieritettäessä kaikki on valmiina.
// Ensinäkymä on luettavissa ensimmäisestä ruudusta, rivitys ei muutu, ja ilman liikettä tai JavaScriptiä kaikki näkyy heti.
// python3 -m http.server 8771 -d .. & node tools/tekstitesti.js [390x660] [sivu.html]
const { chromium } = require('playwright'), [,, koko, vain] = process.argv, KOOT = koko ? [koko.split('x').map(Number)] : [[390, 660], [360, 560], [1440, 900]];
const SIVUT = vain ? [vain] : ['index', 'palvelut', 'prosessi', 'hinnat', 'yhteys', 'tietosuoja', '404'].map(s => s + '.html'), osoite = s => 'http://localhost:8771/kaurivo-sivusto/' + s;

function mittari() { // ajetaan sivulla: jokainen ruutu ja jokainen nousu talteen
  const webgl = HTMLCanvasElement.prototype.getContext, animate = Element.prototype.animate; HTMLCanvasElement.prototype.getContext = function (t, ...x) { return /webgl/.test(t) ? null : webgl.call(this, t, ...x); };
  const m = window.mittari = { nousut: [], piilossa: [], vaihe: 'ensin' }, alku = new Map(), luettu = new WeakSet(), siirtyi = new WeakSet(); let tekstit = [];
  const kohtaus = e => e.closest('.liike :is(.vaihe,.selite,.kokoa .need-l>div,.lava>.t2,.t1)');
  const nakyvyys = e => { // 0–1, kesken oleva rivi 0,5
    let o = 1; for (let k = e; k; k = k.parentElement) { const s = getComputedStyle(k); if (s.visibility === 'hidden' || s.display === 'none') return 0; o *= s.opacity; }
    return [...e.querySelectorAll('.rivi>span')].some(r => Math.abs(new DOMMatrix(getComputedStyle(r).transform).m42) > 1) ? Math.min(o, .5) : o;
  };
  const sanat = e => { const r = document.createRange(), w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT), k = e.getBoundingClientRect(), ulos = []; for (let t; t = w.nextNode();) for (const s of t.data.matchAll(/\S+/g)) { r.setStart(t, s.index); r.setEnd(t, s.index + s[0].length); const q = r.getClientRects()[0]; ulos.push([q.left - k.left, q.top - k.top]); } return ulos; };
  m.muista = () => document.querySelectorAll('main :is(h2,h3,dt,span)').forEach(e => { if (!e.childElementCount && e.getClientRects().length && !e.closest('.rivi,.tarjous,.kortti,.hinta')) alku.set(e, { sanat: sanat(e), h: e.offsetHeight, teksti: e.textContent }); });
  m.lue = () => ({ nousut: m.nousut, piilossa: m.piilossa, kesken: tekstit.filter(e => e.closest('.tulossa') || e.querySelector('.rivi')).map(e => e.textContent.trim().slice(0, 24)), muuttui: [...alku].filter(([e, v]) => e.textContent !== v.teksti).length });
  // Rivitetty otsikko valmiissa asennossa: sanat samoilla paikoilla, sama korkeus, mikään ei leikkaudu
  const vertaa = e => { const v = alku.get(e), osat = [...e.querySelectorAll('.rivi>span')], anim = osat.map(x => x.getAnimations()[0]); if (!v) return 0; anim.forEach(a => { a.currentTime = 5000; }); const nyt = sanat(e), siirto = Math.max(Math.abs(e.offsetHeight - v.h), ...nyt.flatMap(([x, y], i) => [Math.abs(x - v.sanat[i][0]), Math.abs(y - v.sanat[i][1])])), yli = osat.some(x => x.parentNode.scrollWidth > x.parentNode.clientWidth + 1); anim.forEach(a => { a.currentTime = 0; a.play(); }); return yli ? 99 : siirto; };
  Element.prototype.animate = function (...x) {
    const a = animate.apply(this, x); if (x[1].duration !== 700) return a;
    const rivi = this.closest('.rivi'), e = rivi ? rivi.parentNode : this, n = { otsikko: rivi && e.textContent.trim(), teksti: this.textContent.trim(), kohta: e.getBoundingClientRect().top / innerHeight, viive: x[1].delay };
    m.nousut.push(n); if (rivi && !rivi.nextSibling) n.siirto = vertaa(e); return a;
  };
  const ruutu = () => {
    for (const e of tekstit) { const r = e.getBoundingClientRect(), k = kohtaus(e); if (r.bottom < 60 || r.top > innerHeight - 4 || !r.width || k && !k.matches('.nyt') || m.vaihe === 'alas' && e.getAnimations({ subtree: true }).some(a => a.effect.getTiming().fill === 'forwards')) continue; // vaihe, jonka vuoro ei ole tai joka poistuu eteenpäin vieritettäessä (vuorotesti.js)
      const o = nakyvyys(e); if (o > .99) luettu.add(e); else if (!luettu.has(e) && !siirtyi.has(e)) siirtyi.add(e); /* yksi ruutu: fontin vaihto siirsi tekstin ruudulle */ else if (luettu.has(e) || m.vaihe !== 'alas') m.piilossa.push(`${m.vaihe}: "${e.textContent.trim().slice(0, 24)}" ${o.toFixed(2)}`); }
    for (const s of ['.vaihe', '.selite']) if ([...document.querySelectorAll('.liike ' + s)].filter(nakyvyys).length > 1) m.piilossa.push(`${m.vaihe}: kaksi ${s} yhtä aikaa`);
    requestAnimationFrame(ruutu);
  };
  document.addEventListener('readystatechange', () => { tekstit = [...document.querySelectorAll('main :is(h1,h2:not(.portaat),.portaat>span,h3,dt,p,dd,summary,figcaption,.go,.btn)')].filter(e => !e.closest('.hinta,.tarjous,.kortti,form,noscript,details>p') && !e.querySelector('.hinta')); requestAnimationFrame(ruutu); }, { once: true }); // jo ennen lykättyjä skriptejä
  window.liuu = (y, ms) => new Promise(ok => { const a = scrollY, t0 = performance.now(), f = t => { const x = Math.min(1, (t - t0) / ms); scrollTo(0, a + (y - a) * x); if (x < 1) requestAnimationFrame(f); else ok(); }; requestAnimationFrame(f); });
}

async function testaa(b, [w, h], sivu) {
  const tulos = [], ok = (n, e, x) => tulos.push([n, e, x]), c = await b.newContext({ viewport: { width: w, height: h }, ...(w < 700 ? { isMobile: true, hasTouch: true } : {}) }); await c.addInitScript(mittari);
  const avaa = async () => { const p = await c.newPage(); p.on('pageerror', e => ok('virhe', false, e.message)); await p.goto(osoite(sivu)); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(500); await p.evaluate(() => mittari.muista()); return p; }, lue = p => p.evaluate(() => mittari.lue());
  const vie = (p, vaihe, alas, ms) => p.evaluate(([v, alas, ms]) => { mittari.vaihe = v; const y = alas ? document.documentElement.scrollHeight - innerHeight : 0; return liuu(y, ms || Math.abs(y - scrollY) / 1.4); }, [vaihe, alas, ms]); // ilman aikaa rauhallinen 1,4 px/ms
  await c.route('**/kohtaus.js', async r => { await new Promise(r => setTimeout(r, 500)); r.continue(); }); let p = await avaa(), m = await lue(p); ok('ensinäkymä luettavissa, vaikka kohtaus.js viipyy', !m.piilossa.length && !m.nousut.length, m.piilossa[0]); await p.close(); await c.unroute('**/kohtaus.js');
  await c.route('**/*.woff2', async r => { await new Promise(r => setTimeout(r, 1500)); r.continue(); }); p = await c.newPage(); await p.goto(osoite(sivu)); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(100); await p.evaluate(() => { mittari.piilossa.length = 0; }); await p.waitForTimeout(300); m = await lue(p); ok('ensinäkymä luettavissa 0,1 s fonttien tulosta', !m.piilossa.length && !m.nousut.length, m.piilossa[0]); await p.close(); await c.unroute('**/*.woff2');
  p = await avaa(); m = await lue(p); ok('ensinäkymä luettavissa ensimmäisestä ruudusta', !m.piilossa.length && !m.nousut.length, m.piilossa[0]);
  await vie(p, 'alas', 1); await p.waitForTimeout(1900); m = await lue(p); const n = m.nousut.length, otsikot = Object.values(Object.groupBy(m.nousut.filter(x => x.otsikko), x => x.otsikko)), pisin = f => Math.max(0, ...otsikot.flatMap(f));
  ok('rivien väli 80 ms', pisin(o => o.slice(1).map((x, i) => Math.abs(x.viive - o[i].viive - 80))) < 1, `${otsikot.length} otsikkoa, ${n} nousua`); ok('rivitys ja paikat pysyvät', pisin(o => o.at(-1).siirto ?? 0) < 1, `siirto enintään ${pisin(o => o.at(-1).siirto ?? 0).toFixed(2)} px`);
  ok('alkaa vasta selvästi ruudulla', m.nousut.every(x => x.kohta < .951), `alin ${(Math.max(0, ...m.nousut.map(x => x.kohta)) * 100).toFixed(0)} % korkeudesta`); ok('alhaalla kaikki valmiina, tekstit samat', !m.kesken.length && !m.muuttui && !m.piilossa.length, m.kesken[0] || m.piilossa[0]);
  await vie(p, 'ylös', 0); await vie(p, 'uudelleen alas', 1, 1500); await vie(p, 'nopeasti ylös', 0, 700); m = await lue(p); ok('ylös ja uudelleen: ei piiloudu eikä animoidu', m.nousut.length === n && !m.piilossa.length, m.piilossa[0]); await p.close();
  p = await avaa(); await vie(p, 'alas', 1, 900); await p.waitForTimeout(1500); const kesken = (await lue(p)).kesken; await vie(p, 'ylös', 0); m = await lue(p); ok('nopean pyyhkäisyn jälkeen kaikki valmiina', !kesken.length && !m.piilossa.length, kesken[0] || m.piilossa[0]); await p.close();
  p = await avaa(); await p.evaluate(() => { mittari.vaihe = 'alas'; scrollTo(0, 1e6); }); await p.waitForTimeout(250); m = await lue(p); ok('hyppy loppuun: heti luettavissa', !m.kesken.length, m.kesken[0]); await c.close();
  for (const [nimi, o] of [['vähennetty liike', { reducedMotion: 'reduce' }], ['ilman JavaScriptiä', { javaScriptEnabled: false }]]) {
    const k = await b.newContext({ viewport: { width: w, height: h }, ...o }), q = await k.newPage(); await q.goto(osoite(sivu)); await q.waitForTimeout(300);
    const himmeat = await q.locator('main').evaluate(e => [...e.querySelectorAll('h1,h2,h3,dt,dd,summary,figcaption,p,.go,.btn')].filter(e => { let o = 1; for (let k = e; k; k = k.parentElement) { const s = getComputedStyle(k); o *= s.visibility === 'hidden' ? 0 : s.opacity; } return e.getClientRects().length && o < 1 && !e.closest('form'); }).map(e => e.textContent.trim().slice(0, 24))); ok(nimi + ': kaikki näkyy heti', !himmeat.length, himmeat[0]); await k.close();
  }
  return tulos;
}
(async () => {
  const b = await chromium.launch(), jono = KOOT.flatMap(k => SIVUT.map(s => [k, s])); let ok = true;
  await Promise.all([0, 1, 2, 3].map(async () => { for (let t; t = jono.shift();) for (const [n, e, x] of await testaa(b, ...t)) { ok &&= e; console.log(e ? 'PASS' : 'FAIL', t[0].join('x'), t[1], n + (x ? ': ' + x : '')); } }));
  await b.close(); process.exit(ok ? 0 : 1);
})();
