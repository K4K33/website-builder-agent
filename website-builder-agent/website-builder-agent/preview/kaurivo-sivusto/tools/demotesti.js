// Demojen aloitus kaikilla leveyksillä: painike ei osu otsikkoon (samalla rivillä väliä vähintään 16 px), ja otsikko mahtuu ruudulle. Sauman painike on lisäksi aina ensimmäisessä näkymässä.
// python3 -m http.server 8771 -d .. & node tools/demotesti.js
const { chromium } = require('playwright'), PYSTY = [320, 360, 390, 430, 480, 540, 599, 600, 612, 628, 640, 680, 719, 720, 744, 767, 768, 800, 820, 912, 1024].map(w => [w, 960]);
const KOOT = [...PYSTY, [390, 660], [600, 640], [640, 360], [667, 375], [719, 400], [740, 360], [844, 390], [932, 430], [1280, 720], [1440, 900], [1920, 1080]];
(async () => { const b = await chromium.launch(); let huonot = 0;
  await Promise.all(['kuura', 'siru', 'sauma'].map(async demo => { const p = await b.newPage(), viat = []; await p.goto(`http://localhost:8771/kaurivo-sivusto/demot/${demo}.html`); await p.evaluate(() => document.fonts.ready);
    for (const [width, height] of KOOT) { await p.setViewportSize({ width, height }); await p.waitForTimeout(120);
      const vika = await p.evaluate(demo => { const r = document.createRange(), h = document.querySelector('h1'), osio = h.closest('section'); r.selectNodeContents(h); const rivit = [...r.getClientRects()].filter(x => x.width > 2), n = osio.querySelector('.btn').getBoundingClientRect();
        const vali = Math.min(...rivit.filter(x => x.top < n.bottom && x.bottom > n.top).map(x => Math.max(n.left - x.right, x.left - n.right)));
        return [vali < 16 && `väli ${Math.round(vali)} px`, Math.max(...rivit.map(x => x.right)) > innerWidth && 'otsikko yli ruudun', demo === 'sauma' && n.bottom > innerHeight && `painike ${Math.round(n.bottom - innerHeight)} px alareunan alla`].filter(Boolean).join(', '); }, demo);
      if (vika) viat.push(`${width}x${height}: ${vika}`); }
    console.log(`${viat.length ? 'FAIL' : 'PASS'} ${demo}, ${KOOT.length} kokoa${viat.length ? '\n  ' + viat.join('\n  ') : ''}`); huonot += viat.length; }));
  await b.close(); process.exit(huonot ? 1 : 0); })();
