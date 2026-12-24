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
  // Animation clock (seconds), set by render.js each frame. Trees use it for a small sway.
  var timeNow = 0;
  iso.setTime = function (t) { timeNow = t || 0; };
  iso.time = function () { return timeNow; };

  // Layered canopy blob: base circle plus a light cap on the upper left.
  function blob(c, x, y, rx, ry, col) {
    c.fillStyle = col;
    c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fill();
  }

  iso.tree = function (tx, ty, z, seed, size) {
    var c = iso.ctx;
    var h = iso.hash(tx * 7 + seed, ty * 13 + seed);
    var hx = iso.hash(tx + seed, ty * 3), hy = iso.hash(tx * 3, ty + seed);
    var ox = (hx - 0.5) * 22, oy = (hy - 0.5) * 9;
    var bx = iso.bx(tx, ty) + ox, by = iso.by(tx, ty, z) + oy + 4;
    var s = (size || 1) * (0.86 + h * 0.34);
    // kind: same kind across a small grove, so forests read as patches not noise
    var gh = iso.hash(Math.floor(tx / 2.6 + seed) * 3 + 1, Math.floor(ty / 2.6) * 5 + seed * 2);
    var kind = gh < 0.30 ? 0 : gh < 0.58 ? 1 : gh < 0.80 ? 2 : 3;
    // soft shadow thrown to the lower right (light from the upper left)
    iso.shadow(bx + 5.5 * s, by + 1.4 * s, 13.5 * s, 5.6 * s, 0.25);
    iso.shadow(bx + 3.2 * s, by + 0.8 * s, 7.5 * s, 3.2 * s, 0.14);

    // tiny sway: shear the canopy sideways, stronger near the top
    var sway = Math.sin(timeNow * 1.35 + hx * TAU) + 0.35 * Math.sin(timeNow * 2.3 + hx * 9.7);
    var kx = -0.022 * sway;
    c.save();
    c.translate(bx, by);
    c.transform(1, 0, kx, 1, 0, 0);
    var i, t, w, yb, hh;

    if (kind === 0) {
      // pine: tapered trunk and four jagged tiers, light on the left
      c.fillStyle = '#54391f';
      c.beginPath(); c.moveTo(-2.6 * s, 0); c.lineTo(-1.7 * s, -12 * s); c.lineTo(1.7 * s, -12 * s); c.lineTo(2.6 * s, 0); c.closePath(); c.fill();
      c.fillStyle = 'rgba(255,220,160,.16)';
      c.beginPath(); c.moveTo(-2.6 * s, 0); c.lineTo(-1.7 * s, -12 * s); c.lineTo(-0.7 * s, -12 * s); c.lineTo(-1.1 * s, 0); c.closePath(); c.fill();
      var cols = ['#25502a', '#2e6030', '#397238', '#45823f'];
      for (i = 0; i < 4; i++) {
        w = (12.2 - i * 2.5) * s; yb = -(7 + i * 7.0) * s; hh = (12.6 - i * 0.9) * s;
        c.fillStyle = cols[i];
        c.beginPath();
        c.moveTo(0, yb - hh);
        c.lineTo(w, yb);
        c.lineTo(w * 0.58, yb - 1.7 * s); c.lineTo(w * 0.3, yb + 1.5 * s); c.lineTo(0, yb - 0.8 * s);
        c.lineTo(-w * 0.3, yb + 1.5 * s); c.lineTo(-w * 0.58, yb - 1.7 * s);
        c.lineTo(-w, yb);
        c.closePath(); c.fill();
        // light on the left side of each tier
        c.fillStyle = 'rgba(186,224,146,.18)';
        c.beginPath();
        c.moveTo(0, yb - hh); c.lineTo(-w, yb); c.lineTo(-w * 0.58, yb - 1.7 * s); c.lineTo(-w * 0.34, yb + 0.4 * s); c.lineTo(-w * 0.16, yb - hh * 0.42);
        c.closePath(); c.fill();
        // dark needles under the right edge
        c.strokeStyle = 'rgba(10,28,12,.32)'; c.lineWidth = 0.9 * s;
        c.beginPath(); c.moveTo(w * 0.25, yb + 0.6 * s); c.lineTo(w * 0.86, yb - 0.6 * s); c.stroke();
      }
      blob(c, -1.6 * s, -34.5 * s, 1.9 * s, 3.0 * s, '#5d9a4d');
    } else if (kind === 1) {
      // oak: forked trunk and a layered round crown
      c.fillStyle = '#583b20';
      c.beginPath(); c.moveTo(-3.2 * s, 0); c.lineTo(-2.0 * s, -11 * s); c.lineTo(2.0 * s, -11 * s); c.lineTo(3.2 * s, 0); c.closePath(); c.fill();
      c.strokeStyle = '#583b20'; c.lineWidth = 2.1 * s; c.lineCap = 'round';
      c.beginPath();
      c.moveTo(0, -9 * s); c.lineTo(-5.5 * s, -15 * s);
      c.moveTo(0, -10 * s); c.lineTo(6 * s, -15.5 * s);
      c.moveTo(0, -10 * s); c.lineTo(0.5 * s, -18 * s);
      c.stroke(); c.lineCap = 'butt';
      c.fillStyle = 'rgba(255,220,160,.16)';
      c.beginPath(); c.moveTo(-3.2 * s, 0); c.lineTo(-2.0 * s, -11 * s); c.lineTo(-0.9 * s, -11 * s); c.lineTo(-1.3 * s, 0); c.closePath(); c.fill();
      // dark base layer
      blob(c, 0, -19.5 * s, 10.6 * s, 9.0 * s, '#2b5427');
      blob(c, -8.2 * s, -15.6 * s, 7.4 * s, 6.2 * s, '#2e5a29');
      blob(c, 8.6 * s, -15.8 * s, 7.0 * s, 6.0 * s, '#274d24');
      // mid layer
      blob(c, -3.0 * s, -21.4 * s, 8.0 * s, 6.6 * s, '#3c6e32');
      blob(c, 4.4 * s, -19.4 * s, 5.8 * s, 5.0 * s, '#386830');
      blob(c, -7.2 * s, -17.4 * s, 4.8 * s, 4.0 * s, '#3c6e32');
      // light top-left layer
      blob(c, -4.2 * s, -24.0 * s, 5.4 * s, 4.4 * s, '#50883e');
      blob(c, 1.8 * s, -22.8 * s, 3.4 * s, 2.9 * s, '#4a803a');
      blob(c, -5.6 * s, -25.6 * s, 2.6 * s, 2.1 * s, '#6ca052');
      // leaf dabs for texture
      c.fillStyle = 'rgba(18,44,18,.30)';
      c.beginPath(); c.arc(2.6 * s, -16.4 * s, 1.3 * s, 0, TAU); c.arc(6.4 * s, -20.6 * s, 1.1 * s, 0, TAU); c.arc(-1.4 * s, -14.2 * s, 1.0 * s, 0, TAU); c.fill();
      c.fillStyle = 'rgba(170,210,120,.45)';
      c.beginPath(); c.arc(-7.8 * s, -23.0 * s, 1.0 * s, 0, TAU); c.arc(-1.8 * s, -26.2 * s, 0.9 * s, 0, TAU); c.arc(3.6 * s, -21.6 * s, 0.8 * s, 0, TAU); c.fill();
    } else if (kind === 2) {
      // birch: pale trunk, airy yellow-green crown
      c.fillStyle = '#e3d9c2';
      c.beginPath(); c.moveTo(-1.5 * s, 0); c.lineTo(-1.1 * s, -17 * s); c.lineTo(1.1 * s, -17 * s); c.lineTo(1.5 * s, 0); c.closePath(); c.fill();
      c.fillStyle = 'rgba(74,60,44,.55)';
      c.fillRect(-1.2 * s, -4.6 * s, 2.2 * s, 0.9 * s);
      c.fillRect(-0.9 * s, -9.2 * s, 1.9 * s, 0.9 * s);
      c.fillRect(-0.6 * s, -13.2 * s, 1.5 * s, 0.8 * s);
      blob(c, 0.4 * s, -22.0 * s, 8.4 * s, 9.4 * s, '#668c3e');
      blob(c, -4.6 * s, -19.0 * s, 5.6 * s, 5.2 * s, '#789f46');
      blob(c, 5.2 * s, -20.0 * s, 5.0 * s, 4.8 * s, '#5f8539');
      blob(c, -2.8 * s, -25.6 * s, 4.8 * s, 4.2 * s, '#93b455');
      blob(c, 2.6 * s, -26.2 * s, 3.6 * s, 3.2 * s, '#86a84c');
      blob(c, -4.8 * s, -27.0 * s, 2.4 * s, 2.0 * s, '#b0cd6c');
      // gaps of sky in the crown
      c.fillStyle = 'rgba(196,220,232,.30)';
      c.beginPath(); c.arc(3.2 * s, -22.6 * s, 1.1 * s, 0, TAU); c.arc(-0.6 * s, -17.8 * s, 0.9 * s, 0, TAU); c.fill();
      c.fillStyle = 'rgba(28,56,22,.28)';
      c.beginPath(); c.arc(-2.4 * s, -21.0 * s, 1.0 * s, 0, TAU); c.arc(1.8 * s, -24.6 * s, 0.8 * s, 0, TAU); c.fill();
    } else {
      // poplar: tall narrow column of blobs
      c.fillStyle = '#553a20';
      c.beginPath(); c.moveTo(-2.2 * s, 0); c.lineTo(-1.5 * s, -11 * s); c.lineTo(1.5 * s, -11 * s); c.lineTo(2.2 * s, 0); c.closePath(); c.fill();
      blob(c, 0.4 * s, -21.0 * s, 7.8 * s, 13.6 * s, '#2c5630');
      blob(c, -0.8 * s, -23.0 * s, 6.0 * s, 11.0 * s, '#396c3a');
      blob(c, -1.8 * s, -26.0 * s, 4.2 * s, 7.6 * s, '#4a8245');
      blob(c, -2.4 * s, -29.0 * s, 2.6 * s, 4.6 * s, '#62994f');
      c.fillStyle = 'rgba(16,40,20,.28)';
      c.beginPath(); c.arc(3.2 * s, -19.0 * s, 1.1 * s, 0, TAU); c.arc(2.4 * s, -25.0 * s, 0.9 * s, 0, TAU); c.fill();
      c.fillStyle = 'rgba(170,212,128,.42)';
      c.beginPath(); c.arc(-3.2 * s, -31.4 * s, 1.0 * s, 0, TAU); c.arc(-1.6 * s, -27.0 * s, 0.8 * s, 0, TAU); c.fill();
    }
    c.restore();
  };

  iso.rocks = function (tx, ty, z, level, seed) {
    var c = iso.ctx;
    var bx = iso.bx(tx, ty), by = iso.by(tx, ty, z);
    var n = 1 + Math.round(level * 2);
    for (var k = 0; k < n; k++) {
      var hx = iso.hash(tx * 5 + k + seed, ty * 2 + k), hy = iso.hash(tx * 2 + seed + k, ty * 5 + k * 3), hs = iso.hash(tx + k * 7 + seed, ty + k * 3 + 2);
      var rx = bx + (hx - 0.5) * 28, ry = by + 6 + (hy - 0.5) * 13;
      var rs = (6 + hs * 4.5) * (0.55 + 0.5 * level);
      // ground shadow to the lower right
      c.fillStyle = 'rgba(16,14,8,.28)';
      c.beginPath(); c.ellipse(rx + 2.6, ry + rs * 0.3, rs * 1.35, rs * 0.52, 0, 0, TAU); c.fill();
      var top = [rx - rs * 0.15, ry - rs * 1.15], tl = [rx - rs * 0.78, ry - rs * 0.62], tr = [rx + rs * 0.70, ry - rs * 0.72];
      var ml = [rx - rs, ry - rs * 0.05], mr = [rx + rs * 0.92, ry - rs * 0.10];
      var bl = [rx - rs * 0.70, ry + rs * 0.28], br = [rx + rs * 0.72, ry + rs * 0.26];
      var mid = [rx + rs * 0.10, ry + rs * 0.24];
      // mid body
      iso.poly([tl, top, tr, mr, br, bl, ml], k % 2 ? '#8f918d' : '#9a9c98');
      // dark right / under face
      iso.poly([top, tr, mr, br, mid, [rx + rs * 0.06, ry - rs * 0.52]], k % 2 ? '#5a5d59' : '#626560');
      // light top-left face
      iso.poly([ml, tl, top, [rx - rs * 0.10, ry - rs * 0.50], [rx - rs * 0.38, ry + rs * 0.06]], k % 2 ? '#c4c7c1' : '#bfc2bc');
      // bright cap
      iso.poly([tl, top, [rx - rs * 0.20, ry - rs * 0.62], [rx - rs * 0.58, ry - rs * 0.52]], 'rgba(255,255,248,.40)');
      // crack and outline
      c.strokeStyle = 'rgba(38,40,38,.50)'; c.lineWidth = 0.9;
      c.beginPath(); c.moveTo(rx - rs * 0.22, ry - rs * 0.66); c.lineTo(rx + rs * 0.14, ry - rs * 0.10); c.lineTo(rx + rs * 0.02, ry + rs * 0.22); c.stroke();
      c.strokeStyle = 'rgba(46,48,44,.55)'; c.lineWidth = 0.8; c.lineJoin = 'round';
      c.beginPath(); c.moveTo(tl[0], tl[1]); c.lineTo(top[0], top[1]); c.lineTo(tr[0], tr[1]); c.lineTo(mr[0], mr[1]); c.lineTo(br[0], br[1]); c.lineTo(bl[0], bl[1]); c.lineTo(ml[0], ml[1]); c.closePath(); c.stroke();
      // moss at the foot on some rocks
      if (hs > 0.52) {
        c.fillStyle = 'rgba(98,128,62,.55)';
        c.beginPath(); c.ellipse(rx - rs * 0.34, ry + rs * 0.18, rs * 0.36, rs * 0.16, -0.2, 0, TAU); c.fill();
      }
    }
  };

  // Gold-bearing rock outcrop: same stone shapes as rocks, in golden ore tones,
  // with bright nuggets and glints on the faces.
  iso.goldRocks = function (tx, ty, z, level, seed) {
    var c = iso.ctx;
    var bx = iso.bx(tx, ty), by = iso.by(tx, ty, z);
    var n = 1 + Math.round(level * 2);
    for (var k = 0; k < n; k++) {
      var hx = iso.hash(tx * 5 + k + (seed || 0), ty * 2 + 3), hy = iso.hash(tx * 2 + (seed || 0) + 1, ty * 5 + k), hs = iso.hash(tx + k * 7 + (seed || 0), ty + k * 3 + 2);
      var rx = bx + (hx - 0.5) * 28, ry = by + 6 + (hy - 0.5) * 13;
      var rs = (6 + hs * 4.5) * (0.55 + 0.5 * level);
      c.fillStyle = 'rgba(20,18,10,.25)';
      c.beginPath(); c.ellipse(rx + 2.6, ry + rs * 0.3, rs * 1.35, rs * 0.52, 0, 0, TAU); c.fill();
      var top = [rx - rs * 0.15, ry - rs * 1.15], tl = [rx - rs * 0.78, ry - rs * 0.62], tr = [rx + rs * 0.70, ry - rs * 0.72];
      var ml = [rx - rs, ry - rs * 0.05], mr = [rx + rs * 0.92, ry - rs * 0.10];
      var bl = [rx - rs * 0.70, ry + rs * 0.28], br = [rx + rs * 0.72, ry + rs * 0.26];
      var mid = [rx + rs * 0.10, ry + rs * 0.24];
      // mid body in ochre-gold rock
      iso.poly([tl, top, tr, mr, br, bl, ml], k % 2 ? '#b98a3a' : '#c79a44');
      // dark right / under face
      iso.poly([top, tr, mr, br, mid, [rx + rs * 0.06, ry - rs * 0.52]], k % 2 ? '#6f5220' : '#7a5b25');
      // light top-left face
      iso.poly([ml, tl, top, [rx - rs * 0.10, ry - rs * 0.50], [rx - rs * 0.38, ry + rs * 0.06]], k % 2 ? '#e6c368' : '#dcb85a');
      // bright cap
      iso.poly([tl, top, [rx - rs * 0.20, ry - rs * 0.62], [rx - rs * 0.58, ry - rs * 0.52]], 'rgba(255,244,190,.55)');
      // crack and outline
      c.strokeStyle = 'rgba(86,60,20,.55)'; c.lineWidth = 0.9;
      c.beginPath(); c.moveTo(rx - rs * 0.22, ry - rs * 0.66); c.lineTo(rx + rs * 0.14, ry - rs * 0.10); c.lineTo(rx + rs * 0.02, ry + rs * 0.22); c.stroke();
      c.strokeStyle = 'rgba(90,62,20,.65)'; c.lineWidth = 0.8; c.lineJoin = 'round';
      c.beginPath(); c.moveTo(tl[0], tl[1]); c.lineTo(top[0], top[1]); c.lineTo(tr[0], tr[1]); c.lineTo(mr[0], mr[1]); c.lineTo(br[0], br[1]); c.lineTo(bl[0], bl[1]); c.lineTo(ml[0], ml[1]); c.closePath(); c.stroke();
      // gold nuggets and glints
      for (var g = 0; g < 3; g++) {
        var gx = rx + (iso.hash(tx * 3 + g * 7 + k, ty * 5 + g + 1) - 0.5) * rs * 1.1;
        var gy = ry - rs * (0.25 + 0.35 * iso.hash(tx + g * 3 + k, ty * 2 + g));
        var gr = rs * (0.13 + 0.08 * iso.hash(tx + g, ty + k * 5));
        c.fillStyle = '#f6d564';
        c.beginPath(); c.arc(gx, gy, gr, 0, TAU); c.fill();
        c.fillStyle = 'rgba(255,250,214,.85)';
        c.beginPath(); c.arc(gx - gr * 0.3, gy - gr * 0.3, gr * 0.4, 0, TAU); c.fill();
      }
    }
  };

  iso.setCtx = function (c) { iso.ctx = c; };
})(window.CC = window.CC || {});
