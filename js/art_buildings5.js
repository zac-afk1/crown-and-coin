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
  var FX = BAn.FX, DMG = BAn.DMG;
  PAINT.market = function (b, col) {
    // cobbled square
    T.poly([[0.05, 0.05, 0], [1.95, 0.05, 0], [1.95, 1.95, 0], [0.05, 1.95, 0]], C.cobT, 'rgba(70,58,38,.5)', 1);
    for (var i = 0; i < 6; i++) {
      var e = 0.2 + i * 0.3;
      T.fline('R', 0.05, 0.05, 1.9, 1.9, e / 1.9, 0, e / 1.9, 0, 'rgba(90,76,52,.25)', 0.8);
    }
    for (i = 0; i < 4; i++) T.poly([[0.2 + i * 0.42, 0.2, 0.4], [0.42 + i * 0.42, 0.2, 0.4], [0.42 + i * 0.42, 0.42, 0.4], [0.2 + i * 0.42, 0.42, 0.4]], 'rgba(110,96,70,.2)');
    // stall helper: counter, four posts and a striped awning
    function stall(lx, ly, c1, c2, goods) {
      T.box(lx, ly, 0.74, 0.46, 0, 8, '#9c6d3b', '#5b3b1e', '#7a4f28', 'rgba(40,24,10,.6)');
      T.face('R', lx, ly, 0.74, 0.46, 0, 1, 6.2, 8, '#d9b47c', 'rgba(60,38,16,.6)', 0.6);
      var a1 = T.P(lx, ly, 19), b1 = T.P(lx + 0.74, ly, 19), c1p = T.P(lx + 0.74, ly + 0.46, 12), d1 = T.P(lx, ly + 0.46, 12);
      iso.poly([a1, b1, c1p, d1], c1, sh(c1, 0.6), 1);
      for (var s = 1; s < 5; s += 2) {
        var f0 = s / 6, f1 = (s + 1) / 6;
        iso.poly([
          [a1[0] + (b1[0] - a1[0]) * f0, a1[1] + (b1[1] - a1[1]) * f0],
          [a1[0] + (b1[0] - a1[0]) * f1, a1[1] + (b1[1] - a1[1]) * f1],
          [d1[0] + (c1p[0] - d1[0]) * f1, d1[1] + (c1p[1] - d1[1]) * f1],
          [d1[0] + (c1p[0] - d1[0]) * f0, d1[1] + (c1p[1] - d1[1]) * f0]
        ], c2, null);
      }
      // scalloped valance
      for (s = 0; s < 6; s++) {
        var g0 = s / 6, g1 = (s + 1) / 6;
        iso.poly([[d1[0] + (c1p[0] - d1[0]) * g0, d1[1] + (c1p[1] - d1[1]) * g0], [d1[0] + (c1p[0] - d1[0]) * g1, d1[1] + (c1p[1] - d1[1]) * g1], [d1[0] + (c1p[0] - d1[0]) * (g0 + g1) / 2, d1[1] + (c1p[1] - d1[1]) * (g0 + g1) / 2 + 3]], s % 2 ? c1 : c2, sh(c1, 0.55), 0.6);
      }
      var p0 = T.P(lx, ly, 0), p1 = T.P(lx + 0.74, ly, 0), p2 = T.P(lx, ly + 0.46, 0);
      ctx.strokeStyle = '#4b2f1c'; ctx.lineWidth = 2; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p0[0], p0[1] - 12); ctx.moveTo(p1[0], p1[1]); ctx.lineTo(p1[0], p1[1] - 12); ctx.moveTo(p2[0], p2[1]); ctx.lineTo(p2[0], p2[1] - 12); ctx.stroke(); ctx.lineCap = 'butt';
      for (var k = 0; k < goods.length; k++) {
        var gp = T.P(lx + 0.1 + k * 0.16, ly + 0.24, 10.5);
        ctx.fillStyle = goods[k]; ctx.beginPath(); ctx.arc(gp[0], gp[1], 3.6, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(50,28,8,.6)'; ctx.lineWidth = 0.8; ctx.stroke();
      }
    }
    stall(0.14, 0.2, col.main, col.light, ['#c9823a', '#b3282d', '#e3b43f', '#7d9a3d']);
    stall(1.06, 0.5, col.trim, col.light, ['#8a5a2b', '#e2b743', '#c9a24a', '#a35a1f']);
    stall(0.3, 1.28, sh(col.main, 0.86), col.trim, ['#d9d2c0', '#b3282d', '#c9823a', '#7d9a3d']);
    // crates, barrels, sacks
    crateAt(0.94, 1.16, 0, 0.85, '#c08f4e');
    crateAt(1.06, 1.02, 0, 0.75);
    barrelAt(0.12, 1.08, 0, 0.85);
    barrelAt(1.84, 1.02, 0, 0.9);
    barrelAt(1.72, 1.86, 0, 0.8);
    sackAt(1.24, 1.78, 0, 0.9); sackAt(1.38, 1.86, 0, 0.85);
    cartAt(0.74, 1.74, 0, 0.72, col, 'goods');
    // tall banner pole base
    var bp = T.P(1.0, 1.0, 0);
    ctx.fillStyle = '#6b4a28'; ctx.beginPath(); ctx.arc(bp[0], bp[1] - 1, 4, 0, TAU); ctx.fill();
    bushAt(0.12, 0.14, 0, 0.8, true);
  };

  PAINT.church = function (b, col) {
    T.poly([[0.04, 0.04, 0], [1.96, 0.04, 0], [1.96, 1.96, 0], [0.04, 1.96, 0]], 'rgba(130,120,100,.34)');
    T.box(0.16, 0.1, 1.72, 1.8, -4, 2, C.stoneT, C.stoneL, C.stoneR, 'rgba(50,40,24,.5)');
    // nave with steep slate roof
    T.box(0.24, 0.8, 1.44, 0.58, 2, 26, '#ece0c6', '#b4a482', '#d6c7a6', 'rgba(60,48,28,.5)');
    courses('R', 0.24, 0.8, 1.44, 0.58, 2, 26, 6, 'rgba(70,56,34,.28)');
    courses('L', 0.24, 0.8, 1.44, 0.58, 2, 26, 6, 'rgba(70,56,34,.34)');
    // buttresses
    [0.34, 0.82, 1.3].forEach(function (bx) {
      T.box(bx, 1.34, 0.12, 0.1, 2, 22, C.stoneT, C.stoneL, C.stoneR, 'rgba(50,40,24,.5)');
      T.poly([[bx, 1.44, 22], [bx + 0.12, 1.44, 22], [bx + 0.12, 1.4, 26], [bx, 1.4, 26]], C.stoneT, 'rgba(50,40,24,.5)', 0.7);
    });
    // stained glass lancet windows
    [0.42, 0.9].forEach(function (wx) {
      T.face('L', 0.24, 0.8, 1.44, 0.58, wx, wx + 0.12, 8, 20, '#f6d77a', '#4a3620', 1);
      T.face('L', 0.24, 0.8, 1.44, 0.58, wx + 0.015, wx + 0.055, 8, 20, '#3f6fb0');
      T.face('L', 0.24, 0.8, 1.44, 0.58, wx + 0.065, wx + 0.105, 8, 20, '#b3383a');
      T.face('L', 0.24, 0.8, 1.44, 0.58, wx, wx + 0.12, 13.4, 14.2, '#4a3620');
    });
    // nave roof: slate with a civ-coloured ridge
    T.roofX(0.18, 0.74, 1.56, 0.7, 26, 20, '#6f7a8c', '#3e4757', '#ece0c6');
    tilesX(0.18, 0.74, 1.56, 0.7, 26, 20, 6, 'rgba(20,24,34,.4)');
    ridgeX(0.18, 0.74, 1.56, 0.7, 26, 20, col.trim);
    // bell tower at the front
    T.box(0.76, 0.84, 0.64, 0.64, 2, 52, '#e6dbc2', '#a8997c', '#cdbfa0', 'rgba(60,48,28,.5)');
    courses('R', 0.76, 0.84, 0.64, 0.64, 2, 52, 11, 'rgba(70,56,34,.26)');
    courses('L', 0.76, 0.84, 0.64, 0.64, 2, 52, 11, 'rgba(70,56,34,.32)');
    quoins('R', 0.76, 0.84, 0.64, 0.64, 2, 52, 0, 0.1, C.stoneT);
    quoins('L', 0.76, 0.84, 0.64, 0.64, 2, 52, 0.9, 1, C.stoneT);
    // belfry openings with the bronze bell
    [['R', 0.28, 0.72], ['L', 0.28, 0.72]].forEach(function (s) {
      T.face(s[0], 0.76, 0.84, 0.64, 0.64, s[1], s[2], 43, 51, '#231a12', 'rgba(40,30,16,.7)', 1.1);
      var bp = T.fpt(s[0], 0.76, 0.84, 0.64, 0.64, (s[1] + s[2]) / 2, 46.6);
      ctx.fillStyle = '#c99a3a'; ctx.beginPath(); ctx.moveTo(bp[0] - 3.6, bp[1] + 3.4); ctx.quadraticCurveTo(bp[0] - 3.4, bp[1] - 3, bp[0], bp[1] - 4.2); ctx.quadraticCurveTo(bp[0] + 3.4, bp[1] - 3, bp[0] + 3.6, bp[1] + 3.4); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#6b4a1a'; ctx.lineWidth = 0.8; ctx.stroke();
      ctx.fillStyle = '#8a6220'; ctx.beginPath(); ctx.arc(bp[0], bp[1] + 4, 1.2, 0, TAU); ctx.fill();
      for (var l = 0; l < 4; l++) T.face(s[0], 0.76, 0.84, 0.64, 0.64, s[1], s[2], 43.6 + l * 1.8, 44.4 + l * 1.8, 'rgba(150,120,70,.55)');
    });
    // spire, pinnacles and gold cross
    T.box(0.7, 0.78, 0.76, 0.76, 52, 54.5, '#d8ccb0', '#9c8e72', '#bfb293', 'rgba(50,40,24,.5)');
    T.pyr(0.72, 0.8, 0.72, 0.72, 54.5, 24, sh(col.main, 1.1), sh(col.main, 0.6));
    [[0.7, 0.78], [1.36, 0.78], [0.7, 1.44], [1.36, 1.44]].forEach(function (c) {
      T.pyr(c[0], c[1], 0.1, 0.1, 54.5, 8, col.trim, sh(col.trim, 0.65));
    });
    var cp = T.P(1.12, 1.2, 78.5);
    ctx.strokeStyle = col.trim; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cp[0], cp[1]); ctx.lineTo(cp[0], cp[1] - 13); ctx.moveTo(cp[0] - 5, cp[1] - 8); ctx.lineTo(cp[0] + 5, cp[1] - 8); ctx.stroke(); ctx.lineCap = 'butt';
    // rose window, arched door with steps and crockets
    var rw = T.fpt('R', 0.76, 0.84, 0.64, 0.64, 0.5, 36);
    ctx.fillStyle = '#f6d77a'; ctx.beginPath(); ctx.arc(rw[0] + 0.5, rw[1], 5.4, 0, TAU); ctx.fill(); ctx.strokeStyle = '#5b4a35'; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.strokeStyle = '#5b4a35'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(rw[0] - 4.2, rw[1]); ctx.lineTo(rw[0] + 5.2, rw[1]); ctx.moveTo(rw[0] + 0.5, rw[1] - 5); ctx.lineTo(rw[0] + 0.5, rw[1] + 5); ctx.stroke();
    T.face('R', 0.76, 0.84, 0.64, 0.64, 0.2, 0.34, 28, 33, '#3a2816', 'rgba(40,30,16,.7)', 1);
    door('R', 0.76, 0.84, 0.64, 0.64, 0.32, 0.68, 17, { frame: C.stoneT, lintel: C.stoneT, wood: '#5b3a1e' });
    T.box(1.4, 1.0, 0.14, 0.34, -1, 2, C.stoneT, C.stoneL, C.stoneR);
    T.box(1.5, 1.08, 0.12, 0.26, 2, 4, C.stoneT, C.stoneL, C.stoneR);
    wallBanner('L', 0.76, 0.84, 0.64, 0.64, 0.1, 0.24, 42, 9, col);
    // churchyard: bush, lantern post, barrow
    var lp = T.P(0.2, 1.7, 0);
    ctx.strokeStyle = '#3a2514'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(lp[0], lp[1]); ctx.lineTo(lp[0], lp[1] - 17); ctx.lineTo(lp[0] + 5, lp[1] - 17); ctx.stroke();
    ctx.fillStyle = 'rgba(255,220,120,.35)'; ctx.beginPath(); ctx.arc(lp[0] + 5, lp[1] - 13, 5, 0, TAU); ctx.fill();
    ctx.fillStyle = '#ffd66a'; ctx.fillRect(lp[0] + 3, lp[1] - 15, 4, 5);
    bushAt(1.86, 1.88, 0, 0.95, true); bushAt(0.12, 0.22, 0, 0.85, false);
    bushAt(1.86, 0.2, 0, 0.85, true);
  };

  PAINT.barracks = function (b, col) {
    T.poly([[0.05, 0.06, 0], [1.95, 0.06, 0], [1.95, 1.94, 0], [0.05, 1.94, 0]], 'rgba(110,104,90,.4)');
    // stone hall with a plastered upper storey
    T.box(0.2, 0.24, 1.6, 1.54, -3, 3, C.stoneT, C.stoneL, C.stoneR, 'rgba(50,40,24,.5)');
    T.box(0.24, 0.28, 1.5, 1.44, 3, 24, C.stone2T, C.stone2L, C.stone2R, 'rgba(50,40,24,.5)');
    courses('R', 0.24, 0.28, 1.5, 1.44, 3, 24, 6, 'rgba(60,50,34,.3)');
    courses('L', 0.24, 0.28, 1.5, 1.44, 3, 24, 6, 'rgba(60,50,34,.36)');
    quoins('R', 0.24, 0.28, 1.5, 1.44, 3, 24, 0, 0.09, C.stoneT);
    quoins('L', 0.24, 0.28, 1.5, 1.44, 3, 24, 0.91, 1, C.stoneT);
    // great double doors with iron bands and stone steps
    door('R', 0.24, 0.28, 1.5, 1.44, 0.36, 0.64, 17, { frame: C.stoneT, lintel: C.stoneT, wood: '#5b3a1e', iron: true });
    T.face('R', 0.24, 0.28, 1.5, 1.44, 0.497, 0.503, 0, 17, '#22140a');
    T.box(1.72, 0.86, 0.16, 0.5, -1, 2.5, C.stoneT, C.stoneL, C.stoneR);
    // crossed swords crest above the doors
    var sw = T.fpt('R', 0.24, 0.28, 1.5, 1.44, 0.5, 20.5);
    ctx.strokeStyle = '#e3e8ea'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(sw[0] - 8, sw[1] - 10); ctx.lineTo(sw[0] + 8, sw[1] + 6); ctx.moveTo(sw[0] + 8, sw[1] - 10); ctx.lineTo(sw[0] - 8, sw[1] + 6); ctx.stroke();
    ctx.strokeStyle = col.trim; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(sw[0] - 9, sw[1] + 2); ctx.lineTo(sw[0] - 4, sw[1] + 7); ctx.moveTo(sw[0] + 9, sw[1] + 2); ctx.lineTo(sw[0] + 4, sw[1] + 7); ctx.stroke(); ctx.lineCap = 'butt';
    // arrow slits / dark windows
    win('R', 0.24, 0.28, 1.5, 1.44, 0.14, 0.26, 9, 16, { frame: '#d8cdb2', dark: true });
    win('L', 0.24, 0.28, 1.5, 1.44, 0.16, 0.28, 9, 16, { frame: '#d8cdb2', dark: true });
    win('L', 0.24, 0.28, 1.5, 1.44, 0.72, 0.84, 9, 16, { frame: '#d8cdb2', dark: true });
    // hanging civ banners either side of the door
    wallBanner('R', 0.24, 0.28, 1.5, 1.44, 0.1, 0.24, 23, 12, col);
    wallBanner('R', 0.24, 0.28, 1.5, 1.44, 0.76, 0.9, 23, 12, col);
    wallBanner('L', 0.24, 0.28, 1.5, 1.44, 0.3, 0.46, 23, 12, col);
    // steep slate roof with a civ-coloured ridge
    T.roofX(0.18, 0.22, 1.62, 1.56, 24, 19, '#5f6b7c', '#343c4a', C.plasR);
    tilesX(0.18, 0.22, 1.62, 1.56, 24, 19, 6, 'rgba(16,18,26,.42)');
    ridgeX(0.18, 0.22, 1.62, 1.56, 24, 19, col.main);
    // loft hatch
    win('R', 0.18, 0.22, 1.62, 1.56, 0.42, 0.56, 27.5, 33.5, { frame: '#3a4352', dark: true });
    // weapon rack at the front-right: spears, halberd and a round shield
    var rk = T.P(1.42, 1.62, 0);
    groundShadow(rk, 12, 5);
    ctx.strokeStyle = '#5e4022'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(rk[0] - 10, rk[1]); ctx.lineTo(rk[0] - 10, rk[1] - 15); ctx.moveTo(rk[0] + 10, rk[1]); ctx.lineTo(rk[0] + 10, rk[1] - 15); ctx.moveTo(rk[0] - 11, rk[1] - 13); ctx.lineTo(rk[0] + 11, rk[1] - 13); ctx.stroke();
    for (var i = 0; i < 3; i++) {
      var sx = rk[0] - 7 + i * 7;
      ctx.strokeStyle = '#8a6238'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(sx, rk[1] - 3); ctx.lineTo(sx + (i === 1 ? -1 : 1.5), rk[1] - 27); ctx.stroke();
      ctx.fillStyle = '#d7dde0'; ctx.beginPath(); ctx.moveTo(sx + (i === 1 ? -1 : 1.5) - 2.4, rk[1] - 26); ctx.lineTo(sx + (i === 1 ? -1 : 1.5), rk[1] - 33); ctx.lineTo(sx + (i === 1 ? -1 : 1.5) + 2.4, rk[1] - 26); ctx.closePath(); ctx.fill();
      if (i === 1) { ctx.fillStyle = '#d7dde0'; ctx.beginPath(); ctx.moveTo(sx + 1, rk[1] - 24); ctx.lineTo(sx + 8, rk[1] - 25); ctx.lineTo(sx + 6, rk[1] - 18); ctx.closePath(); ctx.fill(); }
    }
    ctx.fillStyle = col.main; ctx.beginPath(); ctx.arc(rk[0] - 12, rk[1] - 10, 7, 0, TAU); ctx.fill(); ctx.strokeStyle = col.trim; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.fillStyle = col.trim; ctx.beginPath(); ctx.arc(rk[0] - 12, rk[1] - 10, 2.4, 0, TAU); ctx.fill();
    // training dummy with a straw target, arrow barrel, water barrel
    var dm = T.P(0.34, 1.64, 0);
    groundShadow(dm, 8, 4);
    ctx.strokeStyle = '#5b3d22'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(dm[0], dm[1]); ctx.lineTo(dm[0], dm[1] - 19); ctx.moveTo(dm[0] - 8, dm[1] - 14); ctx.lineTo(dm[0] + 8, dm[1] - 14); ctx.stroke();
    ctx.fillStyle = '#e2bd58'; ctx.beginPath(); ctx.arc(dm[0], dm[1] - 14, 5.6, 0, TAU); ctx.fill(); ctx.strokeStyle = '#8a6a2a'; ctx.lineWidth = 0.9; ctx.stroke();
    ctx.fillStyle = '#b04a35'; ctx.beginPath(); ctx.arc(dm[0], dm[1] - 14, 2, 0, TAU); ctx.fill();
    ctx.fillStyle = '#c9a35a'; ctx.beginPath(); ctx.arc(dm[0], dm[1] - 21, 4.2, 0, TAU); ctx.fill();
    var ab = T.P(1.78, 1.24, 0);
    ctx.strokeStyle = '#8a6238'; ctx.lineWidth = 1.6; ctx.beginPath();
    for (i = -1; i <= 1; i++) { ctx.moveTo(ab[0] + i * 2.4, ab[1] - 4); ctx.lineTo(ab[0] + i * 4, ab[1] - 18); }
    ctx.stroke();
    ctx.fillStyle = '#c9c2b0'; ctx.beginPath(); ctx.moveTo(ab[0] - 2, ab[1] - 17); ctx.lineTo(ab[0] - 1, ab[1] - 21); ctx.lineTo(ab[0] + 1, ab[1] - 17); ctx.closePath(); ctx.fill();
    barrelAt(0.22, 1.14, 0, 0.9);
    bushAt(1.88, 1.86, 0, 0.9, false); bushAt(0.14, 0.16, 0, 0.8, false);
  };


})(window.CC = window.CC || {});
