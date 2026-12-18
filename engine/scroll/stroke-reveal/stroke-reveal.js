/* Kaurivo scroll engine – stroke reveal (module A). Requires pinned-scene.js (loaded first).
   Input: the company's own photos of the same view: BEFORE plus one or more later states.
   Each pass reveals the next state with strokes that follow the scroll: stroke by stroke
   (rows or columns), alternating direction like a hand tool, ragged leading edge, and a darker
   band behind the front that fades (fresh surface). What the strokes mean comes from the page.
   A pass can be limited with a mask (e.g. trim only / everything except trim).
   No cross-fade, no image swap. Static (no JS / reduced motion): all states side by side. */
(function () {
  'use strict';
  if (!window.KaurivoScroll) { console.warn('[k-reveal] load pinned-scene.js first'); return; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(i) { var x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
  function easeInOut(t) { return 0.5 - 0.5 * Math.cos(Math.PI * t); }

  function init(root) {
    var fig = root.querySelector('.k-reveal__figure'), cv = root.querySelector('.k-reveal__canvas');
    var before = root.querySelector('.k-reveal__before img');
    var layers = [].slice.call(root.querySelectorAll('.k-reveal__layer img'));
    var tool = root.querySelector('.k-reveal__tool');
    if (!fig || !cv || !cv.getContext || !before || !layers.length) return;
    var ctx = cv.getContext('2d'), off = document.createElement('canvas'), octx = off.getContext('2d');
    var dpr = 1, crop = null, s = null, passes = null;

    // Cover-crop the photos into the figure around params.focus; the same crop is applied to the
    // BEFORE <img> (object-position) and to every canvas draw, so all states stay pixel-aligned.
    function fit() {
      var r = fig.getBoundingClientRect(), ref = layers[layers.length - 1], iw = ref.naturalWidth, ih = ref.naturalHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      off.width = cv.width = Math.max(1, Math.round(r.width * dpr));
      off.height = cv.height = Math.max(1, Math.round(r.height * dpr));
      if (!iw || !s || s.static) { crop = null; return; }
      var f = s.params.focus || [0.5, 0.5], k = Math.max(r.width / iw, r.height / ih), sw = r.width / k, sh = r.height / k;
      crop = { sx: clamp(f[0] * iw - sw / 2, 0, iw - sw), sy: clamp(f[1] * ih - sh / 2, 0, ih - sh), sw: sw, sh: sh, iw: iw, ih: ih };
      before.style.objectPosition = (-crop.sx * k).toFixed(1) + 'px ' + (-crop.sy * k).toFixed(1) + 'px';
    }

    function setup(o) {   // normalise params: no "passes" = one pass of the last layer with top-level options
      var list = o.passes && o.passes.length ? o.passes : [{}];
      return list.map(function (ps, i) {
        var q = {}; ['direction', 'strokes', 'alternate', 'region', 'wet', 'tool'].forEach(function (k) { q[k] = ps[k] != null ? ps[k] : o[k]; });
        q.layer = layers[ps.layer != null ? ps.layer : (o.passes ? i : layers.length - 1)] || layers[layers.length - 1];
        q.from = ps.from != null ? ps.from : (o.revealFrom || 0);
        q.to = ps.to != null ? ps.to : (o.revealTo || 1);
        if (ps.mask) { q.mask = new Image(); q.mask.src = ps.mask; q.maskMode = ps.maskMode === 'only' ? 'destination-in' : 'destination-out'; q.mask.onload = function () { KaurivoScroll.draw(s); }; }
        return q;
      });
    }

    function revealPass(q, p) {   // draws one pass into the offscreen canvas, returns its tool front
      var W = off.width, H = off.height, cols = q.direction === 'columns';
      var n = Math.max(1, q.strokes || 12), alt = q.alternate !== false, reg = q.region || [0, 0, 1, 1];
      function X(fx) { return (fx * crop.iw - crop.sx) / crop.sw * W; }
      function Y(fy) { return (fy * crop.ih - crop.sy) / crop.sh * H; }
      var UM = cols ? H : W, VM = cols ? W : H;   // only reveal what is on screen (phones crop)
      var u0 = clamp(cols ? Y(reg[1]) : X(reg[0]), 0, UM), u1 = clamp(cols ? Y(reg[3]) : X(reg[2]), 0, UM);
      var v0 = clamp(cols ? X(reg[0]) : Y(reg[1]), 0, VM), v1 = clamp(cols ? X(reg[2]) : Y(reg[3]), 0, VM);
      var len = u1 - u0, sh = (v1 - v0) / n, feather = Math.min(len * 0.06, 34 * dpr);
      var t = clamp((p - q.from) / Math.max(1e-6, q.to - q.from), 0, 1) * n, teeth = 7, active = [], front = null;
      function rect(c, ua, ub, va, vb) { var a = Math.min(ua, ub), w = Math.abs(ub - ua); if (cols) c.rect(va, a, vb - va, w); else c.rect(a, va, w, vb - va); }
      octx.clearRect(0, 0, W, H);
      octx.save();
      octx.beginPath();
      for (var i = 0; i < n; i++) {
        var r = clamp(t - i, 0, 1);
        if (r <= 0) break;
        r = easeInOut(r);
        var dir = alt && i % 2 ? -1 : 1, va = v0 + i * sh, vb = va + sh + 0.75 * dpr;
        var reach = r * (len + feather), start = dir > 0 ? u0 : u1, core = Math.max(0, reach - feather);
        if (core > 0) rect(octx, start, start + dir * core, va, vb);
        for (var b = 0; b < teeth; b++) {   // ragged edge: each band ends at its own length
          var end = Math.min(reach, core + feather * (0.25 + 0.75 * hash(i * 31 + b)));
          if (end > core) rect(octx, start + dir * core, start + dir * end, va + (vb - va) * b / teeth, va + (vb - va) * (b + 1) / teeth);
        }
        if (r < 1) active.push({ start: start, dir: dir, reach: Math.min(reach, len), va: va, vb: vb });
      }
      octx.clip();
      octx.drawImage(q.layer, crop.sx, crop.sy, crop.sw, crop.sh, 0, 0, W, H);
      octx.restore();
      if (q.mask && q.mask.complete && q.mask.naturalWidth) {
        octx.globalCompositeOperation = q.maskMode;
        octx.drawImage(q.mask, crop.sx / crop.iw * q.mask.naturalWidth, crop.sy / crop.ih * q.mask.naturalHeight,
          crop.sw / crop.iw * q.mask.naturalWidth, crop.sh / crop.ih * q.mask.naturalHeight, 0, 0, W, H);
      }
      octx.globalCompositeOperation = 'source-atop';   // fresh band only on just-revealed pixels
      for (var k = 0; k < active.length; k++) {
        var a = active[k], fu = a.start + a.dir * a.reach, bu = fu - a.dir * len * 0.3;
        var g = cols ? octx.createLinearGradient(0, fu, 0, bu) : octx.createLinearGradient(fu, 0, bu, 0);
        g.addColorStop(0, 'rgba(40,24,8,' + (q.wet == null ? 0.22 : q.wet) + ')');
        g.addColorStop(1, 'rgba(40,24,8,0)');
        octx.fillStyle = g;
        octx.beginPath(); rect(octx, fu, bu, a.va, a.vb); octx.fill();
        front = { u: fu, v: (a.va + a.vb) / 2, dir: a.dir, size: a.vb - a.va, cols: cols, max: UM };
      }
      octx.globalCompositeOperation = 'source-over';
      return front;
    }

    function render(p, sc) {
      if (sc.static) return;
      ctx.clearRect(0, 0, cv.width, cv.height);
      if (!crop) return;   // photos not loaded yet
      if (!passes) passes = setup(sc.params);
      var front = null;
      for (var i = 0; i < passes.length; i++) {
        if (p <= passes[i].from) continue;
        var f = revealPass(passes[i], p);
        ctx.drawImage(off, 0, 0);
        if (f && passes[i].tool !== false) front = f;
      }
      if (!tool) return;
      if (front && front.u >= 0 && front.u <= front.max) {
        var x = (front.cols ? front.v : front.u) / dpr, y = (front.cols ? front.u : front.v) / dpr;
        tool.style.setProperty('--k-tool-size', clamp(front.size / dpr * 2.4, 34, 96) + 'px');
        tool.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0) rotate(' + (front.cols ? (front.dir > 0 ? 90 : -90) : 0) + 'deg) scaleX(' + front.dir + ')';
        tool.classList.add('is-active');
      } else tool.classList.remove('is-active');
    }

    s = KaurivoScroll.pin(root, render);   // adds the live class first, so fit() measures the live layout
    s.resize = fit;
    fit(); KaurivoScroll.draw(s);
    layers.concat(before).forEach(function (img) {
      if (!img.complete) img.addEventListener('load', function () { fit(); KaurivoScroll.draw(s); });
      img.addEventListener('error', function () { console.error('[k-reveal] image failed to load: ' + img.currentSrc); });
    });
  }

  [].forEach.call(document.querySelectorAll('[data-k-reveal]'), init);
})();
