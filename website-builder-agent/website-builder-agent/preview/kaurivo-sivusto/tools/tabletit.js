// Tablettikuvat demoista samasta 3D-näyttämöstä kuin hero: node tools/tabletit.js <väliaikaiskansio> [nimi]
// Demon sisältö on sen omaa; Kaurivon ilmoituspalkki poistetaan (merkintä on kuvan alla) ja päivämäärät jätetään pois, jotta kuva ei vanhene.
const { chromium } = require('playwright'), { execFileSync } = require('child_process'), fs = require('fs'), path = require('path');
// p = asento (hero-liikkeen kohta); alhaalla = kaappaus vierityksen loppupäässä, koska loppuasennossa näyttö on vieritetty loppuun
const KUVAT = [{ nimi: 'kuura', osio: '#varaus', p: .36 }, { nimi: 'ahven', osio: null, p: 1, alhaalla: true }, { nimi: 'alku' }];
(async () => {
  const tmp = process.argv[2], juuri = path.join(__dirname, '..'), b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  await Promise.all(KUVAT.filter(k => !process.argv[3] || k.nimi === process.argv[3]).map(async k => {
    if (k.nimi === 'alku') { // etusivun ensimmäinen kuva = 3D:n ensimmäinen ruutu; tulostettu data-mitat kuuluu tiedostoon parts/hero.html
      const n = await b.newPage({ viewport: { width: 1000, height: 760 }, deviceScaleFactor: 1.6 });
      await n.goto('http://localhost:8771/kaurivo-sivusto/tools/koe.html'); await n.waitForFunction(() => document.title === 'ok', null, { timeout: 60000 });
      const r = await n.evaluate(() => window.n.piirra(0, { x: 340, y: 200, w: 320, h: 400 })); await n.screenshot({ path: `${tmp}/alku.png` });
      execFileSync('python3', ['-c', `from PIL import Image; Image.open('${tmp}/alku.png').convert('RGB').save('${juuri}/img/alku.webp', quality=72, method=6)`]);
      return console.log('alku', fs.statSync(`${juuri}/img/alku.webp`).size, 'data-mitat', [1000, 760, ...['x', 'y', 'w', 'h'].map(a => r[a].toFixed(2))].join(' '));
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
