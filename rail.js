/*
 * HELIOS rail — vanilla port of the curved 3D clothing rail (Rail3D) from the Daily Reminder site.
 *
 *  - Every garment sits on a ring of radius R, facing outward. The ring rotates (offset, measured in
 *    "slots") so pieces glide around the curve. Desktop: camera below the rail (ends bend down);
 *    phone: camera above (ends curve up).
 *  - Drag velocity feeds a spring that swings the garments on their hooks.
 *  - Tap a piece -> the rail turns until it is centred. Tap the centred piece -> it turns to show its
 *    back; tap again -> opens the product.
 *  - The rail bar is one smooth SVG shape traced from invisible 3D probes (no seams).
 *  - Garment photos can have any framing: the visible pixels are measured and the piece is hung by its top.
 */
(function () {
'use strict';
var MIN_SLOTS = 12, FADE_START = 56, FADE_END = 80, RAIL_ARC = 86, RAIL_FADE_FROM = 60, PROBE_STEP = 1.25;
var HOOK_Y = 0.0, IMAGE_RATIO = 455 / 360, TOP = 0.085;
var FINISHES = {
  copper: [['#f6dcc6',0],['#dca07a',30],['#a8653e',62],['#c9875c',82],['#6b3b20',100]],
  black:  [['#6b6d72',0],['#3a3b3f',30],['#17181a',62],['#2b2c30',82],['#0c0c0d',100]],
  silver: [['#ffffff',0],['#dcdde2',30],['#a3a6ad',62],['#c9cbd0',82],['#8b8e95',100]]
};
function bands(finish, n) {
  var st = (FINISHES[finish] || FINISHES.copper).map(function (s) { return { c: s[0], p: s[1] / 100 }; });
  var rgb = function (h) { return [1, 3, 5].map(function (i) { return parseInt(h.slice(i, i + 2), 16); }); };
  var out = [];
  for (var k = 0; k < n; k++) {
    var f = (k + 0.5) / n, i = 0;
    while (i < st.length - 2 && f > st[i + 1].p) i++;
    var a = st[i], b = st[i + 1], u = Math.min(1, Math.max(0, (f - a.p) / (b.p - a.p)));
    var ca = rgb(a.c), cb = rgb(b.c);
    out.push('rgb(' + ca.map(function (v, j) { return Math.round(v + (cb[j] - v) * u); }).join(',') + ')');
  }
  return out;
}
function geoFor(w) {
  if (w < 600) return { R: 430, step: 27, gw: Math.min(178, w * 0.44), perspective: 820, phone: true, origin: '50% -240%' };
  if (w < 1000) return { R: 640, step: 21, gw: 220, perspective: 1200, phone: false, origin: '50% 92%' };
  return { R: 900, step: 18.5, gw: 268, perspective: 1600, phone: false, origin: '50% 92%' };
}
var mod = function (n, m) { return ((n % m) + m) % m; };
var ringDelta = function (d, n) { return mod(d + n / 2, n) - n / 2; };
var fadeFor = function (deg) { var a = Math.abs(deg); if (a <= FADE_START) return 1; if (a >= FADE_END) return 0; return 1 - (a - FADE_START) / (FADE_END - FADE_START); };
var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
var SVGNS = 'http://www.w3.org/2000/svg';

/* ---- measure the visible pixels of a (transparent) photo and place it in its box ---- */
var boxCache = {};
function measure(img) {
  var key = img.currentSrc || img.src;
  if (boxCache[key]) return boxCache[key];
  var b = { x0: 0, y0: 0, x1: 1, y1: 1 };
  try {
    var W = 64, H = Math.max(1, Math.round(64 * img.naturalHeight / Math.max(1, img.naturalWidth)));
    var c = document.createElement('canvas'); c.width = W; c.height = H;
    var g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0, W, H);
    var d = g.getImageData(0, 0, W, H).data, x0 = W, y0 = H, x1 = -1, y1 = -1;
    for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3] > 40) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 >= 0) b = { x0: x0 / W, y0: y0 / H, x1: (x1 + 1) / W, y1: (y1 + 1) / H };
    b.opaque = (x0 === 0 && y0 === 0 && x1 === W - 1 && y1 === H - 1 && d[3] > 250);
  } catch (e) { /* cross-origin: leave as is */ }
  boxCache[key] = b; return b;
}
/* opts: top (fraction of box height where the piece starts, or 'center'), maxW, maxH (fractions), ratio (box h/w) */
function fit(img, opts) {
  var apply = function () {
    var b = measure(img), ratio = opts.ratio;
    var nw = img.naturalWidth, nh = img.naturalHeight; if (!nw) return;
    var bw = (b.x1 - b.x0) * nw, bh = (b.y1 - b.y0) * nh;
    var s = Math.min(opts.maxW * 100 / bw, opts.maxH * ratio * 100 / bh); // box-width-% per natural px
    var w = nw * s, h = nh * s;                          // in % of box width
    var left = 50 - (b.x0 * nw + bw / 2) * s;
    var topUnits = opts.top === 'center' ? (ratio * 100 - bh * s) / 2 : opts.top * ratio * 100;
    var top = topUnits - b.y0 * nh * s;
    img.style.cssText = 'position:absolute;right:auto;bottom:auto;width:' + w.toFixed(3) + '%;left:' + left.toFixed(3) + '%;top:' + (top / ratio).toFixed(3) + '%;height:auto;max-width:none';
    /* bottom of the visible garment, as a fraction of the container height, for the floor shadow */
    img.style.setProperty('--gbot', ((topUnits + bh * s) / (ratio * 100)).toFixed(4));
    img.classList.toggle('is-photo', !!b.opaque);
    img.classList.add('is-fit');
  };
  if (img.complete && img.naturalWidth) apply(); else img.addEventListener('load', apply, { once: true });
}
/* PNG missing -> fall back to the original JPG photo */
function withFallback(img, fallback) {
  img.addEventListener('error', function onErr() { img.removeEventListener('error', onErr); if (fallback && img.src.indexOf(fallback) < 0) img.src = fallback; });
}

