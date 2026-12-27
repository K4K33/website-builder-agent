// Tablettikuvat demoista samasta 3D-näyttämöstä kuin hero: node tools/tabletit.js <väliaikaiskansio> [nimi]
// Demon sisältö on sen omaa; paluulinkki Kaurivoon poistetaan ja päivämäärät jätetään pois, jotta kuva ei vanhene.
const { chromium } = require('playwright'), { execFileSync } = require('child_process'), fs = require('fs'), path = require('path');
// p = asento (hero-liikkeen kohta); alhaalla = kaappaus vierityksen loppupäässä, koska loppuasennossa näyttö on vieritetty loppuun
const KUVAT = [{ nimi: 'kuura', osio: '#varaus', p: .36 }, { nimi: 'sauma', osio: null, p: 1, alhaalla: true }, { nimi: 'poyta' }];
(async () => {
  const tmp = process.argv[2], juuri = path.join(__dirname, '..'), b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  if (!process.argv[3] || process.argv[3] === 'siru') { // kaikkien kohtausten näyttösivu (nayttamo.js, hero.html): Siru-demon alku ilman JavaScriptiä, jolloin aukiolo on kiinteä eikä "Tänään suljettu"
    const s = await b.newPage({ viewport: { width: 480, height: 672 }, deviceScaleFactor: 1024 / 480, javaScriptEnabled: false }); await s.goto('http://localhost:8771/kaurivo-sivusto/demot/siru.html', { waitUntil: 'networkidle' });
    await s.screenshot({ path: `${tmp}/siru-0.png`, fullPage: true, clip: { x: 0, y: 0, width: 480, height: 960 }, style: 'html{scrollbar-width:none}.fic{display:none}' }); await s.close();
    execFileSync('python3', ['-c', `from PIL import Image; Image.open('${tmp}/siru-0.png').convert('RGB').resize((1024,2048),Image.LANCZOS).save('${juuri}/img/siru-0.webp',quality=82,method=6)`]); console.log('siru-0', fs.statSync(`${juuri}/img/siru-0.webp`).size);
  }
  await Promise.all(KUVAT.filter(k => !process.argv[3] || k.nimi === process.argv[3]).map(async k => {
    if (k.nimi === 'poyta') { // etusivun alun pysäytyskuvat = 3D:n ensimmäinen ruutu näyttö pimeänä ja päällä. Tulostetut luvut kuuluvat tiedostoon site.css (.poyta, .sivulla) ja parts/hero.html.
      const W = 1800, H = 1700, w = 420, r = { x: 924, y: 336, w, h: 900 };
      for (const [tiedosto, k2, laatu, valo] of [['poyta', 1, 58, 0], ['poyta-iso', 2, 74, 0], ['poyta-paalla', 1, 58, 1], ['poyta-paalla-iso', 2, 74, 1]]) {
        const n = await b.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: k2 }); await n.goto('http://localhost:8771/kaurivo-sivusto/tools/koe.html'); await n.waitForFunction(() => document.title === 'ok', null, { timeout: 60000 });
        const t = await n.evaluate(([r, valo]) => {
          const g = n.renderer.render; let s, c; n.renderer.render = (a, b) => { s = a; c = b; g.call(n.renderer, a, b); }; const h = n.sukella(0, r).h; r = { ...r, h }; const t = n.sukella(0, r, r, valo);
          s.traverse(o => { if (o.material?.uniforms?.valo) { const { width, height } = o.geometry.parameters; t.kulmat = [[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([x, y]) => { const v = o.localToWorld(o.position.clone().set(x * width / 2, y * height / 2, 0)).project(c); return [(v.x + 1) * 50, (1 - v.y) * 50 * innerHeight / innerWidth]; }); t.suhde = height / width; } }); return t;
        }, [r, valo]); await n.screenshot({ path: `${tmp}/${tiedosto}.png` }); await n.close();
        execFileSync('python3', ['-c', `from PIL import Image; Image.open('${tmp}/${tiedosto}.png').convert('RGB').save('${juuri}/img/${tiedosto}.webp', quality=${laatu}, method=6)`]);
        console.log(tiedosto, W * k2, H * k2, fs.statSync(`${juuri}/img/${tiedosto}.webp`).size, 'suhteessa tabletin leveyteen: leveys', (W / t.w).toFixed(4), 'vasen', (t.x / t.w).toFixed(4), 'ylä', (t.y / t.w).toFixed(4), 'tabletin korkeus', (t.h / t.w).toFixed(4));
        if (tiedosto === 'poyta') { // .sivulla: suorakaide a × b (prosenttia kuvan leveydestä) näytön neljään kulmaan
          const a = 24, b = a * t.suhde, [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = t.kulmat, sx = x0 - x1 + x2 - x3, sy = y0 - y1 + y2 - y3, d1 = x1 - x2, d2 = x3 - x2, e1 = y1 - y2, e2 = y3 - y2, n = d1 * e2 - d2 * e1, g = (sx * e2 - d2 * sy) / n, h = (d1 * sy - sx * e1) / n, f = v => v.toFixed(5);
          console.log(`.sivulla{width:${a}cqw;height:${b.toFixed(2)}cqw;transform:matrix3d(${f((x1 - x0 + g * x1) / a)},${f((y1 - y0 + g * y1) / a)},0,calc(${f(g / a)}/var(--k)),${f((x3 - x0 + h * x3) / b)},${f((y3 - y0 + h * y3) / b)},0,calc(${f(h / b)}/var(--k)),0,0,1,0,calc(${f(x0)}*var(--k)),calc(${f(y0)}*var(--k)),0,1)}`);
        }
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
