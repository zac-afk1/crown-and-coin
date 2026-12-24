/* Crown & Coin - art_iso.js
 * Owner: the angled (2:1 isometric) projection and the small set of drawing
 * helpers every map renderer shares: tile <-> base pixel conversion, shaded
 * polygons, boxes (prisms), gable and pyramid roofs, flagpoles, trees and
 * rocks. All art is drawn in code on a canvas; no image files.
 *
 * Coordinates:
 *   "tile space"  - the simulation grid (x right, y down, 1 unit = 1 tile).
 *   "base pixels" - the flat iso picture of the whole map at zoom 1, where one
 *                   tile is a 64 x 32 diamond. x and y are already offset by
 *                   iso.ox / iso.oy so the picture starts at (0, 0).
 * World height (elevation) lifts a point straight up on screen by z pixels.
 */
(function (CC) {
  'use strict';

  var HW = 32, HH = 16, TILE_W = 64, TILE_H = 32, TAU = Math.PI * 2;

  var iso = CC.iso = {
    HW: HW, HH: HH, TILE_W: TILE_W, TILE_H: TILE_H, TAU: TAU,
    ctx: null, ox: 0, oy: 0, cw: 0, ch: 0
  };

  // Lay out the base-pixel picture for a map of w x h tiles. Returns nothing; the
  // cache canvas is iso.cw x iso.ch pixels.
  iso.configure = function (w, h) {
    iso.ox = h * HW + 72;
    iso.oy = 96;
    iso.cw = (w + h) * HW + 144;
    iso.ch = (w + h) * HH + 96 + 96;
  };

  // ---------- projection ----------
  iso.bx = function (x, y) { return iso.ox + (x - y) * HW; };
  iso.by = function (x, y, z) { return iso.oy + (x + y) * HH - (z || 0); };

  // Tile-space point (with height z) -> base pixels {x, y}.
  iso.pt = function (x, y, z) {
    var p = iso.px(x, y, z);
    return p;
  };
  iso.px = function (x, y, z) { return { x: iso.bx(x, y), y: iso.by(x, y, z) }; };

  // Base pixel (relative to the iso picture origin, no elevation) -> tile coords at height z.
  iso.toTile = function (bx, by, z) {
    var yy = by + (z || 0);
    return { x: ((bx / HW) + (yy / HH)) / 2, y: ((yy / HH) - (bx / HW)) / 2 };
  };

  // ---------- colour helpers ----------
  var shadeCache = {};
  // Multiply a #rrggbb colour by f (f < 1 darker, f > 1 lighter). Results are cached.
  iso.shade = function (hex, f) {
    var k = hex + '|' + f;
    if (shadeCache[k]) return shadeCache[k];
    var n = parseInt(hex.slice(1), 16);
    var r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    r = Math.max(0, Math.min(255, Math.round(r * f)));
    g = Math.max(0, Math.min(255, Math.round(g * f)));
    b = Math.max(0, Math.min(255, Math.round(b * f)));
    var out = 'rgb(' + r + ',' + g + ',' + b + ')';
    shadeCache[k] = out;
    return out;
  };
  iso.mix = function (h1, h2, t) {
    var a = parseInt(h1.slice(1), 16), b = parseInt(h2.slice(1), 16);
    var r = Math.round(((a >> 16) & 255) * (1 - t) + ((b >> 16) & 255) * t);
    var g = Math.round(((a >> 8) & 255) * (1 - t) + ((b >> 8) & 255) * t);
    var bl = Math.round((a & 255) * (1 - t) + (b & 255) * t);
    return 'rgb(' + r + ',' + g + ',' + bl + ')';
  };

  // ---------- polygon / path helpers (all take base-pixel points) ----------
  iso.poly = function (pts, fill, stroke, lw) {
    var c = iso.ctx, i;
    c.beginPath();
    c.moveTo(pts[0][0], pts[0][1]);
    for (i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
    c.closePath();
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw || 1; c.lineJoin = 'round'; c.stroke(); }
  };

  // Four-corner tile-space quad at one height -> base-pixel points array.
  function q4(pts, z) {
    var out = [], i;
    for (i = 0; i < pts.length; i++) out.push([iso.bx(pts[i][0], pts[i][1]), iso.by(pts[i][0], pts[i][1], z)]);
    return out;
  }
  iso.q4 = q4;

  // Diamond of one tile (tx, ty) at height z.
  iso.diamond = function (tx, ty, z, fill, stroke, lw) {
    iso.poly(q4([[tx, ty], [tx + 1, ty], [tx + 1, ty + 1], [tx, ty + 1]], z), fill, stroke, lw);
  };

  // A box in tile space: rect [x..x+w] x [y..y+h] standing from height z0 to z1.
  // Draws the two camera-facing sides and the top face in the right order.
  iso.prism = function (x, y, w, h, z0, z1, colTop, colL, colR, edge) {
    var A = [x, y], B = [x + w, y], C = [x + w, y + h], D = [x, y + h];
    var e = edge || null, lw = 0.8;
    if (z1 > z0) {
      iso.poly([q4([D], z1)[0], q4([C], z1)[0], q4([C], z0)[0], q4([D], z0)[0]], colL, e, lw);
      iso.poly([q4([B], z1)[0], q4([C], z1)[0], q4([C], z0)[0], q4([B], z0)[0]], colR, e, lw);
    }
    iso.poly(q4([A, B, C, D], z1), colTop, e, lw);
  };

  // Gable roof with the ridge running along the x axis (left-front and right-front slopes visible).
  // Rect [x..x+w] x [y..y+h] at wall height z, rising rh pixels to the ridge at y + h/2.
  iso.roofX = function (x, y, w, h, z, rh, colRoof, colRoofDark, colGable) {
    var zr = z + rh, ym = y + h / 2;
    var R1 = [iso.bx(x, ym), iso.by(x, ym, zr)], R2 = [iso.bx(x + w, ym), iso.by(x + w, ym, zr)];
    var B = q4([[x + w, y]], z)[0], C = q4([[x + w, y + h]], z)[0], D = q4([[x, y + h]], z)[0];
    var Ctop = q4([[x + w, y + h]], z)[0];
    // visible slope (the +y side)
    iso.poly([D, C, R2, R1], colRoof);
    // ridge lip
    iso.poly([R1, R2, [R2[0], R2[1] + 2.2], [R1[0], R1[1] + 2.2]], colRoofDark);
    // gable end at the +x side
    if (colGable) iso.poly([B, Ctop, R2], colGable);
    // thin eave shadow
    iso.poly([[D[0], D[1]], [C[0], C[1]], [C[0], C[1] + 2], [D[0], D[1] + 2]], 'rgba(30,20,10,.28)');
  };

  // Gable roof with the ridge running along the y axis.
  iso.roofY = function (x, y, w, h, z, rh, colRoof, colRoofDark, colGable) {
    var zr = z + rh, xm = x + w / 2;
    var R1 = [iso.bx(xm, y), iso.by(xm, y, zr)], R2 = [iso.bx(xm, y + h), iso.by(xm, y + h, zr)];
    var B = q4([[x + w, y]], z)[0], C = q4([[x + w, y + h]], z)[0], D = q4([[x, y + h]], z)[0];
    // visible slope (the +x side)
    iso.poly([B, C, R2, R1], colRoof);
    iso.poly([R1, R2, [R2[0] + 2.2, R2[1]], [R1[0] + 2.2, R1[1]]], colRoofDark);
    // gable end at the +y side
    if (colGable) iso.poly([D, C, R2], colGable);
    iso.poly([[B[0], B[1]], [C[0], C[1]], [C[0], C[1] + 2], [B[0], B[1] + 2]], 'rgba(30,20,10,.28)');
  };

  // Four-sided pyramid roof over rect [x..x+w] x [y..y+h] at wall height z, apex rh above.
  iso.pyramid = function (x, y, w, h, z, rh, colRoof, colRoofDark) {
    var xm = x + w / 2, ym = y + h / 2;
    var ap = [iso.bx(xm, ym), iso.by(xm, ym, z + rh)];
    var B = q4([[x + w, y]], z)[0], C = q4([[x + w, y + h]], z)[0], D = q4([[x, y + h]], z)[0];
    iso.poly([D, C, ap], colRoof);
    iso.poly([C, B, ap], colRoofDark);
  };

  // Flagpole with a pennant. (x, y) tile position, z top height; flag flies to the right.
  iso.flag = function (x, y, z, pole, col, colDark) {
    var b = q4([[x, y]], z)[0];
    var c = iso.ctx;
    c.strokeStyle = '#3a2413'; c.lineWidth = 1.6; c.lineCap = 'round';
    c.beginPath(); c.moveTo(b[0], b[1]); c.lineTo(b[0], b[1] - pole); c.stroke();
    c.fillStyle = col;
    c.beginPath();
    c.moveTo(b[0], b[1] - pole);
    c.lineTo(b[0] + pole * 0.62, b[1] - pole * 0.82);
    c.lineTo(b[0], b[1] - pole * 0.62);
    c.closePath(); c.fill();
    if (colDark) {
      c.strokeStyle = colDark; c.lineWidth = 0.7; c.stroke();
    }
    c.lineCap = 'butt';
  };

  // Soft elliptical ground shadow under a point.
  iso.shadow = function (bx, by, rx, ry, alpha) {
    var c = iso.ctx;
    c.fillStyle = 'rgba(20,16,8,' + (alpha === undefined ? 0.28 : alpha) + ')';
    c.beginPath(); c.ellipse(bx, by, rx, ry, 0, 0, TAU); c.fill();
  };

  // Ground ring (selection, aura, markers) drawn as a tile-space circle squashed by the 2:1 view.
  iso.groundEllipse = function (bx, by, rTiles, stroke, lw, fill, dash) {
    var c = iso.ctx, rx = rTiles * 45.25, ry = rTiles * 22.63;
    c.beginPath(); c.ellipse(bx, by, rx, ry, 0, 0, TAU);
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (stroke) {
      if (dash) c.setLineDash(dash);
      c.strokeStyle = stroke; c.lineWidth = lw || 1.4; c.stroke();
      if (dash) c.setLineDash([]);
    }
  };

  // Small deterministic hash for art variation.
  iso.hash = function (x, y) {
    var h = (x * 374761393 + y * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };

  // ---------- trees and rocks (drawn live, on top of the cached ground) ----------
  iso.tree = function (tx, ty, z, seed, size) {
    var c = iso.ctx, h = iso.hash(tx * 7 + seed, ty * 13 + seed);
    var ox = (iso.hash(tx + seed, ty * 3) - 0.5) * 20, oy = (iso.hash(tx * 3, ty + seed) - 0.5) * 8;
    var bx = iso.bx(tx, ty) + ox, by = iso.by(tx, ty, z) + oy + 4;
    var s = (size || 1) * (0.82 + h * 0.36);
    iso.shadow(bx + 4 * s, by, 13 * s, 6 * s, 0.26);
    // trunk
    c.fillStyle = '#5a3d22'; c.fillRect(bx - 2.4 * s, by - 9 * s, 4.8 * s, 9 * s);
    if (h < 0.45) {
      // pine: three stacked cones
      var cols = ['#2f5a2b', '#3a6e33', '#4a8340'];
      for (var k = 0; k < 3; k++) {
        var w = (14 - k * 3.2) * s, y0 = by - (8 + k * 9.5) * s, hh = 13 * s;
        c.fillStyle = cols[k];
        c.beginPath(); c.moveTo(bx, y0 - hh); c.lineTo(bx + w, y0); c.lineTo(bx - w, y0); c.closePath(); c.fill();
        c.fillStyle = 'rgba(255,255,255,.09)';
        c.beginPath(); c.moveTo(bx, y0 - hh); c.lineTo(bx + w, y0); c.lineTo(bx + w * 0.15, y0); c.closePath(); c.fill();
      }
    } else {
      // broadleaf: round crown
      c.fillStyle = '#35602e';
      c.beginPath(); c.ellipse(bx, by - 17 * s, 11.5 * s, 10 * s, 0, 0, TAU); c.fill();
      c.fillStyle = '#47793a';
      c.beginPath(); c.ellipse(bx - 3 * s, by - 19 * s, 8 * s, 7 * s, 0, 0, TAU); c.fill();
      c.fillStyle = '#5c8f47';
      c.beginPath(); c.ellipse(bx - 4.5 * s, by - 22 * s, 4.6 * s, 4 * s, 0, 0, TAU); c.fill();
    }
  };

  iso.rocks = function (tx, ty, z, level, seed) {
    var c = iso.ctx;
    var bx = iso.bx(tx, ty), by = iso.by(tx, ty, z);
    var n = 1 + Math.round(level * 2);
    for (var k = 0; k < n; k++) {
      var rx = bx + (iso.hash(tx * 5 + k + seed, ty * 2) - 0.5) * 30;
      var ry = by + 6 + (iso.hash(tx * 2 + seed, ty * 5 + k) - 0.5) * 14;
      var rs = (5 + iso.hash(tx + k + seed, ty + k * 3) * 4) * (0.55 + 0.5 * level);
      c.fillStyle = 'rgba(20,18,10,.25)';
      c.beginPath(); c.ellipse(rx + 2, ry + rs * 0.35, rs * 1.25, rs * 0.5, 0, 0, TAU); c.fill();
      c.fillStyle = k % 2 ? '#9aa0a2' : '#b3b9bc';
      c.beginPath();
      c.moveTo(rx - rs, ry); c.lineTo(rx - rs * 0.55, ry - rs * 0.95); c.lineTo(rx + rs * 0.15, ry - rs * 1.15);
      c.lineTo(rx + rs * 0.9, ry - rs * 0.5); c.lineTo(rx + rs, ry); c.closePath(); c.fill();
      c.fillStyle = 'rgba(255,255,255,.28)';
      c.beginPath(); c.moveTo(rx - rs * 0.55, ry - rs * 0.95); c.lineTo(rx + rs * 0.15, ry - rs * 1.15); c.lineTo(rx + rs * 0.1, ry - rs * 0.6); c.lineTo(rx - rs * 0.5, ry - rs * 0.45); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(60,62,58,.55)'; c.lineWidth = 0.8;
      c.beginPath(); c.moveTo(rx - rs, ry); c.lineTo(rx - rs * 0.55, ry - rs * 0.95); c.lineTo(rx + rs * 0.15, ry - rs * 1.15); c.lineTo(rx + rs * 0.9, ry - rs * 0.5); c.lineTo(rx + rs, ry); c.closePath(); c.stroke();
    }
  };

  iso.setCtx = function (c) { iso.ctx = c; };
})(window.CC = window.CC || {});
