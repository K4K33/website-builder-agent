// Brand flight (module G): a big logo draws itself, the first scroll gesture collapses it into a
// streak that flies as a star along an arc to a target element (e.g. the header logo) and pops there.
// Plays once per page load. Flight is time-based, the page is locked only while it flies.
// Compositor-only on the DOM side (transform/opacity); the tail is one fixed canvas.
//
//   import { mountBrandFlight } from './brand-flight.js';
//   mountBrandFlight({ logo: svgEl, target: () => el, hint: { label, ariaLabel }, onProgress, onLand });
//
// State for tests: window.__brandFlight = { phase, t, head:[x,y], headSize, target:{x,y,w} }.
const STYLE = `
html.bf-armed,html.bf-flying{scrollbar-gutter:stable}
.bf-logo{position:fixed;left:0;top:0;z-index:70;pointer-events:none;will-change:transform,opacity;color:var(--bf-color,#fff);transform-origin:50% 50%}
.bf-logo svg{display:block;width:100%;height:auto;overflow:visible;filter:drop-shadow(0 0 22px var(--bf-glow,rgba(70,90,255,.55)))}
.bf-logo path{fill:currentColor;fill-opacity:0;stroke:currentColor;stroke-width:2.4;stroke-dasharray:1;stroke-dashoffset:1;animation:bf-draw .6s cubic-bezier(.6,0,.2,1) forwards,bf-fill .3s .45s ease forwards}
.bf-logo path:nth-child(2){animation-delay:.05s,.5s}.bf-logo path:nth-child(3){animation-delay:.1s,.55s}
@keyframes bf-draw{to{stroke-dashoffset:0}}@keyframes bf-fill{to{fill-opacity:1;stroke-opacity:0}}
.bf-cv{position:fixed;left:0;top:0;z-index:72;pointer-events:none}
.bf-burst{position:fixed;left:0;top:0;z-index:73;pointer-events:none;width:0;height:0}
.bf-burst b{position:absolute;left:-22px;top:-22px;width:44px;height:44px;border-radius:50%;border:2px solid #cfd6ff;opacity:0;box-shadow:0 0 24px var(--bf-glow,rgba(110,130,255,.8))}
.bf-burst i{position:absolute;left:0;top:0;width:18px;height:2px;margin-top:-1px;border-radius:2px;background:linear-gradient(90deg,#fff,transparent);opacity:0;transform-origin:0 50%}
.bf-burst.go b{animation:bf-ring .45s cubic-bezier(.1,.7,.2,1) forwards}.bf-burst.go i{animation:bf-spark .45s cubic-bezier(.1,.7,.2,1) forwards}
@keyframes bf-ring{0%{transform:scale(.2);opacity:1}100%{transform:scale(3.4);opacity:0}}
@keyframes bf-spark{0%{transform:rotate(var(--a)) translateX(6px) scaleX(.3);opacity:1}100%{transform:rotate(var(--a)) translateX(var(--d)) scaleX(1.6);opacity:0}}
.bf-hint{position:fixed;z-index:71;left:50%;bottom:max(26px,env(safe-area-inset-bottom,0px));transform:translateX(-50%);font:500 13px/1 Inter,system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:inherit;background:none;border:0;cursor:pointer;opacity:0;display:flex;flex-direction:column;align-items:center;gap:10px;padding:12px;animation:bf-in .8s 1.7s ease forwards}
.bf-hint i{width:1px;height:34px;background:linear-gradient(currentColor,transparent);animation:bf-line 1.8s ease-in-out infinite}
@keyframes bf-in{to{opacity:1}}@keyframes bf-line{0%{transform:scaleY(0);transform-origin:top}50%{transform:scaleY(1);transform-origin:top}51%{transform-origin:bottom}100%{transform:scaleY(0);transform-origin:bottom}}
.bf-flying [data-bf-target],.bf-armed [data-bf-target]{opacity:0}
.bf-pop{animation:bf-pop .4s cubic-bezier(.2,.9,.2,1) both}
@keyframes bf-pop{0%{transform:scale(.2);opacity:0}40%{transform:scale(1.45);opacity:1}100%{transform:scale(1)}}
@media(prefers-reduced-motion:reduce){.bf-logo,.bf-cv,.bf-burst,.bf-hint{display:none}}`;

const sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
// cubic-bezier(a,b,c,d) as a JS function (bisection on x); ease-out family of the guide: fast start, soft arrival
const bezier = (a, b, c, d) => x => { if (x <= 0) return 0; if (x >= 1) return 1; let lo = 0, hi = 1, t = x;
  for (let i = 0; i < 28; i++) { t = (lo + hi) / 2; const v = 3 * (1 - t) * (1 - t) * t * a + 3 * (1 - t) * t * t * c + t * t * t; v < x ? lo = t : hi = t; }
  return 3 * (1 - t) * (1 - t) * t * b + 3 * (1 - t) * t * t * d + t * t * t; };
const ease = bezier(.4, .4, .5, 1);   // short landing tail (final 3 % of the path <= ~0.24 s desktop) without a stall; peak speed in the first third   // (.16,1,.3,1) of the guide crawls (< .3 px/frame) over the last 15 %, so slightly softer

/**
 * @param {object} o
 * @param {SVGSVGElement} o.logo      source logo; its <path>s are redrawn big
 * @param {() => Element} o.target    where the star lands (measured live, survives resize)
 * @param {number} [o.duration=1300]  gesture to landing, ms, desktop (guide: intro <= 2.0 s)
 * @param {number} [o.durationMobile=1000]  same for innerWidth < 700 (guide: <= 1.6 s)
 * @param {number} [o.arc=.25]        control point sideways from the start-end line, share of its length (0 = straight; x .72 on mobile)
 * @param {{length?:number, core?:string, glow?:string}} [o.tail]  tail share of the path (default .34, mobile .24) and rgb colours
 * @param {{label:string, ariaLabel:string}} o.hint  start button text (page language)
 * @param {number} [o.autoStartMs=1000]  start without input after this (the hero must never wait hidden), 0 = never
 * @param {(t:number)=>void} [o.onProgress]  per frame, t 0..1. Do NOT reveal content before t >= .9: one motion at a time
 * @param {()=>void} [o.onLandStart]  once, when the star starts landing (t >= .9) or the intro is cut short: reveal page content here
 * @param {(skipped:boolean)=>void} [o.onLand]
 */
