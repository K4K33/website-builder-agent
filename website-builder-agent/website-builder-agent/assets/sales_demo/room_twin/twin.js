// Digital twin of the customer's bathroom, seen from the photo's own viewpoint (inside the room).
// One continuous scroll timeline T 0..1: old room -> fixtures out -> tiles off -> bare shell -> tiles laid -> new fixtures in.
import * as THREE from './three/three.module.js';
import { RoomEnvironment } from './three/RoomEnvironment.js';

export const STAGES = [
  { at: 0, key: 'vanha' }, { at: .06, key: 'purku' }, { at: .44, key: 'runko' },
  { at: .5, key: 'laatoitus' }, { at: .76, key: 'kalusteet' }, { at: .95, key: 'valmis' },
];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const span = (t, a, b) => clamp((t - a) / (b - a));
const eIn = x => x * x, eOut = x => 1 - (1 - x) * (1 - x), eIO = x => x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
const mix = (a, b, t) => a + (b - a) * t;
const R = (s => () => (s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296)(5);

// Room (metres). Camera stands in the doorway, back wall = tub wall, left = window wall, right = vanity wall.
const X0 = -.85, X1 = .85, ZB = -1.15, ZF = .7, H = 2.1, TILE_TOP = 1.95;
const WIN = { z0: -.82, z1: -.33, y0: 1.1, y1: 1.92 };

export function mountTwin(canvas, { reduce = false, params = {} } = {}) {
  const P = { camY: .9, camZ: 1.65, camX: -.05, fov: 58.6, tgtY: .9, ...params };
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0xd9d6cf);
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .55;
  const camera = new THREE.PerspectiveCamera(P.fov, 1.5, .05, 20);

  const noiseTex = (base, amp, rep) => { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.fillStyle = base; x.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 5200; i++) { const v = Math.floor(R() * 255); x.fillStyle = `rgba(${v},${v},${v},${amp * R()})`; x.fillRect(R() * 256, R() * 256, 1 + R() * 3, 1 + R() * 3); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); t.colorSpace = THREE.SRGBColorSpace; return t; };
  const std = (c, r = .6, m = 0, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m, ...o });
  const M = {
    conc: std(0xffffff, .95, 0, { map: noiseTex('#8e8f8d', .35, 3) }), plaster: std(0xe6e3dc, .9), ceil: std(0xf1efe9, .95), floorConc: std(0xffffff, .95, 0, { map: noiseTex('#7a7b7d', .4, 4) }),
    white: std(0xf4f3ef, .22), cream: std(0xe7e2d4, .3), oak: std(0xc0935a, .55), oakDark: std(0x7d5026, .65),
    chrome: std(0xc3c8cc, .18, 1), black: std(0x15161a, .35, .6), brass: std(0xb8924a, .3, 1), copper: std(0xb4693f, .35, 1),
    linen: std(0xf1eee6, .95, 0, { side: THREE.DoubleSide }), oldCurtain: std(0xf6f6f3, .9, 0, { side: THREE.DoubleSide }),
    glass: new THREE.MeshBasicMaterial({ color: 0xffffff }), mirror: std(0xb9c2c8, .05, 1), plant: std(0x5d7a4a, .8),
    pot: std(0xcdbfae, .9), sink: std(0xf6f5f1, .15),
  };
  const curtainGeo = (w, h) => { const g = new THREE.PlaneGeometry(w, h, 24, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) / w * Math.PI * 7) * .022); g.computeVertexNormals(); return g; };
  const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };
  const box = (w, h, d, m, x, y, z) => mesh(new THREE.BoxGeometry(w, h, d), m, x, y, z);
  const cyl = (r1, r2, h, m, x, y, z, s = 28) => mesh(new THREE.CylinderGeometry(r1, r2, h, s), m, x, y, z);

  // ---- permanent shell
  const shell = new THREE.Group(); scene.add(shell);
  shell.add(box(W(), .1, D(), M.floorConc, 0, -.05, 0));
  shell.add(box(W(), .02, D(), M.ceil, 0, H + .01, 0));
  // walls: concrete up to TILE_TOP, plaster above
  const wallBand = (x, z, w, d) => { shell.add(box(w, TILE_TOP, d, M.conc, x, TILE_TOP / 2, z)); shell.add(box(w, H - TILE_TOP, d, M.plaster, x, TILE_TOP + (H - TILE_TOP) / 2, z)); };
  wallBand(0, ZB - .06, W() + .24, .12); wallBand(X0 - .06, 0, .12, D()); wallBand(X1 + .06, 0, .12, D());
  function W() { return X1 - X0; } function D() { return ZF - ZB; }
  // window (left wall) + door frame
  const win = new THREE.Group(); scene.add(win);
  const wz = (WIN.z0 + WIN.z1) / 2, wh = WIN.y1 - WIN.y0, ww = WIN.z1 - WIN.z0;
  win.add(box(.02, wh, ww, M.glass, X0 + .012, (WIN.y0 + WIN.y1) / 2, wz));
  const fr = .05;
  win.add(box(.05, fr, ww + .1, M.white, X0 + .03, WIN.y0 - fr / 2, wz), box(.05, fr, ww + .1, M.white, X0 + .03, WIN.y1 + fr / 2, wz),
    box(.05, wh, fr, M.white, X0 + .03, (WIN.y0 + WIN.y1) / 2, WIN.z0 - fr / 2), box(.05, wh, fr, M.white, X0 + .03, (WIN.y0 + WIN.y1) / 2, WIN.z1 + fr / 2),
    box(.04, wh, .03, M.white, X0 + .03, (WIN.y0 + WIN.y1) / 2, wz));
  const sheer = box(.02, 1.5, .3, std(0xfaf9f6, .95, 0, { transparent: true, opacity: .85, side: THREE.DoubleSide }), X0 + .09, 1.5, WIN.z1 + .2); sheer.castShadow = false; scene.add(sheer);
  shell.add(box(.3, H, .12, M.plaster, X0 - .02, H / 2, ZF + .02), box(.1, H, .16, std(0xd9cfb8, .7), X0 + .17, H / 2, ZF + .03));
  // ceiling lamp (old only)
  const lamp = cyl(.11, .11, .04, std(0xfff7e6, .3, 0, { emissive: 0xfff2d0, emissiveIntensity: .5 }), 0, H - .02, -.2); scene.add(lamp);

  // ---- lights
  const hemi = new THREE.HemisphereLight(0xe8ecf0, 0x8a8478, .45); scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xdfe6ee, 1.1); sun.position.set(-2.2, 1.9, -.6); sun.target.position.set(.3, .6, .2);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); const sc = sun.shadow.camera; sc.left = -2; sc.right = 2; sc.top = 2; sc.bottom = -2; sc.near = .5; sc.far = 7; sun.shadow.bias = -.0004; sun.shadow.normalBias = .02;
  scene.add(sun, sun.target);
  const warm = new THREE.PointLight(0xffd9a8, 0, 3.2, 2); warm.position.set(.45, 1.45, -.2); scene.add(warm);
  const niche = new THREE.PointLight(0xffcb8a, 0, 1.4, 2); niche.position.set(.05, 1.2, ZB + .15); scene.add(niche);

  // ---- old tiles (instanced)
  const tilesOld = [];
  const addWallTiles = (list, face, cols, rows, pitchU, pitchV, u0, v0, isWin) => {
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const u = u0 + (c + .5) * pitchU, v = v0 + (r + .5) * pitchV;
      let pos, n, rot = new THREE.Euler();
      if (face === 'back') { pos = new THREE.Vector3(u, v, ZB + .008); n = new THREE.Vector3(0, 0, 1); }
      else if (face === 'left') { pos = new THREE.Vector3(X0 + .008, v, u); n = new THREE.Vector3(1, 0, 0); rot.set(0, Math.PI / 2, 0); }
      else { pos = new THREE.Vector3(X1 - .008, v, u); n = new THREE.Vector3(-1, 0, 0); rot.set(0, -Math.PI / 2, 0); }
      if (isWin && face === 'left' && pos.z > WIN.z0 - .1 && pos.z < WIN.z1 + .1 && pos.y > WIN.y0 - .1 && pos.y < WIN.y1 + .1) continue;
      list.push({ pos, n, rot, w: pitchU, h: pitchV, r, c, face, jit: R(), spin: [R() - .5, R() - .5, R() - .5] });
    }
  };
  const oldList = [];
  addWallTiles(oldList, 'back', 11, 14, W() / 11, TILE_TOP / 14, X0, 0, false);
  addWallTiles(oldList, 'left', 16, 14, D() / 16, TILE_TOP / 14, ZB, 0, true);
  addWallTiles(oldList, 'right', 16, 14, D() / 16, TILE_TOP / 14, ZB, 0, false);
  const oldGeo = new THREE.BoxGeometry(1, 1, 1);
  const oldMat = new THREE.MeshStandardMaterial({ roughness: .3, metalness: 0 });
  const oldIM = new THREE.InstancedMesh(oldGeo, oldMat, oldList.length); oldIM.castShadow = oldIM.receiveShadow = true; oldIM.frustumCulled = false; scene.add(oldIM);
  const col = new THREE.Color();
  oldList.forEach((t, i) => {
    const band = t.r === 8 || t.r === 9;
    col.setHex(band ? 0xa9bfcf : 0xeeeae0).offsetHSL(0, 0, (R() - .5) * .025); oldIM.setColorAt(i, col);
    t.delayWall = (13 - t.r) * .028 + t.jit * .16;
  });
  // old floor tiles
  const floorOld = [];
  const fc = 14, fr2 = 20;
  for (let r = 0; r < fr2; r++) for (let c = 0; c < fc; c++) floorOld.push({ pos: new THREE.Vector3(X0 + (c + .5) * W() / fc, .006, ZB + (r + .5) * D() / fr2), w: W() / fc, h: D() / fr2, jit: R(), spin: [R() - .5, R() - .5, R() - .5], c, r });
  const floorOldIM = new THREE.InstancedMesh(oldGeo, new THREE.MeshStandardMaterial({ roughness: .55 }), floorOld.length); floorOldIM.receiveShadow = true; floorOldIM.frustumCulled = false; scene.add(floorOldIM);
  floorOld.forEach((t, i) => { col.setHex(0xb59f84).offsetHSL((R() - .5) * .02, 0, (R() - .5) * .08); floorOldIM.setColorAt(i, col); });

  // ---- new tiles
  const newW = [], newF = [];
  const addNew = (face, cols, rows, pu, pv, u0) => {
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const u = u0 + (c + .5) * pu, v = (r + .5) * pv;
      let pos, n, rot = new THREE.Euler();
      if (face === 'back') { pos = new THREE.Vector3(u, v, ZB + .012); n = new THREE.Vector3(0, 0, 1); }
      else if (face === 'left') { pos = new THREE.Vector3(X0 + .012, v, u); n = new THREE.Vector3(1, 0, 0); rot.set(0, Math.PI / 2, 0); if (pos.z + pu / 2 > WIN.z0 && pos.z - pu / 2 < WIN.z1 && pos.y + pv / 2 > WIN.y0 && pos.y - pv / 2 < WIN.y1) continue; }
      else { pos = new THREE.Vector3(X1 - .012, v, u); n = new THREE.Vector3(-1, 0, 0); rot.set(0, -Math.PI / 2, 0); }
      newW.push({ pos, n, rot, w: pu, h: pv, r, c, face, jit: R(), spin: [R() - .5, R() - .5, R() - .5] });
    }
  };
  addNew('back', 4, 6, W() / 4, H / 6, X0); addNew('left', 6, 6, D() / 6, H / 6, ZB); addNew('right', 6, 6, D() / 6, H / 6, ZB);
  for (let r = 0; r < 6; r++) for (let c = 0; c < 4; c++) newF.push({ pos: new THREE.Vector3(X0 + (c + .5) * W() / 4, .008, ZB + (r + .5) * D() / 6), w: W() / 4, h: D() / 6, r, c, jit: R(), spin: [R() - .5, R() - .5, R() - .5] });
  const newMat = new THREE.MeshStandardMaterial({ roughness: .45, metalness: 0 });
  const newWIM = new THREE.InstancedMesh(oldGeo, newMat, newW.length), newFIM = new THREE.InstancedMesh(oldGeo, newMat.clone(), newF.length);
  for (const im of [newWIM, newFIM]) { im.castShadow = im.receiveShadow = true; im.frustumCulled = false; scene.add(im); }
  newW.forEach((t, i) => { col.setHex(0xb9b2a5).offsetHSL(0, 0, (R() - .5) * .05); newWIM.setColorAt(i, col); });
  newF.forEach((t, i) => { col.setHex(0xa9a69f).offsetHSL(0, 0, (R() - .5) * .05); newFIM.setColorAt(i, col); });

  // ---- fixtures. Each: group, home, exit (old) / entry (new) offsets, timing
  const fixt = [];
  const reg = (g, o) => { scene.add(g); fixt.push({ g, home: g.position.clone(), rot0: g.rotation.clone(), ...o }); return g; };
  // OLD
  { const g = new THREE.Group(); g.add(box(1.7, .56, .72, M.white, 0, .28, 0), box(1.5, .02, .56, std(0xd7dad6, .2), 0, .565, 0), box(1.7, .1, .06, M.white, 0, .6, .33));
    g.add(box(.2, .05, .02, M.chrome, .0, .85, -.34), cyl(.012, .012, .5, M.chrome, -.2, 1.05, -.35, 10));
    g.position.set(0, 0, ZB + .4); reg(g, { exit: new THREE.Vector3(0, .15, 2.6), a: .04, b: .22, old: true }); }
  { const g = new THREE.Group(); g.add(mesh(curtainGeo(.46, 1.55), M.oldCurtain, .6, 1.18, 0)); const rod = cyl(.012, .012, 1.7, M.chrome, 0, 1.95, 0, 8); rod.rotation.z = Math.PI / 2; g.add(rod);
    g.position.set(0, 0, ZB + .75); reg(g, { exit: new THREE.Vector3(-.9, .6, 1.2), a: 0, b: .12, old: true }); }
  { const g = new THREE.Group(); // old toilet
    g.add(box(.4, .38, .17, M.white, 0, .67, -.2), box(.38, .06, .24, M.white, 0, .5, .0), cyl(.17, .17, .05, M.white, 0, .48, .16, 32), cyl(.13, .17, .3, M.white, 0, .22, .14, 24), cyl(.19, .19, .03, M.white, 0, .53, .17, 32));
    g.children[4].scale.set(1, 1, 1.25); g.children[3].scale.set(1, 1, 1.15);
    g.position.set(X0 + .32, 0, .3); g.rotation.y = .12; reg(g, { exit: new THREE.Vector3(-.4, .2, 2.2), a: .08, b: .26, old: true }); }
  { const g = new THREE.Group(); g.add(box(.5, .8, 1.0, M.oak, 0, .4, 0), box(.54, .045, 1.04, M.cream, 0, .82, 0), cyl(.2, .15, .09, M.sink, 0, .86, -.05, 28), box(.03, .16, .03, M.chrome, 0, .93, -.3));
    g.children[2].scale.set(1, 1, 1.15);
    g.add(box(.02, .38, .44, M.oakDark, 0, 1.0, .1)); g.children[g.children.length - 1].visible = false; g.add(box(.5, .02, .46, M.oak, 0, .11, .1));
    g.position.set(X1 - .27, 0, .02); reg(g, { exit: new THREE.Vector3(-.2, .15, 2.4), a: .1, b: .28, old: true }); }
  { const g = new THREE.Group(); g.add(box(.03, .66, .88, M.oak, 0, 0, 0), box(.02, .56, .78, M.mirror, -.02, 0, 0), box(.07, .09, .62, M.white, 0, .5, 0));
    g.position.set(X1 - .03, 1.55, .02); reg(g, { exit: new THREE.Vector3(-.5, -.6, 1.4), a: .06, b: .2, old: true }); }
  { const g = new THREE.Group(); const pipe = cyl(.014, .014, 2.1, M.copper, 0, 1.05, 0, 10); g.add(pipe); g.position.set(X0 + .05, 0, -.95); reg(g, { exit: new THREE.Vector3(0, -.3, 0), a: .3, b: .42, old: true, shrink: true }); }
  // NEW
  { const g = new THREE.Group(); const rr = (w, h, r) => { const sh = new THREE.Shape(); const x = -w / 2, y = -h / 2; sh.moveTo(x + r, y); sh.lineTo(x + w - r, y); sh.quadraticCurveTo(x + w, y, x + w, y + r); sh.lineTo(x + w, y + h - r); sh.quadraticCurveTo(x + w, y + h, x + w - r, y + h); sh.lineTo(x + r, y + h); sh.quadraticCurveTo(x, y + h, x, y + h - r); sh.lineTo(x, y + r); sh.quadraticCurveTo(x, y, x + r, y); return sh; };
    const outer = rr(1.2, .68, .3); outer.holes.push(rr(1.08, .56, .24));
    const shellG = new THREE.ExtrudeGeometry(outer, { depth: .5, bevelEnabled: true, bevelSize: .015, bevelThickness: .015, bevelSegments: 3, curveSegments: 18 }); shellG.rotateX(-Math.PI / 2);
    g.add(mesh(shellG, M.white)); const bot = mesh(new THREE.ExtrudeGeometry(rr(1.1, .58, .25), { depth: .06, curveSegments: 18 }), M.white); bot.geometry.rotateX(-Math.PI / 2); bot.position.y = .02; g.add(bot);
    g.add(box(.02, .05, .02, M.black, 0, .78, -.5)); g.add(cyl(.012, .012, .8, M.black, -.04, .6, -.33, 10)); g.add(cyl(.012, .012, .8, M.black, .16, .6, -.33, 10)); g.add(box(.3, .035, .04, M.black, .06, .95, -.34));
    g.position.set(-.1, 0, ZB + .36); reg(g, { entry: new THREE.Vector3(0, 1.6, .2), a: .74, b: .88 }); }
  { const g = new THREE.Group(); g.add(box(.5, .55, 1.0, M.oak, 0, 0, 0), box(.52, .05, 1.04, M.oak, 0, .3, 0), cyl(.2, .18, .12, M.sink, 0, .36, -.05, 40), cyl(.01, .01, .35, M.brass, 0, .55, -.36, 8));
    g.add(box(.012, .02, .96, M.oakDark, -.255, .1, 0), box(.012, .02, .96, M.oakDark, -.255, -.1, 0)); g.children[2].scale.set(1, 1, 1); g.children[3].rotation.x = Math.PI / 2; g.children[3].position.set(-.15, .6, -.4);
    g.add(cyl(.07, .055, .11, M.pot, .0, .33, -.4), cyl(.008, .008, .2, M.oakDark, 0, .44, -.4, 6)); for (let i = 0; i < 6; i++) { const l = mesh(new THREE.SphereGeometry(.07, 8, 6), M.plant, (R() - .5) * .14, .5 + R() * .18, -.4 + (R() - .5) * .1); l.scale.set(1, .6, 1); g.add(l); }
    g.position.set(X1 - .25, .6, .2); g.scale.set(.9, 1, .85); reg(g, { entry: new THREE.Vector3(1.2, 0, 0), a: .8, b: .93 }); }
  { const g = new THREE.Group(); const ring = mesh(new THREE.TorusGeometry(.32, .014, 12, 56), std(0xfff3dc, .4, 0, { emissive: 0xffe9c4, emissiveIntensity: 1.2 })); const disc = mesh(new THREE.CircleGeometry(.31, 56), M.mirror);
    ring.rotation.y = -Math.PI / 2; disc.rotation.y = -Math.PI / 2; g.add(ring, disc); g.position.set(X1 - .03, 1.55, -.3); reg(g, { entry: new THREE.Vector3(.4, 0, 0), a: .85, b: .95, fade: true }); }
  { const g = new THREE.Group(); g.add(box(.3, .45, .26, M.white, 0, .67, 0)); const bowl = mesh(new THREE.CapsuleGeometry(.18, .3, 8, 24), M.white); bowl.rotation.x = Math.PI / 2; bowl.scale.set(1, 1, .85); bowl.position.set(0, .28, .22); g.add(bowl);
    g.add(box(.36, .035, .55, M.white, 0, .5, .2));
    g.position.set(X0 + .3, 0, .3); g.rotation.y = .1; reg(g, { entry: new THREE.Vector3(-1.1, 0, .4), a: .76, b: .9 }); }
  { const g = new THREE.Group(); g.add(mesh(curtainGeo(.36, 1.75), M.linen, 0, 1.12, 0)); const rod = cyl(.013, .013, 1.7, M.white, .5, 1.98, 0, 10); rod.rotation.z = Math.PI / 2; g.add(rod);
    g.position.set(-.5, 0, ZB + .3); reg(g, { entry: new THREE.Vector3(0, 1.2, 0), a: .88, b: .97 }); }
  { const g = new THREE.Group(); g.add(box(.28, .22, .02, std(0xfff0d0, .5, 0, { emissive: 0xffd9a0, emissiveIntensity: 1.1 }), 0, 0, 0)); g.position.set(.38, 1.3, ZB + .035); reg(g, { entry: new THREE.Vector3(0, 0, 0), a: .86, b: .94, fade: true }); }
  { const g = new THREE.Group(); g.add(box(.26, .4, .26, M.oak, 0, 0, 0), box(.22, .02, .22, M.linen, 0, -.05, 0)); g.position.set(X1 - .14, 1.5, -.6); reg(g, { entry: new THREE.Vector3(.3, 0, 0), a: .84, b: .94, fade: true }); }

  // ---- animation
  const tmpM = new THREE.Matrix4(), tmpQ = new THREE.Quaternion(), tmpP = new THREE.Vector3(), tmpS = new THREE.Vector3(), tmpE = new THREE.Euler(), rq = new THREE.Quaternion();
  const dust = (() => { const n = 260, pos = new Float32Array(n * 3), seed = Array.from({ length: n }, () => [X0 + R() * W(), .2 + R() * 2, ZB + R() * D() * .7, R() - .5, R() - .5]);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 2, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
    const m = new THREE.PointsMaterial({ size: .09, map: new THREE.CanvasTexture(c), color: 0xcfcac0, transparent: true, opacity: 0, depthWrite: false }); const p = new THREE.Points(g, m); p.frustumCulled = false; scene.add(p); return { n, pos, seed, g, m }; })();

  function setTile(im, i, t, p, q, sx, sy, sz) { tmpS.set(sx, sy, sz); im.setMatrixAt(i, tmpM.compose(p, q, tmpS)); }
  const hideI = (im, i) => { tmpM.makeScale(1e-5, 1e-5, 1e-5); im.setMatrixAt(i, tmpM); };

  function apply(T) {
    const dT = span(T, .06, .44), bT = span(T, .46, .95);
    // lighting mood: cool day -> warm finished
    const warmK = span(T, .8, .98);
    sun.color.setRGB(mix(.87, 1, warmK), mix(.9, .93, warmK), mix(.93, .85, warmK)); sun.intensity = mix(1.1, .9, warmK);
    hemi.color.setRGB(mix(.91, 1, warmK), mix(.93, .95, warmK), mix(.95, .9, warmK));
    warm.intensity = 1.4 * warmK; niche.intensity = .9 * warmK;
    lamp.visible = T < .46;
    // old tiles
    const showOld = T < .46; oldIM.visible = floorOldIM.visible = showOld;
    if (showOld) {
      oldList.forEach((t, i) => {
        const local = clamp((dT - (.1 + t.delayWall)) / .3), k = eIn(local);
        if (local >= 1) return hideI(oldIM, i);
        tmpP.copy(t.pos).addScaledVector(t.n, .5 * k); tmpP.x += t.spin[1] * .3 * k * (t.face === 'back' ? 1 : 0); tmpP.z += t.spin[1] * .3 * k * (t.face === 'back' ? 0 : 1);
        tmpP.y = mix(t.pos.y, .02, k * k);
        tmpE.set(t.spin[0] * 7 * k, t.spin[1] * 7 * k, t.spin[2] * 5 * k); tmpQ.setFromEuler(t.rot); rq.setFromEuler(tmpE); tmpQ.premultiply(rq);
        const s = local > .82 ? (1 - local) / .18 : 1;
        setTile(oldIM, i, 0, tmpP, tmpQ, t.w * .975 * s, t.h * .975 * s, .012 * s);
      });
      floorOld.forEach((t, i) => {
        const local = clamp((dT - (.62 + t.jit * .2 + (t.r / fr2) * .12)) / .22), k = eOut(local);
        if (local >= 1) return hideI(floorOldIM, i);
        tmpP.copy(t.pos); tmpP.y += k * (.5 + t.jit * .4); tmpP.x += t.spin[0] * .4 * k; tmpP.z += (t.spin[1]) * .4 * k + .4 * k;
        tmpE.set(t.spin[0] * 6 * k, t.spin[1] * 6 * k, t.spin[2] * 6 * k); tmpQ.setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0)); rq.setFromEuler(tmpE); tmpQ.premultiply(rq);
        const s = local > .75 ? (1 - local) / .25 : 1;
        setTile(floorOldIM, i, 0, tmpP, tmpQ, t.w * .96 * s, t.h * .96 * s, .012 * s);
      });
      oldIM.instanceMatrix.needsUpdate = floorOldIM.instanceMatrix.needsUpdate = true; if (oldIM.instanceColor) oldIM.instanceColor.needsUpdate = true; if (floorOldIM.instanceColor) floorOldIM.instanceColor.needsUpdate = true;
    }
    // new tiles
    const showNew = T >= .46; newWIM.visible = newFIM.visible = showNew;
    if (showNew) {
      newF.forEach((t, i) => {
        const local = clamp((bT - (t.r * .045 + t.c * .012 + t.jit * .03)) / .22), k = 1 - eOut(local);
        if (local <= 0) return hideI(newFIM, i);
        tmpP.copy(t.pos); tmpP.y += .45 * k; tmpQ.setFromEuler(new THREE.Euler(-Math.PI / 2 + t.spin[0] * 1.2 * k, t.spin[1] * 1.2 * k, 0));
        const s = local < .15 ? local / .15 : 1; setTile(newFIM, i, 0, tmpP, tmpQ, t.w * .992 * s, t.h * .992 * s, .02 * s);
      });
      newW.forEach((t, i) => {
        const local = clamp((bT - (.2 + (t.r / 6) * .3 + t.jit * .04 + (t.face === 'back' ? 0 : .04))) / .2), k = 1 - eOut(local);
        if (local <= 0) return hideI(newWIM, i);
        tmpP.copy(t.pos).addScaledVector(t.n, .25 * k); tmpP.y += .25 * k;
        tmpQ.setFromEuler(t.rot); rq.setFromEuler(tmpE.set(-1.1 * k * (t.face === 'back' ? 1 : 0) , t.spin[1] * .8 * k, t.spin[2] * .8 * k)); tmpQ.premultiply(rq);
        const s = local < .12 ? local / .12 : 1; setTile(newWIM, i, 0, tmpP, tmpQ, t.w * .992 * s, t.h * .992 * s, .022 * s);
      });
      newWIM.instanceMatrix.needsUpdate = newFIM.instanceMatrix.needsUpdate = true; if (newWIM.instanceColor) newWIM.instanceColor.needsUpdate = true; if (newFIM.instanceColor) newFIM.instanceColor.needsUpdate = true;
    }
    // fixtures
    for (const f of fixt) {
      if (f.old) {
        const k = eIn(span(T, f.a, f.b)); f.g.visible = T < .46 && k < .999;
        f.g.position.copy(f.home).addScaledVector(f.exit, k); f.g.rotation.y = f.rot0.y + (k * 1.2) * (f.exit.x < 0 ? -1 : 1) * .3;
        if (f.shrink) f.g.scale.y = 1 - k;
      } else {
        const l = span(T, f.a, f.b), k = 1 - eOut(l); f.g.visible = l > 0;
        f.g.position.copy(f.home).addScaledVector(f.entry, k);
        const s = f.fade ? mix(.01, 1, eOut(l)) : 1; f.g.scale.setScalar(s);
      }
    }
    // dust
    const dk = Math.sin(Math.PI * clamp((dT - .1) / .8)); dust.m.opacity = .28 * dk;
    for (let i = 0; i < dust.n; i++) { const d = dust.seed[i]; dust.pos[i * 3] = d[0] + d[3] * .5 * dT; dust.pos[i * 3 + 1] = d[1] + .25 * dT; dust.pos[i * 3 + 2] = d[2] + d[4] * .5 * dT; }
    dust.g.attributes.position.needsUpdate = true;
    // camera: locked to the photo viewpoint, very slow dolly
    camera.position.set(P.camX + Math.sin(T * 2.4) * .01, P.camY, P.camZ - .05 * T);
    camera.lookAt(P.camX, P.tgtY, ZB);
  }
  function size() { const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
  let T = reduce ? 1 : 0;
  const draw = () => { apply(T); renderer.render(scene, camera); };
  size(); draw(); addEventListener('resize', () => { size(); draw(); }, { passive: true });
  return { jump(p) { T = clamp(p); draw(); }, params: P, camera, redraw: draw, apply: v => { T = v; draw(); } };
}
