// Etusivun tabletit ja esimerkkikuvat. kohtaus.js kutsuu tätä ja ajaa kohtaukset vierityksestä.
window.etusivu = ({ $, $$, c1, va, mix, koko, YLA, vuoro }) => {
  const juuri = document.documentElement, hero = $('.hero'), nayttamo = $('.nayttamo', hero), pinta = $('.pinta', hero), poyta = $('.poyta', hero), tab = $('.laite', nayttamo), ruutu = tab.lastElementChild, sivu = ruutu.firstElementChild, t1 = $('.t1', hero), t2 = $('.t2', hero), loppu = $('.loppu'), tyhja = $('.tyhja', loppu);
  let W, H, S, kapea, L, M, T, matka, piirretty, kolme = null, canvas = null, kesto = 0, lopussa = false, tarkkuus = 1, hitaat = [], vaihto = null, vanha = false; const rinnalla = [t2];

  // Vaiheet ruutuina, eivät koskaan päällekkäin: a) makaa mustana, b) nousee suoraksi ja lähelle yhä mustana, c) syttyy, d) sivu vierii ja tabletti pysyy paikallaan.
  // 3D ja kuva saavat saman asennon, ja näytön sivu on molemmissa sama kuva. Korkeus: site.css .matka
  const A = .35, B = 1.5, C = [1.6, 2.1], D = [2.2, 4.4], KULMA = .88, ALKU = { d: 12.952, kallistus: Math.PI / 2 - KULMA, kierto: .46 }; // KULMA: kameran kulma, sama kuin tiedostossa nayttamo.js
  const alla = (nousu, u, d) => { const h = nousu + .0625, f = u * d / (d + h * Math.sin(KULMA)); return [f, h * Math.cos(KULMA) * f]; }; // pöydän mittakaava ja kohta nousevan tabletin alla
  function mittaaAlku(...m) { // osuudet kuvan leveydestä: tools/tabletit.js
    [W, H, S, kapea] = m; const pysty = kapea || H > W, koti = pysty ? hero : $('.lava', hero); if (t2.parentNode !== koti) koti.append(t2);
    const l = poyta.offsetWidth, reuna = t1.firstElementChild.offsetLeft, r = document.createRange(), teksti = Math.max(...[...t2.children].map(e => { r.selectNodeContents(e); return r.getBoundingClientRect().width; })); // tekstin todellinen leveys: tabletti jää sen viereen
    const tila = (pysty ? S - 20 : H - 56) - YLA, w = Math.round(Math.min(tila / 1.393, W - 2 * reuna - (pysty ? 0 : teksti + 48))), vasen = Math.round(pysty ? (W - w) / 2 : W - reuna - w), yla = Math.round(YLA + (tila - w * 1.393) / 2);
    koko(tab, w); tab.style.left = vasen + 'px'; tab.style.top = yla + 'px'; matka = alku.osa.offsetHeight / H - 1; piirretty = null;
    L = { u: l * .0509787, x: poyta.offsetLeft + l * .6230479, y: poyta.offsetTop + l * .2774451 }; M = { u: w / 3, x: vasen + w / 2, y: yla + w * .6965, sivu: sivu.offsetHeight - ruutu.clientHeight }; if (kolme) kolme.koko(W, H, tarkkuus);
  }
  function piirraAlku(q) {
    const s = q * matka, b = c1((s - A) / (B - A)), v = c1((s - D[0]) / (D[1] - D[0])), pois = c1((s - .02) / (A - .07));
    t1.style.opacity = 1 - pois; t1.style.visibility = pois > .99 ? 'hidden' : 'visible'; t1.style.transform = kapea ? `translateY(${pois * 7}vh)` : `translateX(${-pois * 9}vw)`; vuoro(rinnalla, b > .5 ? 0 : -1); juuri.classList.toggle('ohi', b === 1);
    ruutu.style.opacity = va(s, ...C); sivu.style.transform = `translateY(${-Math.round(mix(v, va(v, 0, 1), .5) * M.sivu * devicePixelRatio) / devicePixelRatio}px)`; // kokonaisiin pikseleihin: teksti pysyy terävänä
    tab.style.visibility = b && !(kolme && b < 1) ? 'visible' : 'hidden'; if (b === piirretty) return;
    const lahi = va(b, .08, 1), vino = 1 - va(b, .04, .84), x = mix(L.x, M.x, lahi), y = mix(L.y, M.y, lahi), u = L.u * (M.u / L.u) ** lahi, d = mix(ALKU.d, 9, lahi), kallistus = ALKU.kallistus * vino, kierto = ALKU.kierto * vino, nousu = 3 * va(b, 0, .6), haive = va(b, .45, .95);
    if (kolme) { tab.style.transform = 'none'; if (!lopussa) kolmena(() => { const ok = kolme.nosta({ x, y, u, d, kallistus, kierto, nousu, haive }); if (ok) piirretty = b; return ok; }); return; }
    piirretty = b; tab.style.transform = b === 1 ? 'none' : `translate(${x - M.x}px,${y - M.y}px) scale(${u / M.u}) perspective(${d * M.u}px) rotateX(${kallistus}rad) rotateZ(${-kierto}rad)`; tab.firstElementChild.style.opacity = vino;
    const [k0, y0] = alla(0, L.u, ALKU.d), [k, yk] = alla(nousu, u, d); poyta.style.transform = `translate(${x - L.x}px,${y - L.y + yk - y0}px) scale(${k / k0})`; poyta.children[1].style.opacity = c1(b / .05); /* pöytä ilman tablettia, ennen kuin tabletti liikkuu */ pinta.style.opacity = 1 - haive;
  }
  // Loppu: tyhjä tabletti pöydällä syttyy. Ilman 3D:tä sama tapahtuu valmiissa kuvassa.
  function mittaaLoppu() {
    const lt = $('.lt', loppu), yla = lt.offsetTop + lt.offsetHeight + 22, tila = S - yla - 24, w = kapea ? Math.min(W * .8, tila / 1.393) : Math.min(W * .42, Math.min(H * .74, H - YLA - 24) / 1.393), h = w * 1.393;
    T = { x: W * (kapea ? .5 : .72) - w / 2, y: Math.max(YLA, (kapea ? yla + tila / 2 : H * .53) - h / 2), w, h }; tyhja.style.cssText = `left:${T.x + w / 2}px;top:${T.y + h / 2}px;width:${Math.min(h * 1.3, W * 1.25)}px`;
  }
  function piirraLoppu(p) { if (kolme) { if (lopussa) kolmena(() => kolme.syty(p, T)); } else { tyhja.style.setProperty('--syty', va(p, .34, .62)); tyhja.firstElementChild.style.transform = `scale(${mix(.86, 1, va(p, 0, .85))})`; } }

  // 3D piirretään vain, kun tabletti on ruudulla ja edellinen ruutu valmis. Muuten piirto jää odottamaan.
  const alku = { osa: hero.firstElementChild, piirra: piirraAlku, mittaa: mittaaAlku }, lopetus = { osa: loppu, piirra: piirraLoppu, mittaa: mittaaLoppu, ennen: .6 };
  const paikka = l => l ? lopetus : alku, kolmena = f => { vanha = !paikka(lopussa).lahi || !f(); if (!vanha && kesto) { const k = kesto; kesto = 0; tahti(k); } }, piirraTabletti = () => { const s = paikka(lopussa); piirretty = null; s.piirra(s.p); };
  const tarkenna = t => { tarkkuus = t; kolme.koko(W, H, t); piirraTabletti(); }; // koon vaihto tyhjentää piirtoalan
  const siirra = loppuun => { lopussa = loppuun; if (loppuun) $('.lava', loppu).prepend(canvas); else tab.before(canvas); piirraTabletti(); }; // yksi canvas, kaksi paikkaa
  // Raskas valmistelu paloina ja vain, kun kävijä ei vieritä tai kosketa: napautus ei jää odottamaan.
  let viime = -1e9; const koski = () => { viime = performance.now(); }, rako = async () => { do await new Promise(r => requestAnimationFrame(() => setTimeout(r, 8))); while (performance.now() - viime < 200); }, pakota = /[?&]3d/.test(location.search);
  async function lataa3d() {
    try {
      const { kaynnista } = await import('./nayttamo.js'); await rako(); canvas = $('canvas', nayttamo);
      const [n, t] = await kaynnista(canvas, { pakota, rako, koko: () => [W, H], asento: () => ({ ...L, ...ALKU }) });
      canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); litteaksi(); }); vaihto = () => { kolme = n; tarkkuus = t; if (kolme.koko(W, H, t)) piirraTabletti(); else { piirretty = 0; alku.piirra(alku.p); } /* makaava tabletti on jo piirretty */ juuri.classList.add('kolme'); juuri.dataset.hero = '3d'; }; vaihda();
    } catch { litteaksi(); }
  }
  // 3D ja kuva vaihtuvat vain, kun tabletti ei näy tai se makaa vielä pöydällä.
  const vaihda = () => { if (vaihto && !lopetus.lahi && !(alku.p * matka > A && alku.lahi)) { const f = vaihto; vaihto = null; f(); } if (kolme && vanha && paikka(lopussa).lahi) { piirraTabletti(); return vanha; } };
  function litteaksi() { kolme = vaihto = null; juuri.classList.remove('kolme'); juuri.dataset.hero = 'kuva'; piirretty = null; $$('.poyta [data-iso]').forEach(e => { const i = new Image(); i.src = e.dataset.iso; i.decode().then(() => { e.src = i.src; }, () => {}); }); alku.piirra(alku.p); lopetus.piirra(lopetus.p); }
  function tahti(ms) { // 3D-ruutujen väli. Hidas laite: ensin tarkkuus alas, sitten litteä kuva heti, kun vaihto ei näy
    hitaat.push(ms); if (hitaat.length < 14) return; const ka = hitaat.reduce((a, b) => a + b) / hitaat.length; hitaat = [];
    if (ka > 36 && tarkkuus > 1) tarkenna(Math.max(1, tarkkuus * .7)); else if (ka > 90 && !pakota) { vaihto = litteaksi; if (tarkkuus > .5) tarkenna(tarkkuus * .7); }
  }
  // Esimerkkikuvat vaihtuvat ajan mukaan (site.css .soi), kun ne ovat kunnolla näkyvissä. Napautus toistaa.
  [['.nakyma', 'Toista salin valojen syttyminen'], ['.pari', 'Toista kylpyhuone ennen ja jälkeen remontin']].forEach(([valitsin, nimi]) => {
    const e = $(valitsin), kuvat = $$('img', e), nappi = document.createElement('button'); let nakyy = false, valmis = false; nappi.type = 'button'; nappi.setAttribute('aria-label', nimi); e.append(nappi);
    const soita = () => { if (nakyy && !valmis && kuvat.every(i => !i.dataset.src && i.complete)) e.classList.add('soi'); };
    kuvat.at(-1).addEventListener('transitionend', () => { valmis = true; }); kuvat.forEach(i => i.addEventListener('load', () => setTimeout(soita))); // site.js poistaa data-src:n heti kuvan vaihdon jälkeen
    nappi.addEventListener('click', () => { valmis = false; nakyy = true; e.classList.remove('soi'); e.offsetWidth; soita(); });
    new IntersectionObserver(x => { const { intersectionRect: r, boundingClientRect: k, isIntersecting } = x.at(-1); nakyy = r.height >= Math.min(k.height * .8, innerHeight * .6); soita(); if (!isIntersecting && !valmis) e.classList.remove('soi'); }, { threshold: [0, .2, .4, .6, .8, 1] }).observe(e);
  });
  addEventListener('touchstart', koski, { passive: true }); addEventListener('scroll', koski, { passive: true }); const heti = () => setTimeout(lataa3d, 60); if (document.readyState === 'complete') heti(); else addEventListener('load', heti);
  return {
    kohtaukset: [alku, lopetus], vaihda,
    ennen(vali) { if (!kolme) return; kesto = vali && paikka(lopussa).lahi ? kesto + vali : 0; if (paikka(!lopussa).lahi) siirra(!lopussa); } // vali: edellisen ruudun kesto, kun kohtaus on kesken
  };
};
