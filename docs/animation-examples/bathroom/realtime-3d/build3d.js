// Kaurivo scroll engine – procedural 3D build (module C). ES module; load pinned-scene.js first.
// A cutaway room that is renovated on scroll, defined entirely by params (room size, tiles,
// colours, stage ranges, fixtures). Rules it enforces: demolition pieces vanish in place top to
// bottom (no falling, no piles); mortar is spread row by row and tiles are pressed onto it;
// fixtures are carried in, lifted to a laser line, pushed to the wall and fixed – never slid flat.
// Illustration only: never presented as a company's project. Three.js r160 (MIT).
import * as THREE from './vendor/three.module.min.js';
import { RoomEnvironment } from './vendor/RoomEnvironment.js';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const span = (t, r) => clamp((t - r[0]) / Math.max(1e-6, r[1] - r[0]));
const easeOut = x => 1 - Math.pow(1 - x, 3);
const easeInOut = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const mix = (a, b, x) => a + (b - a) * x;

export const DEFAULTS = {
  room: { width: 2.4, depth: 1.9, height: 2.5 },
  tiles: { wall: [0.6, 0.3], floor: [0.3, 0.3], joint: 0.003 },
  oldTiles: { wall: [0.15, 0.15], floor: [0.2, 0.2], wallHeight: 1.8 },
  colors: {
    background: null, concrete: '#86888a', oldTile: '#cfc6a6', oldFloor: '#8b6f57', membrane: '#5f9fd3',
    mortar: '#a19d94', grout: '#8d8f92', wallTile: '#d9d4cb', floorTile: '#58595c', pipe: '#c07a4a',
    metal: '#15171a', ceramic: '#f6f6f3', wood: '#96704e', glass: '#dfeff2', laser: '#ff3030', warmLight: '#ffc98a',
  },
  stages: {
    demolition: [0.02, 0.18], pipes: [0.2, 0.32], waterproofing: [0.34, 0.46],
    tiling: [0.48, 0.76], grout: [0.76, 0.8], fixtures: [0.8, 0.95], light: [0.94, 1],
  },
  fixtures: [
    { type: 'shower', wall: 'back', at: 0.25 }, { type: 'glass', wall: 'back', at: 0.85 },
    { type: 'toilet', wall: 'back', at: 1.75 }, { type: 'vanity', wall: 'left', at: 1.25 },
    { type: 'mirror', wall: 'left', at: 1.25 },
  ],
  camera: { from: [7.6, 58, 38], to: [6.6, 74, 24], lookFrom: [0, 0.9, 0], lookTo: [-0.15, 1.15, -0.2] },
};

function merge(base, over) {
  if (!over || typeof over !== 'object' || Array.isArray(over)) return over === undefined ? base : over;
  const out = { ...base };
  for (const k of Object.keys(over)) out[k] = base && typeof base[k] === 'object' && !Array.isArray(base[k]) && base[k] ? merge(base[k], over[k]) : over[k];
  return out;
}

