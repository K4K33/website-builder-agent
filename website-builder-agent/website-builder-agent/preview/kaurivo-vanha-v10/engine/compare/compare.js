/* Kaurivo engine – drag compare (module F). Any trade, the company's own BEFORE + AFTER photo.
   Direct drag anywhere on the image (mouse, pen, touch), keyboard on the handle (role=slider).
   AFTER is clipped with clip-path, never faded. Vertical page scrolling on phones keeps working
   (touch-action: pan-y). Without JS the two photos are shown side by side. */
(function () {
  'use strict';
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function init(root) {
    var handle = root.querySelector('.k-cmp__handle');
    if (!handle) return;
    var pEl = root.querySelector('script[data-k-params]'), params = {};
    try { params = pEl ? JSON.parse(pEl.textContent) : {}; } catch (e) { console.warn('[k-cmp] invalid params JSON', e); }
    var pos = clamp(params.start == null ? 0.5 : +params.start, 0, 1), dragging = false;
    var before = params.beforeLabel || 'ennen', after = params.afterLabel || 'jälkeen';

    function set(v) {
      pos = clamp(v, 0, 1);
      var pct = Math.round(pos * 1000) / 10;
      root.style.setProperty('--k-pos', pct + '%');
      handle.setAttribute('aria-valuenow', String(Math.round(pos * 100)));
      handle.setAttribute('aria-valuetext', before + ' ' + Math.round(pos * 100) + ' %, ' + after + ' ' + Math.round((1 - pos) * 100) + ' %');
    }
    function fromEvent(e) {
      var r = root.querySelector('.k-cmp__frame').getBoundingClientRect();
      set((e.clientX - r.left) / r.width);
    }
    var frame = root.querySelector('.k-cmp__frame');
    var start = null;   // touch: wait for a clear horizontal move before taking the gesture
    function begin(e) {
      dragging = true;
      root.classList.add('is-dragging');
      try { frame.setPointerCapture(e.pointerId); } catch (err) { /* pointer already gone */ }
      fromEvent(e);
      handle.focus({ preventScroll: true });
    }
    frame.addEventListener('pointerdown', function (e) {
      if (e.button > 0) return;
      if (e.pointerType === 'touch') start = { x: e.clientX, y: e.clientY, id: e.pointerId };
      else begin(e);
    });
    frame.addEventListener('pointermove', function (e) {
      if (dragging) { fromEvent(e); return; }
      if (!start || e.pointerId !== start.id) return;
      var dx = Math.abs(e.clientX - start.x), dy = Math.abs(e.clientY - start.y);
      if (dx > 6 && dx > dy) begin(e);
      else if (dy > 6) start = null;   // vertical: the browser scrolls the page
    });
    function end() { dragging = false; start = null; root.classList.remove('is-dragging'); }
    frame.addEventListener('pointerup', function (e) {
      if (start && !dragging) fromEvent(e);   // a tap without movement moves the handle there
      end();
    });
    frame.addEventListener('pointercancel', end);   // browser took the gesture (vertical scroll)
    handle.addEventListener('keydown', function (e) {
      var step = { ArrowLeft: -0.02, ArrowDown: -0.02, ArrowRight: 0.02, ArrowUp: 0.02, PageDown: -0.1, PageUp: 0.1 }[e.key];
      if (step != null) set(pos + step);
      else if (e.key === 'Home') set(0);
      else if (e.key === 'End') set(1);
      else return;
      e.preventDefault();
    });
    root.classList.add('k-cmp--live');
    set(pos);
  }
  [].forEach.call(document.querySelectorAll('[data-k-compare]'), init);
})();
