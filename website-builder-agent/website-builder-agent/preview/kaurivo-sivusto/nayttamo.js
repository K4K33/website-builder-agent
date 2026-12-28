// Tabletti-näyttämö: oikea 3D-kappale (Three.js r160). Vie yhden asian: luo(canvas) → { piirra(p, kehys), koko(w, h, dpr) }.
// nosta(asento) on etusivun alku: tabletti nousee pöydältä kohti kameraa musta näyttö edellä, kunnes se on täysin suorassa. Näytön sivu on HTML:ää sen päällä.
// syty(p, maali) on etusivun loppu: sama tabletti tyhjänä ja pimeänä, kamera suoristuu ja näyttö syttyy. Näytön kuva annetaan kerran: nayta(canvas).
// piirra(p, kehys) nostaa tabletin pystyyn; sitä käyttää enää tools/tabletit.js. kehys on alue, jonka sisään tabletti mahtuu.
import * as THREE from 'three';
import { Reflector } from './vendor/Reflector.js';

const W = 3, H = 4.18, T = .125, R = .27, BEZEL = .13;      // tabletti: leveys, korkeus, paksuus, kulmasäde, kehys
const SW = W - 2 * BEZEL, SH = H - 2 * BEZEL, SR = .15;      // näyttö
const PAGE = 10240 / 1024 * SW;                              // koko demosivun korkeus samassa mitassa
export const TAUSTA = 0x0b0c0e, KULMA = .88;                // kameran korkeuskulma pöydän yllä

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const vali = (p, a, b) => { const t = clamp((p - a) / (b - a)); return t * t * t * (t * (6 * t - 15) + 10); };
const mix = (a, b, t) => a + (b - a) * t;

// Pyöristetyn suorakaiteen kehäpisteet ja ulkonormaalit (vastapäivään)
function keha(w, h, r, n = 20) {
  const out = [];
  for (const [cx, cy, a0] of [[w / 2 - r, h / 2 - r, 0], [-w / 2 + r, h / 2 - r, 90], [-w / 2 + r, -h / 2 + r, 180], [w / 2 - r, -h / 2 + r, 270]])
    for (let i = 0; i <= n; i++) { const a = (a0 + 90 * i / n) * Math.PI / 180; out.push([cx + r * Math.cos(a), cy + r * Math.sin(a), Math.cos(a), Math.sin(a)]); }
  return out;
}
// Runko: pyöristetty reuna analyyttisin normaalein, jotta valo kulkee reunalla ilman särmiä
function runko(w, h, t, r, b) {
  const k = keha(w, h, r), pos = [], nor = [], idx = [], rows = 12;
  for (let j = 0; j <= rows; j++) {
    const f = (j / rows - .5) * Math.PI, c = Math.cos(f), s = Math.sin(f), z = Math.sign(s) * (t / 2 - b) + b * s;
    for (const [x, y, nx, ny] of k) { pos.push(x + nx * (b * c - b), y + ny * (b * c - b), j === rows / 2 ? 0 : z); nor.push(nx * c, ny * c, s); }
  }
  const m = k.length;
  for (let j = 0; j < rows; j++) for (let i = 0; i < m; i++) { const a = j * m + i, d = j * m + (i + 1) % m; idx.push(a, d, a + m, d, d + m, a + m); }
  for (const [row, s] of [[0, -1], [rows, 1]]) {              // tausta ja etupinta
    const c = pos.length / 3; pos.push(0, 0, s * t / 2); nor.push(0, 0, s);
    for (let i = 0; i < m; i++) { const [x, y, nx, ny] = k[i]; pos.push(x - nx * b, y - ny * b, s * t / 2); nor.push(0, 0, s); }
    for (let i = 0; i < m; i++) s > 0 ? idx.push(c, c + 1 + i, c + 1 + (i + 1) % m) : idx.push(c, c + 1 + (i + 1) % m, c + 1 + i);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx);
  return g;
}
const levy = (w, h, r) => { const s = new THREE.Shape(); keha(w, h, r).forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); return new THREE.ShapeGeometry(s); };

