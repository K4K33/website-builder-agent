// Työprosessin kohtaukset. kohtaus.js kutsuu tätä ja ajaa kohtaukset vierityksestä.
window.prosessi = ({ $, $$, c1, va, mix, koko, YLA, vuoro }) => {
  let W, H, S, kapea;

  // Aikajana: esineet ovat peräkkäin syvyydessä. Seuraava näkyy jo ohitetun takana: ruutu ei ole koskaan tyhjä.
  const otos = $('.otos'), o = { esineet: $$('.vaihe figure', otos).map(f => f.firstElementChild), vaiheet: $$('.vaihe', otos), rata: $('.rata i', otos), nimet: $$('.rata span', otos) }, seinat = $$('.seina'); let E;
  $('.esineet', otos).append(...o.esineet);
  // Tasanteet vierityksessä: [alku, loppu, pyyhkäisyn kohta]. Tarjous kootaan pyyhkäisyn kohdassa ajalla
  const TASOT = [[0, .10, .05], [.20, .36, .21], [.45, .75, .5], [.84, 1, .85]], kohta = p => { for (let i = 0; i < 3; i++) if (p < TASOT[i + 1][0]) return i + va(p, TASOT[i][1], TASOT[i + 1][0]); return 3; }, sisalla = (p, i) => c1((p - TASOT[i][0]) / (TASOT[i][1] - TASOT[i][0]));
  function mittaaOtos(...m) {
    [W, H, S, kapea] = m;
    const [vanha, demo, tarjous, ryhma] = o.esineet, tila = kapea ? H - 400 : Math.min(H * .66, H * .89 - YLA - 20), w = kapea ? W * .84 : Math.min(W * .46, tila * .94 / .62), tw = Math.min(kapea ? W * .7 : W * .34, tila / 1.393), ala = o.rata.parentNode.offsetTop - Math.min(44, S / 15), th = kapea ? ala - o.vaiheet[2].offsetTop - o.vaiheet[2].offsetHeight - Math.min(40, S / 16) : Math.min(tila * 1.03, ala - YLA), tb = kapea ? W - 48 : Math.min(W * .4, th * .95), Y = kapea ? H - 110 - tila / 2 : Math.max(H * .47, YLA + tila / 2); // paperi mahtuu vaihetekstin ja janan väliin
    const kokoR = kapea ? tila : Math.min(tila * .94, w * .86), lw = kokoR / 2.05, rw = kapea ? W * .9 : w * 1.06;
    E = { w, X: W * (kapea ? .5 : .7), Y, koot: [[w, w * .62], [tw, tw * 1.393], [tb, th, kapea ? ala - th / 2 : Math.min(Y, ala - th / 2)], [rw, kokoR]], demo: $('.sivu', demo), puh: $('.puhelin .sivu', ryhma), osat: $$('li', tarjous), hinta: $('strong', tarjous) };
    koko(vanha, w, .62); koko(demo, tw); ryhma.style.width = rw + 'px'; ryhma.style.height = kokoR + 'px';
    const lev = $('.levea-l', ryhma), puh = $('.puhelin', ryhma), llw = kapea ? rw : rw * .92; koko(lev, llw, .62); lev.style.transform = `translate3d(0,${kapea ? 0 : (kokoR - llw * .62) / 2}px,0)`;
    koko(puh, lw * (kapea ? .8 : 1), 2.05); puh.style.setProperty('--w', lw * 1.1 + 'px'); puh.style.transform = `translate3d(${rw - lw * (kapea ? .8 : 1) - (kapea ? rw * .03 : 0)}px,${kapea ? kokoR * .2 : 0}px,60px)`;
    // Tarjous: yksi asiakirja, jossa on otsake, rivi jokaiselle demon osalle ja hinta.
    const reuna = kapea ? 20 : Math.min(30, tb * .08), otsake = Math.min(kapea ? 52 : 72, th * .2), lev2 = tb - 2 * reuna, lista = th - otsake - reuna * .7, rivi = Math.min(lista * .76 / 3, tb * .42), iso = Math.min(lista / 1.42, lev2); tarjous.style.width = tb + 'px'; tarjous.style.height = th + 'px'; tarjous.style.setProperty('--r', reuna + 'px'); tarjous.style.fontSize = Math.min(20, tb / 16, otsake / 2) + 'px'; tarjous.firstElementChild.style.height = otsake + 'px'; E.t = { rivi, lista, lev2, iso, otsake, reuna };
    const leveys = (e, t = e) => { e.style.fontSize = '100px'; return t.offsetWidth / 100; }, nimi = Math.max(7.4, ...E.osat.map(li => leveys(li, li.lastElementChild))); // tekstin leveys kirjainkoosta mitattuna: leveämpikin varafontti mahtuu paperille
    E.hinta.style.fontSize = Math.min(lev2 / Math.max(6.8, leveys(E.hinta)), 64, (th - otsake - rivi * 3) * .72) + 'px'; E.hinta.style.top = (otsake + rivi * 3 + th) / 2 + 'px';
    E.matka = [E.demo, E.puh].map(s => s.offsetHeight - s.parentNode.clientHeight);
    E.osat.forEach(li => { li.firstElementChild.style.width = iso + 'px'; li.style.fontSize = Math.min(kapea ? 20 : 25, rivi * .55, (lev2 - rivi * .62 - 20) / nimi) + 'px'; /* pisin nimi mahtuu kuvan viereen */ });
  }
  // Tarjous kootaan rivi kerrallaan: kuva asettuu paikalleen, teksti nousee sen viereen, ja vasta sitten seuraava kuva tulee rivin alle. Hinta on viimeinen.
  // Kun paperi on paikallaan, aika vie kokoamista eteenpäin ja vieritys jouduttaa sitä: myös ohi vierittävä ehtii nähdä hinnan ennen kuin paperi lähtee. Koottu ei purkaudu.
  let koottu = 0;
  function piirraTarjous(t, vali) {
    if (t) koottu = Math.min(3.6, Math.max(koottu + vali / (kapea ? 750 : 900), t * 4.8));
    const { rivi, lista, lev2, iso, otsake, reuna } = E.t, pieni = rivi * .62, nouse = (e, k, x, y) => { k = (1 - c1(k)) ** 4 * 100; e.style.visibility = k < 100 ? 'inherit' : 'hidden'; e.style.clipPath = k ? `inset(-9% -9% ${k}%)` : ''; e.style.transform = `translate(${x}px,${y}px) translateY(${k - 50}%)`; };
    E.osat.forEach((li, i) => {
      const a = koottu - i, tuli = i ? va(a, -.3, 0) : 1, u = va(a, 0, .5), w = mix(Math.min((lista - i * rivi - rivi * .12) / 1.42, iso), pieni, u), k = mix(.88, 1, tuli);
      li.style.visibility = tuli ? 'inherit' : 'hidden'; li.style.opacity = tuli; li.style.transform = `translate(${reuna + mix((lev2 - w) / 2, 0, u)}px,${otsake + i * rivi}px)`;
      li.firstElementChild.style.transform = `translate(${w * (1 - k) / 2}px,${w * .71 * (1 - k)}px) scale(${w * k / iso})`; nouse(li.lastElementChild, a * 2 - 1, pieni + 20, rivi * .44);
    });
    nouse(E.hinta, (koottu - 3) / .6, 0, 0); return t > 0 && koottu < 3.6;
  }
  function piirraOtos(p, vali = Infinity) {
    const x = kohta(p), nyt = Math.min(3, Math.round(x));
    o.esineet.forEach((e, i) => {
      const r = i - x, [w, h, Y = E.Y] = E.koot[i], ohi = Math.max(0, -r), s = 1 / (1 + 1.25 * Math.max(r, -.62)), dx = r > 0 ? (1 - s) * E.w * (kapea ? .3 : .84) : (s - 1) * w * 1.5, dy = r > 0 ? -(1 - s) * h * (kapea ? .3 : .5) : (s - 1) * h * .56;
      if (r > .8 || E.X + dx - s * w / 2 > W * 1.1) { e.style.visibility = 'hidden'; return; } e.style.visibility = 'visible';
      e.style.transform = `translate3d(${E.X - w / 2 + dx}px,${Y - h / 2 + dy}px,0) scale(${s}) rotateY(${(i === 2 ? -5 : -13) - 10 * Math.max(r, 0) - 20 * ohi}deg) rotateX(${i === 2 ? 0 : 3}deg)`;
      e.style.opacity = 1 - va(r, .6, .8); e.style.zIndex = 9 - i; e.style.filter = r > .01 ? `brightness(${mix(1, .16, va(r, .3, 1))})` : 'none';
    });
    const vieri = (sivu, matka, t) => { sivu.style.transform = `translateY(${-t * matka}px)`; }, tasa = t => mix(t, va(t, 0, 1), .5);
    vieri(E.demo, E.matka[0], tasa(sisalla(p, 1)) * .5); vieri(E.puh, E.matka[1], tasa(c1(sisalla(p, 3) * 1.12 - .06)));
    seinat.forEach(e => { e.style.scale = 1 + .06 * x; }); // seinä lähenee samalla liikkeellä
    vuoro(o.vaiheet, nyt); // yksi vaihe on aina luettavissa
    o.rata.style.transform = `scaleX(${x / 3})`; o.nimet.forEach((n, i) => n.classList.toggle('jo', i <= nyt)); return piirraTarjous(sisalla(p, 2), x > 2.5 ? Infinity : vali); // ohitettu on valmis, kun siihen palataan
  }

  addEventListener('load', () => setTimeout(() => import('./pyyhkaisy.js').then(m => m.default(otos, TASOT, kohta)))); // sivupyyhkäisy: ei ensilataukseen

  // Mitä tarvitsemme: kuva, tekstit, yhteystiedot ja verkkotunnus lentävät yksitellen tyhjään tablettiin
  const kokoa = $('.kokoa'), palat = $$('.pala', kokoa), tarpeet = $$('.need-l>div', kokoa), alusta = $('.av-koo', kokoa), tabu = $('.laite', kokoa); let Q;
  function mittaaKokoa() {
    const yla = $('.need-l', kokoa), ylh = kapea ? yla.offsetTop + Math.max(...tarpeet.map(e => e.offsetHeight)) + 24 : 0, tila = kapea ? S - ylh - 60 : Math.min(H * .74, H - YLA - 50), w = Math.min(tila / 1.393, W * (kapea ? .74 : .36)); koko(tabu, w);
    Q = { w, x: kapea ? (W - w) / 2 : W * .73 - w / 2, y: kapea ? ylh + (tila - w * 1.393) / 2 : Math.max(YLA, H * .49 - w * .6965) };
  }
  // Lähtöpaikat oikealta (tabletin leveyksinä): lento ei kulje tekstien yli
  const LENTO = [[1.3, .12, 22], [0, .14, 0, 1], [0, .03, 0, 1], [1.25, 0, 0]]; // tekstit eivät tule vinossa
  // [tekstin alku, osan lento alkaa, osa perillä] vierityksessä. Kapealla yksi teksti kerrallaan: ensimmäinen ja viimeinen näkyvät jo kohtauksen tullessa ja lähtiessä, joten keskimmäiset saavat enemmän tilaa
  const JARJESTYS = [[0, .05, .22], [.22, .25, .42], [.42, .45, .62], [.62, .65, .82]], KAPEA = [[0, 0, .13], [.12, .15, .35], [.42, .45, .64], [.72, .74, .88]];
  let pisin = 0; // paikalleen lentänyt pysyy paikallaan myös ylös vieritettäessä
  function piirraKokoa(p) {
    pisin = Math.max(pisin, p); const vaiheet = kapea ? KAPEA : JARJESTYS;
    const suora = va(p, .02, .82); tabu.style.transform = `translate3d(${Q.x}px,${Q.y}px,0) rotateX(${mix(16, 2, suora)}deg) rotateY(${mix(-24, -7, suora)}deg)`;
    palat.forEach((e, i) => {
      const u = va(pisin, vaiheet[i][1], vaiheet[i][2]), [a, b, c, paikalla] = LENTO[i];
      e.style.opacity = c1(u * 5); e.style.visibility = u < .005 ? 'hidden' : 'visible'; e.style.transform = `translate3d(${(1 - u) * a * Q.w}px,${(1 - u) * b * Q.w - (paikalla ? 0 : Math.sin(Math.PI * u) * Q.w * .05)}px,${paikalla ? 0 : Math.sin(Math.PI * u) * 120}px) rotate(${(1 - u) * c}deg) scale(${paikalla ? 1 : mix(1.3, 1, u)})`;
    });
    alusta.style.setProperty('--pohja', va(pisin, .1, .5)); const nyt = vaiheet.filter(v => p >= v[0]).length - 1;
    vuoro(tarpeet, nyt); tarpeet.forEach((e, i) => e.classList.toggle('muu', i !== nyt && pisin < .9)); // kapealla nimet vaihtuvat, leveällä muut himmenevät, kunnes sivu on valmis
  }

  return { kohtaukset: [{ osa: otos.closest('.aika'), piirra: piirraOtos, mittaa: mittaaOtos }, { osa: kokoa, piirra: piirraKokoa, mittaa: mittaaKokoa }] };
};
