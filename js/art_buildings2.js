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

  PAINT.house = function (b, col) {
    var up = b.level === 2;
    T.poly([[0.06, 0.1, 0], [1.94, 0.1, 0], [1.94, 1.9, 0], [0.06, 1.9, 0]], 'rgba(126,100,60,.24)');
    if (!up) {
      // Peasant cottage: stone footing, plaster + timber, thatched roof
      T.box(0.24, 0.3, 1.5, 1.4, -3, 2, C.stone2T, C.stone2L, C.stone2R);
      T.box(0.32, 0.38, 1.32, 1.24, 2, 25, C.plasT, C.plasL, C.plasR);
      courses('R', 0.32, 0.38, 1.32, 1.24, 2, 6, 2, 'rgba(70,56,34,.28)');
      courses('L', 0.32, 0.38, 1.32, 1.24, 2, 6, 2, 'rgba(70,56,34,.28)');
      timberWall('R', 0.32, 0.38, 1.32, 1.24, 2, 25, C.timber);
      timberWall('L', 0.32, 0.38, 1.32, 1.24, 2, 25, C.timber);
      door('R', 0.32, 0.38, 1.32, 1.24, 0.36, 0.62, 15, { frame: '#b9a888', wood: C.door, iron: true });
      T.box(1.62, 0.76, 0.16, 0.34, -1, 2, C.stoneT, C.stoneL, C.stoneR);
      win('R', 0.32, 0.38, 1.32, 1.24, 0.7, 0.88, 11, 19, { shutter: col.main, frame: '#d8c9a6' });
      win('L', 0.32, 0.38, 1.32, 1.24, 0.22, 0.44, 11, 19, { shutter: col.main, frame: '#d8c9a6', flowers: true });
      thatchX(0.2, 0.26, 1.56, 1.48, 25, 17, col);
      chimney(1.42, 0.52, 28, 44, 0.17, 'stone');
      // firewood against the left wall, barrel, crate, bushes
      logStack(0.14, 1.2, 2, 2, 0.72);
      barrelAt(1.66, 1.24, 0, 0.85);
      crateAt(1.68, 0.56, 0, 0.9);
      bushAt(1.78, 1.7, 0, 0.95, true);
      bushAt(0.14, 0.46, 0, 0.8, false);
    } else {
      // Townsfolk townhouse: stone ground floor, jettied timber upper floor, civ-coloured tile roof
      T.box(0.16, 0.18, 1.68, 1.64, -3, 3, C.stoneT, C.stoneL, C.stoneR);
      T.box(0.26, 0.3, 1.46, 1.4, 3, 19, C.stone2T, C.stone2L, C.stone2R);
      courses('R', 0.26, 0.3, 1.46, 1.4, 3, 19, 5, 'rgba(60,50,34,.3)');
      courses('L', 0.26, 0.3, 1.46, 1.4, 3, 19, 5, 'rgba(60,50,34,.3)');
      quoins('R', 0.26, 0.3, 1.46, 1.4, 3, 19, 0, 0.1, C.stoneT);
      quoins('L', 0.26, 0.3, 1.46, 1.4, 3, 19, 1, 0.9, C.stoneT);
      door('R', 0.26, 0.3, 1.46, 1.4, 0.32, 0.6, 15, { frame: '#b7a888', lintel: C.stoneT, wood: C.door, iron: true });
      T.box(1.7, 0.74, 0.18, 0.36, -1, 3, C.stoneT, C.stoneL, C.stoneR);
      win('R', 0.26, 0.3, 1.46, 1.4, 0.72, 0.88, 9, 17, { shutter: col.main, frame: '#d6c8a8' });
      win('L', 0.26, 0.3, 1.46, 1.4, 0.2, 0.4, 9, 17, { shutter: col.main, frame: '#d6c8a8', flowers: true });
      // upper floor, jettied out
      T.box(0.18, 0.22, 1.62, 1.56, 19, 41, C.plasT, C.plasL, C.plasR);
      T.face('R', 0.18, 0.22, 1.62, 1.56, 0, 1, 19, 21.6, 'rgba(50,32,14,.38)');
      T.face('L', 0.18, 0.22, 1.62, 1.56, 0, 1, 19, 21.6, 'rgba(50,32,14,.46)');
      timberWall('R', 0.18, 0.22, 1.62, 1.56, 21, 41, C.timber);
      timberWall('L', 0.18, 0.22, 1.62, 1.56, 21, 41, C.timber);
      win('R', 0.18, 0.22, 1.62, 1.56, 0.2, 0.42, 26, 35, { shutter: col.main, frame: '#e6d6b0', flowers: true });
      win('R', 0.18, 0.22, 1.62, 1.56, 0.64, 0.84, 26, 35, { shutter: col.main, frame: '#e6d6b0' });
      win('L', 0.18, 0.22, 1.62, 1.56, 0.16, 0.36, 26, 35, { shutter: col.main, frame: '#e6d6b0' });
      win('L', 0.18, 0.22, 1.62, 1.56, 0.6, 0.82, 26, 35, { shutter: col.main, frame: '#e6d6b0', flowers: true });
      // roof in the civ main colour with a trim ridge
      var rl = sh(col.main, 1.18), rd = sh(col.main, 0.64);
      T.roofX(0.12, 0.16, 1.74, 1.68, 41, 21, rl, rd, C.plasR);
      tilesX(0.12, 0.16, 1.74, 1.68, 41, 21, 6, 'rgba(20,10,8,.36)');
      ridgeX(0.12, 0.16, 1.74, 1.68, 41, 21, col.trim);
      // dormer
      T.box(0.6, 0.7, 0.46, 0.32, 46, 55, C.plasT, C.plasL, C.plasR);
      win('L', 0.6, 0.7, 0.46, 0.32, 0.3, 0.7, 48, 53.6, { frame: '#e6d6b0' });
      T.roofX(0.55, 0.65, 0.56, 0.42, 55, 8, rl, rd, C.plasR);
      ridgeX(0.55, 0.65, 0.56, 0.42, 55, 8, col.trim);
      chimney(1.44, 0.58, 44, 60, 0.18, 'brick');
      // washing line, barrels, crate, bushes
      washLine(0.06, 1.74, 1.72, 1.92, 17, col);
      barrelAt(1.68, 1.2, 0, 0.95);
      crateAt(1.7, 0.62, 0, 0.95);
      bushAt(1.84, 1.86, 0, 0.9, true);
      bushAt(0.12, 0.42, 0, 0.8, false);
    }
  };

  PAINT.towncenter = function (b, col) {
    T.poly([[0.04, 0.04, 0], [2.96, 0.04, 0], [2.96, 2.96, 0], [0.04, 2.96, 0]], 'rgba(120,104,74,.34)');
    // cobbled terrace
    T.box(0.14, 0.14, 2.72, 2.72, -5, 4, C.cobT, C.cobL, C.cobR, 'rgba(50,40,24,.5)');
    for (var i = 0; i < 9; i++) {
      var e = 0.2 + i * 0.3;
      T.fline('R', 0.14, 0.14, 2.72, 2.72, 0, 4, 1, 4, 'rgba(70,58,38,.22)', 0.8);
    }
    // corner towers
    [[0.2, 0.2], [2.3, 0.2], [0.2, 2.3], [2.3, 2.3]].forEach(function (c, k) {
      T.box(c[0], c[1], 0.5, 0.5, 4, 34, C.stoneT, C.stoneL, C.stoneR, 'rgba(50,40,24,.5)');
      courses('R', c[0], c[1], 0.5, 0.5, 4, 34, 5, 'rgba(60,50,34,.3)');
      courses('L', c[0], c[1], 0.5, 0.5, 4, 34, 5, 'rgba(60,50,34,.36)');
      T.box(c[0] - 0.06, c[1] - 0.06, 0.62, 0.62, 34, 36.5, C.stoneT, C.stoneL, C.stoneR);
      T.pyr(c[0] - 0.05, c[1] - 0.05, 0.6, 0.6, 36.5, 13, sh(col.main, 1.15), sh(col.main, 0.62));
      var ap = T.P(c[0] + 0.25, c[1] + 0.25, 51);
      ctx.fillStyle = col.trim; ctx.beginPath(); ctx.arc(ap[0], ap[1] - 1, 2.2, 0, TAU); ctx.fill();
      // arrow slit
      if (k >= 2) T.face('R', c[0], c[1], 0.5, 0.5, 0.44, 0.56, 18, 28, '#2c3033');
    });
    // keep
    T.box(0.86, 0.86, 1.28, 1.28, 4, 44, C.stoneT, C.stoneL, C.stoneR, 'rgba(50,40,24,.55)');
    courses('R', 0.86, 0.86, 1.28, 1.28, 4, 44, 9, 'rgba(60,50,34,.28)');
    courses('L', 0.86, 0.86, 1.28, 1.28, 4, 44, 9, 'rgba(60,50,34,.34)');
    quoins('R', 0.86, 0.86, 1.28, 1.28, 4, 44, 0, 0.07, C.stoneT);
    quoins('L', 0.86, 0.86, 1.28, 1.28, 4, 44, 0.93, 1, C.stoneT);
    // battlements
    for (i = 0; i < 6; i++) {
      T.box(0.88 + i * 0.215, 2.02, 0.14, 0.12, 44, 49.5, C.stoneT, C.stoneL, C.stoneR, 'rgba(50,40,24,.45)');
      T.box(2.02, 0.88 + i * 0.215, 0.12, 0.14, 44, 49.5, C.stoneT, C.stoneL, C.stoneR, 'rgba(50,40,24,.45)');
    }
    // pavilion roof
    T.box(1.08, 1.08, 0.84, 0.84, 44, 54, C.stone2T, C.stone2L, C.stone2R);
    T.pyr(1.02, 1.02, 0.96, 0.96, 54, 17, sh(col.main, 1.18), sh(col.main, 0.62));
    // big arched gate with portcullis and steps
    door('R', 0.86, 0.86, 1.28, 1.28, 0.36, 0.64, 22, { frame: C.stoneT, lintel: C.stoneT, wood: '#3e2815', iron: false });
    for (i = 1; i < 4; i++) T.face('R', 0.86, 0.86, 1.28, 1.28, 0.36 + i * 0.07, 0.375 + i * 0.07, 2, 22, 'rgba(20,14,8,.75)');
    T.face('R', 0.86, 0.86, 1.28, 1.28, 0.36, 0.64, 11, 12.5, 'rgba(20,14,8,.75)');
    T.face('R', 0.86, 0.86, 1.28, 1.28, 0.36, 0.64, 17, 18.5, 'rgba(20,14,8,.75)');
    T.box(1.9, 1.24, 0.5, 0.56, -1, 4, C.stoneT, C.stoneL, C.stoneR, 'rgba(50,40,24,.45)');
    T.box(2.0, 1.3, 0.42, 0.44, 4, 6, C.stoneT, C.stoneL, C.stoneR, 'rgba(50,40,24,.45)');
    // gate crest
    var gp = T.P(2.14, 1.5, 32);
    ctx.fillStyle = col.main; ctx.beginPath(); ctx.arc(gp[0], gp[1], 6.2, 0, TAU); ctx.fill();
    ctx.strokeStyle = col.trim; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.fillStyle = col.trim; ctx.beginPath(); ctx.moveTo(gp[0] - 3.6, gp[1] + 1.4); ctx.lineTo(gp[0] - 3, gp[1] - 2.4); ctx.lineTo(gp[0] - 1, gp[1] - 0.4); ctx.lineTo(gp[0], gp[1] - 3); ctx.lineTo(gp[0] + 1, gp[1] - 0.4); ctx.lineTo(gp[0] + 3, gp[1] - 2.4); ctx.lineTo(gp[0] + 3.6, gp[1] + 1.4); ctx.closePath(); ctx.fill();
    // windows + hanging banners
    win('R', 0.86, 0.86, 1.28, 1.28, 0.14, 0.28, 24, 33, { frame: '#d8cdb2', dark: true });
    win('R', 0.86, 0.86, 1.28, 1.28, 0.72, 0.86, 24, 33, { frame: '#d8cdb2', dark: true });
    win('L', 0.86, 0.86, 1.28, 1.28, 0.4, 0.56, 24, 33, { frame: '#d8cdb2', dark: true });
    wallBanner('R', 0.86, 0.86, 1.28, 1.28, 0.16, 0.32, 22, 13, col);
    wallBanner('L', 0.86, 0.86, 1.28, 1.28, 0.12, 0.28, 22, 13, col);
    wallBanner('L', 0.86, 0.86, 1.28, 1.28, 0.7, 0.86, 22, 13, col);
    // side hall
    T.box(0.3, 0.98, 0.52, 0.92, 4, 22, C.plasT, C.plasL, C.plasR);
    timberWall('L', 0.3, 0.98, 0.52, 0.92, 4, 22, C.timber, true);
    T.roofX(0.26, 0.94, 0.6, 1.0, 22, 11, sh(col.trim, 0.92), sh(col.trim, 0.62), C.plasR);
    tilesX(0.26, 0.94, 0.6, 1.0, 22, 11, 4, 'rgba(30,20,8,.3)');
    ridgeX(0.26, 0.94, 0.6, 1.0, 22, 11, col.main);
    door('R', 0.3, 0.98, 0.52, 0.92, 0.34, 0.66, 11, { frame: '#b9a888', wood: C.door });
    win('L', 0.3, 0.98, 0.52, 0.92, 0.36, 0.62, 11, 17, { frame: '#d8c9a6' });
    // well, barrels, crates, bushes
    wellAt(2.56, 2.5, 4, 0.82);
    barrelAt(0.3, 2.1, 4, 0.9);
    crateAt(0.52, 2.5, 4, 0.95);
    crateAt(0.36, 2.62, 4, 0.8, '#c08f4e');
    bushAt(2.8, 2.86, 0, 1, true);
    bushAt(0.12, 0.9, 0, 0.85, false);
  };

  PAINT.woodcutter = function (b, col) {
    T.poly([[0.06, 0.1, 0], [1.94, 0.1, 0], [1.94, 1.9, 0], [0.06, 1.9, 0]], 'rgba(120,92,52,.26)');
    // log cabin on a stone footing
    T.box(0.28, 0.42, 1.12, 1.04, -2, 3, C.stone2T, C.stone2L, C.stone2R);
    T.box(0.32, 0.46, 1.0, 0.92, 3, 22, '#c69254', '#8a5c30', '#a97840');
    for (var s = 0; s < 2; s++) {
      var side = s ? 'L' : 'R';
      for (var i = 0; i < 7; i++) {
        var zz = 4.6 + i * 2.5;
        T.fline(side, 0.32, 0.46, 1.0, 0.92, 0, zz, 1, zz, 'rgba(70,42,18,.55)', 1.1);
        T.fline(side, 0.32, 0.46, 1.0, 0.92, 0, zz + 1.3, 1, zz + 1.3, 'rgba(255,220,150,.25)', 0.8);
      }
    }
    door('R', 0.32, 0.46, 1.0, 0.92, 0.34, 0.68, 13, { frame: '#a87a48', wood: C.door, iron: false });
    win('L', 0.32, 0.46, 1.0, 0.92, 0.24, 0.5, 11, 18, { shutter: col.main, frame: '#c79a62' });
    thatchX(0.22, 0.36, 1.2, 1.12, 22, 13, col);
    // log piles, chopping stump, sawbuck, fence, bushes
    logStack(1.36, 1.5, 3, 2, 0.82);
    logStack(1.44, 0.6, 2, 3, 0.8);
    var st = T.P(1.58, 1.02, 0);
    groundShadow(st, 8, 4);
    ctx.fillStyle = '#8a5a2b'; ctx.beginPath(); ctx.ellipse(st[0], st[1] - 4, 7.5, 6, 0, 0, Math.PI); ctx.lineTo(st[0] + 7.5, st[1] - 8); ctx.lineTo(st[0] - 7.5, st[1] - 8); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#e3c186'; ctx.beginPath(); ctx.ellipse(st[0], st[1] - 8, 7, 3.4, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = '#6b4a2a'; ctx.lineWidth = 1; ctx.stroke();
    ctx.strokeStyle = '#6b4a2a'; ctx.lineWidth = 1.8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(st[0] + 1, st[1] - 9); ctx.lineTo(st[0] + 9, st[1] - 21); ctx.stroke(); ctx.lineCap = 'butt';
    ctx.fillStyle = '#d7dde0'; ctx.beginPath(); ctx.moveTo(st[0] + 5, st[1] - 19); ctx.lineTo(st[0] + 13, st[1] - 23); ctx.lineTo(st[0] + 12, st[1] - 15); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#5c666b'; ctx.lineWidth = 0.9; ctx.stroke();
    // sawbuck with a log
    var sb = T.P(0.86, 1.74, 0);
    ctx.strokeStyle = '#6b4a28'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(sb[0] - 9, sb[1]); ctx.lineTo(sb[0] - 2, sb[1] - 11); ctx.moveTo(sb[0] - 2, sb[1]); ctx.lineTo(sb[0] - 9, sb[1] - 11); ctx.moveTo(sb[0] + 9, sb[1]); ctx.lineTo(sb[0] + 2, sb[1] - 11); ctx.moveTo(sb[0] + 2, sb[1]); ctx.lineTo(sb[0] + 9, sb[1] - 11); ctx.stroke();
    ctx.fillStyle = '#c08a4e'; ctx.fillRect(sb[0] - 12, sb[1] - 15, 24, 5); ctx.strokeStyle = '#4b2f1c'; ctx.lineWidth = 1; ctx.strokeRect(sb[0] - 12, sb[1] - 15, 24, 5);
    fenceRun([[0.06, 1.0], [0.06, 1.86], [0.5, 1.9]], 10);
    bushAt(0.14, 0.3, 0, 0.85, false);
    bushAt(1.86, 1.82, 0, 0.95, true);
  };


})(window.CC = window.CC || {});
