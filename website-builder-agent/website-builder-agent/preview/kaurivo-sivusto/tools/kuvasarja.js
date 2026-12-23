// Kuvasarja koko vierityksestä: node tools/kuvasarja.js <kansio> <leveysxkorkeus> [skaala] [kuvia] [alku] [loppu]  (alku ja loppu 0–60: pitkän ajon voi jakaa osiin)
// Mittaa samalla, ettei tabletti koske näkyvään tekstiin missään kohdassa (60 mittauspistettä).
const { chromium } = require('playwright');
(async () => {
  const [out, koko, k = 1, n = 16, a = 0, z = 60] = process.argv.slice(2), [w, h] = koko.split('x').map(Number);
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), s = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: +k });
  s.on('pageerror', e => console.log('VIRHE', e.message));
  await s.goto('http://localhost:8771/kaurivo-sivusto/index.html?3d=1'); await s.waitForTimeout(150); await s.screenshot({ path: `${out}/${w}-juliste.png` });
  await s.waitForFunction(() => document.documentElement.dataset.hero, null, { timeout: 60000 }); console.log(koko, await s.evaluate(() => document.documentElement.dataset.hero));
  const paikka = async q => { await s.evaluate(q => { const e = document.querySelector('.hero'); scrollTo(0, q * (e.offsetHeight - innerHeight)); }, q); await s.waitForFunction(q => window.__hero && !window.__hero.liikkuu && Math.abs(window.__hero.p - q) < .003, q, { timeout: 30000 }); };
  const kuvat = new Set(Array.from({ length: +n }, (_, i) => Math.round(i * 60 / (n - 1)))); let vika = 0, kaksi = 0;
  for (let i = +a; i <= +z; i++) {
    await paikka(i / 60);
    const r = await s.evaluate(() => { const t = window.__hero.tabletti, nak = [...document.querySelectorAll('.lava .t, .lava .merkinta')].filter(e => { const c = getComputedStyle(e), [y, , a = y] = (c.clipPath.match(/-?[\d.]+(?=px)/g) || [0]).map(Number); /* inset(-24px) = kaikki sivut */ return +c.opacity > .02 && y + a < e.offsetHeight - 1; }).map(e => { const r = e.getBoundingClientRect(); return { n: e.textContent.trim().slice(0, 18), t: e.matches('.t'), osuu: !(r.right <= t.x || r.left >= t.x + t.w || r.bottom <= t.y || r.top >= t.y + t.h), yli: r.bottom > innerHeight || r.right > innerWidth + 1 }; }); return { nak, t, sivu: document.documentElement.scrollWidth - innerWidth }; });
    if (r.nak.some(x => x.osuu || x.yli) || r.sivu > 0 || r.t.x < -1 || r.t.x + r.t.w > w + 1) { vika++; if (vika < 4) console.log('OSUMA', i / 60, JSON.stringify(r)); } if (r.nak.filter(x => x.t).length !== 1) kaksi++;
    if (kuvat.has(i)) await s.screenshot({ path: `${out}/${w}-${String(i).padStart(2, '0')}.png` });
  }
  console.log(koko, vika || kaksi ? 'FAIL' : 'PASS', 'osumia', vika, 'ei tasan yhtä tekstiä', kaksi); await b.close();
})();
