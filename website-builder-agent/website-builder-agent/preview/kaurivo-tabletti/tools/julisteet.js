// Pysäytyskuvat samasta 3D-näyttämöstä: alku.webp (p = 0, liikkeen lähtökuva) ja tabletti-*.webp (näyttö päällä, vähennetty liike).
// node tools/julisteet.js <väliaikaiskansio>
const { chromium } = require('playwright'), { execFileSync } = require('child_process'), fs = require('fs'), path = require('path');
(async () => {
  const tmp = process.argv[2], juuri = path.join(__dirname, '..');
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ota = async (nimi, w, h, k, p, kehys) => {
    const s = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: k }); await s.goto('http://localhost:8771/kaurivo-tabletti/tools/koe.html'); await s.waitForFunction(() => document.title === 'ok', null, { timeout: 60000 });
    const r = await s.evaluate(([p, k]) => n.piirra(p, k), [p, kehys]); await s.screenshot({ path: `${tmp}/${nimi}.png` }); await s.close(); return r;
  };
  const r = await ota('alku', 1000, 760, 1.6, 0, { x: 340, y: 200, w: 320, h: 400 });
  const kh = 720, kw = 560; await ota('tabletti', kw, kh, 2.15, .432, { x: 24, y: 14, w: kw - 48, h: kh - 60 });
  await b.close();
  execFileSync('python3', ['-c', `
from PIL import Image
t='${tmp}'; o='${juuri}/img'
Image.open(t+'/alku.png').convert('RGB').save(o+'/alku.webp',quality=82,method=6)
im=Image.open(t+'/tabletti.png').convert('RGB')
for w in (700,900): im.resize((w,round(w*im.height/im.width)),Image.LANCZOS).save(o+f'/tabletti-{w}.webp',quality=76,method=6)
`]);
  let h = fs.readFileSync(path.join(juuri, 'index.html'), 'utf8');
  h = h.replace(/data-mitat="[^"]*"/, `data-mitat="1000 760 ${[r.x, r.y, r.w, r.h].map(v => v.toFixed(2)).join(' ')}"`).replace(/width="[^"]*" height="[^"]*" data-src="img\/tabletti/, `width="${kw}" height="${kh}" data-src="img/tabletti`);
  fs.writeFileSync(path.join(juuri, 'index.html'), h);
  for (const f of ['alku', 'tabletti-700', 'tabletti-900']) console.log(f, fs.statSync(path.join(juuri, 'img', f + '.webp')).size);
})();
