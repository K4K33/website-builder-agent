/* Kaurivo scroll engine – paint reveal (module A). Requires pinned-scene.js (loaded first).
   Input: the company's own BEFORE and AFTER photo of the same view. The AFTER photo is revealed
   by brush strokes that follow the scroll: stroke by stroke (rows = boards / columns = roller lanes),
   alternating direction like a painter working along the wall, with a bristle edge at the
   front and a darker wet band that dries behind it. No cross-fade, no image swap.
   Static (no JS / reduced motion): before and after shown side by side. */
(function () {
  'use strict';
  if (!window.KaurivoScroll) { console.warn('[k-paint] load pinned-scene.js first'); return; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(i) { var x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
  function easeInOut(t) { return 0.5 - 0.5 * Math.cos(Math.PI * t); }

  function init(root) {
    var fig = root.querySelector('.k-paint__figure'), after = root.querySelector('.k-paint__after');
    var cv = root.querySelector('.k-paint__canvas'), tool = root.querySelector('.k-paint__tool');
    if (!fig || !after || !cv || !cv.getContext) return;
    var before = root.querySelector('.k-paint__before');
    var ctx = cv.getContext('2d'), dpr = 1, crop = null, s = null;

    // Cover-crop the photo into the figure around params.focus (phones get a squarer figure).
    // The same crop is applied to the BEFORE <img> and the canvas, so both stay pixel-aligned.
    function fit() {
      var r = fig.getBoundingClientRect(), iw = after.naturalWidth, ih = after.naturalHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = Math.max(1, Math.round(r.width * dpr));
      cv.height = Math.max(1, Math.round(r.height * dpr));
      if (!iw || !s || s.static) { crop = null; return; }
      var f = s.params.focus || [0.5, 0.5], k = Math.max(r.width / iw, r.height / ih), sw = r.width / k, sh = r.height / k;
      crop = { sx: clamp(f[0] * iw - sw / 2, 0, iw - sw), sy: clamp(f[1] * ih - sh / 2, 0, ih - sh), sw: sw, sh: sh, iw: iw, ih: ih };
      if (before) before.style.objectPosition = (-crop.sx * k).toFixed(1) + 'px ' + (-crop.sy * k).toFixed(1) + 'px';
    }

    function render(p, s) {
      if (s.static) return;
      var o = s.params, W = cv.width, H = cv.height;
      ctx.clearRect(0, 0, W, H);
      if (!crop) return;   // photo not loaded yet
      function X(fx) { return (fx * crop.iw - crop.sx) / crop.sw * W; }
      function Y(fy) { return (fy * crop.ih - crop.sy) / crop.sh * H; }
      var cols = o.direction === 'columns';
      var n = Math.max(1, o.strokes || 12), alt = o.alternate !== false;
      var reg = o.region || [0, 0, 1, 1];
      // work in stroke space: u along the stroke, v across strokes
      var u0 = cols ? Y(reg[1]) : X(reg[0]), u1 = cols ? Y(reg[3]) : X(reg[2]);
      var v0 = cols ? X(reg[0]) : Y(reg[1]), v1 = cols ? X(reg[2]) : Y(reg[3]);
      // only paint what is on screen: on a cropped phone view the whole stroke time stays visible
      var UM = cols ? H : W, VM = cols ? W : H;
      u0 = clamp(u0, 0, UM); u1 = clamp(u1, 0, UM); v0 = clamp(v0, 0, VM); v1 = clamp(v1, 0, VM);
      var len = u1 - u0, sh = (v1 - v0) / n, feather = Math.min(len * 0.06, 34 * dpr);
      var t = clamp((p - (o.paintFrom || 0)) / ((o.paintTo || 1) - (o.paintFrom || 0)), 0, 1) * n;
      var teeth = 7, front = null;
      function rect(ua, ub, va, vb) { // stroke-space rect -> canvas rect
        var a = Math.min(ua, ub), w = Math.abs(ub - ua);
        if (cols) ctx.rect(va, a, vb - va, w); else ctx.rect(a, va, w, vb - va);
      }
      ctx.save();
      ctx.beginPath();
      var active = [];
      for (var i = 0; i < n; i++) {
        var r = clamp(t - i, 0, 1);
        if (r <= 0) break;
        r = easeInOut(r);
        var dir = alt && i % 2 ? -1 : 1, va = v0 + i * sh, vb = va + sh + 0.75 * dpr; // tiny overlap: no seams
        var reach = r * (len + feather), start = dir > 0 ? u0 : u1;
        var core = Math.max(0, reach - feather);
        if (core > 0) rect(start, start + dir * core, va, vb);
        for (var b = 0; b < teeth; b++) {      // bristle edge: each band ends at its own length
          var tl = feather * (0.25 + 0.75 * hash(i * 31 + b)), end = Math.min(reach, core + tl);
          if (end > core) rect(start + dir * core, start + dir * end, va + (vb - va) * b / teeth, va + (vb - va) * (b + 1) / teeth);
        }
        if (r < 1) active.push({ start: start, dir: dir, reach: Math.min(reach, len), va: va, vb: vb });
      }
      ctx.clip();
      ctx.drawImage(after, crop.sx, crop.sy, crop.sw, crop.sh, 0, 0, W, H);
      ctx.restore();
      // wet band: fresh paint reads darker for a short distance behind the brush, then dries
      ctx.save();
      ctx.globalCompositeOperation = 'source-atop';
      for (var k = 0; k < active.length; k++) {
        var a = active[k], fu = a.start + a.dir * a.reach, bu = fu - a.dir * len * 0.3;
        var g = cols ? ctx.createLinearGradient(0, fu, 0, bu) : ctx.createLinearGradient(fu, 0, bu, 0);
        g.addColorStop(0, 'rgba(40,24,8,' + (o.wet == null ? 0.22 : o.wet) + ')');
        g.addColorStop(1, 'rgba(40,24,8,0)');
        ctx.fillStyle = g;
        ctx.beginPath(); rect(fu, bu, a.va, a.vb); ctx.fill();
        front = { u: fu, v: (a.va + a.vb) / 2, dir: a.dir, size: a.vb - a.va };
      }
      ctx.restore();
      if (tool) {
        if (front && front.u >= 0 && front.u <= (cols ? H : W)) {
          var x = (cols ? front.v : front.u) / dpr, y = (cols ? front.u : front.v) / dpr;
          var size = clamp(front.size / dpr * 2.4, 34, 96);
          tool.style.setProperty('--k-tool-size', size + 'px');
          tool.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0) rotate(' + (cols ? (front.dir > 0 ? 90 : -90) : 0) + 'deg) scaleX(' + front.dir + ')';
          tool.classList.add('is-active');
        } else tool.classList.remove('is-active');
      }
    }

    s = KaurivoScroll.pin(root, render);   // adds the live class first, so fit() measures the live layout
    s.resize = fit;
    fit(); KaurivoScroll.draw(s);
    if (!after.complete) after.addEventListener('load', function () { fit(); KaurivoScroll.draw(s); });
  }

  [].forEach.call(document.querySelectorAll('[data-k-paint]'), init);
})();
