/* Crown & Coin - art_terrain_detail.js
 * Owner: the detailed ground painters used by art_terrain.js: cliffs, banks
 * and bridge sides, the dirt road, the bridge deck and the baked water layer.
 * Colours follow the current map theme (js/art_terrain.js). All art is drawn in code.
 */
(function (CC) {
  'use strict';

  var iso = CC.iso, T = CC.T, TAU = Math.PI * 2;

  function theme() {
    return (CC.ground && CC.ground.theme) ? CC.ground.theme() : {
      cliff: { lowLit: '#74984f', lowDark: '#55773f', tallLit: '#9a815d', tallDark: '#6f5b45', lipLit: '#6c9149', lipDark: '#527440' },
      road: { low: '#bb9863', hi: '#d1ad77', edge: '92,68,40' },
      water: { sh1: '#55a6b5', sh2: '#69bcc3', m1: '#438dae', m2: '#4f9dba', d1: '#32718f', d2: '#3d81a3' },
      weed: ['54,90,44', '172,202,126']
    };
  }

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
  function rgbOf(s) {
    if (s.charAt(0) === '#') { var n = parseInt(s.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
    var m = s.match(/\d+/g);
    return [+m[0], +m[1], +m[2]];
  }
  function mix(c1, c2, t) {
    if (t <= 0.004) return c1;
    if (t >= 0.996) return c2;
    var a = rgbOf(c1), b = rgbOf(c2);
    return 'rgb(' + Math.round(a[0] + (b[0] - a[0]) * t) + ',' + Math.round(a[1] + (b[1] - a[1]) * t) + ',' + Math.round(a[2] + (b[2] - a[2]) * t) + ')';
  }
  function P(x, y, z) { return [iso.bx(x, y), iso.by(x, y, z)]; }
  function isRoadLike(t) { return t === T.ROAD || t === T.BRIDGE; }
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
  function tuft(c, px, py, e, dark, light, len) {
    var bx = iso.bx(px, py), by = iso.by(px, py, e);
    c.lineWidth = 0.75; c.strokeStyle = dark;
    c.beginPath(); c.moveTo(bx - 1.5, by); c.lineTo(bx - 2.4, by - len * 0.8); c.moveTo(bx + 1.5, by); c.lineTo(bx + 2.4, by - len * 0.7); c.stroke();
    c.strokeStyle = light;
    c.beginPath(); c.moveTo(bx, by + 0.3); c.lineTo(bx + 0.4, by - len); c.stroke();
  }

  // ---------- cliffs, banks and bridge sides ----------
  // Face between top corners (x0, y0) and (x1, y1), dropping h pixels. 'lit' is the left face.
  function face(c, x0, y0, x1, y1, h, lit, kind, x, y, side) {
    var th = theme();
    var hs = hash(x * 3 + side * 7, y * 5 + side * 11), k, f, ax, ay, bx, by;
    var isLand = (kind === T.GRASS || kind === T.FOREST || kind === T.ROAD);
    var fill;
    if (kind === T.SAND) fill = lit ? '#cdb482' : '#a38d64';
    else if (kind === T.STONE) fill = lit ? '#a8a59b' : '#79766e';
    else if (kind === T.GOLD) fill = lit ? '#c9a24a' : '#8f6a2e';
    else if (kind === T.BRIDGE) fill = lit ? '#8c653a' : '#5e4226';
    else if (h <= 7) fill = lit ? th.cliff.lowLit : th.cliff.lowDark;
    else fill = lit ? th.cliff.tallLit : th.cliff.tallDark;
    c.fillStyle = fill;
    c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.lineTo(x1, y1 + h); c.lineTo(x0, y0 + h); c.closePath(); c.fill();

    if (kind === T.BRIDGE) {
      c.strokeStyle = 'rgba(40,24,10,.40)'; c.lineWidth = 0.9;
      for (k = 1; k < 5; k++) {
        f = k / 5;
        c.beginPath(); c.moveTo(x0 + (x1 - x0) * f, y0 + (y1 - y0) * f + 0.5); c.lineTo(x0 + (x1 - x0) * f, y0 + (y1 - y0) * f + h); c.stroke();
      }
      c.fillStyle = 'rgba(14,24,30,.30)';
      c.beginPath(); c.moveTo(x0, y0 + h * 0.82); c.lineTo(x1, y1 + h * 0.82); c.lineTo(x1, y1 + h); c.lineTo(x0, y0 + h); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(255,226,170,.16)'; c.lineWidth = 1.0;
      c.beginPath(); c.moveTo(x0, y0 + 1); c.lineTo(x1, y1 + 1); c.stroke();
      return;
    }

    if (h <= 7) {
      // low bank: grass / sand / rock side
      c.lineWidth = 0.9;
      for (k = 0; k < 5; k++) {
        f = (k + 0.5) / 5 + (hs - 0.5) * 0.12;
        ax = x0 + (x1 - x0) * f; ay = y0 + (y1 - y0) * f;
        c.strokeStyle = k % 2 ? 'rgba(40,64,32,.35)' : 'rgba(210,228,170,.22)';
        c.beginPath(); c.moveTo(ax, ay + 1); c.lineTo(ax + (k % 2 ? 0.4 : -0.4), ay + h * (0.55 + hash(x + k, y * 3 + side) * 0.3)); c.stroke();
      }
      c.fillStyle = 'rgba(24,20,12,.22)';
      c.beginPath(); c.moveTo(x0, y0 + h - 1.4); c.lineTo(x1, y1 + h - 1.4); c.lineTo(x1, y1 + h); c.lineTo(x0, y0 + h); c.closePath(); c.fill();
      return;
    }

    // tall face: rock strata, cracks, then a grass lip hanging over the top
    var yb0 = y0 + h, yb1 = y1 + h;
    c.fillStyle = 'rgba(22,16,10,.20)';
    c.beginPath(); c.moveTo(x0, y0 + h * 0.74); c.lineTo(x1, y1 + h * 0.74); c.lineTo(x1, yb1); c.lineTo(x0, yb0); c.closePath(); c.fill();
    for (k = 0; k < 5; k++) {
      f = 0.2 + k * 0.16 + (hs - 0.5) * 0.05;
      ax = x0 + (x1 - x0) * 0.04; ay = y0 + (y1 - y0) * 0.04 + h * f;
      bx = x0 + (x1 - x0) * 0.96; by = y0 + (y1 - y0) * 0.96 + h * f;
      c.strokeStyle = k % 2 ? 'rgba(250,236,206,.22)' : 'rgba(44,30,16,.34)';
      c.lineWidth = k % 2 ? 1.3 : 1.0;
      c.beginPath(); c.moveTo(ax, ay); c.quadraticCurveTo((ax + bx) / 2, (ay + by) / 2 + (hash(x + k * 5, y + side * 3 + k) - 0.5) * 2.2, bx, by); c.stroke();
    }
    c.strokeStyle = 'rgba(40,28,16,.34)'; c.lineWidth = 0.9;
    for (k = 0; k < 3; k++) {
      f = 0.16 + hash(x * 5 + k * 7 + side, y * 3 + k * 11) * 0.6;
      ax = x0 + (x1 - x0) * f; ay = y0 + (y1 - y0) * f;
      c.beginPath(); c.moveTo(ax, ay + h * 0.22); c.lineTo(ax + (hash(x + k, y + side + k * 3) - 0.5) * 2.4, ay + h * 0.42); c.lineTo(ax + (hash(x + k * 3, y + side) - 0.5) * 2.4, ay + h * 0.66); c.stroke();
    }
    if (isLand) {
      // wavy grass lip on the crest
      var ld = Math.min(5.4, 2.8 + h * 0.07);
      c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1);
      for (k = 4; k >= 0; k--) {
        f = k / 4;
        ax = x0 + (x1 - x0) * f; ay = y0 + (y1 - y0) * f;
        c.lineTo(ax, ay + ld + (hash(x * 5 + k * 3 + side, y * 7 + k * 5) - 0.5) * 3.0);
      }
      c.closePath(); c.fillStyle = lit ? th.cliff.lipLit : th.cliff.lipDark; c.fill();
      c.strokeStyle = 'rgba(26,20,10,.28)'; c.lineWidth = 0.9;
      c.beginPath(); c.moveTo(x0, y0 + ld + 0.6); c.lineTo(x1, y1 + ld + 0.6); c.stroke();
      c.fillStyle = lit ? 'rgba(170,200,124,.36)' : 'rgba(130,160,96,.28)';
      c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.lineTo(x1, y1 + 1.3); c.lineTo(x0, y0 + 1.3); c.closePath(); c.fill();
    } else {
      c.strokeStyle = 'rgba(255,246,226,.24)'; c.lineWidth = 1.1;
      c.beginPath(); c.moveTo(x0, y0 + 1); c.lineTo(x1, y1 + 1); c.stroke();
    }
    c.strokeStyle = 'rgba(18,14,8,.35)'; c.lineWidth = 1.2;
    c.beginPath(); c.moveTo(x0, yb0 - 0.4); c.lineTo(x1, yb1 - 0.4); c.stroke();
  }

  // ---------- road ----------
  function roadTop(c, x, y, e, A, B, C, D, tX, tY, tMx, tMy) {
    var th = theme(), rcol = th.road, weed = th.weed;
    var k, n = vnoise(x * 0.35 + 11, y * 0.35, 51), j = (hash(x + 13, y + 4) - 0.5) * 0.2;
    var col = mix(rcol.low, rcol.hi, clamp01(n + j));
    var a2 = P(x - 0.04, y - 0.04, e), b2 = P(x + 1.04, y - 0.04, e), c2 = P(x + 1.04, y + 1.04, e), d2 = P(x - 0.04, y + 1.04, e);
    c.beginPath(); c.moveTo(a2[0], a2[1]); c.lineTo(b2[0], b2[1]); c.lineTo(c2[0], c2[1]); c.lineTo(d2[0], d2[1]); c.closePath();
    c.fillStyle = col; c.fill();
    // lighter packed centre
    var cx = (A[0] + C[0]) / 2, cy = (A[1] + C[1]) / 2, kk = 0.66;
    c.fillStyle = 'rgba(244,228,186,.24)';
    c.beginPath();
    c.moveTo(cx + (A[0] - cx) * kk, cy + (A[1] - cy) * kk); c.lineTo(cx + (B[0] - cx) * kk, cy + (B[1] - cy) * kk);
    c.lineTo(cx + (C[0] - cx) * kk, cy + (C[1] - cy) * kk); c.lineTo(cx + (D[0] - cx) * kk, cy + (D[1] - cy) * kk); c.closePath(); c.fill();
    // soft dark edge and a crisp worn seam on every side that meets grass
    function edge(p, q, sd) {
      var e1 = P(p[0] + (x + 0.5 - p[0]) * 0.06, p[1] + (y + 0.5 - p[1]) * 0.06, e);
      var e2 = P(q[0] + (x + 0.5 - q[0]) * 0.06, q[1] + (y + 0.5 - q[1]) * 0.06, e);
      var f1 = P(p[0] + (x + 0.5 - p[0]) * 0.17, p[1] + (y + 0.5 - p[1]) * 0.17, e);
      var f2 = P(q[0] + (x + 0.5 - q[0]) * 0.17, q[1] + (y + 0.5 - q[1]) * 0.17, e);
      c.fillStyle = 'rgba(' + rcol.edge + ',.20)';
      c.beginPath(); c.moveTo(e1[0], e1[1]); c.lineTo(e2[0], e2[1]); c.lineTo(f2[0], f2[1]); c.lineTo(f1[0], f1[1]); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(' + rcol.edge + ',.62)'; c.lineWidth = 1.5;
      c.beginPath(); c.moveTo(e1[0], e1[1]); c.lineTo(e2[0], e2[1]); c.stroke();
      // grass tuft pushing over the edge
      if (sd < 0.62) tuft(c, (p[0] + q[0]) / 2 + (x + 0.5 - (p[0] + q[0]) / 2) * 0.10 + (hash(x * 3 + sd * 40, y * 5 + sd * 17) - 0.5) * 0.4, (p[1] + q[1]) / 2 + (y + 0.5 - (p[1] + q[1]) / 2) * 0.10, e, 'rgba(' + weed[0] + ',.7)', 'rgba(' + weed[1] + ',.62)', 2.8);
    }
    var rE = isRoadLike(tX), rW = isRoadLike(tMx), rS = isRoadLike(tY), rN = isRoadLike(tMy);
    if (!rE) edge([x + 1, y], [x + 1, y + 1], hash(x + 1, y));
    if (!rS) edge([x, y + 1], [x + 1, y + 1], hash(x, y + 1));
    if (!rW) edge([x, y], [x, y + 1], hash(x - 1, y));
    if (!rN) edge([x, y], [x + 1, y], hash(x, y - 1));
    // cart ruts along each axis the road continues on
    function rut(x0, y0, x1, y1, ox, oy) {
      var p0 = P(x0 + ox, y0 + oy, e), p1 = P(x1 + ox, y1 + oy, e);
      c.strokeStyle = 'rgba(' + rcol.edge + ',.42)'; c.lineWidth = 2.0; c.lineCap = 'round';
      c.beginPath(); c.moveTo(p0[0], p0[1]); c.lineTo(p1[0], p1[1]); c.stroke();
      c.strokeStyle = 'rgba(244,228,188,.30)'; c.lineWidth = 0.9;
      c.beginPath(); c.moveTo(p0[0] + 0.7, p0[1] + 0.9); c.lineTo(p1[0] + 0.7, p1[1] + 0.9); c.stroke();
      c.lineCap = 'butt';
    }
    var stub = rE && rW ? 0 : 0.10;
    if (rE || rW) {
      var xa = rW ? x : x + 0.5 + stub, xb = rE ? x + 1 : x + 0.5 - stub;
      rut(xa, y + 0.5, xb, y + 0.5, 0, -0.17);
      rut(xa, y + 0.5, xb, y + 0.5, 0, 0.17);
    }
    if (rN || rS) {
      var ya = rN ? y : y + 0.5 + stub, yb = rS ? y + 1 : y + 0.5 - stub;
      rut(x + 0.5, ya, x + 0.5, yb, -0.17, 0);
      rut(x + 0.5, ya, x + 0.5, yb, 0.17, 0);
    }
    // small stones in the dirt
    for (k = 0; k < 3; k++) {
      var tpx = x + 0.18 + hash(x * 7 + k * 5 + 1, y * 3 + k * 7 + 2) * 0.64, tpy = y + 0.18 + hash(x * 11 + k * 3 + 4, y * 13 + k + 6) * 0.64;
      var sp = P(tpx, tpy, e), sr = 1.2 + hash(x + k * 4, y * 5 + k * 9) * 1.2;
      c.fillStyle = 'rgba(' + rcol.edge + ',.40)'; c.beginPath(); c.ellipse(sp[0] + 0.5, sp[1] + 0.7, sr * 1.25, sr * 0.72, 0, 0, TAU); c.fill();
      c.fillStyle = k % 2 ? '#a99a80' : '#b8aa90'; c.beginPath(); c.ellipse(sp[0], sp[1], sr, sr * 0.66, 0, 0, TAU); c.fill();
      c.fillStyle = 'rgba(255,248,226,.55)'; c.beginPath(); c.ellipse(sp[0] - sr * 0.3, sp[1] - sr * 0.25, sr * 0.42, sr * 0.26, 0, 0, TAU); c.fill();
    }
  }

  // ---------- bridge deck ----------
  function bridgeTop(c, x, y, e, A, B, C, D, tX, tY, tMx, tMy) {
    var alongX = isRoadLike(tX) || isRoadLike(tMx) || (!isRoadLike(tY) && !isRoadLike(tMy));
    var n = vnoise(x * 0.5 + 2, y * 0.5, 71);
    fillTop(c, A, B, C, D, alongX ? mix('#b38553', '#c29460', n) : mix('#ab7e4e', '#bb8c58', n));
    var p, f, p0, p1, k;
    c.strokeStyle = 'rgba(70,44,22,.52)'; c.lineWidth = 0.95;
    for (k = 1; k < 5; k++) {
      f = k / 5;
      p0 = alongX ? P(x + f, y, e) : P(x, y + f, e);
      p1 = alongX ? P(x + f, y + 1, e) : P(x + 1, y + f, e);
      c.beginPath(); c.moveTo(p0[0], p0[1]); c.lineTo(p1[0], p1[1]); c.stroke();
    }
    c.strokeStyle = 'rgba(255,226,170,.18)'; c.lineWidth = 1.0;
    c.beginPath();
    if (alongX) { c.moveTo((A[0] + D[0]) / 2, (A[1] + D[1]) / 2 + 2); c.lineTo((B[0] + C[0]) / 2, (B[1] + C[1]) / 2 + 2); }
    else { c.moveTo((A[0] + B[0]) / 2, (A[1] + B[1]) / 2 + 2); c.lineTo((D[0] + C[0]) / 2, (D[1] + C[1]) / 2 + 2); }
    c.stroke();
    var rail = function (q0, q1, hgt) {
      c.lineCap = 'round';
      c.strokeStyle = '#4a301a'; c.lineWidth = 2.6;
      c.beginPath(); c.moveTo(q0[0], q0[1]); c.lineTo(q0[0], q0[1] - hgt); c.moveTo(q1[0], q1[1]); c.lineTo(q1[0], q1[1] - hgt); c.stroke();
      c.strokeStyle = '#5b3d22'; c.lineWidth = 2.5;
      c.beginPath(); c.moveTo(q0[0], q0[1] - hgt); c.lineTo(q1[0], q1[1] - hgt); c.stroke();
      c.strokeStyle = 'rgba(255,224,168,.34)'; c.lineWidth = 0.8;
      c.beginPath(); c.moveTo(q0[0], q0[1] - hgt - 0.9); c.lineTo(q1[0], q1[1] - hgt - 0.9); c.stroke();
      c.lineCap = 'butt';
    };
    if (alongX) { rail(A, B, 5); rail(D, C, 6.5); }
    else { rail(A, D, 5); rail(B, C, 6.5); }
  }

  // ---------- water (baked base layer) ----------
  function waterTop(c, x, y, depth, A, B, C, D, tX, tY, tMx, tMy) {
    var th = theme(), wc = th.water;
    var n = vnoise(x * 0.33, y * 0.33, 31), j = (hash(x + 3, y + 8) - 0.5) * 0.08;
    var k = clamp01(n + j), col;
    if (depth <= 1) col = mix(wc.sh1, wc.sh2, k);
    else if (depth === 2) col = mix(wc.m1, wc.m2, k);
    else col = mix(wc.d1, wc.d2, k);
    fillTop(c, A, B, C, D, col);
    var cx = (A[0] + C[0]) / 2, cy = (A[1] + C[1]) / 2;
    var h0 = hash(x * 5 + 2, y * 3 + 7), h1 = hash(x * 9 + 4, y * 7 + 1), q;
    // soft light / shadow patches (caustic-like dapples in the shallows)
    c.fillStyle = h0 < 0.5 ? 'rgba(196,240,248,.08)' : 'rgba(12,48,72,.10)';
    c.beginPath(); c.ellipse(cx + (h0 - 0.5) * 18, cy + (h1 - 0.5) * 8, 15 + h0 * 8, 6.5 + h1 * 3, 0, 0, TAU); c.fill();
    if (depth <= 2 && h1 > 0.55) {
      c.fillStyle = 'rgba(224,250,250,.06)';
      c.beginPath(); c.ellipse(cx + (h1 - 0.5) * 20, cy + (h0 - 0.5) * 7, 7 + h0 * 5, 3.4 + h1 * 2, 0.4, 0, TAU); c.fill();
    }
    // baked ripples under the moving ones
    c.lineWidth = 1.25;
    for (q = 0; q < 3; q++) {
      var rx = cx + (hash(x * 13 + q, y * 17 + 3) - 0.5) * 30, ry = cy + (hash(x * 7 + 5, y * 11 + q) - 0.5) * 12;
      c.strokeStyle = q ? 'rgba(232,248,252,.20)' : 'rgba(14,50,72,.16)';
      c.beginPath(); c.moveTo(rx - 7, ry); c.quadraticCurveTo(rx - 1, ry - 3.2, rx + 6, ry - 0.4); c.stroke();
    }
    // light shallow band and layered foam along every edge that touches land
    function foamEdge(e1, e2, sd) {
      var mx = (A[0] + B[0] + C[0] + D[0]) / 4, my = (A[1] + B[1] + C[1] + D[1]) / 4;
      var ux = mx - (e1[0] + e2[0]) / 2, uy = my - (e1[1] + e2[1]) / 2;
      var f1 = 0.05, f2 = 0.17 + sd * 0.06, f3 = 0.28 + sd * 0.08;
      c.fillStyle = 'rgba(200,240,238,.22)';
      c.beginPath(); c.moveTo(e1[0] + ux * f1, e1[1] + uy * f1); c.lineTo(e2[0] + ux * f1, e2[1] + uy * f1);
      c.lineTo(e2[0] + ux * f3, e2[1] + uy * f3); c.lineTo(e1[0] + ux * f3, e1[1] + uy * f3); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(248,253,254,.62)'; c.lineWidth = 2.4;
      c.beginPath(); c.moveTo(e1[0] + ux * f1, e1[1] + uy * f1); c.lineTo(e2[0] + ux * f1, e2[1] + uy * f1); c.stroke();
      c.strokeStyle = 'rgba(248,253,254,.30)'; c.lineWidth = 1.5;
      c.beginPath(); c.moveTo(e1[0] + ux * f2, e1[1] + uy * f2); c.lineTo(e2[0] + ux * f2, e2[1] + uy * f2); c.stroke();
      c.strokeStyle = 'rgba(248,253,254,.16)'; c.lineWidth = 1.2;
      c.beginPath(); c.moveTo(e1[0] + ux * f3, e1[1] + uy * f3); c.lineTo(e2[0] + ux * f3, e2[1] + uy * f3); c.stroke();
      // foam bubbles
      c.fillStyle = 'rgba(250,254,255,.55)';
      c.beginPath();
      c.arc(e1[0] + (e2[0] - e1[0]) * (0.18 + sd * 0.3) + ux * f2, e1[1] + (e2[1] - e1[1]) * (0.18 + sd * 0.3) + uy * f2, 1.3, 0, TAU);
      c.arc(e1[0] + (e2[0] - e1[0]) * (0.62 + sd * 0.2) + ux * f1, e1[1] + (e2[1] - e1[1]) * (0.62 + sd * 0.2) + uy * f1, 1.1, 0, TAU);
      c.fill();
    }
    if (tX >= 0 && tX !== T.WATER && tX !== T.BRIDGE) foamEdge(B, C, hash(x + 1, y));
    if (tY >= 0 && tY !== T.WATER && tY !== T.BRIDGE) foamEdge(D, C, hash(x, y + 1));
    if (tMx >= 0 && tMx !== T.WATER && tMx !== T.BRIDGE) foamEdge(A, D, hash(x - 1, y));
    if (tMy >= 0 && tMy !== T.WATER && tMy !== T.BRIDGE) foamEdge(A, B, hash(x, y - 1));
  }

  CC.ground = CC.ground || {};
  CC.ground.d = { face: face, roadTop: roadTop, bridgeTop: bridgeTop, waterTop: waterTop };
})(window.CC = window.CC || {});
