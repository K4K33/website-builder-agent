// Hero: natiivi vieritys → etenemä p (0…1) → tekstit ja 3D-näyttämö. 3D haetaan vasta, kun pysäytyskuva on näkyvissä.
const juuri = document.documentElement, hero = document.querySelector('.hero'), lava = hero.querySelector('.lava');
const canvas = lava.querySelector('canvas'), alku = lava.querySelector('.alku'), merkinta = lava.querySelector('.merkinta');
const tekstit = [...lava.querySelectorAll('.t')], pakota = /[?&]3d/.test(location.search);
// Kunkin tekstin ikkuna: [tulo alkaa, tulo valmis, lähtö alkaa, poissa]. Ikkunat eivät mene lomittain: yksi teksti kerrallaan.
const IKKUNAT = [[-2, -1, .10, .145], [.165, .205, .79, .82], [.87, .91, 2, 3]];
const rajaa = (x, a, b) => Math.min(b, Math.max(a, x)), sileys = (p, a, b) => { const t = rajaa((p - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

let W = 0, H = 0, kehykset = [], naytto = null, p = 0, viime = 0, silmukka = 0, dpr = 1, hidas = [], tarkka = 0;
function mittaa() {
  W = lava.clientWidth; H = lava.clientHeight;
  const g = parseFloat(getComputedStyle(lava).paddingLeft), levea = W / H > 1.05, ylos = 76, alas = merkinta.offsetHeight + 34;
  kehykset = tekstit.map((t, i) => {
    if (levea) { const x = t.offsetLeft + t.offsetWidth + 40; return { x, y: ylos + (i ? 0 : 40), w: W - g - x, h: H - ylos - alas - (i ? 0 : 60) }; }
    const y = t.offsetTop + t.offsetHeight + (i === 1 ? 20 : 26), r = i === 1 ? 12 : g; return { x: r, y, w: W - 2 * r, h: H - y - alas };
  });
}
function kehys(p) { // tabletin alue etenemän mukaan; siirtyy vain, kun kumpikaan teksti ei ole tiellä
  const [a, b, c] = kehykset, s = sileys(p, .15, .46), u = sileys(p, .805, .875), o = {}; for (const k of 'xywh') o[k] = a[k] + (b[k] - a[k]) * s + (c[k] - b[k]) * u; return o;
}
function asetaAlku() { // pysäytyskuva on sama kappale samassa kohdassa kuin 3D:n ensimmäinen ruutu
  const [w, , x, y, tw, th] = alku.dataset.mitat.split(' ').map(Number), k = kehykset[0], s = Math.min(k.w / tw, k.h / th);
  alku.style.cssText = `width:${w * s}px;left:${k.x + k.w / 2 - (x + tw / 2) * s}px;top:${k.y + k.h / 2 - (y + th / 2) * s}px`;
}
const etenema = () => rajaa(-hero.getBoundingClientRect().top / (hero.offsetHeight - H), 0, 1);
function tekstiksi(p) {
  tekstit.forEach((t, i) => { const [a, b, c, d] = IKKUNAT[i], tulo = sileys(p, a, b), lahto = sileys(p, c, d), o = tulo * (1 - lahto); t.style.opacity = o; t.style.transform = `translateY(${(1 - tulo) * 28 - lahto * 10}px)`; t.style.pointerEvents = o > .5 ? '' : 'none'; });
  merkinta.style.opacity = sileys(p, .15, .20);
}
function ruutu(nyt) {
  const dt = Math.min(64, nyt - viime || 16), tavoite = etenema(); viime = nyt;
  p += rajaa((tavoite - p) * (1 - Math.exp(-dt / 110)), -dt * .0012, dt * .0012); // enintään 1,2 koko liikettä sekunnissa: iso harppaus toistuu liikkeenä, ei hyppynä
  if (Math.abs(tavoite - p) < .0002) p = tavoite;
  tekstiksi(p); const r = naytto.piirra(p, kehys(p)); window.__hero = { p, tabletti: r };
  if (p !== tavoite) {
    hidas.push(dt); if (hidas.length > 24) { const ka = hidas.reduce((a, b) => a + b) / hidas.length; hidas = []; if (ka > 26 && dpr > 1.25) { dpr = Math.max(1.25, dpr * .75); naytto.koko(W, H, dpr); } }
    clearTimeout(tarkka); silmukka = requestAnimationFrame(ruutu);
  } else { // pysähtynyt kuva piirretään aina täydellä tarkkuudella
    silmukka = 0; hidas = []; const taysi = Math.min(devicePixelRatio || 1, 3);
    if (dpr < taysi) tarkka = setTimeout(() => { if (silmukka) return; naytto.koko(W, H, taysi); naytto.piirra(p, kehys(p)); }, 160);
  }
}
const heraa = () => { if (!naytto || silmukka) return; clearTimeout(tarkka); if (dpr < Math.min(devicePixelRatio || 1, 3)) naytto.koko(W, H, dpr); viime = performance.now(); silmukka = requestAnimationFrame(ruutu); };
function kuvaksi(syy) { // heikko laite tai virhe: sama sisältö pysäytyskuvana, sivu ei hypähdä lukijan alta
  const ennen = hero.offsetHeight, ohi = scrollY > hero.offsetTop + ennen - H; cancelAnimationFrame(silmukka); naytto = null;
  window.pysaytyskuva(); for (const t of [...tekstit, merkinta]) t.style.cssText = ''; juuri.dataset.hero = 'kuva: ' + syy; if (ohi) scrollBy({ top: hero.offsetHeight - ennen, behavior: 'instant' });
}
async function aloita() {
  try {
    await alku.decode();
    await new Promise(r => 'requestIdleCallback' in window ? requestIdleCallback(r, { timeout: 600 }) : setTimeout(r, 200));
    const { luo } = await import('./nayttamo.js'), n = await luo(canvas, { pakota }); await n.valmistele();
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); kuvaksi('yhteys grafiikkaan katkesi'); });
    dpr = Math.min(devicePixelRatio || 1, 3); mittaa(); n.koko(W, H, dpr); n.piirra(0, kehys(0)); naytto = n;
    juuri.classList.add('valmis'); juuri.dataset.hero = '3d'; heraa();
  } catch (e) { kuvaksi(e.message); }
}
if (juuri.classList.contains('liike')) {
  mittaa(); asetaAlku(); tekstiksi(0);
  document.fonts.ready.then(() => { mittaa(); asetaAlku(); heraa(); });
  addEventListener('scroll', heraa, { passive: true });
  addEventListener('resize', () => { if (!juuri.classList.contains('liike') || (lava.clientWidth === W && lava.clientHeight === H)) return; mittaa(); asetaAlku(); if (naytto) { naytto.koko(W, H, dpr); heraa(); } });
  matchMedia('(prefers-reduced-motion:reduce)').addEventListener('change', e => { if (e.matches && naytto) kuvaksi('vähennetty liike'); });
  lava.querySelector('.nappi').addEventListener('focus', () => { if (etenema() < .92) scrollTo({ top: hero.offsetTop + hero.offsetHeight - H, behavior: 'instant' }); });
  if (document.readyState === 'complete') aloita(); else addEventListener('load', aloita, { once: true });
}
