/* Crown & Coin - art_iso.js
 * Owner: the angled (2:1 isometric) projection and the small set of drawing
 * helpers every map renderer shares: tile <-> base pixel conversion, shaded
 * polygons, boxes (prisms), gable and pyramid roofs, flagpoles, trees and
 * rocks. Trees and rocks follow the current map theme (set by art_terrain.js
 * through iso.setTheme). All art is drawn in code; no image files.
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

  // Lay out the base-pixel picture for a map of w x h tiles.
  iso.configure = function (w, h) {
    iso.ox = h * HW + 72;
    iso.oy = 96;
    iso.cw = (w + h) * HW + 144;
    iso.ch = (w + h) * HH + 96 + 96;
  };

  // ---------- projection ----------
  iso.bx = function (x, y) { return iso.ox + (x - y) * HW; };
  iso.by = function (x, y, z) { return iso.oy + (x + y) * HH - (z || 0); };

  iso.pt = function (x, y, z) { return iso.px(x, y, z); };
  iso.px = function (x, y, z) { return { x: iso.bx(x, y), y: iso.by(x, y, z) }; };

  iso.toTile = function (bx, by, z) {
    var yy = by + (z || 0);
    return { x: ((bx / HW) + (yy / HH)) / 2, y: ((yy / HH) - (bx / HW)) / 2 };
  };

  // ---------- colour helpers ----------
  var shadeCache = {};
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

  function q4(pts, z) {
    var out = [], i;
    for (i = 0; i < pts.length; i++) out.push([iso.bx(pts[i][0], pts[i][1]), iso.by(pts[i][0], pts[i][1], z)]);
    return out;
  }
  iso.q4 = q4;

  iso.diamond = function (tx, ty, z, fill, stroke, lw) {
    iso.poly(q4([[tx, ty], [tx + 1, ty], [tx + 1, ty + 1], [tx, ty + 1]], z), fill, stroke, lw);
  };

  iso.prism = function (x, y, w, h, z0, z1, colTop, colL, colR, edge) {
    var A = [x, y], B = [x + w, y], C = [x + w, y + h], D = [x, y + h];
    var e = edge || null, lw = 0.8;
    if (z1 > z0) {
      iso.poly([q4([D], z1)[0], q4([C], z1)[0], q4([C], z0)[0], q4([D], z0)[0]], colL, e, lw);
      iso.poly([q4([B], z1)[0], q4([C], z1)[0], q4([C], z0)[0], q4([B], z0)[0]], colR, e, lw);
    }
    iso.poly(q4([A, B, C, D], z1), colTop, e, lw);
  };

  iso.roofX = function (x, y, w, h, z, rh, colRoof, colRoofDark, colGable) {
    var zr = z + rh, ym = y + h / 2;
    var R1 = [iso.bx(x, ym), iso.by(x, ym, zr)], R2 = [iso.bx(x + w, ym), iso.by(x + w, ym, zr)];
    var B = q4([[x + w, y]], z)[0], C = q4([[x + w, y + h]], z)[0], D = q4([[x, y + h]], z)[0];
    var Ctop = q4([[x + w, y + h]], z)[0];
    iso.poly([D, C, R2, R1], colRoof);
    iso.poly([R1, R2, [R2[0], R2[1] + 2.2], [R1[0], R1[1] + 2.2]], colRoofDark);
    if (colGable) iso.poly([B, Ctop, R2], colGable);
    iso.poly([[D[0], D[1]], [C[0], C[1]], [C[0], C[1] + 2], [D[0], D[1] + 2]], 'rgba(30,20,10,.28)');
  };

  iso.roofY = function (x, y, w, h, z, rh, colRoof, colRoofDark, colGable) {
    var zr = z + rh, xm = x + w / 2;
    var R1 = [iso.bx(xm, y), iso.by(xm, y, zr)], R2 = [iso.bx(xm, y + h), iso.by(xm, y + h, zr)];
    var B = q4([[x + w, y]], z)[0], C = q4([[x + w, y + h]], z)[0], D = q4([[x, y + h]], z)[0];
    iso.poly([B, C, R2, R1], colRoof);
    iso.poly([R1, R2, [R2[0] + 2.2, R2[1]], [R1[0] + 2.2, R1[1]]], colRoofDark);
    if (colGable) iso.poly([D, C, R2], colGable);
    iso.poly([[B[0], B[1]], [C[0], C[1]], [C[0], C[1] + 2], [B[0], B[1] + 2]], 'rgba(30,20,10,.28)');
  };

  iso.pyramid = function (x, y, w, h, z, rh, colRoof, colRoofDark) {
    var xm = x + w / 2, ym = y + h / 2;
    var ap = [iso.bx(xm, ym), iso.by(xm, ym, z + rh)];
    var B = q4([[x + w, y]], z)[0], C = q4([[x + w, y + h]], z)[0], D = q4([[x, y + h]], z)[0];
    iso.poly([D, C, ap], colRoof);
    iso.poly([C, B, ap], colRoofDark);
  };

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

  iso.shadow = function (bx, by, rx, ry, alpha) {
    var c = iso.ctx;
    c.fillStyle = 'rgba(20,16,8,' + (alpha === undefined ? 0.28 : alpha) + ')';
    c.beginPath(); c.ellipse(bx, by, rx, ry, 0, 0, TAU); c.fill();
  };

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

  iso.hash = function (x, y) {
    var h = (x * 374761393 + y * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };

  // ---------- tree and rock palettes per map theme ----------
  var TREE = {
    classic: {
      kinds: [0.30, 0.58, 0.80],
      pine: ['#25502a', '#2e6030', '#397238', '#45823f'], pineLight: 'rgba(186,224,146,.18)', pineTip: '#5d9a4d', pineTrunk: '#54391f',
      oakTrunk: '#583b20', oakBase: ['#2b5427', '#2e5a29', '#274d24'], oakMid: ['#3c6e32', '#386830', '#3c6e32'], oakLight: ['#50883e', '#4a803a', '#6ca052'], oakDab: 'rgba(18,44,18,.30)', oakHi: 'rgba(170,210,120,.45)',
      birchTrunk: '#e3d9c2', birch: ['#668c3e', '#789f46', '#5f8539', '#93b455', '#86a84c', '#b0cd6c'], birchSky: 'rgba(196,220,232,.30)', birchDab: 'rgba(28,56,22,.28)',
      popTrunk: '#553a20', poplar: ['#2c5630', '#396c3a', '#4a8245', '#62994f'], popDab: 'rgba(16,40,20,.28)', popHi: 'rgba(170,212,128,.42)',
      rocks: ['#8f918d', '#9a9c98', '#5a5d59', '#626560', '#c4c7c1', '#bfc2bc', 'rgba(98,128,62,.55)']
    },
    british: {
      kinds: [0.26, 0.64, 0.85],
      pine: ['#1d472a', '#265830', '#306b38', '#3b7d42'], pineLight: 'rgba(186,232,150,.20)', pineTip: '#5aa04e', pineTrunk: '#4a321c',
      oakTrunk: '#4f361e', oakBase: ['#214f2a', '#25562c', '#1d4726'], oakMid: ['#2f6a34', '#2b6330', '#2f6a34'], oakLight: ['#448440', '#3f7c3c', '#5f9c52'], oakDab: 'rgba(14,42,18,.32)', oakHi: 'rgba(176,222,130,.50)',
      birchTrunk: '#e6dcc4', birch: ['#5d8a3c', '#70a046', '#568239', '#8bb852', '#7eaa4a', '#add272'], birchSky: 'rgba(200,224,236,.32)', birchDab: 'rgba(24,56,22,.30)',
      popTrunk: '#4f361e', poplar: ['#275430', '#34703c', '#468a48', '#5fa054'], popDab: 'rgba(14,42,22,.30)', popHi: 'rgba(176,222,132,.46)',
      rocks: ['#868b84', '#91968e', '#545a54', '#5d635c', '#bcc3ba', '#b6bdb4', 'rgba(88,126,62,.62)']
    },
    france: {
      kinds: [0.20, 0.66, 0.88],
      pine: ['#2c5330', '#366337', '#427540', '#4f8648'], pineLight: 'rgba(212,232,150,.20)', pineTip: '#78a458', pineTrunk: '#5a3e22',
      oakTrunk: '#614226', oakBase: ['#3b5f26', '#41672b', '#365923'], oakMid: ['#557c30', '#4f762c', '#557c30'], oakLight: ['#749836', '#6c9133', '#8fae4c'], oakDab: 'rgba(40,54,16,.28)', oakHi: 'rgba(214,224,130,.50)',
      birchTrunk: '#e9dfc2', birch: ['#7f9a3e', '#93ad48', '#748f3a', '#b0c458', '#a2b850', '#cbdb76'], birchSky: 'rgba(222,232,222,.32)', birchDab: 'rgba(50,64,22,.28)',
      popTrunk: '#5a3e22', poplar: ['#3b6428', '#4c7a30', '#63933a', '#7eab48'], popDab: 'rgba(34,52,18,.28)', popHi: 'rgba(214,228,138,.48)',
      rocks: ['#8f8d82', '#9b998d', '#5a584d', '#636156', '#c8c5b6', '#c2bfb0', 'rgba(128,146,66,.50)']
    },
    iberia: {
      kinds: [0.46, 0.76, 0.90],
      pine: ['#33523a', '#3d5f42', '#486e4a', '#557d53'], pineLight: 'rgba(224,226,154,.20)', pineTip: '#86a05c', pineTrunk: '#5a4228',
      oakTrunk: '#5c4428', oakBase: ['#4a5a2c', '#506231', '#455428'], oakMid: ['#667438', '#606e34', '#667438'], oakLight: ['#879044', '#7f883f', '#9ea650'], oakDab: 'rgba(42,46,18,.30)', oakHi: 'rgba(226,220,134,.46)',
      birchTrunk: '#e2d6b8', birch: ['#8a8c44', '#9c9d4e', '#7e813e', '#b6b45c', '#a9aa54', '#cfca78'], birchSky: 'rgba(240,232,204,.32)', birchDab: 'rgba(58,56,22,.28)',
      popTrunk: '#5c4428', poplar: ['#45562e', '#586a38', '#6f7e42', '#8a954e'], popDab: 'rgba(40,44,20,.28)', popHi: 'rgba(230,222,140,.46)',
      rocks: ['#9c927e', '#a89d88', '#66604f', '#706957', '#d2c8b0', '#ccc2aa', 'rgba(146,138,72,.46)']
    },
    anatolia: {
      kinds: [0.40, 0.68, 0.86],
      pine: ['#3a5640', '#446347', '#50724f', '#5e8158'], pineLight: 'rgba(232,230,160,.20)', pineTip: '#93a666', pineTrunk: '#5e4830',
      oakTrunk: '#5f4830', oakBase: ['#555f36', '#5b663a', '#505a32'], oakMid: ['#727a44', '#6c743f', '#727a44'], oakLight: ['#939856', '#8b904f', '#aaa963'], oakDab: 'rgba(50,48,24,.28)', oakHi: 'rgba(234,228,150,.46)',
      birchTrunk: '#e5dabc', birch: ['#98985a', '#aaa963', '#8c8c52', '#c2be78', '#b6b36e', '#d8d290'], birchSky: 'rgba(244,238,214,.32)', birchDab: 'rgba(66,60,30,.28)',
      popTrunk: '#5f4830', poplar: ['#4f5c36', '#627040', '#7a864c', '#949c5a'], popDab: 'rgba(48,46,26,.28)', popHi: 'rgba(236,230,154,.46)',
      rocks: ['#a39a88', '#afa592', '#6c6557', '#766f60', '#d8cfb8', '#d2c9b2', 'rgba(152,144,86,.40)']
    }
  };
  var curTheme = 'classic';
  iso.setTheme = function (id) { curTheme = TREE[id] ? id : 'classic'; return curTheme; };
  iso.themeId = function () { return curTheme; };
  function treePal() { return TREE[curTheme] || TREE.classic; }

  // ---------- trees and rocks (drawn live, on top of the cached ground) ----------
  var timeNow = 0;
  iso.setTime = function (t) { timeNow = t || 0; };
  iso.time = function () { return timeNow; };

  function blob(c, x, y, rx, ry, col) {
    c.fillStyle = col;
    c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fill();
  }

  iso.tree = function (tx, ty, z, seed, size) {
    var c = iso.ctx, tp = treePal();
    var h = iso.hash(tx * 7 + seed, ty * 13 + seed);
    var hx = iso.hash(tx + seed, ty * 3), hy = iso.hash(tx * 3, ty + seed);
    var ox = (hx - 0.5) * 22, oy = (hy - 0.5) * 9;
    var bx = iso.bx(tx, ty) + ox, by = iso.by(tx, ty, z) + oy + 4;
    var s = (size || 1) * (0.86 + h * 0.34);
    // kind: same kind across a small grove, so forests read as patches not noise
    var gh = iso.hash(Math.floor(tx / 2.6 + seed) * 3 + 1, Math.floor(ty / 2.6) * 5 + seed * 2);
    var kd = tp.kinds;
    var kind = gh < kd[0] ? 0 : gh < kd[1] ? 1 : gh < kd[2] ? 2 : 3;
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
      c.fillStyle = tp.pineTrunk;
      c.beginPath(); c.moveTo(-2.6 * s, 0); c.lineTo(-1.7 * s, -12 * s); c.lineTo(1.7 * s, -12 * s); c.lineTo(2.6 * s, 0); c.closePath(); c.fill();
      c.fillStyle = 'rgba(255,220,160,.16)';
      c.beginPath(); c.moveTo(-2.6 * s, 0); c.lineTo(-1.7 * s, -12 * s); c.lineTo(-0.7 * s, -12 * s); c.lineTo(-1.1 * s, 0); c.closePath(); c.fill();
      var cols = tp.pine;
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
        c.fillStyle = tp.pineLight;
        c.beginPath();
        c.moveTo(0, yb - hh); c.lineTo(-w, yb); c.lineTo(-w * 0.58, yb - 1.7 * s); c.lineTo(-w * 0.34, yb + 0.4 * s); c.lineTo(-w * 0.16, yb - hh * 0.42);
        c.closePath(); c.fill();
        c.strokeStyle = 'rgba(10,28,12,.32)'; c.lineWidth = 0.9 * s;
        c.beginPath(); c.moveTo(w * 0.25, yb + 0.6 * s); c.lineTo(w * 0.86, yb - 0.6 * s); c.stroke();
      }
      blob(c, -1.6 * s, -34.5 * s, 1.9 * s, 3.0 * s, tp.pineTip);
    } else if (kind === 1) {
      // oak: forked trunk and a layered round crown
      c.fillStyle = tp.oakTrunk;
      c.beginPath(); c.moveTo(-3.2 * s, 0); c.lineTo(-2.0 * s, -11 * s); c.lineTo(2.0 * s, -11 * s); c.lineTo(3.2 * s, 0); c.closePath(); c.fill();
      c.strokeStyle = tp.oakTrunk; c.lineWidth = 2.1 * s; c.lineCap = 'round';
      c.beginPath();
      c.moveTo(0, -9 * s); c.lineTo(-5.5 * s, -15 * s);
      c.moveTo(0, -10 * s); c.lineTo(6 * s, -15.5 * s);
      c.moveTo(0, -10 * s); c.lineTo(0.5 * s, -18 * s);
      c.stroke(); c.lineCap = 'butt';
      c.fillStyle = 'rgba(255,220,160,.16)';
      c.beginPath(); c.moveTo(-3.2 * s, 0); c.lineTo(-2.0 * s, -11 * s); c.lineTo(-0.9 * s, -11 * s); c.lineTo(-1.3 * s, 0); c.closePath(); c.fill();
      blob(c, 0, -19.5 * s, 10.6 * s, 9.0 * s, tp.oakBase[0]);
      blob(c, -8.2 * s, -15.6 * s, 7.4 * s, 6.2 * s, tp.oakBase[1]);
      blob(c, 8.6 * s, -15.8 * s, 7.0 * s, 6.0 * s, tp.oakBase[2]);
      blob(c, -3.0 * s, -21.4 * s, 8.0 * s, 6.6 * s, tp.oakMid[0]);
      blob(c, 4.4 * s, -19.4 * s, 5.8 * s, 5.0 * s, tp.oakMid[1]);
      blob(c, -7.2 * s, -17.4 * s, 4.8 * s, 4.0 * s, tp.oakMid[2]);
      blob(c, -4.2 * s, -24.0 * s, 5.4 * s, 4.4 * s, tp.oakLight[0]);
      blob(c, 1.8 * s, -22.8 * s, 3.4 * s, 2.9 * s, tp.oakLight[1]);
      blob(c, -5.6 * s, -25.6 * s, 2.6 * s, 2.1 * s, tp.oakLight[2]);
      c.fillStyle = tp.oakDab;
      c.beginPath(); c.arc(2.6 * s, -16.4 * s, 1.3 * s, 0, TAU); c.arc(6.4 * s, -20.6 * s, 1.1 * s, 0, TAU); c.arc(-1.4 * s, -14.2 * s, 1.0 * s, 0, TAU); c.fill();
      c.fillStyle = tp.oakHi;
      c.beginPath(); c.arc(-7.8 * s, -23.0 * s, 1.0 * s, 0, TAU); c.arc(-1.8 * s, -26.2 * s, 0.9 * s, 0, TAU); c.arc(3.6 * s, -21.6 * s, 0.8 * s, 0, TAU); c.fill();
    } else if (kind === 2) {
      // birch: pale trunk, airy crown
      c.fillStyle = tp.birchTrunk;
      c.beginPath(); c.moveTo(-1.5 * s, 0); c.lineTo(-1.1 * s, -17 * s); c.lineTo(1.1 * s, -17 * s); c.lineTo(1.5 * s, 0); c.closePath(); c.fill();
      c.fillStyle = 'rgba(74,60,44,.55)';
      c.fillRect(-1.2 * s, -4.6 * s, 2.2 * s, 0.9 * s);
      c.fillRect(-0.9 * s, -9.2 * s, 1.9 * s, 0.9 * s);
      c.fillRect(-0.6 * s, -13.2 * s, 1.5 * s, 0.8 * s);
      var bc = tp.birch;
      blob(c, 0.4 * s, -22.0 * s, 8.4 * s, 9.4 * s, bc[0]);
      blob(c, -4.6 * s, -19.0 * s, 5.6 * s, 5.2 * s, bc[1]);
      blob(c, 5.2 * s, -20.0 * s, 5.0 * s, 4.8 * s, bc[2]);
      blob(c, -2.8 * s, -25.6 * s, 4.8 * s, 4.2 * s, bc[3]);
      blob(c, 2.6 * s, -26.2 * s, 3.6 * s, 3.2 * s, bc[4]);
      blob(c, -4.8 * s, -27.0 * s, 2.4 * s, 2.0 * s, bc[5]);
      c.fillStyle = tp.birchSky;
      c.beginPath(); c.arc(3.2 * s, -22.6 * s, 1.1 * s, 0, TAU); c.arc(-0.6 * s, -17.8 * s, 0.9 * s, 0, TAU); c.fill();
      c.fillStyle = tp.birchDab;
      c.beginPath(); c.arc(-2.4 * s, -21.0 * s, 1.0 * s, 0, TAU); c.arc(1.8 * s, -24.6 * s, 0.8 * s, 0, TAU); c.fill();
    } else {
      // poplar: tall narrow column of blobs
      c.fillStyle = tp.popTrunk;
      c.beginPath(); c.moveTo(-2.2 * s, 0); c.lineTo(-1.5 * s, -11 * s); c.lineTo(1.5 * s, -11 * s); c.lineTo(2.2 * s, 0); c.closePath(); c.fill();
      var pc = tp.poplar;
      blob(c, 0.4 * s, -21.0 * s, 7.8 * s, 13.6 * s, pc[0]);
      blob(c, -0.8 * s, -23.0 * s, 6.0 * s, 11.0 * s, pc[1]);
      blob(c, -1.8 * s, -26.0 * s, 4.2 * s, 7.6 * s, pc[2]);
      blob(c, -2.4 * s, -29.0 * s, 2.6 * s, 4.6 * s, pc[3]);
      c.fillStyle = tp.popDab;
      c.beginPath(); c.arc(3.2 * s, -19.0 * s, 1.1 * s, 0, TAU); c.arc(2.4 * s, -25.0 * s, 0.9 * s, 0, TAU); c.fill();
      c.fillStyle = tp.popHi;
      c.beginPath(); c.arc(-3.2 * s, -31.4 * s, 1.0 * s, 0, TAU); c.arc(-1.6 * s, -27.0 * s, 0.8 * s, 0, TAU); c.fill();
    }
    // sunlit leaf flecks
    c.fillStyle = 'rgba(255,250,200,.20)';
    c.beginPath(); c.arc(-6.4 * s, -20.4 * s, 0.9 * s, 0, TAU); c.arc(-9.2 * s, -15.2 * s, 0.8 * s, 0, TAU); c.fill();
    c.restore();
  };

  iso.rocks = function (tx, ty, z, level, seed) {
    var c = iso.ctx, rk = treePal().rocks;
    var bx = iso.bx(tx, ty), by = iso.by(tx, ty, z);
    var n = 1 + Math.round(level * 2);
    for (var k = 0; k < n; k++) {
      var hx = iso.hash(tx * 5 + k + seed, ty * 2 + k), hy = iso.hash(tx * 2 + seed + k, ty * 5 + k * 3), hs = iso.hash(tx + k * 7 + seed, ty + k * 3 + 2);
      var rx = bx + (hx - 0.5) * 28, ry = by + 6 + (hy - 0.5) * 13;
      var rs = (6 + hs * 4.5) * (0.55 + 0.5 * level);
      c.fillStyle = 'rgba(16,14,8,.28)';
      c.beginPath(); c.ellipse(rx + 2.6, ry + rs * 0.3, rs * 1.35, rs * 0.52, 0, 0, TAU); c.fill();
      var top = [rx - rs * 0.15, ry - rs * 1.15], tl = [rx - rs * 0.78, ry - rs * 0.62], tr = [rx + rs * 0.70, ry - rs * 0.72];
      var ml = [rx - rs, ry - rs * 0.05], mr = [rx + rs * 0.92, ry - rs * 0.10];
      var bl = [rx - rs * 0.70, ry + rs * 0.28], br = [rx + rs * 0.72, ry + rs * 0.26];
      var mid = [rx + rs * 0.10, ry + rs * 0.24];
      iso.poly([tl, top, tr, mr, br, bl, ml], k % 2 ? rk[0] : rk[1]);
      iso.poly([top, tr, mr, br, mid, [rx + rs * 0.06, ry - rs * 0.52]], k % 2 ? rk[2] : rk[3]);
      iso.poly([ml, tl, top, [rx - rs * 0.10, ry - rs * 0.50], [rx - rs * 0.38, ry + rs * 0.06]], k % 2 ? rk[4] : rk[5]);
      iso.poly([tl, top, [rx - rs * 0.20, ry - rs * 0.62], [rx - rs * 0.58, ry - rs * 0.52]], 'rgba(255,255,248,.40)');
      c.strokeStyle = 'rgba(38,40,38,.50)'; c.lineWidth = 0.9;
      c.beginPath(); c.moveTo(rx - rs * 0.22, ry - rs * 0.66); c.lineTo(rx + rs * 0.14, ry - rs * 0.10); c.lineTo(rx + rs * 0.02, ry + rs * 0.22); c.stroke();
      c.strokeStyle = 'rgba(46,48,44,.55)'; c.lineWidth = 0.8; c.lineJoin = 'round';
      c.beginPath(); c.moveTo(tl[0], tl[1]); c.lineTo(top[0], top[1]); c.lineTo(tr[0], tr[1]); c.lineTo(mr[0], mr[1]); c.lineTo(br[0], br[1]); c.lineTo(bl[0], bl[1]); c.lineTo(ml[0], ml[1]); c.closePath(); c.stroke();
      // bright mineral flecks
      c.fillStyle = 'rgba(255,252,238,.55)';
      c.beginPath(); c.arc(rx - rs * 0.42, ry - rs * 0.62, rs * 0.11, 0, TAU); c.arc(rx + rs * 0.22, ry - rs * 0.86, rs * 0.08, 0, TAU); c.fill();
      if (hs > 0.52) {
        c.fillStyle = rk[6];
        c.beginPath(); c.ellipse(rx - rs * 0.34, ry + rs * 0.18, rs * 0.36, rs * 0.16, -0.2, 0, TAU); c.fill();
      }
    }
  };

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
      iso.poly([tl, top, tr, mr, br, bl, ml], k % 2 ? '#b98a3a' : '#c79a44');
      iso.poly([top, tr, mr, br, mid, [rx + rs * 0.06, ry - rs * 0.52]], k % 2 ? '#6f5220' : '#7a5b25');
      iso.poly([ml, tl, top, [rx - rs * 0.10, ry - rs * 0.50], [rx - rs * 0.38, ry + rs * 0.06]], k % 2 ? '#e6c368' : '#dcb85a');
      iso.poly([tl, top, [rx - rs * 0.20, ry - rs * 0.62], [rx - rs * 0.58, ry - rs * 0.52]], 'rgba(255,244,190,.55)');
      c.strokeStyle = 'rgba(86,60,20,.55)'; c.lineWidth = 0.9;
      c.beginPath(); c.moveTo(rx - rs * 0.22, ry - rs * 0.66); c.lineTo(rx + rs * 0.14, ry - rs * 0.10); c.lineTo(rx + rs * 0.02, ry + rs * 0.22); c.stroke();
      c.strokeStyle = 'rgba(90,62,20,.65)'; c.lineWidth = 0.8; c.lineJoin = 'round';
      c.beginPath(); c.moveTo(tl[0], tl[1]); c.lineTo(top[0], top[1]); c.lineTo(tr[0], tr[1]); c.lineTo(mr[0], mr[1]); c.lineTo(br[0], br[1]); c.lineTo(bl[0], bl[1]); c.lineTo(ml[0], ml[1]); c.closePath(); c.stroke();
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
