// Photo-projected room twin: the REAL photos are the pixels. Tiles/fixtures are cut from them and move in 3D;
// only the bare concrete shell is CG. At p=0 and p=1 the canvas equals the two photos.
import * as THREE from 'three';

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const span = (t, a, b) => clamp((t - a) / (b - a));
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const eIO = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const eOut = t => 1 - Math.pow(1 - t, 3);
const eIn = t => t * t * t;

const IW = 1600, IH = 1066, VFOV = 58.6, CAM = new THREE.Vector3(-.05, .9, 1.65);
const X0 = -.85, X1 = .85, ZB = -1.15, HT = 1.97;
const TANH = Math.tan(VFOV / 2 * Math.PI / 180), PXW = TANH / (IH / 2); // world units per pixel per metre of depth

// pseudo random
let seed = 7; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

// Fixture table: depth (z-depth from camera), time window, exit/entry offset (metres), per-axis easing power
const FIX = {
  old: {
    s_door: { zc: .9, st: 1 }, s_window: { zc: 1.85, st: 1 },
    curtain: { zc: 2.45, t: [.16, .26], off: [0, 1.25, .3], pw: [1, 1, 1], fade: 1 },
    rod: { zc: 2.6, t: [.17, .27], off: [0, .9, .2], pw: [1, 1, 1], fade: 1 },
    mirror: { zc: 2.0, t: [.22, .33], off: [.15, .55, 1.25], pw: [1, 1, 1], fade: 1 },
    tub: { zc: 2.3, t: [.30, .44], off: [-1.15, -.1, 1.3], pw: [3, 1, 1], fade: 1 },
    toilet: { zc: 1.1, t: [.30, .40], off: [-1.4, 0, .15], pw: [2, 1, 1], fade: 1 },
    vanity: { zc: 1.15, t: [.34, .46], off: [.25, -.25, 1.05], pw: [1, 1, 1], fade: 1 },
  },
  new: {
    s_door: { zc: .9, st: 1 }, s_window: { zc: 1.85, st: 1 },
    tub: { zc: 2.3, t: [.66, .78], off: [-1.15, -.1, 1.3], pw: [3, 1, 1], fade: 1 },
    toilet: { zc: 1.1, t: [.67, .77], off: [-1.4, 0, .15], pw: [2, 1, 1], fade: 1 },
    vanity: { zc: 1.15, t: [.70, .82], off: [.25, -.25, 1.05], pw: [1, 1, 1], fade: 1 },
    mirror: { zc: 2.05, t: [.74, .84], off: [.15, .55, 1.25], pw: [1, 1, 1], fade: 1 },
    shelf: { zc: 1.95, t: [.78, .86], off: [.3, .1, 1.0], pw: [1, 1, 1], fade: 1 },
    rod: { zc: 2.6, t: [.80, .88], off: [0, .9, .2], pw: [1, 1, 1], fade: 1 },
    curtain: { zc: 2.45, t: [.82, .92], off: [0, 1.25, .3], pw: [1, 1, 1], fade: 1 },
  },
};

const CHUNK_VS = `
attribute vec4 r0; attribute vec4 r1; attribute vec4 r2; attribute vec4 r3;
uniform mat4 uRefVP; varying vec4 vRef; varying float vK;
void main(){
  mat4 rest = mat4(r0,r1,r2,r3);
  vec4 rp = rest*vec4(position,1.);
  vRef = uRefVP*rp;
  mat3 cur = mat3(modelMatrix*instanceMatrix), rm = mat3(rest);
  vec3 n = normalize(cur*vec3(0.,0.,1.)); vec3 n0 = normalize(rm*vec3(0.,0.,1.));
  vK = clamp(1.-dot(n,n0),0.,1.);
  gl_Position = projectionMatrix*viewMatrix*modelMatrix*instanceMatrix*vec4(position,1.);
}`;
const CHUNK_FS = `
uniform sampler2D uTex; varying vec4 vRef; varying float vK;
void main(){
  vec2 uv = vRef.xy/vRef.w*.5+.5;
  vec4 c = texture2D(uTex, uv);
  if(c.a<.5) discard;
  vec3 col = c.rgb*(1.-.35*vK);
  gl_FragColor = vec4(col,1.);
  #include <colorspace_fragment>
}`;
const CEIL_FS = `
uniform sampler2D uA; uniform sampler2D uB; uniform float uMix; varying vec4 vRef; varying float vK;
void main(){
  vec2 uv = vRef.xy/vRef.w*.5+.5;
  vec4 a = texture2D(uA, uv), b = texture2D(uB, uv);
  vec4 c = mix(a,b,uMix);
  if(c.a<.5) discard;
  gl_FragColor = vec4(c.rgb,1.);
  #include <colorspace_fragment>
}`;

