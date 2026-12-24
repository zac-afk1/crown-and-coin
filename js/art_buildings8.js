/* Crown & Coin - art_buildings8.js
 * New building art: Stables (stables) and Artillery Foundry (foundry).
 * Same conventions as art_buildings2..7: painters live in CC.BA.PAINT keyed by
 * building type, live parts in CC.BA.FX, damage marks in CC.BA.DMG and
 * silhouette heights in CC.BA.TOP. All art is drawn in code, no image files.
 * Every prop is painted once into the cached sprite (render_buildings.js keeps
 * one sprite per type / level / civ / damage tier), and the FX below return
 * shared objects, so the per-frame draw path allocates nothing new.
 */
(function (CC) {
  'use strict';
  var BAn = CC.BA, iso = CC.iso, TAU = Math.PI * 2, sh = iso.shade;
  var ctx = null;
  BAn.setters.push(function (c) { ctx = c; });
  var T = BAn.T, C = BAn.C, PAINT = BAn.PAINT;
  var courses = BAn.courses, quoins = BAn.quoins, timberWall = BAn.timberWall, win = BAn.win,
    tilesX = BAn.tilesX, ridgeX = BAn.ridgeX, thatchX = BAn.thatchX, chimney = BAn.chimney,
    groundShadow = BAn.groundShadow, barrelAt = BAn.barrelAt, crateAt = BAn.crateAt,
    bushAt = BAn.bushAt, fenceRun = BAn.fenceRun, wallBanner = BAn.wallBanner;
  var FX = BAn.FX, DMG = BAn.DMG;

  // Silhouette heights (base pixels) for the sprite bounds, tap picking and markers.
  BAn.TOP.stables = 58;
  BAn.TOP.foundry = 64;

  // ---------- shared small helpers (all static: painted once into the sprite) ----------
  // Warm translucent glow discs at a screen point.
  function glowAt(p, r, rgb, a) {
    ctx.fillStyle = 'rgba(' + rgb + ',' + a + ')';
    ctx.beginPath(); ctx.arc(p[0], p[1], r, 0, TAU); ctx.fill();
  }

  // Side-on horse standing on the ground at (lx, ly). Canvas units: about 60 wide, 57 tall.
  function horseAt(lx, ly, z0, s, coat, mane, dir) {
    var p = T.P(lx, ly, z0), dk = sh(coat, 0.6), lt = sh(coat, 1.3), md = mane || '#2c1d12';
    groundShadow(p, 17 * s, 5.5 * s);
    ctx.save();
    ctx.translate(p[0], p[1]);
    ctx.scale(dir < 0 ? -s : s, s);
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    // far legs
    ctx.strokeStyle = dk; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.moveTo(-13, -18); ctx.lineTo(-16, -2); ctx.moveTo(10, -18); ctx.lineTo(14, -2); ctx.stroke();
    // tail
    ctx.strokeStyle = md; ctx.lineWidth = 4.6;
    ctx.beginPath(); ctx.moveTo(-21, -29); ctx.quadraticCurveTo(-32, -23, -30, -4); ctx.stroke();
    ctx.strokeStyle = sh(coat, 0.82); ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(-23, -28); ctx.quadraticCurveTo(-30, -21, -28.6, -6); ctx.stroke();
    // barrel of the body
    ctx.fillStyle = coat;
    ctx.beginPath();
    ctx.moveTo(-22, -26);
    ctx.quadraticCurveTo(-23, -36, -12, -36);
    ctx.lineTo(9, -36);
    ctx.quadraticCurveTo(19, -35, 20, -27);
    ctx.quadraticCurveTo(21, -18, 11, -17);
    ctx.lineTo(-10, -17);
    ctx.quadraticCurveTo(-20, -17, -22, -26);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#3a2814'; ctx.lineWidth = 1.1; ctx.stroke();
    // neck, head and throat
    ctx.fillStyle = coat;
    ctx.beginPath();
    ctx.moveTo(6, -34); ctx.lineTo(18, -51); ctx.lineTo(27, -48); ctx.lineTo(38, -41);
    ctx.lineTo(38, -36); ctx.lineTo(31, -33); ctx.lineTo(24, -38); ctx.lineTo(19, -26);
    ctx.lineTo(10, -17); ctx.lineTo(6, -24);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // ears
    ctx.beginPath(); ctx.moveTo(18, -50); ctx.lineTo(18, -57); ctx.lineTo(23, -51); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(23, -50); ctx.lineTo(25, -56); ctx.lineTo(28, -49); ctx.closePath(); ctx.fill(); ctx.stroke();
    // muzzle, eye, nostril
    ctx.fillStyle = sh(coat, 0.72);
    ctx.beginPath(); ctx.ellipse(35, -38.4, 3.6, 2.6, -0.25, 0, TAU); ctx.fill();
    ctx.fillStyle = '#1c120a';
    ctx.beginPath(); ctx.arc(27.6, -44.4, 1.3, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(36.4, -38.6, 0.8, 0, TAU); ctx.fill();
    // mane and forelock
    ctx.strokeStyle = md; ctx.lineWidth = 4.2;
    ctx.beginPath(); ctx.moveTo(12, -37); ctx.quadraticCurveTo(19, -44, 21, -52); ctx.stroke();
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(20, -52); ctx.lineTo(26, -50); ctx.stroke();
    // near legs and hooves
    ctx.strokeStyle = dk; ctx.lineWidth = 3.8;
    ctx.beginPath(); ctx.moveTo(-16, -19); ctx.lineTo(-18, -2); ctx.moveTo(7, -19); ctx.lineTo(5, -2); ctx.stroke();
    ctx.strokeStyle = '#24170c'; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.moveTo(-18.4, -2); ctx.lineTo(-17.4, -1); ctx.moveTo(5.4, -2); ctx.lineTo(6.4, -1);
    ctx.moveTo(-16.4, -2); ctx.lineTo(-15.4, -1); ctx.moveTo(14.4, -2); ctx.lineTo(15.4, -1); ctx.stroke();
    // sheen along the back
    ctx.strokeStyle = lt; ctx.lineWidth = 2; ctx.globalAlpha = 0.55;
    ctx.beginPath(); ctx.moveTo(-14, -34); ctx.quadraticCurveTo(-2, -36.6, 9, -35); ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.lineCap = 'butt'; ctx.lineJoin = 'miter';
    ctx.restore();
  }

  // Head and neck of a horse peeking out of a doorway. Base of the neck at screen point p.
  function horseHeadAt(p, s, coat, mane, flip) {
    var dk = sh(coat, 0.6), md = mane || '#2c1d12';
    ctx.save();
    ctx.translate(p[0], p[1]);
    ctx.scale(flip ? -s : s, s);
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    // neck and head
    ctx.fillStyle = coat; ctx.strokeStyle = '#2e1e10'; ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-8, 2); ctx.lineTo(-5, -15); ctx.lineTo(1, -22); ctx.lineTo(14, -17);
    ctx.lineTo(17.6, -11.6); ctx.lineTo(12, -7.6); ctx.lineTo(5, -11); ctx.lineTo(4, -4);
    ctx.lineTo(7, 2); ctx.closePath(); ctx.fill(); ctx.stroke();
    // ears
    ctx.fillStyle = coat;
    ctx.beginPath(); ctx.moveTo(-1, -21); ctx.lineTo(-2, -28); ctx.lineTo(4, -22); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(5, -22); ctx.lineTo(8, -27.6); ctx.lineTo(10, -20); ctx.closePath(); ctx.fill(); ctx.stroke();
    // muzzle, eye, nostril
    ctx.fillStyle = sh(coat, 0.7);
    ctx.beginPath(); ctx.ellipse(14.6, -11, 3, 2.2, -0.3, 0, TAU); ctx.fill();
    ctx.fillStyle = '#1c120a';
    ctx.beginPath(); ctx.arc(8, -15.4, 1.3, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(15.6, -10.4, 0.8, 0, TAU); ctx.fill();
    // mane and blaze
    ctx.strokeStyle = md; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-4, -3); ctx.quadraticCurveTo(0, -14, 4, -21); ctx.stroke();
    ctx.strokeStyle = sh(coat, 1.35); ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(7.4, -19); ctx.lineTo(13.4, -13); ctx.stroke();
    ctx.lineCap = 'butt'; ctx.lineJoin = 'miter';
    ctx.restore();
  }

  // Straw hay bale drawn as a small iso block with twine bands.
  function hayBaleAt(lx, ly, z0, s) {
    s = s || 1;
    var w = 0.46 * s, d = 0.26 * s, hh = 9 * s;
    groundShadow(T.P(lx + w * 0.5, ly + d * 0.5, z0), 13 * s, 4.6 * s);
    T.box(lx, ly, w, d, z0, z0 + hh, '#f2d074', '#b08a36', '#d4ac4c', 'rgba(70,46,14,.7)');
    for (var i = 1; i < 3; i++) {
      var u = i / 3;
      T.face('R', lx, ly, w, d, u - 0.045, u + 0.045, z0, z0 + hh, 'rgba(112,78,26,.6)');
      T.face('L', lx, ly, w, d, u - 0.045, u + 0.045, z0, z0 + hh, 'rgba(96,66,20,.66)');
    }
    T.face('R', lx, ly, w, d, 0.05, 0.95, z0 + hh - 1, z0 + hh, 'rgba(255,240,180,.45)');
    // loose straw sticking out of the ends
    var e = T.P(lx + w, ly + d * 0.5, z0 + hh * 0.5);
    ctx.strokeStyle = '#e8c25c'; ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(e[0], e[1] - 2); ctx.lineTo(e[0] + 3.4, e[1] - 4);
    ctx.moveTo(e[0], e[1] + 1); ctx.lineTo(e[0] + 3, e[1] + 2.4);
    ctx.stroke();
  }

  // Wooden water trough with a strip of water.
  function troughAt(lx, ly, z0, s) {
    s = s || 1;
    var w = 0.62 * s, d = 0.24 * s, hh = 6.4 * s;
    groundShadow(T.P(lx, ly + d * 0.5, z0), 15 * s, 5 * s);
    T.box(lx - w / 2, ly - d / 2, w, d, z0, z0 + hh, '#8a6534', '#5b3f22', '#74512a', 'rgba(40,24,10,.75)');
    T.face('R', lx - w / 2, ly - d / 2, w, d, 0.14, 0.22, z0, z0 + hh, C.iron);
    T.face('R', lx - w / 2, ly - d / 2, w, d, 0.78, 0.86, z0, z0 + hh, C.iron);
    T.face('L', lx - w / 2, ly - d / 2, w, d, 0.3, 0.38, z0, z0 + hh, C.iron);
    T.poly([[lx - w * 0.42, ly - d * 0.3, z0 + hh + 0.15], [lx + w * 0.42, ly - d * 0.3, z0 + hh + 0.15],
      [lx + w * 0.42, ly + d * 0.3, z0 + hh + 0.15], [lx - w * 0.42, ly + d * 0.3, z0 + hh + 0.15]], '#3d7186', 'rgba(22,42,50,.75)', 0.7);
    T.poly([[lx - w * 0.32, ly - d * 0.12, z0 + hh + 0.2], [lx + w * 0.04, ly - d * 0.12, z0 + hh + 0.2],
      [lx + w * 0.02, ly + d * 0.02, z0 + hh + 0.2], [lx - w * 0.34, ly + d * 0.02, z0 + hh + 0.2]], 'rgba(186,228,238,.55)');
  }
  // ---------- Stables: timber and daub barn with a thatched roof, horses and yard ----------
  PAINT.stables = function (b, col) {
    var i, p, x, y, u;
    // packed earth and straw yard
    T.poly([[0.05, 0.06, 0], [1.95, 0.06, 0], [1.95, 1.94, 0], [0.05, 1.94, 0]], '#a58a5c', 'rgba(66,48,26,.45)', 0.9);
    // lighter trodden patches and scattered straw
    for (i = 0; i < 10; i++) {
      p = T.P(0.2 + iso.hash(i, 3) * 1.6, 0.95 + iso.hash(i, 9) * 0.9, 0.4);
      ctx.fillStyle = 'rgba(196,170,118,.35)';
      ctx.beginPath(); ctx.ellipse(p[0], p[1], 9 + iso.hash(i, 5) * 7, 3.6 + iso.hash(i, 2) * 2, 0, 0, TAU); ctx.fill();
    }
    for (i = 0; i < 34; i++) {
      p = T.P(0.1 + iso.hash(i, 7) * 1.8, 0.9 + iso.hash(i, 13) * 0.98, 0.7);
      x = p[0]; y = p[1];
      var a = iso.hash(i, 5) * 1.6 - 0.8;
      ctx.strokeStyle = i % 3 ? 'rgba(236,206,116,.75)' : 'rgba(184,150,74,.7)';
      ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * 4.4, y + Math.sin(a) * 1.8); ctx.stroke();
    }
    // side fences
    fenceRun([[1.95, 0.12], [1.95, 0.64]], 10);
    fenceRun([[0.06, 0.98], [0.06, 1.84], [0.22, 1.90]], 10);
    bushAt(0.07, 0.10, 0, 0.8, false);

    // barn: stone footing, plaster panels with timber framing
    T.box(0.11, 0.07, 1.20, 0.84, -3, 3, C.stone2T, C.stone2L, C.stone2R, 'rgba(50,40,24,.5)');
    T.box(0.16, 0.12, 1.10, 0.72, 3, 27, C.plasT, C.plasL, C.plasR, 'rgba(50,40,24,.45)');
    courses('R', 0.16, 0.12, 1.10, 0.72, 3, 10, 2, 'rgba(70,56,34,.28)');
    courses('L', 0.16, 0.12, 1.10, 0.72, 3, 10, 2, 'rgba(70,56,34,.3)');
    timberWall('R', 0.16, 0.12, 1.10, 0.72, 3, 27, C.timber);
    timberWall('L', 0.16, 0.12, 1.10, 0.72, 3, 27, C.timber);

    // big open double doors on the right face (facing the yard)
    var u0 = 0.16, u1 = 0.84, um = (u0 + u1) / 2, zD = 20;
    T.face('R', 0.16, 0.12, 1.10, 0.72, u0 - 0.055, u0, 0, 22.2, C.timber, 'rgba(28,18,8,.6)', 0.8);
    T.face('R', 0.16, 0.12, 1.10, 0.72, u1, u1 + 0.055, 0, 22.2, C.timber, 'rgba(28,18,8,.6)', 0.8);
    T.face('R', 0.16, 0.12, 1.10, 0.72, u0 - 0.06, u1 + 0.06, zD + 0.4, 22.8, C.timberHi, 'rgba(28,18,8,.65)', 0.8);
    T.face('R', 0.16, 0.12, 1.10, 0.72, u0, u1, 0, zD, '#1f140b', '#2a1a0c', 1);
    // dark stall interior: straw on the floor and a soft lantern glow
    T.face('R', 0.16, 0.12, 1.10, 0.72, u0, u1, 0, 3.2, '#b08c46');
    p = T.fpt('R', 0.16, 0.12, 1.10, 0.72, um, 13.5);
    glowAt(p, 5.4, '255,196,110', 0.3);
    glowAt(p, 2.4, '255,228,160', 0.5);
    // two door leaves swung open outward
    var yA = 0.12 + u0 * 0.72, yB = 0.12 + u1 * 0.72, xt = 1.42;
    T.poly([[1.26, yA, 0], [xt, yA + 0.03, 0], [xt, yA + 0.03, zD - 0.4], [1.26, yA, zD - 0.4]], '#8a5f30', '#2c1a0b', 0.9);
    T.poly([[1.26, yB, 0], [xt, yB + 0.03, 0], [xt, yB + 0.03, zD - 0.4], [1.26, yB, zD - 0.4]], '#744e28', '#2c1a0b', 0.9);
    for (i = 1; i < 3; i++) {
      var f = i / 3, lx = 1.26 + (xt - 1.26) * f;
      ctx.strokeStyle = 'rgba(40,24,10,.5)'; ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(T.P(lx, yA + 0.03 * f, 1)[0], T.P(lx, yA + 0.03 * f, 1)[1]);
      ctx.lineTo(T.P(lx, yA + 0.03 * f, zD - 1)[0], T.P(lx, yA + 0.03 * f, zD - 1)[1]);
      ctx.moveTo(T.P(lx, yB + 0.03 * f, 1)[0], T.P(lx, yB + 0.03 * f, 1)[1]);
      ctx.lineTo(T.P(lx, yB + 0.03 * f, zD - 1)[0], T.P(lx, yB + 0.03 * f, zD - 1)[1]);
      ctx.stroke();
    }
    // iron strap hinges on the leaves
    T.poly([[1.27, yA, 4], [1.45, yA + 0.025, 4], [1.45, yA + 0.025, 5.4], [1.27, yA, 5.4]], C.iron);
    T.poly([[1.27, yA, 14], [1.45, yA + 0.025, 14], [1.45, yA + 0.025, 15.4], [1.27, yA, 15.4]], C.iron);
    // horse peeking out of the dark doorway
    p = T.fpt('R', 0.16, 0.12, 1.10, 0.72, um - 0.05, 2.2);
    horseHeadAt(p, 0.6, '#b07a46', '#3a2414', false);

    // shuttered window and a hanging banner on the left face
    win('L', 0.16, 0.12, 1.10, 0.72, 0.56, 0.76, 12, 19, { shutter: col.main, frame: '#d8c9a6' });
    wallBanner('L', 0.16, 0.12, 1.10, 0.72, 0.16, 0.30, 23, 11, col);

    // steep thatched roof with a civ-coloured ridge
    thatchX(0.10, 0.06, 1.22, 0.84, 27, 19, col);
    // hayloft hatch in the gable with straw spilling out
    T.face('R', 0.10, 0.06, 1.22, 0.84, 0.42, 0.58, 29, 36.5, '#24170c', '#4b2f1c', 0.9);
    p = T.fpt('R', 0.10, 0.06, 1.22, 0.84, 0.5, 29.4);
    ctx.strokeStyle = '#e8c25c'; ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(p[0] - 3.4, p[1]); ctx.lineTo(p[0] - 4.6, p[1] + 3.4);
    ctx.moveTo(p[0] - 0.6, p[1]); ctx.lineTo(p[0] - 0.6, p[1] + 4);
    ctx.moveTo(p[0] + 2.4, p[1]); ctx.lineTo(p[0] + 3.8, p[1] + 3.2);
    ctx.stroke();

    // horseshoe sign board above the doors
    T.face('R', 0.16, 0.12, 1.10, 0.72, 0.30, 0.70, 23.1, 27.3, col.main, '#2e1c0c', 1.1);
    T.face('R', 0.16, 0.12, 1.10, 0.72, 0.30, 0.70, 23.1, 23.7, col.trim);
    T.face('R', 0.16, 0.12, 1.10, 0.72, 0.30, 0.70, 26.7, 27.3, col.trim);
    p = T.fpt('R', 0.16, 0.12, 1.10, 0.72, 0.50, 25.0);
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#3a2514'; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.arc(p[0], p[1] - 0.6, 3.8, 0.12 * Math.PI, 0.88 * Math.PI); ctx.stroke();
    ctx.strokeStyle = col.trim; ctx.lineWidth = 1.7;
    ctx.beginPath(); ctx.arc(p[0], p[1] - 0.6, 3.8, 0.12 * Math.PI, 0.88 * Math.PI); ctx.stroke();
    ctx.fillStyle = '#3a2514';
    ctx.beginPath(); ctx.arc(p[0] - 3.5, p[1] - 1.9, 1.1, 0, TAU); ctx.arc(p[0] + 3.5, p[1] - 1.9, 1.1, 0, TAU); ctx.fill();
    ctx.lineCap = 'butt';

    // tack lean-to on the right: posts, plank back wall, sloped roof, civ valance
    T.box(1.63, 0.11, 0.32, 0.07, 0, 23, C.woodT, C.woodL, C.woodR, 'rgba(40,26,10,.7)');
    hayBaleAt(1.64, 0.25, 0, 0.7);
    T.box(1.60, 0.08, 0.07, 0.07, 0, 25, C.woodT, C.woodL, C.woodR, 'rgba(40,26,10,.75)');
    T.box(1.91, 0.08, 0.07, 0.07, 0, 25, C.woodT, C.woodL, C.woodR, 'rgba(40,26,10,.75)');
    T.box(1.60, 0.42, 0.07, 0.07, 0, 19, C.woodT, C.woodL, C.woodR, 'rgba(40,26,10,.75)');
    T.box(1.91, 0.42, 0.07, 0.07, 0, 19, C.woodT, C.woodL, C.woodR, 'rgba(40,26,10,.75)');
    T.poly([[1.54, 0.02, 28], [1.98, 0.02, 28], [1.98, 0.52, 20], [1.54, 0.52, 20]], C.woodT, '#5c3d1e', 1.1);
    ctx.strokeStyle = 'rgba(60,38,16,.42)'; ctx.lineWidth = 0.9; ctx.beginPath();
    for (i = 1; i < 6; i++) {
      u = i / 6;
      x = 1.54 + 0.44 * u; y = 0.02;
      ctx.moveTo(T.P(x, y, 28)[0], T.P(x, y, 28)[1]); ctx.lineTo(T.P(x, 0.52, 20)[0], T.P(x, 0.52, 20)[1]);
    }
    ctx.stroke();
    T.poly([[1.54, 0.52, 20], [1.98, 0.52, 20], [1.98, 0.52, 17.4], [1.54, 0.52, 17.4]], col.main, 'rgba(30,18,8,.65)', 0.8);
    T.poly([[1.54, 0.53, 20.5], [1.98, 0.53, 20.5], [1.98, 0.53, 19.3], [1.54, 0.53, 19.3]], col.trim);
    // leather saddle hung on the front beam
    p = T.P(1.76, 0.53, 18.6);
    ctx.fillStyle = '#5a3c22'; ctx.beginPath(); ctx.ellipse(p[0], p[1], 7.4, 4.2, -0.1, 0, TAU); ctx.fill();
    ctx.fillStyle = '#96683a'; ctx.beginPath(); ctx.ellipse(p[0] - 0.4, p[1] - 0.6, 5.2, 2.3, -0.1, 0, TAU); ctx.fill();
    ctx.strokeStyle = col.trim; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.ellipse(p[0], p[1], 7.4, 4.2, -0.1, 0, TAU); ctx.stroke();
    ctx.strokeStyle = '#3a2514'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(p[0] - 4, p[1] + 3); ctx.lineTo(p[0] - 5, p[1] + 9); ctx.moveTo(p[0] + 4, p[1] + 3); ctx.lineTo(p[0] + 5, p[1] + 9); ctx.stroke();

    // hay bales stacked by the shed and in the yard
    hayBaleAt(1.76, 0.60, 0, 0.86); hayBaleAt(1.76, 0.60, 8, 0.78);
    hayBaleAt(1.91, 0.62, 0, 0.76);
    hayBaleAt(0.42, 1.86, 0, 0.85);

    // horse at the hitching rail (left of the yard)
    horseAt(0.24, 1.50, 0, 0.62, '#5a3a24', '#1c130c', 1);
    // hitching rail: two posts, rail bar and a lead rope
    T.box(0.07, 1.31, 0.07, 0.07, 0, 13.5, C.woodT, C.woodL, C.woodR, 'rgba(40,26,10,.75)');
    T.box(0.49, 1.55, 0.07, 0.07, 0, 13.5, C.woodT, C.woodL, C.woodR, 'rgba(40,26,10,.75)');
    var ra = T.P(0.10, 1.34, 11.5), rb = T.P(0.52, 1.58, 11.5);
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#4b2f1c'; ctx.lineWidth = 2.8;
    ctx.beginPath(); ctx.moveTo(ra[0], ra[1]); ctx.lineTo(rb[0], rb[1]); ctx.stroke();
    ctx.strokeStyle = '#b98a4e'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(ra[0], ra[1] - 0.8); ctx.lineTo(rb[0], rb[1] - 0.8); ctx.stroke();
    ctx.strokeStyle = '#d9c08c'; ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.moveTo(T.P(0.44, 1.53, 11)[0], T.P(0.44, 1.53, 11)[1]);
    ctx.quadraticCurveTo(T.P(0.52, 1.52, 17)[0], T.P(0.52, 1.52, 17)[1], T.P(0.36, 1.50, 21)[0], T.P(0.36, 1.50, 21)[1]); ctx.stroke();
    ctx.lineCap = 'butt';

    // water trough and grey horse drinking (front right)
    troughAt(0.74, 1.76, 0, 0.9);
    horseAt(1.16, 1.50, 0, 0.60, '#8e959b', '#3e4348', -1);

    // corner bushes
    bushAt(1.88, 1.86, 0, 0.8, false);
  };
  var FX = BAn.FX, DMG = BAn.DMG;

  // ---------- damage marks (cached into the sprite per tier) ----------
  BAn.DMG.stables = { wall: [0.16, 0.12, 1.10, 0.72, 4, 26], roof: [0.71, 0.48, 46] };

  // ---------- live parts (drawn every frame on top of the cached sprite) ----------
  // Shared fixed objects: no new allocation in the draw loop.
  var FX_STABLES = {
    smoke: [],
    flags: [{ x: 0.22, y: 0.48, z: 46, pole: 20, kind: 'pennant' }]
  };
  BAn.FX.stables = function () { return FX_STABLES; };

})(window.CC = window.CC || {});