function noiseTexture(hex, spread, size = 128, specks = 0) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  const g = c.getContext('2d'), img = g.createImageData(size, size), col = new THREE.Color(hex);
  let seed = 11; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < size * size; i++) {
    const n = (rnd() - .5) * spread;
    img.data[i * 4] = col.r * 255 + n; img.data[i * 4 + 1] = col.g * 255 + n; img.data[i * 4 + 2] = col.b * 255 + n; img.data[i * 4 + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  for (let k = 0; k < specks; k++) { g.fillStyle = `rgba(30,30,30,${rnd() * .2})`; g.beginPath(); g.arc(rnd() * size, rnd() * size, rnd() * 2, 0, 7); g.fill(); }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Surfaces of the cutaway: origin + u*a + v*b + n*offset; (u, v, n) is right-handed so a mesh
// built facing +z lies flat on the surface. Back wall and left wall are kept, front/right cut away.
function surfaces(W, D, H) {
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  return {
    back: { o: V(-W / 2, 0, -D / 2), u: V(1, 0, 0), v: V(0, 1, 0), n: V(0, 0, 1), U: W, V: H },
    left: { o: V(-W / 2, 0, D / 2), u: V(0, 0, -1), v: V(0, 1, 0), n: V(1, 0, 0), U: D, V: H },
    floor: { o: V(-W / 2, 0, D / 2), u: V(1, 0, 0), v: V(0, 0, -1), n: V(0, 1, 0), U: W, V: D },
  };
}
const point = (s, a, b, off) => s.o.clone().addScaledVector(s.u, a).addScaledVector(s.v, b).addScaledVector(s.n, off);
const basis = s => new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(s.u, s.v, s.n));

// Tile grid covering [0,U]x[0,vMax]; edge tiles are cut to fit, like real tiling.
function grid(U, vMax, tw, th, joint) {
  const cells = [];
  for (let b0 = 0, row = 0; b0 < vMax - 1e-3; b0 += th, row++) {
    const h = Math.min(th, vMax - b0);
    for (let a0 = 0, col = 0; a0 < U - 1e-3; a0 += tw, col++) {
      const w = Math.min(tw, U - a0);
      cells.push({ a: a0 + w / 2, b: b0 + h / 2, w: w - joint, h: h - joint, row, col });
    }
  }
  return cells;
}

export function buildRoom(canvas, params = {}) {
  const P = merge(DEFAULTS, params), C = P.colors, S = P.stages;
  const W = P.room.width, D = P.room.depth, H = P.room.height, T = 0.12;
  const mobile = Math.min(innerWidth, innerHeight) < 720;
  // phones: no MSAA (pixel ratio 1.5 smooths edges cheaper) and no shadow map (the contact shadow stays) – measured 4x-throttled frame cost
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !mobile, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, mobile ? 1.5 : 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = !mobile; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  if (C.background) scene.background = new THREE.Color(C.background);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  const camera = new THREE.PerspectiveCamera(30, 1, .1, 60);
  const root = new THREE.Group(); root.position.set(.25, 0, 0); scene.add(root);
  const SF = surfaces(W, D, H);

  scene.add(new THREE.HemisphereLight(0xdfe8f2, 0x1a1f26, .55));
  const key = new THREE.DirectionalLight(0xfff3e6, 2.2);
  key.position.set(2.5, 9, 4); key.castShadow = true;
  key.shadow.mapSize.set(mobile ? 1024 : 2048, mobile ? 1024 : 2048); key.shadow.radius = 5; key.shadow.bias = -0.0004;
  Object.assign(key.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 20 });
  scene.add(key);
  const warm = new THREE.PointLight(C.warmLight, 0, 6, 1.6); warm.position.set(0, H - .15, 0); root.add(warm);

  const std = (color, rough, metal = 0, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, ...extra });
  const concreteTex = noiseTexture(C.concrete, 26, 128, 300); concreteTex.repeat.set(3, 3);
  const concrete = new THREE.MeshStandardMaterial({ map: concreteTex, roughness: .92 });
  const cut = std(0x9a9da1, .95);
  const membrane = std(C.membrane, .45, 0, { transparent: true, opacity: 0 });
  const mortarMat = std(C.mortar, .95);
  const shadowed = m => { m.castShadow = m.receiveShadow = true; return m; };

  // Structure: slab + back and left walls (they stand from the start: this is a renovation).
  const slab = shadowed(new THREE.Mesh(new THREE.BoxGeometry(W + T, T, D + T), [cut, cut, concrete, cut, cut, cut]));
  slab.position.set(-T / 2, -T / 2, -T / 2); root.add(slab);
  const back = shadowed(new THREE.Mesh(new THREE.BoxGeometry(W + T, H, T), [cut, cut, cut, concrete, concrete, concrete]));
  back.position.set(-T / 2, H / 2, -D / 2 - T / 2); root.add(back);
  const left = shadowed(new THREE.Mesh(new THREE.BoxGeometry(T, H, D), [concrete, cut, cut, cut, cut, concrete]));
  left.position.set(-W / 2 - T / 2, H / 2, 0); root.add(left);

  // Instanced layer helper: one InstancedMesh per surface, per-instance matrix set every frame.
  const unitBox = d => new THREE.BoxGeometry(1, 1, d);
  const tmpM = new THREE.Matrix4(), tmpS = new THREE.Vector3();
  function layer(surface, cells, depth, mat, off) {
    const mesh = new THREE.InstancedMesh(unitBox(depth), mat, cells.length);
    mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false; root.add(mesh);
    const q = basis(surface);
    cells.forEach(c => { c.home = point(surface, c.a, c.b, off); });
    return {
      mesh, cells, surface,
      set(i, scaleU, scaleV, lift = 0, shiftU = 0) {
        const c = cells[i];
        tmpS.set(Math.max(1e-4, c.w * scaleU), Math.max(1e-4, c.h * scaleV), 1);
        mesh.setMatrixAt(i, tmpM.compose(c.home.clone().addScaledVector(surface.n, lift).addScaledVector(surface.u, shiftU), q, tmpS));
      },
      done() { mesh.instanceMatrix.needsUpdate = true; },
    };
  }

  // 1. Old surfaces, removed in place top to bottom (walls), far to near (floor).
  const OT = P.oldTiles, oldWallMat = std(C.oldTile, .35), oldFloorMat = std(C.oldFloor, .6);
  const old = [
    layer(SF.back, grid(W, Math.min(H, OT.wallHeight), OT.wall[0], OT.wall[1], .003), .008, oldWallMat, .004),
    layer(SF.left, grid(D, Math.min(H, OT.wallHeight), OT.wall[0], OT.wall[1], .003), .008, oldWallMat, .004),
    layer(SF.floor, grid(W, D, OT.floor[0], OT.floor[1], .003), .008, oldFloorMat, .004),
  ];
  {   // order: wall rows from the top (both walls together), then floor rows from the far wall
    const wallRows = Math.max(...old[0].cells.concat(old[1].cells).map(c => c.row)) + 1;
    const floorRows = Math.max(...old[2].cells.map(c => c.row)) + 1, total = wallRows + floorRows;
    old.forEach((L, li) => L.cells.forEach(c => {
      c.order = li < 2 ? (wallRows - 1 - c.row) / total : (wallRows + (floorRows - 1 - c.row)) / total;
      c.order += (c.col % 5) * 0.004;   // a little irregular within a row
    }));
  }

  // 2. Pipes along the back wall to every water fixture, drawn as they are laid.
  const pipeMat = std(C.pipe, .32, 1), pipes = [];
  const wet = P.fixtures.filter(f => ['shower', 'vanity', 'toilet'].includes(f.type));
  wet.forEach((f, i) => {
    const s = SF[f.wall] || SF.back, y = .08 + i * .05, up = { shower: 1.05, vanity: .55, toilet: .2 }[f.type];
    const pts = [point(SF.left, D - .03, y, .03), point(SF.back, .03, y, .03)];
    if (s === SF.back) pts.push(point(SF.back, f.at, y, .03), point(SF.back, f.at, up, .03));
    else pts.push(point(SF.left, f.at, y, .03), point(SF.left, f.at, up, .03));
    if (s === SF.left) pts.splice(1, 1);
    const curve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', .02);
    const geo = new THREE.TubeGeometry(curve, 120, .016, 10, false); geo.setDrawRange(0, 0);
    const m = shadowed(new THREE.Mesh(geo, pipeMat)); root.add(m); pipes.push(m);
  });

  // 3. Waterproofing: corner tape, then the membrane rolled on wall by wall.
  const tapeMat = std(0xf2f2ee, .7, 0, { transparent: true, opacity: 0 });
  const plane = (s, len) => { const g = new THREE.PlaneGeometry(1, 1); g.translate(.5, .5, 0); const m = new THREE.Mesh(g, membrane);
    m.quaternion.copy(basis(s)); m.position.copy(point(s, 0, 0, .002)); m.scale.set(1e-3, len, 1); m.receiveShadow = true; root.add(m); return m; };
  const membranes = [[plane(SF.floor, D), W], [plane(SF.back, H), W], [plane(SF.left, H), D]];
  const tapes = [
    [[.07, H, .004], point(SF.back, .035, H / 2, .006)], [[W, .07, .004], point(SF.back, W / 2, .035, .006)],
    [[.004, .07, D], new THREE.Vector3(-W / 2 + .006, .035, 0)],
  ].map(([s, p]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(...s), tapeMat); m.position.copy(p); root.add(m); return m; });

  // 4. Tiling: per row, mortar is spread first, then the tiles of that row are pressed onto it.
  const TJ = P.tiles.joint;
  const wallTex = noiseTexture(C.wallTile, 8, 64, 20), floorTex = noiseTexture(C.floorTile, 8, 64, 20);
  const plan = [
    { s: SF.back, cells: grid(W, H, P.tiles.wall[0], P.tiles.wall[1], TJ), mat: std(0xffffff, .38, 0, { map: wallTex }) },
    { s: SF.left, cells: grid(D, H, P.tiles.wall[0], P.tiles.wall[1], TJ), mat: std(0xffffff, .38, 0, { map: wallTex }) },
    { s: SF.floor, cells: grid(W, D, P.tiles.floor[0], P.tiles.floor[1], TJ), mat: std(0xffffff, .6, 0, { map: floorTex }), farFirst: true },
  ];
  const tiling = [];
  let clock = 0;   // schedule in "row units", normalised to the tiling stage below
  plan.forEach(pl => {
    const rows = Math.max(...pl.cells.map(c => c.row)) + 1, cols = Math.max(...pl.cells.map(c => c.col)) + 1;
    const rowCells = Array.from({ length: rows }, (_, r) => ({ a: pl.s.U / 2, b: 0, w: pl.s.U, h: 0, row: r, col: 0 }));
    pl.cells.forEach(c => { const rc = rowCells[c.row]; rc.b = c.b; rc.h = Math.max(rc.h, c.h + TJ * .5); });
    const mortar = layer(pl.s, rowCells, .006, mortarMat, .005);
    const tiles = layer(pl.s, pl.cells, .01, pl.mat, .013);
    const order = r => pl.farFirst ? rows - 1 - r : r;   // walls bottom-up, floor from the far wall
    rowCells.forEach(rc => { rc.t0 = clock + order(rc.row); rc.t1 = rc.t0 + .55; });
    pl.cells.forEach(c => { c.t0 = clock + order(c.row) + .3 + (c.col / cols) * .6; c.t1 = c.t0 + .25; });
    clock += rows;
    tiling.push({ mortar, tiles, farFirst: !!pl.farFirst, rows });
  });
  const tilingUnits = clock + 1;

  // 5. Fixtures, built in wall-local space: x along the wall, y up, z out of the wall.
  const metal = std(C.metal, .35, .6), ceramic = std(C.ceramic, .12), wood = std(0xffffff, .55, 0, { map: noiseTexture(C.wood, 16) });   // the map carries the colour
  const glassMat = new THREE.MeshPhysicalMaterial({ color: C.glass, roughness: .05, transparent: true, opacity: .22 });
  const mesh = (geo, mat, x, y, z) => { const m = shadowed(new THREE.Mesh(geo, mat)); m.position.set(x, y, z); return m; };
  const BUILD = {
    toilet: g => { const bowl = mesh(new THREE.CapsuleGeometry(.17, .2, 8, 24), ceramic, 0, .42, .3); bowl.rotation.x = Math.PI / 2; bowl.scale.set(1, 1, .75);
      const seat = mesh(new THREE.CylinderGeometry(.18, .18, .025, 32), ceramic, 0, .53, .32); seat.scale.set(1, 1, 1.45);
      g.add(bowl, seat, mesh(new THREE.BoxGeometry(.22, .15, .015), metal, 0, 1.05, .01)); return { mount: .42, width: .4 }; },
    vanity: g => { g.add(mesh(new THREE.BoxGeometry(.8, .42, .46), wood, 0, .62, .23), mesh(new THREE.BoxGeometry(.82, .03, .48), ceramic, 0, .845, .24),
      mesh(new THREE.CylinderGeometry(.17, .13, .1, 40), ceramic, 0, .91, .26), mesh(new THREE.CylinderGeometry(.012, .012, .22, 12), metal, 0, .97, .06));
      const sp = mesh(new THREE.CylinderGeometry(.01, .01, .12, 12), metal, 0, 1.07, .12); sp.rotation.x = Math.PI / 2; g.add(sp); return { mount: .83, width: .8 }; },
    mirror: g => { const m = mesh(new THREE.CylinderGeometry(.32, .32, .02, 64), std(0xdfe6ea, .03, .85), 0, 1.55, .012); m.rotation.x = Math.PI / 2; g.add(m); return { mount: 1.55, width: .64 }; },
    shower: g => { g.add(mesh(new THREE.CylinderGeometry(.012, .012, 1.15, 16), metal, 0, 1.55, .06), mesh(new THREE.BoxGeometry(.2, .07, .06), metal, 0, 1.05, .03));
      const arm = mesh(new THREE.CylinderGeometry(.01, .01, .32, 12), metal, 0, 2.12, .2); arm.rotation.x = Math.PI / 2;
      g.add(arm, mesh(new THREE.CylinderGeometry(.13, .13, .018, 40), metal, 0, 2.1, .36)); return { mount: 1.05, width: .3 }; },
    rail: g => { for (let k = 0; k < 4; k++) { const b = mesh(new THREE.CylinderGeometry(.009, .009, .5, 12), metal, 0, 1.05 + k * .12, .05); b.rotation.z = Math.PI / 2; g.add(b); } return { mount: 1.05, width: .5 }; },
    glass: g => { g.add(new THREE.Mesh(new THREE.BoxGeometry(.012, 2.0, 1.0), glassMat).translateY(1.0).translateZ(.5), mesh(new THREE.BoxGeometry(.016, .016, 1.0), metal, 0, 2.0, .5)); return { mount: 2.0, width: .1 }; },
  };
  const laserMat = new THREE.MeshBasicMaterial({ color: C.laser, transparent: true, opacity: 0, depthWrite: false });
  const fixtures = P.fixtures.filter(f => BUILD[f.type]).map((f, i, all) => {
    const s = SF[f.wall] || SF.back, g = new THREE.Group(), info = BUILD[f.type](g);
    const anchor = new THREE.Group(); anchor.quaternion.copy(basis(s)); anchor.position.copy(point(s, f.at, 0, .019));
    // basis() maps local z to the surface normal; rotate so the fixture's y is up and z points into the room
    anchor.add(g); root.add(anchor);
    const laser = new THREE.Mesh(new THREE.PlaneGeometry(info.width + .7, .004), laserMat.clone());
    laser.position.set(f.at, info.mount, 0); const la = new THREE.Group(); la.quaternion.copy(basis(s)); la.position.copy(point(s, 0, 0, .021)); la.add(laser); root.add(la);
    const n = all.length, w = 1 / (n * .6 + .4);
    return { g, laser, mount: info.mount, a: i * w * .6, b: i * w * .6 + w, type: f.type };
  });
  const lightBar = new THREE.Mesh(new THREE.BoxGeometry(.9, .03, .03), std(0xffffff, .5, 0, { emissive: 0xffd6a0, emissiveIntensity: 0 }));
  const lightBarHost = fixtures.find(f => f.type === 'mirror' || f.type === 'vanity');
  if (lightBarHost) { lightBar.position.set(0, 1.95, .03); lightBarHost.g.add(lightBar); }

  // Contact shadow under the model.
  const sc = document.createElement('canvas'); sc.width = sc.height = 128;
  const sg = sc.getContext('2d'), grad = sg.createRadialGradient(64, 64, 4, 64, 64, 64);
  grad.addColorStop(0, 'rgba(0,0,0,.5)'); grad.addColorStop(1, 'rgba(0,0,0,0)'); sg.fillStyle = grad; sg.fillRect(0, 0, 128, 128);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(W * 2.1, D * 2.3), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false }));
  ground.rotation.x = -Math.PI / 2; ground.position.set(-T / 2, -T - .002, -T / 2); root.add(ground);

  const cam = P.camera, sph = a => new THREE.Spherical(a[0], THREE.MathUtils.degToRad(a[1]), THREE.MathUtils.degToRad(a[2]));
  const camFrom = sph(cam.from), camTo = sph(cam.to), look = new THREE.Vector3();
  const lookFrom = new THREE.Vector3(...cam.lookFrom), lookTo = new THREE.Vector3(...cam.lookTo);
  const memCol = new THREE.Color(C.membrane), groutCol = new THREE.Color(C.grout), mortarCol = new THREE.Color(C.mortar);
  const state = { t: 0, dist: 1 };

  function apply(t) {
    state.t = t;
    // 1. demolition
    const dt = span(t, S.demolition);
    old.forEach(L => { L.cells.forEach((c, i) => { const k = clamp((dt * 1.15 - c.order) / .15); L.set(i, 1 - easeOut(k), 1 - easeOut(k)); c.gone = k >= 1; }); L.done(); });
    // 2. pipes (hidden once the membrane covers them)
    const pt = span(t, S.pipes);
    pipes.forEach((m, i) => { m.visible = t < S.waterproofing[1]; const k = easeInOut(clamp(pt * 1.3 - i * .15));
      m.geometry.setDrawRange(0, Math.floor(m.geometry.index.count * k / 6) * 6); });
    // 3. waterproofing
    const wt = span(t, S.waterproofing), tp = clamp(wt / .25);
    tapes.forEach(m => { m.material.opacity = tp; });
    membrane.opacity = clamp(wt / .2);
    membranes.forEach(([m, len], i) => { m.scale.x = Math.max(1e-3, len * easeInOut(clamp((wt - .15 - i * .25) / .35))); });
    // 4. tiling + grout
    const units = span(t, S.tiling) * tilingUnits;
    tiling.forEach(({ mortar, tiles }) => {
      mortar.cells.forEach((rc, i) => { const k = easeInOut(clamp((units - rc.t0) / (rc.t1 - rc.t0)));
        mortar.set(i, k, 1, 0, -(1 - k) * rc.w / 2); rc.k = k; });   // spreads from the start of the row
      tiles.cells.forEach((c, i) => { const k = clamp((units - c.t0) / (c.t1 - c.t0));
        if (k <= 0) tiles.set(i, 0, 0); else tiles.set(i, 1, 1, (1 - easeOut(k)) * .05); c.k = k; });
      mortar.done(); tiles.done();
    });
    const gr = span(t, S.grout);
    mortarMat.color.copy(mortarCol).lerp(groutCol, gr); membrane.color.copy(memCol).lerp(groutCol, gr); tapeMat.opacity = tp * (1 - gr);
    // 5. fixtures: carry in low and turned, lift to the laser line, push to the wall, fix
    const ft = span(t, S.fixtures);
    fixtures.forEach(f => {
      const k = clamp((ft - f.a) / (f.b - f.a));
      f.g.visible = k > 0; f.k = k;
      const carry = easeInOut(clamp(k / .45)), lift = easeInOut(clamp((k - .45) / .25)), push = easeOut(clamp((k - .7) / .22));
      f.g.position.set(0, mix(-.3, 0, lift) + Math.sin(carry * Math.PI * 3) * .01 * (1 - lift), mix(mix(.9, .35, carry), 0, push));
      f.g.rotation.y = mix(.35, 0, carry);
      f.laser.material.opacity = k > .2 && k < 1 ? .9 * clamp((1 - k) / .08) : 0;
    });
    // 6. light
    const lit = easeInOut(span(t, S.light));
    warm.intensity = 4.5 * lit; lightBar.material.emissiveIntensity = 2.2 * lit;
    key.intensity = mix(2.2, 1.3, lit); scene.environmentIntensity = mix(.55, .35, lit);
    // camera
    const c = easeInOut(t);
    camera.position.setFromSpherical(new THREE.Spherical(mix(camFrom.radius, camTo.radius, c) * state.dist, mix(camFrom.phi, camTo.phi, c), mix(camFrom.theta, camTo.theta, c)));
    look.lerpVectors(lookFrom, lookTo, c); camera.lookAt(look);
  }
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w, h, false); camera.aspect = w / Math.max(1, h);
    // portrait: keep a natural lens and step the camera back instead of widening it (no stretched room)
    camera.fov = camera.aspect < 1 ? 38 : Math.min(48, 30 * Math.max(1, 1.62 / camera.aspect) ** .8);
    state.dist = camera.aspect < 1 ? (0.9 / camera.aspect) ** .8 : 1;
    camera.updateProjectionMatrix(); apply(state.t);
  }
  resize(); apply(0);
  return {
    apply, resize, render: () => renderer.render(scene, camera),
    // test/debug view of what the rules require
    debug: () => ({
      t: state.t,
      old: old.map(L => L.cells.map(c => ({ row: c.row, gone: !!c.gone, order: c.order }))),
      tiling: tiling.map(({ mortar, tiles, farFirst, rows }) => ({ farFirst, rows, mortar: mortar.cells.map(rc => ({ row: rc.row, k: rc.k || 0 })), tiles: tiles.cells.map(c => ({ row: c.row, col: c.col, k: c.k || 0, a: c.a, w: c.w, U: tiles.surface.U })) })),
      fixtures: fixtures.map(f => ({ type: f.type, k: f.k || 0, y: f.g.position.y, z: f.g.position.z, laser: f.laser.material.opacity })),
    }),
  };
}

// Auto-mount every [data-k-build3d] section on the shared pinned-scene engine.
for (const el of document.querySelectorAll('[data-k-build3d]')) {
  const canvas = el.querySelector('.k-build3d__canvas');
  let params = {};
  try { params = JSON.parse(el.querySelector('script[data-k-params]')?.textContent || '{}'); } catch (e) { console.warn('[k-build3d] invalid params JSON', e); }
  let room = null;
  try { room = buildRoom(canvas, params); el.classList.add('k-build3d--gl'); }
  catch (e) { el.classList.add('k-build3d--nogl'); console.warn('[k-build3d] WebGL unavailable, showing the poster', e); }
  const s = window.KaurivoScroll ? KaurivoScroll.pin(el, p => { if (room) { room.apply(p); room.render(); } }) : null;
  // measure after pin() switched the stage to its live layout, otherwise the canvas keeps the static 16:10 size and stretches
  if (s && room) { s.resize = () => room.resize(); room.resize(); KaurivoScroll.draw(s); }
  el.__k3d = room;
}
