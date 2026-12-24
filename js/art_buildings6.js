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
  PAINT.tower = function (b, col) {
    T.poly([[0.2, 0.2, 0], [1.8, 0.2, 0], [1.8, 1.8, 0], [0.2, 1.8, 0]], 'rgba(120,118,106,.5)', 'rgba(70,68,58,.4)', 0.9);
    // stepped stone watchtower
    T.box(0.6, 0.6, 0.8, 0.8, -4, 8, C.stone2T, C.stone2L, C.stone2R, 'rgba(50,44,30,.5)');
    T.box(0.68, 0.68, 0.64, 0.64, 8, 48, C.stoneT, C.stoneL, C.stoneR, 'rgba(50,44,30,.5)');
    courses('R', 0.68, 0.68, 0.64, 0.64, 8, 48, 12, 'rgba(64,54,38,.3)');
    courses('L', 0.68, 0.68, 0.64, 0.64, 8, 48, 12, 'rgba(56,46,32,.38)');
    quoins('R', 0.68, 0.68, 0.64, 0.64, 8, 48, 0, 0.13, C.stone2T);
    quoins('L', 0.68, 0.68, 0.64, 0.64, 8, 48, 0.87, 1, C.stone2T);
    // corbelled parapet platform
    T.box(0.58, 0.58, 0.84, 0.84, 48, 53.5, C.stone2T, C.stone2L, C.stone2R, 'rgba(50,44,30,.55)');
    // machicolation gaps under the parapet
    for (var i = 0; i < 5; i++) {
      var u = 0.08 + i * 0.19;
      T.face('R', 0.58, 0.58, 0.84, 0.84, u, u + 0.08, 48, 49.6, '#231c14');
      T.face('L', 0.58, 0.58, 0.84, 0.84, u, u + 0.08, 48, 49.6, '#1c1610');
    }
    // battlements (merlons) along the two front faces
    for (i = 0; i < 4; i++) {
      T.box(0.6 + i * 0.22, 1.3, 0.13, 0.12, 53.5, 58.5, C.stoneT, C.stoneL, C.stoneR, 'rgba(50,44,30,.5)');
      T.box(1.3, 0.6 + i * 0.22, 0.12, 0.13, 53.5, 58.5, C.stoneT, C.stoneL, C.stoneR, 'rgba(50,44,30,.5)');
    }
    T.box(0.74, 0.74, 0.52, 0.52, 53.5, 56, '#4e5356', '#2e3235', '#3d4245');
    // arrow slits (one lit pair low, dark pair high)
    T.face('R', 0.68, 0.68, 0.64, 0.64, 0.44, 0.54, 22, 33, '#241f18');
    T.face('R', 0.68, 0.68, 0.64, 0.64, 0.44, 0.54, 38, 45, '#241f18');
    T.face('L', 0.68, 0.68, 0.64, 0.64, 0.44, 0.54, 30, 41, '#241f18');
    T.face('L', 0.68, 0.68, 0.64, 0.64, 0.2, 0.32, 36, 44, '#241f18');
    // arched door with timber lintel and steps
    door('R', 0.68, 0.68, 0.64, 0.64, 0.34, 0.66, 15, { frame: C.stone2T, lintel: C.stoneT, wood: '#5b3a1e' });
    T.box(1.3, 0.88, 0.14, 0.3, -1, 2.5, C.stoneT, C.stoneL, C.stoneR);
    // ivy and bushes at the foot
    var iv = T.P(0.68, 0.9, 8);
    ctx.fillStyle = C.leaf; ctx.beginPath(); ctx.arc(iv[0] - 2, iv[1] - 4, 3.4, 0, TAU); ctx.arc(iv[0] - 1, iv[1] - 9, 2.8, 0, TAU); ctx.arc(iv[0] + 1, iv[1] - 13, 2.2, 0, TAU); ctx.fill();
    ctx.fillStyle = C.leafLt; ctx.beginPath(); ctx.arc(iv[0] - 2.4, iv[1] - 5, 1.5, 0, TAU); ctx.arc(iv[0] - 1.4, iv[1] - 10, 1.2, 0, TAU); ctx.fill();
    bushAt(0.34, 1.62, 0, 0.95, false); bushAt(1.66, 1.66, 0, 0.85, true); bushAt(1.72, 0.38, 0, 0.8, false);
    // torch bracket by the door
    var tb = T.P(1.34, 1.02, 20);
    ctx.fillStyle = '#5e4022'; ctx.fillRect(tb[0] - 1.2, tb[1], 2.4, 7);
    ctx.fillStyle = 'rgba(255,190,80,.4)'; ctx.beginPath(); ctx.arc(tb[0], tb[1] - 2, 5, 0, TAU); ctx.fill();
    ctx.fillStyle = '#ffd66a'; ctx.beginPath(); ctx.ellipse(tb[0], tb[1] - 2, 2, 3.2, 0, 0, TAU); ctx.fill();
  };

  // ---------- damage marks painted into the sprite per damage tier (0 none, 1 hurt, 2 badly hurt) ----------
  DMG = {
    house: { wall: [0.3, 0.34, 1.36, 1.3, 4, 24], roof: [0.9, 0.9, 48] },
    woodcutter: { wall: [0.32, 0.46, 1.0, 0.92, 4, 21], roof: [0.82, 0.92, 29] },
    sawmill: { wall: [0.3, 0.34, 0.9, 0.86, 4, 24], roof: [0.75, 0.77, 33] },
    quarry: { wall: [0.92, 0.26, 0.5, 0.48, 4, 27], roof: [1.17, 0.5, 26] },
    farm: { wall: [0.14, 0.16, 0.6, 0.5, 4, 16], roof: [0.44, 0.41, 22] },
    mill: { wall: [0.6, 0.6, 0.8, 0.8, 6, 43], roof: [1.0, 1.0, 54] },
    bakery: { wall: [0.26, 0.3, 1.02, 0.94, 4, 22], roof: [0.77, 0.77, 32] },
    brewery: { wall: [0.26, 0.3, 1.0, 0.94, 4, 23], roof: [0.76, 0.77, 33] },
    market: { wall: [0.3, 1.28, 0.74, 0.46, 2, 8], roof: [0.67, 1.5, 16] },
    church: { wall: [0.76, 0.84, 0.64, 0.64, 6, 44], roof: [0.96, 1.09, 32] },
    barracks: { wall: [0.24, 0.28, 1.5, 1.44, 4, 23], roof: [0.99, 1.0, 35] },
    tower: { wall: [0.68, 0.68, 0.64, 0.64, 10, 47], roof: [1.0, 1.0, 52] },
    towncenter: { wall: [0.86, 0.86, 1.28, 1.28, 6, 43], roof: [1.5, 1.5, 60] }
  };

  function paintDamage(type, tier) {
    if (tier <= 0 || !DMG[type]) return;
    var bd = DMG[type], wl = bd.wall, seed = type.length, i, j;
    function crack(side, u, z0, z1, k) {
      var n = 4, pts = [];
      for (var q = 0; q <= n; q++) {
        var f = q / n, zz = z0 + (z1 - z0) * f;
        var uu = u + (q === 0 || q === n ? 0 : (q % 2 ? 0.04 : -0.035)) + (iso.hash(k * 13 + q, seed + 3) - 0.5) * 0.03;
        pts.push(T.fpt(side, wl[0], wl[1], wl[2], wl[3], uu, zz));
      }
      ctx.lineJoin = 'round';
      ctx.strokeStyle = 'rgba(34,22,12,.82)'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
      for (j = 1; j < pts.length; j++) ctx.lineTo(pts[j][0], pts[j][1]);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,240,210,.35)'; ctx.lineWidth = 0.7;
      ctx.beginPath(); ctx.moveTo(pts[0][0] + 1.1, pts[0][1] + 0.4);
      for (j = 1; j < pts.length; j++) ctx.lineTo(pts[j][0] + 1.1, pts[j][1] + 0.4);
      ctx.stroke();
    }
    var nC = tier === 1 ? 2 : 4;
    for (i = 0; i < nC; i++) {
      crack(iso.hash(i * 5 + 1, seed) < 0.5 ? 'R' : 'L', 0.18 + iso.hash(i * 3 + 2, seed + 1) * 0.64,
        wl[4] + (wl[5] - wl[4]) * (0.1 + iso.hash(i * 7, 9) * 0.3), Math.min(wl[5], wl[4] + (wl[5] - wl[4]) * (0.6 + iso.hash(i, 4) * 0.35)), i + 1);
    }
    var rp = bd.roof, nS = tier === 1 ? 2 : 4;
    for (i = 0; i < nS; i++) {
      var p = T.P(rp[0] + (iso.hash(i + 11, 2) - 0.5) * wl[2] * 0.8, rp[1] + (iso.hash(i + 5, 7) - 0.5) * wl[3] * 0.8, rp[2] + (iso.hash(i + 3, 8) - 0.5) * 10);
      var r = 3.4 + iso.hash(i, 6) * (tier === 1 ? 4 : 6.5);
      ctx.fillStyle = tier === 1 ? 'rgba(40,26,14,.36)' : 'rgba(24,15,8,.62)';
      ctx.beginPath(); ctx.ellipse(p[0], p[1], r * 1.25, r * 0.82, -0.4, 0, TAU); ctx.fill();
    }
    if (tier >= 2) {
      // broken roof: dark hole with exposed rafters
      var hp = T.P(rp[0], rp[1], rp[2]), k = Math.min(1, Math.max(0.55, wl[2]));
      ctx.fillStyle = '#1b1109';
      ctx.beginPath();
      ctx.moveTo(hp[0] - 11 * k, hp[1] + 1); ctx.lineTo(hp[0] - 6 * k, hp[1] - 8 * k); ctx.lineTo(hp[0] + 2 * k, hp[1] - 4.5 * k);
      ctx.lineTo(hp[0] + 9 * k, hp[1] - 9.5 * k); ctx.lineTo(hp[0] + 12 * k, hp[1] + 2); ctx.lineTo(hp[0] + 3 * k, hp[1] + 7 * k); ctx.lineTo(hp[0] - 7 * k, hp[1] + 5.5 * k);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#7a5530'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(hp[0] - 8 * k, hp[1] - 2); ctx.lineTo(hp[0] + 8 * k, hp[1] - 4.5 * k); ctx.moveTo(hp[0] - 4 * k, hp[1] + 4 * k); ctx.lineTo(hp[0] + 7 * k, hp[1] + 2 * k); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,140,50,.5)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(hp[0] - 6 * k, hp[1] + 1); ctx.lineTo(hp[0] + 7 * k, hp[1]); ctx.stroke();
    }
  }

  // Live parts drawn every frame on top of the cached sprite (positions match the painters above).
  FX = {
    house: function (lvl) {
      return lvl === 2 ? { smoke: [{ x: 1.44, y: 0.58, z: 64, s: 1 }], flags: [] }
        : { smoke: [{ x: 1.42, y: 0.52, z: 48, s: 0.8 }], flags: [] };
    },
    woodcutter: function () { return { smoke: [], flags: [{ x: 0.82, y: 0.92, z: 35, pole: 18, kind: 'pennant' }] }; },
    sawmill: function () { return { smoke: [], flags: [{ x: 0.75, y: 0.77, z: 40, pole: 18, kind: 'pennant' }], saw: { x: 1.42, y: 1.07, z: 16 } }; },
    quarry: function () { return { smoke: [], flags: [{ x: 0.14, y: 0.2, z: 0, pole: 34, kind: 'pennant' }], crane: { x: 1.32, y: 0.56, z: 42 } }; },
    farm: function () { return { smoke: [], flags: [{ x: 0.44, y: 0.41, z: 29, pole: 15, kind: 'pennant' }] }; },
    mill: function () { return { smoke: [], flags: [], sail: { x: 1.18, y: 1.18, z: 42, r: 33 } }; },
    bakery: function () { return { smoke: [{ x: 0.5, y: 0.52, z: 62, s: 1.15 }, { x: 1.52, y: 1.38, z: 20, s: 0.5, rgb: '232,228,214', slow: 0.8 }], flags: [] }; },
    brewery: function () { return { smoke: [{ x: 0.5, y: 0.52, z: 50, s: 0.9 }, { x: 1.52, y: 1.26, z: 28, s: 0.5, rgb: '250,246,236', slow: 0.8 }], flags: [] }; },
    market: function () { return { smoke: [], flags: [{ x: 1.0, y: 1.0, z: 0, pole: 36, kind: 'banner', big: true }] }; },
    church: function () { return { smoke: [], flags: [] }; },
    barracks: function () { return { smoke: [], flags: [{ x: 0.3, y: 0.24, z: 0, pole: 42, kind: 'banner' }, { x: 1.7, y: 0.24, z: 0, pole: 42, kind: 'banner' }] }; },
    tower: function () { return { smoke: [], flags: [{ x: 1.0, y: 1.0, z: 56, pole: 28, kind: 'pennant' }] }; },
    towncenter: function () { return { smoke: [], flags: [{ x: 1.5, y: 1.5, z: 71, pole: 30, kind: 'banner', big: true }] }; }
  };

  BAn.FX = FX; BAn.DMG = DMG; BAn.paintDamage = paintDamage;
})(window.CC = window.CC || {});
