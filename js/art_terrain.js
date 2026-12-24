/* Crown & Coin - art_terrain.js
 * Owner: the painted ground for the angled view. Paints every tile (top face,
 * cliffs, banks, roads, sand, stone, water, bridges) once into the 2x terrain
 * cache, and draws the moving water (wave crests, ripples, shore foam, sun
 * sparkle) live over the cache each frame. All art is drawn in code.
 */
(function (CC) {
  'use strict';

  var iso = CC.iso, T = CC.T, TAU = Math.PI * 2;
  var HW = 32, HH = 16, SCALE = 2;
  var SEA = '#27566f';

  // ---------- deterministic noise ----------
  function hash(x, y) {
    var h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263)) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vnoise(x, y, seed) {
    var ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
    fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
    var s = (seed | 0) * 131;
    var a = hash(ix + s, iy), b = hash(ix + 1 + s, iy), c = hash(ix + s, iy + 1), d = hash(ix + 1 + s, iy + 1);
    var top = a + (b - a) * fx, bot = c + (d - c) * fx;
    return top + (bot - top) * fy;
  }
  function clamp01(v) { return v < 0 ? 0 : (v > 1 ? 1 : v); }

  // ---------- colour helpers (hex or rgb() strings in, rgb() out) ----------
  function rgbOf(s) {
    if (s.charAt(0) === '#') {
      var n = parseInt(s.slice(1), 16);
      return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    var m = s.match(/\d+/g);
    return [+m[0], +m[1], +m[2]];
  }
  function mix(c1, c2, t) {
    if (t <= 0.004) return c1;
    if (t >= 0.996) return c2;
    var a = rgbOf(c1), b = rgbOf(c2);
    return 'rgb(' + Math.round(a[0] + (b[0] - a[0]) * t) + ',' + Math.round(a[1] + (b[1] - a[1]) * t) + ',' + Math.round(a[2] + (b[2] - a[2]) * t) + ')';
  }

  // ---------- palette (soft light from the upper left) ----------
  var G_LOW = '#6c9450', G_MID = '#7ea65b', G_HI = '#8eb465', G_WORN = '#a59c68', G_FOREST = '#5c8546';
  var S_LOW = '#d8c18b', S_HI = '#ecd9a6';
  var FLOWERS = ['#f7f1da', '#f4d75f', '#efa9b8', '#a9c0ee', '#f0e7c4'];

  // ---------- projection helpers ----------
  function P(x, y, z) { return [iso.bx(x, y), iso.by(x, y, z)]; }
  function tileAt(w, x, y) { if (x < 0 || y < 0 || x >= w.w || y >= w.h) return -1; return w.tiles[y * w.w + x]; }
  function nElev(w, x, y) { if (x < 0 || y < 0 || x >= w.w || y >= w.h) return 0; return w.elev[y * w.w + x]; }
  function isRoadLike(t) { return t === T.ROAD || t === T.BRIDGE; }
  // detailed painters that live in js/art_terrain_detail.js
  function det() { return (CC.ground && CC.ground.d) || {}; }

  // ============================================================ DEPTH MAP
  // 0 land, 1 water next to land, 2 water two tiles out, 3 deep water.
  function depthMap(w) {
    var W = w.w, H = w.h, tiles = w.tiles, N = W * H, d = new Uint8Array(N), q = new Int32Array(N), qh = 0, qt = 0, i, x, y;
    for (i = 0; i < N; i++) d[i] = tiles[i] === T.WATER ? 9 : 0;
    for (y = 0; y < H; y++) for (x = 0; x < W; x++) {
      i = y * W + x;
      if (tiles[i] !== T.WATER) continue;
      if ((x > 0 && tiles[i - 1] !== T.WATER) || (x < W - 1 && tiles[i + 1] !== T.WATER) ||
          (y > 0 && tiles[i - W] !== T.WATER) || (y < H - 1 && tiles[i + W] !== T.WATER)) { d[i] = 1; q[qt++] = i; }
    }
    while (qh < qt) {
      var u = q[qh++], ux = u % W, uy = (u / W) | 0, nd = d[u] + 1;
      if (nd > 2) continue;
      var nb = [ux > 0 ? u - 1 : -1, ux < W - 1 ? u + 1 : -1, uy > 0 ? u - W : -1, uy < H - 1 ? u + W : -1];
      for (i = 0; i < 4; i++) {
        var v = nb[i];
        if (v >= 0 && tiles[v] === T.WATER && d[v] > nd) { d[v] = nd; q[qt++] = v; }
      }
    }
    for (i = 0; i < N; i++) if (tiles[i] === T.WATER && d[i] === 9) d[i] = 3;
    return d;
  }

  // ============================================================ PAINT (once, at 2x)
  function paint(c, w) {
    var W = w.w, H = w.h, tiles = w.tiles, elev = w.elev, i, x, y, d;
    var depth = depthMap(w);
    c.save();
    c.lineJoin = 'round'; c.lineCap = 'round';
    c.fillStyle = SEA;
    c.fillRect(0, 0, iso.cw, iso.ch);
    seaBase(c);
    for (d = 0; d < W + H - 1; d++) {
      var xa = Math.max(0, d - (H - 1)), xb = Math.min(W - 1, d);
      for (x = xa; x <= xb; x++) {
        y = d - x;
        i = y * W + x;
        drawTile(c, w, x, y, i, tiles[i], elev[i], depth);
      }
    }
    c.restore();
  }

  // Soft tone patches and long lazy swells on the open sea (sits under every tile).
  function seaBase(c) {
    var W = iso.cw, H = iso.ch, i;
    for (i = 0; i < 30; i++) {
      var px = hash(i, 3) * W, py = hash(i, 7) * H, rx = 120 + hash(i, 11) * 200;
      c.fillStyle = i % 2 ? 'rgba(92,164,192,.065)' : 'rgba(14,44,66,.09)';
      c.beginPath(); c.ellipse(px, py, rx, rx * 0.45, 0, 0, TAU); c.fill();
    }
    c.strokeStyle = 'rgba(214,238,248,.11)'; c.lineWidth = 2.2;
    for (i = 0; i < 54; i++) {
      var sx = hash(i, 21) * W, sy = hash(i, 29) * H, len = 34 + hash(i, 31) * 60;
      c.beginPath(); c.moveTo(sx - len, sy); c.quadraticCurveTo(sx, sy - 5, sx + len, sy + 2); c.stroke();
    }
  }

  // ---------- tile dispatch ----------
  function drawTile(c, w, x, y, i, t, e, depth) {
    var eX = nElev(w, x + 1, y), eY = nElev(w, x, y + 1);
    var tX = tileAt(w, x + 1, y), tY = tileAt(w, x, y + 1), tMx = tileAt(w, x - 1, y), tMy = tileAt(w, x, y - 1);
    var A = P(x, y, e), B = P(x + 1, y, e), C = P(x + 1, y + 1, e), D = P(x, y + 1, e);
    if (t !== T.WATER) {
      if (e > eY) det().face(c, D[0], D[1], C[0], C[1], e - eY, true, t, x, y, 0);
      if (e > eX) det().face(c, C[0], C[1], B[0], B[1], e - eX, false, t, x, y, 1);
    }
    if (t === T.WATER) { det().waterTop(c, x, y, depth, A, B, C, D, tX, tY, tMx, tMy); return; }
    if (t === T.BRIDGE) { det().bridgeTop(c, x, y, e, A, B, C, D, tX, tY, tMx, tMy); return; }
    if (t === T.SAND) { sandTop(c, x, y, e, A, B, C, D, tX, tY, tMx, tMy); return; }
    if (t === T.STONE) { stoneTop(c, x, y, e, A, B, C, D); return; }
    if (t === T.GOLD) { goldTop(c, x, y, e, A, B, C, D); return; }
    // grass, forest and road share the grass top as their base
    var isForest = (t === T.FOREST);
    fillTop(c, A, B, C, D, grassBase(x, y, isForest));
    grassBlotch(c, x, y, A, B, C, D);
    grassDetail(c, x, y, e, isForest);
    if (t === T.ROAD) det().roadTop(c, x, y, e, A, B, C, D, tX, tY, tMx, tMy);
    if (e > eY) rim(c, D, C);
    if (e > eX) rim(c, C, B);
  }

  // ---------- top faces ----------
  function fillTop(c, A, B, C, D, col) {
    c.beginPath(); c.moveTo(A[0], A[1]); c.lineTo(B[0], B[1]); c.lineTo(C[0], C[1]); c.lineTo(D[0], D[1]); c.closePath();
    c.fillStyle = col; c.fill();
    c.strokeStyle = col; c.lineWidth = 0.8; c.stroke();      // hides seams between neighbours
  }
  function rim(c, p, q) {
    c.strokeStyle = 'rgba(255,255,240,.16)'; c.lineWidth = 1.1;
    c.beginPath(); c.moveTo(p[0], p[1] + 0.8); c.lineTo(q[0], q[1] + 0.8); c.stroke();
  }

  // ---------- grass ----------
  function grassBase(x, y, forest) {
    var n = vnoise(x * 0.26, y * 0.26, 11);
    var j = (hash(x + 5, y - 3) - 0.5) * 0.055;
    var k = clamp01(n + j);
    var col = k < 0.5 ? mix(G_LOW, G_MID, k * 2) : mix(G_MID, G_HI, (k - 0.5) * 2);
    if (forest) col = mix(col, G_FOREST, clamp01(0.6 + j));
    var wn = vnoise(x * 0.21 + 7, y * 0.21 - 3, 23);
    wn = clamp01((wn - 0.56) / 0.24);
    if (wn > 0) col = mix(col, G_WORN, wn * 0.5);
    return col;
  }
  // Soft light/dark patch that crosses tile edges, so the field does not look gridded.
  function grassBlotch(c, x, y, A, B, C, D) {
    var h0 = hash(x * 2 + 1, y * 2 + 9), h1 = hash(x * 5 + 3, y * 4 + 2);
    var cx = (A[0] + C[0]) / 2 + (h0 - 0.5) * 22, cy = (A[1] + C[1]) / 2 + (h1 - 0.5) * 9;
    c.fillStyle = h0 < 0.5 ? 'rgba(244,250,196,.055)' : 'rgba(28,56,28,.055)';
    c.beginPath(); c.ellipse(cx, cy, 17 + h0 * 11, 7.5 + h1 * 4, (h0 - 0.5) * 0.35, 0, TAU); c.fill();
  }
  function tuft(c, px, py, e, dark, light, len) {
    var bx = iso.bx(px, py), by = iso.by(px, py, e);
    c.lineWidth = 0.75; c.strokeStyle = dark;
    c.beginPath(); c.moveTo(bx - 1.5, by); c.lineTo(bx - 2.4, by - len * 0.8); c.moveTo(bx + 1.5, by); c.lineTo(bx + 2.4, by - len * 0.7); c.stroke();
    c.strokeStyle = light;
    c.beginPath(); c.moveTo(bx, by + 0.3); c.lineTo(bx + 0.4, by - len); c.stroke();
  }
  function grassDetail(c, x, y, e, forest) {
    var k, rx, ry, rl, px, py;
    for (k = 0; k < 3; k++) {
      rx = hash(x * 19 + k * 7 + 1, y * 23 + k * 3 + 5); ry = hash(x * 29 + k * 5 + 2, y * 17 + k * 11 + 8);
      rl = hash(x * 13 + k, y * 31 + k);
      px = x + 0.12 + rx * 0.76; py = y + 0.12 + ry * 0.76;
      tuft(c, px, py, e, rl < 0.5 ? 'rgba(54,90,44,.5)' : 'rgba(64,100,50,.45)', rl < 0.5 ? 'rgba(172,202,126,.46)' : 'rgba(140,176,102,.42)', 2.6 + rl * 2.2);
    }
    if (forest) {
      // leaf litter on the forest floor
      for (k = 0; k < 3; k++) {
        rx = x + 0.2 + hash(x * 7 + k * 5, y * 11 + k * 3) * 0.6; ry = y + 0.2 + hash(x * 3 + k * 7, y * 13 + k) * 0.6;
        c.fillStyle = k === 0 ? 'rgba(122,104,62,.42)' : 'rgba(86,72,44,.34)';
        c.beginPath(); c.arc(iso.bx(rx, ry), iso.by(rx, ry, e), 1.2 + k * 0.3, 0, TAU); c.fill();
      }
      return;
    }
    var fl = hash(x * 7 + 3, y * 5 + 11);
    if (fl < 0.11) {
      var n = fl < 0.04 ? 4 : 2;
      var fh = hash(x * 3 + 17, y * 11 + 2);
      var fcol = fh > 0.94 ? '#e56b50' : FLOWERS[(fh * 10 | 0) % FLOWERS.length];
      var fx = iso.bx(x + 0.18 + hash(x + 1, y + 2) * 0.64, y + 0.18 + hash(x + 3, y + 4) * 0.64);
      var fy = iso.by(x + 0.18 + hash(x + 1, y + 2) * 0.64, y + 0.18 + hash(x + 3, y + 4) * 0.64, e);
      for (k = 0; k < n; k++) {
        var ox = (hash(x * 5 + k * 3, y * 7 + k) - 0.5) * 13, oy = (hash(x * 11 + k, y * 3 + k * 5) - 0.5) * 6.5;
        c.strokeStyle = 'rgba(58,94,46,.6)'; c.lineWidth = 0.6;
        c.beginPath(); c.moveTo(fx + ox, fy + oy + 2.6); c.lineTo(fx + ox, fy + oy); c.stroke();
        c.fillStyle = fcol; c.beginPath(); c.arc(fx + ox, fy + oy, 1.3, 0, TAU); c.fill();
        c.fillStyle = fh > 0.94 ? '#3b2410' : 'rgba(226,170,58,.9)'; c.beginPath(); c.arc(fx + ox, fy + oy, 0.5, 0, TAU); c.fill();
      }
    }
  }

  // ---------- sand ----------
  function sandTop(c, x, y, e, A, B, C, D, tX, tY, tMx, tMy) {
    var n = vnoise(x * 0.4 + 3, y * 0.4, 41), j = (hash(x + 9, y + 2) - 0.5) * 0.2;
    fillTop(c, A, B, C, D, mix(S_LOW, S_HI, clamp01(n + j)));
    var cx = (A[0] + C[0]) / 2, cy = (A[1] + C[1]) / 2, k;
    // wind ripples
    c.strokeStyle = 'rgba(166,136,86,.30)'; c.lineWidth = 1.0;
    for (k = 0; k < 2; k++) {
      var rx = cx - 15 + hash(x * 3 + k, y * 5 + 1) * 20, ry = cy - 6 + hash(x * 7 + 2, y * 3 + k) * 12;
      c.beginPath(); c.moveTo(rx - 7, ry); c.quadraticCurveTo(rx, ry - 2.4, rx + 7, ry + 0.6); c.stroke();
    }
    // small pebbles
    for (k = 0; k < 2; k++) {
      if (hash(x * 23 + k * 11, y * 17 + k * 7) > 0.55) continue;
      var px = cx + (hash(x * 31 + k, y * 3 + k * 5) - 0.5) * 30, py = cy + (hash(x * 5 + k * 3, y * 29 + k) - 0.5) * 13;
      var pr = 1.4 + hash(x + k * 9, y + k * 4) * 1.3;
      c.fillStyle = 'rgba(120,98,66,.35)'; c.beginPath(); c.ellipse(px + 0.6, py + 0.6, pr * 1.2, pr * 0.7, 0, 0, TAU); c.fill();
      c.fillStyle = '#c9b592'; c.beginPath(); c.ellipse(px, py, pr, pr * 0.68, 0, 0, TAU); c.fill();
      c.fillStyle = 'rgba(255,248,226,.6)'; c.beginPath(); c.ellipse(px - pr * 0.3, py - pr * 0.25, pr * 0.45, pr * 0.3, 0, 0, TAU); c.fill();
    }
    // small dark rocks resting on the sand
    for (k = 0; k < 2; k++) {
      if (hash(x * 37 + k * 13 + 5, y * 19 + k * 29 + 3) > 0.34) continue;
      var kx = cx + (hash(x * 41 + k * 3, y * 7 + k * 11) - 0.5) * 34, ky = cy + (hash(x * 11 + k * 5, y * 43 + k) - 0.5) * 15;
      var kr = 2.2 + hash(x * 3 + k * 17, y * 5 + k * 7) * 2.0;
      c.fillStyle = 'rgba(88,70,44,.35)'; c.beginPath(); c.ellipse(kx + 0.8, ky + kr * 0.45, kr * 1.25, kr * 0.5, 0, 0, TAU); c.fill();
      iso.poly([[kx - kr, ky + kr * 0.25], [kx - kr * 0.5, ky - kr * 0.75], [kx + kr * 0.3, ky - kr * 0.95], [kx + kr, ky - kr * 0.1], [kx + kr * 0.75, ky + kr * 0.35], [kx - kr * 0.6, ky + kr * 0.38]], '#77766f');
      iso.poly([[kx - kr, ky + kr * 0.25], [kx - kr * 0.5, ky - kr * 0.75], [kx + kr * 0.3, ky - kr * 0.95], [kx - kr * 0.05, ky - kr * 0.25], [kx - kr * 0.35, ky + kr * 0.2]], '#c5c3b8');
      c.strokeStyle = 'rgba(40,40,36,.55)'; c.lineWidth = 0.7; c.lineJoin = 'round';
      c.beginPath(); c.moveTo(kx - kr, ky + kr * 0.25); c.lineTo(kx - kr * 0.5, ky - kr * 0.75); c.lineTo(kx + kr * 0.3, ky - kr * 0.95); c.lineTo(kx + kr, ky - kr * 0.1); c.lineTo(kx + kr * 0.75, ky + kr * 0.35); c.lineTo(kx - kr * 0.6, ky + kr * 0.38); c.closePath(); c.stroke();
    }
    // wet sand band and foam line along every edge that touches water
    function wet(e1, e2, sd) {
      var mx = (A[0] + B[0] + C[0] + D[0]) / 4, my = (A[1] + B[1] + C[1] + D[1]) / 4;
      var f = 0.30 + sd * 0.08;
      var p1 = [e1[0] + (mx - e1[0]) * f, e1[1] + (my - e1[1]) * f], p2 = [e2[0] + (mx - e2[0]) * f, e2[1] + (my - e2[1]) * f];
      c.fillStyle = 'rgba(140,116,82,.50)';
      c.beginPath(); c.moveTo(e1[0], e1[1]); c.lineTo(e2[0], e2[1]); c.lineTo(p2[0], p2[1]); c.lineTo(p1[0], p1[1]); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(255,252,238,.26)'; c.lineWidth = 1.0;
      c.beginPath(); c.moveTo((e1[0] + p1[0]) / 2, (e1[1] + p1[1]) / 2); c.lineTo((e2[0] + p2[0]) / 2, (e2[1] + p2[1]) / 2); c.stroke();
      c.strokeStyle = 'rgba(86,66,40,.55)'; c.lineWidth = 1.4;
      c.beginPath(); c.moveTo(e1[0], e1[1]); c.lineTo(e2[0], e2[1]); c.stroke();
      // dried foam edge on the sand
      c.strokeStyle = 'rgba(250,252,246,.55)'; c.lineWidth = 1.3;
      c.beginPath(); c.moveTo(p1[0], p1[1]); c.lineTo(p2[0], p2[1]); c.stroke();
    }
    if (tX === T.WATER) wet(B, C, hash(x + 1, y));
    if (tY === T.WATER) wet(D, C, hash(x, y + 1));
    if (tMx === T.WATER) wet(A, D, hash(x - 1, y));
    if (tMy === T.WATER) wet(A, B, hash(x, y - 1));
  }

  // ---------- stone ground ----------
  function stoneTop(c, x, y, e, A, B, C, D) {
    var n = vnoise(x * 0.45 + 5, y * 0.45, 61), j = (hash(x + 7, y + 1) - 0.5) * 0.2;
    fillTop(c, A, B, C, D, mix('#7d7970', '#9a968d', clamp01(n + j)));
    var cx = (A[0] + C[0]) / 2, cy = (A[1] + C[1]) / 2, k;
    // cracks
    c.strokeStyle = 'rgba(52,50,46,.45)'; c.lineWidth = 0.9;
    for (k = 0; k < 2; k++) {
      var sx = cx + (hash(x * 7 + k * 3, y * 5 + 1) - 0.5) * 24, sy = cy + (hash(x * 3 + k, y * 11 + k * 5) - 0.5) * 10;
      c.beginPath(); c.moveTo(sx, sy);
      c.lineTo(sx + 5 + hash(x + k, y + 3) * 5, sy + 1.2); c.lineTo(sx + 10 + hash(x + 3, y + k) * 5, sy - 1.4); c.stroke();
    }
    // chalk specks and light chips
    for (k = 0; k < 4; k++) {
      var px = cx + (hash(x * 13 + k * 7, y * 17 + k) - 0.5) * 34, py = cy + (hash(x * 11 + k, y * 7 + k * 9) - 0.5) * 14;
      c.fillStyle = k % 2 ? 'rgba(226,224,214,.5)' : 'rgba(60,58,52,.35)';
      c.beginPath(); c.ellipse(px, py, 1.6 + k * 0.3, 0.9 + k * 0.15, 0, 0, TAU); c.fill();
    }
  }

  // ---------- gold deposit ground ----------
  function goldTop(c, x, y, e, A, B, C, D) {
    var n = vnoise(x * 0.45 + 5, y * 0.45, 67), j = (hash(x + 7, y + 1) - 0.5) * 0.2;
    fillTop(c, A, B, C, D, mix('#b98a3a', '#d1aa52', clamp01(n + j)));
    var cx = (A[0] + C[0]) / 2, cy = (A[1] + C[1]) / 2, k;
    // dark ore veins
    c.strokeStyle = 'rgba(104,74,28,.45)'; c.lineWidth = 1.0;
    for (k = 0; k < 2; k++) {
      var sx = cx + (hash(x * 7 + k * 3, y * 5 + 1) - 0.5) * 24, sy = cy + (hash(x * 3 + k, y * 11 + k * 5) - 0.5) * 10;
      c.beginPath(); c.moveTo(sx, sy);
      c.lineTo(sx + 5 + hash(x + k, y + 3) * 5, sy + 1.2); c.lineTo(sx + 10 + hash(x + 3, y + k) * 5, sy - 1.4); c.stroke();
    }
    // soft shadow patch under the live rock outcrop
    c.fillStyle = 'rgba(80,58,20,.28)';
    c.beginPath(); c.ellipse(cx, cy + 1, 15, 7, 0, 0, TAU); c.fill();
    // embedded gold nuggets and glints
    for (k = 0; k < 5; k++) {
      var px = cx + (hash(x * 13 + k * 7, y * 17 + k) - 0.5) * 32, py = cy + (hash(x * 11 + k, y * 7 + k * 9) - 0.5) * 13;
      var pr = 1.3 + hash(x * 3 + k * 5, y * 2 + k * 7) * 1.3;
      c.fillStyle = 'rgba(96,68,24,.5)'; c.beginPath(); c.ellipse(px + 0.5, py + 0.6, pr * 1.15, pr * 0.7, 0, 0, TAU); c.fill();
      c.fillStyle = k % 2 ? '#f6d564' : '#ffe896'; c.beginPath(); c.arc(px, py, pr, 0, TAU); c.fill();
      c.fillStyle = 'rgba(255,252,226,.8)'; c.beginPath(); c.arc(px - pr * 0.3, py - pr * 0.3, pr * 0.38, 0, TAU); c.fill();
    }
  }

  CC.ground = CC.ground || {};
  CC.ground.SCALE = SCALE; CC.ground.SEA = SEA; CC.ground.paint = paint;
})(window.CC = window.CC || {});
