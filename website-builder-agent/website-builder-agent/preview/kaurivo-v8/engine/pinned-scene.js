/* Kaurivo scroll engine – pinned scene (module B).
   A sticky stage whose progress p = 0..1 follows the scroll position of its section.
   p eases toward the scroll target (frame-rate independent lerp), so wheel steps feel smooth
   without hijacking native scrolling. Content lives in the HTML; without JS or with
   prefers-reduced-motion the section is a normal, readable static layout.

   Public API:  KaurivoScroll.pin(root, render) -> scene   (used by other modules, e.g. stroke-reveal)
   Test hook:   window.__setP(p [, sceneIndex])
   Built-in:    [data-k-pin] sections get the camera scene (pan/zoom over one image + markers). */
(function () {
  'use strict';
  var reduce = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  var scenes = [], raf = 0, last = 0;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function smooth(t) { return t * t * (3 - 2 * t); }

  function readParams(root) {
    var el = root.querySelector('script[data-k-params]');
    if (!el) return {};
    try { return JSON.parse(el.textContent); } catch (e) { console.warn('[k-pin] invalid params JSON', e); return {}; }
  }

  function progress(root) {
    var r = root.getBoundingClientRect(), len = r.height - innerHeight;
    return len > 0 ? clamp(-r.top / len, 0, 1) : (r.top <= 0 ? 1 : 0);
  }

  function draw(s) {
    var p = s.p;
    for (var i = 0; i < s.steps.length; i++) {
      var st = s.steps[i], on = s.static || (p >= st.a && (p < st.b || st.b >= 1));
      if (on !== st.on) { st.on = on; st.el.classList.toggle('is-active', on); }
    }
    if (s.rail) s.rail.style.transform = 'scaleX(' + p.toFixed(4) + ')';
    if (s.render) s.render(p, s);
  }

  function tick(now) {
    var dt = last ? Math.min(64, now - last) : 16.7, moving = false;
    last = now;
    for (var i = 0; i < scenes.length; i++) {
      var s = scenes[i], d = s.target - s.p;
      if (Math.abs(d) < 1e-4) { if (s.p !== s.target) { s.p = s.target; draw(s); } continue; }
      s.p += d * (1 - Math.pow(1 - s.ease, dt / 16.7));
      moving = true;
      draw(s);
    }
    raf = moving ? requestAnimationFrame(tick) : 0;
    if (!moving) last = 0;
  }

  function kick() {
    for (var i = 0; i < scenes.length; i++) scenes[i].target = progress(scenes[i].root);
    if (!raf) raf = requestAnimationFrame(tick);
  }

  function pin(root, render) {
    var params = readParams(root);
    var s = {
      root: root, params: params, render: render, static: reduce, resize: null,
      p: 0, target: 0, ease: clamp(+params.ease || 0.12, 0.02, 1),
      rail: root.querySelector('.k-pin__rail'),
      steps: [].map.call(root.querySelectorAll('[data-k-at]'), function (el) {
        var r = el.getAttribute('data-k-at').split(',').map(Number);
        return { el: el, a: r[0] || 0, b: r[1] == null ? 1 : r[1], on: null };
      })
    };
    if (params.length) root.style.setProperty('--k-pin-length', params.length);
    root.classList.add(reduce ? 'k-pin--static' : 'k-pin--live');
    if (reduce) { s.p = s.target = 1; draw(s); return s; }
    scenes.push(s);
    s.p = s.target = progress(root);
    draw(s);
    return s;
  }

  addEventListener('scroll', kick, { passive: true });
  addEventListener('resize', function () {
    for (var i = 0; i < scenes.length; i++) { if (scenes[i].resize) scenes[i].resize(); draw(scenes[i]); }
    kick();
  });

  /* ---- Built-in camera scene: pan/zoom over one image, markers follow the image ---- */
  function cameraScene(root) {
    var stage = root.querySelector('.k-pin__stage'), media = root.querySelector('.k-pin__media');
    var img = media && media.querySelector('img');
    var marks = [].slice.call(root.querySelectorAll('.k-pin__mark'));
    var box = null;
    marks.forEach(function (m) {   // static/no-JS position: percentages over the image
      m.style.left = (+m.getAttribute('data-k-x') * 100) + '%';
      m.style.top = (+m.getAttribute('data-k-y') * 100) + '%';
    });
    function size(s) {
      var r = stage.getBoundingClientRect();
      var a = (img && img.naturalWidth) ? img.naturalWidth / img.naturalHeight : (+s.params.aspect || 1.6);
      var mw = Math.max(r.width, r.height * a);
      box = { W: r.width, H: r.height, mw: mw, mh: mw / a };
      media.style.width = mw + 'px';
      media.style.height = box.mh + 'px';
    }
    function render(p, s) {
      if (s.static || !media) return;
      if (!box) size(s);
      var kf = s.params.camera && s.params.camera.length ? s.params.camera : [{ at: 0, x: 0.5, y: 0.5, zoom: 1 }];
      var k = 0;
      while (k < kf.length - 1 && p > kf[k + 1].at) k++;
      var A = kf[k], B = kf[Math.min(k + 1, kf.length - 1)];
      var t = B.at > A.at ? smooth(clamp((p - A.at) / (B.at - A.at), 0, 1)) : 0;
      var x = A.x + (B.x - A.x) * t, y = A.y + (B.y - A.y) * t, z = A.zoom + (B.zoom - A.zoom) * t;
      // Never magnify past the source's real pixels (default 1.25x upscale): a soft photo is worse than a smaller zoom.
      if (img && img.naturalWidth) z = Math.min(z, Math.max(1, img.naturalWidth * (+s.params.maxUpscale || 1.25) / box.mw));
      var mobile = box.W < 720;
      var anc = (mobile ? s.params.anchorMobile : s.params.anchor) || (mobile ? [0.5, 0.36] : [0.62, 0.45]);
      var tx = clamp(box.W * anc[0] - x * box.mw * z, box.W - box.mw * z, 0);
      var ty = clamp(box.H * anc[1] - y * box.mh * z, box.H - box.mh * z, 0);
      media.style.transform = 'translate3d(' + tx.toFixed(1) + 'px,' + ty.toFixed(1) + 'px,0) scale(' + z.toFixed(4) + ')';
      for (var i = 0; i < marks.length; i++) {
        var m = marks[i], mx = tx + m.getAttribute('data-k-x') * box.mw * z, label = m.firstElementChild;
        if (label && m._lw == null) m._lw = label.offsetWidth;
        m.style.left = m.style.top = '0';
        m.style.transform = 'translate3d(' + mx.toFixed(1) + 'px,' + (ty + m.getAttribute('data-k-y') * box.mh * z).toFixed(1) + 'px,0)';
        // keep the label on screen: flip to the left when it would run past the right edge (and vice versa)
        var lw = m._lw || 0, fitR = mx + 18 + lw <= box.W - 8, fitL = mx - 18 - lw >= 8, pref = m.getAttribute('data-k-pref') || 'right';
        var side = (pref === 'left' ? fitL : fitR) ? pref : fitR ? 'right' : fitL ? 'left' : 'above';
        m.setAttribute('data-k-side', side);
        if (side === 'above') m.style.setProperty('--k-shift', clamp(-lw / 2, 8 - mx, box.W - 8 - mx - lw).toFixed(1) + 'px');
      }
    }
    var s = pin(root, render);
    s.resize = function () { size(s); marks.forEach(function (m) { m._lw = null; }); };   // fonts/rotation change label widths
    if (img && !img.complete) img.addEventListener('load', function () { size(s); draw(s); });
    return s;
  }

  window.KaurivoScroll = { pin: pin, scenes: scenes, draw: draw };
  window.__setP = function (p, idx) {
    for (var i = 0; i < scenes.length; i++) {
      if (idx == null || idx === i) { scenes[i].p = scenes[i].target = clamp(p, 0, 1); draw(scenes[i]); }
    }
  };
  [].forEach.call(document.querySelectorAll('[data-k-pin]'), cameraScene);
})();