var HOOK = '<svg class="g3d-hook" viewBox="0 0 40 40" aria-hidden="true"><path d="M20 40V27M20 27c0-4 8-5 8-12 0-5-4-8-8-8s-8 3-8 7"/><circle cx="20" cy="27" r="1.6"/></svg>';

function Rail(root, products, o) {
  o = o || {};
  var P = products.length; if (!P) return;
  var S = P * Math.max(1, Math.ceil(MIN_SLOTS / P));
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover:hover) and (pointer:fine)').matches;
  var geo = geoFor(window.innerWidth), gh, chord;

  root.innerHTML = '';
  var wrap = document.createElement('div'); wrap.className = 'rail3d'; wrap.dir = 'ltr';
  var stage = document.createElement('div'); stage.className = 'rail3d-stage'; stage.tabIndex = 0;
  stage.setAttribute('role', 'region'); stage.setAttribute('aria-roledescription', 'carousel'); stage.setAttribute('aria-label', 'Clothing rail');
  var ring = document.createElement('div'); ring.className = 'rail3d-ring';
  var svg = document.createElementNS(SVGNS, 'svg'); svg.setAttribute('class', 'rail3d-bar'); svg.setAttribute('aria-hidden', 'true');
  stage.appendChild(svg); stage.appendChild(ring); wrap.appendChild(stage); root.appendChild(wrap);

  var probeA = []; for (var a = -RAIL_ARC; a <= RAIL_ARC + 0.01; a += PROBE_STEP) probeA.push(a);
  var probes = probeA.map(function () { var s = document.createElement('span'); s.className = 'rail3d-probe'; ring.appendChild(s); return s; });

  var items = [];
  for (var slot = 0; slot < S; slot++) {
    var p = products[slot % P];
    var g = document.createElement('div'); g.className = 'g3d'; g.dataset.slot = slot;
    g.innerHTML = '<div class="g3d-swing"><button type="button" class="g3d-turn" tabindex="-1" aria-label="' + p.name + '">' +
      '<span class="g3d-glow-wrap" aria-hidden="true"><span class="g3d-glow"></span></span><span class="g3d-floor" aria-hidden="true"></span>' + (o.hanger !== false ? HOOK : '') +
      '<span class="g3d-face is-on" data-face="0"><img alt="" draggable="false" decoding="async"></span>' +
      '<span class="g3d-face" data-face="1"><img alt="" draggable="false" decoding="async" loading="lazy"></span>' +
      '</button></div>';
    ring.appendChild(g);
    var imgs = g.querySelectorAll('img');
    withFallback(imgs[0], p.frontPhoto); withFallback(imgs[1], p.backPhoto);
    imgs[0].src = p.front; imgs[1].src = p.back;
    items.push({ el: g, swing: g.firstChild, turn: g.querySelector('.g3d-turn'), glow: g.querySelector('.g3d-glow-wrap'), faces: g.querySelectorAll('.g3d-face'), imgs: imgs, k: 0.8 + ((slot * 37) % 10) / 22, shown: true });
  }

  function layout() {
    geo = geoFor(window.innerWidth);
    gh = geo.gw * IMAGE_RATIO;
    chord = 2 * geo.R * Math.sin((geo.step * Math.PI) / 360);
    stage.style.perspective = geo.perspective + 'px';
    stage.style.perspectiveOrigin = geo.origin;
    stage.style.height = (gh + 70) + 'px';
    ring.style.transform = 'translateZ(' + (-geo.R) + 'px)';
    probes.forEach(function (s, i) { s.style.transform = 'rotateY(' + probeA[i] + 'deg) translateZ(' + (geo.R - 2) + 'px)'; });
    items.forEach(function (it) {
      it.el.style.width = geo.gw + 'px'; it.el.style.marginLeft = (-geo.gw / 2) + 'px'; it.el.style.top = (-HOOK_Y * gh) + 'px';
      it.turn.style.height = gh + 'px';
      Array.prototype.forEach.call(it.imgs, function (im) { fit(im, { top: TOP, maxW: 0.96, maxH: 0.9, ratio: IMAGE_RATIO }); });
    });
    render(true);
    drawBar();
  }

  function drawBar() {
    var sr = stage.getBoundingClientRect(), pts = [];
    probes.forEach(function (el, i) { var r = el.getBoundingClientRect(); pts.push({ a: probeA[i], x: r.left + r.width / 2 - (sr.left + sr.width / 2), y: r.top + r.height / 2 - sr.top, h: r.height }); });
    var n = pts.length; if (n < 2) return;
    var xe = Math.max.apply(null, pts.map(function (q) { return Math.abs(q.x); }));
    var yMin = Math.min.apply(null, pts.map(function (q) { return q.y - q.h; })) - 24;
    var yMax = Math.max.apply(null, pts.map(function (q) { return q.y + q.h; })) + 24;
    var W = 2 * xe + 80;
    var edge = function (frac) { return pts.map(function (q) { return [q.x, q.y - q.h / 2 + q.h * frac]; }); };
    var fadeX = function (sign) { var q = pts.filter(function (q) { return Math.sign(q.a) === sign && Math.abs(q.a) >= RAIL_FADE_FROM; })[0] || pts[sign > 0 ? n - 1 : 0]; return q.x; };
    var fl = fadeX(-1), fr = fadeX(1), id = 'hr' + Math.random().toString(36).slice(2, 7);
    svg.setAttribute('width', W); svg.setAttribute('height', yMax - yMin);
    svg.setAttribute('viewBox', (-W / 2) + ' ' + yMin + ' ' + W + ' ' + (yMax - yMin));
    svg.style.marginLeft = (-W / 2) + 'px'; svg.style.top = yMin + 'px';
    var bs = bands(o.finish || 'copper', 14), paths = '';
    bs.forEach(function (color, k) {
      var top = edge(k / bs.length), bot = edge((k + 1) / bs.length).reverse().map(function (q) { return [q[0], q[1] + 0.6]; });
      var f = function (arr) { return arr.map(function (q) { return q[0].toFixed(2) + ' ' + q[1].toFixed(2); }).join('L'); };
      paths += '<path d="M' + f(top) + 'L' + f(bot) + 'Z" fill="' + color + '"/>';
    });
    svg.innerHTML = '<defs><linearGradient id="' + id + 'f" gradientUnits="userSpaceOnUse" x1="' + (-xe) + '" y1="0" x2="' + xe + '" y2="0">' +
      '<stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="' + Math.max(0.01, (fl + xe) / (2 * xe)) + '" stop-color="#fff" stop-opacity="1"/>' +
      '<stop offset="' + Math.min(0.99, (fr + xe) / (2 * xe)) + '" stop-color="#fff" stop-opacity="1"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>' +
      '<mask id="' + id + 'm" maskUnits="userSpaceOnUse" x="' + (-W / 2) + '" y="' + yMin + '" width="' + W + '" height="' + (yMax - yMin) + '">' +
      '<rect x="' + (-xe) + '" y="' + yMin + '" width="' + (2 * xe) + '" height="' + (yMax - yMin) + '" fill="url(#' + id + 'f)"/></mask></defs>' +
      '<g mask="url(#' + id + 'm)">' + paths + '</g>';
  }

  /* ---- motion state: offset with spring / tween / drag, swing spring ---- */
  var off = reduce ? 0 : -3.4, vel = 0, mode = 'idle', target = 0, tw = null;
  var sw = 0, sv = 0, active = -1, faceStage = 0, last = performance.now(), running = false, visible = true;

  function settleTo(t, vHint) { mode = 'spring'; target = t; if (vHint != null) vel = vHint; if (reduce) { off = t; vel = 0; mode = 'idle'; } kick(); }
  function goToSlot(s) { settleTo(Math.round(off + ringDelta(s - off, S))); }
  function goToProduct(i) { var best = i, bd = 1e9; for (var s = i; s < S; s += P) { var d = Math.abs(ringDelta(s - off, S)); if (d < bd) { bd = d; best = s; } } goToSlot(best); }
  function step(dir) { settleTo(Math.round(mode === 'spring' ? target : off) + dir); }

  function setFace(it, st) {
    Array.prototype.forEach.call(it.faces, function (f, i) { f.classList.toggle('is-on', i === st); f.classList.toggle('is-before', i < st); });
  }

  function render(force) {
    var s = sw;
    items.forEach(function (it, slot) {
      var ang = ringDelta(slot - off, S) * geo.step, op = fadeFor(ang);
      if (op < 0.01) { if (it.shown) { it.el.style.display = 'none'; it.shown = false; } return; }
      if (!it.shown) { it.el.style.display = 'block'; it.shown = true; }
      it.el.style.transform = 'rotateY(' + ang.toFixed(3) + 'deg) translateZ(' + geo.R + 'px)';
      it.turn.style.opacity = op.toFixed(3);
      it.glow.style.opacity = Math.max(0, 1 - Math.abs(ang) / (geo.step * 0.6)).toFixed(3);
      it.swing.style.transform = reduce ? '' : 'rotateZ(' + (s * it.k).toFixed(3) + 'deg)';
    });
    var a = mod(Math.round(off), S);
    if (a !== active || force) {
      if (a !== active && active >= 0) { setFace(items[active], 0); items[active].el.classList.remove('is-active'); items[active].turn.tabIndex = -1; }
      if (a !== active) { faceStage = 0; }
      active = a; items[a].el.classList.add('is-active'); items[a].turn.tabIndex = 0;
      if (o.onActive) o.onActive(a % P, faceStage);
    }
  }

  function tick(now) {
    var dt = Math.min(0.034, (now - last) / 1000); last = now;
    var prev = off;
    if (mode === 'tween') {
      var t = clamp((now - tw.start) / tw.dur, 0, 1), e = 1 - Math.pow(1 - t, 4);
      off = tw.from + (tw.to - tw.from) * e;
      if (t >= 1) { mode = 'idle'; off = tw.to; }
      vel = dt > 0 ? (off - prev) / dt : 0;
    } else if (mode === 'spring') {
      var n = 4, h = dt / n;
      for (var i = 0; i < n; i++) { var acc = -120 * (off - target) - 22 * vel; vel += acc * h; off += vel * h; }
      if (Math.abs(off - target) < 0.0005 && Math.abs(vel) < 0.01) { off = target; vel = 0; mode = 'idle'; }
    } else if (mode === 'idle') { vel = 0; }
    // swing spring (velocity in slots/s -> degrees)
    var stgt = clamp(-vel * 3.2, -16, 16);
    for (var j = 0; j < 4; j++) { var sa = (-90 * (sw - stgt) - 5 * sv) / 0.9; sv += sa * dt / 4; sw += sv * dt / 4; }
    render(false);
    var moving = mode !== 'idle' || Math.abs(sw) > 0.02 || Math.abs(sv) > 0.02;
    if (moving && visible) requestAnimationFrame(tick); else { running = false; if (!moving) { sw = 0; sv = 0; render(false); } }
  }
  function kick() { if (!running) { running = true; last = performance.now(); requestAnimationFrame(tick); } }

  /* ---- tapping & dragging (a tap is decided on pointer-up, using the piece under the finger at pointer-down) ---- */
  var drag = null, tapSlot = null, samples = [];
  function onTap(slot) {
    if (slot !== active) { goToSlot(slot); return; }
    if (Math.abs(off - Math.round(off)) > 0.02) settleTo(Math.round(off));
    var it = items[slot];
    if (faceStage === 0) { faceStage = 1; setFace(it, 1); if (o.onActive) o.onActive(slot % P, 1); return; }
    faceStage = 0; setFace(it, 0); if (o.onActive) o.onActive(slot % P, 0);
    if (o.onOpen) o.onOpen(slot % P);
  }
  stage.addEventListener('pointerdown', function (e) {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    mode = mode === 'tween' ? 'idle' : mode; if (mode === 'spring') mode = 'idle';
    drag = { x: e.clientX, moved: 0, id: e.pointerId, cap: false, thr: e.pointerType === 'mouse' ? 6 : 12 };
    samples = [{ t: performance.now(), o: off }];
    var g = e.target.closest ? e.target.closest('[data-slot]') : null; tapSlot = g ? Number(g.dataset.slot) : null;
  });
  stage.addEventListener('pointermove', function (e) {
    var d = drag; if (!d || d.id !== e.pointerId) return;
    var dx = e.clientX - d.x; d.x = e.clientX; d.moved += Math.abs(dx);
    if (d.moved <= d.thr) return;
    if (!d.cap) { d.cap = true; try { stage.setPointerCapture(e.pointerId); } catch (er) {} }
    off -= dx / chord; mode = 'drag';
    var now = performance.now(); samples.push({ t: now, o: off }); while (samples.length > 2 && now - samples[0].t > 100) samples.shift();
    var s0 = samples[0], dtt = (now - s0.t) / 1000; vel = dtt > 0 ? (off - s0.o) / dtt : 0;
    kick();
  });
  function up(e) {
    var d = drag; if (!d || d.id !== e.pointerId) return; drag = null;
    if (d.moved > d.thr) {
      var v = vel, fling = clamp(v * 0.28, -5, 5);
      settleTo(Math.round(off + fling), v);
    } else if (tapSlot != null && e.type === 'pointerup') { onTap(tapSlot); }
    else settleTo(Math.round(off));
    tapSlot = null;
  }
  stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
  var wheelT;
  stage.addEventListener('wheel', function (e) {
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
    e.preventDefault(); mode = 'drag'; off += e.deltaX / chord / 1.4; vel = e.deltaX / chord * 20; kick();
    clearTimeout(wheelT); wheelT = setTimeout(function () { settleTo(Math.round(off)); }, 120);
  }, { passive: false });
  stage.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onTap(active); }
  });
  stage.addEventListener('click', function (e) { e.preventDefault(); });

  new IntersectionObserver(function (en) { visible = en[0].isIntersecting; if (visible) kick(); }).observe(stage);
  var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(layout, 120); });

  layout();
  return {
    start: function () { if (reduce) return; tw = { from: off, to: 0, start: performance.now() + 150, dur: 1800 }; mode = 'tween'; kick(); },
    step: step, goToProduct: goToProduct,
    flipActive: function () { onTap(active); }
  };
}
window.HeliosRail = Rail;
window.HeliosFit = fit;
window.HeliosFallback = withFallback;
})();
