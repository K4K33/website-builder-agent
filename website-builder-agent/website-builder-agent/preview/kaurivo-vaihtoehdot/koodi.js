// Luonnos: kaikki tilat lasketaan suoraan vierityskohdasta (natiivi vieritys, ei kaappausta)
const q = new URLSearchParams(location.search), T = q.get('tausta') || 'a', A = q.get('alku') || 'b', J = q.get('aika') || 'a', $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const K = '../kaurivo-sivusto/img/', c1 = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), va = (p, a, b) => { const t = c1((p - a) / (b - a)); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
const juuri = document.documentElement; juuri.classList.add('t-' + T);
const VAIHEET = [['Kartoitus', 'Luemme nykyisen sivusi ja selvitämme, mitä asiakkaasi etsivät.'], ['Demo', 'Teemme etusivustasi maksuttoman demon omista palveluistasi.'], ['Tarjous', 'Jos demo miellyttää, saat kiinteän kirjallisen tarjouksen.'], ['Julkaisu', 'Sivusto julkaistaan verkkotunnukseen, joka on omissa nimissäsi.']];
const laite = sis => `<div class="laite">${[...Array(7)].map((_, i) => `<b style="transform:translateZ(${-i * 1.7 - .6}px)"></b>`).join('')}<div class="ruutu">${sis}</div></div>`, paperi = '<div class="paperi"><h3>Tarjous</h3><p>Salonki Siru</p><p>Etusivu<br>Palvelut ja hinnat<br>Ajanvaraus<br>Yhteystiedot</p><p>Kiinteä hinta, kirjallisena.</p></div>';
const alku = $('.alku'), aika = $('.aika'), aLava = $('.lava', aika), aLaite = $('.a-laite'), foto = $('.valokuva');
aLaite.insertAdjacentHTML('afterbegin', [...Array(7)].map((_, i) => `<b style="transform:translateZ(${-i * 1.7 - .6}px)"></b>`).join(''));
let W, H, kapea, naytto = null;
const koko = (e, w) => { e.style.setProperty('--w', w + 'px'); e.style.width = w + 'px'; e.style.height = w * 1.393 + 'px'; };

// ---- Alku A: 3D-tabletti läheltä, yksi nouseva kamera-ajo. Alku B: valokuva täyttää ruudun ja on lopulta kuva sivulla.
let L = {};
function mittaaAlku() {
  const w = kapea ? Math.min(W * .74, (H - 330) / 1.393) : Math.min(H * .8 / 1.393, W * .4); koko(aLaite, w);
  const ax = w * (.0433 + .9134 * .040), aw = w * .9134 * .918, ay = w * (.0433 + .9134 * .540), ah = w * .9134 * .528; // kaaren kuva näytöllä
  L = { w, h: w * 1.393, x: kapea ? (W - w) / 2 : W * .69 - w / 2, y: kapea ? H - w * 1.393 - 56 : (H - w * 1.393) / 2 + 14, ax, ay, aw, ah };
}
function alkuun(p) {
  const t1 = $('.t1'), t2 = $('.t2'), pois = va(p, .05, .20), sis = va(p, A === 'a' ? .66 : .70, .88);
  t1.style.opacity = 1 - pois; t1.style.transform = `translateY(${-pois * 9}vh)`; t1.style.visibility = pois === 1 ? 'hidden' : ''; t2.style.opacity = sis; t2.style.marginTop = (1 - sis) * 40 + 'px';
  if (A === 'a') {
    if (!naytto) return; const s = va(p, .1, .9), a = kapea ? { x: -W * .10, y: H * .04, w: W * 1.5, h: H * .62 } : { x: W * .30, y: -H * .02, w: W * .98, h: H * 1.12 }, b = kapea ? { x: 18, y: 250, w: W - 36, h: H - 310 } : { x: W * .46, y: 60, w: W * .47, h: H - 130 }, o = {};
    for (const k of 'xywh') o[k] = mix(a[k], b[k], s); naytto.piirra(mix(0, .60, p ** .9), o); return;
  }
  const W1 = W * 1.02, t = va(p, .15, .82), w = W1 ** (1 - t) * L.aw ** t, s = w / L.aw, th = c1(t * 1.7), hl = (H * 1.02 / W1 * L.aw) ** (1 - th) * L.ah ** th, k = (w - L.aw) / (W - L.aw), cx = L.x + L.ax + L.aw / 2, cy = L.y + L.ay + L.ah / 2, X = mix(cx, W / 2, k), Y = mix(cy, H / 2, k), kulma = va(p, .66, 1);
  aLaite.style.transformOrigin = `${L.ax + L.aw / 2}px ${L.ay + L.ah / 2}px`;
  aLaite.style.transform = `translate(${X - L.ax - L.aw / 2}px,${Y - L.ay - L.ah / 2}px) scale(${s}) perspective(1800px) rotateY(${-17 * kulma}deg) rotateX(${3 * kulma}deg)`;
  const r = va(t, .45, 1); foto.style.cssText = `left:${L.ax}px;width:${L.aw}px;top:${L.ay + L.ah / 2 - hl / 2}px;height:${hl}px;border-radius:${50 * r}% ${50 * r}% ${2 * r}% ${2 * r}%/${58 * r}% ${58 * r}% ${3 * r}% ${3 * r}%`;
  $('i', foto).style.opacity = (1 - va(p, .10, .42)); foto.style.opacity = 1 - va(p, .82, .88);
}

// ---- Aikajana A: kamera kulkee neljän vaiheen läpi valoviivaa pitkin
const VALI = 1700;
function rakennaA() {
  const e = [`<img src="${K}siru-vanha.webp" style="width:min(50vw,820px)">`, laite(`<img src="${K}siru-0.webp">`), paperi, `<img src="siru-levea.webp" style="width:min(43vw,760px);border-radius:10px">`];
  aLava.innerHTML = `<div class="kuilu"><div class="maailma"><div class="viiva"></div>${VAIHEET.map(([n, t], i) => `<div class="asema${i % 2 ? ' toisin' : ''}" style="transform:translateZ(${-i * VALI}px)"><div class="vaihe"><div class="sana">${n}</div><p>${t}</p></div><div class="esine">${e[i]}</div></div>`).join('')}</div></div>`;
}
function aikaA(p) {
  const x = c1((p - .06) / .86) * 3, i = Math.min(2, Math.floor(x)), kohta = i + va(x - i, .22, .78) + (x - i - .5) * .10 * (x > 0 && x < 3 ? 1 : 1), cam = kohta * VALI;
  $('.maailma').style.transform = `translate3d(${kapea ? 0 : Math.sin(kohta * Math.PI) * W * .05}px,0,${cam}px)`;
  $$('.asema').forEach((a, n) => { const d = cam - n * VALI, o = d <= 0 ? c1(1 + d / 1500) ** 1.7 : c1(1 - d / 420); a.style.opacity = o; a.style.visibility = o < .01 ? 'hidden' : ''; });
  const v = $('.viiva'), osa = (cam + 60) / 8200 * 100; v.style.background = `linear-gradient(0deg,#0000 0,var(--ink) 4%,var(--ink) ${osa}%,#0000 ${osa + 7}%)`;
}
// ---- Aikajana B: yksi otos, sama laite; ruutu vaihtuu ja valo kulkee ajan mukana
function rakennaB() {
  aLava.innerHTML = `<div class="otos">${laite(`<img src="${K}siru-vanha.webp" style="width:auto;max-width:none;height:100%"><div class="uusi"><img src="${K}siru-0.webp"></div>`)}${paperi}<div class="laite puhelin"><div class="ruutu"><img src="${K}siru-0.webp"></div></div>${VAIHEET.map(([n, t]) => `<div class="vaihe"><div class="sana">${n}</div><p>${t}</p></div>`).join('')}<div class="rata"><i></i>${VAIHEET.map(([n], i) => `<span style="${i < 3 ? `left:${i * 33.33}%${i ? ';transform:translateX(-50%)' : ''}` : 'right:0'}">${n}</span>`).join('')}</div></div>`;
}
function aikaB(p) {
  const x = c1((p - .06) / .86) * 3, o = $('.otos'), l = $('.laite', o), pa = $('.paperi', o), pu = $('.puhelin', o), w = kapea ? Math.min(W * .66, (H - 380) / 1.393) : Math.min(H * .66 / 1.393, W * .34);
  koko(l, w); const demo = va(x, .3, .8), tar = va(x, 1.3, 1.8), jul = va(x, 2.25, 2.8), X = (kapea ? W / 2 : W * .70) - w / 2, Y = kapea ? H - w * 1.393 - H * .09 - 40 : H * .44 - w * .6965;
  const sivu = tar - jul;
  l.style.transform = `translate3d(${X + sivu * w * (kapea ? .16 : .30) + jul * w * (kapea ? -.10 : -.12)}px,${Y}px,${-160 * sivu}px) rotateY(${mix(-24, -8, x / 3) - 10 * sivu}deg) rotateX(3deg)`;
  $('.uusi', l).style.clipPath = `inset(0 0 ${100 - demo * 100}% 0)`; $('.uusi img', l).style.transform = `translateY(${-jul * 18}%)`; l.style.filter = `brightness(${1 - .5 * sivu})`;
  pa.style.width = w * .74 + 'px'; pa.style.fontSize = w * .044 + 'px'; pa.style.transform = `translate3d(${X - w * (kapea ? .10 : .22)}px,${mix(H * 1.05, Y + w * .2, tar) - jul * H * 1.1}px,60px) rotateZ(${mix(5, -2, tar)}deg)`;
  const pw = w * .40; pu.style.setProperty('--w', pw * 1.2 + 'px'); pu.style.width = pw + 'px'; pu.style.height = pw * 2 + 'px'; pu.style.transform = `translate3d(${X + w * (kapea ? .74 : .82)}px,${mix(H * 1.05, Y + w * .62, jul)}px,80px) rotateY(-10deg)`;
  $$('.vaihe', o).forEach((v, i) => { const a = i ? va(x, i - .42, i - .22) : 1, b = i < 3 ? va(x, i + .30, i + .48) : 0; v.style.opacity = a * (1 - b); v.style.transform = `translateY(${(1 - a) * 5 - b * 5}vh)`; });
  $('.rata i').style.transform = `scaleX(${x / 3})`; $$('.rata span').forEach((s, i) => { s.style.opacity = x >= i - .3 ? 1 : .62; });
}

function piirra() {
  const y = scrollY, D = juuri.scrollHeight - H, pA = c1(y / (alku.offsetHeight - H)), pJ = c1((y - aika.offsetTop) / (aika.offsetHeight - H)), koko = c1(y / D);
  alkuun(pA); J === 'a' ? aikaA(pJ) : aikaB(pJ);
  // Valo: yksi kiinteä pinta koko sivulla, valo kulkee sen yli; vaihtoehdossa B aamu valkenee kerran, kun ruudulla ei ole tekstiä
  const aamu = T === 'b' ? va(y, aika.offsetTop - H * 1.35, aika.offsetTop - H * .85) : 0, siirto = T === 'b' ? va(y, alku.offsetHeight * .3, aika.offsetTop - H) * .7 : J === 'b' ? mix(va(koko, .1, .4) * .3, 1, pJ) : va(koko, .15, .85);
  $$('.y1').forEach(e => { e.style.opacity = 1 - siirto; e.style.transform = `translate(${koko * 6}%,${koko * 4}%)`; }); $$('.y2').forEach(e => { e.style.opacity = siirto; e.style.transform = `translate(${(1 - koko) * 6 - 3}%,${-koko * 5}%)`; });
  const pv = va(y, aika.offsetTop - H, D); $$('.am').forEach(e => { e.style.opacity = aamu; e.style.transform = `translate(${mix(4, -6, pv)}%,${mix(-6, 3, pv)}%)`; });
  $('.lavan').style.transform = `translateY(${-$('.lava', alku).getBoundingClientRect().top}px)`; // lavan oma kopio seinästä pysyy paikallaan ruudulla
  juuri.classList.toggle('on-aamu', aamu > .5);
  const ohi = va(pA, .80, .98); $('.logo').style.opacity = A === 'b' ? Math.max(1 - va(pA, .10, .20), ohi) : 1; $('.peite').style.opacity = $('nav').style.opacity = ohi; juuri.classList.toggle('on-ohi', ohi > .3);
}
function mittaa() { W = juuri.clientWidth; H = innerHeight; kapea = W < 768; mittaaAlku(); if (J === 'a') { const l = $('.kuilu .laite'); koko(l, kapea ? Math.min(W * .56, (H - 380) / 1.393) : Math.min(H * .76 / 1.393, W * .36)); l.style.position = 'relative'; if (kapea) $$('.esine>img').forEach(i => { i.style.width = W * .84 + 'px'; }); } if (naytto) naytto.koko(W, H, Math.min(devicePixelRatio, 2)); piirra(); }
J === 'a' ? rakennaA() : rakennaB();
$$(A === 'a' ? '.a-laite' : '.alku canvas,.lavan').forEach(e => { e.style.display = 'none'; });
if (A === 'a') { const { luo } = await import('../kaurivo-sivusto/nayttamo.js'); const n = await luo($('.alku canvas'), { base: '../kaurivo-sivusto/', pakota: true }); await n.valmistele(); naytto = n; }
await document.fonts.ready; mittaa(); addEventListener('scroll', piirra, { passive: true }); addEventListener('resize', mittaa); window.valmis = true;
