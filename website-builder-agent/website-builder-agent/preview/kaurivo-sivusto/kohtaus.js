// Vierityskohtaukset: etusivun tabletit ja esimerkit, palvelujen kortit, työprosessin aikajana ja sivun kokoaminen.
// Tilat lasketaan vierityskohdasta, vieritys on selaimen oma. Ajetaan vain, kun html-luokka on "liike".
(() => {
  const juuri = document.documentElement; if (!juuri.classList.contains('liike')) return;
  const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
  const c1 = x => Math.min(1, Math.max(0, x)), va = (p, a, b) => { const t = c1((p - a) / (b - a)); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
  const hero = $('.hero'), otos = $('.otos'); let W, H, S, kapea, L, M, matka; // W ja H: kiinnitetty näkymä, S: korkeus iPhonen osoitepalkin ollessa esillä
  const koko = (e, w, suhde = 1.393) => { e.style.setProperty('--w', w + 'px'); e.style.width = w + 'px'; e.style.height = w * suhde + 'px'; };
  const nayta = (e, o) => { e.style.opacity = o; e.style.visibility = o < .01 ? 'hidden' : 'visible'; };
  // Laitteen paksuus: päällekkäiset levyt
  $$('.laite[data-paksu]').forEach(l => l.insertAdjacentHTML('afterbegin', [0, 1, 2, 3, 4, 5, 6].map(i => `<b style="transform:translateZ(${-i * 1.7 - .6}px)"></b>`).join('')));

  // Hero: musta näyttö syttyy ja sen sivu vierii hieman (omistaja 27.12.2026). Sitten kamera laskeutuu tabletin ylle, ja teksti vaihtuu samassa näkymässä. Esimerkkisivu ei saa omaa ruutua (omistaja 26.12.2026).
  // Pysäytyskuva tekee saman liikkeen litteänä, kunnes 3D on valmis tai jos laite ei jaksa sitä.
  const nayttamo = hero && $('.nayttamo', hero), poyta = hero && $('.poyta', hero), paalla = hero && $('.paalla', hero), t1 = hero && $('.t1', hero), t2 = hero && $('.t2', hero), loppu = $('.loppu'), tyhja = loppu && $('.tyhja', loppu); let kolme = null, canvas = null, lopussa = false, tarkkuus = 1, hitaat = [], vaihto = null, vanha = false;
  if (hero) $('.lava', hero).append(t2);
  const YLA = 92, alla = (h, x, y, l = W * .92) => { const w = Math.min(l, h / 1.393); h = w * 1.393; return { x: x - w / 2, y: Math.max(YLA, y - h / 2), w, h }; }; // YLA: valikon alareuna
  function mittaaHero() { // tabletin paikka luetaan pysäytyskuvasta (site.css .poyta); luvut ovat samat kuin siellä
    const l = poyta.offsetWidth / 4.2857; L = { x: poyta.offsetLeft + 2.2 * l, y: poyta.offsetTop + .8 * l, w: l, h: .8832 * l };
    // Pystyssä tabletti vie saman alan kuin pöydällä. s ja k: litteän kuvan koko ja keskikohta.
    const ala = kapea ? t2.offsetTop - 24 : H - 56, tila = ala - YLA, w = Math.min(l * .56, tila / 1.393), x = lev => kapea ? W / 2 : W - t1.firstElementChild.offsetLeft - lev / 2;
    M = alla(tila, x(w), (YLA + ala) / 2, w); M.s = Math.min(.86, tila / L.h); M.k = x(l * M.s); matka = hero.offsetHeight / H - 1; if (kolme) kolme.koko(W, H, tarkkuus);
  }
  function piirraHero(q) { // matka on heron vieritys ruutuina. Viimeinen ruutu on kameran; sitä ennen näyttö syttyy ja sivu vierii.
    const p = c1(q * matka - matka + 1), a = c1(q * matka / (matka - 1)), valo = va(a, 0, .5), v = c1((a - .4) / .6), vieri = mix(v, va(v, 0, 1), .5);
    const pois = c1((p - .01) / .21); nayta(t1, 1 - pois); t1.style.transform = kapea ? `translateY(${pois * 7}vh)` : `translateX(${-pois * 9}vw)`; hero.classList.toggle('teemme', p >= .3); // teksti väistyy poispäin tabletista, uusi vaihtuu kokonaan
    if (kolme) { if (!lopussa) kolmena(() => kolme.sukella(p, L, M, valo, vieri)); } else {
      const t = mix(p, va(p, 0, 1), .3); paalla.style.opacity = valo ** .45; paalla.lastElementChild.firstElementChild.style.transform = `translateY(${-27.4 * vieri}%)`; // sama kirkkaus ja sama matka kuin 3D:ssä (nayttamo.js)
      poyta.style.transform = `translate(${t * (M.k - L.x - L.w / 2)}px,${t * (M.y + M.h / 2 - L.y - L.h / 2)}px) scale(${M.s ** t})`; nayttamo.style.setProperty('--haive', va(p, .3, .8) * 26 + '%');
    }
    juuri.classList.toggle('ohi', p >= .78); // valikko ja yläreunan seinä vasta, kun pöydän valo on häipynyt yläreunasta
  }
  // Loppu: tyhjä tabletti pöydällä syttyy. Ilman 3D:tä sama tapahtuu valmiissa kuvassa.
  let T;
  function mittaaLoppu() { const lt = $('.lt', loppu), alku = lt.offsetTop + lt.offsetHeight + 22, tila = S - alku - 24; T = kapea ? alla(tila, W / 2, alku + tila / 2, W * .8) : alla(Math.min(H * .74, H - YLA - 24), W * .72, H * .53, W * .42); tyhja.style.cssText = `left:${T.x + T.w / 2}px;top:${T.y + T.h / 2}px;width:${Math.min(T.h * 1.3, W * 1.25)}px`; }
  function piirraLoppu(p) { if (kolme) { if (lopussa) kolmena(() => kolme.syty(p, T)); } else { tyhja.style.setProperty('--syty', va(p, .34, .62)); tyhja.firstElementChild.style.transform = `scale(${mix(.86, 1, va(p, 0, .85))})`; } }
  // 3D piirretään vain, kun tabletti on ruudulla. Muuten piirto jää odottamaan paluuta.
  const paikka = l => kohtaukset.find(s => s.osa === (l ? loppu : hero)), kolmena = f => { vanha = !paikka(lopussa).lahi; if (!vanha) f(); };
  function naytonKuva() {
    const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 1024; c.height = 2048; x.fillStyle = '#e9ebed'; x.fillRect(0, 0, 1024, 2048); x.fillStyle = '#0b0c0e'; x.font = '700 372px NewTitle, "Arial Narrow", sans-serif'; x.fillText('Sinun', 72, 620); x.fillText('yrityksesi', 72, 968); return c;
  }
  function siirra(loppuun) { // yksi canvas, kaksi paikkaa
    lopussa = loppuun; (loppuun ? $('.lava', loppu) : nayttamo).prepend(canvas); if (!loppuun) nayttamo.append(canvas); kolme.nayta(loppuun ? naytonKuva() : null); piirraTabletti();
  }
  const piirraTabletti = () => { const s = paikka(lopussa); s.piirra(s.p); }, tarkenna = t => { tarkkuus = t; kolme.koko(W, H, t); piirraTabletti(); }; // koon vaihto tyhjentää piirtoalan
  // Raskas valmistelu paloina ja vain, kun kävijä ei vieritä tai kosketa: napautus ei jää odottamaan.
  let viime = -1e9; const rako = async () => { do await new Promise(r => requestAnimationFrame(() => setTimeout(r, 40))); while (performance.now() - viime < 200); };
  async function lataa3d() {
    const pakota = /[?&]3d/.test(location.search);
    try {
      const { luo } = await import('./nayttamo.js'); await rako(); canvas = $('canvas', nayttamo); const n = await luo(canvas, { pakota, osat: 1, rako }); await n.valmistele();
      let t = Math.min(devicePixelRatio || 1, 2);
      const gl = n.renderer.getContext();
      if (!pakota && gl.fenceSync) { // koeruutu kertoo hitaan laitteen tarkkuuden; liian hidas jää kuvaan
        let ms = 1e9; n.koko(W, H, 1);
        for (let i = 0; i < 3 && ms > 15; i++) { await rako(); const a = performance.now(), kesto = () => performance.now() - a; n.sukella(0, L, M); const f = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush(); do await new Promise(r => setTimeout(r)); while (kesto() < 1500 && gl.getSyncParameter(f, gl.SYNC_STATUS) !== gl.SIGNALED); ms = Math.min(ms, kesto()); }
        t = Math.min(t, Math.sqrt(60 / ms)); if (t < 1) return litteaksi();
      }
      canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); litteaksi(); });
      vaihto = () => { kolme = n; tarkenna(t); juuri.classList.add('kolme'); juuri.dataset.hero = '3d'; }; vaihda();
    } catch { litteaksi(); }
  }
  // 3D ja kuva vaihtuvat vain, kun tabletti ei näy tai kamera on vielä paikallaan, jottei asento hyppää.
  const vaihda = () => { if (vaihto && !paikka(1).lahi && !(paikka(0).p * matka > matka - 1 && paikka(0).lahi)) { const f = vaihto; vaihto = null; f(); } };
  function litteaksi() { kolme = vaihto = null; juuri.classList.remove('kolme'); juuri.dataset.hero = 'kuva'; $$('.poyta [data-iso]').forEach(e => { const i = new Image(); i.src = e.dataset.iso; i.decode().then(() => { e.src = i.src; }, () => {}); }); kohtaukset.forEach(s => s.piirra(s.p)); }
  function tahti(ms) { // hidas laite: ensin tarkkuus alas, sitten litteä kuva heti, kun vaihto ei näy
    hitaat.push(ms); if (hitaat.length < 14) return; const ka = hitaat.reduce((a, b) => a + b) / hitaat.length; hitaat = [];
    if (ka > 26 && tarkkuus > 1) tarkenna(Math.max(1, tarkkuus * .7)); else if (ka > 60 && !/[?&]3d/.test(location.search)) { vaihto = litteaksi; if (tarkkuus > .5) tarkenna(tarkkuus * .7); }
  }

  // Demon kulku: lauseet lähtevät samasta reunasta ja liukuvat portaiksi, kun otsikko nousee ruutuun
  const portaat = $$('.portaat span'); let siirtymat;
  const piirraPortaat = p => { const t = va(p, .3, 1); portaat.forEach((e, i) => { e.style.transform = `translateX(${(t - 1) * siirtymat[i]}px)`; }); };

  // Esimerkit: sali lähestyy ja ilta syttyy, kun kuva nousee ruutuun. Vino raja paljastaa valmiin kylpyhuoneen.
  const sali = $('.nakyma img'), uusiK = $('.pari .uusi');
  const piirraSali = p => { const t = va(p, 0, 1); sali.style.transform = `scale(${mix(1, 1.12, t)})`; sali.style.filter = `brightness(${mix(.3, 1, t)})`; };
  const piirraPari = p => { const x = mix(-18, 118, va(p, .12, .95)); uusiK.style.clipPath = `polygon(0 0,${x + 16}% 0,${x - 16}% 100%,0 100%)`; };

  // Tasanne: kohde pysyy hetken paikallaan ennen seuraavaan siirtymistä
  const tasanne = (x, a, max) => { const k = Math.min(max - 1, Math.floor(x)); return k + va(x - k, a, 1 - a); };

  // Paketit: kortit liikkuvat sivuttain, keskimmäinen on suurin ja kirkkain
  const naytos = $('.naytos'), kortit = naytos ? $$('.kortti', naytos) : [], selitteet = naytos ? $$('.selite', naytos) : []; let K;
  function mittaaKortit() {
    const matala = !kapea && S < 500; // puhelin vaakatasossa: teksti vasemmalla, kortit oikealla
    const alku = matala ? 96 : Math.max(...selitteet.map(e => e.offsetTop + e.offsetHeight)) + (kapea ? 22 : 30), tila = S - alku - 46 - 58, w = Math.min(W * (kapea ? .8 : W < 1100 ? .42 : .3), tila / 1.42);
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

  // Aikajana: esineet ovat peräkkäin syvyydessä, ja kamera kulkee niiden luo. Ohitettu jää kameran taakse himmenemättä, ja seuraava näkyy jo sen takana: ruutu ei ole koskaan tyhjä.
  const o = otos && { esineet: $$('.vaihe figure', otos).map(f => f.firstElementChild), vaiheet: $$('.vaihe', otos), rata: $('.rata i', otos), nimet: $$('.rata span', otos) }, seinat = $$('.seina'); let E;
  if (o) $('.esineet', otos).append(...o.esineet);
  // Tasanteet: [alku, loppu] vierityksessä
  const TASOT = [[0, .10], [.20, .36], [.45, .75], [.84, 1]], kohta = p => { for (let i = 0; i < 3; i++) if (p < TASOT[i + 1][0]) return i + va(p, TASOT[i][1], TASOT[i + 1][0]); return 3; }, sisalla = (p, i) => c1((p - TASOT[i][0]) / (TASOT[i][1] - TASOT[i][0]));
  function mittaaOtos() {
    const [vanha, demo, tarjous, ryhma] = o.esineet, tila = kapea ? H - 400 : Math.min(H * .66, H * .89 - YLA - 20), w = kapea ? W * .84 : Math.min(W * .46, tila * .94 / .62), tw = Math.min(kapea ? W * .7 : W * .34, tila / 1.393), th = kapea ? tila + 8 : tila * 1.03, tb = kapea ? W - 48 : Math.min(W * .4, th * .95);
    const kokoR = kapea ? tila : Math.min(tila * .94, w * .86), lw = kokoR / 2.05, rw = kapea ? W * .9 : w * 1.06;
    E = { w, X: W * (kapea ? .5 : .7), Y: kapea ? H - 110 - tila / 2 : Math.max(H * .47, YLA + tila / 2), koot: [[w, w * .62], [tw, tw * 1.393], [tb, th], [rw, kokoR]], demo: $('.sivu', demo), puh: $('.puhelin .sivu', ryhma), osat: $$('li', tarjous), hinta: $('strong', tarjous) };
    koko(vanha, w, .62); koko(demo, tw); ryhma.style.width = rw + 'px'; ryhma.style.height = kokoR + 'px';
    const lev = $('.levea-l', ryhma), puh = $('.puhelin', ryhma), llw = kapea ? rw : rw * .92; koko(lev, llw, .62); lev.style.transform = `translate3d(0,${kapea ? 0 : (kokoR - llw * .62) / 2}px,0)`;
    koko(puh, lw * (kapea ? .8 : 1), 2.05); puh.style.setProperty('--w', lw * 1.1 + 'px'); puh.style.transform = `translate3d(${rw - lw * (kapea ? .8 : 1) - (kapea ? rw * .03 : 0)}px,${kapea ? kokoR * .2 : 0}px,60px)`;
    // Tarjous: yksi asiakirja, jossa on otsake, rivi jokaiselle demon osalle ja hinta.
    const reuna = kapea ? 20 : 30, otsake = Math.min(kapea ? 52 : 72, th * .2), lev2 = tb - 2 * reuna, lista = th - otsake - reuna * .7, maara = o.esineet[2].querySelectorAll('li').length, rivi = Math.min(lista * .76 / maara, tb * .42), iso = Math.min(lista / 1.42, lev2); tarjous.style.width = tb + 'px'; tarjous.style.height = th + 'px'; tarjous.style.setProperty('--r', reuna + 'px'); tarjous.style.fontSize = Math.min(20, tb / 16) + 'px'; tarjous.firstElementChild.style.height = otsake + 'px'; E.t = { rivi, lista, lev2, iso, otsake, reuna, vali: .76 / maara };
    E.hinta.style.fontSize = Math.min(lev2 / 6.8, 64) + 'px'; E.hinta.style.top = (otsake + rivi * maara + th) / 2 + 'px';
    E.matka = [E.demo, E.puh].map(s => s.offsetHeight - s.parentNode.clientHeight);
    E.osat.forEach(li => { li.firstElementChild.style.width = iso + 'px'; li.style.fontSize = Math.min(kapea ? 20 : 25, rivi * .55, (lev2 - rivi * .62 - 20) / 7.4) + 'px'; /* pisin nimi mahtuu kuvan viereen */ });
  }
  function piirraOtos(p) {
    const x = kohta(p), nyt = Math.min(3, Math.round(x));
    o.esineet.forEach((e, i) => {
      const r = i - x, [w, h] = E.koot[i], ohi = Math.max(0, -r), s = 1 / (1 + 1.25 * Math.max(r, -.62)), dx = r > 0 ? (1 - s) * E.w * (kapea ? .3 : .84) : (s - 1) * w * 1.5, dy = r > 0 ? -(1 - s) * h * (kapea ? .3 : .5) : (s - 1) * h * .56;
      if (r > .8 || E.X + dx - s * w / 2 > W * 1.1) { e.style.visibility = 'hidden'; return; } e.style.visibility = 'visible';
      e.style.transform = `translate3d(${E.X - w / 2 + dx}px,${E.Y - h / 2 + dy}px,0) scale(${s}) rotateY(${(i === 2 ? -5 : -13) - 10 * Math.max(r, 0) - 20 * ohi}deg) rotateX(${i === 2 ? 0 : 3}deg)`;
      e.style.opacity = 1 - va(r, .6, .8); e.style.zIndex = 9 - i; e.style.filter = r > .01 ? `brightness(${mix(1, .16, va(r, .3, 1))})` : 'none';
    });
    const vieri = (sivu, matka, t) => { sivu.style.transform = `translateY(${-t * matka}px)`; }, tasa = t => mix(t, va(t, 0, 1), .5);
    vieri(E.demo, E.matka[0], tasa(sisalla(p, 1)) * .5); vieri(E.puh, E.matka[1], tasa(c1(sisalla(p, 3) * 1.12 - .06)));
    // Edellinen sivu kutistuu riviksi, ja seuraava kasvaa vapautuvaan tilaan: korkeuksien summa on aina listan korkeus.
    const t = sisalla(p, 2), { rivi, lista, lev2, iso, otsake, reuna, vali } = E.t, vaihe = i => va(t, .06 + i * vali, .06 + (i + .84) * vali); let y = otsake;
    E.osat.forEach((li, i) => {
      const tuli = i ? vaihe(i - 1) : 1, u = vaihe(i), h = mix(mix(0, lista - i * rivi, tuli), rivi, u), w = Math.min((h - rivi * .12) / 1.42, iso), k = Math.max(0, w / iso);
      li.style.visibility = tuli < .04 ? 'hidden' : 'inherit'; li.style.opacity = c1(tuli * 4); li.style.transform = `translate(${reuna + mix((lev2 - w) / 2, 0, u)}px,${y}px)`;
      li.firstElementChild.style.transform = `scale(${k})`; const n = li.lastElementChild; n.style.transform = `translate(${w + 20}px,${h / 2 - rivi * .06}px) translateY(-50%)`; n.style.opacity = va(u, .92, 1); y += h;
    });
    const v = va(t, .84, .94); E.hinta.style.opacity = v; E.hinta.style.transform = `translateY(-50%) scale(${mix(1.1, 1, v)})`;
    seinat.forEach(e => { e.style.scale = 1 + .06 * x; }); // seinä lähenee samalla liikkeellä
    // Teksti vaihtuu kokonaan (site.css): yksi vaihe on aina luettavissa
    o.vaiheet.forEach((v, i) => { v.classList.toggle('nyt', i === nyt); v.classList.toggle('mennyt', i < nyt); });
    o.rata.style.transform = `scaleX(${x / 3})`; o.nimet.forEach((n, i) => n.classList.toggle('jo', i <= nyt));
  }

  // Mitä tarvitsemme: kuva, tekstit, yhteystiedot ja verkkotunnus lentävät yksitellen tyhjään tablettiin
  const kokoa = $('.kokoa'), palat = kokoa && $$('.pala', kokoa), tarpeet = kokoa && $$('.need-l>div', kokoa), alusta = kokoa && $('.av-koo', kokoa), tabu = kokoa && $('.laite', kokoa); let Q;
  function mittaaKokoa() {
    const yla = $('.need-l', kokoa), ylh = kapea ? yla.offsetTop + Math.max(...tarpeet.map(e => e.offsetHeight)) + 24 : 0, tila = kapea ? S - ylh - 60 : Math.min(H * .74, H - YLA - 50), w = Math.min(tila / 1.393, W * (kapea ? .74 : .36)); koko(tabu, w);
    Q = { w, x: kapea ? (W - w) / 2 : W * .73 - w / 2, y: kapea ? ylh + (tila - w * 1.393) / 2 : Math.max(YLA, H * .49 - w * .6965) };
  }
  // Lähtöpaikat oikealta (tabletin leveyksinä): lento ei kulje tekstien yli
  const LENTO = [[1.3, .12, 22], [0, .14, 0, 1], [0, .03, 0, 1], [1.25, 0, 0]]; // tekstit eivät tule vinossa
  function piirraKokoa(p) {
    const suora = va(p, .02, .82); tabu.style.transform = `translate3d(${Q.x}px,${Q.y}px,0) rotateX(${mix(16, 2, suora)}deg) rotateY(${mix(-24, -7, suora)}deg)`;
    palat.forEach((e, i) => {
      const u = va(p, .05 + i * .2, .22 + i * .2), [a, b, c, paikalla] = LENTO[i];
      e.style.opacity = c1(u * 5); e.style.visibility = u < .005 ? 'hidden' : 'visible'; e.style.transform = `translate3d(${(1 - u) * a * Q.w}px,${(1 - u) * b * Q.w - (paikalla ? 0 : Math.sin(Math.PI * u) * Q.w * .05)}px,${paikalla ? 0 : Math.sin(Math.PI * u) * 120}px) rotate(${(1 - u) * c}deg) scale(${paikalla ? 1 : mix(1.3, 1, u)})`;
    });
    alusta.style.setProperty('--pohja', va(p, .1, .5)); const nyt = Math.min(3, Math.max(0, Math.floor((p - .02) / .2)));
    tarpeet.forEach((e, i) => { if (i <= nyt) e.classList.add('tullut'); e.classList.toggle('nyt', i === nyt); e.classList.toggle('muu', i !== nyt && p < .9); }); // kapealla nimet vaihtuvat, leveällä muut himmenevät, kunnes sivu on valmis
  }

  // Pehmeä seuranta molempiin suuntiin: hiiren rullan askeleet eivät näy. Ruudun ulkopuolella kohtaus siirtyy suoraan kohdalleen.
  // ennen: kohtaus alkaa jo, kun osa nousee ruutuun. tulo: koko kohtaus kuuluu nousuun.
  const kohtaukset = [hero && { osa: hero, piirra: piirraHero, mittaa: mittaaHero }, portaat[0] && { osa: portaat[0].parentNode, piirra: piirraPortaat, mittaa: () => { siirtymat = portaat.map(e => e.offsetLeft - portaat[0].offsetLeft); }, tulo: .75 }, sali && { osa: $('.nakyma'), piirra: piirraSali, tulo: .8 }, uusiK && { osa: $('.pari'), piirra: piirraPari, tulo: .85 }, loppu && { osa: loppu, piirra: piirraLoppu, mittaa: mittaaLoppu, ennen: .6 },
    naytos && { osa: naytos.closest('.esittely'), piirra: piirraKortit, mittaa: mittaaKortit }, otos && { osa: otos.closest('.aika'), piirra: piirraOtos, mittaa: mittaaOtos }, kokoa && { osa: kokoa, piirra: piirraKokoa, mittaa: mittaaKokoa }].filter(Boolean);
  let kaynnissa = false, edellinen = 0;
  // Ensin luetaan, sitten kirjoitetaan: selain laskee asettelun kerran ruudussa.
  const lue = s => { const { top, bottom, height } = s.osa.getBoundingClientRect(), e = (s.ennen || 0) * H; s.lahi = bottom > 0 && top < H; s.kohde = s.tulo ? c1((H - top) / (H * s.tulo)) : c1((e - top) / (height - H + e)); };
  const askel = nyt => {
    const vali = nyt - edellinen, osuus = 1 - Math.exp(-Math.min(64, vali) / 85); edellinen = nyt; let kesken = false; kohtaukset.forEach(lue);
    if (kolme) { if (kaynnissa === 2 && paikka(lopussa).lahi) tahti(vali); if (paikka(!lopussa).lahi) siirra(!lopussa); else if (vanha && paikka(lopussa).lahi) piirraTabletti(); }
    for (const s of kohtaukset) { const ero = s.kohde - s.p; if (!ero) continue; s.p = Math.abs(ero) < .0004 || !s.lahi ? s.kohde : s.p + ero * osuus; s.piirra(s.p); if (s.p !== s.kohde) kesken = true; }
    vaihda(); kaynnissa = kesken && 2; juuri.classList.toggle('kulkee', kesken); if (kesken) requestAnimationFrame(askel);
  };
  const lava = $('.lava'), svh = document.body.appendChild(document.createElement('i')); svh.style.cssText = 'position:fixed;top:0;height:100svh;visibility:hidden';
  const mitat = () => [lava.clientWidth, lava.clientHeight, svh.offsetHeight || innerHeight], mittaa = () => { [W, H, S] = mitat(); kapea = W < 768; for (const s of kohtaukset) s.mittaa?.(); kohtaukset.forEach(lue); for (const s of kohtaukset) s.piirra(s.p = s.kohde); };
  // iPhonen osoitepalkki muuttaa ikkunaa kesken vierityksen: mitataan uudelleen vain, jos kohtausten koko muuttui
  mittaa(); addEventListener('resize', () => { if (mitat().join() !== [W, H, S].join()) mittaa(); }); document.fonts.ready.then(mittaa);
  if (hero) { addEventListener('touchstart', () => { viime = performance.now(); }, { passive: true }); const heti = () => setTimeout(lataa3d, 60); if (document.readyState === 'complete') heti(); else addEventListener('load', heti); }
  addEventListener('scroll', () => { viime = performance.now(); if (kaynnissa) return; kaynnissa = true; edellinen = performance.now() - 16; requestAnimationFrame(askel); }, { passive: true });
})();
