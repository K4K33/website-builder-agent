// Tablettikuvat demoista samasta 3D-näyttämöstä kuin hero: node tools/tabletit.js <väliaikaiskansio> [nimi]
// Demon sisältö on sen omaa; Kaurivon ilmoituspalkki poistetaan (merkintä on kuvan alla) ja päivämäärät jätetään pois, jotta kuva ei vanhene.
const { chromium } = require('playwright'), { execFileSync } = require('child_process'), fs = require('fs'), path = require('path');
// p = asento (hero-liikkeen kohta); alhaalla = kaappaus vierityksen loppupäässä, koska loppuasennossa näyttö on vieritetty loppuun
const KUVAT = [{ nimi: 'kuura', osio: '#varaus', p: .36 }, { nimi: 'ahven', osio: null, p: 1, alhaalla: true }, { nimi: 'poyta' }];
(async () => {
  const tmp = process.argv[2], juuri = path.join(__dirname, '..'), b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  await Promise.all(KUVAT.filter(k => !process.argv[3] || k.nimi === process.argv[3]).map(async k => {
    if (k.nimi === 'poyta') { // etusivun alun pysäytyskuva = 3D:n ensimmäinen ruutu. Tulostetut luvut kuuluvat tiedostoon site.css (.poyta) ja parts/hero.html.
      const W = 1800, H = 1700, w = 420, r = { x: 924, y: 336, w, h: 900 };
      for (const [tiedosto, k2, laatu] of [['poyta', 1, 58], ['poyta-iso', 2, 74]]) {
        const n = await b.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: k2 }); await n.goto('http://localhost:8771/kaurivo-sivusto/tools/koe.html'); await n.waitForFunction(() => document.title === 'ok', null, { timeout: 60000 });
        const t = await n.evaluate(r => { const h = n.sukella(0, r).h; return n.sukella(0, { ...r, h }); }, r); await n.screenshot({ path: `${tmp}/${tiedosto}.png` }); await n.close();
        execFileSync('python3', ['-c', `from PIL import Image; Image.open('${tmp}/${tiedosto}.png').convert('RGB').save('${juuri}/img/${tiedosto}.webp', quality=${laatu}, method=6)`]);
        console.log(tiedosto, W * k2, H * k2, fs.statSync(`${juuri}/img/${tiedosto}.webp`).size, 'suhteessa tabletin leveyteen: leveys', (W / t.w).toFixed(4), 'vasen', (t.x / t.w).toFixed(4), 'ylä', (t.y / t.w).toFixed(4), 'tabletin korkeus', (t.h / t.w).toFixed(4));
      } return;
    }
    {
    const s = await b.newPage({ viewport: { width: 480, height: 672 }, deviceScaleFactor: 1024 / 480, reducedMotion: 'reduce' });
    await s.goto(`http://localhost:8771/kaurivo-sivusto/demot/${k.nimi}.html`);
    await s.evaluate(async osio => { document.querySelector('.fic')?.remove(); document.querySelectorAll('img').forEach(i => i.loading = 'eager'); await Promise.all([...document.images].map(i => i.decode())); await document.fonts.ready;
      document.head.insertAdjacentHTML('beforeend', '<style>html{scrollbar-width:none;scroll-behavior:auto!important}</style>'); document.querySelectorAll("#days .ch").forEach(b => b.innerHTML = b.innerHTML.replace(/ \d+\.\d+\./, "")); if (osio) scrollTo(0, document.querySelector(osio).getBoundingClientRect().top + scrollY); }, k.osio);
    await s.waitForTimeout(400); await s.screenshot({ path: `${tmp}/${k.nimi}-naytto.png` }); await s.close();
    execFileSync('python3', ['-c', `
from PIL import Image
im=Image.open('${tmp}/${k.nimi}-naytto.png').convert('RGB').resize((1024,1434),Image.LANCZOS)
t=Image.new('RGB',(1024,10240),im.getpixel((4,1430))); t.paste(im,(0,${k.alhaalla ? '10240-1434' : '0'}))
for i in range(5): t.crop((0,i*2048,1024,(i+1)*2048)).save(f'${tmp}/${k.nimi}-{i}.webp',quality=95)
`]);
    }
    const w = 560, h = 720, n = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2.15 });
    await n.route(/siru-\d\.webp/, r => r.fulfill({ path: `${tmp}/${k.nimi}-${r.request().url().match(/siru-(\d)/)[1]}.webp` }));
    await n.goto('http://localhost:8771/kaurivo-sivusto/tools/koe.html'); await n.waitForFunction(() => document.title === 'ok', null, { timeout: 60000 });
    await n.evaluate(([p, k]) => window.n.piirra(p, k), [k.p, { x: 24, y: 14, w: w - 48, h: h - 60 }]); await n.screenshot({ path: `${tmp}/${k.nimi}.png` });
    execFileSync('python3', ['-c', `
from PIL import Image
im=Image.open('${tmp}/${k.nimi}.png').convert('RGB')
for w in (700,1100): im.resize((w,round(w*im.height/im.width)),Image.LANCZOS).save(f'${juuri}/img/${k.nimi}-tabletti-{w}.webp',quality=78,method=6)
`]);
    for (const w of [700, 1100]) console.log(k.nimi, w, fs.statSync(`${juuri}/img/${k.nimi}-tabletti-${w}.webp`).size);
  })); await b.close();
})();
