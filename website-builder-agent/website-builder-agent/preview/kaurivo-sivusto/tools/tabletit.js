// Tablettikuvat demoista samasta 3D-näyttämöstä kuin hero: node tools/tabletit.js <väliaikaiskansio>
// Demon sisältö on sen omaa; Kaurivon ilmoituspalkki poistetaan (merkintä on kuvan alla) ja päivämäärät jätetään pois, jotta kuva ei vanhene.
const { chromium } = require('playwright'), { execFileSync } = require('child_process'), fs = require('fs'), path = require('path');
// p = asento (hero-liikkeen kohta); alhaalla = kaappaus vierityksen loppupäässä, koska loppuasennossa näyttö on vieritetty loppuun
const KUVAT = [{ nimi: 'kuura', osio: '#varaus', p: .36 }, { nimi: 'ahven', osio: null, p: 1, alhaalla: true }, { nimi: 'odottaa', p: 0, h: 500 }];
(async () => {
  const tmp = process.argv[2], juuri = path.join(__dirname, '..'), b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  await Promise.all(KUVAT.map(async k => {
    if (k.osio !== undefined) {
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
    const w = 560, h = k.h || 720, n = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2.15 });
    if (k.osio !== undefined) await n.route(/siru-\d\.webp/, r => r.fulfill({ path: `${tmp}/${k.nimi}-${r.request().url().match(/siru-(\d)/)[1]}.webp` }));
    await n.goto('http://localhost:8771/kaurivo-sivusto/tools/koe.html'); await n.waitForFunction(() => document.title === 'ok', null, { timeout: 60000 });
    await n.evaluate(([p, k]) => window.n.piirra(p, k), [k.p, k.h ? { x: 50, y: 40, w: w - 100, h: h - 110 } : { x: 24, y: 14, w: w - 48, h: h - 60 }]); await n.screenshot({ path: `${tmp}/${k.nimi}.png` });
    execFileSync('python3', ['-c', `
from PIL import Image
im=Image.open('${tmp}/${k.nimi}.png').convert('RGB')
for w in (700,1100): im.resize((w,round(w*im.height/im.width)),Image.LANCZOS).save(f'${juuri}/img/${k.nimi}${k.h ? '' : '-tabletti'}-{w}.webp',quality=78,method=6)
`]);
    for (const w of [700, 1100]) console.log(k.nimi, w, fs.statSync(`${juuri}/img/${k.nimi}${k.h ? '' : '-tabletti'}-${w}.webp`).size);
  })); await b.close();
})();
