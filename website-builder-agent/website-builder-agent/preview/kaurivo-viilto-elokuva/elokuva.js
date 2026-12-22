// Elokuvakokeilu: vierityksen mukainen kuvajono A → B → C tarra-näyttämön canvasilla.
// Natiivi vieritys; GSAP ScrollTrigger (vendor/) vain mittaa etenemän. Etenemä kulkee yhteen suuntaan (ei takaisinkelausta, experience a).
// Kuvajono ja GSAP ladataan vasta sivun latauksen jälkeen; heikko laite, saveData ja vähennetty liike saavat julisteen C.
// C = Sirun demon kaappaus C:n tyhjällä näytöllä (tools/liita-siru.py); kuva C on muuttamaton kansiossa alkuperaiset/.
(() => {
  const d = document.documentElement, hero = document.querySelector('.hero.film'), bar = document.getElementById('bar');
  if (!hero) return;
  // Liike vai juliste päätetään jo heron sisäisessä skriptissä (static-luokka), ennen kuin kuva haetaan.
  addEventListener('scroll', () => bar.classList.toggle('on-bone', hero.getBoundingClientRect().bottom < bar.offsetHeight), { passive: true });
  const moments = [...hero.querySelectorAll('.moment')];
  if (d.classList.contains('static')) return;

  // Kuva A on jo ladattu ensikuva (.poster): sama elementti piirretään canvasille, joten A:ta ei haeta toista kertaa.
  const poster = [...hero.querySelectorAll('.poster')].find(i => i.currentSrc || i.srcset);
  // Muut kuvat samassa leveydessä ja muodossa (AVIF tai WebP) kuin selaimen valitsema A, jotta terävyys ei vaihdu kesken liikkeen.
  // Välikuvat lisätään tähän järjestyksessä, kun omistaja toimittaa ne; silloin avainkuvat b ja c-siru ladataan ensin ja puhelimen raja 180 kt tarkistetaan uudelleen.
  const FRAMES = () => ['b', 'c-siru'].map(k => `img/elokuva/${k}-${poster.currentSrc.match(/-(\d+\.\w+)$/)[1]}`);
  // Kuvajonon kohta etenemän mukaan: A pysyy 0–15 %, A→B 15–45 %, B pysyy 45–55 %, B→C 55–85 %, C pysyy loppuun.
  const KEYS = [[0, 0], [.15, 0], [.45, 1], [.55, 1], [.85, 2], [1, 2]];
  const frameAt = p => { for (let i = 1; i < KEYS.length; i++) if (p <= KEYS[i][0]) { const [p0, f0] = KEYS[i - 1], [p1, f1] = KEYS[i]; const t = (p - p0) / (p1 - p0 || 1); return f0 + (f1 - f0) * (t * t * (3 - 2 * t)); } return 2; };
  const momentAt = p => p < .2 ? 0 : p < .62 ? (p >= .38 ? 1 : -1) : p >= .8 ? 2 : -1; // tyhjä väli = kuva vaihtuu, teksti ei ole kuvan päällä

  const canvas = hero.querySelector('canvas'), ctx = canvas.getContext('2d');
  let bmp = [], maxP = 0, shown = 0, last = -1;
  const size = () => { const r = canvas.getBoundingClientRect(), k = Math.min(devicePixelRatio || 1, 2); canvas.width = Math.round(r.width * k); canvas.height = Math.round(r.height * k); last = -1; draw(); };
  function draw() {
    if (!bmp.length) return;
    const f = frameAt(shown); if (Math.abs(f - last) < .002) return; last = f;
    const i = Math.min(Math.floor(f), bmp.length - 1), a = f - i, W = canvas.width, H = canvas.height;
    ctx.imageSmoothingQuality = 'high';
    ctx.globalAlpha = 1; ctx.drawImage(bmp[i], 0, 0, W, H);
    // shortcut: pehmeä ristikuva avainkuvien välillä, väliaikainen kunnes omistaja toimittaa välikuvat
    if (a > .001 && bmp[i + 1]) { ctx.globalAlpha = a; ctx.drawImage(bmp[i + 1], 0, 0, W, H); ctx.globalAlpha = 1; }
  }
  const setMoment = p => { const m = momentAt(p); moments.forEach((el, k) => el.classList.toggle('on', k === m)); };
  setMoment(0);

  const start = () => {
    const load = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.append(s); });
    Promise.all([
      load('vendor/gsap.min.js').then(() => load('vendor/ScrollTrigger.min.js')),
      Promise.all([poster.decode().then(() => poster), ...FRAMES().map(src => { const im = new Image(); im.src = src; return im.decode().then(() => im); })])
    ]).then(([, ims]) => {
      bmp = ims; const gsap = window.gsap; gsap.registerPlugin(window.ScrollTrigger);
      const st = { p: 0 };
      window.ScrollTrigger.create({ trigger: hero, start: 'top top', end: 'bottom bottom', onUpdate: s => {
        if (s.progress <= maxP) return; maxP = s.progress;
        setMoment(maxP);
        gsap.to(st, { p: maxP, duration: .35, ease: 'power1.out', overwrite: true, onUpdate: () => { shown = st.p; draw(); } });
      } });
      size(); addEventListener('resize', size);
      hero.classList.add('ready'); d.dataset.film = 'ready';
    }).catch(() => { d.dataset.film = 'poster'; }); // juliste jää näkyviin
  };
  if (document.readyState === 'complete') start(); else addEventListener('load', start, { once: true });
})();
