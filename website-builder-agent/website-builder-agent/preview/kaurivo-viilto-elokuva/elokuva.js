// Elokuvakokeilu: vierityksen mukainen kuvajono A → B → C tarra-näyttämön canvasilla.
// Natiivi vieritys; GSAP ScrollTrigger (vendor/) vain mittaa etenemän. Etenemä kulkee yhteen suuntaan (ei takaisinkelausta, experience a).
// Kuvajono ja GSAP ladataan vasta sivun latauksen jälkeen; heikko laite, saveData ja vähennetty liike saavat julisteen C.
(() => {
  const d = document.documentElement, hero = document.querySelector('.hero.film'), bar = document.getElementById('bar');
  if (!hero) return;
  const n = navigator, c = n.connection || {};
  const weak = (n.deviceMemory && n.deviceMemory <= 4) || (n.hardwareConcurrency && n.hardwareConcurrency <= 4) || c.saveData;
  const img = hero.querySelector('.poster');
  if (weak && !d.classList.contains('static')) {
    d.classList.add('static');
    hero.querySelector('picture source')?.remove(); // juliste C liikkeen ensikuvan A tilalle
  }
  addEventListener('scroll', () => bar.classList.toggle('on-bone', hero.getBoundingClientRect().bottom < bar.offsetHeight), { passive: true });
  const moments = [...hero.querySelectorAll('.moment')];
  if (d.classList.contains('static')) return;

  // Avainkuvat. Kun oikeat välikuvat tulevat, ne lisätään tähän listaan järjestyksessä; piirto pysyy samana.
  const phone = matchMedia('(max-width:767px)').matches;
  const FRAMES = ['a', 'b', 'c'].map(k => phone ? `img/elokuva/${k}-800.webp` : `img/elokuva/alkuperaiset/${k}.webp`);
  // Kuvajonon kohta etenemän mukaan: A pysyy 0–15 %, A→B 15–45 %, B pysyy 45–55 %, B→C 55–85 %, C pysyy loppuun.
  const KEYS = [[0, 0], [.15, 0], [.45, 1], [.55, 1], [.85, 2], [1, 2]];
  const frameAt = p => { for (let i = 1; i < KEYS.length; i++) if (p <= KEYS[i][0]) { const [p0, f0] = KEYS[i - 1], [p1, f1] = KEYS[i]; const t = (p - p0) / (p1 - p0 || 1); return f0 + (f1 - f0) * (t * t * (3 - 2 * t)); } return 2; };
  const momentAt = p => p < .2 ? 0 : p < .62 ? (p >= .38 ? 1 : -1) : p >= .8 ? 2 : -1; // tyhjä väli = kuva vaihtuu, teksti ei ole kuvan päällä

  const canvas = hero.querySelector('canvas'), ctx = canvas.getContext('2d');
  let bmp = [], maxP = 0, shown = 0, last = -1;
  const size = () => { const r = canvas.getBoundingClientRect(), k = Math.min(devicePixelRatio || 1, 2); canvas.width = Math.round(r.width * k); canvas.height = Math.round(r.height * k); last = -1; draw(); };
  function draw() {
    if (bmp.length < FRAMES.length) return;
    const f = frameAt(shown); if (Math.abs(f - last) < .002) return; last = f;
    const i = Math.min(Math.floor(f), FRAMES.length - 1), a = f - i, W = canvas.width, H = canvas.height;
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
      Promise.all(FRAMES.map(src => { const im = new Image(); im.src = src; return im.decode().then(() => im); }))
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
