// Etusivun tabletit ja esimerkkikuvat. kohtaus.js kutsuu tätä ja ajaa kohtaukset vierityksestä.
const litteaLoppu = () => { const t = document.querySelector('.tyhja'), n = document.querySelector('.naytto'); if (!t.firstChild.matches('img')) t.prepend(Object.assign(new Image(1100, 1240), { src: 'img/loppu-tabletti.webp', alt: '' })); if (n.parentNode !== t) t.append(n); }; // tabletin kuva haetaan vain, kun 3D ei ole käytössä tai vielä valmis
addEventListener('load', () => setTimeout(() => { import('./loppu.js'); if (!document.documentElement.classList.contains('liike')) litteaLoppu(); })); // load-tapahtuman jälkeen: ei ensilataukseen
window.etusivu = ({ $, $$, c1, va, mix, koko, YLA, vuoro }) => {
  const juuri = document.documentElement, hero = $('.hero'), nayttamo = $('.nayttamo', hero), pinta = $('.pinta', hero), poyta = $('.poyta', hero), tab = $('.laite', nayttamo), ruutu = tab.lastElementChild, sivu = ruutu.firstElementChild, t1 = $('.t1', hero), t2 = $('.t2', hero), paikka3d = $('.paikka'), kehys = $('.kehys'), alue = $('.alue'), tyhja = $('.tyhja'), naytto = $('.naytto');
  let W, H, S, kapea, L, M, T, matka, piirretty, kolme = null, canvas = null, kesto = 0, lopussa = false, tarkkuus = 1, hitaat = [], vaihto = null, vanha = false; const rinnalla = [t1, t2];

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
    const s = q * matka, b = c1((s - A) / (B - A)), v = c1((s - D[0]) / (D[1] - D[0]));
    vuoro(rinnalla, s > .2 ? 1 : 0, b > .2); juuri.classList.toggle('ohi', b === 1); // pystyssä t2 on vasta kohtauksen alla; nopeassa vierityksessä teksti ei jää nousevan tabletin päälle
    ruutu.style.opacity = va(s, ...C); sivu.style.transform = `translateY(${-Math.round(mix(v, va(v, 0, 1), .5) * M.sivu * devicePixelRatio) / devicePixelRatio}px)`; // kokonaisiin pikseleihin: teksti pysyy terävänä
    tab.style.visibility = b && !(kolme && b < 1) ? 'visible' : 'hidden'; if (b === piirretty) return;
    const lahi = va(b, .08, 1), vino = 1 - va(b, .04, .84), x = mix(L.x, M.x, lahi), y = mix(L.y, M.y, lahi), u = L.u * (M.u / L.u) ** lahi, d = mix(ALKU.d, 9, lahi), kallistus = ALKU.kallistus * vino, kierto = ALKU.kierto * vino, nousu = 3 * va(b, 0, .6), haive = va(b, .45, .95);
    if (kolme) { tab.style.transform = 'none'; if (!lopussa) kolmena(() => { const ok = kolme.nosta({ x, y, u, d, kallistus, kierto, nousu, haive }); if (ok) piirretty = b; return ok; }); return; }
    piirretty = b; tab.style.transform = b === 1 ? 'none' : `translate(${x - M.x}px,${y - M.y}px) scale(${u / M.u}) perspective(${d * M.u}px) rotateX(${kallistus}rad) rotateZ(${-kierto}rad)`; tab.firstElementChild.style.opacity = vino;
    const [k0, y0] = alla(0, L.u, ALKU.d), [k, yk] = alla(nousu, u, d); poyta.style.transform = `translate(${x - L.x}px,${y - L.y + yk - y0}px) scale(${k / k0})`; poyta.children[1].style.opacity = c1(b / .05); /* pöytä ilman tablettia, ennen kuin tabletti liikkuu */ pinta.style.opacity = 1 - haive;
  }
  // Loppu: tabletti pöydällä syttyy, kun se nousee ruutuun. Sen paikka tulee tyyleistä ja näytön sivu tiedostosta loppu.js. Ilman 3D:tä sama tapahtuu valmiissa kuvassa.
  function mittaaLoppu() { T = { x: alue.offsetLeft, y: alue.offsetTop, w: alue.offsetWidth, h: alue.offsetHeight, l: naytto.offsetWidth, k: naytto.offsetHeight }; }
  function piirraLoppu(p) {
    if (kolme) { if (lopussa) kolmena(() => { const ok = kolme.syty(p, T); if (ok) naytto.style.transform = T.m; return ok; }); } else { if (lopetus.lahi) litteaLoppu(); tyhja.style.transform = `scale(${mix(.86, 1, va(p, 0, .85))})`; } // loppuun palattiin tai hypättiin ennen 3D:tä
    naytto.style.opacity = va(p, .5, .82);
  }
  const loppu = { getBoundingClientRect() { const { top, height } = paikka3d.getBoundingClientRect(), y = top + (height - H) / 2; return { top: y, bottom: y + H, height: H }; } }; // kankaan kokoinen alue tabletin ympärillä, myös silloin, kun loppu.js siirtää tabletin näppäimistön tieltä

  // 3D piirretään vain, kun tabletti on ruudulla ja edellinen ruutu valmis. Muuten piirto jää odottamaan.
  const alku = { osa: hero.firstElementChild, piirra: piirraAlku, mittaa: mittaaAlku }, lopetus = { osa: loppu, piirra: piirraLoppu, mittaa: mittaaLoppu, ennen: 1 };
  const paikka = l => l ? lopetus : alku, kolmena = f => { vanha = !paikka(lopussa).lahi || !f(); if (!vanha && kesto) { const k = kesto; kesto = 0; tahti(k); } }, piirraTabletti = () => { const s = paikka(lopussa); piirretty = null; s.piirra(s.p); };
  const tarkenna = t => { tarkkuus = t; kolme.koko(W, H, t); piirraTabletti(); }; // koon vaihto tyhjentää piirtoalan
  const siirra = loppuun => { lopussa = loppuun; if (loppuun) kehys.prepend(canvas); else tab.before(canvas); piirraTabletti(); }; // yksi canvas, kaksi paikkaa
  // Raskas valmistelu paloina ja vain, kun kävijä ei vieritä tai kosketa: napautus ei jää odottamaan.
  let viime = -1e9; const koski = () => { viime = performance.now(); }, rako = async () => { do await new Promise(r => requestAnimationFrame(() => setTimeout(r, 8))); while (performance.now() - viime < 200); }, pakota = /[?&]3d/.test(location.search);
  async function lataa3d() {
    try {
      const { kaynnista } = await import('./nayttamo.js'); await rako(); canvas = $('canvas', nayttamo);
      const [n, t] = await kaynnista(canvas, { pakota, rako, koko: () => [W, H], asento: () => ({ ...L, ...ALKU }) });
      canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); litteaksi(); }); vaihto = () => { kolme = n; tarkkuus = t; kehys.append(naytto); if (kolme.koko(W, H, t)) piirraTabletti(); else { piirretty = 0; alku.piirra(alku.p); } /* makaava tabletti on jo piirretty */ juuri.classList.add('kolme'); juuri.dataset.hero = '3d'; }; vaihda();
    } catch { litteaksi(); }
  }
  // 3D ja kuva vaihtuvat vain, kun tabletti ei näy tai se makaa vielä pöydällä.
  const vaihda = () => { if (vaihto && !lopetus.lahi && !(alku.p * matka > A && alku.lahi)) { const f = vaihto; vaihto = null; f(); } if (kolme && vanha && paikka(lopussa).lahi) { piirraTabletti(); return vanha; } };
  function litteaksi() { kolme = vaihto = null; juuri.classList.remove('kolme'); juuri.dataset.hero = 'kuva'; piirretty = null; litteaLoppu(); naytto.style.transform = ''; $$('.poyta [data-iso]').forEach(e => { const i = new Image(); i.src = e.dataset.iso; i.decode().then(() => { e.src = i.src; }, () => {}); }); alku.piirra(alku.p); lopetus.piirra(lopetus.p); }
  function tahti(ms) { // 3D-ruutujen väli. Hidas laite: ensin tarkkuus alas, sitten litteä kuva heti, kun vaihto ei näy
    hitaat.push(ms); if (hitaat.length < 14) return; const ka = hitaat.reduce((a, b) => a + b) / hitaat.length; hitaat = [];
    if (ka > 36 && tarkkuus > 1) tarkenna(Math.max(1, tarkkuus * .7)); else if (ka > 90 && !pakota) { vaihto = litteaksi; if (tarkkuus > .5) tarkenna(tarkkuus * .7); }
  }
  // Esimerkkikuvat vaihtuvat ajan mukaan (site.css .soi), kun ne ovat kunnolla näkyvissä. Leveällä kylpyhuoneelle riittää kolmannes. Napautus toistaa.
  [['.nakyma', 'Toista salin valojen syttyminen'], ['.pari', 'Toista kylpyhuone ennen ja jälkeen remontin']].forEach(([valitsin, nimi]) => {
    const e = $(valitsin), kuvat = $$('img', e), nappi = document.createElement('button'); let nakyy = false, valmis = false; nappi.type = 'button'; nappi.setAttribute('aria-label', nimi); e.append(nappi);
    const soita = () => { if (nakyy && !valmis && kuvat.every(i => !i.dataset.src && i.complete)) e.classList.add('soi'); };
    kuvat.at(-1).addEventListener('transitionend', () => { valmis = true; }); kuvat.forEach(i => i.addEventListener('load', () => setTimeout(soita))); // site.js poistaa data-src:n heti kuvan vaihdon jälkeen
    nappi.addEventListener('click', () => { valmis = false; nakyy = true; e.classList.remove('soi'); e.offsetWidth; soita(); });
    new IntersectionObserver(x => { const { intersectionRect: r, boundingClientRect: k, isIntersecting } = x.at(-1); nakyy = r.height >= (innerWidth > 899 && e.matches('.pari') ? k.height / 3 : Math.min(k.height * .8, innerHeight * .6)); soita(); if (!isIntersecting && !valmis) e.classList.remove('soi'); }, { threshold: [0, .2, .34, .4, .6, .8, 1] }).observe(e);
  });
  addEventListener('touchstart', koski, { passive: true }); addEventListener('scroll', koski, { passive: true }); const heti = () => setTimeout(lataa3d, 60); if (document.readyState === 'complete') heti(); else addEventListener('load', heti);
  return {
    kohtaukset: [alku, lopetus], vaihda,
    ennen(vali) { if (!kolme) return; kesto = vali && paikka(lopussa).lahi ? kesto + vali : 0; if (paikka(!lopussa).lahi) siirra(!lopussa); } // vali: edellisen ruudun kesto, kun kohtaus on kesken
  };
};
