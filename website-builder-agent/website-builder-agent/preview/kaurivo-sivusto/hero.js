// Hero: natiivi vieritys → etenemä p (0…1) → tekstit ja 3D-näyttämö. 3D haetaan vasta, kun pysäytyskuva on näkyvissä.
const juuri = document.documentElement, hero = document.querySelector('.hero'), lava = hero.querySelector('.lava');
const canvas = lava.querySelector('canvas'), alku = lava.querySelector('.alku'), merkinta = lava.querySelector('.merkinta');
const tekstit = [...lava.querySelectorAll('.t')], pakota = /[?&]3d/.test(location.search);
// Tekstin vaihto käynnistyy vierityskohdasta mutta kulkee ajassa loppuun: pysähtyneellä ruudulla on aina yksi kokonainen teksti.
// Vaihdon tila v kulkee 0…2 (0,9 s). 1. vaihto: teksti, sitten tabletti. 2. vaihto: tabletti alta pois, sitten teksti.
const VAIHDOT = [.145, .805], v = [0, 0], RAKO = 18; // pyyhkivän rajan molemmin puolin jäävä väli, jotta otsikot eivät näytä osuvan toisiinsa
const rajaa = (x, a, b) => Math.min(b, Math.max(a, x)), sileys = (p, a, b) => { const t = rajaa((p - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

let W = 0, H = 0, kehykset = [], naytto = null, p = 0, viime = 0, silmukka = 0, dpr = 1, hidas = [], tarkka = 0, yla = 0, ala = 0;
function mittaa() {
  W = lava.clientWidth; H = lava.clientHeight;
  const g = parseFloat(getComputedStyle(lava).paddingLeft), levea = W / H > 1.05, ylos = 76, alas = merkinta.offsetHeight + 34;
  yla = Math.min(...tekstit.map(t => t.offsetTop)) - 24 - RAKO; ala = Math.max(...tekstit.map(t => t.offsetTop + t.offsetHeight)) + 24 + RAKO;
  kehykset = tekstit.map((t, i) => {
    if (levea) { const x = t.offsetLeft + t.offsetWidth + 40; return { x, y: ylos + (i ? 0 : 40), w: W - g - x, h: H - ylos - alas - (i ? 0 : 60) }; }
    const y = t.offsetTop + t.offsetHeight + (i === 1 ? 20 : 26), r = i === 1 ? 12 : g; return { x: r, y, w: W - 2 * r, h: H - y - alas };
  });
}
function kehys(p) { // tabletin alue etenemän mukaan; siirtyy vain, kun kumpikaan teksti ei ole tiellä
  const [a, b, c] = kehykset, s = sileys(p, .15, .46) * sileys(v[0], 1, 2), u = sileys(v[1], 0, 1), o = {}; for (const k of 'xywh') o[k] = a[k] + (b[k] - a[k]) * s + (c[k] - b[k]) * u; return o;
}
function asetaAlku() { // pysäytyskuva on sama kappale samassa kohdassa kuin 3D:n ensimmäinen ruutu
  const [w, , x, y, tw, th] = alku.dataset.mitat.split(' ').map(Number), k = kehykset[0], s = Math.min(k.w / tw, k.h / th);
  alku.style.cssText = `width:${w * s}px;left:${k.x + k.w / 2 - (x + tw / 2) * s}px;top:${k.y + k.h / 2 - (y + th / 2) * s}px`;
}
const etenema = () => rajaa(-hero.getBoundingClientRect().top / (hero.offsetHeight - H), 0, 1);
function tekstiksi(p) {
  // Raja pyyhkii ylhäältä alas: sen yläpuolella on uusi teksti, alapuolella vanha. Tekstit eivät osu päällekkäin eikä kohta tyhjene.
  const raja = w => yla + (ala - yla) * w, rajat = [ala, raja(sileys(v[0], 0, 1)), raja(sileys(v[1], 1, 2)), yla];
  tekstit.forEach((t, i) => { t.style.opacity = 1; t.style.clipPath = `inset(${rajat[i + 1] + RAKO - t.offsetTop}px -24px ${t.offsetTop + t.offsetHeight - rajat[i] + RAKO}px)`; });
  merkinta.style.opacity = sileys(p, .15, .20);
}
function ruutu(nyt) {
  const dt = rajaa(nyt - viime, 1, 64), /* ensimmäisen ruudun aikaleima voi olla herätystä vanhempi */ tavoite = etenema(); viime = nyt;
  p += rajaa((tavoite - p) * (1 - Math.exp(-dt / 110)), -dt * .0012, dt * .0012); // enintään 1,2 koko liikettä sekunnissa: iso harppaus toistuu liikkeenä, ei hyppynä
  if (Math.abs(tavoite - p) < .0002) p = tavoite;
  VAIHDOT.forEach((raja, i) => { v[i] = rajaa(v[i] + (p >= raja ? dt : -dt) / 450, 0, 2); });
  const liikkuu = p !== tavoite || v.some((x, i) => x !== (p >= VAIHDOT[i] ? 2 : 0));
  tekstiksi(p); const r = naytto.piirra(p, kehys(p)); window.__hero = { p, tabletti: r, liikkuu };
  if (liikkuu) {
    hidas.push(dt); if (hidas.length > 12) { const ka = hidas.reduce((a, b) => a + b) / hidas.length; hidas = []; if (ka > 26 && dpr > 1.25) { dpr = Math.max(1.25, dpr * .75); naytto.koko(W, H, dpr); } }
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
    dpr = Math.min(devicePixelRatio || 1, 2); /* liikkeessä enintään 2x, pysähtyneenä täysi tarkkuus */ mittaa(); n.koko(W, H, dpr); n.piirra(0, kehys(0)); naytto = n;
    juuri.classList.add('valmis'); juuri.dataset.hero = '3d'; heraa();
  } catch (e) { kuvaksi(e.message); }
}
if (juuri.classList.contains('liike')) {
  mittaa(); tekstiksi(0);
  // Tabletin paikka lasketaan otsikon leveydestä, joten kuva näytetään vasta oikeilla kirjaimilla (muuten se hypähti noin 100 px). Enintään 1,2 s odotus.
  Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 1200))]).then(() => { mittaa(); asetaAlku(); heraa(); });
  addEventListener('scroll', heraa, { passive: true });
  addEventListener('resize', () => { if (!juuri.classList.contains('liike') || (lava.clientWidth === W && lava.clientHeight === H)) return; mittaa(); asetaAlku(); if (naytto) { naytto.koko(W, H, dpr); heraa(); } });
  matchMedia('(prefers-reduced-motion:reduce)').addEventListener('change', e => { if (e.matches && naytto) kuvaksi('vähennetty liike'); });
  // Näppäimistöllä painikkeeseen siirryttäessä vieritys tuo sen tekstin näkyviin, johon painike kuuluu
  tekstit.forEach((t, i) => t.querySelector('.nappi')?.addEventListener('focus', () => { if (i ? etenema() < .92 : etenema() >= VAIHDOT[0]) scrollTo({ top: i ? hero.offsetTop + hero.offsetHeight - H : 0, behavior: 'instant' }); }));
  if (document.readyState === 'complete') aloita(); else addEventListener('load', aloita, { once: true });
}
