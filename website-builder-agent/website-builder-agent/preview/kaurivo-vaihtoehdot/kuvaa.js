// node kuvaa.js <kansio> <arkki|video> <tausta> <alku> <aika> <osa: alku|aika|koko> <leveys> <korkeus> [sekunnit]; palvelin 8771 kansiossa preview/
const { chromium } = require('playwright'), { execFileSync } = require('child_process'), fs = require('fs');
const [dir, tapa, tausta, alku, aika, osa, w, h, sek = 8] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: +w, height: +h } });
  p.on('pageerror', e => console.log('VIRHE', e.message)); p.on('console', m => m.type() === 'error' && console.log('KONSOLI', m.text()));
  await p.goto(`http://localhost:8771/kaurivo-vaihtoehdot/index.html?tausta=${tausta}&alku=${alku}&aika=${aika}`, { waitUntil: 'networkidle' }); await p.waitForFunction('window.valmis', null, { timeout: 60000 });
  const [y0, y1] = await p.evaluate(o => { const A = document.querySelector('.alku'), J = document.querySelector('.aika'), H = innerHeight; return o === 'alku' ? [0, A.offsetHeight - H * .6] : o === 'aika' ? [J.offsetTop - H * .5, J.offsetTop + J.offsetHeight - H] : [0, document.documentElement.scrollHeight - H]; }, osa);
  const n = tapa === 'arkki' ? 8 : Math.round(sek * 25), nimi = `${dir}/${osa}-${tausta}${alku}${aika}-${w}`, k = fs.mkdtempSync(nimi + '-');
  for (let i = 0; i < n; i++) {
    const t = tapa === 'arkki' ? i / (n - 1) : Math.min(1, Math.max(0, (i / 25 - .7) / (sek - 1.5))), e = tapa === 'arkki' ? t : t * t * (3 - 2 * t) * .35 + t * .65;
    await p.evaluate(y => { scrollTo({ top: y, behavior: 'instant' }); dispatchEvent(new Event('scroll')); }, y0 + (y1 - y0) * e); await p.screenshot({ path: `${k}/${String(i).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 92 });
  }
  await b.close();
  if (tapa === 'arkki') execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', `${k}/%04d.jpg`, '-vf', `scale=${w > 700 ? 640 : 240}:-1,tile=${w > 700 ? '4x2' : '8x1'}:padding=6`, '-frames:v', '1', `${nimi}.png`]);
  else execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', '25', '-i', `${k}/%04d.jpg`, '-c:v', 'libx264', '-crf', '20', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', `${nimi}.mp4`]);
  console.log(nimi);
})();
