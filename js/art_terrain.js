/* Crown & Coin - art_terrain.js
 * Owner: the painted ground for the angled view. Paints tiles (top faces,
 * cliffs, banks, roads, sand, stone, water, bridges) into the visible ground
 * cache chunks, and exposes the per-map palettes (British Isles, France,
 * Iberia, Anatolia) used by the terrain, detail, water and tree painters.
 * All art is drawn in code.
 */
(function (CC) {
  'use strict';

  var iso = CC.iso, T = CC.T, TAU = Math.PI * 2;
  var HW = 32, HH = 16, SCALE = 2;

  // ---------- per-map palettes (classic = the old 44x44 look, used by old saves) ----------
  var THEMES = {
    classic: {
      sea: '#27566f',
      grass: { low: '#6c9450', mid: '#7ea65b', hi: '#8eb465', worn: '#a59c68', forest: '#5c8546' },
      sand: { low: '#d8c18b', hi: '#ecd9a6', ripple: '166,136,86' },
      stone: { low: '#7d7970', hi: '#9a968d' }, gold: { low: '#b98a3a', hi: '#d1aa52' },
      cliff: { lowLit: '#74984f', lowDark: '#55773f', tallLit: '#9a815d', tallDark: '#6f5b45', lipLit: '#6c9149', lipDark: '#527440' },
      road: { low: '#bb9863', hi: '#d1ad77', edge: '92,68,40' },
      water: { sh1: '#55a6b5', sh2: '#69bcc3', m1: '#438dae', m2: '#4f9dba', d1: '#32718f', d2: '#3d81a3' },
      anim: { crest: '202,232,247', shallow: '240,251,253', foam: '246,252,254', spark: '255,255,255', speed: 1 },
      flowers: ['#f7f1da', '#f4d75f', '#efa9b8', '#a9c0ee', '#f0e7c4'], field: null,
      weed: ['54,90,44', '172,202,126'], chip: ['226,224,214', '60,58,52']
    },
    british: {
      sea: '#1f4c64',
      grass: { low: '#5f9449', mid: '#71a656', hi: '#86b962', worn: '#91a26a', forest: '#4e7d42' },
      sand: { low: '#cdbb94', hi: '#e5d5ae', ripple: '118,104,76' },
      stone: { low: '#7b7c74', hi: '#9a9b92' }, gold: { low: '#b58b3c', hi: '#cfa956' },
      cliff: { lowLit: '#67924b', lowDark: '#4c733d', tallLit: '#8f7f60', tallDark: '#655a45', lipLit: '#5f8c45', lipDark: '#49713a' },
      road: { low: '#ad8d60', hi: '#c7a777', edge: '80,62,40' },
      water: { sh1: '#4d9aa6', sh2: '#63b3b6', m1: '#3d86a6', m2: '#4a97b4', d1: '#2c6685', d2: '#37799a' },
      anim: { crest: '206,234,244', shallow: '240,250,250', foam: '248,253,252', spark: '255,255,250', speed: 1.08 },
      flowers: ['#f7f1da', '#f4d75f', '#efa9b8', '#c9c2ee', '#f0e7c4', '#f6e27a'], field: null,
      weed: ['48,84,40', '176,208,130'], chip: ['226,226,214', '52,58,50']
    },
    france: {
      sea: '#285a74',
      grass: { low: '#8fa451', mid: '#a6b25d', hi: '#bfbc68', worn: '#cdb46a', forest: '#6a8c44' },
      sand: { low: '#dcc792', hi: '#efe0b0', ripple: '160,132,84' },
      stone: { low: '#857d70', hi: '#a59c8a' }, gold: { low: '#bd8f3a', hi: '#d7b055' },
      cliff: { lowLit: '#93a454', lowDark: '#6d8044', tallLit: '#a48a62', tallDark: '#786449', lipLit: '#8c9f4e', lipDark: '#6a7d43' },
      road: { low: '#bf9a64', hi: '#d6b17a', edge: '96,72,42' },
      water: { sh1: '#4f9fb0', sh2: '#68b8bd', m1: '#448dab', m2: '#539dba', d1: '#336f8e', d2: '#3f82a4' },
      anim: { crest: '206,232,246', shallow: '242,251,250', foam: '248,252,248', spark: '255,252,236', speed: 0.95 },
      flowers: ['#e8574a', '#f4d75f', '#6f86d8', '#f7f1da', '#e8574a'], field: '#d9c069',
      weed: ['78,96,40', '196,204,112'], chip: ['232,228,206', '70,62,48']
    },
    iberia: {
      sea: '#235a72',
      grass: { low: '#a39456', mid: '#b3a760', hi: '#c4b56c', worn: '#cbb27a', forest: '#8b8a4c' },
      sand: { low: '#e0c88e', hi: '#f0dcaa', ripple: '168,132,80' },
      stone: { low: '#8f8370', hi: '#b3a488' }, gold: { low: '#c2913a', hi: '#e0b658' },
      cliff: { lowLit: '#a8975a', lowDark: '#847646', tallLit: '#b28f62', tallDark: '#806649', lipLit: '#a29155', lipDark: '#7f7245' },
      road: { low: '#c2a06c', hi: '#dbbb86', edge: '104,80,48' },
      water: { sh1: '#4fa7b4', sh2: '#6ec4c6', m1: '#3f92ab', m2: '#4fa4bb', d1: '#2e7291', d2: '#3a85a5' },
      anim: { crest: '214,238,240', shallow: '244,252,246', foam: '250,253,246', spark: '255,250,226', speed: 0.86 },
      flowers: ['#f4d75f', '#e8a33c', '#f7f1da', '#c96b4a'], field: '#c9b070',
      weed: ['112,98,52', '214,196,128'], chip: ['238,230,206', '92,78,52']
    },
    anatolia: {
      sea: '#2b6380',
      grass: { low: '#a3976a', mid: '#b3a678', hi: '#c3b688', worn: '#c9b892', forest: '#8d8a60' },
      sand: { low: '#e3d3ad', hi: '#f3e6c4', ripple: '164,146,110' },
      stone: { low: '#948d80', hi: '#b6ac9a' }, gold: { low: '#bf923c', hi: '#dcb45c' },
      cliff: { lowLit: '#aa9d73', lowDark: '#857b59', tallLit: '#b3966c', tallDark: '#836c52', lipLit: '#a29670', lipDark: '#807758' },
      road: { low: '#c6aa7c', hi: '#dec596', edge: '106,86,58' },
      water: { sh1: '#57abb6', sh2: '#75c6c6', m1: '#4897ae', m2: '#57a7bb', d1: '#367793', d2: '#4287a5' },
      anim: { crest: '216,238,242', shallow: '244,252,250', foam: '250,253,250', spark: '255,251,232', speed: 0.9 },
      flowers: ['#c98ad0', '#f4d75f', '#f7f1da', '#d88a52'], field: '#c9b588',
      weed: ['118,108,74', '206,196,160'], chip: ['240,232,210', '98,86,62']
    }
  };
  var curId = 'classic';
  function setTheme(id) {
    curId = THEMES[id] ? id : 'classic';
    if (iso.setTheme) iso.setTheme(curId);
    return THEMES[curId];
  }
  function theme() { return THEMES[curId] || THEMES.classic; }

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

  // ---------- projection helpers ----------
  function P(x, y, z) { return [iso.bx(x, y), iso.by(x, y, z)]; }
  function tileAt(w, x, y) { if (x < 0 || y < 0 || x >= w.w || y >= w.h) return -1; return w.tiles[y * w.w + x]; }
  function nElev(w, x, y) { if (x < 0 || y < 0 || x >= w.w || y >= w.h) return 0; return w.elev[y * w.w + x]; }
  function isRoadLike(t) { return t === T.ROAD || t === T.BRIDGE; }
  // detailed painters that live in js/art_terrain_detail.js
  function det() { return (CC.ground && CC.ground.d) || {}; }

  // ============================================================ DEPTH MAP
  // 0 land, 1 water next to land, 2 water two tiles out, 3 deep water. Cached on the world.
  function depthMap(w) {
    if (w._depth) return w._depth;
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
    try { Object.defineProperty(w, '_depth', { value: d, enumerable: false, configurable: true, writable: true }); }
    catch (e) { d = d; }
    return d;
  }

  // ============================================================ PAINT
  // Paint the whole map (used when a caller has a full-map canvas).
  function paint(c, w) {
    setTheme(w.mapId);
    paintRegion(c, w, { x0: 0, y0: 0, x1: iso.cw, y1: iso.ch });
  }

  // Paint only a base-pixel region of the map (used by the chunked ground cache
  // in js/render.js). The caller has already clipped to its chunk.
  function paintRegion(c, w, region) {
    var W = w.w, H = w.h, tiles = w.tiles, elev = w.elev, i, x, y, d;
    var th = setTheme(w.mapId);
    var depth = depthMap(w);
    var rx0 = region.x0, ry0 = region.y0, rx1 = region.x1, ry1 = region.y1;
    c.save();
    c.beginPath(); c.rect(rx0, ry0, rx1 - rx0, ry1 - ry0); c.clip();
    c.lineJoin = 'round'; c.lineCap = 'round';
    c.fillStyle = th.sea;
    c.fillRect(rx0, ry0, rx1 - rx0, ry1 - ry0);
    seaBase(c, th, rx0, ry0, rx1, ry1);
    // tile range that can touch the region (tiles are lifted by elevation and cliffs hang down)
    var pad = 110;
    var ex0 = rx0 - pad, ex1 = rx1 + pad, ey0 = ry0 - pad, ey1 = ry1 + pad;
    var corners = [[ex0, ey0], [ex1, ey0], [ex0, ey1], [ex1, ey1]];
    var xMin = 1e9, xMax = -1e9, yMin = 1e9, yMax = -1e9;
    for (i = 0; i < 4; i++) {
      var bx = corners[i][0] - iso.ox, by = corners[i][1] - iso.oy;
      var a = ((bx / HW) + (by / HH)) / 2, b = ((by / HH) - (bx / HW)) / 2;
      if (a < xMin) xMin = a; if (a > xMax) xMax = a;
      if (b < yMin) yMin = b; if (b > yMax) yMax = b;
    }
    xMin = Math.max(0, Math.floor(xMin) - 1); xMax = Math.min(W - 1, Math.ceil(xMax) + 1);
    yMin = Math.max(0, Math.floor(yMin) - 1); yMax = Math.min(H - 1, Math.ceil(yMax) + 1);
    // paint in diagonal depth order (x + y) so higher tiles overlap lower neighbours
    for (d = xMin + yMin; d <= xMax + yMax; d++) {
      var xa = Math.max(xMin, d - yMax), xb = Math.min(xMax, d - yMin);
      for (x = xa; x <= xb; x++) {
        y = d - x;
        i = y * W + x;
        drawTile(c, th, w, x, y, i, tiles[i], elev[i], depth);
      }
    }
    c.restore();
  }

  // Soft tone patches and long lazy swells on the open sea.
  function seaBase(c, th, rx0, ry0, rx1, ry1) {
    var W = iso.cw, H = iso.ch, i;
    var col = rgbOf(th.sea), light = 'rgba(' + Math.min(255, col[0] + 70) + ',' + Math.min(255, col[1] + 80) + ',' + Math.min(255, col[2] + 70) + ',.075)';
    var dark = 'rgba(' + Math.round(col[0] * 0.45) + ',' + Math.round(col[1] * 0.45) + ',' + Math.round(col[2] * 0.5) + ',.10)';
    c.save();
    c.beginPath(); c.rect(rx0, ry0, rx1 - rx0, ry1 - ry0); c.clip();
    for (i = 0; i < 42; i++) {
      var px = hash(i, 3) * W, py = hash(i, 7) * H, rx = 120 + hash(i, 11) * 200;
      if (px + rx < rx0 || px - rx > rx1 || py + rx * 0.45 < ry0 || py - rx * 0.45 > ry1) continue;
      c.fillStyle = i % 2 ? light : dark;
      c.beginPath(); c.ellipse(px, py, rx, rx * 0.45, 0, 0, TAU); c.fill();
    }
    c.strokeStyle = 'rgba(224,242,250,.12)'; c.lineWidth = 2.2;
    for (i = 0; i < 72; i++) {
      var sx = hash(i, 21) * W, sy = hash(i, 29) * H, len = 34 + hash(i, 31) * 60;
      if (sx + len < rx0 || sx - len > rx1 || sy < ry0 - 10 || sy > ry1 + 10) continue;
      c.beginPath(); c.moveTo(sx - len, sy); c.quadraticCurveTo(sx, sy - 5, sx + len, sy + 2); c.stroke();
    }
    c.restore();
  }

  // ---------- tile dispatch ----------
  function drawTile(c, th, w, x, y, i, t, e, depth) {
    var eX = nElev(w, x + 1, y), eY = nElev(w, x, y + 1);
    var tX = tileAt(w, x + 1, y), tY = tileAt(w, x, y + 1), tMx = tileAt(w, x - 1, y), tMy = tileAt(w, x, y - 1);
    var A = P(x, y, e), B = P(x + 1, y, e), C = P(x + 1, y + 1, e), D = P(x, y + 1, e);
    if (t !== T.WATER) {
      if (e > eY) det().face(c, D[0], D[1], C[0], C[1], e - eY, true, t, x, y, 0);
      if (e > eX) det().face(c, C[0], C[1], B[0], B[1], e - eX, false, t, x, y, 1);
    }
    if (t === T.WATER) { det().waterTop(c, x, y, depth, A, B, C, D, tX, tY, tMx, tMy); return; }
    if (t === T.BRIDGE) { det().bridgeTop(c, x, y, e, A, B, C, D, tX, tY, tMx, tMy); return; }
    if (t === T.SAND) { sandTop(c, th, x, y, e, A, B, C, D, tX, tY, tMx, tMy); return; }
    if (t === T.STONE) { stoneTop(c, th, x, y, e, A, B, C, D); return; }
    if (t === T.GOLD) { goldTop(c, th, x, y, e, A, B, C, D); return; }
    // grass, forest and road share the grass top as their base
    var isForest = (t === T.FOREST);
    fillTop(c, A, B, C, D, grassBase(th, x, y, isForest));
    grassBlotch(c, x, y, A, B, C, D);
    grassDetail(c, th, w, x, y, e, isForest, t);
    if (t === T.ROAD) det().roadTop(c, x, y, e, A, B, C, D, tX, tY, tMx, tMy);
    if (e > eY) rim(c, D, C);
    if (e > eX) rim(c, C, B);
  }

  // ---------- top faces ----------
  // The quad is drawn a hair larger than its diamond so neighbour fills overlap
  // and no thin seam shows between tiles at high zoom.
  function fillTop(c, A, B, C, D, col) {
    var cx = (A[0] + B[0] + C[0] + D[0]) / 4, cy = (A[1] + B[1] + C[1] + D[1]) / 4;
    var pts = [A, B, C, D], k, out = [];
    for (k = 0; k < 4; k++) {
      var dx = pts[k][0] - cx, dy = pts[k][1] - cy, dl = Math.sqrt(dx * dx + dy * dy) || 1, ex = 1.05;
      out.push([pts[k][0] + dx / dl * ex, pts[k][1] + dy / dl * ex]);
    }
    c.beginPath(); c.moveTo(out[0][0], out[0][1]); c.lineTo(out[1][0], out[1][1]); c.lineTo(out[2][0], out[2][1]); c.lineTo(out[3][0], out[3][1]); c.closePath();
    c.fillStyle = col; c.fill();
    c.strokeStyle = col; c.lineWidth = 1.0; c.stroke();
  }
  function rim(c, p, q) {
    c.strokeStyle = 'rgba(255,255,240,.16)'; c.lineWidth = 1.1;
    c.beginPath(); c.moveTo(p[0], p[1] + 0.8); c.lineTo(q[0], q[1] + 0.8); c.stroke();
  }

  // ---------- grass ----------
  function grassBase(th, x, y, forest) {
    var g = th.grass;
    var n = vnoise(x * 0.26, y * 0.26, 11);
    var j = (hash(x + 5, y - 3) - 0.5) * 0.055;
    var k = clamp01(n + j);
    var col = k < 0.5 ? mix(g.low, g.mid, k * 2) : mix(g.mid, g.hi, (k - 0.5) * 2);
    if (forest) col = mix(col, g.forest, clamp01(0.6 + j));
    var wn = vnoise(x * 0.21 + 7, y * 0.21 - 3, 23);
    wn = clamp01((wn - 0.56) / 0.24);
    if (wn > 0) col = mix(col, g.worn, wn * 0.5);
    // farmland: broad low-frequency patches that cross tile edges (no tile-grid look)
    if (th.field && !forest) {
      var fn = vnoise(x * 0.085 + 3, y * 0.085 - 2, 71);
      var fw = clamp01((fn - 0.55) / 0.18);
      if (fw > 0) {
        col = mix(col, th.field, fw * 0.5);
        // faint furrow lines inside the field patch
        if (((hash(Math.floor((x + y) * 0.5), Math.floor((x - y) * 0.5) + 7) * 4) | 0) === 0) {
          var st2 = vnoise(x * 0.9 + y * 0.2, y * 0.9 - x * 0.2, 83);
          if (st2 > 0.56) col = mix(col, '#a98f4c', 0.16);
        }
      }
    }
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
  function grassDetail(c, th, w, x, y, e, forest, tile) {
    var k, rx, ry, rl, px, py;
    var weed = th.weed, dark = 'rgba(' + weed[0] + ',.5)', light = 'rgba(' + weed[1] + ',.46)';
    // grass tufts
    for (k = 0; k < 4; k++) {
      rx = hash(x * 19 + k * 7 + 1, y * 23 + k * 3 + 5); ry = hash(x * 29 + k * 5 + 2, y * 17 + k * 11 + 8);
      rl = hash(x * 13 + k, y * 31 + k);
      px = x + 0.12 + rx * 0.76; py = y + 0.12 + ry * 0.76;
      tuft(c, px, py, e, rl < 0.5 ? dark : dark, rl < 0.5 ? light : light, 2.5 + rl * 2.4);
    }
    if (forest) {
      // leaf litter and tiny mushrooms on the forest floor
      for (k = 0; k < 4; k++) {
        rx = x + 0.2 + hash(x * 7 + k * 5, y * 11 + k * 3) * 0.6; ry = y + 0.2 + hash(x * 3 + k * 7, y * 13 + k) * 0.6;
        c.fillStyle = k === 0 ? 'rgba(122,104,62,.42)' : 'rgba(86,72,44,.34)';
        c.beginPath(); c.arc(iso.bx(rx, ry), iso.by(rx, ry, e), 1.2 + k * 0.28, 0, TAU); c.fill();
      }
      if (hash(x * 17 + 3, y * 19 + 7) < 0.12) {
        var mx = iso.bx(x + 0.3 + hash(x, y + 4) * 0.4, y + 0.3 + hash(x + 4, y) * 0.4), my = iso.by(x + 0.3, y + 0.3, e);
        c.fillStyle = 'rgba(232,224,196,.8)'; c.beginPath(); c.arc(mx, my, 1.4, 0, TAU); c.fill();
        c.fillStyle = 'rgba(178,72,54,.85)'; c.beginPath(); c.arc(mx, my - 0.2, 0.9, Math.PI, TAU); c.fill();
      }
      return;
    }
    var fl = hash(x * 7 + 3, y * 5 + 11);
    var limit = th.field ? 0.17 : 0.13;
    if (fl < limit) {
      var n = fl < limit * 0.4 ? 5 : 2;
      var fh2 = hash(x * 3 + 17, y * 11 + 2);
      var fcol = fh2 > 0.95 ? '#e56b50' : th.flowers[(fh2 * 10 | 0) % th.flowers.length];
      var fx = iso.bx(x + 0.18 + hash(x + 1, y + 2) * 0.64, y + 0.18 + hash(x + 3, y + 4) * 0.64);
      var fy = iso.by(x + 0.18 + hash(x + 1, y + 2) * 0.64, y + 0.18 + hash(x + 3, y + 4) * 0.64, e);
      for (k = 0; k < n; k++) {
        var ox = (hash(x * 5 + k * 3, y * 7 + k) - 0.5) * 13, oy = (hash(x * 11 + k, y * 3 + k * 5) - 0.5) * 6.5;
        c.strokeStyle = 'rgba(58,94,46,.6)'; c.lineWidth = 0.6;
        c.beginPath(); c.moveTo(fx + ox, fy + oy + 2.6); c.lineTo(fx + ox, fy + oy); c.stroke();
        c.fillStyle = fcol; c.beginPath(); c.arc(fx + ox, fy + oy, 1.3, 0, TAU); c.fill();
        c.fillStyle = 'rgba(226,170,58,.9)'; c.beginPath(); c.arc(fx + ox, fy + oy, 0.5, 0, TAU); c.fill();
      }
    }
    // small clover patch
    if (hash(x * 11 + 5, y * 13 + 9) < 0.2) {
      var cxp = iso.bx(x + 0.3 + hash(x + 7, y) * 0.4, y + 0.3 + hash(x, y + 7) * 0.4), cyp = iso.by(x + 0.5, y + 0.5, e);
      c.fillStyle = 'rgba(' + weed[0] + ',.32)';
      c.beginPath(); c.arc(cxp - 1.6, cyp + 0.6, 1.1, 0, TAU); c.arc(cxp + 1.6, cyp + 0.4, 1.1, 0, TAU); c.arc(cxp, cyp - 0.8, 1.1, 0, TAU); c.fill();
      c.fillStyle = 'rgba(' + weed[1] + ',.34)';
      c.beginPath(); c.arc(cxp - 0.5, cyp - 0.7, 0.7, 0, TAU); c.fill();
    }
  }

  // ---------- sand ----------
  function sandTop(c, th, x, y, e, A, B, C, D, tX, tY, tMx, tMy) {
    var sd = th.sand;
    var n = vnoise(x * 0.4 + 3, y * 0.4, 41), j = (hash(x + 9, y + 2) - 0.5) * 0.2;
    fillTop(c, A, B, C, D, mix(sd.low, sd.hi, clamp01(n + j)));
    var cx = (A[0] + C[0]) / 2, cy = (A[1] + C[1]) / 2, k;
    // wind ripples
    c.strokeStyle = 'rgba(' + sd.ripple + ',.30)'; c.lineWidth = 1.0;
    for (k = 0; k < 3; k++) {
      var rx = cx - 16 + hash(x * 3 + k, y * 5 + 1) * 24, ry = cy - 7 + hash(x * 7 + 2, y * 3 + k) * 14;
      c.beginPath(); c.moveTo(rx - 7, ry); c.quadraticCurveTo(rx, ry - 2.4, rx + 7, ry + 0.6); c.stroke();
    }
    // tiny shells along the tide line
    if (hash(x * 43 + 7, y * 47 + 3) < 0.16) {
      var shx = cx + (hash(x * 31 + 5, y * 7 + 1) - 0.5) * 30, shy = cy + (hash(x * 13 + 3, y * 37 + 2) - 0.5) * 13;
      c.fillStyle = 'rgba(112,92,66,.35)'; c.beginPath(); c.ellipse(shx + 0.5, shy + 0.6, 2.2, 1.4, 0, 0, TAU); c.fill();
      c.fillStyle = hash(x + 3, y + 9) < 0.5 ? '#fbf3e2' : '#f1d8c4'; c.beginPath(); c.ellipse(shx, shy, 1.9, 1.25, 0.3, 0, TAU); c.fill();
      c.strokeStyle = 'rgba(150,120,90,.55)'; c.lineWidth = 0.5;
      c.beginPath(); c.moveTo(shx - 1.1, shy + 0.3); c.lineTo(shx + 1.1, shy - 0.2); c.stroke();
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
    function wet(e1, e2, sd2) {
      var mx = (A[0] + B[0] + C[0] + D[0]) / 4, my = (A[1] + B[1] + C[1] + D[1]) / 4;
      var f = 0.30 + sd2 * 0.08;
      var p1 = [e1[0] + (mx - e1[0]) * f, e1[1] + (my - e1[1]) * f], p2 = [e2[0] + (mx - e2[0]) * f, e2[1] + (my - e2[1]) * f];
      c.fillStyle = 'rgba(' + sd.ripple + ',.46)';
      c.beginPath(); c.moveTo(e1[0], e1[1]); c.lineTo(e2[0], e2[1]); c.lineTo(p2[0], p2[1]); c.lineTo(p1[0], p1[1]); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(255,252,238,.26)'; c.lineWidth = 1.0;
      c.beginPath(); c.moveTo((e1[0] + p1[0]) / 2, (e1[1] + p1[1]) / 2); c.lineTo((e2[0] + p2[0]) / 2, (e2[1] + p2[1]) / 2); c.stroke();
      c.strokeStyle = 'rgba(86,66,40,.55)'; c.lineWidth = 1.4;
      c.beginPath(); c.moveTo(e1[0], e1[1]); c.lineTo(e2[0], e2[1]); c.stroke();
      // dried foam edge on the sand
      c.strokeStyle = 'rgba(252,253,248,.6)'; c.lineWidth = 1.5;
      c.beginPath(); c.moveTo(p1[0], p1[1]); c.lineTo(p2[0], p2[1]); c.stroke();
      c.fillStyle = 'rgba(252,253,248,.5)';
      c.beginPath();
      c.arc(p1[0] + (p2[0] - p1[0]) * (0.2 + sd2 * 0.3), p1[1] + (p2[1] - p1[1]) * (0.2 + sd2 * 0.3), 1.3, 0, TAU);
      c.arc(p1[0] + (p2[0] - p1[0]) * (0.6 + sd2 * 0.2), p1[1] + (p2[1] - p1[1]) * (0.6 + sd2 * 0.2), 1.0, 0, TAU);
      c.fill();
    }
    if (tX === T.WATER) wet(B, C, hash(x + 1, y));
    if (tY === T.WATER) wet(D, C, hash(x, y + 1));
    if (tMx === T.WATER) wet(A, D, hash(x - 1, y));
    if (tMy === T.WATER) wet(A, B, hash(x, y - 1));
  }

  // ---------- stone ground ----------
  function stoneTop(c, th, x, y, e, A, B, C, D) {
    var st = th.stone;
    var n = vnoise(x * 0.45 + 5, y * 0.45, 61), j = (hash(x + 7, y + 1) - 0.5) * 0.2;
    fillTop(c, A, B, C, D, mix(st.low, st.hi, clamp01(n + j)));
    var cx = (A[0] + C[0]) / 2, cy = (A[1] + C[1]) / 2, k;
    // cracks
    c.strokeStyle = 'rgba(52,50,46,.45)'; c.lineWidth = 0.9;
    for (k = 0; k < 2; k++) {
      var sx = cx + (hash(x * 7 + k * 3, y * 5 + 1) - 0.5) * 24, sy = cy + (hash(x * 3 + k, y * 11 + k * 5) - 0.5) * 10;
      c.beginPath(); c.moveTo(sx, sy);
      c.lineTo(sx + 5 + hash(x + k, y + 3) * 5, sy + 1.2); c.lineTo(sx + 10 + hash(x + 3, y + k) * 5, sy - 1.4); c.stroke();
    }
    // chalk specks and light chips
    for (k = 0; k < 5; k++) {
      var px = cx + (hash(x * 13 + k * 7, y * 17 + k) - 0.5) * 34, py = cy + (hash(x * 11 + k, y * 7 + k * 9) - 0.5) * 14;
      c.fillStyle = 'rgba(' + th.chip[k % 2] + ',' + (k % 2 ? '.5' : '.4') + ')';
      c.beginPath(); c.ellipse(px, py, 1.6 + k * 0.3, 0.9 + k * 0.15, 0, 0, TAU); c.fill();
    }
  }

  // ---------- gold deposit ground ----------
  function goldTop(c, th, x, y, e, A, B, C, D) {
    var gd = th.gold;
    var n = vnoise(x * 0.45 + 5, y * 0.45, 67), j = (hash(x + 7, y + 1) - 0.5) * 0.2;
    fillTop(c, A, B, C, D, mix(gd.low, gd.hi, clamp01(n + j)));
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
    for (k = 0; k < 6; k++) {
      var px = cx + (hash(x * 13 + k * 7, y * 17 + k) - 0.5) * 32, py = cy + (hash(x * 11 + k, y * 7 + k * 9) - 0.5) * 13;
      var pr = 1.3 + hash(x * 3 + k * 5, y * 2 + k * 7) * 1.3;
      c.fillStyle = 'rgba(96,68,24,.5)'; c.beginPath(); c.ellipse(px + 0.5, py + 0.6, pr * 1.15, pr * 0.7, 0, 0, TAU); c.fill();
      c.fillStyle = k % 2 ? '#f6d564' : '#ffe896'; c.beginPath(); c.arc(px, py, pr, 0, TAU); c.fill();
      c.fillStyle = 'rgba(255,252,226,.8)'; c.beginPath(); c.arc(px - pr * 0.3, py - pr * 0.3, pr * 0.38, 0, TAU); c.fill();
    }
  }

  CC.ground = CC.ground || {};
  CC.ground.SCALE = SCALE; CC.ground.SEA = THEMES.classic.sea; CC.ground.paint = paint;
  CC.ground.paintRegion = paintRegion;
  CC.ground.themes = THEMES; CC.ground.theme = theme; CC.ground.useMap = setTheme;
  setTheme('classic');
})(window.CC = window.CC || {});