// Valaistus: studion valolaatikot, jotka näkyvät heijastuksina lasissa ja rungon reunassa
async function studio(g, lasille, rako) {
  const s = new THREE.Scene(), box = (x, y, z, w, h, v) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(v, v, v * 1.04), side: 2 })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  s.background = new THREE.Color(.022, .024, .028);
  if (lasille) { box(-6.5, 7.6, -8.5, 6.5, 2.6, 3.2); box(1.5, 10.5, -8, 12, .7, 2.2); box(8, 2, -5, .8, 8, .9); if (lasille > 1) { box(-2, 12, -1.2, 9, 1.8, 1.5); box(-3.4, 8.8, 4.6, 5, 2.2, 2.6); } } // 2: heijastus näkyy myös nousevassa ja suorassa lasissa
  else { box(-3.5, 6.5, -9, 8, 3.4, 3.4); box(9, 3, 1, 1.4, 9, 9); box(-9, 2, 2, 1, 9, 7); box(0, 1.2, 10, 14, 1.1, 7); box(0, 10, 3, 9, 1.6, 3); }
  // Sama kuin g.fromScene(s, sumeus) (three r160), mutta paloina: muuten napautus odottaisi koko kartan ajan
  g._setSize(256); const k = g._allocateTargets(); k.depthBuffer = true; g._renderer.setRenderTarget(k); g._renderer.compile(s, new THREE.Camera()); await rako(); g._sceneToCubeUV(s, .1, 100, k); await rako(); g._blur(k, 0, 0, lasille ? .02 : .015); await rako(); g._applyPMREM(k); g._cleanup(k); await rako(); return k.texture;
}