function noiseTex(base, amp, size = 256, rep = 3) {
  const c = document.createElement('canvas'); c.width = c.height = size; const x = c.getContext('2d'); const id = x.createImageData(size, size);
  for (let i = 0; i < size * size; i++) { const v = base + (R() - .5) * amp + (R() < .02 ? -amp * .8 : 0); id.data[i * 4] = id.data[i * 4 + 1] = id.data[i * 4 + 2] = v; id.data[i * 4 + 3] = 255; }
  x.putImageData(id, 0, 0);
  for (let i = 0; i < 40; i++) { { const g = R() < .5 ? 0 : 255; x.fillStyle = `rgba(${g},${g},${g},.04)`; } x.beginPath(); x.arc(R() * size, R() * size, 8 + R() * 40, 0, 7); x.fill(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export async function mountTwin(canvas, o = {}) {
  const base = o.base || 'rt/';
  const meta = await (await fetch(base + 'meta.json')).json();
  const ren = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
  ren.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); ren.toneMapping = THREE.NoToneMapping; ren.localClippingEnabled = true;
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x1a1a1a);
  const cam = new THREE.PerspectiveCamera(VFOV, IW / IH, .05, 40); cam.position.copy(CAM); cam.lookAt(CAM.x, CAM.y, ZB); cam.updateMatrixWorld();
  const refVP = new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);

  const loader = new THREE.TextureLoader(); const load = f => new Promise((res, rej) => loader.load(base + f, t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; res(t); }, undefined, rej));
  const names = ['old_wall', 'new_wall']; const objs = [];
  for (const k of Object.keys(meta.old)) objs.push(['old', k, meta.old[k]]);
  for (const k of Object.keys(meta.new)) objs.push(['new', k, meta.new[k]]);
  const tex = {}; await Promise.all([...names.map(n => load(n + '.webp').then(t => tex[n] = t)), ...objs.map(([s, k, m]) => load(m.file).then(t => tex[m.file] = t))]);

  // ---------------- concrete shell (the only CG)
  const concrete = new THREE.MeshStandardMaterial({ map: noiseTex(176, 44, 256, 3), color: 0xffffff, roughness: .95, metalness: 0, depthWrite: false });
  const membrane = new THREE.MeshStandardMaterial({ color: 0xd0d8de, roughness: .45, metalness: 0, map: noiseTex(176, 16, 128, 2), depthWrite: false });
  const memFloor = membrane.clone(); memFloor.transparent = true; memFloor.opacity = 0;
  const clipP = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0); membrane.clippingPlanes = [clipP];
  const shell = new THREE.Group(); scene.add(shell);
  const plane = (w, h, mat, pos, rot) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.copy(pos); m.rotation.set(...rot); m.renderOrder = -5; shell.add(m); return m; };
  const D = (ZF) => ZF - ZB;
  const ZF = .9; // shell extends to the doorway
  plane(X1 - X0, HT, concrete, new THREE.Vector3((X0 + X1) / 2, HT / 2, ZB - .004), [0, 0, 0]);
  plane(D(ZF), HT, concrete, new THREE.Vector3(X0 - .004, HT / 2, (ZB + ZF) / 2), [0, Math.PI / 2, 0]);
  plane(D(ZF), HT, concrete, new THREE.Vector3(X1 + .004, HT / 2, (ZB + ZF) / 2), [0, -Math.PI / 2, 0]);
  plane(X1 - X0, D(ZF), concrete, new THREE.Vector3((X0 + X1) / 2, -.004, (ZB + ZF) / 2), [-Math.PI / 2, 0, 0]);
  // membrane (waterproofing) on walls up to 1.5 m + on floor
  plane(X1 - X0, HT, membrane, new THREE.Vector3((X0 + X1) / 2, HT / 2, ZB - .002), [0, 0, 0]);
  plane(D(ZF), HT, membrane, new THREE.Vector3(X0 - .002, HT / 2, (ZB + ZF) / 2), [0, Math.PI / 2, 0]);
  plane(D(ZF), HT, membrane, new THREE.Vector3(X1 + .002, HT / 2, (ZB + ZF) / 2), [0, -Math.PI / 2, 0]);
  plane(X1 - X0, D(ZF), memFloor, new THREE.Vector3((X0 + X1) / 2, -.002, (ZB + ZF) / 2), [-Math.PI / 2, 0, 0]);
  plane(X1 - X0, D(ZF), concrete, new THREE.Vector3((X0 + X1) / 2, HT + .006, (ZB + ZF) / 2), [Math.PI / 2, 0, 0]).renderOrder = -6;
  let drain;
  // floor drain (visible in the old photo)
  { const g = new THREE.Mesh(new THREE.CylinderGeometry(.065, .065, .006, 32), new THREE.MeshStandardMaterial({ color: 0x3a3c3e, roughness: .4, metalness: .6 })); g.position.set(.3, .003, -.45); shell.add(g); drain = g; }
  const hemi = new THREE.HemisphereLight(0xf2f3f4, 0xa09d98, 1.5); scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xf4f1ea, 1.2); sun.position.set(-3, 2.4, .6); scene.add(sun);

  // ---------------- ceiling with photo crossfade (slope above the tub)
  const ceilMat = new THREE.ShaderMaterial({ uniforms: { uRefVP: { value: refVP }, uA: { value: tex.old_wall }, uB: { value: tex.new_wall }, uMix: { value: 0 } }, vertexShader: CHUNK_VS.replace('instanceMatrix', 'mat4(1.)'), fragmentShader: CEIL_FS, side: THREE.DoubleSide, depthWrite: false });
  // ceiling uses its own simple vs (no instancing)
  ceilMat.vertexShader = `uniform mat4 uRefVP; varying vec4 vRef; varying float vK; void main(){ vRef = uRefVP*modelMatrix*vec4(position,1.); vK=0.; gl_Position = projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.);} `;
  { const m = new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0, D(ZF)), ceilMat); m.renderOrder = -4; m.rotation.x = Math.PI / 2; m.position.set((X0 + X1) / 2, HT + .002, (ZB + ZF) / 2); scene.add(m); }

  // ---------------- chunks
  const planeDefs = [
    { id: 'back', origin: new THREE.Vector3(X0, 0, ZB), u: new THREE.Vector3(1, 0, 0), v: new THREE.Vector3(0, 1, 0), n: new THREE.Vector3(0, 0, 1), W: X1 - X0, H: HT },
    { id: 'left', origin: new THREE.Vector3(X0, 0, .5), u: new THREE.Vector3(0, 0, -1), v: new THREE.Vector3(0, 1, 0), n: new THREE.Vector3(1, 0, 0), W: .5 - ZB, H: HT },
    { id: 'right', origin: new THREE.Vector3(X1, 0, ZB), u: new THREE.Vector3(0, 0, 1), v: new THREE.Vector3(0, 1, 0), n: new THREE.Vector3(-1, 0, 0), W: .75 - ZB, H: HT },
    { id: 'floor', origin: new THREE.Vector3(X0, 0, ZB), u: new THREE.Vector3(1, 0, 0), v: new THREE.Vector3(0, 0, 1), n: new THREE.Vector3(0, 1, 0), W: X1 - X0, H: .4 - ZB },
  ];
  const geo = new THREE.PlaneGeometry(1, 1);
  function makeSet(which, cell, texName) {
    const list = [];
    for (const pd of planeDefs) {
      const c = pd.id === 'back' && which === 'old' ? .1176 : cell;
      let x0 = 0, y0 = 0;
      if (pd.id === 'back' && which === 'old') { // align grid with real grout lines (x=-.508, y=.871 in world)
        x0 = (((-.508 - pd.origin.x) % c) + c) % c - c; y0 = (((.871 - pd.origin.y) % c) + c) % c - c;
      }
      const nu = Math.ceil((pd.W - x0) / c), nv = Math.ceil((pd.H - y0) / c);
      for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
        let a0 = Math.max(x0 + i * c, 0), a1 = Math.min(x0 + (i + 1) * c, pd.W), b0 = Math.max(y0 + j * c, 0), b1 = Math.min(y0 + (j + 1) * c, pd.H);
        if (a1 - a0 < .01 || b1 - b0 < .01) continue;
        const ctr = pd.origin.clone().addScaledVector(pd.u, (a0 + a1) / 2).addScaledVector(pd.v, (b0 + b1) / 2).addScaledVector(pd.n, .003);
        const bas = new THREE.Matrix4().makeBasis(pd.u, pd.id === 'floor' ? pd.v : pd.v, pd.n);
        // plane geometry: x->u, y->v, z->n ; floor: v is +z, n +y => need right-handed: u x v = n? (1,0,0)x(0,0,1)=(0,-1,0) so flip
        if (pd.id === 'floor') bas.makeBasis(pd.u, pd.v.clone().negate(), pd.n);
        const q = new THREE.Quaternion().setFromRotationMatrix(bas);
        list.push({ plane: pd.id, pos: ctr, q, sx: a1 - a0, sy: b1 - b0, n: pd.n.clone(), a: (a0 + a1) / 2 / pd.W, b: (b0 + b1) / 2 / pd.H, rnd: [R(), R(), R(), R(), R()] });
      }
    }
    const im = new THREE.InstancedMesh(geo.clone(), new THREE.ShaderMaterial({ uniforms: { uRefVP: { value: refVP }, uTex: { value: tex[texName] } }, vertexShader: CHUNK_VS, fragmentShader: CHUNK_FS, side: THREE.DoubleSide }), list.length);
    const rest = new Float32Array(list.length * 16); const M = new THREE.Matrix4(), S = new THREE.Vector3();
    list.forEach((t, i) => { M.compose(t.pos, t.q, S.set(t.sx, t.sy, 1)); M.toArray(rest, i * 16); });
    for (let c = 0; c < 4; c++) { const a = new Float32Array(list.length * 4); for (let i = 0; i < list.length; i++) for (let k = 0; k < 4; k++) a[i * 4 + k] = rest[i * 16 + c * 4 + k]; im.geometry.setAttribute('r' + c, new THREE.InstancedBufferAttribute(a, 4)); }
    im.frustumCulled = false; scene.add(im); return { im, list };
  }
  const oldSet = makeSet('old', .12, 'old_wall'), newSet = makeSet('new', .3, 'new_wall');

  // delays
  oldSet.list.forEach(t => { // wall demolition sweeps top-down from the corner by the window; floor last
    const w = t.plane === 'floor' ? .16 + t.a * .05 + t.rnd[0] * .04 : (t.plane === 'back' ? .0 + (1 - t.b) * .1 + t.a * .06 : t.plane === 'left' ? .0 + (1 - t.b) * .08 + t.a * .08 : .03 + (1 - t.b) * .08 + (1 - t.a) * .06);
    t.d0 = .045 + w * 1.0 + t.rnd[1] * .03; t.d1 = t.d0 + .075 + t.rnd[2] * .03;
  });
  newSet.list.forEach(t => { // tilers: floor first then walls bottom-up
    const w = t.plane === 'floor' ? t.a * .03 + t.b * .04 : .05 + t.b * .08 + (t.plane === 'back' ? t.a * .03 : t.plane === 'left' ? t.a * .03 : (1 - t.a) * .03);
    t.d0 = .5 + w + t.rnd[1] * .012; t.d1 = t.d0 + .06 + t.rnd[2] * .015;
  });

  // ---------------- fixture billboards
  const bill = [];
  const kPx = (zc) => zc * PXW;
  function addBill(set, key, m, zc, spec) {
    const [x0, y0, x1, y1] = m.box, w = x1 - x0, h = y1 - y0, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    const mat = new THREE.MeshBasicMaterial({ map: tex[m.file], transparent: true, alphaTest: .01, toneMapped: false, depthWrite: true });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
    const k = kPx(zc);
    const rest = new THREE.Vector3(CAM.x + (cx - IW / 2) * k, CAM.y - (cy - IH / 2) * k, CAM.z - zc);
    mesh.scale.set(w * k, h * k, 1); mesh.position.copy(rest); mesh.renderOrder = 10 - zc; scene.add(mesh);
    bill.push({ set, key, mesh, mat, rest, spec });
  }
  for (const set of ['old', 'new']) for (const [key, m] of Object.entries(meta[set])) { const f = FIX[set][key]; if (!f) { console.warn('no fix', set, key); continue; } addBill(set, key, m, f.zc, f); }

  // ---------------- dust
  const dust = (() => { const n = 140, pos = new Float32Array(n * 3), sd = Array.from({ length: n }, () => [X0 + R() * (X1 - X0), .1 + R() * 1.9, ZB + R() * 1.6, R() - .5, R() - .5]);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 2, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,.8)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
    const m = new THREE.PointsMaterial({ size: .06, map: new THREE.CanvasTexture(c), color: 0xd8d4cb, transparent: true, opacity: 0, depthWrite: false }); const p = new THREE.Points(g, m); p.frustumCulled = false; scene.add(p); return { n, pos, sd, g, m }; })();

  // ---------------- apply
  const tM = new THREE.Matrix4(), tP = new THREE.Vector3(), tQ = new THREE.Quaternion(), tS = new THREE.Vector3(), tE = new THREE.Euler(), rQ = new THREE.Quaternion(), hid = new THREE.Matrix4().makeScale(1e-6, 1e-6, 1e-6);
  function apply(T) {
    // camera: exact reference pose at both ends
    const c = Math.sin(Math.PI * T); cam.position.set(CAM.x + .02 * Math.sin(2 * Math.PI * T) * c, CAM.y + .006 * c, CAM.z - .07 * c); cam.lookAt(CAM.x, CAM.y, ZB);
    // old chunks
    oldSet.im.visible = T < .5;
    if (oldSet.im.visible) {
      oldSet.list.forEach((t, i) => {
        const L = span(T, t.d0, t.d1);
        if (L <= 0) { tM.compose(t.pos, t.q, tS.set(t.sx, t.sy, 1)); }
        else if (L >= 1) { tM.copy(hid); }
        else {
          const k = L, fall = k * k;
          tP.copy(t.pos);
          if (t.plane === 'floor') { tP.y += Math.sin(k * Math.PI) * (.35 + t.rnd[3] * .3); tP.x += (t.rnd[3] - .5) * .5 * k; tP.z += (t.rnd[4] - .3) * .5 * k; }
          else { tP.addScaledVector(t.n, .08 + .5 * k * (.5 + t.rnd[3])); tP.y = THREE.MathUtils.lerp(t.pos.y, .03, fall); tP.x += (t.rnd[3] - .5) * .25 * k; tP.z += (t.rnd[4] - .5) * .2 * k; }
          tE.set((t.rnd[0] - .5) * 4.5 * k, (t.rnd[1] - .5) * 3.2 * k, (t.rnd[2] - .5) * 4 * k);
          rQ.setFromEuler(tE); tQ.copy(t.q).premultiply(rQ);
          const s = 1 - sstep(.8, 1, k);
          tM.compose(tP, tQ, tS.set(t.sx * s, t.sy * s, 1));
        }
        oldSet.im.setMatrixAt(i, tM);
      });
      oldSet.im.instanceMatrix.needsUpdate = true;
    }
    newSet.im.visible = T >= .5;
    if (newSet.im.visible) {
      newSet.list.forEach((t, i) => {
        const L = span(T, t.d0, t.d1);
        if (L <= 0) tM.copy(hid);
        else if (L >= 1) tM.compose(t.pos, t.q, tS.set(t.sx, t.sy, 1));
        else {
          const k = eOut(L), r = 1 - k;
          tP.copy(t.pos).addScaledVector(t.n, .9 * r * (.6 + t.rnd[3] * .6)); tP.y += .7 * r * r * (t.plane === 'floor' ? .6 : 1) * (.5 + t.rnd[4]);
          tE.set((t.rnd[0] - .5) * 3.4 * r, (t.rnd[1] - .5) * 2.4 * r, (t.rnd[2] - .5) * 3 * r); rQ.setFromEuler(tE); tQ.copy(t.q).premultiply(rQ);
          const s = sstep(0, .25, L);
          tM.compose(tP, tQ, tS.set(t.sx * s, t.sy * s, 1));
        }
        newSet.im.setMatrixAt(i, tM);
      });
      newSet.im.instanceMatrix.needsUpdate = true;
    }
    // fixtures
    for (const b of bill) {
      const f = b.spec;
      if (f.st) { const m = sstep(.47, .53, T); b.mat.opacity = b.set === 'old' ? 1 - m : m; b.mesh.visible = b.mat.opacity > .001; b.mesh.renderOrder = b.set === 'new' ? 11 : 10 - f.zc; continue; } const L = span(T, f.t[0], f.t[1]);
      let k, op;
      if (b.set === 'old') { b.mesh.visible = T < f.t[1] + .001; k = L; op = 1 - sstep(.8, 1, L) * f.fade; }
      else { b.mesh.visible = T > f.t[0] - .001; k = 1 - L; op = sstep(0, .2, L); if (L >= 1) op = 1; }
      const e = eIO(k);
      b.mesh.position.set(b.rest.x + f.off[0] * Math.pow(e, f.pw[0]), b.rest.y + f.off[1] * Math.pow(e, f.pw[1]), b.rest.z + f.off[2] * Math.pow(e, f.pw[2]));
      b.mat.opacity = op; if (op <= 0) b.mesh.visible = false;
    }
    // shell, membrane, ceiling
    drain.visible = T > .3 && T < .6;
    ceilMat.uniforms.uMix.value = sstep(.47, .53, T);
    clipP.constant = 1.55 * sstep(.44, .5, T); memFloor.opacity = sstep(.42, .46, T);
    const warm = sstep(.82, .98, T); hemi.intensity = 1.5; sun.color.setRGB(.96 + .04 * warm, .95 - .03 * warm, .92 - .08 * warm);
    // dust
    const act = Math.sin(Math.PI * span(T, .05, .5)) * (T < .52 ? 1 : 0) * .3; dust.m.opacity = act;
    for (let i = 0; i < dust.n; i++) { const s = dust.sd[i]; dust.pos[i * 3] = s[0] + Math.sin(T * 9 + s[3] * 6) * .12; dust.pos[i * 3 + 1] = s[1] + Math.sin(T * 5 + s[4] * 6) * .08 - T * .2; dust.pos[i * 3 + 2] = s[2] + Math.cos(T * 7 + s[3] * 5) * .1; }
    dust.g.attributes.position.needsUpdate = true;
  }
  function size() { const w = canvas.clientWidth || canvas.parentElement.clientWidth, h = canvas.clientHeight || canvas.parentElement.clientHeight; if (w && h) { ren.setSize(w, h, false); } }
  let cur = o.reduce ? 1 : 0;
  function redraw() { size(); apply(cur); ren.render(scene, cam); }
  const ro = new ResizeObserver(redraw); ro.observe(canvas.parentElement || canvas);
  redraw();
  return { jump(p) { cur = clamp(p); apply(cur); ren.render(scene, cam); }, redraw, apply, camera: cam, dispose() { ro.disconnect(); ren.dispose(); } };
}
