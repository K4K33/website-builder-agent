// Vierityskohtaukset: kameran sukellus tablettiin (etusivu), pakettien kortit (palvelut) ja aikajana syvyyssuunnassa (etusivu ja työprosessi).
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

  // Hero: kamera laskeutuu tabletin ylle ja sukeltaa näyttöön. Pysäytyskuva tekee saman liikkeen litteänä, kunnes 3D on ladattu, tai kokonaan, jos laite ei jaksa 3D:tä.
  const nayttamo = hero && $('.nayttamo', hero), poyta = hero && $('.poyta', hero), t1 = hero && $('.t1', hero), alaMerkinta = hero && $('.merkinta', hero), jatko = hero ? ['#mita', '#ensin'].map(s => $(s)) : []; let kolme = null, tarkkuus = 1, hitaat = [];
  function mittaaHero() { // tabletin paikka luetaan pysäytyskuvasta (site.css .poyta); luvut ovat samat kuin siellä
    const l = poyta.offsetWidth / 4.2857; L = { x: poyta.offsetLeft + 2.2 * l, y: poyta.offsetTop + .8 * l, w: l, h: .8832 * l }; if (kolme) kolme.koko(W, H, tarkkuus);
  }
  function piirraHero(p) {
    const pois = va(p, .01, .13); nayta(t1, 1 - pois); t1.style.transform = `translateY(${-pois * 8}vh)`; nayta(alaMerkinta, 1 - pois);
    nayttamo.style.visibility = p > .93 ? 'hidden' : 'visible';
    if (kolme && p <= .93) kolme.sukella(p, L);
    if (!kolme) {
      const t = va(p, 0, 1) * .55 + p * .45, s = (Math.max(W * 1.3, H * 1.1) / L.w) ** t, siirto = va(p, .05, .62);
      poyta.style.transform = `translate(${siirto * (W / 2 - L.x - L.w / 2)}px,${siirto * (H / 2 - L.y - L.h / 2)}px) scale(${s})`; nayttamo.style.opacity = 1 - va(p, .5, .7);
    }
    jatko.forEach(e => { e.style.opacity = va(p, .68, .78); }); // seuraavan osion tekstit syttyvät vasta, kun demosivun tekstit ovat häipyneet
    juuri.classList.toggle('vetaytyy', p > .1 && p < .74); juuri.classList.toggle('ohi', p >= .74);
  }
  async function lataa3d() {
    const pakota = /[?&]3d/.test(location.search);
    try {
      const { luo } = await import('./nayttamo.js'), canvas = $('canvas', nayttamo), n = await luo(canvas, { pakota, osat: 1 }); await n.valmistele();
      canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); litteaksi(); });
      const s = kohtaukset[0]; kolme = n; tarkkuus = Math.min(devicePixelRatio || 1, 2); n.koko(W, H, tarkkuus); s.piirra(s.p); nayttamo.style.opacity = 1; hero.classList.add('kolme'); juuri.dataset.hero = '3d';
    } catch { litteaksi(); }
  }
  function litteaksi() { kolme = null; hero.classList.remove('kolme'); juuri.dataset.hero = 'kuva'; if (poyta.dataset.src) { const i = new Image(); i.src = poyta.dataset.src; i.decode().then(() => { poyta.src = i.src; }, () => {}); } const s = kohtaukset[0]; s.piirra(s.p); }
  function tahti(ms) { // hidas laite: ensin tarkkuus alas, sitten litteä kuva
    hitaat.push(ms); if (hitaat.length < 14) return; const ka = hitaat.reduce((a, b) => a + b) / hitaat.length; hitaat = [];
    if (ka > 26 && tarkkuus > 1) { tarkkuus = Math.max(1, tarkkuus * .7); kolme.koko(W, H, tarkkuus); } else if (ka > 60 && !/[?&]3d/.test(location.search)) litteaksi();
  }

  // Tasanne: kohde pysyy hetken paikallaan ennen seuraavaan siirtymistä
  const tasanne = (x, a, max) => { const k = Math.min(max - 1, Math.floor(x)); return k + va(x - k, a, 1 - a); };

  // Paketit: kortit liikkuvat sivuttain, keskimmäinen on suurin ja kirkkain
  const naytos = $('.naytos'), kortit = naytos ? $$('.kortti', naytos) : [], selitteet = naytos ? $$('.selite', naytos) : []; let K;
  function mittaaKortit() {
    const matala = !kapea && innerHeight < 500; // puhelin vaakatasossa: teksti vasemmalla, kortit oikealla
    const alku = matala ? 96 : Math.max(...selitteet.map(e => e.offsetTop + e.offsetHeight)) + (kapea ? 22 : 30), tila = innerHeight - alku - 46 - 58, w = Math.min(W * (kapea ? .8 : W < 1100 ? .42 : .3), tila / 1.42);
    K = { w, x: W * (matala ? .72 : .5), raja: matala ? 1.3 : 2.6, y: alku + Math.max(0, (tila - w * 1.42) * .4) }; kortit.forEach(e => { e.style.width = w + 'px'; });
  }
  function piirraKortit(p) {
    const x = tasanne(c1((p - .03) / .92) * (kortit.length - 1), .24, kortit.length - 1), nyt = x < 2.5 ? 0 : 1;
    kortit.forEach((e, i) => {
      const d = i - x, a = Math.abs(d), l = Math.min(a, 1), y = Math.max(0, a - 1), m = Math.sign(d);
      e.style.visibility = a > K.raja ? 'hidden' : 'visible'; e.style.zIndex = 100 - Math.round(a * 20);
      e.style.transform = `translate3d(${K.x - K.w / 2 + m * K.w * (l * .92 + y * .62)}px,${K.y}px,0) perspective(${K.w * 3}px) translateZ(${-K.w * (.5 * l + .5 * y)}px) rotateY(${-m * 34 * l}deg)`;
      e.querySelector('.varjo').style.opacity = Math.min(.86, l * .5 + y * .3); e.lastElementChild.style.opacity = c1(1 - a * 2.4);
    });
    selitteet.forEach((e, i) => e.classList.toggle('nyt', i === nyt));
  }

  // Aikajana: vaiheiden esineet ovat peräkkäin syvyydessä, ja kamera kulkee niiden luo. Ohitettu esine jää oikealta kameran taakse, seuraava odottaa hämärässä edessä.
  const leve = !!otos && otos.dataset.otos === 'levea', o = otos && { esineet: [...$('.esineet', otos).children], vaiheet: $$('.vaihe', otos), rata: $('.rata i', otos), nimet: $$('.rata span', otos) }, seinat = $$('.seina'); let E;
  function mittaaOtos() {
    const suhde = leve ? .62 : 1.393, w = leve ? (kapea ? W * .82 : Math.min(W * .47, H * .62 / suhde)) : kapea ? Math.min(W * .62, (H - 390) / suhde) : Math.min(H * .64 / suhde, W * .32), h = w * suhde;
    const [vanha, uusi, paperi, ryhma] = o.esineet, pw = leve ? Math.min(w * .62, (kapea ? H - 420 : H * .62) * .71) : w * .92;
    E = { w, h, X: kapea ? W / 2 : W * (leve ? .69 : .71), Y: kapea ? (leve ? H * .62 : H * .90 - 40 - h / 2) : Math.max(72 + h / 2, H * .45), koot: [[w, h], [w, h], [pw, pw / .71], [w, h]] };
    koko(vanha, w, suhde); koko(uusi, w, suhde); paperi.style.width = pw + 'px'; paperi.style.fontSize = pw * .06 + 'px'; ryhma.style.width = w + 'px'; ryhma.style.height = h + 'px';
    koko(ryhma.children[0], w * .9, suhde); const puh = $('.puhelin', ryhma), tab = $('.tab-l', ryhma), lw = w * (leve ? .19 : .33); koko(puh, lw, 2); puh.style.setProperty('--w', lw * 1.2 + 'px');
    puh.style.transform = `translate3d(${w * (leve ? 1 : 1.03) - lw}px,${h - lw * 2}px,60px)`; // puhelin ei peitä näytöllä olevaa havainnekuvamerkintää
     if (tab) { koko(tab, w * .3); tab.style.transform = `translate3d(${-w * (kapea ? .02 : .05)}px,${h - w * .3 * 1.393}px,40px)`; }
  }
  function piirraOtos(p) {
    const x = tasanne(c1((p - .05) / .88) * 3, .17, 3), nyt = Math.min(3, Math.round(x));
    o.esineet.forEach((e, i) => {
      const r = i - x, [w, h] = E.koot[i], ohi = Math.max(0, -r), s = 1 / (1 + 1.25 * Math.max(r, -.62)), nakyy = r > 0 ? 1 - va(r, 1.02, 1.5) : 1 - va(ohi, .3, .46);
      if (nakyy < .01) { e.style.visibility = 'hidden'; return; } e.style.visibility = 'visible';
      const dx = r > 0 ? (1 - s) * E.w * (kapea ? .52 : .84) : (s - 1) * w * 1.5, dy = r > 0 ? -(1 - s) * E.h * (kapea ? .34 : .5) : (s - 1) * h * .56;
      e.style.transform = `translate3d(${E.X - w / 2 + dx}px,${E.Y - h / 2 + dy}px,0) scale(${s}) rotateY(${(i === 2 ? 0 : -13) - 10 * Math.min(1, Math.max(r, 0)) - 20 * ohi}deg) rotateX(3deg) rotateZ(${i === 2 ? -2 : 0}deg)`;
      e.style.opacity = nakyy; e.style.zIndex = 9 - i; e.style.filter = r > .01 ? `brightness(${mix(1, .16, va(r, 0, .9))})` : 'none';
    });
    seinat.forEach(e => { e.style.scale = 1 + .06 * x; }); // seinä lähenee samalla liikkeellä
    // Teksti vaihtuu aina kokonaan (site.css): mihin tahansa vieritys pysähtyy, yksi vaihe on täysin luettavissa
    o.vaiheet.forEach((v, i) => { v.classList.toggle('nyt', i === nyt); v.classList.toggle('mennyt', i < nyt); });
    o.rata.style.transform = `scaleX(${x / 3})`; o.nimet.forEach((n, i) => n.classList.toggle('jo', i <= nyt));
  }

  // Pehmeä seuranta: kohtaus lähestyy vierityskohtaa samalla tavalla molempiin suuntiin, joten hiiren rullan askeleet eivät näy.
  // Itse vieritys on selaimen oma. Kaukana ruudun ulkopuolella oleva kohtaus siirtyy suoraan kohdalleen.
  const kohtaukset = [hero && { osa: hero, piirra: piirraHero, mittaa: mittaaHero }, naytos && { osa: naytos.closest('.esittely'), piirra: piirraKortit, mittaa: mittaaKortit }, otos && { osa: otos.closest('.aika'), piirra: piirraOtos, mittaa: mittaaOtos }].filter(Boolean);
  let kaynnissa = false, edellinen = 0;
  const kohde = s => c1(-s.osa.getBoundingClientRect().top / (s.osa.offsetHeight - H)), lahella = s => { const r = s.osa.getBoundingClientRect(); return r.bottom > 0 && r.top < H; };
  const askel = nyt => {
    const vali = nyt - edellinen, osuus = 1 - Math.exp(-Math.min(64, vali) / 85); if (kolme && kaynnissa === 2 && lahella(kohtaukset[0])) tahti(vali); edellinen = nyt; let kesken = false;
    for (const s of kohtaukset) { const k = kohde(s); if (s.p === k) continue; const ero = k - s.p; s.p = Math.abs(ero) < .0004 || !lahella(s) ? k : s.p + ero * osuus; s.piirra(s.p); if (s.p !== k) kesken = true; }
    kaynnissa = kesken && 2; juuri.classList.toggle('kulkee', kesken); if (kesken) requestAnimationFrame(askel);
  };
  const mittaa = () => { const lava = $('.lava'); W = lava.clientWidth; H = lava.clientHeight; kapea = W < 768; for (const s of kohtaukset) { s.mittaa(); s.p = kohde(s); s.piirra(s.p); } };
  mittaa(); addEventListener('resize', mittaa); document.fonts.ready.then(() => { if (naytos) { mittaaKortit(); const s = kohtaukset.find(s => s.mittaa === mittaaKortit); s.piirra(s.p); } });
  if (hero) { const heti = () => setTimeout(lataa3d, 60); if (document.readyState === 'complete') heti(); else addEventListener('load', heti); }
  addEventListener('scroll', () => { if (kaynnissa) return; kaynnissa = true; edellinen = performance.now() - 16; requestAnimationFrame(askel); }, { passive: true });
})();
