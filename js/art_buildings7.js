/* Crown & Coin - art_buildings7.js
 * New building art: Gold Mine (goldmine) and Brick Maker (brickmaker).
 * Same conventions as art_buildings2..6: painters live in CC.BA.PAINT keyed by
 * building type, live parts (smoke, flags) in CC.BA.FX, damage marks in
 * CC.BA.DMG and silhouette heights in CC.BA.TOP. All art is drawn in code.
 */
(function (CC) {
  'use strict';
  var BAn = CC.BA, iso = CC.iso, TAU = Math.PI * 2, sh = iso.shade;
  var ctx = null;
  BAn.setters.push(function (c) { ctx = c; });
  var T = BAn.T, C = BAn.C, PAINT = BAn.PAINT;
  var courses = BAn.courses, tilesX = BAn.tilesX, ridgeX = BAn.ridgeX, chimney = BAn.chimney,
    groundShadow = BAn.groundShadow, crateAt = BAn.crateAt, barrelAt = BAn.barrelAt,
    bushAt = BAn.bushAt, cartAt = BAn.cartAt;

  // Silhouette heights for the cached sprite bounds, tap picking and markers.
  BAn.TOP.goldmine = 52;
  BAn.TOP.brickmaker = 52;

  // ---------- shared small helpers ----------
  // Gold nugget: dark ochre rim, warm gold body, bright highlight.
  function nugget(x, y, r) {
    ctx.fillStyle = '#c98a1e';
    ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(84,52,10,.85)'; ctx.lineWidth = 0.8; ctx.stroke();
    ctx.fillStyle = '#f2cb4e';
    ctx.beginPath(); ctx.arc(x - r * 0.14, y - r * 0.12, r * 0.72, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,246,190,.95)';
    ctx.beginPath(); ctx.arc(x - r * 0.34, y - r * 0.36, r * 0.34, 0, TAU); ctx.fill();
  }
  function nuggetAt(lx, ly, z, r) { var p = T.P(lx, ly, z); nugget(p[0], p[1], r || 2.2); }

  // Rounded rock lump with a lit top-left facet.
  function rockLump(lx, ly, z, rx, ry, col) {
    var p = T.P(lx, ly, z), x = p[0], y = p[1];
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(x - rx, y);
    ctx.quadraticCurveTo(x - rx * 1.06, y - ry * 0.8, x - rx * 0.35, y - ry);
    ctx.quadraticCurveTo(x + rx * 0.2, y - ry * 1.2, x + rx * 0.7, y - ry * 0.85);
    ctx.quadraticCurveTo(x + rx * 1.08, y - ry * 0.4, x + rx, y);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(52,48,38,.55)'; ctx.lineWidth = 0.9; ctx.stroke();
    ctx.fillStyle = 'rgba(255,250,226,.34)';
    ctx.beginPath(); ctx.ellipse(x - rx * 0.32, y - ry * 0.62, rx * 0.42, ry * 0.26, -0.4, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(48,42,32,.2)';
    ctx.beginPath(); ctx.ellipse(x + rx * 0.32, y - ry * 0.08, rx * 0.52, ry * 0.18, 0, 0, TAU); ctx.fill();
  }

  // Stacked red bricks in isometric rows.
  function brickPile(lx, ly, rows, perRow) {
    var c = T.P(lx + perRow * 0.085, ly + 0.11, 0);
    groundShadow(c, 6.5 * perRow + 3, 4.4);
    for (var r = 0; r < rows; r++) {
      var n = perRow - (r >= 2 ? 1 : 0), off = r % 2 ? 0.05 : 0;
      for (var i = 0; i < n; i++) {
        T.box(lx + i * 0.17 + off, ly, 0.15, 0.22, r * 3, r * 3 + 2.8,
          r === rows - 1 ? '#d98c66' : '#c9805e', '#8a4a32', '#a85c40', 'rgba(60,28,16,.65)');
      }
    }
  }

  // ---------- Gold Mine ----------
  PAINT.goldmine = function (b, col) {
    var i, p;
    // trampled rock-and-earth yard
    T.poly([[0.05, 0.07, 0], [1.95, 0.07, 0], [1.95, 1.93, 0], [0.05, 1.93, 0]], '#8f7e60', 'rgba(62,48,28,.45)', 0.9);
    // packed dirt apron in front of the adit
    T.poly([[0.40, 0.94, 0.3], [1.06, 0.94, 0.3], [1.20, 1.90, 0.3], [0.34, 1.90, 0.3]], '#a68f68');
    for (i = 0; i < 18; i++) {
      p = T.P(0.12 + iso.hash(i, 3) * 1.76, 0.14 + iso.hash(i, 10) * 1.72, 0.9);
      ctx.fillStyle = i % 3 ? 'rgba(196,184,158,.5)' : 'rgba(92,78,54,.45)';
      ctx.beginPath(); ctx.arc(p[0], p[1], 1 + iso.hash(i, 6) * 1.8, 0, TAU); ctx.fill();
    }
    // rock mass: main mound (back-left), right shoulder and a low left foot
    T.box(0.20, 0.14, 0.98, 0.88, -4, 33, C.stone2T, C.stone2L, C.stone2R, 'rgba(46,42,32,.55)');
    courses('L', 0.20, 0.14, 0.98, 0.88, 4, 33, 5, 'rgba(60,52,38,.24)');
    courses('R', 0.20, 0.14, 0.98, 0.88, 4, 33, 5, 'rgba(60,52,38,.28)');
    T.box(1.14, 0.22, 0.72, 0.78, -4, 22, C.stoneT, C.stoneL, C.stoneR, 'rgba(46,42,32,.55)');
    courses('L', 1.14, 0.22, 0.72, 0.78, 4, 22, 4, 'rgba(60,52,38,.24)');
    courses('R', 1.14, 0.22, 0.72, 0.78, 4, 22, 4, 'rgba(60,52,38,.28)');
    T.box(0.12, 0.86, 0.30, 0.54, -3, 13, C.stone2T, C.stone2L, C.stone2R, 'rgba(46,42,32,.55)');
    // lumpy rock crown on top
    rockLump(0.40, 0.46, 33, 14, 10, '#b8ae94');
    rockLump(0.78, 0.58, 33, 17, 12, '#c4baa0');
    rockLump(1.04, 0.40, 33, 11, 8, '#aba188');
    rockLump(1.38, 0.54, 22, 13, 9, '#cfc5ab');
    rockLump(1.66, 0.68, 22, 11, 8, '#b6ac92');
    rockLump(0.30, 0.88, 13, 11, 8, '#c0b69c');

    // dark adit mouth cut into the front face of the main mound (rounded arch)
    var ax0 = 0.50, ax1 = 0.94, ay = 1.02;
    function arch(x0, x1, yFace, z0, zSpring, zTop) {
      var pts = [[x0, yFace, z0], [x1, yFace, z0], [x1, yFace, zSpring]];
      var cx = (x0 + x1) / 2, rw = (x1 - x0) / 2, a;
      for (a = 1; a < 8; a++) {
        var ang = a / 8 * Math.PI;
        pts.push([cx + Math.cos(ang) * rw, yFace, zSpring + Math.sin(ang) * (zTop - zSpring)]);
      }
      pts.push([x0, yFace, zSpring]);
      return pts;
    }
    T.poly(arch(ax0, ax1, ay, 0, 16, 24), '#1c130c', 'rgba(28,18,10,.85)', 1.1);
    T.poly(arch(ax0 + 0.05, ax1 - 0.05, ay + 0.02, 0.5, 14, 20.5), '#0d0906');
    // faint warm depth inside the tunnel
    p = T.P(0.72, ay, 5);
    ctx.fillStyle = 'rgba(126,78,32,.30)';
    ctx.beginPath(); ctx.ellipse(p[0], p[1], 9, 3.6, 0, 0, TAU); ctx.fill();

    // rails and sleepers running out of the mouth
    for (i = 0; i < 6; i++) {
      var yy = 1.02 + i * 0.15;
      T.poly([[0.55, yy, 0.9], [0.90, yy, 0.9], [0.90, yy + 0.06, 0.9], [0.55, yy + 0.06, 0.9]], '#6b4a28', 'rgba(40,26,10,.5)', 0.6);
    }
    [0.63, 0.82].forEach(function (rx) {
      var a = T.P(rx, 1.00, 2.3), c = T.P(rx, 1.90, 2.3);
      ctx.strokeStyle = '#4a4e54'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(c[0], c[1]); ctx.stroke();
      ctx.strokeStyle = 'rgba(228,234,238,.45)'; ctx.lineWidth = 0.8;
      ctx.beginPath(); ctx.moveTo(a[0] - 0.6, a[1]); ctx.lineTo(c[0] - 0.6, c[1]); ctx.stroke();
      ctx.lineCap = 'butt';
    });

    // heavy timber support frame: posts, braces and lintel
    T.box(0.42, 1.00, 0.11, 0.13, -1, 22, C.woodT, C.woodL, C.woodR, 'rgba(40,26,10,.75)');
    T.box(0.91, 1.00, 0.11, 0.13, -1, 22, C.woodT, C.woodL, C.woodR, 'rgba(40,26,10,.75)');
    T.poly([[0.53, 1.06, 21], [0.61, 1.06, 21], [0.53, 1.06, 16.5]], '#7a5229', 'rgba(40,26,10,.65)', 0.7);
    T.poly([[0.91, 1.06, 21], [0.83, 1.06, 21], [0.91, 1.06, 16.5]], '#7a5229', 'rgba(40,26,10,.65)', 0.7);
    T.box(0.38, 0.98, 0.70, 0.17, 21, 27, C.woodT, C.woodL, C.woodR, 'rgba(40,26,10,.8)');
    T.face('L', 0.38, 0.98, 0.70, 0.17, 0.02, 0.98, 25.7, 26.7, 'rgba(255,226,170,.32)');
    // iron staple plates on the lintel ends
    T.face('L', 0.38, 0.98, 0.70, 0.17, 0.02, 0.1, 21.4, 26.4, C.iron);
    T.face('L', 0.38, 0.98, 0.70, 0.17, 0.9, 0.98, 21.4, 26.4, C.iron);

    // gold ore nuggets glinting in the rock
    nuggetAt(0.28, ay, 9, 2.5); nuggetAt(0.32, ay, 24, 2.0); nuggetAt(0.25, ay, 16, 1.7);
    nuggetAt(1.10, ay, 8, 2.3); nuggetAt(1.12, ay, 18, 1.8);
    nuggetAt(0.48, 0.50, 38, 2.8); nuggetAt(0.80, 0.62, 41, 3.1); nuggetAt(0.66, 0.44, 39, 2.0);
    nuggetAt(1.10, 1.0, 21.5, 2.1); nuggetAt(1.40, 0.64, 29.5, 2.4); nuggetAt(1.68, 0.74, 28.5, 1.9);
    nuggetAt(1.86, 0.56, 12, 2.3); nuggetAt(1.86, 0.72, 7, 1.7);

    // lantern on a post by the entrance (warm glow)
    var lp = T.P(1.12, 1.28, 0);
    groundShadow(lp, 5, 2.2);
    ctx.strokeStyle = '#3a2514'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(lp[0], lp[1]); ctx.lineTo(lp[0], lp[1] - 19); ctx.lineTo(lp[0] + 5.5, lp[1] - 19); ctx.stroke(); ctx.lineCap = 'butt';
    ctx.fillStyle = 'rgba(255,206,110,.30)'; ctx.beginPath(); ctx.arc(lp[0] + 5.5, lp[1] - 14.5, 6.5, 0, TAU); ctx.fill();
    ctx.fillStyle = '#ffd66a'; ctx.fillRect(lp[0] + 3.4, lp[1] - 17, 4.4, 5.2);
    ctx.fillStyle = 'rgba(255,250,220,.9)'; ctx.fillRect(lp[0] + 4.4, lp[1] - 16.2, 2, 3.4);
    ctx.strokeStyle = '#3a2514'; ctx.lineWidth = 0.8; ctx.strokeRect(lp[0] + 3.4, lp[1] - 17, 4.4, 5.2);
    ctx.fillStyle = '#3a2514'; ctx.fillRect(lp[0] + 2.6, lp[1] - 18.2, 6, 1.4);

    // crates and barrels around the entrance
    crateAt(0.28, 1.50, 0, 0.95); crateAt(0.28, 1.50, 8.6, 0.78, '#c08f4e');
    barrelAt(0.18, 1.78, 0, 0.85);

    // mine cart on the rails, heaped with gold ore
    var cp = T.P(0.73, 1.56, 2.2), cx = cp[0], cy = cp[1];
    groundShadow(cp, 14, 5.5);
    ctx.fillStyle = '#3b4045';
    ctx.beginPath(); ctx.arc(cx - 7, cy - 1, 4.4, 0, TAU); ctx.arc(cx + 7, cy - 1, 4.4, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#23272b'; ctx.lineWidth = 1; ctx.stroke();
    ctx.fillStyle = '#9aa1a6';
    ctx.beginPath(); ctx.arc(cx - 7, cy - 1, 1.5, 0, TAU); ctx.arc(cx + 7, cy - 1, 1.5, 0, TAU); ctx.fill();
    ctx.fillStyle = '#8a5a2b';
    ctx.beginPath(); ctx.moveTo(cx - 13, cy - 15); ctx.lineTo(cx + 13, cy - 15); ctx.lineTo(cx + 9.5, cy + 1); ctx.lineTo(cx - 9.5, cy + 1); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#3c2713'; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.fillStyle = 'rgba(255,220,160,.25)';
    ctx.beginPath(); ctx.moveTo(cx - 11, cy - 14); ctx.lineTo(cx - 6, cy - 14); ctx.lineTo(cx - 5, cy); ctx.lineTo(cx - 8.5, cy); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#4a4e54'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(cx - 12.2, cy - 11); ctx.lineTo(cx + 12.2, cy - 11); ctx.moveTo(cx - 10.4, cy - 4); ctx.lineTo(cx + 10.4, cy - 4); ctx.stroke();
    ctx.fillStyle = '#4a4e54'; ctx.fillRect(cx - 14, cy - 17, 28, 3);
    ctx.strokeStyle = '#23272b'; ctx.lineWidth = 0.9; ctx.strokeRect(cx - 14, cy - 17, 28, 3);
    nugget(cx - 7, cy - 20, 3.4); nugget(cx + 0.5, cy - 22, 4.0); nugget(cx + 7.5, cy - 19.6, 3.2);
    nugget(cx - 2.4, cy - 19, 2.8); nugget(cx + 4.2, cy - 18, 2.6); nugget(cx - 11, cy - 18.2, 2.2);
    // glint spark over the heap
    ctx.fillStyle = 'rgba(255,250,214,.95)';
    ctx.beginPath(); ctx.arc(cx - 2, cy - 25, 1.2, 0, TAU); ctx.fill();
    ctx.fillRect(cx - 2.35, cy - 27.6, 0.7, 5.2); ctx.fillRect(cx - 4.6, cy - 25.35, 5.2, 0.7);

    // signpost in the civ colours with a gold nugget emblem
    var sp = T.P(1.90, 1.30, 0);
    groundShadow(sp, 5, 2.2);
    ctx.strokeStyle = '#3a2514'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(sp[0], sp[1]); ctx.lineTo(sp[0], sp[1] - 18); ctx.stroke(); ctx.lineCap = 'butt';
    ctx.fillStyle = col.main; ctx.fillRect(sp[0] - 8, sp[1] - 26, 16, 10);
    ctx.strokeStyle = '#2e1c0c'; ctx.lineWidth = 1; ctx.strokeRect(sp[0] - 8, sp[1] - 26, 16, 10);
    ctx.fillStyle = col.trim; ctx.fillRect(sp[0] - 8, sp[1] - 26, 16, 2.4);
    ctx.fillStyle = col.light; ctx.fillRect(sp[0] - 8, sp[1] - 16.6, 16, 0.8);
    nugget(sp[0], sp[1] - 20.2, 3.0);

    // barrel and a small ore crate on the right side
    barrelAt(1.82, 1.56, 0, 0.85);
    crateAt(1.84, 1.82, 0, 0.9);
    p = T.P(1.84, 1.82, 10.5);
    nugget(p[0] - 3.4, p[1], 2.4); nugget(p[0] + 0.4, p[1] - 1.2, 2.8); nugget(p[0] + 3.8, p[1] + 0.2, 2.2);

    // bushes on the quiet corners
    bushAt(0.11, 0.13, 0, 0.8, false);
    bushAt(1.86, 0.16, 0, 0.8, false);
  };

  // ---------- Brick Maker ----------
  PAINT.brickmaker = function (b, col) {
    var i, p;
    // packed earth and clay yard
    T.poly([[0.05, 0.07, 0], [1.95, 0.07, 0], [1.95, 1.93, 0], [0.05, 1.93, 0]], '#9a7a58', 'rgba(66,46,26,.45)', 0.9);
    for (i = 0; i < 16; i++) {
      p = T.P(0.14 + iso.hash(i, 4) * 1.72, 0.14 + iso.hash(i, 11) * 1.7, 0.8);
      ctx.fillStyle = i % 3 === 0 ? 'rgba(176,106,76,.42)' : 'rgba(196,170,130,.4)';
      ctx.beginPath(); ctx.arc(p[0], p[1], 1.2 + iso.hash(i, 5) * 2, 0, TAU); ctx.fill();
    }
    bushAt(0.11, 0.15, 0, 0.8, false);

    // drying shed: timber lean-to over brick racks (back-left)
    T.box(0.10, 0.22, 0.90, 0.80, -2, 1.5, C.stone2T, C.stone2L, C.stone2R, 'rgba(50,42,28,.5)');
    function post(px, py, hgt) {
      var a = T.P(px, py, 1.5), t = T.P(px, py, hgt);
      ctx.strokeStyle = '#4b2f1c'; ctx.lineWidth = 3.2; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(t[0], t[1]); ctx.stroke();
      ctx.strokeStyle = '#b98a4e'; ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.moveTo(a[0] - 0.8, a[1]); ctx.lineTo(t[0] - 0.8, t[1]); ctx.stroke();
      ctx.lineCap = 'butt';
    }
    post(0.20, 0.30, 28); post(0.90, 0.30, 28);
    // two racks of drying bricks under the roof
    [[0.26, 0.42], [0.26, 0.70]].forEach(function (rk) {
      T.box(rk[0], rk[1], 0.56, 0.20, 1.5, 7, C.woodT, C.woodL, C.woodR, 'rgba(50,30,12,.6)');
      for (var k = 0; k < 4; k++) {
        T.box(rk[0] + 0.03 + k * 0.135, rk[1] + 0.04, 0.11, 0.13, 7, 9.6, '#d98c66', '#8a4a32', '#a85c40', 'rgba(60,28,16,.65)');
      }
    });
    post(0.20, 0.96, 21); post(0.90, 0.96, 21);
    // sloped plank roof
    T.poly([[0.04, 0.14, 31], [1.06, 0.14, 31], [1.06, 1.08, 22], [0.04, 1.08, 22]], C.woodT, '#5c3d1e', 1.1);
    ctx.strokeStyle = 'rgba(60,38,16,.42)'; ctx.lineWidth = 0.9; ctx.beginPath();
    for (i = 1; i < 6; i++) {
      var t = i / 6;
      var a = T.P(0.04 + 1.02 * t, 0.14, 31), c = T.P(0.04 + 1.02 * t, 1.08, 22);
      ctx.moveTo(a[0], a[1]); ctx.lineTo(c[0], c[1]);
    }
    for (i = 1; i < 4; i++) {
      var f = i / 4;
      var a2 = T.P(0.04, 0.14 + 0.94 * f, 31 - 9 * f), c2 = T.P(1.06, 0.14 + 0.94 * f, 31 - 9 * f);
      ctx.moveTo(a2[0], a2[1]); ctx.lineTo(c2[0], c2[1]);
    }
    ctx.stroke();
    T.poly([[0.04, 1.08, 22], [1.06, 1.08, 22], [1.06, 1.08, 19.4], [0.04, 1.08, 19.4]], col.main, 'rgba(30,18,8,.6)', 0.8);
    T.poly([[0.04, 1.09, 22.6], [1.06, 1.09, 22.6], [1.06, 1.09, 21.2], [0.04, 1.09, 21.2]], col.trim);
    for (i = 0; i < 3; i++) {
      p = T.P(0.26 + i * 0.26, 1.09, 20.4);
      ctx.fillStyle = col.light; ctx.beginPath(); ctx.moveTo(p[0], p[1] - 1.6); ctx.lineTo(p[0] + 1.8, p[1]); ctx.lineTo(p[0], p[1] + 1.6); ctx.lineTo(p[0] - 1.8, p[1]); ctx.closePath(); ctx.fill();
    }

    bushAt(1.86, 0.18, 0, 0.8, false);

    // tall brick chimney (smoke rises from the cap)
    chimney(1.42, 0.86, 20, 62, 0.22, 'brick');

    // brick kiln: grey stone plinth and a rounded brick dome
    T.box(1.06, 0.66, 0.64, 0.62, -2, 4, C.stoneT, C.stoneL, C.stoneR, 'rgba(46,42,32,.55)');
    var kp = T.P(1.38, 1.00, 4), kx = kp[0], ky = kp[1];
    groundShadow(T.P(1.38, 1.10, 0), 24, 10);
    function domePath() {
      ctx.beginPath();
      ctx.moveTo(kx - 22, ky);
      ctx.bezierCurveTo(kx - 23, ky - 20, kx - 12, ky - 26, kx, ky - 26);
      ctx.bezierCurveTo(kx + 12, ky - 26, kx + 23, ky - 20, kx + 22, ky);
      ctx.closePath();
    }
    domePath(); ctx.fillStyle = '#a85c40'; ctx.fill();
    ctx.save(); domePath(); ctx.clip();
    ctx.fillStyle = 'rgba(62,28,14,.28)'; ctx.fillRect(kx + 4, ky - 30, 24, 34);
    ctx.fillStyle = 'rgba(255,224,180,.24)'; ctx.beginPath(); ctx.ellipse(kx - 10, ky - 15, 10, 13, -0.4, 0, TAU); ctx.fill();
    // brick courses and staggered joints
    ctx.strokeStyle = 'rgba(72,34,20,.42)'; ctx.lineWidth = 0.9;
    for (i = 1; i < 6; i++) {
      var yy = ky - i * 4.4;
      ctx.beginPath(); ctx.moveTo(kx - 24, yy + (i > 2 ? (i - 2) * 0.9 : 0)); ctx.quadraticCurveTo(kx, yy - 2.4, kx + 24, yy + (i > 2 ? (i - 2) * 0.9 : 0)); ctx.stroke();
    }
    ctx.beginPath();
    for (i = 0; i < 6; i++) {
      var hw = 21 - i * 2.6;
      for (var ux = -hw + (i % 2 ? 3.2 : 0); ux < hw; ux += 6.4) {
        ctx.moveTo(kx + ux, ky - i * 4.4); ctx.lineTo(kx + ux, ky - i * 4.4 - 4.4);
      }
    }
    ctx.stroke();
    ctx.restore();
    domePath(); ctx.strokeStyle = '#4a2a1a'; ctx.lineWidth = 1.4; ctx.stroke();
    // hot kiln mouth with a glowing arch
    var mx = kx - 9, my = ky + 1;
    ctx.beginPath(); ctx.moveTo(mx - 7.5, my); ctx.lineTo(mx - 7.5, my - 5); ctx.arc(mx, my - 5, 7.5, Math.PI, 0); ctx.lineTo(mx + 7.5, my); ctx.closePath();
    ctx.fillStyle = '#7a4632'; ctx.fill(); ctx.strokeStyle = '#3e2214'; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(mx - 5.6, my); ctx.lineTo(mx - 5.6, my - 4.6); ctx.arc(mx, my - 4.6, 5.6, Math.PI, 0); ctx.lineTo(mx + 5.6, my); ctx.closePath();
    ctx.fillStyle = '#2a180e'; ctx.fill();
    ctx.beginPath(); ctx.moveTo(mx - 4, my - 0.4); ctx.lineTo(mx - 4, my - 4.6); ctx.arc(mx, my - 4.6, 4, Math.PI, 0); ctx.lineTo(mx + 4, my - 0.4); ctx.closePath();
    ctx.fillStyle = '#f2a03a'; ctx.fill();
    ctx.beginPath(); ctx.moveTo(mx - 2.2, my - 0.4); ctx.lineTo(mx - 2.2, my - 4); ctx.arc(mx, my - 4, 2.2, Math.PI, 0); ctx.lineTo(mx + 2.2, my - 0.4); ctx.closePath();
    ctx.fillStyle = '#ffe28a'; ctx.fill();
    ctx.fillStyle = '#b3a98f'; ctx.fillRect(mx - 8.6, my - 13.4, 17.2, 3);
    ctx.strokeStyle = '#4a3e2c'; ctx.lineWidth = 0.8; ctx.strokeRect(mx - 8.6, my - 13.4, 17.2, 3);
    ctx.fillStyle = '#8a7f68'; ctx.fillRect(mx - 9.5, my - 1, 19, 2.2);

    // stacked red bricks ready for sale
    brickPile(0.26, 1.36, 4, 3);
    brickPile(0.44, 1.66, 3, 3);
    brickPile(1.04, 1.66, 2, 2);

    // clay mixing trough with wet clay and a paddle
    T.box(0.62, 1.24, 0.52, 0.26, 0, 7, C.woodT, C.woodL, C.woodR, 'rgba(50,30,12,.65)');
    T.poly([[0.66, 1.28, 7], [1.10, 1.28, 7], [1.10, 1.46, 7], [0.66, 1.46, 7]], '#8f7e6a');
    T.poly([[0.72, 1.31, 7.1], [0.96, 1.31, 7.1], [0.98, 1.42, 7.1], [0.73, 1.42, 7.1]], '#a6957e');
    var pp = T.P(0.86, 1.36, 0), pp2 = T.P(1.02, 1.46, 21);
    ctx.strokeStyle = '#6b4a28'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(pp[0], pp[1] + 2); ctx.lineTo(pp2[0], pp2[1]); ctx.stroke(); ctx.lineCap = 'butt';

    // hand cart loaded with bricks (front centre)
    cartAt(1.04, 1.82, 0, 0.78, col, null);
    p = T.P(1.04, 1.82, 0);
    ctx.strokeStyle = '#4f2717'; ctx.lineWidth = 0.8;
    [[-7, -15], [0, -17], [-3.5, -12], [3.6, -13.4]].forEach(function (o) {
      ctx.fillStyle = '#b86a4a'; ctx.fillRect(p[0] + o[0], p[1] + o[1], 6.4, 3.6);
      ctx.strokeRect(p[0] + o[0], p[1] + o[1], 6.4, 3.6);
    });

    // clay heap with a shovel (front-right)
    var chp = T.P(1.86, 1.66, 0), chx = chp[0], chy = chp[1];
    groundShadow(chp, 20, 8);
    ctx.fillStyle = '#8f7e6a';
    ctx.beginPath(); ctx.moveTo(chx - 17, chy); ctx.quadraticCurveTo(chx - 12, chy - 15, chx - 1, chy - 17); ctx.quadraticCurveTo(chx + 12, chy - 15, chx + 17, chy); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#5a4c3a'; ctx.lineWidth = 1; ctx.stroke();
    ctx.fillStyle = '#b3a28a';
    ctx.beginPath(); ctx.moveTo(chx - 9, chy - 5); ctx.quadraticCurveTo(chx - 3, chy - 14, chx + 2, chy - 12); ctx.quadraticCurveTo(chx - 2, chy - 8, chx - 1, chy - 3); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,244,220,.35)'; ctx.beginPath(); ctx.ellipse(chx - 5, chy - 10, 4, 2.2, -0.5, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(70,60,48,.4)'; ctx.beginPath(); ctx.ellipse(chx + 5, chy - 4, 4, 1.6, 0.2, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#6b4a28'; ctx.lineWidth = 2.1; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(chx + 4, chy - 12); ctx.lineTo(chx + 13, chy - 25); ctx.stroke(); ctx.lineCap = 'butt';
    ctx.fillStyle = '#aab2b7'; ctx.beginPath(); ctx.moveTo(chx + 1.5, chy - 12.5); ctx.lineTo(chx + 6.5, chy - 10); ctx.lineTo(chx + 3.5, chy - 6.5); ctx.lineTo(chx - 1.2, chy - 9.5); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#4e585d'; ctx.lineWidth = 0.9; ctx.stroke();

    // water barrel at the yard edge
    barrelAt(0.14, 1.62, 0, 0.82);
  };

  // ---------- damage marks (cached into the sprite per tier) ----------
  BAn.DMG.goldmine = { wall: [0.20, 0.14, 0.98, 0.88, 6, 32], roof: [0.68, 0.54, 37] };
  BAn.DMG.brickmaker = { wall: [0.14, 0.20, 0.86, 0.80, 4, 24], roof: [0.52, 0.52, 29] };

  // ---------- live parts (drawn every frame on top of the cached sprite) ----------
  BAn.FX.goldmine = function () {
    return {
      smoke: [],
      flags: [{ x: 1.60, y: 1.22, z: 0, pole: 30, kind: 'pennant' }]
    };
  };
  BAn.FX.brickmaker = function () {
    return {
      smoke: [
        { x: 1.42, y: 0.86, z: 66, s: 1.2 },
        { x: 1.22, y: 1.06, z: 24, s: 0.42, rgb: '232,220,204', slow: 0.7 }
      ],
      flags: [{ x: 1.02, y: 1.06, z: 0, pole: 26, kind: 'pennant' }]
    };
  };
})(window.CC = window.CC || {});
