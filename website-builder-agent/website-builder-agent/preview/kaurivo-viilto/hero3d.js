// Viilto-esine: edessä lasilaatta, jonka sisällä uusi sivu; takana viistossa vanha sivu himmeänä teräslevynä.
// Vieritys: viilto halkaisee teräslevyn, puolikkaat liukuvat pois, lasilaatta tulee eteen ja suoristuu.
// Lasi = tumma heijastava pinta lisättynä sivun päälle (ei transmissiota, sivu pysyy terävänä), reunat pyöristettyä lasia.
// Ympäristökartta RoomEnvironmentista + koboltti valolista. Ei tekstiä WebGL:ssä. Renderöi vain pyydettäessä.
import * as THREE from './vendor/three.module.min.js';
import { RoomEnvironment } from './vendor/RoomEnvironment.js';
import { RoundedBoxGeometry } from './vendor/RoundedBoxGeometry.js';

export const ANGLE = 39 * Math.PI / 180; // K-logon haaran kulma vaakatasosta
const W = 1.6, H = 1.0, DEPTH = 0.04, GLASS = 0.05;
const COBALT = 0x2f5bff;
const clamp = v => Math.max(0, Math.min(1, v)), ease = t => 1 - Math.pow(1 - t, 3), inOut = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const mix = (a, b, t) => a + (b - a) * t;

function clipRect(side) {
  // Suorakaide leikattuna keskipisteen kautta kulkevalla viivalla; side = +1 (oikea-ala) tai -1 (vasen-ylä).
  const d = [Math.cos(ANGLE), Math.sin(ANGLE)], n = [d[1], -d[0]];
  const pts = [[-W / 2, -H / 2], [W / 2, -H / 2], [W / 2, H / 2], [-W / 2, H / 2]];
  const f = p => (p[0] * n[0] + p[1] * n[1]) * side;
  const out = [];
  for (let i = 0; i < 4; i++) {
    const a = pts[i], b = pts[(i + 1) % 4], fa = f(a), fb = f(b);
    if (fa >= 0) out.push(a);
    if ((fa >= 0) !== (fb >= 0)) { const t = fa / (fa - fb); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
  }
  return out;
}

function halfGeometry(side) {
  const shape = new THREE.Shape(clipRect(side).map(p => new THREE.Vector2(p[0], p[1])));
  const g = new THREE.ExtrudeGeometry(shape, { depth: DEPTH, bevelEnabled: true, bevelThickness: 0.005, bevelSize: 0.005, bevelSegments: 2, curveSegments: 1 });
  g.translate(0, 0, -DEPTH);
  const pos = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < pos.count; i++) uv.setXY(i, (pos.getX(i) + W / 2) / W, (pos.getY(i) + H / 2) / H);
  return g;
}

function envMap(renderer) {
  // Studiohuone (pehmeät valolaatikot) + kapea koboltti lista: heijastukset lasiin ja teräkseen. Ei näy itse kuvassa.
  const room = new RoomEnvironment(renderer);
  const strip = new THREE.Mesh(new THREE.BoxGeometry(0.25, 6, 0.25), new THREE.MeshBasicMaterial({ color: COBALT }));
  strip.position.set(-4.5, 1, 2); room.add(strip);
  const pm = new THREE.PMREMGenerator(renderer);
  const t = pm.fromScene(room, 0.02).texture; pm.dispose();
  return t;
}

