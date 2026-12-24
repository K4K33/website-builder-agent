// Vierityskohtaukset: heron kamera vetäytyy (etusivu) ja yhden otoksen aikajana (etusivu ja työprosessi).
// Kaikki tilat lasketaan suoraan vierityskohdasta: natiivi vieritys, ei kaappausta. Ajetaan vain, kun html-luokka on "liike".
(() => {
  const juuri = document.documentElement; if (!juuri.classList.contains('liike')) return;
  const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
  const c1 = x => Math.min(1, Math.max(0, x)), va = (p, a, b) => { const t = c1((p - a) / (b - a)); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
  const hero = $('.hero'), otos = $('.otos'); let W, H, kapea, L;
  const koko = (e, w, suhde = 1.393) => { e.style.setProperty('--w', w + 'px'); e.style.width = w + 'px'; e.style.height = w * suhde + 'px'; };
  const nayta = (e, o) => { e.style.opacity = o; e.style.visibility = o < .01 ? 'hidden' : 'visible'; };
  // Laitteen paksuus: päällekkäiset levyt
  $$('.laite[data-paksu]').forEach(l => l.insertAdjacentHTML('afterbegin', [0, 1, 2, 3, 4, 5, 6].map(i => `<b style="transform:translateZ(${-i * 1.7 - .6}px)"></b>`).join('')));

  // Hero: valokuva täyttää ruudun, valot syttyvät, ja kamera vetäytyy, kunnes kuva on kuva sivulla
  const aLaite = hero && $('.a-laite', hero), foto = hero && $('.valokuva', hero), fotoKuva = hero && $('.valokuva img', hero), hamara = hero && $('.valokuva i', hero), t1 = hero && $('.t1', hero), t2 = hero && $('.t2', hero);
  // Laite irrotetaan ja kiinnitetään takaisin: mikään näkyvä ei siirry, mutta muuten selain laskisi kohtauksen käynnistyksen asettelun siirtymäksi (CLS)
  if (hero) aLaite.parentNode.insertBefore(aLaite, aLaite.nextSibling);
  function mittaaHero() {
    const w = kapea ? Math.min(W * .74, (H - 330) / 1.393) : Math.min(H * .8 / 1.393, W * .4), n = w * .9134; koko(aLaite, w); // n = näytön leveys; kaaren paikka näytöllä osuuksina siitä
    L = { x: kapea ? (W - w) / 2 : W * .69 - w / 2, y: kapea ? H - w * 1.393 - 56 : (H - w * 1.393) / 2 + 14, ax: w * .0433 + n * .04, ay: w * .0433 + n * .54, aw: n * .918, ah: n * .528 };
    aLaite.style.transformOrigin = `${L.ax + L.aw / 2}px ${L.ay + L.ah / 2}px`;
  }
  function piirraHero(p) {
    const pois = va(p, .05, .20), sis = va(p, .70, .88);
    nayta(t1, 1 - pois); t1.style.transform = `translateY(${-pois * 9}vh)`; nayta(t2, sis); t2.style.setProperty('--nousu', (1 - sis) * 40 + 'px');
    const t = va(p, .15, .82), W1 = W * 1.02, w = W1 ** (1 - t) * L.aw ** t, s = w / L.aw, th = c1(t * 1.7), hl = (H * 1.02 / W1 * L.aw) ** (1 - th) * L.ah ** th, k = (w - L.aw) / (W1 - L.aw), kulma = va(p, .66, 1), cx = L.ax + L.aw / 2, cy = L.ay + L.ah / 2, r = va(t, .45, 1);
    aLaite.style.transform = `translate(${mix(L.x + cx, W / 2, k) - cx}px,${mix(L.y + cy, H / 2, k) - cy}px) scale(${s}) perspective(1800px) rotateY(${-17 * kulma}deg) rotateX(${3 * kulma}deg)`;
    // Rajaus ja skaalaus asettelun sijaan: laatikon koko pysyy, joten vieritys ei laske asettelua uudelleen
    const M = Math.max(H * 1.02 / W1 * L.aw, L.ah), reuna = (M - hl) / 2, peitto = x => Math.max(L.aw / 1248, x / 832); // 1248 × 832 = valokuvan koko
    foto.style.cssText = `left:${L.ax}px;width:${L.aw}px;top:${cy - M / 2}px;height:${M}px;opacity:${1 - va(p, .82, .88)};clip-path:${hl === M ? 'none' : `inset(${reuna}px 0 round ${.5 * r * L.aw}px ${.5 * r * L.aw}px ${.02 * r * L.aw}px ${.02 * r * L.aw}px/${.58 * r * hl}px ${.58 * r * hl}px ${.03 * r * hl}px ${.03 * r * hl}px)`}`;
    const c = peitto(M), kw = 1248 * c; // kuva kokonaan peittävässä koossa, jotta skaalaus ei jätä reunoja tyhjäksi
    fotoKuva.style.cssText = `position:absolute;max-width:none;width:${kw}px;height:${832 * c}px;left:${.74 * (L.aw - kw)}px;bottom:0;transform:translateY(${-reuna}px) scale(${peitto(hl) / c})`; hamara.style.transform = `scaleY(${hl / M})`;
    hamara.style.opacity = 1 - va(p, .10, .42);
    juuri.classList.toggle('vetaytyy', p > .1 && p < .84); juuri.classList.toggle('ohi', p >= .84);
  }

  // Aikajana: yksi otos. Etusivulla tabletti; työprosessissa leveä näyttö, jonka vanhaa sivua kamera ensin lukee läheltä.
  const leve = !!otos && otos.dataset.otos === 'levea', o = otos && { naytto: $('.paa', otos), vanha: $('.vanha-kuva', otos), uusi: $('.uusi', otos), uusiKuva: $('.uusi img', otos), paperi: $('.paperi', otos), lisat: $$('.lisa', otos), vaiheet: $$('.vaihe', otos), rata: $('.rata i', otos), nimet: $$('.rata span', otos) };
  function piirraOtos(p) {
    const x = c1((p - .06) / .86) * 3, suhde = leve ? .62 : 1.393;
    const w = leve ? (kapea ? W * .82 : Math.min(W * .47, H * .62 / suhde)) : kapea ? Math.min(W * .66, (H - 380) / suhde) : Math.min(H * .66 / suhde, W * .34);
    const demo = va(x, .3, .8), tar = va(x, 1.3, 1.8), jul = va(x, 2.25, 2.8), sivu = tar - jul, h = w * suhde;
    const X = (kapea ? W / 2 : W * (leve ? .69 : .70)) - w / 2, Y = kapea ? (leve ? H * .62 - h / 2 : H * .91 - 40 - h) : Math.max(72, H * .44 - h / 2); // 72 = yläpalkin alta
    koko(o.naytto, w, suhde);
    o.naytto.style.transform = `translate3d(${X + sivu * w * (kapea ? .10 : .20) * (leve ? .6 : 1.4) - jul * w * (leve ? .04 : .11)}px,${Y}px,${-160 * sivu}px) rotateY(${mix(-24, -8, x / 3) * (leve ? .7 : 1) - 10 * sivu}deg) rotateX(3deg)`;
    o.naytto.style.filter = sivu > .001 ? `brightness(${1 - .5 * sivu})` : 'none';
    if (leve) { const luku = va(x, 0, .36); o.vanha.style.transform = `scale(${mix(2.1, 1, demo)}) translate(${mix(0, -16, luku) * (1 - demo)}%,${mix(0, -14, luku) * (1 - demo)}%)`; } else o.uusiKuva.style.transform = `translateY(${-jul * 18}%)`;
    o.uusi.style.clipPath = `inset(0 0 ${100 - demo * 100}% 0)`;
    // Puhelimessa teksti on esineiden yläpuolella, joten paperi poistuu sivulle eikä ylös
    const pw = leve ? w * (kapea ? .56 : .44) : w * .74; o.paperi.style.width = pw + 'px'; o.paperi.style.fontSize = pw * .06 + 'px';
    o.paperi.style.transform = `translate3d(${Math.max(kapea ? -W : W * .48 * !leve, X + w * (leve ? (kapea ? .02 : -.04) : kapea ? -.10 : -.22)) - (kapea ? jul * W * 1.1 : 0)}px,${mix(H * 1.08, Y + (leve ? h / 2 - pw * .66 : w * .2), tar) - (kapea ? 0 : jul * H * 1.15)}px,60px) rotateZ(${mix(5, -2, tar)}deg)`;
    o.lisat.forEach((l, i) => { // julkaistu sivu kaikilla laitteilla: puhelin, leveässä otoksessa myös tabletti
      const puh = i === 0, lw = w * (puh ? (leve ? .19 : .40) : .34), lx = leve ? (puh ? .84 : kapea ? -.04 : -.09) : kapea ? .74 : .82, ly = leve ? h * (puh ? .52 : .42) : w * .62, nousu = va(x, puh ? 2.33 : 2.25, puh ? 2.8 : 2.72);
      const ala = kapea ? H : H * .89 - 12 - lw * (puh ? 2 : 1.393); // etenemisviivan yläpuolelle
      koko(l, lw, puh ? 2 : 1.393); if (puh) l.style.setProperty('--w', lw * 1.2 + 'px');
      l.style.transform = `translate3d(${X + w * lx}px,${mix(H * 1.08, Math.min(Y + ly, ala), nousu)}px,80px) rotateY(${puh ? -10 : 8}deg)`;
    });
    // Teksti vaihtuu, kun vaiheen esine tulee esiin, ja aina kokonaan (site.css): mihin tahansa vieritys pysähtyy, yksi vaihe on täysin luettavissa
    const nyt = Math.min(3, Math.floor(x + .56)); o.vaiheet.forEach((v, i) => { v.classList.toggle('nyt', i === nyt); v.classList.toggle('mennyt', i < nyt); });
    o.rata.style.transform = `scaleX(${x / 3})`; o.nimet.forEach((n, i) => n.classList.toggle('jo', i <= nyt));
  }

  // Pehmeä seuranta: kohtaus lähestyy vierityskohtaa samalla tavalla molempiin suuntiin, joten hiiren rullan askeleet eivät näy.
  // Itse vieritys on selaimen oma. Kaukana ruudun ulkopuolella oleva kohtaus siirtyy suoraan kohdalleen.
  const kohtaukset = [hero && { osa: hero, piirra: piirraHero }, otos && { osa: otos.closest('.aika'), piirra: piirraOtos }].filter(Boolean);
  let kaynnissa = false, edellinen = 0;
  const kohde = s => c1(-s.osa.getBoundingClientRect().top / (s.osa.offsetHeight - H)), lahella = s => { const r = s.osa.getBoundingClientRect(); return r.bottom > 0 && r.top < H; };
  const askel = nyt => {
    const osuus = 1 - Math.exp(-Math.min(64, nyt - edellinen) / 85); edellinen = nyt; let kesken = false;
    for (const s of kohtaukset) { const k = kohde(s); if (s.p === k) continue; const ero = k - s.p; s.p = Math.abs(ero) < .0004 || !lahella(s) ? k : s.p + ero * osuus; s.piirra(s.p); if (s.p !== k) kesken = true; }
    kaynnissa = kesken; if (kesken) requestAnimationFrame(askel);
  };
  const mittaa = () => { const lava = $('.lava'); W = lava.clientWidth; H = lava.clientHeight; kapea = W < 768; if (hero) mittaaHero(); for (const s of kohtaukset) { s.p = kohde(s); s.piirra(s.p); } };
  mittaa(); addEventListener('resize', mittaa);
  addEventListener('scroll', () => { if (kaynnissa) return; kaynnissa = true; edellinen = performance.now() - 16; requestAnimationFrame(askel); }, { passive: true });
})();
