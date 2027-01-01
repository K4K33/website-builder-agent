// Tablettikuvat demoista samasta 3D-näyttämöstä kuin hero: node tools/tabletit.js <väliaikaiskansio> [nimi]
// Demon sisältö on sen omaa; paluulinkki Kaurivoon poistetaan ja päivämäärät jätetään pois, jotta kuva ei vanhene.
const { chromium } = require('playwright'), { execFileSync } = require('child_process'), fs = require('fs'), path = require('path');
// p = asento (hero-liikkeen kohta); alhaalla = kaappaus vierityksen loppupäässä, koska loppuasennossa näyttö on vieritetty loppuun
const KUVAT = [{ nimi: 'kuura', osio: '#varaus', p: .36 }, { nimi: 'sauma', osio: null, p: 1, alhaalla: true }, { nimi: 'poyta' }, { nimi: 'loppu' }];
// 10-bittinen AVIF: 8-bittinen WebP tekee tummasta pöydästä neliöitä. WebP on varalla vanhoille selaimille.
const avif = (png, leveys, laatu, ulos) => execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', png, '-vf', `format=gbrp16le,scale=${leveys}:-2:flags=lanczos+accurate_rnd:out_color_matrix=bt709:out_range=pc,format=yuv420p10le`, '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'iec61966-2-1', '-color_range', 'pc', '-frames:v', '1', '-c:v', 'libaom-av1', '-still-picture', '1', '-crf', String(laatu), '-cpu-used', '4', ulos]);
(async () => {
  const tmp = process.argv[2], juuri = path.join(__dirname, '..'), b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  if (!process.argv[3] || process.argv[3] === 'siru') { // näyttösivu: Siru-demo alusta ajanvaraukseen (siru-sivu, hero.html) ja sen alku pysäytyskuvien näytölle (siru-0). Kello on kiinteä, ja aukiolo on sama kuin ilman JavaScriptiä.
    for (const [nimi, lev, kork, laatu] of [['siru-0', 1024, 2048, 82], ['siru-sivu', 1080, 8807, 45]]) { // 1080: terävä 3x-näytöllä 446 px:n levyisiin puhelimiin asti
    const u = 'http://localhost:8771/kaurivo-sivusto/demot/siru.html', c = await b.newContext({ viewport: { width: 480, height: 687 }, deviceScaleFactor: lev / 480, reducedMotion: 'reduce' }), s = await c.newPage(); await s.clock.setFixedTime(new Date('2026-06-09T08:00:00')); await s.goto(u, { waitUntil: 'networkidle' });
    await s.evaluate(async auki => { document.querySelectorAll('img').forEach(i => i.loading = 'eager'); await Promise.all([...document.images].map(i => i.decode())); await document.fonts.ready; document.querySelector('#today').textContent = auki; document.querySelectorAll('#days .ch,#sum').forEach(e => { e.innerHTML = e.innerHTML.replace(/ \d+\.\d+\./, ''); }); }, (await (await fetch(u)).text()).match(/id="today"[^>]*>([^<]*)</)[1]);
    await s.screenshot({ path: `${tmp}/siru.png`, fullPage: true, style: 'html{scrollbar-width:none}.fic{display:none!important}body{padding-top:0!important}' }); await c.close();
    execFileSync('python3', ['-c', `from PIL import Image; Image.open('${tmp}/siru.png').convert('RGB').crop((0,0,${lev},${kork})).save('${juuri}/img/${nimi}.webp',quality=${laatu},method=6)`]); console.log(nimi, fs.statSync(`${juuri}/img/${nimi}.webp`).size); }
  }
  await Promise.all(KUVAT.filter(k => !process.argv[3] || k.nimi === process.argv[3]).map(async k => {
    if (k.nimi === 'loppu') { // etusivun loppu ilman 3D:tä: viimeinen asento näyttö pimeänä. Tulostaa näytön sivun muunnoksen tiedostoon site.css (.naytto): --k on tabletin leveys jaettuna 650:llä.
      const n = await b.newPage({ viewport: { width: 1100, height: 1240 }, deviceScaleFactor: 2 }); await n.goto('http://localhost:8771/kaurivo-sivusto/tools/koe.html?tyhja'); await n.waitForFunction(() => document.title === 'ok', null, { timeout: 60000 });
      const m = (await n.evaluate(() => { const T = { x: 225, y: 207, w: 650, h: 826, l: 546, k: 781.17 }; window.n.syty(1, T); return T.m; })).match(/-?[\d.]+(e-?\d+)?(?=[,)])/g).map(Number), f = (x, d) => +x.toFixed(d);
      console.log(`matrix3d(${m.map((x, i) => i === 3 || i === 7 ? `calc(${f(x, 8)}/var(--k))` : i === 12 || i === 13 ? `calc(${f(x, 3)}*var(--k))` : f(x, 6))})`); await n.screenshot({ path: `${tmp}/loppu.png` }); await n.close();
      execFileSync('python3', ['-c', `from PIL import Image; Image.open('${tmp}/loppu.png').convert('RGB').resize((1100,1240),Image.LANCZOS).save('${juuri}/img/loppu-tabletti.webp',quality=60,method=6)`]); avif(`${tmp}/loppu.png`, 2200, 24, `${juuri}/img/loppu-tabletti.avif`); console.log('loppu-tabletti', fs.statSync(`${juuri}/img/loppu-tabletti.webp`).size); return;
    }
    if (k.nimi === 'poyta') { // etusivun alku: 3D:n ensimmäinen ruutu näyttö pimeänä ja päällä, sama pöytä tyhjänä ja makaava tabletti yksinään. Asento on sama kuin tiedostossa alku.js (ALKU), ja osuudet kuvan leveydestä kuuluvat sen funktioon mittaaAlku.
      const W = 1800, H = 1700, ALKU = { d: 12.952, kallistus: Math.PI / 2 - .88, kierto: .46 }, paikka = { u: .0509787, x: .6230479, y: .2774451 };
      const kuva = async (nimi, leveys, korkeus, asento, tila, tee) => {
        const n = await b.newPage({ viewport: { width: leveys, height: korkeus }, deviceScaleFactor: tila.k || 1 }); await n.goto('http://localhost:8771/kaurivo-sivusto/tools/koe.html'); await n.waitForFunction(() => document.title === 'ok', null, { timeout: 60000 });
        await n.evaluate(([a, tila]) => {
          const g = n.renderer.render; let s, c; n.renderer.render = (x, y) => { s = x; c = y; g.call(n.renderer, x, y); }; n.nosta(a); if (!tila.vain) return;
          s.children.forEach(o => { if (o.isGroup) o.visible = tila.vain === 'tabletti'; if (o.isReflector) { o.visible = tila.vain === 'pöytä'; o.material.uniforms.korkeus.value = 1.1; } }); document.body.style.background = 'none'; g.call(n.renderer, s, c); // pöydälle jää pehmeä varjo
        }, [asento, tila]); await n.screenshot({ path: `${tmp}/${nimi}.png`, omitBackground: true }); await n.close();
        execFileSync('python3', ['-c', `from PIL import Image\ni=Image.open('${tmp}/${nimi}.png')\n${tee}`]); console.log(nimi, fs.statSync(`${juuri}/img/${nimi}.webp`).size);
      }, talleta = (nimi, laatu) => `i.convert('RGB').save('${juuri}/img/${nimi}.webp', quality=${laatu}, method=6)`, poydalla = { ...ALKU, u: paikka.u * W, x: paikka.x * W, y: paikka.y * W };
      for (const [nimi, k, laatu, valo] of [['poyta', 1, 58, 0], ['poyta-iso', 2, 74, 0], ['poyta-paalla', 1, 42, 1], ['poyta-paalla-iso', 2, 74, 1]]) await kuva(nimi, W, H, { ...poydalla, valo }, { k }, talleta(nimi, laatu));
      for (const n of ['poyta', 'poyta-paalla']) { avif(`${tmp}/${n}-iso.png`, 3600, 28, `${juuri}/img/${n}-iso.avif`); avif(`${tmp}/${n}-iso.png`, 2400, 24, `${juuri}/img/${n}.avif`); }
      await kuva('poyta-tyhja', W, H, poydalla, { vain: 'pöytä', k: 2 }, `i=i.resize((${W},${H}),Image.LANCZOS)\n` + talleta('poyta-tyhja', 50)); avif(`${tmp}/poyta-tyhja.png`, 2400, 24, `${juuri}/img/poyta-tyhja.avif`);
      // Makaava tabletti oikaistaan suorakaiteeksi: tabletin taso ja 0,15 yksikön marginaali. Selaimen 3D-muunnos (alku.js) palauttaa sen täsmälleen samaan asentoon.
      await kuva('tabletti-makaa', 1500, 1400, { ...ALKU, u: 310, x: 730, y: 640 }, { vain: 'tabletti' }, `
import numpy as np
w,h=640,869; t,r,d,u=${ALKU.kallistus},${ALKU.kierto},${ALKU.d},310; X=lambda x,y:np.array([x*np.cos(r)-y*np.sin(r),(x*np.sin(r)+y*np.cos(r))*np.cos(t),-(x*np.sin(r)+y*np.cos(r))*np.sin(t)])
o,a,b=X(-1.65,2.24),X(3.3/w,0),X(0,-4.48/h); n=d-o[2]; f=lambda k,c,m:[(c*(d*(i==2)-v[2])+m*u*d*v[k])/n for i,v in enumerate((a,b,o))]
i.transform((w,h),Image.PERSPECTIVE,f(0,730,1)+f(1,640,-1)+[-a[2]/n,-b[2]/n],Image.BICUBIC).save('${juuri}/img/tabletti-makaa.webp',quality=50,alpha_quality=50,method=6)`);
      return;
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
