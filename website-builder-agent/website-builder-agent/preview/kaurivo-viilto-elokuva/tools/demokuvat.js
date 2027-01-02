// Demokuvat näyttökoon mukaan (DPR 2): [tiedosto, demo, valitsin, leveys, y0, y1] (y osion yläreunasta, CSS px)
const { chromium } = require('playwright');
// Aja: node tools/demokuvat.js <png-kansio> [tiedosto]; png → img/*.webp (laatu 82). Demot: preview/kaurivo-uusi/demot, palvelin portissa 8771.
const out = process.argv[2], D = 'http://localhost:8771/kaurivo-uusi/demot/';
// 2o: kuvaan ei polteta havainnekuvamerkintää; sivun figcaption kantaa sen (arvio 2j kohta 14). Demoja ei muuteta.
const hideMark = () => { const re = () => /\s*·?\s*havainnekuva( vanhentuneesta sivusta)?, kuvitteellinen yritys/i, w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), ns = [];
  while (w.nextNode()) if (re().test(w.currentNode.data)) ns.push(w.currentNode);
  ns.forEach(t => { const e = t.parentElement; if (!e.textContent.replace(re(), '').trim()) e.style.color = 'transparent'; else t.data = t.data.replace(re(), ''); }); };
const L = [
 // Siru tämän kansion uudesta demosta; 990 px:n näkymä rajataan kaaren alle, jotta kuvaan jää vain iso nimi ja kokonainen kaarikuva
 ['siru-uusi-j', 'http://localhost:8771/kaurivo-viilto-elokuva/demot/siru.html', '#koti', 990, 0, 640.8, 880, 2200 / 990],
 ['siru-vanha-j', 'file:///home/user/website-builder-agent/build/kaurivo-v10/tools/mock/old-siru.html', 'body', 1100, 0, 712],
 ['kuura-ruoka-d', D + 'kuura.html', '#ruoka', 800, 30, ['#ruoka figure', 0]],
 ['kuura-ruoka-s', D + 'kuura.html', '#ruoka', 580, 30, ['#ruoka figure', 0]],
 ['kuura-ruoka-m', D + 'kuura.html', '#ruoka', 390, 30, ['#ruoka figure', 0]],
 ['ahven-alku-d', D + 'ahven.html', '#koti', 800, 0, 690],
 ['ahven-alku-s', D + 'ahven.html', '#koti', 580, 0, 598],
 ['ahven-alku-m', D + 'ahven.html', '#koti', 390, 0, 548],
 ['ahven-jalki-d', D + 'ahven.html', '#jalki', 700, 50, ['#jalki figure', 1]],
 ['ahven-jalki-s', D + 'ahven.html', '#jalki', 580, 50, ['#jalki figure', 1]],
 ['ahven-jalki-m', D + 'ahven.html', '#jalki', 390, 50, ['#jalki figure', 1]],
];
(async () => { const b = await chromium.launch();
 for (let [n, url, sel, w, y0, y1, vh = 900, dpr = 2] of L) { if (process.argv[3] && n !== process.argv[3]) continue;
  const p = await b.newPage({ viewport: { width: w, height: vh }, deviceScaleFactor: dpr, reducedMotion: 'reduce', isMobile: w < 500, hasTouch: w < 500 });
  await p.goto(url, { waitUntil: 'networkidle' }); await p.waitForTimeout(600); await p.evaluate(hideMark);
  const top = await p.evaluate(s => { const e = document.querySelector(s); e.scrollIntoView(); return e.getBoundingClientRect().top + scrollY; }, sel);
  await p.waitForTimeout(700);
  if (Array.isArray(y1)) y1 = await p.evaluate(([c, i, t]) => Math.floor(document.querySelectorAll(c)[i].getBoundingClientRect().top + scrollY - t - 16), [...y1, top]);
  const sw = await p.evaluate(() => document.documentElement.scrollWidth);
  await p.screenshot({ path: `${out}/${n}.png`, fullPage: true, clip: { x: 0, y: top + y0, width: w, height: y1 - y0 } });
  console.log(n, w, y1 - y0, 'scrollWidth', sw); await p.close(); }
 await b.close(); })();
