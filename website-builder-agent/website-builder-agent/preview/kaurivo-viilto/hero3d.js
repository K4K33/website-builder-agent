// Viilto-laatta: ohut lasi/teräslaatta, jonka K-haaran kulmassa kulkeva viilto halkaisee.
// Puolikkaat kantavat vanhan sivun, sisältä paljastuu uusi. Ei tekstiä WebGL:ssä, ei valohaloja.
// Renderöi vain pyydettäessä (ei jatkuvaa silmukkaa).
import * as THREE from './vendor/three.module.min.js';

export const ANGLE = 39 * Math.PI / 180; // K-logon haaran kulma vaakatasosta
const W = 1.6, H = 1.0, DEPTH = 0.045;
const COBALT = 0x2f5bff;

function clipRect(side) {
  // Suorakaide leikattuna keskipisteen kautta kulkevalla viivalla; side = +1 (oikea-ala) tai -1 (vasen-ylä).
  const d = [Math.cos(ANGLE), Math.sin(ANGLE)], n = [d[1], -d[0]]; // n osoittaa oikealle alas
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
  const g = new THREE.ExtrudeGeometry(shape, { depth: DEPTH, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: 2, curveSegments: 1 });
  g.translate(0, 0, -DEPTH);
  const pos = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < pos.count; i++) uv.setXY(i, (pos.getX(i) + W / 2) / W, (pos.getY(i) + H / 2) / H);
  return g;
}

function envMap(renderer) {
  // Pieni oma ympäristö heijastuksille: kaksi valopaneelia ja yksi koboltti. Ei näy itse kuvassa.
  const s = new THREE.Scene(); s.background = new THREE.Color(0x07080a);
  const panel = (w, h, c, x, y, z, ry) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide })); m.position.set(x, y, z); m.rotation.y = ry; s.add(m); };
  panel(6, 2.2, 0xffffff, -3, 3, 2, 0.8);
  panel(1.2, 8, 0xcfd6e6, 4, 0, 1, -1.2);
  panel(0.25, 9, COBALT, 0.6, 0, -3, 0);
  const pm = new THREE.PMREMGenerator(renderer);
  const t = pm.fromScene(s, 0.02).texture; pm.dispose();
  return t;
}

export async function create(canvas, { oldSrc, newSrc, concept = 'a', mobile = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: mobile ? 'low-power' : 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.5 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  const scene = new THREE.Scene();
  scene.environment = envMap(renderer);
  const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 50);

  const loader = new THREE.TextureLoader();
  const load = src => new Promise((ok, no) => loader.load(src, t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = renderer.capabilities.getMaxAnisotropy(); ok(t); }, undefined, no));
  const [oldTex, newTex] = await Promise.all([load(oldSrc), load(newSrc)]);

  const steel = new THREE.MeshPhysicalMaterial({ color: 0x1b1d22, metalness: 1, roughness: 0.28, envMapIntensity: 1.2 });
  const glassOld = new THREE.MeshPhysicalMaterial({ map: oldTex, color: 0xc2c2c2, roughness: 0.4, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: mobile ? 0.5 : 0.9 });
  const light = new THREE.MeshBasicMaterial({ color: COBALT, toneMapped: false });

  scene.add(new THREE.HemisphereLight(0xdfe4ee, 0x0b0c0e, 0.5));
  const key = new THREE.DirectionalLight(0xffffff, 1.6); key.position.set(-2, 3, 4); scene.add(key);

  const rig = new THREE.Group(); scene.add(rig);
  // Uusi sivu laatan sisällä: valaisematon, jotta tekstuuri pysyy terävänä ja oikean värisenä.
  const inner = new THREE.Mesh(new THREE.PlaneGeometry(W * 0.985, H * 0.985), new THREE.MeshBasicMaterial({ map: newTex, toneMapped: false }));
  inner.position.z = -DEPTH * 0.6; rig.add(inner);

  const dir = new THREE.Vector3(Math.cos(ANGLE), Math.sin(ANGLE), 0), nrm = new THREE.Vector3(dir.y, -dir.x, 0);
  const cutLen = Math.min(W / Math.cos(ANGLE), H / Math.sin(ANGLE));
  const layers = concept === 'c' ? 3 : 1;
  const halves = [];
  for (let L = 0; L < layers; L++) for (const side of [-1, 1]) {
    const g = new THREE.Group();
    const mesh = new THREE.Mesh(halfGeometry(side), [L === 0 ? glassOld : steel, steel]);
    g.add(mesh);
    const edge = new THREE.Mesh(new THREE.BoxGeometry(cutLen, mobile ? 0.012 : 0.009, 0.004), light);
    edge.rotation.z = ANGLE; edge.position.z = 0.009; g.add(edge);
    g.position.z = -L * 0.09;
    rig.add(g); halves.push({ g, side, L });
  }
  if (concept === 'c') inner.position.z = -0.3;

  let p = 0, tx = 0, ty = 0, w = 1, h = 1;
  const pose = () => {
    const e = 1 - Math.pow(1 - p, 3);
    for (const { g, side, L } of halves) {
      const k = concept === 'c' ? Math.max(0, Math.min(1, e * 1.4 - L * 0.2)) : e;
      g.position.x = (nrm.x * 0.75 - dir.x * 1.25) * side * k; // sama liike kuin näytön puolikkailla
      g.position.y = (nrm.y * 0.75 - dir.y * 1.25) * side * k;
      g.rotation.set(0, side * k * 0.35, -side * k * 0.05);
      g.position.z = -L * 0.09 + k * 0.25;
    }
    if (concept === 'b') rig.rotation.set(-0.95, 0, 0.62); else rig.rotation.set(0.04 + ty, -0.1 + tx, 0);
  };
  const frame = () => {
    // Kamera rajaa laatan niin, että se täyttää kankaan leveyssuunnassa 92 %.
    const aspect = w / h; camera.aspect = aspect;
    const fitW = (W * 1.087) / aspect, fitH = H * 1.18;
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