const NAYTTO = {
  vertexShader: 'varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: `
    uniform sampler2D s0, s1, s2, s3, s4; uniform float vieri, valo; varying vec2 vP;
    void main(){
      vec2 h = vec2(${SW / 2}, ${SH / 2}), q = abs(vP) - h + ${SR}; float d = length(max(q, 0.)) + min(max(q.x, q.y), 0.) - ${SR};
      float a = 1. - smoothstep(-fwidth(d), 0., d); if (a <= 0.) discard;
      float y = (vieri + h.y - vP.y) / ${PAGE.toFixed(5)} * 5., i = clamp(floor(y), 0., 4.);
      vec2 uv = vec2(vP.x / ${SW.toFixed(5)} + .5, y - i), gx = dFdx(vec2(uv.x, y)) * .7, gy = dFdy(vec2(uv.x, y)) * .7; vec3 c;
      if (i < .5) c = textureGrad(s0, uv, gx, gy).rgb; else if (i < 1.5) c = textureGrad(s1, uv, gx, gy).rgb; else if (i < 2.5) c = textureGrad(s2, uv, gx, gy).rgb;
      else if (i < 3.5) c = textureGrad(s3, uv, gx, gy).rgb; else c = textureGrad(s4, uv, gx, gy).rgb;
      gl_FragColor = vec4(c * valo * a * .94, 1.);
      #include <colorspace_fragment>
      gl_FragColor.a = 0.; // valo lisätään lasin päälle
    }`
};
const POYTA = {
  uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, jalki: { value: new THREE.Vector4() }, kulma: { value: 0 }, korkeus: { value: 0 }, hehku: { value: 0 }, heijastus: { value: 0 }, haipyy: { value: 0 }, piiri: { value: 1e4 }, nakyy: { value: 1 }, ruutu: { value: 1 }, keila: { value: new THREE.Vector4(0, 0, 8, 1) }, silma: { value: new THREE.Vector3() } },
  vertexShader: `
    uniform mat4 textureMatrix; uniform sampler2D s0, s1, s2, s3, s4; uniform float vieri; varying vec4 vUv; varying vec3 vW; flat varying vec3 vValo;
    vec3 sivu(float y){ float i = clamp(floor(y), 0., 4.); vec2 u = vec2(.5, y - i);
      return (i < .5 ? textureLod(s0, u, 9.) : i < 1.5 ? textureLod(s1, u, 9.) : i < 2.5 ? textureLod(s2, u, 9.) : i < 3.5 ? textureLod(s3, u, 9.) : textureLod(s4, u, 9.)).rgb; }
    void main(){
      vValo = vec3(0.); for (int i = 0; i < 8; i++) { float f = (float(i) + .5) / 8.; vValo += sivu((vieri + f * ${SH}) / ${PAGE.toFixed(5)} * 5.) * (.5 + f) / 8.; } // näkyvän sivun keskiväri, alaosa painottuu
      vUv = textureMatrix * vec4(position, 1.); vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
  fragmentShader: `
    uniform vec3 color; uniform sampler2D tDiffuse; uniform vec4 jalki; uniform float kulma, korkeus, hehku, heijastus, haipyy, piiri, nakyy, ruutu; uniform vec4 keila; uniform vec3 silma; varying vec4 vUv; varying vec3 vW; flat varying vec3 vValo;
    float n(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }
    float hila(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); vec2 e = vec2(1., 0.); vec4 h = fract(sin(vec4(dot(i, vec2(127.1, 311.7)), dot(i + e.xy, vec2(127.1, 311.7)), dot(i + e.yx, vec2(127.1, 311.7)), dot(i + e.xx, vec2(127.1, 311.7)))) * 43758.5453); return mix(mix(h.x, h.y, f.x), mix(h.z, h.w, f.x), f.y); }
    float pinta(vec2 p){ return hila(p * vec2(.7, 2.6)) * .5 + hila(p * vec2(1.9, 7.) + 7.) * .3 + hila(p * vec2(6., 21.) + 3.) * .2; } // harjattu kivi: kameran liike näkyy pinnassa
    void main(){
      vec2 p = vW.xz - jalki.xy; float c = cos(kulma), s = sin(kulma); p = vec2(c * p.x - s * p.y, s * p.x + c * p.y);
      vec2 q = abs(p) - jalki.zw + .2; float d = length(max(q, 0.)) + min(max(q.x, q.y), 0.) - .2;
      float r2 = dot(vW.xz * vec2(1., .85), vW.xz * vec2(1., .85));
      vec2 kv = vW.xz - keila.xy; vec3 col = color + vec3(.215, .225, .248) * keila.w * exp(-dot(kv, kv) / keila.z) * mix(1., .55 + .9 * pinta(vW.xz), step(1.001, keila.w));                               // valokeila pöydällä
      col += vValo * .42 * hehku * exp(-max(d, 0.) * 1.9) * exp(-r2 / 14.);           // näytön valo pöydällä: sen värinen kuin sivu juuri nyt
      float g = n(gl_FragCoord.xy) * 6.2832, k = .0035 + .012 * clamp(korkeus, 0., 1.); vec3 re = vec3(0.); vec2 u = vUv.xy / vUv.w;
      if (heijastus > 0.) for (int i = 0; i < 10; i++) { float f = (float(i) + .5) / 10., a = g + float(i) * 2.39996; re += texture2D(tDiffuse, u + sqrt(f) * k * vec2(cos(a), sin(a) * 1.8)).rgb; }
      vec3 v = normalize(silma - vW); float fr = .10 + .55 * pow(1. - max(v.y, 0.), 3.);
      col += max(re / 10. - color, 0.) * heijastus * fr * exp(-r2 / 22.);
      float lahi = 1. - smoothstep(-.05, .10 + korkeus * .5, d), laaja = 1. - smoothstep(-.3 - korkeus, .75 + korkeus * 1.3, d);
      col = mix(col, color * .25, clamp(lahi * .85 / (1. + korkeus * 2.2) + laaja * .5 / (1. + korkeus * .5), 0., .95)); // kontaktivarjo
      col = mix(color, col, exp(-pow(r2 / 60., 2.)));
      col = mix(col, color, haipyy * (1. - smoothstep(0., .16, gl_FragCoord.y / ruutu))); // heron lopussa pöytä sulautuu seuraavan osion pohjaan
      float peitto = nakyy * exp(-pow(r2 / piiri, 2.)); // pöytä häipyy sivun seinään
      gl_FragColor = vec4((col + (n(gl_FragCoord.xy + 17.) - .5) / 255.) * peitto, peitto);
    }`
};

// Odottaa grafiikan valmiiksi varaamatta pääsäiettä.
async function grafiikka(gl) {
  if (!gl.fenceSync) return; const a = performance.now(), f = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush();
  do await new Promise(r => setTimeout(r)); while (performance.now() - a < 1500 && gl.getSyncParameter(f, gl.SYNC_STATUS) !== gl.SIGNALED); gl.deleteSync(f);
}
// rako() odotetaan raskaiden vaiheiden välissä, jotta selain ehtii piirtää ja vastata kosketukseen. Seuraava vaihe alkaa vasta, kun edellisen grafiikka on valmis: muuten se odottaisi sitä pääsäikeessä.
export async function luo(canvas, { base = '', pakota = false, osat = 5, rako = () => {} } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: !pakota });
  const odota = rako; rako = async () => { await grafiikka(renderer.getContext()); await odota(); };
  renderer.debug.checkShaderErrors = false; // tarkistus pysäyttäisi pääsäikeen odottamaan grafiikkaa
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1; renderer.setClearColor(TAUSTA, 0); // horisontin yli näkyy sivun seinä
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(26, 1, .1, 60);
  await rako(); const valot = new THREE.PMREMGenerator(renderer); scene.environment = await studio(valot, 0, rako); const lasinValo = await studio(valot, 1, rako), nousunValo = await studio(valot, 2, rako); valot.dispose(); await rako();

  const lataa = async i => {
    const b = await createImageBitmap(await (await fetch(`${base}img/siru-${i}.webp`)).blob());
    const t = new THREE.Texture(b); t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = Math.min(16, renderer.capabilities.getMaxAnisotropy()); t.needsUpdate = true; return t;
  };
  const kuvat = await Promise.all([0, 1, 2, 3, 4].map(i => i < osat ? lataa(i) : null)); // sivustolla näytön sivu on HTML:ää, joten se ei tarvitse yhtään (osat: 0)

  const tab = new THREE.Group(); scene.add(tab);
  const metalli = new THREE.MeshStandardMaterial({ color: 0x9aa0a8, metalness: 1, roughness: .26, envMapIntensity: 1.3 });
  tab.add(new THREE.Mesh(runko(W, H, T, R, .045), metalli));
  const lasi = new THREE.Mesh(levy(W - .055, H - .055, R - .0275), new THREE.MeshPhysicalMaterial({ color: 0x020203, roughness: .07, metalness: 0, envMapIntensity: .14, clearcoat: 1, clearcoatRoughness: .03, envMap: lasinValo }));
  lasi.position.z = T / 2 + .002; tab.add(lasi);
  const kamera = new THREE.Mesh(new THREE.CircleGeometry(.022, 24), new THREE.MeshStandardMaterial({ color: 0x1b2230, roughness: .2, metalness: .6 }));
  kamera.position.set(0, H / 2 - BEZEL / 2, T / 2 + .004); tab.add(kamera);
  for (const [y, l] of [[1.42, .3], [1.06, .3]]) { const n = new THREE.Mesh(runko(l, .05, .03, .024, .01), metalli); n.position.set(W / 2, y, 0); n.rotation.set(0, Math.PI / 2, Math.PI / 2, 'YXZ'); tab.add(n); } // äänenvoimakkuus
  const nm = new THREE.ShaderMaterial({ ...NAYTTO, uniforms: { vieri: { value: 0 }, valo: { value: 1 }, ...Object.fromEntries(kuvat.map((t, i) => ['s' + i, { value: t }])) }, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor, transparent: true, premultipliedAlpha: true, depthWrite: false, toneMapped: false });
  const naytto = new THREE.Mesh(new THREE.PlaneGeometry(SW, SH), nm); naytto.position.z = T / 2 + .006; tab.add(naytto); // valo lisätään lasin heijastuksen päälle

  const poyta = new Reflector(new THREE.PlaneGeometry(60, 60), { textureWidth: 512, textureHeight: 512, shader: POYTA, color: TAUSTA, multisample: 0 });
  poyta.rotation.x = -Math.PI / 2; scene.add(poyta);
  const pu = poyta.material.uniforms, peilaa = poyta.onBeforeRender; poyta.onBeforeRender = (...a) => { if (pu.heijastus.value > 0) peilaa(...a); }; // makaavalla tabletilla ei ole näkyvää heijastusta: peilikuvaa ei piirretä
  kuvat.forEach((t, i) => { pu['s' + i] = { value: t }; }); pu.vieri = nm.uniforms.vieri; pu.color.value.setRGB(...[11, 12, 14].map(v => v / 255), THREE.LinearSRGBColorSpace);

  const v = new THREE.Vector3(), kulmat = []; for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) kulmat.push([x * W / 2, y * H / 2, z * T / 2]);
  let vw = 1, vh = 1;
  function piirra(p, kehys) {
    // Liike: makuulta pystyyn yhtenä kaarena. Kukin suure kulkee omaa pehmeää käyräänsä, osin lomittain, joten liike ei pysähdy vaiheiden rajalla.
    // ajo vastaa ensimmäisestä vierityspikselistä alkaen, kierto kääntää tablettia hitaasti kohti katsojaa sivun vieriessä: missään kohdassa vieritys ei jää ilman liikettä.
    const nousu = vali(p, .20, .50), kaanto = vali(p, .16, .54), loppu = vali(p, .76, .96), ajo = 1 - (1 - clamp(p / .30)) ** 2, kierto = vali(p, .44, .84);
    const asento = mix(mix(-Math.PI / 2, -.08, nousu), -.30, loppu), yaw = mix(mix(.46 - .20 * ajo, -.26 + .16 * kierto, kaanto), .34, loppu);
    const y = mix(T / 2, H / 2 + .42, nousu);
    tab.position.set(0, mix(y, H / 2 * Math.cos(-.30) + .06, loppu), 0);
    tab.rotation.set(asento, yaw, 0, 'YXZ'); tab.updateMatrixWorld();
    const korotus = mix(mix(.88 - .15 * ajo, .10, nousu), .20, loppu), et = mix(mix(13, 8.6, vali(p, .18, .62)), 11, loppu), my = mix(0, tab.position.y, nousu);
    cam.position.set(0, my + Math.sin(korotus) * et, Math.cos(korotus) * et); cam.lookAt(0, my, 0); cam.updateMatrixWorld();
    const r = sovita((bw, bh) => Math.min(kehys.w / bw, kehys.h / bh), kehys.x + kehys.w / 2, kehys.y + kehys.h / 2);
    nm.uniforms.vieri.value = mix(0, PAGE - SH, vieritys(p));
    pu.piiri.value = 1e4; pu.nakyy.value = 1; poydalle(asento, yaw, clamp(nousu / .06), loppu); renderer.render(scene, cam); return r;
  }
  // Sovitus: kuvataso skaalataan ja siirretään niin, että tabletin rajat osuvat haluttuun kohtaan.
  function sovita(skaala, kx, ky) {
    cam.aspect = vw / vh; cam.updateProjectionMatrix();
    let x0 = 9, x1 = -9, y0 = 9, y1 = -9; for (const k of kulmat) { v.set(...k).applyMatrix4(tab.matrixWorld).project(cam); x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); }
    const bw = (x1 - x0) / 2 * vw, bh = (y1 - y0) / 2 * vh, s = skaala(bw, bh);
    const tx = kx / vw * 2 - 1 - s * (x0 + x1) / 2, ty = 1 - ky / vh * 2 - s * (y0 + y1) / 2, e = cam.projectionMatrix.elements;
    for (let i = 0; i < 16; i += 4) { e[i] = e[i] * s + e[i + 3] * tx; e[i + 1] = e[i + 1] * s + e[i + 3] * ty; }
    cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
    return { x: kx - bw * s / 2, y: ky - bh * s / 2, w: bw * s, h: bh * s };
  }
  function poydalle(asento, yaw, heijastus, haipyy) {
    pu.jalki.value.set(0, 0, W / 2, H / 2 * Math.abs(Math.sin(asento)) + T / 2 * Math.cos(asento)); pu.kulma.value = yaw;
    pu.korkeus.value = Math.max(0, tab.position.y - H / 2 * Math.cos(asento) - T / 2 * Math.abs(Math.sin(asento))); pu.hehku.value = 1; pu.heijastus.value = heijastus; pu.haipyy.value = haipyy; pu.ruutu.value = canvas.height; pu.silma.value.copy(cam.position);
  }
  const keskella = m => [m.x + m.w / 2, m.y + m.h / 2], mahdu = m => (bw, bh) => Math.min(m.w / bw, m.h / bh);
  // Nousu pöydältä: kamera katsoo koko ajan tabletin keskipisteeseen samasta kulmasta, tabletti kääntyy sitä kohti ja tulee lähemmäs.
  // Asento tulee kohtaus.js:stä, joka piirtää samoilla luvuilla litteän version: x, y keskipiste ja u pikseliä yksikköä kohden, d etäisyys, kallistus ja kierto kulmina kohtisuorasta, nousu korkeus pöydästä, haive 0…1 pöytä häipyy seinään.
  function nosta({ x, y, u, d, kallistus, kierto, nousu = 0, haive = 0, valo = 0 }) { // valo vain pysäytyskuviin (tools/tabletit.js)
    tab.position.set(0, T / 2 + nousu, 0); tab.rotation.set(-KULMA - kallistus, 0, kierto, 'XYZ'); tab.updateMatrixWorld();
    cam.position.set(0, tab.position.y + Math.sin(KULMA) * d, Math.cos(KULMA) * d); cam.lookAt(tab.position); cam.updateMatrixWorld();
    const f = .1 / (u * d); cam.projectionMatrix.makePerspective(-x * f, (vw - x) * f, y * f, (y - vh) * f, .1, 60); cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
    nm.uniforms.vieri.value = 0; nm.uniforms.valo.value = valo; pu.keila.value.set(mix(-.6, -1.9, valo), mix(.2, 1.1, valo), mix(18, 9, valo), mix(1.82, 1.02, valo)); metalli.envMapIntensity = 1.3; scene.environmentRotation?.set(0, 0, 0); lasi.material.envMap = nousunValo;
    poydalle(-KULMA - kallistus, kierto, 0, 0); pu.hehku.value = valo; pu.piiri.value = 1e3; pu.nakyy.value = 1 - haive; renderer.render(scene, cam);
  }
  // Syttyminen: tyhjä tabletti odottaa pöydällä vinossa. Kamera suoristuu, ja näytön valo leviää pöydälle.
  function syty(p, maali) {
    const kaari = vali(p, .05, .85), valo = vali(p, .34, .62);
    tab.position.set(0, T / 2, 0); tab.rotation.set(-Math.PI / 2, mix(-.62, -.10, kaari), 0, 'YXZ'); tab.updateMatrixWorld();
    const korotus = mix(.72, 1.28, kaari); cam.position.set(0, Math.sin(korotus) * 11, Math.cos(korotus) * 11); cam.lookAt(0, 0, 0); cam.updateMatrixWorld();
    sovita(mahdu(maali), ...keskella(maali)); nm.uniforms.vieri.value = 0; nm.uniforms.valo.value = valo;
    pu.keila.value.set(mix(-2.4, 1.6, kaari), mix(1.6, -1, kaari), 7, 1.02); metalli.envMapIntensity = 1.6; scene.environmentRotation?.set(0, -.7 * kaari, 0); lasi.material.envMap = lasinValo;
    poydalle(-Math.PI / 2, tab.rotation.y, 0, 0); pu.hehku.value = valo * .8; pu.piiri.value = 13; pu.nakyy.value = 1; renderer.render(scene, cam);
  }
  function nayta(kuva) { // lopun näyttökuva
    const t = new THREE.CanvasTexture(kuva); t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = Math.min(16, renderer.capabilities.getMaxAnisotropy()); renderer.initTexture(t); kuvat.forEach((_, i) => { nm.uniforms['s' + i].value = pu['s' + i].value = t; });
  }
  // Hidas näytönohjain: seuraava ruutu piirretään vasta, kun edellinen on valmis, sillä jono viivyttäisi myös kosketusta. false = ruutu jäi väliin. Kohtauksen tai koon vaihto piirretään aina.
  const gl = renderer.getContext(); let aita = null, alkoi, hitaita = 0, viime;
  const vuorollaan = f => (...a) => {
    const nyt = performance.now(); if (aita && (nyt - alkoi > 500 || gl.getSyncParameter(aita, gl.SYNC_STATUS) === gl.SIGNALED)) { gl.deleteSync(aita); aita = null; }
    if (aita && nyt - alkoi > 26) hitaita++; if (aita && hitaita > 3 && viime === f) return false;
    viime = f; f(...a); if (!aita && gl.fenceSync) { aita = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); alkoi = nyt; gl.flush(); } return true;
  };
  return {
    piirra, nosta: vuorollaan(nosta), syty: vuorollaan(syty), nayta, renderer, rako,
    koko(w, h, dpr) { viime = null; if (w === vw && h === vh && dpr === renderer.getPixelRatio()) return false; vw = w; vh = h; renderer.setDrawingBufferSize(w, h, dpr); const k = Math.min(1, 900 / Math.max(w, h)); poyta.getRenderTarget().setSize(Math.round(w * k), Math.round(h * k)); return true; }, // uusi koko tyhjentää piirtoalan
    async valmistele() { await rako(); kuvat.forEach(t => t && renderer.initTexture(t)); await rako(); await renderer.compileAsync(scene, cam); for (const o of renderer.info.programs) { await rako(); o.getUniforms(); } } // ohjelma kerrallaan: ilman rinnakkaista kääntämistä ensimmäinen piirto odottaisi kaikkia
  };
}
// Etusivu (alku.js): valmis näyttämö ja sen tarkkuus. Koeruutu kertoo hitaan laitteen tarkkuuden; liian hidas heittää virheen ja jää kuvaan.
export async function kaynnista(canvas, { pakota, rako, koko, asento }) {
  const n = await luo(canvas, { pakota, osat: 0, rako }), gl = n.renderer.getContext(); rako = n.rako; await n.valmistele(); let t = Math.min(devicePixelRatio || 1, 2);
  const ruutu = async () => { await rako(); const a = performance.now(); n.nosta(asento()); await grafiikka(gl); return performance.now() - a; };
  if (!pakota && gl.fenceSync) { let ms = 1e9; n.koko(...koko(), 1); for (let i = 0; i < 3 && ms > 15; i++) ms = Math.min(ms, await ruutu()); t = Math.min(t, Math.sqrt(60 / ms)); if (t < 1) throw Error('hidas laite'); }
  await rako(); const c = document.createElement('canvas'), x = c.getContext('2d', { alpha: false }), l = Math.min(1024, Math.round(koko()[0] * t)); c.width = l; c.height = l * 2; x.scale(l / 1024, l / 1024); x.fillStyle = '#e9ebed'; x.fillRect(0, 0, 1024, 2048); x.fillStyle = '#0b0c0e'; x.font = '700 372px NewTitle, "Arial Narrow", sans-serif'; x.fillText('Sinun', 72, 620); x.fillText('yrityksesi', 72, 968); await rako(); n.nayta(c); // lopun näyttö, enintään ruudun levyinen
  await rako(); n.koko(...koko(), t); await ruutu(); await rako(); return [n, t]; // ensimmäinen täysitarkka ruutu on valmis ennen kuin se vaihdetaan näkyviin
}
// Sivun vieritys näytöllä: pehmeä alku ja loppu, tasainen keskiosa
export const vieritys = p => { const t = clamp((p - .43) / .43), a = .16; return t < a ? t * t / (2 * a * (1 - a)) : t > 1 - a ? 1 - (1 - t) ** 2 / (2 * a * (1 - a)) : (t - a / 2) / (1 - a); };
