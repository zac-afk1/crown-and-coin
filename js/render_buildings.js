/* Crown & Coin - render_buildings.js
 * Owner: canvas drawing of every building type in the angled view: stone
 * foundations, walls, slanted roofs, doors, windows, chimneys, smoke, banners
 * and flagpoles, plus damage marks, health bars and warning signs.
 * Part of the map renderer: the canvas comes from js/render.js, the angled
 * projection from js/art_iso.js (CC.iso).
 */
(function (CC) {
  'use strict';
  var A = CC.art, iso = CC.iso, TAU = Math.PI * 2;
  var ctx = null;
  function setCtx(c) { ctx = c; }

  // Approximate silhouette height above the footprint's top corner (base pixels), for tap picking.
  var TOP = {
    towncenter: 104, house: 46, woodcutter: 40, sawmill: 46, quarry: 40, farm: 22, mill: 74,
    bakery: 50, brewery: 52, market: 40, church: 104, barracks: 52, tower: 104
  };
  A.buildingTop = function (type) { return TOP[type] || 48; };

  var STONE = { top: '#d6cdb8', l: '#9a917d', r: '#c2b8a2' };
  var STONE_D = { top: '#b9b3a2', l: '#7b7566', r: '#9c9684' };
  var PLAS = { top: '#f0e3c4', l: '#b9a888', r: '#dccbaa' };
  var PLAS_W = { top: '#e9d8b4', l: '#b09c78', r: '#d2bf9a' };
  var WOOD = { top: '#b98a4a', l: '#6b4a2a', r: '#8a6238' };
  var TIMBER = '#5b3f24';
  var GLASS = '#f6d77a';

  function smoke(bx, by, time, seed) {
    for (var k = 0; k < 3; k++) {
      var f = ((time * 0.42 + seed * 0.37 + k / 3) % 1);
      ctx.fillStyle = 'rgba(240,236,226,' + (0.5 * (1 - f)).toFixed(2) + ')';
      ctx.beginPath();
      ctx.arc(bx + Math.sin((time + k) * 1.3 + seed) * 5 + f * 12, by - f * 34, 4 + f * 7, 0, TAU);
      ctx.fill();
    }
  }
  A.smoke = smoke;

  function drawBuilding(b, state, opts) {
    opts = opts || {};
    var ghost = opts.ghost;
    var civ = state.world && b.side ? (b.side === 'player' ? CC.getCiv(state.civId) : CC.getCiv(state.rivalCivId)) : CC.CIVS[0];
    var col = civ.colors, time = state.time;
    var tx = b.x, ty = b.y, w = b.w, h = b.h;
    var z = CC.world.elevAt(state.world, tx + w / 2, ty + h / 2);
    var team = b.side === 'player' ? '#2f7fd0' : '#c53a30';
    var type = b.type;

    // footprint-local helpers: (lx, ly) in tiles from the building's top-left tile, lz in pixels above the ground
    function P(lx, ly, lz) { return [iso.bx(tx + lx, ty + ly), iso.by(tx + lx, ty + ly, z + (lz || 0))]; }
    function box(lx, ly, lw, lh, z0, z1, cTop, cL, cR) { iso.prism(tx + lx, ty + ly, lw, lh, z + z0, z + z1, cTop, cL, cR); }
    function pyr(lx, ly, lw, lh, z0, rh, cR, cRD) { iso.pyramid(tx + lx, ty + ly, lw, lh, z + z0, rh, cR, cRD); }
    function roofX(lx, ly, lw, lh, z0, rh, cR, cRD, gab) { iso.roofX(tx + lx, ty + ly, lw, lh, z + z0, rh, cR, cRD, gab); }
    function roofY(lx, ly, lw, lh, z0, rh, cR, cRD, gab) { iso.roofY(tx + lx, ty + ly, lw, lh, z + z0, rh, cR, cRD, gab); }
    // quad on a wall face: side 'R' = +x face, 'L' = +y face; u runs 0..1 along the face
    function face(side, lx, ly, lw, lh, u0, u1, z0, z1, fill, stroke) {
      var p1, p2, p3, p4;
      if (side === 'R') { p1 = P(lx + lw, ly + u0 * lh, z0); p2 = P(lx + lw, ly + u1 * lh, z0); p3 = P(lx + lw, ly + u1 * lh, z1); p4 = P(lx + lw, ly + u0 * lh, z1); }
      else { p1 = P(lx + u0 * lw, ly + lh, z0); p2 = P(lx + u1 * lw, ly + lh, z0); p3 = P(lx + u1 * lw, ly + lh, z1); p4 = P(lx + u0 * lw, ly + lh, z1); }
      iso.poly([p1, p2, p3, p4], fill, stroke || null, 0.9);
    }
    function door(side, lx, ly, lw, lh, u0, u1, hgt) {
      face(side, lx, ly, lw, lh, u0, u1, 0, hgt, '#5b3b1e', '#2f1d0e');
      face(side, lx, ly, lw, lh, (u0 + u1) / 2 - 0.03, (u0 + u1) / 2 + 0.03, 0, hgt, 'rgba(0,0,0,.35)');
    }
    function windowAt(side, lx, ly, lw, lh, u0, u1, z0, z1, glow) {
      face(side, lx, ly, lw, lh, u0, u1, z0, z1, glow === false ? '#3f3a33' : GLASS, '#5b3f24');
    }
    function chim(lx, ly, z0, z1, seed) {
      box(lx, ly, 0.16, 0.16, z0, z1, '#a89a86', '#6f6454', '#8e8271');
      if (!ghost) { var p = P(lx + 0.08, ly + 0.08, z1); smoke(p[0], p[1], time, seed); }
    }
    function flag(lx, ly, z0, pole, c1, c2) { iso.flag(tx + lx, ty + ly, z + z0, pole, c1, c2); }
    function warn(lx, ly) { var p = P(lx, ly, (TOP[type] || 40) + 4); A.bubbleAt(p[0], p[1], '!', '#a3301f'); }
    function logPile(lx, ly, n, rows) {
      // stacked logs seen end-on
      for (var r = 0; r < rows; r++) for (var k = 0; k < n - r; k++) {
        var p = P(lx + k * 0.14 + r * 0.07, ly, 6 + r * 11);
        ctx.fillStyle = '#a9743f'; ctx.beginPath(); ctx.ellipse(p[0], p[1], 6.2, 6.2, 0, 0, TAU); ctx.fill();
        ctx.strokeStyle = '#4b2f1c'; ctx.lineWidth = 1.1; ctx.stroke();
        ctx.fillStyle = '#e3c186'; ctx.beginPath(); ctx.ellipse(p[0], p[1], 3, 3, 0, 0, TAU); ctx.fill();
      }
    }
    function barrel(lx, ly, z0) {
      var p1 = P(lx, ly, z0), p2 = P(lx, ly, z0 + 9);
      ctx.fillStyle = '#a9743f'; ctx.fillRect(p1[0] - 6, p2[1], 12, p1[1] - p2[1]);
      ctx.strokeStyle = '#4b2f1c'; ctx.lineWidth = 1.1; ctx.strokeRect(p1[0] - 6, p2[1], 12, p1[1] - p2[1]);
      ctx.fillStyle = '#d9b47a'; ctx.beginPath(); ctx.ellipse(p1[0], p2[1], 6, 2.6, 0, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#5b3a1c'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(p1[0] - 6, (p1[1] + p2[1]) / 2); ctx.lineTo(p1[0] + 6, (p1[1] + p2[1]) / 2); ctx.stroke();
    }
    function goods(lx, ly, cols) {
      for (var k = 0; k < cols.length; k++) {
        var p = P(lx + k * 0.12, ly, 9 + (k % 2) * 3);
        ctx.fillStyle = cols[k]; ctx.beginPath(); ctx.arc(p[0], p[1], 4.4, 0, TAU); ctx.fill();
        ctx.strokeStyle = 'rgba(60,35,10,.6)'; ctx.lineWidth = 0.9; ctx.stroke();
      }
    }

    // soft ground shadow under the footprint
    if (!ghost) {
      iso.poly(iso.q4([[tx + 0.15, ty + 0.15], [tx + w + 0.1, ty + 0.15], [tx + w + 0.1, ty + h + 0.1], [tx + 0.15, ty + h + 0.1]], z - 1), 'rgba(20,16,8,.22)');
    }
    ctx.lineJoin = 'round';

    if (type === 'house') {
      var up = b.level === 2;
      box(0.2, 0.2, 1.6, 1.6, -3, 1, '#cdb88c', '#9c8a68', '#b8a582');
      var wh = up ? 27 : 19;
      box(0.34, 0.34, 1.32, 1.32, 0, wh, PLAS.top, PLAS.l, PLAS.r);
      // timber frame
      face('R', 0.34, 0.34, 1.32, 1.32, 0.06, 0.12, 0, wh, TIMBER);
      face('R', 0.34, 0.34, 1.32, 1.32, 0.88, 0.94, 0, wh, TIMBER);
      face('L', 0.34, 0.34, 1.32, 1.32, 0.44, 0.5, 0, wh, TIMBER);
      face('L', 0.34, 0.34, 1.32, 1.32, 0.06, 0.12, 0, wh, TIMBER);
      face('L', 0.34, 0.34, 1.32, 1.32, 0.88, 0.94, 0, wh, TIMBER);
      door('R', 0.34, 0.34, 1.32, 1.32, 0.34, 0.6, 11);
      windowAt('R', 0.34, 0.34, 1.32, 1.32, 0.68, 0.84, 8, 15);
      windowAt('L', 0.34, 0.34, 1.32, 1.32, 0.24, 0.42, 8, 15);
      if (up) {
        windowAt('R', 0.34, 0.34, 1.32, 1.32, 0.24, 0.42, 18, 23);
        windowAt('L', 0.34, 0.34, 1.32, 1.32, 0.62, 0.8, 18, 23);
        roofX(0.26, 0.26, 1.48, 1.48, wh, 18, '#7d8ea8', '#4a5a74', '#5f7190');
        // dormer
        face('R', 0.26, 0.26, 1.48, 1.48, 0.36, 0.52, wh + 2, wh + 10, '#f6d77a', '#3f4a5e');
      } else {
        roofX(0.26, 0.26, 1.48, 1.48, wh, 17, '#d9b25e', '#a37d38', '#b8903f');
      }
      chim(1.22, 0.5, wh + 2, wh + (up ? 24 : 20), b.id * 1.7);
      if (!ghost && !b.served) warn(1.72, 0.22);

    } else if (type === 'towncenter') {
      box(0.18, 0.18, 2.64, 2.64, -5, 4, '#cbb894', '#9c8a6a', '#bda988');
      // corner towers
      [[0.22, 0.22], [2.28, 0.22], [0.22, 2.28], [2.28, 2.28]].forEach(function (c) {
        box(c[0], c[1], 0.5, 0.5, 0, 30, STONE.top, STONE.l, STONE.r);
        pyr(c[0] - 0.05, c[1] - 0.05, 0.6, 0.6, 30, 13, col.main, col.dark);
      });
      // keep
      box(0.82, 0.82, 1.36, 1.36, 0, 38, STONE.top, STONE.l, STONE.r);
      // crenellations along the front faces
      for (var k = 0; k < 5; k++) {
        box(0.82 + k * 0.26, 2.1, 0.15, 0.12, 38, 43, STONE.top, STONE.l, STONE.r);
        box(2.08, 0.82 + k * 0.26, 0.12, 0.15, 38, 43, STONE.top, STONE.l, STONE.r);
      }
      // slate band + gate
      face('R', 0.82, 0.82, 1.36, 1.36, 0.38, 0.62, 0, 15, '#4b3a28', '#2c1f14');
      face('R', 0.82, 0.82, 1.36, 1.36, 0.43, 0.57, 0, 15, '#2c1f14');
      windowAt('R', 0.82, 0.82, 1.36, 1.36, 0.14, 0.28, 20, 28);
      windowAt('L', 0.82, 0.82, 1.36, 1.36, 0.4, 0.55, 20, 28);
      // roof pavilion
      pyr(0.94, 0.94, 1.12, 1.12, 38, 17, col.main, col.dark);
      flag(1.5, 1.5, 52, 26, team, '#1a1a1a');
      // small side hall
      box(0.34, 1.0, 0.5, 0.9, 0, 20, PLAS.top, PLAS.l, PLAS.r);
      roofX(0.3, 0.96, 0.58, 0.98, 20, 10, col.trim, iso.shade(col.trim, 0.72), col.dark);
      door('R', 0.34, 1.0, 0.5, 0.9, 0.35, 0.65, 10);

    } else if (type === 'market') {
      iso.poly(iso.q4([[tx + 0.1, ty + 0.1], [tx + 1.9, ty + 0.1], [tx + 1.9, ty + 1.9], [tx + 0.1, ty + 1.9]], z), '#e3d1a2', 'rgba(110,85,45,.4)', 1);
      function stall(lx, ly, c1, c2) {
        box(lx, ly, 0.7, 0.5, 0, 7, '#8a5a2b', '#5b3b1e', '#744a26');
        // four posts + slanted striped awning
        var A1 = P(lx, ly, 16), B1 = P(lx + 0.7, ly, 16), C1 = P(lx + 0.7, ly + 0.5, 10), D1 = P(lx, ly + 0.5, 10);
        iso.poly([A1, B1, C1, D1], c1, iso.shade(c1, 0.65), 1);
        for (var s = 1; s < 4; s += 2) {
          var f0 = s / 4, f1 = (s + 1) / 4;
          iso.poly([
            [A1[0] + (B1[0] - A1[0]) * f0, A1[1] + (B1[1] - A1[1]) * f0],
            [A1[0] + (B1[0] - A1[0]) * f1, A1[1] + (B1[1] - A1[1]) * f1],
            [D1[0] + (C1[0] - D1[0]) * f1, D1[1] + (C1[1] - D1[1]) * f1],
            [D1[0] + (C1[0] - D1[0]) * f0, D1[1] + (C1[1] - D1[1]) * f0]
          ], c2, null);
        }
        var p1 = P(lx, ly, 10), p2 = P(lx, ly + 0.5, 10), p3 = P(lx + 0.7, ly, 10);
        ctx.strokeStyle = '#4b2f1c'; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.moveTo(p1[0], p1[1]); ctx.lineTo(p1[0], p1[1] + 10); ctx.moveTo(p2[0], p2[1]); ctx.lineTo(p2[0], p2[1] + 10); ctx.moveTo(p3[0], p3[1]); ctx.lineTo(p3[0], p3[1] + 10); ctx.stroke();
      }
      stall(0.24, 0.3, col.main, col.light);
      stall(1.05, 0.62, col.trim, col.light);
      goods(0.36, 0.42, ['#c9823a', '#b3282d', '#e3b43f']);
      goods(1.12, 0.78, ['#8a5a2b', '#e2b743', '#c9a24a']);
      flag(1.72, 0.24, 0, 24, col.main, col.dark);

    } else if (type === 'woodcutter') {
      box(0.22, 0.26, 0.95, 0.95, -2, 1, '#cdb88c', '#9c8a68', '#b8a582');
      box(0.3, 0.34, 0.78, 0.78, 0, 16, PLAS_W.top, PLAS_W.l, PLAS_W.r);
      roofX(0.24, 0.28, 0.9, 0.9, 16, 14, '#a8763f', '#6f4a26', '#8a5f30');
      door('R', 0.3, 0.34, 0.78, 0.78, 0.3, 0.62, 10);
      logPile(1.32, 1.42, 3, 2);
      // stump and axe
      var st = P(1.55, 0.72, 10);
      ctx.fillStyle = '#8a5a2b'; ctx.beginPath(); ctx.ellipse(st[0], st[1], 7, 5.5, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#d9b47a'; ctx.beginPath(); ctx.ellipse(st[0], st[1] - 1, 5.6, 4.2, 0, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#6b4a2a'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(st[0] + 1, st[1] - 2); ctx.lineTo(st[0] + 9, st[1] - 14); ctx.stroke();
      ctx.fillStyle = '#d7dde0'; ctx.beginPath(); ctx.moveTo(st[0] + 7, st[1] - 12); ctx.lineTo(st[0] + 13, st[1] - 15); ctx.lineTo(st[0] + 11, st[1] - 9); ctx.closePath(); ctx.fill();
      if (!ghost && b.status === 'nosrc') warn(1.7, 0.24);

    } else if (type === 'sawmill') {
      box(0.2, 0.22, 1.6, 1.6, -3, 1, '#cdb88c', '#9c8a68', '#b8a582');
      box(0.28, 0.32, 0.92, 0.92, 0, 18, PLAS.top, PLAS.l, PLAS.r);
      roofX(0.22, 0.26, 1.04, 1.04, 18, 13, '#b98a4a', '#7a5a2c', '#8f6a38');
      door('R', 0.28, 0.32, 0.92, 0.92, 0.32, 0.66, 11);
      // big saw disc on a frame
      var sp = P(1.52, 1.02, 20);
      ctx.strokeStyle = '#5b3d22'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(sp[0] - 8, sp[1] + 12); ctx.lineTo(sp[0], sp[1] + 2); ctx.moveTo(sp[0] + 8, sp[1] + 12); ctx.lineTo(sp[0], sp[1] + 2); ctx.stroke();
      var ang = ghost ? 0 : time * 2.4;
      ctx.save(); ctx.translate(sp[0], sp[1]); ctx.rotate(ang);
      ctx.fillStyle = '#d7dde0'; ctx.beginPath(); ctx.ellipse(0, 0, 8, 15, 0, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#5c666b'; ctx.lineWidth = 1.6; ctx.stroke();
      ctx.strokeStyle = '#7c8589'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(0, -14); ctx.lineTo(0, 14); ctx.moveTo(-7, 0); ctx.lineTo(7, 0); ctx.stroke();
      ctx.restore();
      ctx.fillStyle = '#8a5a2b'; ctx.beginPath(); ctx.arc(sp[0], sp[1], 2.6, 0, TAU); ctx.fill();
      // plank stack
      box(1.02, 1.42, 0.62, 0.3, 0, 4, '#e0bd82', '#a37d4a', '#c9a468');
      box(1.08, 1.46, 0.54, 0.26, 4, 7.5, '#e9c98f', '#a37d4a', '#d2ae72');
      if (!ghost && b.status === 'noinput') warn(1.7, 0.24);

    } else if (type === 'quarry') {
      iso.poly(iso.q4([[tx + 0.16, ty + 0.16], [tx + 1.84, ty + 0.16], [tx + 1.84, ty + 1.84], [tx + 0.16, ty + 1.84]], z), 'rgba(105,105,96,.55)');
      box(0.28, 0.74, 0.56, 0.42, 0, 13, '#c3c9cc', '#7d8286', '#a3a9ac');
      box(0.9, 0.3, 0.5, 0.5, 0, 22, '#d0d5d7', '#868b8e', '#adb3b6');
      box(1.04, 0.42, 0.26, 0.26, 22, 27, '#dde1e2', '#868b8e', '#b5babd');
      box(0.52, 1.14, 0.5, 0.4, 0, 8, '#b3b9bc', '#70757a', '#959b9e');
      box(1.3, 1.2, 0.42, 0.36, 0, 6, '#c3c9cc', '#70757a', '#959b9e');
      // wooden crane
      var cp = P(1.5, 0.62, 0);
      ctx.strokeStyle = '#5b3d22'; ctx.lineWidth = 3; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(cp[0], cp[1]); ctx.lineTo(cp[0], cp[1] - 34); ctx.lineTo(cp[0] - 26, cp[1] - 34); ctx.stroke();
      ctx.strokeStyle = '#3a2a1a'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(cp[0] - 22, cp[1] - 34); ctx.lineTo(cp[0] - 22, cp[1] - 16 - (ghost ? 0 : Math.sin(time * 1.5 + b.id) * 2)); ctx.stroke();
      ctx.lineCap = 'butt';
      ctx.fillStyle = '#b8bcbd'; ctx.beginPath(); ctx.arc(cp[0] - 22, cp[1] - 10, 6, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#6b7073'; ctx.lineWidth = 1; ctx.stroke();
      if (!ghost && b.status === 'depleted') warn(1.7, 0.24);

    } else if (type === 'farm') {
      // planted field rows across the tile
      for (var r = 0; r < 6; r++) {
        var f = 0.16 + r * 0.135;
        var ra = P(0.14, 0.14 + f), rb = P(1.86, 0.14 + f);
        ctx.strokeStyle = 'rgba(150,110,35,.7)'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(ra[0], ra[1]); ctx.lineTo(rb[0], rb[1]); ctx.stroke();
      }
      for (var g = 0; g < 16; g++) {
        var gx = 0.2 + iso.hash(g, 3) * 1.6, gy = 0.2 + iso.hash(4, g) * 1.6;
        var gp = P(gx, gy, 3);
        ctx.fillStyle = '#e8c95a'; ctx.beginPath(); ctx.ellipse(gp[0], gp[1], 2.4, 3.4, 0.3, 0, TAU); ctx.fill();
      }
      // little barn
      box(0.16, 0.16, 0.56, 0.46, 0, 12, PLAS.top, PLAS.l, PLAS.r);
      roofX(0.11, 0.11, 0.66, 0.56, 12, 10, '#b5543f', '#7a3327', '#8f4232');
      door('R', 0.16, 0.16, 0.56, 0.46, 0.3, 0.7, 8);
      // haystack
      var hp = P(1.5, 1.45, 0);
      ctx.fillStyle = '#d9b24c'; ctx.beginPath(); ctx.moveTo(hp[0] - 12, hp[1]); ctx.quadraticCurveTo(hp[0] - 10, hp[1] - 14, hp[0], hp[1] - 18); ctx.quadraticCurveTo(hp[0] + 10, hp[1] - 14, hp[0] + 12, hp[1]); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#8a6a2a'; ctx.lineWidth = 1; ctx.stroke();

    } else if (type === 'mill') {
      box(0.56, 0.56, 0.88, 0.88, -3, 1, '#cdb88c', '#9c8a68', '#b8a582');
      box(0.6, 0.6, 0.8, 0.8, 0, 30, '#e8dcc2', '#b3a586', '#d4c6a6');
      pyr(0.54, 0.54, 0.92, 0.92, 30, 13, '#8a6a4a', '#5e4630');
      door('R', 0.6, 0.6, 0.8, 0.8, 0.32, 0.66, 12);
      windowAt('L', 0.6, 0.6, 0.8, 0.8, 0.34, 0.56, 16, 23);
      // sails on the front-right, turning slowly
      var hub = P(1.04, 1.04, 34);
      var a = ghost ? 0.4 : time * 0.8 + b.id;
      ctx.save(); ctx.translate(hub[0], hub[1]); ctx.rotate(a);
      for (var s = 0; s < 4; s++) {
        ctx.rotate(Math.PI / 2);
        ctx.strokeStyle = '#5b3d22'; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -34); ctx.stroke();
        ctx.fillStyle = '#f3e6c8'; ctx.fillRect(-6, -31, 12, 21);
        ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 1; ctx.strokeRect(-6, -31, 12, 21);
        ctx.beginPath(); ctx.moveTo(-6, -24); ctx.lineTo(6, -24); ctx.moveTo(-6, -17); ctx.lineTo(6, -17); ctx.stroke();
      }
      ctx.restore();
      ctx.fillStyle = col.trim; ctx.beginPath(); ctx.arc(hub[0], hub[1], 4, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#5b3d22'; ctx.lineWidth = 1.2; ctx.stroke();

    } else if (type === 'bakery') {
      box(0.2, 0.2, 1.6, 1.6, -3, 1, '#cdb88c', '#9c8a68', '#b8a582');
      box(0.3, 0.34, 1.0, 0.95, 0, 19, PLAS_W.top, PLAS_W.l, PLAS_W.r);
      roofX(0.24, 0.28, 1.12, 1.07, 19, 15, '#c26a3a', '#7d3f20', '#a8582e');
      door('R', 0.3, 0.34, 1.0, 0.95, 0.3, 0.62, 11);
      windowAt('L', 0.3, 0.34, 1.0, 0.95, 0.3, 0.52, 9, 15);
      // domed oven
      var ov = P(1.52, 1.34, 0);
      ctx.fillStyle = '#b8a48a'; ctx.beginPath(); ctx.ellipse(ov[0], ov[1] - 2, 15, 17, 0, Math.PI, 0); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#5b4a35'; ctx.lineWidth = 1.4; ctx.stroke();
      ctx.fillStyle = '#3a2413'; ctx.beginPath(); ctx.ellipse(ov[0], ov[1] - 2, 7, 8, 0, Math.PI, 0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#f2a03a'; ctx.beginPath(); ctx.ellipse(ov[0], ov[1] - 1, 4, 4.6, 0, Math.PI, 0); ctx.closePath(); ctx.fill();
      chim(0.42, 0.5, 22, 44, b.id * 1.3);
      // bread sign
      var bg = P(0.34, 1.3, 26);
      ctx.strokeStyle = '#3a2413'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(bg[0], bg[1]); ctx.lineTo(bg[0], bg[1] - 8); ctx.stroke();
      ctx.fillStyle = '#c9823a'; ctx.beginPath(); ctx.ellipse(bg[0], bg[1] - 2, 8, 5, 0.2, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 1; ctx.stroke();
      if (!ghost && b.status === 'noinput') warn(1.7, 0.24);

    } else if (type === 'brewery') {
      box(0.2, 0.2, 1.6, 1.6, -3, 1, '#cdb88c', '#9c8a68', '#b8a582');
      box(0.28, 0.32, 0.95, 0.9, 0, 20, PLAS_W.top, PLAS_W.l, PLAS_W.r);
      roofX(0.22, 0.26, 1.07, 1.02, 20, 14, '#8a5a2b', '#573718', '#744a24');
      door('R', 0.28, 0.32, 0.95, 0.9, 0.3, 0.62, 11);
      windowAt('L', 0.28, 0.32, 0.95, 0.9, 0.28, 0.5, 9, 15);
      // copper brew vat
      var vp = P(1.5, 1.3, 0);
      ctx.fillStyle = '#b5763a'; ctx.beginPath(); ctx.moveTo(vp[0] - 13, vp[1] - 24); ctx.lineTo(vp[0] + 13, vp[1] - 24); ctx.lineTo(vp[0] + 11, vp[1] - 2); ctx.lineTo(vp[0] - 11, vp[1] - 2); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#5b3a1c'; ctx.lineWidth = 1.4; ctx.stroke();
      ctx.fillStyle = '#e3b45f'; ctx.beginPath(); ctx.ellipse(vp[0], vp[1] - 24, 13, 4.6, 0, 0, TAU); ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#8a5a2b'; ctx.fillRect(vp[0] - 3, vp[1] - 2, 6, 5);
      barrel(1.38, 0.62, 0);
      chim(0.42, 0.5, 22, 42, b.id * 0.9);
      if (!ghost && b.status === 'noinput') warn(1.7, 0.24);

    } else if (type === 'church') {
      box(0.2, 0.2, 1.6, 1.6, -3, 1, '#cdb88c', '#9c8a68', '#b8a582');
      box(0.3, 0.74, 1.4, 0.58, 0, 24, '#e9dcc0', '#b4a482', '#d2c3a0');
      roofX(0.24, 0.68, 1.52, 0.7, 24, 17, '#7a6a55', '#3f3428', '#d9cdb2');
      // tall tower in front
      box(0.86, 0.9, 0.54, 0.54, 0, 46, '#ddd2b8', '#a39478', '#c6b898');
      pyr(0.8, 0.84, 0.66, 0.66, 46, 20, '#6c5a48', '#4a3d30');
      // cross on the spire
      var cp = P(1.13, 1.17, 66);
      ctx.strokeStyle = col.trim; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(cp[0], cp[1]); ctx.lineTo(cp[0], cp[1] - 12); ctx.moveTo(cp[0] - 5, cp[1] - 7); ctx.lineTo(cp[0] + 5, cp[1] - 7); ctx.stroke();
      ctx.lineCap = 'butt';
      // rose window + door
      var rw = P(0.86 + 0.54, 0.9 + 27 / 54, 31);
      ctx.fillStyle = '#f6d77a'; ctx.beginPath(); ctx.arc(rw[0] + 2, rw[1], 5, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#5b4a35'; ctx.lineWidth = 1.2; ctx.stroke();
      face('R', 0.86, 0.9, 0.54, 0.54, 0.32, 0.68, 0, 15, '#4b3a28', '#2c1f14');
      face('L', 0.3, 0.74, 1.4, 0.58, 0.2, 0.3, 8, 19, GLASS, '#5b4a35');
      face('L', 0.3, 0.74, 1.4, 0.58, 0.7, 0.8, 8, 19, GLASS, '#5b4a35');

    } else if (type === 'barracks') {
      box(0.2, 0.2, 1.6, 1.6, -3, 1, '#bdb6a2', '#8b8472', '#a8a18e');
      box(0.3, 0.3, 1.4, 1.4, 0, 21, STONE.top, STONE.l, STONE.r);
      roofX(0.24, 0.24, 1.52, 1.52, 21, 16, '#59606e', '#2f3440', '#4a515e');
      door('R', 0.3, 0.3, 1.4, 1.4, 0.38, 0.62, 14);
      windowAt('L', 0.3, 0.3, 1.4, 1.4, 0.2, 0.32, 9, 15, false);
      windowAt('L', 0.3, 0.3, 1.4, 1.4, 0.68, 0.8, 9, 15, false);
      // crossed swords over the door
      var sw = P(1.7, 1.0, 17);
      ctx.strokeStyle = '#e3e8ea'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(sw[0] - 7, sw[1] - 9); ctx.lineTo(sw[0] + 7, sw[1] + 5); ctx.moveTo(sw[0] + 7, sw[1] - 9); ctx.lineTo(sw[0] - 7, sw[1] + 5); ctx.stroke();
      ctx.strokeStyle = col.trim; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(sw[0] - 8, sw[1] + 2); ctx.lineTo(sw[0] - 4, sw[1] + 6); ctx.moveTo(sw[0] + 8, sw[1] + 2); ctx.lineTo(sw[0] + 4, sw[1] + 6); ctx.stroke();
      ctx.lineCap = 'butt';
      // banner + training dummy
      flag(0.44, 0.4, 37, 24, team, '#1a1a1a');
      var dm = P(0.42, 1.5, 0);
      ctx.strokeStyle = '#5b3d22'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(dm[0], dm[1]); ctx.lineTo(dm[0], dm[1] - 18); ctx.moveTo(dm[0] - 7, dm[1] - 13); ctx.lineTo(dm[0] + 7, dm[1] - 13); ctx.stroke();
      ctx.fillStyle = '#c9a35a'; ctx.beginPath(); ctx.arc(dm[0], dm[1] - 20, 4.4, 0, TAU); ctx.fill();

    } else if (type === 'tower') {
      box(0.24, 0.24, 1.52, 1.52, -3, 1, '#b3b9bc', '#868b8e', '#9da3a6');
      box(0.58, 0.58, 0.84, 0.84, 0, 46, '#c3c9cc', '#7b8184', '#a2a8ab');
      // battlements
      for (var t2 = 0; t2 < 4; t2++) {
        box(0.58 + t2 * 0.235, 1.3, 0.14, 0.12, 46, 52, '#d0d5d7', '#7b8184', '#a2a8ab');
        box(1.3, 0.58 + t2 * 0.235, 0.12, 0.14, 46, 52, '#d0d5d7', '#7b8184', '#a2a8ab');
      }
      // dark top floor + flag
      box(0.74, 0.74, 0.52, 0.52, 46, 50, '#5e6467', '#3c4144', '#4c5255');
      flag(1.0, 1.0, 50, 26, team, '#1a1a1a');
      // arrow slits
      face('R', 0.58, 0.58, 0.84, 0.84, 0.44, 0.54, 20, 32, '#2c3033');
      face('L', 0.58, 0.58, 0.84, 0.84, 0.44, 0.54, 28, 40, '#2c3033');
      face('R', 0.58, 0.58, 0.84, 0.84, 0.3, 0.46, 0, 14, '#4b3a28');
      if (!ghost && b.flash > 0) {
        var fl = P(1.0, 1.0, 56);
        ctx.fillStyle = 'rgba(255,240,170,' + Math.min(0.8, b.flash * 4) + ')';
        ctx.beginPath(); ctx.arc(fl[0], fl[1], 9, 0, TAU); ctx.fill();
      }
    }

    // damage marks + health bar + fire smoke
    if (!ghost) {
      if (b.hitT > 0) {
        iso.poly(iso.q4([[tx + 0.1, ty + 0.1], [tx + w - 0.1, ty + 0.1], [tx + w - 0.1, ty + h - 0.1], [tx + 0.1, ty + h - 0.1]], z + 1), 'rgba(255,240,200,' + Math.min(0.5, b.hitT * 1.5).toFixed(2) + ')');
      }
      if (b.hp < b.maxHp) {
        var c0 = P(w / 2, h / 2, TOP[type] - 14);
        hpBar(c0[0], c0[1], 40, b.hp / b.maxHp);
      }
      if (b.hp < b.maxHp * 0.75 && type !== 'house' && type !== 'tower') {
        var sm = P(w * 0.72, h * 0.3, 26 + (TOP[type] || 40) * 0.3);
        smoke(sm[0], sm[1], time * 1.4, b.id * 2.1 + 3);
      }
    }
  }

  // Upright health bar in base pixels.
  function hpBar(x, y, w, frac, hgt) {
    frac = Math.max(0, Math.min(1, frac));
    var h = hgt || 4.5;
    ctx.fillStyle = 'rgba(20,12,6,.72)';
    ctx.fillRect(x - w / 2, y - h / 2, w, h);
    ctx.fillStyle = frac > 0.55 ? '#7fc25a' : frac > 0.28 ? '#e8c14a' : '#d9563f';
    if (frac > 0) ctx.fillRect(x - w / 2 + 1, y - h / 2 + 1, Math.max(1.5, (w - 2) * frac), h - 2);
  }
  A.hpBar = hpBar;

  // Warning bubble at a base-pixel point.
  function bubbleAt(x, y, txt, col) {
    ctx.fillStyle = '#fff4d6'; ctx.beginPath(); ctx.arc(x, y, 9, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(90,60,30,.8)'; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.fillStyle = col; ctx.font = 'bold 13px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(txt, x, y + 0.5);
  }
  A.bubbleAt = bubbleAt;

  A.setCtxB = setCtx;
  A.drawBuilding = drawBuilding;
})(window.CC = window.CC || {});
