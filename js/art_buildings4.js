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

  PAINT.bakery = function (b, col) {
    T.poly([[0.06, 0.08, 0], [1.94, 0.08, 0], [1.94, 1.92, 0], [0.06, 1.92, 0]], 'rgba(126,104,70,.3)');
    // bake house
    T.box(0.2, 0.26, 1.1, 1.02, -3, 3, C.stoneT, C.stoneL, C.stoneR);
    T.box(0.26, 0.3, 1.02, 0.94, 3, 23, C.plasT, C.plasL, C.plasR);
    timberWall('R', 0.26, 0.3, 1.02, 0.94, 3, 23, C.timber);
    timberWall('L', 0.26, 0.3, 1.02, 0.94, 3, 23, C.timber);
    // shop window with loaves on a wooden counter and a striped awning
    T.face('R', 0.26, 0.3, 1.02, 0.94, 0.18, 0.72, 8, 15, '#3a2816', '#2a1a0c', 0.9);
    for (var i = 0; i < 4; i++) {
      var lp = T.fpt('R', 0.26, 0.3, 1.02, 0.94, 0.24 + i * 0.13, 10.4);
      ctx.fillStyle = i % 2 ? '#d98d3f' : '#c9823a'; ctx.beginPath(); ctx.ellipse(lp[0], lp[1], 4.2, 2.8, 0.2, 0, TAU); ctx.fill(); ctx.strokeStyle = '#7a4a1c'; ctx.lineWidth = 0.8; ctx.stroke();
    }
    T.face('R', 0.26, 0.3, 1.02, 0.94, 0.14, 0.76, 7.4, 8.6, '#d9b47c', '#5c3d1e', 0.7);
    for (i = 0; i < 6; i++) {
      T.poly([[1.28, 0.36 + i * 0.13, 20.5], [1.56, 0.36 + i * 0.13, 20.5], [1.62, 0.36 + i * 0.13, 16.6], [1.34, 0.36 + i * 0.13, 16.6]], i % 2 ? col.main : col.light, 'rgba(30,18,8,.45)', 0.6);
    }
    door('L', 0.26, 0.3, 1.02, 0.94, 0.34, 0.56, 13, { frame: '#b9a888', wood: C.door });
    // tiled roof + ridge
    var rl = sh(col.main, 1.12), rd = sh(col.main, 0.62);
    T.roofX(0.2, 0.24, 1.14, 1.06, 23, 16, '#c2623f', '#823c25', C.plasR);
    tilesX(0.2, 0.24, 1.14, 1.06, 23, 16, 5, 'rgba(30,12,6,.36)');
    ridgeX(0.2, 0.24, 1.14, 1.06, 23, 16, col.trim);
    chimney(0.5, 0.52, 27, 58, 0.2, 'brick');
    // brick dome oven with a glowing mouth (at the front-right)
    var ov = T.P(1.52, 1.4, 0);
    groundShadow(ov, 17, 7);
    ctx.fillStyle = '#a8684a'; ctx.beginPath(); ctx.ellipse(ov[0], ov[1], 16, 19, 0, Math.PI, 0); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#5c3422'; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.strokeStyle = 'rgba(70,36,24,.45)'; ctx.lineWidth = 0.9; ctx.beginPath();
    for (i = -2; i <= 2; i++) { ctx.moveTo(ov[0] + i * 5, ov[1] - Math.sqrt(Math.max(0, 1 - (i * 5 / 16) * (i * 5 / 16))) * 19 + 1); ctx.lineTo(ov[0] + i * 5, ov[1] - 2); }
    ctx.moveTo(ov[0] - 15, ov[1] - 9); ctx.lineTo(ov[0] + 15, ov[1] - 9); ctx.stroke();
    ctx.fillStyle = '#321c0e'; ctx.beginPath(); ctx.ellipse(ov[0], ov[1] - 2, 8, 9, 0, Math.PI, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f2a03a'; ctx.beginPath(); ctx.ellipse(ov[0], ov[1] - 1, 4.6, 5.2, 0, Math.PI, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffe28a'; ctx.beginPath(); ctx.ellipse(ov[0], ov[1] - 1, 2.4, 2.8, 0, Math.PI, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#c9b9a0'; ctx.fillRect(ov[0] - 13, ov[1] - 2, 26, 3);
    // flour sacks, bread peel, sign post with a loaf, crates, bush
    sackAt(0.28, 1.62, 0, 1.0); sackAt(1.14, 1.78, 0, 0.95); sackAt(0.36, 1.7, 13, 0.9);
    var pe = T.P(0.92, 1.5, 0), pe2 = T.P(0.8, 1.62, 22);
    ctx.strokeStyle = '#8a6238'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(pe[0], pe[1]); ctx.lineTo(pe2[0], pe2[1]); ctx.stroke();
    ctx.fillStyle = '#d9b47c'; ctx.beginPath(); ctx.ellipse(pe2[0], pe2[1] - 2, 5, 6.2, 0.3, 0, TAU); ctx.fill(); ctx.strokeStyle = '#6b4a28'; ctx.lineWidth = 0.9; ctx.stroke();
    var sp = T.P(0.16, 1.1, 0);
    ctx.strokeStyle = '#5e4022'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(sp[0], sp[1]); ctx.lineTo(sp[0], sp[1] - 26); ctx.lineTo(sp[0] + 11, sp[1] - 26); ctx.stroke();
    ctx.fillStyle = '#c9823a'; ctx.beginPath(); ctx.ellipse(sp[0] + 7, sp[1] - 20, 6, 4.4, 0.15, 0, TAU); ctx.fill(); ctx.strokeStyle = '#7a4a1c'; ctx.lineWidth = 1; ctx.stroke();
    crateAt(1.86, 0.5, 0, 0.9);
    bushAt(1.84, 1.86, 0, 0.9, true);
    bushAt(0.12, 0.36, 0, 0.8, false);
  };

  PAINT.brewery = function (b, col) {
    T.poly([[0.06, 0.08, 0], [1.94, 0.08, 0], [1.94, 1.92, 0], [0.06, 1.92, 0]], 'rgba(122,102,68,.3)');
    // brewhouse
    T.box(0.2, 0.26, 1.08, 1.02, -3, 3, C.stoneT, C.stoneL, C.stoneR);
    T.box(0.26, 0.3, 1.0, 0.94, 3, 24, C.plas2T, C.plas2L, C.plas2R);
    timberWall('R', 0.26, 0.3, 1.0, 0.94, 3, 24, C.timber);
    timberWall('L', 0.26, 0.3, 1.0, 0.94, 3, 24, C.timber);
    door('R', 0.26, 0.3, 1.0, 0.94, 0.3, 0.62, 14, { frame: '#b9a888', wood: C.door });
    win('L', 0.26, 0.3, 1.0, 0.94, 0.24, 0.5, 10, 18, { shutter: col.main, frame: '#d8c9a6', flowers: true });
    // hanging sign with a tankard
    var s0 = T.P(0.72, 0.9, 24), s1 = T.P(0.72, 1.2, 24);
    ctx.strokeStyle = '#3a2514'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(s0[0], s0[1]); ctx.lineTo(s1[0], s1[1]); ctx.stroke();
    ctx.fillStyle = '#8a5a2b'; ctx.fillRect(s1[0] - 5, s1[1] + 1, 10, 9); ctx.strokeStyle = '#3a2514'; ctx.lineWidth = 0.9; ctx.strokeRect(s1[0] - 5, s1[1] + 1, 10, 9);
    ctx.fillStyle = '#f0e2b8'; ctx.fillRect(s1[0] - 4, s1[1] + 1, 8, 2.4);
    ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(s1[0] + 6, s1[1] + 5.5, 2.6, -1.2, 1.2); ctx.stroke();
    // roof
    T.roofX(0.2, 0.24, 1.12, 1.06, 24, 16, '#9a6a3c', '#5e3d1e', C.plasR);
    tilesX(0.2, 0.24, 1.12, 1.06, 24, 16, 5, 'rgba(30,16,8,.38)');
    ridgeX(0.2, 0.24, 1.12, 1.06, 24, 16, col.trim);
    chimney(0.5, 0.52, 28, 46, 0.19, 'brick');
    // big copper brew vat at the front-right
    var vp = T.P(1.52, 1.26, 0);
    groundShadow(vp, 15, 6.4);
    ctx.fillStyle = C.copperDk; ctx.fillRect(vp[0] - 6, vp[1] - 5, 4, 5); ctx.fillRect(vp[0] + 2, vp[1] - 5, 4, 5);
    ctx.fillStyle = C.copper; ctx.beginPath(); ctx.moveTo(vp[0] - 13, vp[1] - 26); ctx.lineTo(vp[0] + 13, vp[1] - 26); ctx.quadraticCurveTo(vp[0] + 15, vp[1] - 14, vp[0] + 11, vp[1] - 4); ctx.lineTo(vp[0] - 11, vp[1] - 4); ctx.quadraticCurveTo(vp[0] - 15, vp[1] - 14, vp[0] - 13, vp[1] - 26); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#4e2c14'; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.fillStyle = 'rgba(255,220,150,.4)'; ctx.beginPath(); ctx.ellipse(vp[0] - 6, vp[1] - 16, 2.6, 8.5, 0.08, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#4e2c14'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(vp[0] - 14, vp[1] - 20); ctx.lineTo(vp[0] + 14, vp[1] - 20); ctx.moveTo(vp[0] - 13, vp[1] - 10); ctx.lineTo(vp[0] + 13, vp[1] - 10); ctx.stroke();
    ctx.fillStyle = '#f3e3b6'; ctx.beginPath(); ctx.ellipse(vp[0], vp[1] - 26, 13, 4.6, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = '#4e2c14'; ctx.stroke();
    ctx.fillStyle = '#fff6e0'; ctx.beginPath(); ctx.ellipse(vp[0] - 3, vp[1] - 27, 5, 2.2, 0, 0, TAU); ctx.fill();
    // copper pipe from the vat to the wall
    ctx.strokeStyle = C.copperLt; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(vp[0] - 12, vp[1] - 18); ctx.lineTo(vp[0] - 26, vp[1] - 24); ctx.stroke();
    // barrels and crates
    barrelAt(1.34, 0.56, 0, 1.0); barrelAt(1.34, 0.56, 13, 0.95);
    barrelAt(1.72, 0.66, 0, 0.95);
    barrelAt(0.24, 1.6, 0, 0.9);
    crateAt(1.84, 0.96, 0, 0.9);
    crateAt(0.44, 1.76, 0, 0.85, '#c08f4e');
    bushAt(1.86, 1.86, 0, 0.9, false);
    bushAt(0.12, 0.34, 0, 0.8, true);
  };

})(window.CC = window.CC || {});