export async function create(canvas, { oldSrc, newSrc, mobile = false, cut = true } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: mobile ? 'low-power' : 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); // 2l: puhelimellakin 2, muuten laatan teksti suttaantuu 3x-näytöllä
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
  const scene = new THREE.Scene();
  scene.environment = envMap(renderer);
  const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 50);

  const loader = new THREE.TextureLoader();
  const load = src => new Promise((ok, no) => loader.load(src, t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = renderer.capabilities.getMaxAnisotropy(); ok(t); }, undefined, no));
  const [oldTex, newTex] = await Promise.all([load(oldSrc), load(newSrc)]);

  // Valot: avainvalo vasemmalta ylhäältä, reunavalo takaa ylhäältä (piirtää lasin ja teräksen reunat).
  scene.add(new THREE.HemisphereLight(0xdfe4ee, 0x0b0c0e, 0.35));
  const key = new THREE.DirectionalLight(0xffffff, 1.4); key.position.set(-2, 3, 4); scene.add(key);
  const rim = new THREE.DirectionalLight(0xe8eeff, 3.2); rim.position.set(1.5, 2.5, -3); scene.add(rim);

  const world = new THREE.Group(); scene.add(world);

  // --- Vanha sivu: himmeä teräslevy, kaksi puolikasta viillon kahta puolta.
  const steelEdge = new THREE.MeshPhysicalMaterial({ color: 0xc6cbd3, metalness: 1, roughness: 0.2, envMapIntensity: 1.3 });
  const oldRig = new THREE.Group(); world.add(oldRig);
  const dir = new THREE.Vector3(Math.cos(ANGLE), Math.sin(ANGLE), 0), nrm = new THREE.Vector3(dir.y, -dir.x, 0);
  const cutLen = Math.min(W / Math.cos(ANGLE), H / Math.sin(ANGLE));
  const cutMat = new THREE.MeshBasicMaterial({ color: COBALT, toneMapped: false, transparent: true, visible: cut }); // juliste ilman viivaa: ilman JS:ää irrallinen viivanpätkä (arvio 2j kohta 15)
  const halves = [-1, 1].map(side => {
    const face = new THREE.MeshPhysicalMaterial({ map: oldTex, color: 0x6c7079, metalness: 0.75, roughness: 0.36, clearcoat: 0.6, clearcoatRoughness: 0.12, envMapIntensity: 0.75, transparent: true });
    const edge = steelEdge.clone(); edge.transparent = true;
    const g = new THREE.Group();
    g.add(new THREE.Mesh(halfGeometry(side), [face, edge]));
    const line = new THREE.Mesh(new THREE.BoxGeometry(cutLen, mobile ? 0.012 : 0.009, 0.004), cutMat);
    line.rotation.z = ANGLE; line.position.z = 0.008; g.add(line);
    oldRig.add(g);
    return { g, side, mats: [face, edge] };
  });

  // --- Uusi sivu lasilaatassa.
  const newRig = new THREE.Group(); world.add(newRig);
  const page = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshBasicMaterial({ map: newTex, toneMapped: false }));
  newRig.add(page);
  // Etupinta: musta, heijastava ja additiivinen → vain heijastus lisätään sivun päälle (Fresnel kasvaa viistossa kulmassa).
  const faceEnv = mobile ? 1.8 : 2.2;
  const glassFace = new THREE.MeshPhysicalMaterial({ color: 0x000000, metalness: 0, roughness: 0.03, clearcoat: 1, clearcoatRoughness: 0.03, specularIntensity: 1, envMapIntensity: faceEnv, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
  // Reunat: vihertävä paksu lasi, voimakas ympäristöheijastus.
  const glassEdge = new THREE.MeshPhysicalMaterial({ color: 0xa9c6c4, metalness: 0.1, roughness: 0.05, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 2.0, transparent: true, opacity: 0.9 });
  // Takapinta: savulasi, jotta sivun ympärille jäävä lasireuna näyttää läpikuultavalta.
  const back = new THREE.MeshPhysicalMaterial({ color: 0x0e1416, metalness: 0, roughness: 0.08, envMapIntensity: 1.2, transparent: true, opacity: 0.3 });
  const slab = new THREE.Mesh(new RoundedBoxGeometry(W + 0.05, H + 0.05, GLASS, 4, 0.018), [glassEdge, glassEdge, glassEdge, glassEdge, glassFace, back]);
  slab.position.z = -GLASS / 2 + 0.006; // sivu jää lasin sisään, etupinnan alle
  slab.renderOrder = 1; newRig.add(slab);

  let p = 0, tx = 0, ty = 0, w = 1, h = 1;
  const pose = () => {
    // Teräslevy: halkeaa ensin, puolikkaat liukuvat viillon suuntaan pois ja himmenevät.
    const k = inOut(clamp((p - 0.04) / 0.62));
    oldRig.position.set(-0.17, 0.14, -0.45); oldRig.rotation.set(0.05, 0.32, 0); oldRig.scale.setScalar(0.92);
    for (const { g, side, mats } of halves) {
      g.position.set((nrm.x * 0.6 - dir.x * 1.3) * side * k, (nrm.y * 0.6 - dir.y * 1.3) * side * k, -0.3 * k);
      g.rotation.set(0, side * k * 0.3, -side * k * 0.05);
      const o = 1 - clamp((k - 0.45) / 0.5); mats.forEach(m => { m.opacity = o; }); g.visible = o > 0.01;
    }
    cutMat.opacity = 1 - clamp((k - 0.45) / 0.5);
    // Lasilaatta: viistosta asennosta eteen ja suoraksi.
    const s = inOut(clamp((p - 0.1) / 0.8));
    newRig.position.set(mix(0.0, 0, s), mix(0.13, 0, s), mix(0.08, 0, s)); // 2o: otsikko viillon vasemmalle puolelle (arvio 2j kohta 9)
    newRig.rotation.set(mix(0.03, 0, s), mix(-0.24, 0, s), 0);
    newRig.scale.setScalar(mix(0.74, 1, s));
    // 2l: additiivinen heijastus pesi suoran sivun harmaaksi; se hiipuu laatan kääntyessä eteen, reunat kantavat lasin.
    glassFace.envMapIntensity = mix(faceEnv, faceEnv * 0.08, s);
    world.rotation.set(0.04 + ty, -0.08 + tx, 0);
  };
  const frame = () => {
    // Kamera rajaa suoristetun laatan niin, että se täyttää kankaan leveyssuunnassa 92 %.
    const aspect = w / h; camera.aspect = aspect;
    const fitW = ((W + 0.05) * 1.06) / aspect, fitH = (H + 0.05) * 1.14;
    camera.position.set(0, 0, Math.max(fitW, fitH) / 2 / Math.tan(camera.fov * Math.PI / 360));
    camera.lookAt(0, 0, 0); camera.updateProjectionMatrix();
  };
  let queued = false;
  const render = () => { queued = false; pose(); renderer.render(scene, camera); };
  const request = () => { if (!queued) { queued = true; requestAnimationFrame(render); } };
  return {
    setSize(nw, nh) { w = nw; h = nh; renderer.setSize(nw, nh, false); frame(); request(); },
    setProgress(v) { if (v !== p) { p = v; request(); } },
    setTilt(x, y) { tx = x; ty = y; request(); },
    renderNow() { render(); },
    dispose() { renderer.dispose(); }
  };
}
