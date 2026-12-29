// Työprosessin tarjous (omistaja 28.12.2026): tekstit ja pikkukuvat eivät ole päällekkäin yhdessäkään ruudussa, rivin teksti tulee vasta kuvan asetuttua, hinta viimeisenä, ja koottu pysyy koottuna.
// Valmis tarjous näkyy vähintään puoli sekuntia ennen kuin paperi lähtee, vaikka sivua vieritetään pysähtymättä 420 px/s (29.12.2026).
// python3 -m http.server 8771 -d .. & node tools/tarjoustesti.js [390x660]
const { chromium } = require('playwright'), KOOT = process.argv[2] ? [process.argv[2].split('x').map(Number)] : [[390, 660], [360, 560], [1440, 900], [1366, 768]];

function mittari() { // sivulla: tarjouksen kuvien ja tekstien näkyvät laatikot jokaisesta ruudusta
  const $$ = s => [...document.querySelectorAll(s)], loki = window.loki = [];
  const nakyy = e => { let o = 1; for (let k = e; k; k = k.parentElement) { const s = getComputedStyle(k); if (s.visibility === 'hidden') return 0; o *= s.opacity; } return o > .02; };
  const laatikko = (e, teksti) => {
    if (!nakyy(e)) return null; let k = e; if (teksti) { k = document.createRange(); k.selectNodeContents(e); } const { left, top, right, bottom } = k.getBoundingClientRect(), maski = +(getComputedStyle(e).clipPath.match(/[-\d.]+(?=%)/g)?.[2] || 0);
    return { l: left, y: top, r: right, a: bottom - (bottom - top) * maski / 100, valmis: !maski };
  };
  addEventListener('load', () => {
    const li = $$('.tarjous li'), hinta = document.querySelector('.tarjous strong'), muut = $$('.tarjous .otsake>*,.vaihe:nth-child(3) :is(h2,p)');
    if (!hinta) return; // Firefox ajaa tämän myös tyhjällä aloitussivulla
    const ruutu = () => { if (nakyy(document.querySelector('.tarjous'))) loki.push({ aika: performance.now(), kuvat: li.map(e => laatikko(e.firstElementChild)), paikat: li.map(e => e.style.transform + e.firstElementChild.style.transform), tekstit: [...li.map(e => e.lastElementChild), hinta].map(e => laatikko(e, 1)), muut: muut.map(e => laatikko(e, 1)), paperi: document.querySelector('.tarjous').getBoundingClientRect().toJSON(), jana: document.querySelector('.rata').getBoundingClientRect().top, vaihe: window.vaihe }); requestAnimationFrame(ruutu); }; requestAnimationFrame(ruutu);
  });
  window.kohtaan = (q, ms) => new Promise(ok => { const e = document.querySelector('.aika'), a = scrollY, y = a + e.getBoundingClientRect().top + q * (e.offsetHeight - document.querySelector('.otos').clientHeight), t0 = performance.now(), f = t => { const x = Math.min(1, (t - t0) / (ms || Math.abs(y - a) / .42)); scrollTo(0, a + (y - a) * x); if (x < 1) requestAnimationFrame(f); else ok(); }; requestAnimationFrame(f); });
}
const osuu = (a, b) => a && b && Math.min(a.r, b.r) > Math.max(a.l, b.l) && Math.min(a.a, b.a) > Math.max(a.y, b.y);

async function testaa(b, [w, h], nimi, liike) {
  const c = await b.newContext({ viewport: { width: w, height: h }, ...(w < 700 ? { isMobile: true, hasTouch: true } : {}) }); await c.addInitScript(mittari); const p = await c.newPage(), virheet = []; p.on('pageerror', e => virheet.push(e.message));
  await p.goto('http://localhost:8771/kaurivo-sivusto/prosessi.html'); await p.waitForFunction(() => document.documentElement.classList.contains('ladattu')); await p.waitForTimeout(400);
  for (const [q, ms, lepo = 0] of liike) { await p.evaluate(([q, ms]) => { window.vaihe = q; return kohtaan(q, ms); }, [q, ms]); await p.waitForTimeout(lepo); }
  const loki = await p.evaluate(() => loki), loppu = loki.at(-1).paikat, valmis = [0, 0, 0, 0]; await c.close();
  loki.forEach((r, n) => {
    const v = t => virheet.push(`ruutu ${n} (${r.vaihe}): ${t}`);
    r.kuvat.forEach((k, i) => { [...r.tekstit, ...r.muut].forEach((t, j) => osuu(k, t) && v(`kuva ${i} ja teksti ${j}`)); for (let j = i + 1; j < 3; j++) if (osuu(k, r.kuvat[j])) v(`kuvat ${i} ja ${j}`); if (i && k && r.paikat[i - 1] !== loppu[i - 1]) v(`kuva ${i} ennen kuin edellinen on paikallaan`); });
    if (nimi.startsWith('nopeasti') && r.vaihe !== 1 && !r.tekstit.every(t => t?.valmis)) v('ohitettu ei ole valmis ylös tultaessa');
    r.tekstit.forEach((t, i) => { if (t && i < 3 && r.paikat[i] !== loppu[i]) v(`teksti ${i} ennen kuvaansa`); if (i === 3 && t && !r.tekstit.slice(0, 3).every(x => x?.valmis)) v('hinta ennen rivejä'); if (valmis[i] && !t?.valmis) v(`teksti ${i} piiloutui`); if (t?.valmis) valmis[i] = 1; });
  });
  if (nimi.startsWith('tasaisesti')) { const v = loki.filter(r => r.vaihe === .9 && r.tekstit[3]?.valmis), paikallaan = v.filter(r => Math.abs(r.paperi.left - v[0].paperi.left) < 12), ms = v.length ? Math.round(paikallaan.at(-1).aika - v[0].aika) : 0; nimi += ` (valmis näkyy ${ms} ms)`; if (ms < 500) virheet.push('paperi lähtee ennen kuin valmiin ehtii nähdä'); }
  if (!valmis.every(Boolean)) virheet.push('jäi kesken'); const { paperi, jana, muut } = loki.findLast(r => r.vaihe > .45 && r.vaihe < .75), teksti = muut.at(-1); // levossa paperi on janan yläpuolella eikä vaiheen tekstin päällä
  if (paperi.bottom > jana || paperi.top < teksti.a && paperi.left < teksti.r) virheet.push(`paperi ${paperi.top.toFixed()}–${paperi.bottom.toFixed()}, jana ${jana.toFixed()}`); console.log(virheet.length ? 'FAIL' : 'PASS', `${w}x${h}`, nimi + `: ${loki.length} ruutua`, virheet.slice(0, 3).join(' | ')); return !virheet.length;
}
(async () => {
  const b = await chromium.launch(), LIIKKEET = [['tasaisesti ohi', [[.3, 300, 300], [.9, 0], [.7, 600, 200]]], ['hitaasti ja ylös', [[.38, 300, 300], [.78, 9000, 300], [.3, 1500], [.7, 600, 200]]], ['nopeasti ja ylös', [[1, 900, 600], [.2, 2500], [.6, 500, 400]]], ['edestakaisin kesken koonnin', [[.4, 300, 300], [.5, 250, 250], [.38, 250], [.5, 250, 300], [.6, 300, 100], [.46, 250, 200], [.4, 300], [.72, 500, 4000]]]];
  const jono = KOOT.flatMap(k => LIIKKEET.map(l => [k, ...l])); let ok = true; await Promise.all([0, 1, 2].map(async () => { for (let t; t = jono.shift();) ok = await testaa(b, ...t) && ok; })); await b.close(); process.exit(ok ? 0 : 1);
})();
