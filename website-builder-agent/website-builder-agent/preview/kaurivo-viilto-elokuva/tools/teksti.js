// Vaaleiden osioiden teksti: koko (työpöytä ≥ 18 px, puhelin ≥ 17 px) ja väri (tumma, ei harmaa).
// Poikkeus: "Havainnekuva, kuvitteellinen yritys". Painikkeet (vaalea teksti tummalla) eivät kuulu tähän.
// Aja: node tools/teksti.js  → FAIL-rivit ja yhteenveto
const { chromium } = require('playwright');
const pages = ['index', 'palvelut', 'prosessi', 'hinnat', 'yhteys', 'tietosuoja'];
(async () => {
  const b = await chromium.launch(); let fails = 0, n = 0;
  for (const [w, h, min] of [[1440, 900, 18], [1100, 800, 18], [768, 1024, 17], [390, 844, 17]]) {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    for (const pg of pages) {
      await p.goto(`http://localhost:8771/kaurivo-viilto/${pg}.html?no3d`);
      await p.evaluate(() => document.querySelectorAll('.rise,.rise-list,.wipe,.under,.stepline').forEach(e => e.classList.add('in')));
      await p.waitForTimeout(300);
      const r = await p.evaluate(min => {
        const lum = c => { const m = c.match(/[\d.]+/g).map(Number); const f = v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; return .2126 * f(m[0]) + .7152 * f(m[1]) + .0722 * f(m[2]); };
        const light = el => { for (let e = el; e; e = e.parentElement) { const bg = getComputedStyle(e).backgroundColor; if (!/rgba\(.*, 0\)$/.test(bg) && bg !== 'transparent') return lum(bg) > .5; } return false; };
        const out = []; let n = 0;
        const tw = document.createTreeWalker(document.querySelector('main') || document.body, NodeFilter.SHOW_TEXT);
        while (tw.nextNode()) {
          const t = tw.currentNode, el = t.parentElement, s = t.textContent.trim();
          if (!s || !el.getClientRects().length || el.closest('a.btn,button,input,textarea,.bar,svg,[aria-hidden="true"],.hero .half,.cuthero')) continue;
          if (/^Havainnekuva, kuvitteellinen yritys\.?$/.test(s)) continue;
          if (!light(el)) continue;
          n++;
          const cs = getComputedStyle(el), fs = parseFloat(cs.fontSize), L = lum(cs.color);
          if (fs < min || L > .012) out.push(`${el.tagName.toLowerCase()}.${el.className} ${fs}px ${cs.color} "${s.slice(0, 40)}"`);
        }
        return { n, out };
      }, min);
      n += r.n; fails += r.out.length;
      r.out.forEach(x => console.log('FAIL', w, pg, x));
    }
    await p.close();
  }
  console.log(fails ? 'FAIL' : 'PASS', 'tekstisolmuja', n, 'virheitä', fails);
  await b.close();
})();
