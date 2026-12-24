/* Crown & Coin - art_buildings8b.js
 * Artillery Foundry art (foundry) for art_buildings8.js.
 * Helpers, painter, damage marks and live FX for the foundry, written the same
 * way as art_buildings2..8. Painted once into the cached sprite; the FX
 * function returns shared fixed objects, so the per-frame draw loop allocates nothing.
 */
(function (CC) {
  'use strict';
  var BAn = CC.BA, iso = CC.iso, TAU = Math.PI * 2, sh = iso.shade;
  var ctx = null;
  BAn.setters.push(function (c) { ctx = c; });
  var T = BAn.T, C = BAn.C, PAINT = BAn.PAINT;
  var courses = BAn.courses, quoins = BAn.quoins, win = BAn.win,
    tilesX = BAn.tilesX, ridgeX = BAn.ridgeX, chimney = BAn.chimney,
    groundShadow = BAn.groundShadow, wallBanner = BAn.wallBanner;
  var FX = BAn.FX, DMG = BAn.DMG;

  // Silhouette height (base pixels) for the sprite bounds, tap picking and markers.
  BAn.TOP.foundry = 64;

  // Warm translucent glow discs at a screen point.
  function glowAt(p, r, rgb, a) {
    ctx.fillStyle = 'rgba(' + rgb + ',' + a + ')';
    ctx.beginPath(); ctx.arc(p[0], p[1], r, 0, TAU); ctx.fill();
  }

  // Arched opening in tile space on a wall face (u runs along the face, z is height).
  // Returns [[lx, ly, z], ...] for T.poly, which projects tile-space points itself.
  function archPts(side, lx, ly, lw, lh, u0, u1, z0, zSpring, zTop) {
    var pts = [], n = 7, i;
    function pt(u, z) {
      return side === 'R' ? [lx + lw, ly + u * lh, z] : [lx + u * lw, ly + lh, z];
    }
    pts.push(pt(u0, z0));
    pts.push(pt(u1, z0));
    pts.push(pt(u1, zSpring));
    var um = (u0 + u1) / 2, hu = (u1 - u0) / 2;
    for (i = 1; i < n; i++) {
      var a = i / n * Math.PI;
      pts.push(pt(um + Math.cos(a) * hu, zSpring + Math.sin(a) * (zTop - zSpring)));
    }
    pts.push(pt(u0, zSpring));
    return pts;
  }

  // Iron shot with a lit upper left.
  function shotAt(x, y, r) {
    ctx.fillStyle = '#3c434a';
    ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(18,22,26,.85)'; ctx.lineWidth = 0.8; ctx.stroke();
    ctx.fillStyle = '#5d666e';
    ctx.beginPath(); ctx.arc(x - r * 0.14, y - r * 0.14, r * 0.72, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(222,230,234,.6)';
    ctx.beginPath(); ctx.ellipse(x - r * 0.34, y - r * 0.38, r * 0.3, r * 0.2, -0.5, 0, TAU); ctx.fill();
  }

  // Pyramid of shot (3 + 2 + 1) on a low plank rack.
  function shotPyramidAt(lx, ly, z0, s) {
    s = s || 1;
    var p = T.P(lx, ly, z0), r = 4.2 * s, row, n, i, cx, cy;
    groundShadow(p, 19 * s, 6.6 * s);
    T.box(lx - 0.28 * s, ly - 0.1 * s, 0.56 * s, 0.2 * s, z0, z0 + 3.4 * s, '#8a6238', '#5b3f22', '#74512a', 'rgba(40,24,10,.7)');
    var baseY = p[1] - 3.4 * s - r;
    for (row = 0; row < 3; row++) {
      n = 3 - row;
      for (i = 0; i < n; i++) {
        cx = p[0] + (i - (n - 1) / 2) * (r * 2.02);
        cy = baseY - row * (r * 1.72);
        shotAt(cx, cy, r);
      }
    }
  }

  // Field cannon on a wooden carriage, pointing right (dir -1 flips it).
  function cannonAt(lx, ly, z0, s, dir, body, hi, ring) {
    var p = T.P(lx, ly, z0);
    groundShadow(p, 23 * s, 6.4 * s);
    ctx.save();
    ctx.translate(p[0], p[1]);
    ctx.scale(dir < 0 ? -s : s, s);
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    // trail beam on the ground
    ctx.fillStyle = '#7a5229'; ctx.strokeStyle = '#3c2713'; ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.moveTo(-25, -1.5); ctx.lineTo(-28, -5); ctx.lineTo(-6, -13); ctx.lineTo(-3, -8); ctx.closePath(); ctx.fill(); ctx.stroke();
    // carriage cheek
    ctx.fillStyle = '#a3763f';
    ctx.beginPath(); ctx.moveTo(-10, -9); ctx.lineTo(12, -9); ctx.lineTo(11, -15); ctx.lineTo(-6, -15); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(60,38,16,.35)'; ctx.fillRect(-9, -9.7, 21, 1.2);
    // wheels
    function wheel(wx, wy, r) {
      ctx.fillStyle = '#6b4a28'; ctx.beginPath(); ctx.arc(wx, wy, r, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#2e1c0c'; ctx.lineWidth = 1.6; ctx.stroke();
      ctx.fillStyle = '#a3763f'; ctx.beginPath(); ctx.arc(wx, wy, r - 2.2, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#4b2f1c'; ctx.lineWidth = 1.2;
      for (var k = 0; k < 3; k++) {
        var a = k * Math.PI / 3 + 0.3;
        ctx.beginPath();
        ctx.moveTo(wx - Math.cos(a) * (r - 1.4), wy - Math.sin(a) * (r - 1.4));
        ctx.lineTo(wx + Math.cos(a) * (r - 1.4), wy + Math.sin(a) * (r - 1.4));
        ctx.stroke();
      }
      ctx.fillStyle = '#d9b47a'; ctx.beginPath(); ctx.arc(wx, wy, 1.7, 0, TAU); ctx.fill();
    }
    wheel(-13, -7, 7.4); wheel(8, -6.4, 6.4);
    // barrel, tipped up a little toward the muzzle
    ctx.save();
    ctx.translate(0, -19.5); ctx.rotate(-0.09);
    ctx.fillStyle = body;
    ctx.beginPath(); ctx.moveTo(-13, -4.6); ctx.lineTo(27, -3.8); ctx.lineTo(27, 3.8); ctx.lineTo(-13, 5.4); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#1e1712'; ctx.lineWidth = 1.1; ctx.stroke();
    ctx.fillStyle = hi;
    ctx.beginPath(); ctx.moveTo(-11, -4); ctx.lineTo(26, -3.2); ctx.lineTo(26, -1.4); ctx.lineTo(-11, -2.2); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,.28)';
    ctx.beginPath(); ctx.moveTo(-12, 2); ctx.lineTo(27, 1.6); ctx.lineTo(27, 3.6); ctx.lineTo(-12, 5.2); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = ring; ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-9, -5.4); ctx.lineTo(-9, 5.8); ctx.moveTo(3, -4.6); ctx.lineTo(3, 5.2);
    ctx.moveTo(18, -4.2); ctx.lineTo(18, 4.4); ctx.moveTo(25, -4.2); ctx.lineTo(25, 4.4); ctx.stroke();
    ctx.fillStyle = '#15181b'; ctx.beginPath(); ctx.ellipse(27.4, -0.2, 1.9, 4.1, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = ring; ctx.lineWidth = 1; ctx.stroke();
    ctx.fillStyle = body; ctx.beginPath(); ctx.arc(-14.6, 0.4, 3.4, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#1e1712'; ctx.lineWidth = 1; ctx.stroke();
    ctx.restore();
    // trunnion cap
    ctx.fillStyle = ring; ctx.beginPath(); ctx.arc(1, -14.4, 2.2, 0, TAU); ctx.fill();
    ctx.lineCap = 'butt'; ctx.lineJoin = 'miter';
    ctx.restore();
  }

  // Squat iron mortar bedded in a timber sleigh, aimed up and to the right.
  function mortarAt(lx, ly, z0, s, dir) {
    var p = T.P(lx, ly, z0);
    groundShadow(p, 17 * s, 6 * s);
    ctx.save();
    ctx.translate(p[0], p[1]);
    ctx.scale(dir < 0 ? -s : s, s);
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    // timber bed and end blocks
    ctx.fillStyle = '#7a5229'; ctx.strokeStyle = '#3c2713'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(-17, -2); ctx.lineTo(17, -2); ctx.lineTo(15, -8); ctx.lineTo(-15, -8); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#a3763f';
    ctx.beginPath(); ctx.moveTo(-19, -1); ctx.lineTo(-11, -1); ctx.lineTo(-11, -9.5); ctx.lineTo(-17, -9.5); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(19, -1); ctx.lineTo(11, -1); ctx.lineTo(11, -9.5); ctx.lineTo(17, -9.5); ctx.closePath(); ctx.fill(); ctx.stroke();
    // short fat barrel angled up ~53 degrees
    ctx.save();
    ctx.translate(0, -13); ctx.rotate(-0.92);
    ctx.fillStyle = '#4f565d';
    ctx.beginPath(); ctx.moveTo(-9, -7); ctx.lineTo(10, -6); ctx.lineTo(10, 6); ctx.lineTo(-9, 7); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#1e1712'; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.fillStyle = '#8f979d';
    ctx.beginPath(); ctx.moveTo(-8, -6.4); ctx.lineTo(9, -5.4); ctx.lineTo(9, -3.6); ctx.lineTo(-8, -4.4); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,.26)';
    ctx.beginPath(); ctx.moveTo(-8, 2.4); ctx.lineTo(10, 2); ctx.lineTo(10, 5.8); ctx.lineTo(-8, 6.8); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#2c3238'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(-5, -6.8); ctx.lineTo(-5, 7); ctx.moveTo(8, -6.2); ctx.lineTo(8, 6.2); ctx.stroke();
    ctx.fillStyle = '#15181b'; ctx.beginPath(); ctx.ellipse(10.4, 0, 2.4, 6, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#2c3238'; ctx.lineWidth = 1; ctx.stroke();
    ctx.fillStyle = '#4f565d'; ctx.beginPath(); ctx.arc(-10.6, 0.4, 3, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.restore();
    ctx.lineCap = 'butt'; ctx.lineJoin = 'miter';
    ctx.restore();
  }
  // ---------- Artillery Foundry: brick workshop, forge glow, casting pit, guns ----------
  PAINT.foundry = function (b, col) {
    var i, p, x, y, u;
    // soot-stained yard
    T.poly([[0.05, 0.06, 0], [1.95, 0.06, 0], [1.95, 1.94, 0], [0.05, 1.94, 0]], '#968872', 'rgba(58,46,30,.45)', 0.9);
    for (i = 0; i < 12; i++) {
      p = T.P(0.14 + iso.hash(i, 4) * 1.72, 0.14 + iso.hash(i, 11) * 1.7, 0.4);
      ctx.fillStyle = i % 3 === 0 ? 'rgba(52,48,44,.3)' : 'rgba(196,182,156,.32)';
      ctx.beginPath(); ctx.ellipse(p[0], p[1], 7 + iso.hash(i, 6) * 8, 3 + iso.hash(i, 2) * 2.4, 0, 0, TAU); ctx.fill();
    }
    // faint cobble rows
    for (i = 1; i < 5; i++) {
      x = 0.05 + i * 0.38;
      var ca = T.P(x, 0.1, 0.3), cb = T.P(x, 1.9, 0.3);
      ctx.strokeStyle = 'rgba(70,60,46,.22)'; ctx.lineWidth = 0.8;
      ctx.beginPath(); ctx.moveTo(ca[0], ca[1]); ctx.lineTo(cb[0], cb[1]); ctx.stroke();
    }
    // warm glow on the ground by the forge and the doors
    p = T.P(0.70, 0.98, 0.5);
    glowAt(p, 16, '255,140,50', 0.15); glowAt(p, 9, '255,170,70', 0.17);
    p = T.P(1.28, 0.56, 0.5);
    glowAt(p, 13, '255,150,60', 0.12);

    // workshop: stone footing, brick walls
    T.box(0.08, 0.08, 1.20, 0.82, -3, 4, C.stoneT, C.stoneL, C.stoneR, 'rgba(46,42,32,.55)');
    T.box(0.12, 0.12, 1.12, 0.74, 4, 27, C.brickLt, C.brickDk, C.brick, 'rgba(46,30,20,.55)');
    courses('R', 0.12, 0.12, 1.12, 0.74, 4, 27, 7, 'rgba(60,28,16,.35)');
    courses('L', 0.12, 0.12, 1.12, 0.74, 4, 27, 7, 'rgba(48,22,12,.42)');
    quoins('R', 0.12, 0.12, 1.12, 0.74, 4, 27, 0, 0.07, C.stoneT);
    quoins('R', 0.12, 0.12, 1.12, 0.74, 4, 27, 0.93, 1, C.stoneT);
    quoins('L', 0.12, 0.12, 1.12, 0.74, 4, 27, 0, 0.12, C.stoneT);
    quoins('L', 0.12, 0.12, 1.12, 0.74, 4, 27, 0.88, 1, C.stoneT);

    // big double doors on the right face with firelight inside
    var u0 = 0.24, u1 = 0.62, um = (u0 + u1) / 2, zD = 18;
    T.face('R', 0.12, 0.12, 1.12, 0.74, u0 - 0.06, u0, 0, 21.5, C.stone2T, 'rgba(40,28,16,.6)', 0.8);
    T.face('R', 0.12, 0.12, 1.12, 0.74, u1, u1 + 0.06, 0, 21.5, C.stone2T, 'rgba(40,28,16,.6)', 0.8);
    T.face('R', 0.12, 0.12, 1.12, 0.74, u0 - 0.085, u1 + 0.085, 18.4, 21.9, C.stoneT, 'rgba(40,28,16,.6)', 0.8);
    T.face('R', 0.12, 0.12, 1.12, 0.74, u0, u1, 0, zD, '#1c120b', '#2a1a0c', 1);
    p = T.fpt('R', 0.12, 0.12, 1.12, 0.74, um, 6.4);
    glowAt(p, 8.4, '255,150,60', 0.28);
    glowAt(p, 4.8, '255,196,96', 0.42);
    glowAt(p, 2.2, '255,236,170', 0.55);
    // open door leaves swung outward
    var yA = 0.12 + u0 * 0.74, yB = 0.12 + u1 * 0.74, xt = 1.45;
    T.poly([[1.24, yA, 0], [xt, yA + 0.03, 0], [xt, yA + 0.03, zD - 0.5], [1.24, yA, zD - 0.5]], '#7a5229', '#2c1a0b', 0.9);
    T.poly([[1.24, yB, 0], [xt, yB + 0.03, 0], [xt, yB + 0.03, zD - 0.5], [1.24, yB, zD - 0.5]], '#674425', '#2c1a0b', 0.9);
    for (i = 1; i < 3; i++) {
      u = i / 3; x = 1.24 + (xt - 1.24) * u;
      ctx.strokeStyle = 'rgba(40,24,10,.5)'; ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(T.P(x, yA + 0.03 * u, 1)[0], T.P(x, yA + 0.03 * u, 1)[1]);
      ctx.lineTo(T.P(x, yA + 0.03 * u, zD - 1)[0], T.P(x, yA + 0.03 * u, zD - 1)[1]);
      ctx.moveTo(T.P(x, yB + 0.03 * u, 1)[0], T.P(x, yB + 0.03 * u, 1)[1]);
      ctx.lineTo(T.P(x, yB + 0.03 * u, zD - 1)[0], T.P(x, yB + 0.03 * u, zD - 1)[1]);
      ctx.stroke();
    }
    T.poly([[1.25, yA, 4], [1.43, yA + 0.028, 4], [1.43, yA + 0.028, 5.4], [1.25, yA, 5.4]], C.iron);
    T.poly([[1.25, yA, 13], [1.43, yA + 0.028, 13], [1.43, yA + 0.028, 14.4], [1.25, yA, 14.4]], C.iron);
    T.poly([[1.25, yB, 4], [1.43, yB + 0.028, 4], [1.43, yB + 0.028, 5.4], [1.25, yB, 5.4]], C.iron);
    T.poly([[1.25, yB, 13], [1.43, yB + 0.028, 13], [1.43, yB + 0.028, 14.4], [1.25, yB, 14.4]], C.iron);

    // forge mouth on the left face: stone arch, glowing coals and a warm halo
    var f0 = 0.34, f1 = 0.60, fm = (f0 + f1) / 2;
    p = T.fpt('L', 0.12, 0.12, 1.12, 0.74, fm, 8);
    glowAt(p, 14, '255,150,50', 0.17);
    glowAt(p, 7.5, '255,190,90', 0.22);
    T.poly(archPts('L', 0.12, 0.12, 1.12, 0.74, f0 - 0.05, f1 + 0.05, 1, 5.5, 16.2), C.stone2L, 'rgba(40,28,16,.65)', 0.9);
    T.face('L', 0.12, 0.12, 1.12, 0.74, f0 - 0.09, f1 + 0.09, 15.4, 17.4, C.stoneT, 'rgba(40,28,16,.6)', 0.8);
    T.poly(archPts('L', 0.12, 0.12, 1.12, 0.74, f0, f1, 2, 8.8, 14.2), '#2a1208', '#1c0d06', 1.1);
    T.poly(archPts('L', 0.12, 0.12, 1.12, 0.74, f0 + 0.015, f1 - 0.015, 2.3, 9.0, 13.6), '#f09030');
    T.poly(archPts('L', 0.12, 0.12, 1.12, 0.74, f0 + 0.05, f1 - 0.05, 2.7, 8.8, 12.1), '#ffd070');
    T.poly(archPts('L', 0.12, 0.12, 1.12, 0.74, f0 + 0.08, f1 - 0.08, 3.0, 8.6, 10.8), '#fff0b0');
    // log at the hearth mouth and a small pile of coals
    T.box(f0 + 0.06, 0.855, 0.13, 0.08, 2.6, 4.2, '#4a2c14', '#2c180a', '#3a2210', 'rgba(20,10,6,.8)');

    // fire-lit window and dark vent on the right face; upper window and banner on the left
    win('R', 0.12, 0.12, 1.12, 0.74, 0.70, 0.86, 10, 16, { frame: '#d8c9a6', glass: '#ffd27a' });
    T.face('R', 0.12, 0.12, 1.12, 0.74, 0.70, 0.86, 19, 25, '#2a1c14', 'rgba(40,26,14,.75)', 0.8);
    for (i = 1; i < 4; i++) T.face('R', 0.12, 0.12, 1.12, 0.74, 0.70, 0.86, 19 + i * 1.5 - 0.4, 19 + i * 1.5 + 0.4, '#5a4632');
    win('L', 0.12, 0.12, 1.12, 0.74, 0.10, 0.24, 17, 23, { frame: '#d8c9a6', dark: true });
    wallBanner('L', 0.12, 0.12, 1.12, 0.74, 0.78, 0.92, 25, 10, col);

    // steep slate roof with a civ-coloured ridge, and the squat brick chimney
    T.roofX(0.06, 0.06, 1.24, 0.86, 27, 16, '#5f6b7c', '#343c4a', C.brickDk);
    tilesX(0.06, 0.06, 1.24, 0.86, 27, 16, 6, 'rgba(16,18,26,.42)');
    ridgeX(0.06, 0.06, 1.24, 0.86, 27, 16, col.main);
    chimney(0.44, 0.40, 34, 52, 0.36, 'brick');

    // timber hoist jib over the doors with a pulley, rope and a slung cannon barrel
    var h0 = T.P(1.26, 0.38, 34), h1 = T.P(1.34, 0.50, 34), h2 = T.P(1.26, 0.40, 21), h3 = T.P(1.31, 0.46, 34);
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#3c2713'; ctx.lineWidth = 4.2;
    ctx.beginPath(); ctx.moveTo(h2[0], h2[1]); ctx.lineTo(h3[0], h3[1]); ctx.stroke();
    ctx.strokeStyle = '#7a5229'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(h2[0], h2[1]); ctx.lineTo(h3[0], h3[1]); ctx.stroke();
    ctx.strokeStyle = '#2e1c0c'; ctx.lineWidth = 5.6;
    ctx.beginPath(); ctx.moveTo(h0[0], h0[1]); ctx.lineTo(h1[0], h1[1]); ctx.stroke();
    ctx.strokeStyle = '#8a6238'; ctx.lineWidth = 3.6;
    ctx.beginPath(); ctx.moveTo(h0[0], h0[1]); ctx.lineTo(h1[0], h1[1]); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,226,170,.5)'; ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.moveTo(h0[0], h0[1] - 1.1); ctx.lineTo(h1[0], h1[1] - 1.1); ctx.stroke();
    // iron bracket at the wall
    ctx.fillStyle = C.iron; ctx.fillRect(h0[0] - 3.4, h0[1] - 3, 4.4, 6);
    // pulley wheel
    ctx.fillStyle = '#4f565d'; ctx.beginPath(); ctx.arc(h1[0], h1[1], 3.4, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#1e1712'; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.fillStyle = '#8f979d'; ctx.beginPath(); ctx.arc(h1[0], h1[1], 1.2, 0, TAU); ctx.fill();
    // rope and sling
    var bx1 = h1[0], by1 = h1[1] + 17;
    ctx.strokeStyle = '#d9c08c'; ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.moveTo(h1[0], h1[1] + 3); ctx.lineTo(bx1, by1); ctx.stroke();
    ctx.strokeStyle = '#b79c6c'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(bx1, by1); ctx.lineTo(bx1 - 9, by1 + 4.4); ctx.moveTo(bx1, by1); ctx.lineTo(bx1 + 9, by1 + 4.4); ctx.stroke();
    // slung small cannon barrel
    ctx.fillStyle = '#4f565d'; ctx.strokeStyle = '#1e1712'; ctx.lineWidth = 1;
    ctx.save(); ctx.translate(bx1, by1 + 7); ctx.rotate(-0.06);
    ctx.beginPath(); ctx.moveTo(-10, -3.4); ctx.lineTo(10, -2.8); ctx.lineTo(10, 2.8); ctx.lineTo(-10, 3.6); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#97a0a7'; ctx.fillRect(-9, -2.8, 18, 1.3);
    ctx.strokeStyle = '#262b30'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(-4, -3.4); ctx.lineTo(-4, 3.8); ctx.moveTo(5, -3); ctx.lineTo(5, 3.2); ctx.stroke();
    ctx.fillStyle = '#15181b'; ctx.beginPath(); ctx.ellipse(10.2, 0, 1.4, 3, 0, 0, TAU); ctx.fill();
    ctx.restore();
    ctx.lineCap = 'butt';

    // coal heap at the foot of the forge
    p = T.P(1.00, 1.18, 0);
    groundShadow(p, 14, 5.6);
    for (i = 0; i < 7; i++) {
      x = p[0] - 10 + i * 3.2 + (iso.hash(i, 2) - 0.5) * 2;
      y = p[1] - 1.4 - (i % 3) * 2.2 - iso.hash(i, 5) * 2;
      ctx.fillStyle = i % 2 ? '#25272a' : '#33373b';
      ctx.beginPath(); ctx.arc(x, y, 2.6 + iso.hash(i, 7) * 1.4, 0, TAU); ctx.fill();
      ctx.fillStyle = 'rgba(140,150,158,.45)';
      ctx.beginPath(); ctx.arc(x - 1, y - 1, 0.9, 0, TAU); ctx.fill();
    }
    // ember glow on the coal
    ctx.fillStyle = 'rgba(255,130,50,.5)'; ctx.beginPath(); ctx.arc(p[0] + 2, p[1] - 3, 2, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,220,140,.8)'; ctx.beginPath(); ctx.arc(p[0] + 2, p[1] - 3, 0.9, 0, TAU); ctx.fill();

    // anvil on a stump at the front-left corner
    p = T.P(0.18, 1.86, 0);
    groundShadow(p, 7, 3);
    ctx.fillStyle = '#6b4a28'; ctx.strokeStyle = '#3c2713'; ctx.lineWidth = 0.9;
    ctx.fillRect(p[0] - 4.6, p[1] - 7, 9.2, 7); ctx.strokeRect(p[0] - 4.6, p[1] - 7, 9.2, 7);
    ctx.fillStyle = '#3f454b';
    ctx.beginPath(); ctx.moveTo(p[0] - 7, p[1] - 13); ctx.lineTo(p[0] + 7, p[1] - 13); ctx.lineTo(p[0] + 4.4, p[1] - 10.4); ctx.lineTo(p[0] + 3, p[1] - 7); ctx.lineTo(p[0] - 3, p[1] - 7); ctx.lineTo(p[0] - 4.4, p[1] - 10.4); ctx.lineTo(p[0] - 9.4, p[1] - 11); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#16191c'; ctx.lineWidth = 0.9; ctx.stroke();
    ctx.fillStyle = 'rgba(180,192,200,.55)'; ctx.fillRect(p[0] - 5, p[1] - 12.8, 10, 1.1);

    // casting shed on the right: posts, plank roof, pit of molten metal and moulds
    var s0 = 1.62, s1 = 0.06, sw = 0.34, sd = 0.38;
    T.poly([[s0 - 0.02, s1 - 0.02, 0.3], [s0 + sw + 0.02, s1 - 0.02, 0.3], [s0 + sw + 0.02, s1 + sd + 0.04, 0.3], [s0 - 0.02, s1 + sd + 0.04, 0.3]], '#85745e');
    T.box(s0 + 0.02, s1 + 0.02, 0.07, 0.07, 0, 27, C.woodT, C.woodL, C.woodR, 'rgba(40,26,10,.75)');
    T.box(s0 + sw - 0.09, s1 + 0.02, 0.07, 0.07, 0, 27, C.woodT, C.woodL, C.woodR, 'rgba(40,26,10,.75)');
    // casting pit with molten metal
    p = T.P(1.79, 0.25, 0);
    groundShadow(p, 16, 6.6);
    glowAt(p, 15, '255,140,50', 0.18);
    ctx.fillStyle = '#b3a58c'; ctx.beginPath(); ctx.ellipse(p[0], p[1] - 1.6, 14.4, 6.4, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#5a5040'; ctx.lineWidth = 1; ctx.stroke();
    ctx.fillStyle = '#241810'; ctx.beginPath(); ctx.ellipse(p[0], p[1] - 1.9, 11.6, 4.9, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#e8862e'; ctx.beginPath(); ctx.ellipse(p[0], p[1] - 2.1, 7.4, 3, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#ffcf6a'; ctx.beginPath(); ctx.ellipse(p[0] - 0.4, p[1] - 2.3, 4.4, 1.7, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#fff0b0'; ctx.beginPath(); ctx.ellipse(p[0] - 0.8, p[1] - 2.5, 1.9, 0.8, 0, 0, TAU); ctx.fill();
    // glowing ingot moulds beside the pit
    T.box(1.66, 0.36, 0.14, 0.12, 0, 3.2, '#ffb24a', '#4a4e54', '#5d6268', 'rgba(24,20,16,.75)');
    T.box(1.84, 0.38, 0.14, 0.12, 0, 3.2, '#ffc25c', '#4a4e54', '#5d6268', 'rgba(24,20,16,.75)');
    // front posts and the sloped plank roof with a civ valance
    T.box(s0 + 0.02, s1 + sd - 0.03, 0.07, 0.07, 0, 21, C.woodT, C.woodL, C.woodR, 'rgba(40,26,10,.75)');
    T.box(s0 + sw - 0.09, s1 + sd - 0.03, 0.07, 0.07, 0, 21, C.woodT, C.woodL, C.woodR, 'rgba(40,26,10,.75)');
    T.poly([[s0 - 0.06, s1 - 0.02, 30], [s0 + sw + 0.08, s1 - 0.02, 30], [s0 + sw + 0.08, s1 + sd + 0.06, 22], [s0 - 0.06, s1 + sd + 0.06, 22]], C.woodT, '#5c3d1e', 1.1);
    ctx.strokeStyle = 'rgba(60,38,16,.42)'; ctx.lineWidth = 0.9; ctx.beginPath();
    for (i = 1; i < 5; i++) {
      u = i / 5; x = s0 - 0.06 + (sw + 0.14) * u;
      ctx.moveTo(T.P(x, s1 - 0.02, 30)[0], T.P(x, s1 - 0.02, 30)[1]);
      ctx.lineTo(T.P(x, s1 + sd + 0.06, 22)[0], T.P(x, s1 + sd + 0.06, 22)[1]);
    }
    ctx.stroke();
    T.poly([[s0 - 0.06, s1 + sd + 0.06, 22], [s0 + sw + 0.08, s1 + sd + 0.06, 22], [s0 + sw + 0.08, s1 + sd + 0.06, 19.4], [s0 - 0.06, s1 + sd + 0.06, 19.4]], col.main, 'rgba(30,18,8,.65)', 0.8);
    T.poly([[s0 - 0.06, s1 + sd + 0.07, 22.5], [s0 + sw + 0.08, s1 + sd + 0.07, 22.5], [s0 + sw + 0.08, s1 + sd + 0.07, 21.3], [s0 - 0.06, s1 + sd + 0.07, 21.3]], col.trim);

    // loose shot beside the pyramid
    p = T.P(0.60, 1.92, 0);
    groundShadow(p, 11, 4);
    shotAt(p[0] - 5.6, p[1] - 3.4, 3.7); shotAt(p[0] + 2.2, p[1] - 3, 3.7); shotAt(p[0] - 1.8, p[1] - 8.6, 3.7);

    // guns in the yard: iron cannon (left wing), pyramid of shot, bronze cannon (front), mortar (right)
    cannonAt(0.25, 1.45, 0, 0.84, 1, '#4f565d', '#97a0a7', '#262b30');
    shotPyramidAt(0.906, 1.969, 0, 0.92);
    cannonAt(1.70, 1.90, 0, 0.84, 1, '#a86a2c', '#ecb65e', '#5a3512');
    mortarAt(1.906, 0.969, 0, 0.86, 1);
  };
  // ---------- damage marks (cached into the sprite per tier) ----------
  BAn.DMG.foundry = { wall: [0.12, 0.12, 1.12, 0.74, 4, 26], roof: [0.68, 0.49, 42] };

  // ---------- live parts (drawn every frame on top of the cached sprite) ----------
  // Shared fixed objects: no new allocation in the draw loop.
  var FX_FOUNDRY = {
    smoke: [
      { x: 0.44, y: 0.40, z: 57, s: 1.15 },
      { x: 0.65, y: 0.88, z: 16, s: 0.42, rgb: '240,168,92', slow: 0.75 }
    ],
    flags: [{ x: 0.30, y: 0.49, z: 43, pole: 20, kind: 'pennant' }]
  };
  BAn.FX.foundry = function () { return FX_FOUNDRY; };
})(window.CC = window.CC || {});
