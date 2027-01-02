// Procedural illustration: one wooden façade drawn in two states with identical geometry.
// Output is an honest "havainnekuva", never presented as the company's real work.
function drawFacade(cv, state) {
  const W = cv.width, H = cv.height, ctx = cv.getContext('2d');
  let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  // value noise
  const G = 64, grid = Array.from({ length: G * G }, rnd);
  const n2 = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
    const g = (a, b) => grid[((a % G + G) % G) + ((b % G + G) % G) * G];
    const s = t => t * t * (3 - 2 * t), u = s(xf), v = s(yf);
    return (g(xi, yi) * (1 - u) + g(xi + 1, yi) * u) * (1 - v) + (g(xi, yi + 1) * (1 - u) + g(xi + 1, yi + 1) * u) * v; };
  const fbm = (x, y) => n2(x, y) * .55 + n2(x * 2.1, y * 2.1) * .28 + n2(x * 4.3, y * 4.3) * .17;
  const before = state === 'before' || state === 'primed', primed = state === 'primed', mask = state === 'trimmask';
  const S = W / 1600, Y0 = 70 * S, Y1 = 850 * S, BOARD = 26 * S;
  const wins = [[250, 270, 380, 380], [990, 270, 380, 380]].map(a => a.map(v => v * S));
  const paint = before ? [214, 186, 128] : [200, 146, 58];   // faded vs fresh ochre
  const trim = before ? [214, 210, 198] : [244, 241, 232], primer = [228, 225, 216];
  const wood = [139, 134, 124];
  const img = ctx.createImageData(W, H), d = img.data;
  const inWin = (x, y, pad) => wins.some(([wx, wy, ww, wh]) => x > wx - pad && x < wx + ww + pad && y > wy - pad && y < wy + wh + pad);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 4; let c;
    const light = 1.04 - 0.10 * (x / W) - 0.08 * (y / H);
    if (y < Y0) { // roof edge + soffit
      c = y < Y0 - 26 * S ? [58, 56, 54] : [92, 86, 78];
    } else if (y < Y1) {
      const bi = Math.floor((y - Y0) / BOARD), by = (y - Y0) % BOARD / BOARD;
      const grain = n2(x / (90 * S), (y / (3 * S)) + bi * 7) * 0.08 + n2(x / (14 * S), y / (1.2 * S)) * 0.04;
      let base = paint;
      const corner = x < 36 * S || x > W - 36 * S, casing = inWin(x, y, 26 * S) && !inWin(x, y, 0);
      if (corner || casing) base = trim;
      if (mask) { d[i] = d[i + 1] = d[i + 2] = 255; d[i + 3] = (corner || casing) ? 255 : 0; continue; }
      // weather map: worse low on the wall and under windows
      let wear = 0;
      if (before) {
        let underWin = 0;
        for (const [wx, wy, ww, wh] of wins) { const dy = (y - wy - wh) / (220 * S), dx = Math.abs(x - wx - ww / 2) / (ww * 0.62);
          if (dy > 0 && dy < 1 && dx < 1) underWin = Math.max(underWin, 0.16 * (1 - dy) * (1 - dx * dx)); }
        const low = Math.max(0, (y - 420 * S) / (430 * S)) * 0.18;
        wear = fbm(x / (120 * S), y / (40 * S)) + underWin + low + (corner || casing ? 0.06 : 0);
      }
      const bare = before && wear > 0.74;
      const lip = before && wear > 0.70 && !bare;
      c = bare ? (primed ? primer : wood) : base;   // primed: loose paint scraped, bare wood spot-primed
      let k = 1 - grain + (bare ? -0.05 : 0);
      if (!corner && !casing) { if (by > 0.86) k *= 0.62 + by * 0.1; else if (by < 0.1) k *= 1.05; }
      if (lip && !primed) k *= 0.8;
      if (before && !primed) { // dirt streaks + mildew near plinth (washed off when primed)
        // run-off streaks only below window sills, fading downwards
        const sill = wins.find(([wx, wy, ww, wh]) => x > wx && x < wx + ww && y > wy + wh + 26 * S);
        if (sill) { const t = 1 - (y - sill[1] - sill[3]) / (260 * S); if (t > 0) k *= 1 - Math.max(0, n2(x / (11 * S), y / (300 * S)) - 0.58) * 0.45 * t * t; }
        const m = fbm(x / (4 * S), y / (4 * S)) * (y - 780 * S) / (70 * S);
        if (m > 0.42) k *= 0.82 - Math.min(0.25, m - 0.42);
      }
      c = c.map(v => v * k);
    } else if (y < 920 * S) { // plinth
      const g = 0.92 + n2(x / (18 * S), y / (10 * S)) * 0.08; c = [150, 148, 142].map(v => v * g);
      if (before) c = c.map(v => v * (1 - 0.22 * Math.max(0, 1 - (y - 850 * S) / (50 * S)) * fbm(x / (60 * S), 1.5)));
    } else { // gravel
      const g = 0.78 + n2(x / (7 * S), y / (5 * S)) * 0.22 + n2(x / (40 * S), y / (12 * S)) * 0.1; c = [120, 112, 100].map(v => v * g);
    }
    if (y >= Y0 && y < Y1 && inWin(x, y, 0)) { // glass with sky reflection, sash, mullions
      const [wx, wy, ww, wh] = wins.find(([wx, wy, ww, wh]) => x > wx && x < wx + ww && y > wy && y < wy + wh);
      const lx = (x - wx) / ww, ly = (y - wy) / wh, sash = 22 * S / ww;
      const frame = lx < sash || lx > 1 - sash || ly < sash * ww / wh || ly > 1 - sash * ww / wh || Math.abs(lx - .5) < sash * .45 || Math.abs(ly - .42) < sash * .45 * ww / wh;
      if (mask) { d[i] = d[i + 1] = d[i + 2] = 255; d[i + 3] = frame ? 255 : 0; continue; }
      if (frame) { c = trim.map(v => v * (0.95 - ly * 0.05)); if (before && fbm(x / (20 * S), y / (20 * S)) > 0.7) c = (primed ? primer : wood).map(v => v * .9); }
      else { const r = 0.35 + 0.35 * (1 - ly) + (lx + ly * .4 > .9 && lx + ly * .4 < 1.05 ? 0.15 : 0); c = [70 + 90 * r, 88 + 100 * r, 104 + 110 * r]; }
    }
    if (mask) { d[i + 3] = 0; continue; }   // mask: only trim pixels (set above) are opaque
    if (y < Y0 + 60 * S && y >= Y0) c = c.map(v => v * (0.72 + 0.28 * (y - Y0) / (60 * S))); // eave shadow
    d[i] = Math.min(255, c[0] * light); d[i + 1] = Math.min(255, c[1] * light); d[i + 2] = Math.min(255, c[2] * light); d[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
}
if (typeof module !== 'undefined') module.exports = { drawFacade };