export function mountBrandFlight(o) {
  // o.enabled === false: page decided not to play (e.g. deep link); behaves like a skip
  const root = document.documentElement, S = (window.__brandFlight = { phase: 'idle', t: 0, head: null, headSize: 0, target: null });
  const tgt = o.target(), rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const land = skipped => { root.classList.remove('bf-armed', 'bf-flying'); root.classList.add('bf-landed'); S.phase = skipped ? 'skipped' : 'landed'; if (!skipped) { try { once && sessionStorage.setItem(once, '1'); } catch (e) {} } o.onLand && o.onLand(skipped); };
  if (!document.getElementById('bf-style')) document.head.insertAdjacentHTML('beforeend', `<style id="bf-style">${STYLE}</style>`);
  if (!tgt || !o.logo) { land(true); return { skipped: true }; }
  tgt.setAttribute('data-bf-target', '');
  // once per session, decided here so no page can replay it (o.onceKey: sessionStorage key, null = every load)
  const once = o.onceKey === undefined ? 'bf-seen' : o.onceKey; let seen = false; try { seen = !!(once && sessionStorage.getItem(once)); } catch (e) {}
  if (rm || scrollY > 40 || o.enabled === false || seen) { land(true); return { skipped: true }; }

  root.classList.add('bf-armed'); root.style.overflow = 'hidden';
  const vb = o.logo.getAttribute('viewBox') || '0 0 100 100', [, , vw, vh] = vb.split(/[\s,]+/).map(Number), AR = vh / vw;
  const mk = (tag, cls, html = '') => { const e = document.createElement(tag); e.className = cls; e.setAttribute('aria-hidden', 'true'); e.innerHTML = html; document.body.appendChild(e); return e; };
  const fl = mk('div', 'bf-logo', `<svg viewBox="${vb}">${[...o.logo.querySelectorAll('path')].map(p => `<path pathLength="1" d="${p.getAttribute('d')}"/>`).join('')}</svg>`);
  const cv = mk('canvas', 'bf-cv'), g = cv.getContext('2d', { alpha: true, desynchronized: true });
  const burst = mk('div', 'bf-burst', '<b></b>' + Array.from({ length: 14 }, (_, k) => `<i style="--a:${k * 360 / 14 + (k % 2 ? 6 : 0)}deg;--d:${40 + (k % 3) * 16}px"></i>`).join(''));
  const hint = document.createElement('button'); hint.type = 'button'; hint.className = 'bf-hint'; hint.setAttribute('aria-label', o.hint.ariaLabel);
  hint.innerHTML = `${o.hint.label}<i aria-hidden="true"></i>`; document.body.appendChild(hint);
  const tail = { core: '235,240,255', glow: '110,130,255', ...o.tail }, arc0 = o.arc ?? .25;

  let W, H, D, landStarted = false, cx, cy, tx, ty, tw, bw, bh, px, py, ang, r0, bx, by, started = false, done = false;
  const M = 60, spr = document.createElement('canvas'), SR = 64;   // pre-rendered head glow, drawn scaled per frame
  const measure = () => {
    W = innerWidth; H = innerHeight; cx = W / 2; cy = H / 2;
    const r = tgt.getBoundingClientRect(); tw = r.width || 26; tx = r.left + r.width / 2; ty = r.top + r.height / 2;
    S.target = { x: tx, y: ty, w: tw };
    bw = Math.min(W * (W < 700 ? .6 : .42), 340); bh = bw * AR; if (!started) fl.style.width = bw + 'px';
    const dx = tx - cx, dy = ty - cy, len = Math.hypot(dx, dy) || 1, off = arc0 * (W < 700 ? .72 : 1) * len;
    let nx = -dy / len, ny = dx / len; if (ny < 0 || (ny === 0 && nx > 0)) { nx = -nx; ny = -ny; }   // bulge to the lower side
    px = Math.min(W - M, Math.max(M, (cx + tx) / 2 + nx * off)); py = Math.min(H - M, Math.max(M, (cy + ty) / 2 + ny * off));
    ang = Math.atan2(py - cy, px - cx); r0 = W < 700 ? 12 : 22;   // ang = start tangent: the streak points where the star leaves
    // canvas only covers the curve's hull (start, control, end) + glow margin: far fewer pixels per frame
    bx = Math.max(0, Math.min(cx, px, tx) - M); by = Math.max(0, Math.min(cy, py, ty) - M);
    const cw = Math.min(W, Math.max(cx, px, tx) + M) - bx, ch = Math.min(H, Math.max(cy, py, ty) + M) - by;
    const d = Math.min(devicePixelRatio || 1, W < 700 ? 1 : 2); cv.width = cw * d; cv.height = ch * d;
    cv.style.width = cw + 'px'; cv.style.height = ch + 'px'; cv.style.transform = `translate3d(${bx}px,${by}px,0)`; g.setTransform(d, 0, 0, d, -bx * d, -by * d);
    burst.style.transform = `translate3d(${tx}px,${ty}px,0)`; if (!started) setK(0);
  };
  const P = u => { const v = 1 - u; return [v * v * cx + 2 * v * u * px + u * u * tx, v * v * cy + 2 * v * u * py + u * u * ty]; };
  function setK(t) {   // logo stretches along the flight direction into a streak, then hands over to the star
    const e = sm(0, .1, t);   // ~0.18 s, max 2.2x along the start tangent
    fl.style.transform = `translate3d(${cx - bw / 2}px,${cy - bh / 2}px,0) rotate(${ang}rad) scale(${1 + 1.2 * e},${1 - .5 * e}) rotate(${-ang}rad)`;
    fl.style.opacity = String(1 - sm(.05, .11, t));
  }
  function draw(t) {
    g.clearRect(bx, by, W, H); const k = sm(.04, .1, t); if (k <= 0) return;
    const u = ease(Math.min(1, Math.max(0, (t - .04) / .96))), L = (o.tail?.length ?? (W < 700 ? .24 : .34)) * (1 - .5 * u * u * u), N = 22;
    g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
    for (let i = 0; i < N; i++) {
      const a = Math.max(0, u - L + L * i / N), b = Math.max(0, u - L + L * (i + 1) / N); if (b <= 0) continue;
      const f = (i + 1) / N, [x1, y1] = P(a), [x2, y2] = P(b);
      g.strokeStyle = `rgba(${tail.glow},${.16 * f * k})`; g.lineWidth = 2 + 16 * f * f; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
      g.strokeStyle = `rgba(${tail.core},${.95 * f * f * k})`; g.lineWidth = .8 + 4.4 * f; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
    }
    // star shrinks to the target's own size: span 2*1.9*r == target width at u=1
    const [hx, hy] = P(u), r = (r0 + (tw / 3.8 - r0) * u) * k;
    S.head = [hx, hy]; S.headSize = 3.8 * r;
    g.globalAlpha = k; g.save(); g.translate(hx, hy); g.rotate(t * 5); g.drawImage(spr, -r * 2.6, -r * 2.6, r * 5.2, r * 5.2); g.restore();
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }
  // a click/focus on any other link or button (menu, nav; a swipe is no click) while the intro waits or flies ends it at once: it must never cover UI
  const onPress = e => { const t = e.target.closest && e.target.closest('a,button,[role=button],summary,input,select,textarea'); if (t && t !== hint) finish(); };
  const off = () => { removeEventListener('click', onPress, true); removeEventListener('focusin', onPress, true); removeEventListener('wheel', onWheel); removeEventListener('scroll', start); clearTimeout(guard); removeEventListener('touchmove', start); removeEventListener('keydown', onKey); removeEventListener('resize', measure); clearTimeout(auto); };
  function finish() {   // also the escape hatch: navigation mid-flight jumps straight to the end
    if (done) return; done = true; off(); fl.remove(); cv.remove(); hint.remove(); root.style.overflow = '';
    S.t = 1; root.classList.remove('bf-flying'); land(false);
    tgt.classList.add('bf-pop'); burst.classList.add('go'); setTimeout(() => burst.remove(), 600);
    if (!landStarted) { landStarted = true; o.onLandStart && o.onLandStart(); }
    o.onProgress && o.onProgress(1);
  }
  function start() {
    if (started) return; started = true; S.phase = 'flying'; root.classList.replace('bf-armed', 'bf-flying');
    hint.remove();
    if (document.activeElement === hint) tgt.closest('a,button')?.focus({ preventScroll: true });
    D = innerWidth < 700 ? (o.durationMobile ?? 1000) : (o.duration ?? 1300);
    const t0 = performance.now();
    (function f(now) { if (done) return; const t = Math.min(1, (now - t0) / D); S.t = t; setK(t); draw(t); if (t >= .9 && !landStarted) { landStarted = true; o.onLandStart && o.onLandStart(); } o.onProgress && o.onProgress(t); if (t < 1) requestAnimationFrame(f); else finish(); })(t0);
  }
  const onWheel = e => { if (e.deltaY > 0) start(); };
  // only while waiting: scroll keys start the flight; never swallow keys after that
  const onKey = e => { if ([' ', 'PageDown', 'ArrowDown', 'End'].includes(e.key) && !started) { e.preventDefault(); start(); } };
  addEventListener('click', onPress, true); addEventListener('focusin', onPress, true);
  addEventListener('wheel', onWheel, { passive: true }); addEventListener('scroll', start, { passive: true }); addEventListener('touchmove', start, { passive: true });
  addEventListener('keydown', onKey); addEventListener('resize', measure); hint.addEventListener('click', start);
  const auto = o.autoStartMs === 0 ? 0 : setTimeout(start, o.autoStartMs ?? 1000);
  // safety net: even if rAF stalls (hidden tab, throttled device) the logo never stays on screen
  const guard = setTimeout(() => finish(), (o.autoStartMs ?? 1000) + Math.max(o.duration ?? 1300, o.durationMobile ?? 0) + 2500);
  { // head sprite: glow + four-point star, radius r = SR/5.2
    spr.width = spr.height = SR; const x = spr.getContext('2d'), c = SR / 2, r = SR / 5.2;
    const gr = x.createRadialGradient(c, c, 0, c, c, c); gr.addColorStop(0, '#fff'); gr.addColorStop(.25, `rgba(${tail.core},.8)`); gr.addColorStop(1, `rgba(${tail.glow},0)`);
    x.fillStyle = gr; x.fillRect(0, 0, SR, SR); x.translate(c, c); x.fillStyle = 'rgba(255,255,255,.85)'; x.beginPath(); x.moveTo(0, -r * 1.9);
    for (const [qx, qy, ex, ey] of [[.14, -.14, 1.9, 0], [.14, .14, 0, 1.9], [-.14, .14, -1.9, 0], [-.14, -.14, 0, -1.9]]) x.quadraticCurveTo(r * qx, r * qy, r * ex, r * ey);
    x.fill();
  }
  measure();
  return { start, finish, get phase() { return S.phase; } };
}
