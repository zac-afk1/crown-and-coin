/* Crown & Coin - art_water.js
 * Owner: the live water layer for the angled view: moving wave crests, lapping
 * shore foam, ripples and sun sparkle drawn over the 2x ground cache each
 * frame. Covers the open sea outside the map too. All art is drawn in code.
 */
(function (CC) {
  'use strict';

  var iso = CC.iso, T = CC.T, TAU = Math.PI * 2;
  var HW = 32, HH = 16;

  function hash(x, y) {
    var h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263)) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function P(x, y, z) { return [iso.bx(x, y), iso.by(x, y, z)]; }

  // ============================================================ LIVE WATER (each frame)
  // Moving crests, lapping shore foam and sun sparkle, drawn on top of the cache
  // and under trees, buildings and units. Covers the open sea outside the map too.
  function landNear(tiles, W, H, tx, ty) {
    var x, y, t;
    for (y = -1; y <= 1; y++) for (x = -1; x <= 1; x++) {
      if (!x && !y) continue;
      var ax = tx + x, ay = ty + y;
      if (ax < 0 || ay < 0 || ax >= W || ay >= H) continue;
      t = tiles[ay * W + ax];
      if (t !== T.WATER && t !== T.BRIDGE) return true;
    }
    return false;
  }

  // Per-map water animation palette and pace (set in js/art_terrain.js).
  function animTheme() {
    var g = CC.ground, th = g && g.theme ? g.theme() : null;
    return (th && th.anim) || { crest: '202,232,247', shallow: '240,251,253', foam: '246,252,254', spark: '255,255,255', speed: 1 };
  }

  function drawWaterAnim(c, w, t, view) {
    var tiles = w.tiles, W = w.w, H = w.h;
    var A = animTheme(), AS = A.speed || 1;
    var bx0 = view.x0 - iso.ox, bx1 = view.x1 - iso.ox, by0 = view.y0 - iso.oy, by1 = view.y1 - iso.oy;
    var txMin = 1e9, txMax = -1e9, tyMin = 1e9, tyMax = -1e9, k, a, b;
    var cs = [bx0, by0, bx1, by0, bx0, by1, bx1, by1];
    for (k = 0; k < 8; k += 2) {
      a = ((cs[k] / HW) + (cs[k + 1] / HH)) / 2; b = ((cs[k + 1] / HH) - (cs[k] / HW)) / 2;
      if (a < txMin) txMin = a; if (a > txMax) txMax = a;
      if (b < tyMin) tyMin = b; if (b > tyMax) tyMax = b;
    }
    // zoomed far out: use 2x2 tile wave cells to keep the frame cheap
    var step = (view.vw / view.zoom) > 900 ? 2 : 1;
    var cx0 = Math.floor(txMin / step), cx1 = Math.ceil(txMax / step), cy0 = Math.floor(tyMin / step), cy1 = Math.ceil(tyMax / step);
    var sh = Math.floor(step / 2), tnow = t * AS;
    c.save();
    c.lineJoin = 'round'; c.lineCap = 'round';
    for (var cy = cy0; cy <= cy1; cy++) {
      for (var cxi = cx0; cxi <= cx1; cxi++) {
        var tx = cxi * step + sh, ty = cy * step + sh;
        var inMap = tx >= 0 && ty >= 0 && tx < W && ty < H;
        if (inMap && tiles[ty * W + tx] !== T.WATER) continue;
        var h0 = hash(cxi * 7 + 3, cy * 13 + 5), h1 = hash(cxi * 11 + 1, cy * 3 + 9), h2 = hash(cxi * 5 + 8, cy * 7 + 2);
        var near = inMap && landNear(tiles, W, H, tx, ty);
        var cx = iso.bx(tx + 0.5, ty + 0.5), cy2 = iso.by(tx + 0.5, ty + 0.5, 0);

        // shore foam lapping in and out, and a ring that travels away from land
        if (inMap && step === 1 && near) {
          var nx0 = [tx, ty], nx1 = [tx + 1, ty], nx2 = [tx + 1, ty + 1], nx3 = [tx, ty + 1];
          var edges = [[nx1, nx2, 1, 0], [nx3, nx2, 0, 1], [nx0, nx3, -1, 0], [nx0, nx1, 0, -1]];
          for (var q = 0; q < 4; q++) {
            var ex = tx + edges[q][2], ey = ty + edges[q][3];
            if (ex < 0 || ey < 0 || ex >= W || ey >= H) continue;
            var nt = tiles[ey * W + ex];
            if (nt === T.WATER || nt === T.BRIDGE) continue;
            var p0 = P(edges[q][0][0], edges[q][0][1], 0), p1 = P(edges[q][1][0], edges[q][1][1], 0);
            var mx = (p0[0] + p1[0]) / 2, my = (p0[1] + p1[1]) / 2, dx = cx - mx, dy = cy2 - my, dl = Math.sqrt(dx * dx + dy * dy) || 1;
            dx /= dl; dy /= dl;
            var pulse = 0.5 + 0.5 * Math.sin(tnow * 1.7 + h0 * 6.283);
            var off = 1.0 + pulse * 2.2;
            c.strokeStyle = 'rgba(' + A.foam + ',' + (0.30 + pulse * 0.28).toFixed(3) + ')';
            c.lineWidth = 1.7 + pulse * 0.8;
            c.beginPath(); c.moveTo(p0[0] + dx * off, p0[1] + dy * off); c.lineTo(p1[0] + dx * off, p1[1] + dy * off); c.stroke();
            var fr = (tnow * 0.32 + h1 + q * 0.25) % 1, off2 = 2 + fr * 8, g = 0.10 + fr * 0.18;
            c.strokeStyle = 'rgba(' + A.foam + ',' + ((1 - fr) * 0.40).toFixed(3) + ')';
            c.lineWidth = 1.3;
            c.beginPath();
            c.moveTo(p0[0] + (p1[0] - p0[0]) * g + dx * off2, p0[1] + (p1[1] - p0[1]) * g + dy * off2);
            c.lineTo(p1[0] + (p0[0] - p1[0]) * g + dx * off2, p1[1] + (p0[1] - p1[1]) * g + dy * off2);
            c.stroke();
          }
        }

        // tiny foam flecks drifting in the shallows near the shore
        if (inMap && step === 1 && near && h2 > 0.42) {
          var fu = (tnow * 0.22 + h1) % 1, fa = Math.sin(fu * Math.PI);
          c.fillStyle = 'rgba(' + A.foam + ',' + (fa * 0.5).toFixed(3) + ')';
          c.beginPath();
          c.arc(cx + (h0 - 0.5) * 28 + (fu - 0.5) * 10, cy2 + (h1 - 0.5) * 11, 1.3 + h2 * 1.1, 0, TAU);
          c.fill();
        }

        // wave crest drifting along the tile x axis
        var deep = !near;
        var dens = deep ? (inMap ? 0.58 : 0.38) : 0.52;
        if (h1 < dens) {
          var sp = (deep ? 0.10 : 0.11) + h2 * 0.07;
          var u = (tnow * sp + h0) % 1, al = Math.sin(u * Math.PI);
          var drift = step * (u - 0.5) * 9;
          var px = cx + (h2 - 0.5) * 24 * step + drift, py = cy2 + (h0 - 0.5) * 9 * step + drift * 0.5;
          var wd = (deep ? 4.6 + h2 * 4.6 : 3.8 + h2 * 3.0) * step, ht = (deep ? 2.2 + h0 * 1.7 : 1.8 + h0 * 1.3) * step;
          c.strokeStyle = (deep ? 'rgba(' + A.crest + ',' : 'rgba(' + A.shallow + ',') + (al * (deep ? 0.58 : 0.62)).toFixed(3) + ')';
          c.lineWidth = 1.25 + h2 * 0.55;
          c.beginPath();
          c.moveTo(px - wd, py + ht * 0.3);
          c.quadraticCurveTo(px - wd * 0.35, py - ht, px + wd * 0.15, py - ht * 0.85);
          c.quadraticCurveTo(px + wd * 0.6, py - ht * 0.65, px + wd, py + ht * 0.2);
          c.stroke();
          if (h2 > 0.55) {
            c.strokeStyle = 'rgba(' + A.crest + ',' + (al * 0.30).toFixed(3) + ')';
            c.beginPath(); c.moveTo(px - wd * 0.6, py + ht + 2.2); c.quadraticCurveTo(px, py + ht * 0.4, px + wd * 0.55, py + ht + 2.4); c.stroke();
          }
        }

        // sun sparkle
        if (h2 > 0.78) {
          var tw = Math.sin(tnow * 2.1 + h0 * 40 + h1 * 9);
          if (tw > 0.72) {
            var ta = (tw - 0.72) / 0.28;
            var sx = cx + (h0 - 0.5) * 26 * step, sy = cy2 + (h1 - 0.5) * 9 * step, sl = (1.4 + ta * 3.6) * step;
            c.strokeStyle = 'rgba(' + A.spark + ',' + (ta * 0.92).toFixed(3) + ')';
            c.lineWidth = 1.0;
            c.beginPath();
            c.moveTo(sx - sl, sy); c.lineTo(sx + sl, sy);
            c.moveTo(sx, sy - sl * 0.6); c.lineTo(sx, sy + sl * 0.6);
            c.stroke();
            c.fillStyle = 'rgba(' + A.spark + ',' + (ta * 0.85).toFixed(3) + ')';
            c.beginPath(); c.arc(sx, sy, 0.8 + ta * 0.7, 0, TAU); c.fill();
          }
        }
      }
    }
    c.restore();
  }

  CC.ground = CC.ground || {};
  CC.ground.drawWaterAnim = drawWaterAnim;
})(window.CC = window.CC || {});
