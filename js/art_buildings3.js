(function (CC) {
  'use strict';
  var BAn = CC.BA, iso = CC.iso, TAU = Math.PI * 2, sh = iso.shade;
  var ctx = null;
  BAn.setters.push(function (c) { ctx = c; });
  var T = BAn.T, C = BAn.C, PAINT = BAn.PAINT;
  var courses = BAn.courses, quoins = BAn.quoins, timberWall = BAn.timberWall, win = BAn.win, door = BAn.door,
    tilesX = BAn.tilesX, tilesY = BAn.tilesY, ridgeX = BAn.ridgeX, ridgeY = BAn.ridgeY, thatchX = BAn.thatchX, chimney = BAn.chimney,
    groundShadow = BAn.groundShadow, barrelAt = BAn.barrelAt, sackAt = BAn.sackAt, crateAt = BAn.crateAt, haystackAt = BAn.haystackAt,
    bushAt = BAn.bushAt, fenceRun = BAn.fenceRun, washLine = BAn.washLine, logStack = BAn.logStack, plankStack = BAn.plankStack, logAt = BAn.logAt,
    cartAt = BAn.cartAt, wellAt = BAn.wellAt, pumpkinAt = BAn.pumpkinAt, wallBanner = BAn.wallBanner;
  // ---------- painters: each one paints the static body of a building at T.set(tx, ty, z, col) ----------

  PAINT.sawmill = function (b, col) {
    T.poly([[0.06, 0.08, 0], [1.94, 0.08, 0], [1.94, 1.92, 0], [0.06, 1.92, 0]], 'rgba(130,102,58,.3)');
    // timber shed
    T.box(0.22, 0.28, 1.06, 1.0, -3, 3, C.stoneT, C.stoneL, C.stoneR);
    T.box(0.3, 0.34, 0.9, 0.86, 3, 25, C.plas2T, C.plas2L, C.plas2R);
    timberWall('R', 0.3, 0.34, 0.9, 0.86, 3, 25, C.timber);
    timberWall('L', 0.3, 0.34, 0.9, 0.86, 3, 25, C.timber);
    // open doorway with planks stacked inside
    T.face('R', 0.3, 0.34, 0.9, 0.86, 0.24, 0.78, 3, 16, '#2c1c0e', '#3a2514', 1.1);
    T.face('R', 0.3, 0.34, 0.9, 0.86, 0.3, 0.72, 3, 8.5, '#d9b47c', 'rgba(60,40,18,.6)', 0.7);
    T.face('R', 0.3, 0.34, 0.9, 0.86, 0.3, 0.72, 5.6, 6.2, 'rgba(60,40,18,.45)');
    win('L', 0.3, 0.34, 0.9, 0.86, 0.28, 0.56, 12, 20, { shutter: col.main, frame: '#d8c9a6' });
    T.roofX(0.22, 0.26, 1.06, 1.02, 25, 15, C.woodT, '#6e4a24', C.plasR);
    tilesX(0.22, 0.26, 1.06, 1.02, 25, 15, 5, 'rgba(30,16,8,.38)');
    ridgeX(0.22, 0.26, 1.06, 1.02, 25, 15, col.trim);
    // open saw lean-to at the front-right
    [[1.12, 0.62], [1.8, 0.62], [1.8, 1.3], [1.12, 1.3]].forEach(function (c) {
      T.box(c[0] - 0.045, c[1] - 0.045, 0.09, 0.09, 0, 21, C.woodT, C.woodL, C.woodR);
    });
    T.poly([[1.02, 0.52, 23.5], [1.9, 0.52, 23.5], [1.9, 1.4, 18], [1.02, 1.4, 18]], C.woodT, '#5c3d1e', 1);
    for (var k = 1; k < 5; k++) {
      var yy = 0.52 + 0.88 * k / 5, zz = 23.5 - 5.5 * k / 5;
      var a = T.P(1.02, yy, zz), c = T.P(1.9, yy, zz);
      ctx.strokeStyle = 'rgba(60,38,16,.5)'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(c[0], c[1]); ctx.stroke();
    }
    // saw table block (the blade is drawn live)
    T.box(1.2, 0.86, 0.14, 0.42, 0, 5, C.woodT, C.woodL, C.woodR, 'rgba(50,30,12,.6)');
    T.box(1.3, 1.02, 0.3, 0.1, 0, 8, C.woodT, C.woodL, C.woodR, 'rgba(50,30,12,.6)');
    // plank stacks and log deck
    plankStack(0.16, 1.34, 0, 3, 1.05);
    plankStack(0.2, 1.62, 0, 2, 0.95);
    logAt(0.78, 1.7, 0.52, 0, 1);
    logAt(1.44, 1.5, 0.5, 0, 0);
    // sawdust heap
    var sd = T.P(0.6, 1.16, 0);
    ctx.fillStyle = '#ead6a6'; ctx.beginPath(); ctx.moveTo(sd[0] - 10, sd[1]); ctx.quadraticCurveTo(sd[0], sd[1] - 10, sd[0] + 10, sd[1]); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#b79c6c'; ctx.lineWidth = 0.8; ctx.stroke();
    bushAt(1.88, 1.84, 0, 0.9, false);
  };

  function stoneBlock(lx, ly, lw, lh, z0, z1) {
    T.box(lx, ly, lw, lh, z0, z1, '#d7dbdc', '#868c90', '#b2b7ba', 'rgba(60,64,66,.5)');
    T.face('R', lx, ly, lw, lh, 0.05, 0.95, z1 - 1.8, z1, 'rgba(255,255,255,.3)');
    T.face('L', lx, ly, lw, lh, 0.05, 0.95, z1 - 1.8, z1, 'rgba(255,255,255,.14)');
    T.face('R', lx, ly, lw, lh, 0.47, 0.51, z0, z1, 'rgba(60,64,66,.35)');
    T.face('R', lx, ly, lw, lh, 0, 1, z0 + (z1 - z0) * 0.5 - 0.4, z0 + (z1 - z0) * 0.5 + 0.4, 'rgba(60,64,66,.25)');
  }

  PAINT.quarry = function (b, col) {
    T.poly([[0.04, 0.06, 0], [1.96, 0.06, 0], [1.96, 1.94, 0], [0.04, 1.94, 0]], 'rgba(150,150,140,.5)');
    // cut stone blocks
    stoneBlock(0.26, 0.56, 0.56, 0.5, 0, 13);
    stoneBlock(0.92, 0.26, 0.5, 0.48, 0, 22);
    stoneBlock(1.0, 0.34, 0.34, 0.32, 22, 28);
    stoneBlock(0.52, 1.14, 0.52, 0.42, 0, 8);
    stoneBlock(1.32, 1.32, 0.42, 0.36, 0, 6);
    // rubble
    for (var i = 0; i < 9; i++) {
      var rp = T.P(0.2 + iso.hash(i, 4) * 1.6, 0.3 + iso.hash(i, 9) * 1.5, 2);
      ctx.fillStyle = i % 2 ? '#9aa0a2' : '#b3b9bc'; ctx.beginPath(); ctx.arc(rp[0], rp[1], 2 + iso.hash(i, 2) * 2, 0, TAU); ctx.fill();
    }
    // wooden crane post and jib (rope and block are drawn live)
    var p0 = T.P(1.6, 0.56, 0), p1 = T.P(1.6, 0.56, 42), p2 = T.P(1.14, 0.56, 42), pb = T.P(1.32, 0.56, 42);
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#6b4a28'; ctx.lineWidth = 3.2; ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.lineTo(p2[0], p2[1]); ctx.stroke();
    ctx.strokeStyle = '#8a6335'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(T.P(1.6, 0.56, 30)[0], T.P(1.6, 0.56, 30)[1]); ctx.lineTo(pb[0], pb[1]); ctx.stroke();
    ctx.strokeStyle = '#5e4022'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(T.P(1.72, 0.56, 16)[0], T.P(1.72, 0.56, 16)[1]); ctx.stroke();
    ctx.lineCap = 'butt';
    ctx.fillStyle = col.trim; ctx.beginPath(); ctx.arc(p1[0], p1[1], 2.6, 0, TAU); ctx.fill();
    // pickaxe and sledge leaning on the big block
    var t1 = T.P(0.74, 0.86, 16), t2 = T.P(0.86, 0.9, 0);
    ctx.strokeStyle = '#6b4a28'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(t1[0], t1[1]); ctx.lineTo(t2[0], t2[1]); ctx.stroke();
    ctx.strokeStyle = '#cfd5d8'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(t1[0] - 6, t1[1] - 1); ctx.quadraticCurveTo(t1[0], t1[1] - 5, t1[0] + 6, t1[1] + 1); ctx.stroke();
    // wheelbarrow
    var wb = T.P(1.02, 1.72, 0);
    groundShadow(wb, 11, 4.6);
    ctx.fillStyle = '#8a6238'; ctx.beginPath(); ctx.moveTo(wb[0] - 10, wb[1] - 12); ctx.lineTo(wb[0] + 7, wb[1] - 12); ctx.lineTo(wb[0] + 5, wb[1] - 5); ctx.lineTo(wb[0] - 8, wb[1] - 5); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#4f3418'; ctx.lineWidth = 1; ctx.stroke();
    ctx.fillStyle = '#c3c9cc'; ctx.beginPath(); ctx.ellipse(wb[0] - 1, wb[1] - 13, 7, 3.4, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = '#6b7073'; ctx.lineWidth = 0.8; ctx.stroke();
    ctx.fillStyle = '#6b4a28'; ctx.beginPath(); ctx.arc(wb[0] + 8, wb[1] - 5, 4.2, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#6b4a28'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(wb[0] - 8, wb[1] - 10); ctx.lineTo(wb[0] - 17, wb[1] - 9); ctx.stroke();
    // plank ramp, barrels, fence, bushes
    T.poly([[0.18, 1.02, 0], [0.46, 0.98, 0], [0.46, 0.98, 5], [0.18, 1.02, 5]], '#b98a4e', '#5c3d1e', 0.9);
    barrelAt(0.22, 0.3, 0, 0.85);
    fenceRun([[1.9, 0.14], [1.9, 0.5]], 9);
    bushAt(1.86, 1.84, 0, 0.9, false);
    bushAt(0.12, 0.12, 0, 0.8, false);
  };

  PAINT.farm = function (b, col) {
    // ploughed field with furrows
    T.poly([[0.04, 0.06, 0], [1.96, 0.06, 0], [1.96, 1.94, 0], [0.04, 1.94, 0]], '#8f6a3a', 'rgba(70,46,20,.5)', 0.9);
    for (var r = 0; r < 8; r++) {
      var yy = 0.22 + r * 0.21;
      var a = T.P(0.08, yy, 0.5), c = T.P(1.92, yy, 0.5);
      ctx.strokeStyle = r % 2 ? '#6f4f28' : '#a67c46'; ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(c[0], c[1]); ctx.stroke();
    }
    // wheat tufts
    for (var g = 0; g < 40; g++) {
      var gx = 0.14 + iso.hash(g, 3) * 1.74, gy = 0.16 + iso.hash(4, g) * 1.7;
      if (gx < 0.78 && gy < 0.7) continue;
      var gp = T.P(gx, gy, 2);
      ctx.fillStyle = '#e8c95a'; ctx.beginPath(); ctx.ellipse(gp[0], gp[1], 1.9, 3.4, 0.25, 0, TAU); ctx.fill();
      ctx.fillStyle = '#c79c3a'; ctx.beginPath(); ctx.ellipse(gp[0] + 0.7, gp[1] + 0.8, 1, 2, 0.25, 0, TAU); ctx.fill();
    }
    // red barn with cream trim
    T.box(0.1, 0.12, 0.68, 0.58, -2, 2, C.stone2T, C.stone2L, C.stone2R);
    T.box(0.14, 0.16, 0.6, 0.5, 2, 17, '#b3503a', '#7e3524', '#9c4432');
    timberWall('R', 0.14, 0.16, 0.6, 0.5, 2, 17, '#f0e4c8', true);
    timberWall('L', 0.14, 0.16, 0.6, 0.5, 2, 17, '#f0e4c8', true);
    T.face('R', 0.14, 0.16, 0.6, 0.5, 0.28, 0.72, 2, 12, '#5e2a1c', '#2f140d', 1);
    T.fline('R', 0.14, 0.16, 0.6, 0.5, 0.3, 3, 0.7, 11.4, '#f0e4c8', 1.5);
    T.fline('R', 0.14, 0.16, 0.6, 0.5, 0.3, 11.4, 0.7, 3, '#f0e4c8', 1.5);
    T.roofX(0.08, 0.1, 0.72, 0.62, 17, 12, '#6a4a34', '#412c1e', '#b3503a');
    tilesX(0.08, 0.1, 0.72, 0.62, 17, 12, 4, 'rgba(20,10,8,.35)');
    ridgeX(0.08, 0.1, 0.72, 0.62, 17, 12, '#f0e4c8');
    win('R', 0.08, 0.1, 0.72, 0.62, 0.42, 0.6, 19.5, 24.5, { frame: '#8a6a4a', dark: true });
    // haystacks, scarecrow, pumpkins, fence, cart
    haystackAt(1.64, 1.4, 0, 1.05);
    haystackAt(1.4, 1.68, 0, 0.85);
    var sc = T.P(0.94, 1.14, 0);
    ctx.strokeStyle = '#6b4a28'; ctx.lineWidth = 2.4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(sc[0], sc[1]); ctx.lineTo(sc[0], sc[1] - 22); ctx.moveTo(sc[0] - 10, sc[1] - 15); ctx.lineTo(sc[0] + 10, sc[1] - 15); ctx.stroke(); ctx.lineCap = 'butt';
    ctx.fillStyle = col.main; ctx.beginPath(); ctx.moveTo(sc[0] - 8, sc[1] - 18); ctx.lineTo(sc[0] + 8, sc[1] - 18); ctx.lineTo(sc[0] + 6, sc[1] - 8); ctx.lineTo(sc[0] - 7, sc[1] - 8); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(30,18,8,.5)'; ctx.lineWidth = 0.8; ctx.stroke();
    ctx.fillStyle = '#e2bd58'; ctx.beginPath(); ctx.moveTo(sc[0] - 7, sc[1] - 22); ctx.lineTo(sc[0], sc[1] - 30); ctx.lineTo(sc[0] + 7, sc[1] - 22); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ecd09a'; ctx.beginPath(); ctx.arc(sc[0], sc[1] - 21, 3.6, 0, TAU); ctx.fill();
    pumpkinAt(0.56, 1.56, 0, 1); pumpkinAt(0.68, 1.7, 0, 0.9); pumpkinAt(0.46, 1.72, 0, 0.85);
    fenceRun([[0.06, 0.74], [0.06, 1.9], [0.44, 1.92]], 10);
    fenceRun([[1.92, 0.12], [1.92, 0.7]], 10);
    cartAt(1.5, 0.72, 0, 0.75, col, 'hay');
    bushAt(1.86, 0.28, 0, 0.8, false);
  };

  PAINT.mill = function (b, col) {
    T.poly([[0.1, 0.12, 0], [1.9, 0.12, 0], [1.9, 1.88, 0], [0.1, 1.88, 0]], 'rgba(128,108,72,.3)');
    // stone base + round town mill tower
    T.box(0.48, 0.48, 1.04, 1.04, -3, 5, C.stoneT, C.stoneL, C.stoneR, 'rgba(50,40,24,.5)');
    T.box(0.6, 0.6, 0.8, 0.8, 5, 44, '#efe3c6', '#b6a583', '#d7c7a3', 'rgba(60,48,28,.45)');
    courses('R', 0.6, 0.6, 0.8, 0.8, 5, 44, 9, 'rgba(80,64,40,.28)');
    courses('L', 0.6, 0.6, 0.8, 0.8, 5, 44, 9, 'rgba(70,56,34,.34)');
    quoins('R', 0.6, 0.6, 0.8, 0.8, 5, 44, 0, 0.11, C.stoneT);
    quoins('L', 0.6, 0.6, 0.8, 0.8, 5, 44, 0.89, 1, C.stoneT);
    door('R', 0.6, 0.6, 0.8, 0.8, 0.3, 0.62, 14, { frame: C.stone2T, wood: C.door });
    T.box(1.36, 0.82, 0.16, 0.32, -1, 3, C.stoneT, C.stoneL, C.stoneR);
    win('L', 0.6, 0.6, 0.8, 0.8, 0.28, 0.52, 18, 27, { frame: '#d8c9a6', shutter: col.main });
    win('L', 0.6, 0.6, 0.8, 0.8, 0.62, 0.82, 33, 40, { frame: '#d8c9a6' });
    // gallery ring with railing
    T.box(0.5, 0.5, 1.0, 1.0, 30, 32.5, '#c79a5c', '#7a5530', '#a1743e', 'rgba(50,30,12,.6)');
    for (var k = 0; k < 5; k++) {
      var u = 0.08 + k * 0.21;
      T.face('R', 0.5, 0.5, 1.0, 1.0, u, u + 0.04, 32.5, 36.5, C.timber);
      T.face('L', 0.5, 0.5, 1.0, 1.0, u, u + 0.04, 32.5, 36.5, C.timberDk);
    }
    T.face('R', 0.5, 0.5, 1.0, 1.0, 0, 1, 36, 37.2, C.timber);
    T.face('L', 0.5, 0.5, 1.0, 1.0, 0, 1, 36, 37.2, C.timberDk);
    // timber cap in the civ colour
    T.box(0.54, 0.54, 0.92, 0.92, 44, 46.5, sh(col.main, 1.1), sh(col.main, 0.66), sh(col.main, 0.88), 'rgba(30,18,8,.6)');
    T.pyr(0.52, 0.52, 0.96, 0.96, 46.5, 16, '#8a653f', '#5c4126');
    var ap = T.P(1.0, 1.0, 63);
    ctx.fillStyle = col.trim; ctx.beginPath(); ctx.arc(ap[0], ap[1] - 2, 2.8, 0, TAU); ctx.fill(); ctx.strokeStyle = '#3a2514'; ctx.lineWidth = 0.9; ctx.stroke();
    // axle stub for the live sails
    T.box(1.1, 1.1, 0.16, 0.16, 40.5, 43, C.timber, C.timberDk, C.timber, 'rgba(30,18,8,.6)');
    // flour sacks, barrel, cart, bush
    sackAt(0.34, 1.56, 0, 1.0); sackAt(0.5, 1.72, 0, 0.95);
    sackAt(0.42, 1.64, 13, 0.92);
    barrelAt(0.24, 1.3, 0, 0.8);
    cartAt(1.62, 1.74, 0, 0.72, col, 'sacks');
    bushAt(0.16, 0.3, 0, 0.85, false);
  };


})(window.CC = window.CC || {});
