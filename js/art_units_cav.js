/* Crown & Coin - art_units_cav.js
 * Owner: the heavy knight on a barded warhorse, the light horseman with a lance
 * and the small crew figure used on the siege engines.
 * Companion to js/art_units.js (CC.unitArtKit); no image files.
 */
(function (CC) {
  'use strict';
  var K = CC.unitArtKit, sh = K.sh, circ = K.circ, ell = K.ell, line = K.line, poly = K.poly, rect = K.rect, INK = K.INK;
  var shield = K.shield, emblem = K.emblem, helm = K.helm, hat = K.hat, plume = K.plume, pattern = K.pattern;
  var hand = K.hand, drawLeg = K.drawLeg, drawArm = K.drawArm, drawTool = K.drawTool;
  // ---------- cavalry: heavy knight on a barded warhorse, light horseman ----------
  var GAL = {
    bob: [-1.0, -1.8, 0.0, 1.4, 0.6, -0.4], pitch: [-0.05, -0.07, 0.0, 0.06, 0.03, -0.02],
    hindA: [-0.70, -0.42, 0.02, 0.46, 0.62, -0.18], hindK: [0.38, 0.62, 0.86, 0.60, 0.36, 0.30],
    foreA: [0.46, 0.06, -0.44, -0.78, -0.58, 0.22], foreK: [0.26, 0.56, 0.94, 1.22, 0.88, 0.34],
    tail: [0.05, 0.32, 0.0, -0.28, 0.18, -0.12]
  };
  var HIDLE = {
    bob: [0, 0.5, 0.2, -0.2], hindA: [-0.10, -0.08, -0.12, -0.08], hindK: [0.16, 0.14, 0.18, 0.14],
    foreA: [0.08, 0.08, 0.12, 0.06], foreK: [0.08, 0.08, 0.12, 0.06], nod: [0.0, 0.07, 0.02, -0.05], tail: [0.05, 0.34, 0.0, -0.28]
  };

  function horseLeg(c, x, y, a1, bend, dir, col, hoof) {
    // dir = +1 hind leg (hock bends shin back), -1 fore leg (knee folds shin back too)
    var a2 = a1 + bend * dir;
    var kx = x + Math.sin(a1) * 8.8, ky = y + Math.cos(a1) * 8.8;
    var fx = kx + Math.sin(a2) * 8.8, fy = ky + Math.cos(a2) * 8.8;
    c.strokeStyle = col; c.lineWidth = 4.2; c.lineCap = 'round'; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(x, y); c.lineTo(kx, ky); c.lineTo(fx, fy); c.stroke();
    ell(c, fx + 0.6, fy + 0.4, 2.3, 1.7, 0, hoof, 'rgba(0,0,0,.5)', 0.6);
  }

  function drawCav(c, role, C, act, f) {
    var S = C.S, M = C.main, D = C.dark, L = C.light, T = C.trim, i;
    var isKnight = role === 'knight';
    var hc = isKnight ? S.horseB : S.horseA;
    var hd = sh(hc, 0.62), hl = sh(hc, 1.28), hoof = '#2a1c12';
    var mane = isKnight ? '#2c1d12' : sh(hc, 0.5);
    var gallop = (act === 'walk' || act === 'carry' || act === 'attack');
    var g = gallop ? GAL : HIDLE;
    var gi = gallop ? (f < 6 ? f : f - 4) : (act === 'hurt' ? f : (act === 'die' ? 0 : f % 4));
    if (gi >= g.bob.length) gi = g.bob.length - 1;
    var bob = g.bob[gi], pitch = g.pitch ? g.pitch[gi] : 0;
    var tailA = g.tail[gallop ? (f % 6) : (act === 'hurt' || act === 'die' ? 0 : f % 4)];
    var nod = g.nod ? g.nod[act === 'hurt' || act === 'die' ? 0 : f % 4] : 0;
    var sinkA = [0, 0.6, 2.2, 4.6, 6.4, 7.0], rotA = [0.0, 0.08, 0.24, 0.42, 0.52, 0.54];
    if (act === 'hurt') { pitch += [-0.22, -0.06][f]; bob += [-2.4, -0.6][f]; nod -= [0.3, 0.1][f]; }
    if (act === 'attack') { pitch += [-0.04, -0.06, -0.03, 0.02, 0.10, 0.07, 0.03, 0.0][f]; bob += [0, -0.3, -0.5, 0.0, 0.9, 0.6, 0.3, 0.1][f]; }
    if (act === 'die') { c.save(); c.translate(0, -sinkA[f]); c.rotate(rotA[f]); }

    c.save();
    c.translate(0, bob);
    c.translate(0, -20); c.rotate(pitch); c.translate(0, 20);

    // far legs
    horseLeg(c, -9.4, -17.5, g.hindA[gi] + 0.16, g.hindK[gi], 1, hd, sh(hoof, 0.8));
    horseLeg(c, 9.0, -17.5, g.foreA[gi] + 0.18, g.foreK[gi], 1, hd, sh(hoof, 0.8));

    // tail
    var tx0 = -15.2, ty0 = -24.5;
    c.strokeStyle = mane; c.lineWidth = 3.6; c.lineCap = 'round';
    c.beginPath(); c.moveTo(tx0, ty0); c.quadraticCurveTo(tx0 - 6.4, ty0 + 1.5 + tailA * 3.5, tx0 - 7.4 - tailA * 2.5, ty0 + 11.5 + tailA * 3.0); c.stroke();
    c.strokeStyle = hl; c.lineWidth = 2.0;
    c.beginPath(); c.moveTo(tx0 - 0.6, ty0 + 0.4); c.quadraticCurveTo(tx0 - 6.0, ty0 + 2.0 + tailA * 3.5, tx0 - 8.2 - tailA * 2.5, ty0 + 10.6 + tailA * 3.0); c.stroke();

    // body
    ell(c, -1.2, -21.8, 15.6, 8.2, 0, hc, sh(hc, 0.5), 1.2);
    ell(c, -1.6, -19.0, 12.5, 4.2, 0, 'rgba(0,0,0,.16)');
    ell(c, 3.0, -25.8, 9.0, 3.0, -0.08, 'rgba(255,255,255,.16)');

    // near legs
    horseLeg(c, -10.4, -17.5, g.hindA[gi], g.hindK[gi], 1, hc, hoof);
    horseLeg(c, 8.2, -17.5, g.foreA[gi], g.foreK[gi], 1, hc, hoof);
    if (isKnight) {
      // steel chanfron-shoulder plate flash at the front
      ell(c, 4.0, -22.8, 4.4, 5.2, 0.2, 'rgba(150,160,170,.35)');
    }

    // caparison (knight) or saddle cloth (light horse)
    if (isKnight) {
      c.beginPath();
      c.moveTo(-13.8, -25.4); c.quadraticCurveTo(-16.6, -18.0, -13.6, -12.0);
      c.quadraticCurveTo(-9.0, -10.4, -5.0, -12.2); c.quadraticCurveTo(-1.0, -10.4, 3.0, -12.2);
      c.quadraticCurveTo(7.0, -10.4, 11.0, -12.4); c.quadraticCurveTo(15.4, -15.0, 14.6, -22.0);
      c.quadraticCurveTo(13.0, -27.0, 8.0, -29.4); c.quadraticCurveTo(-2.0, -31.2, -13.8, -25.4);
      c.closePath(); c.fillStyle = M; c.fill(); c.strokeStyle = D; c.lineWidth = 1.4; c.lineJoin = 'round'; c.stroke();
      c.strokeStyle = T; c.lineWidth = 1.8; c.beginPath();
      c.moveTo(-13.4, -13.2); c.quadraticCurveTo(-9.0, -11.8, -5.0, -13.4); c.quadraticCurveTo(-1.0, -11.8, 3.0, -13.4); c.quadraticCurveTo(7.0, -11.8, 10.8, -13.6); c.stroke();
      c.strokeStyle = 'rgba(0,0,0,.20)'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(-12.6, -24.0); c.quadraticCurveTo(-14.8, -18.0, -12.6, -14.0); c.stroke();
      emblem(c, S.emblem, -3.0, -20.6, 8.0, T, M);
      // neck cloth
      poly(c, [[7.6, -27.6], [12.0, -32.6], [18.2, -31.8], [16.2, -22.0], [10.6, -19.0]], M, D, 1.2);
      line(c, 9.0, -25.6, 11.6, -21.6, T, 1.4); line(c, 12.0, -29.6, 14.4, -23.6, T, 1.4);
    } else {
      poly(c, [[-7.0, -28.6], [4.4, -29.6], [5.2, -23.2], [-6.2, -22.4]], M, D, 1.0);
      line(c, -6.4, -24.4, 4.8, -25.2, T, 1.4);
    }

    // neck + head (nods)
    c.save(); c.translate(10.0, -23.0); c.rotate(nod); c.translate(-10.0, 23.0);
    poly(c, [[8.0, -25.0], [12.6, -33.4], [19.2, -33.0], [18.4, -22.4], [10.0, -17.4]], hc, sh(hc, 0.5), 1.2);
    poly(c, [[17.0, -33.4], [24.4, -31.0], [26.4, -27.6], [23.6, -25.4], [18.4, -26.2], [16.2, -29.4]], hc, sh(hc, 0.5), 1.1);
    poly(c, [[17.2, -33.4], [16.2, -36.8], [19.2, -33.8]], hc, sh(hc, 0.5), 0.9);
    circ(c, 22.4, -30.0, 1.1, '#20140c');
    ell(c, 25.6, -27.8, 1.5, 1.1, 0.3, '#2a1a12');
    // mane
    c.strokeStyle = mane; c.lineWidth = 2.2; c.lineCap = 'round';
    var mf = gallop ? ((f % 2) ? 1 : -0.4) : 0;
    for (i = 0; i < 5; i++) {
      var mx = 10.6 + i * 1.8, my = -32.4 - i * 0.05;
      c.beginPath(); c.moveTo(mx, my + 1.0); c.quadraticCurveTo(mx - 2.8, my - 2.2 - mf, mx - 4.6 - mf * 1.5, my - 1.0 - mf * 1.6); c.stroke();
    }
    if (isKnight) {
      // steel chanfron with spike and plume
      poly(c, [[17.0, -34.0], [25.0, -31.2], [27.2, -27.2], [23.4, -25.0], [18.4, -26.4], [16.4, -30.0]], C.steel, C.steelD, 1.0);
      line(c, 18.6, -32.8, 23.8, -30.8, C.steelL, 1.2);
      poly(c, [[26.6, -27.6], [30.0, -29.2], [27.2, -26.2]], C.trim, C.goldD, 0.7);
      ell(c, 19.4, -35.6, 3.6, 2.2, -0.7, M, D, 0.8);
      ell(c, 17.4, -37.0, 2.4, 1.6, -0.9, T);
    }
    c.restore();

    // saddle
    ell(c, -1.6, -29.2, 6.6, 2.8, 0, C.leatherD, '#241408', 0.9);

    // ----- rider -----
    var lean, armF, elbF, armB, elbB, lAng, ph = 0;
    if (act === 'attack') {
      // couch the lance, charge, pass the tip through the target, then ride on
      lean = [0.0, 0.04, 0.10, 0.18, 0.26, 0.22, 0.14, 0.06][f];
      armF = [0.6, 0.85, 1.1, 1.25, 1.32, 1.25, 1.05, 0.85][f]; elbF = [1.3, 1.05, 0.75, 0.4, 0.16, 0.3, 0.65, 1.05][f];
      armB = [0.5, 0.7, 0.9, 1.05, 1.12, 1.02, 0.86, 0.68][f]; elbB = [1.35, 1.25, 1.05, 0.78, 0.55, 0.7, 0.95, 1.2][f];
      lAng = isKnight ? [0.2, 0.5, 0.82, 1.0, 1.06, 1.0, 0.86, 0.65][f] : [0.1, 0.45, 0.82, 1.1, 1.22, 1.14, 0.95, 0.7][f];
    } else if (act === 'hurt') {
      lean = [-0.24, -0.06][f]; armF = [0.5, 0.8][f]; elbF = [1.5, 1.1][f]; armB = [1.1, 0.8][f]; elbB = [1.0, 1.0][f]; lAng = [0.5, 0.2][f];
    } else if (act === 'die') {
      lean = [0.1, 0.3, 0.5, 0.7, 0.85, 0.9][f]; armF = [0.8, 1.0, 1.2, 1.4, 1.5, 1.5][f]; elbF = [1.1, 0.9, 0.7, 0.5, 0.4, 0.4][f];
      armB = [0.5, 0.6, 0.8, 1.0, 1.1, 1.1][f]; elbB = [1.2, 1.1, 0.9, 0.7, 0.6, 0.6][f]; lAng = 1.1 + f * 0.06;
    } else if (act === 'work') {
      lean = [0.35, 0.3, 0.26, 0.46, 0.52, 0.4][f]; armF = [1.7, 2.5, 2.9, 1.1, 0.85, 1.3][f]; elbF = [1.2, 0.9, 0.5, 0.2, 0.3, 0.8][f]; armB = 0.8; elbB = 1.1; lAng = 0.35;
    } else if (act === 'harvest') {
      lean = [0.3, 0.55, 0.8, 0.86, 0.76, 0.45, 0.15, 0.16][f]; armF = [0.6, 0.75, 0.9, 0.95, 0.8, 0.55, 0.85, 1.05][f]; elbF = [0.5, 0.4, 0.3, 0.3, 0.5, 0.9, 1.2, 1.3][f]; armB = 0.7; elbB = 1.2; lAng = 0.3;
    } else {
      lean = (act === 'walk' || act === 'carry') ? 0.16 : 0.06;
      armF = (act === 'walk' || act === 'carry') ? 0.85 : 0.8; elbF = 1.2; armB = (act === 'walk' || act === 'carry') ? 0.55 : 0.65; elbB = 1.3; lAng = 0.12 + (gallop ? [0, 0.03, 0, -0.02, 0.01, 0][f] : 0);
    }
    var rHipX = -1.4, rHipY = -29.6;
    var ralx = Math.sin(lean), raly = -Math.cos(lean), rprx = Math.cos(lean), rpry = Math.sin(lean);
    var rshx = rHipX + ralx * 11.0, rshy = rHipY + raly * 11.0;
    var rsF = [rshx + rprx * 1.2 + 0.3, rshy + rpry * 1.2 + 0.8], rsB = [rshx - rprx * 0.8 - 0.3, rshy - rpry * 0.8 + 0.8];
    var rhF = hand(rsF, armF, elbF), rhB = hand(rsB, armB, elbB);
    var rhcx = rshx + ralx * 5.0 + 0.8, rhcy = rshy + raly * 5.0;
    var riderCol = isKnight ? C.steel : M, riderDark = isKnight ? C.steelD : D;

    // rider leg in the stirrup
    drawLeg(c, rHipX, rHipY, 0.95, 0.92, 5.6, 5.6, 3.8, isKnight ? '#9aa4ab' : sh(S.trousers, 0.8), isKnight ? C.steelD : C.leatherD);
    // shield on the far side
    if (isKnight) shield(c, C, rshx - 4.6, rshy + 3.4, 0.9, -0.1);

    // torso
    poly(c, [[rHipX - rprx * 5.0, rHipY - rpry * 5.0], [rshx - rprx * 5.6, rshy - rpry * 5.6], [rshx + rprx * 5.6, rshy + rpry * 5.6], [rHipX + rprx * 5.0, rHipY + rpry * 5.0]], riderCol, 'rgba(30,20,10,.7)', 1.1);
    poly(c, [[rHipX - rprx * 5.0, rHipY - rpry * 5.0], [rshx - rprx * 5.6, rshy - rpry * 5.6], [rshx, rshy], [rHipX, rHipY]], 'rgba(20,10,0,.16)');
    if (isKnight) {
      // surcoat over the plate
      poly(c, [[rshx + rprx * 0.6, rshy + rpry * 0.6], [rshx + rprx * 5.8, rshy + rpry * 5.8], [rHipX + rprx * 5.6, rHipY + rpry * 5.6], [rHipX + rprx * 0.6, rHipY + rpry * 0.6]], M, D, 0.9);
      line(c, rshx + rprx * 3.4, rshy + rpry * 3.4 + 1.4, rHipX + rprx * 3.6 + 1.0, rHipY + rpry * 3.6 - 0.6, T, 1.6);
      pattern(c, C, [rshx + rprx * 2.2 + 0.4, rshy + rpry * 2.2 + 2.0], [rHipX + rprx * 2.4 + 0.4, rHipY + rpry * 2.4 - 1.0], 4.0);
      // pauldron
      ell(c, rsF[0] - 0.8, rsF[1] - 0.6, 3.6, 3.0, 0.2, C.steelL, C.steelD, 0.9);
    } else {
      line(c, rshx + rprx * 2.6, rshy + rpry * 2.6 + 1.2, rHipX + rprx * 2.8, rHipY + rpry * 2.8 - 0.8, T, 1.7);
      pattern(c, C, [rshx + rprx * 2.0 + 0.4, rshy + rpry * 2.0 + 1.6], [rHipX + rprx * 2.2 + 0.4, rHipY + rpry * 2.2 - 0.6], 4.2);
      line(c, rHipX - rprx * 5.0, rHipY - rpry * 5.0 - 0.2, rHipX + rprx * 5.2 + 0.3, rHipY + rpry * 5.2 - 0.2, '#3a2413', 2.0);
    }
    // civ cloak trailing behind the rider (Byzantium)
    if (S.cloak) {
      var csw = (gallop ? ((f % 2) ? 2.6 : 0.8) : 0.6);
      poly(c, [[rshx - rprx * 4.2 - 0.6, rshy + 1.4], [rshx - 11.5 - csw, rshy + 12.0], [rshx - 6.4 - csw * 0.6, rshy + 16.5], [rHipX - 2.2, rHipY + 3.0], [rshx - 1.0, rshy + 2.4]], D, T, 0.9);
    }

    // rider head
    c.save(); c.translate(rhcx, rhcy); c.rotate(act === 'die' ? 0.3 : 0); c.translate(-rhcx, -rhcy);
    circ(c, rhcx, rhcy, 4.4, C.skin, 'rgba(70,40,15,.7)', 0.9);
    circ(c, rhcx + 3.5, rhcy + 0.3, 1.05, C.skin); circ(c, rhcx + 2.0, rhcy - 0.5, 0.75, '#2a1a0c');
    if (isKnight) {
      // great helm
      c.fillStyle = C.steel; c.beginPath(); c.moveTo(rhcx - 5.0, rhcy + 2.6); c.lineTo(rhcx - 5.2, rhcy - 2.6); c.quadraticCurveTo(rhcx - 0.4, rhcy - 6.6, rhcx + 4.8, rhcy - 2.6); c.lineTo(rhcx + 5.2, rhcy + 2.6); c.closePath(); c.fill();
      c.strokeStyle = C.steelD; c.lineWidth = 1; c.stroke();
      line(c, rhcx + 0.8, rhcy - 1.6, rhcx + 5.2, rhcy - 1.6, '#262c30', 1.5);
      line(c, rhcx + 2.4, rhcy - 1.6, rhcx + 2.4, rhcy + 1.8, '#262c30', 2.0);
      line(c, rhcx - 3.6, rhcy - 3.6, rhcx + 1.6, rhcy - 4.6, C.steelL, 1.1);
      line(c, rhcx - 2.6, rhcy - 1.0, rhcx - 0.6, rhcy + 1.8, T, 1.2);
      // plume streaming back
      plume(c, C, rhcx - 2.6, rhcy - 6.6, 11, gallop ? ((f % 2) ? 1.4 : -0.6) : 0.4);
      ell(c, rhcx - 8.4, rhcy - 6.4, 3.6, 1.8, -0.2, M, D, 0.7);
    } else {
      helm(c, C, S.helm, rhcx, rhcy);
      if (C.id !== 'castile' && C.id !== 'ottoman') plume(c, C, rhcx - 2.4, rhcy - 5.4, 8, gallop ? ((f % 2) ? 1.2 : -0.5) : 0.3);
    }
    c.restore();

    // arms + lance
    drawArm(c, rsB, rhB, isKnight ? sh(C.steelD, 1.05) : sh(M, 0.8), 4.0);
    drawArm(c, rsF, rhF, riderCol, 4.2);
    var ldx = Math.sin(lAng), ldy = -Math.cos(lAng), lpx = Math.cos(lAng), lpy = Math.sin(lAng);
    var lLen = isKnight ? 38 : 36;
    var lgx = rhF[0], lgy = rhF[1];
    if (act === 'idle' || act === 'walk' || act === 'carry') { lgx = (rhF[0] + rhB[0]) / 2 + 1.0; lgy = (rhF[1] + rhB[1]) / 2; }
    var lbx = lgx - ldx * 17, lby = lgy - ldy * 17, ltx = lgx + ldx * lLen, lty = lgy + ldy * lLen;
    line(c, lbx, lby, ltx, lty, C.woodD, isKnight ? 2.8 : 2.3);
    line(c, lbx + lpx * 0.6, lby + lpy * 0.6 - 0.3, ltx, lty - 0.4, C.woodL, 1.1);
    // leaf blade
    var sx0 = ltx - ldx * 1.2, sy0 = lty - ldy * 1.2;
    poly(c, [[sx0 + lpx * 2.6, sy0 + lpy * 2.6], [sx0 + ldx * 2, sy0 + ldy * 2], [ltx + ldx * 8.5, lty + ldy * 8.5], [sx0 - lpx * 2.6, sy0 - lpy * 2.6], [sx0 - ldx * 2, sy0 - ldy * 2]], C.steelL, C.steelD, 0.8);
    // pennon
    var pqx = ltx - ldx * 8, pqy = lty - ldy * 8, fl = (gallop ? ((f % 2) ? 1 : -1) : 0);
    poly(c, [[pqx, pqy], [pqx - lpx * 9 - ldx * 1.5, pqy - lpy * 9 - ldy * 1.5 + fl], [pqx - lpx * 9 - ldx * 5.5, pqy - lpy * 9 - ldy * 5.5 - fl], [pqx - ldx * 5.5, pqy - ldy * 5.5]], M, D, 0.8);
    line(c, pqx - lpx * 4.6 - ldx * 2.6, pqy - lpy * 4.6 - ldy * 2.6, pqx - lpx * 4.8 - ldx * 4.6, pqy - lpy * 4.8 - ldy * 4.6, T, 1.2);
    circ(c, lbx, lby, 1.6, C.steelD);
    c.restore();
    if (act === 'die') c.restore();
  }

  // ---------- small crew figure used on the ram and trebuchet ----------
  function crew(c, x, y, sc, C, o) {
    c.save(); c.translate(x, y); c.scale(sc, sc);
    var M = C.main, D = C.dark, L = C.light, T = C.trim;
    var bob = o.bob || 0, lean = o.lean === undefined ? 0.12 : o.lean;
    var hx = 0, hy = -20 + bob;
    var alx = Math.sin(lean), aly = -Math.cos(lean), prx = Math.cos(lean), pry = Math.sin(lean);
    var shx = hx + alx * 13, shy = hy + aly * 13;
    var sF = [shx + prx * 1.4 + 0.4, shy + pry * 1.4 + 1.0], sB = [shx - prx * 0.6 - 0.4, shy - pry * 0.6 + 1.0];
    var hF = hand(sF, o.armF === undefined ? 0.8 : o.armF, o.elbF === undefined ? 0.6 : o.elbF);
    var hB = hand(sB, o.armB === undefined ? 0.3 : o.armB, o.elbB === undefined ? 0.5 : o.elbB);
    drawLeg(c, hx - 1.1, hy, o.legB === undefined ? -0.12 : o.legB, o.kneeB === undefined ? 0.16 : o.kneeB, 10, 10, 4.0, sh(L, 0.62), '#3d2a18');
    drawLeg(c, hx + 1.1, hy, o.legF === undefined ? 0.1 : o.legF, o.kneeF === undefined ? 0.12 : o.kneeF, 10, 10, 4.2, sh(L, 0.8), '#3d2a18');
    var hL = [hx - prx * 5.3, hy - pry * 5.3], hR = [hx + prx * 5.3, hy + pry * 5.3], sL = [shx - prx * 6, shy - pry * 6], sR = [shx + prx * 6, shy + pry * 6];
    poly(c, [hL, sL, sR, hR], M, INK, 1.0);
    line(c, shx + prx * 2.8, shy + pry * 2.8 + 1.5, hx + prx * 3.0, hy + pry * 3.0 - 0.8, T, 1.8);
    var skL = [hx - prx * 5.8, hy - pry * 5.8], skR = [hx + prx * 5.8, hy + pry * 5.8];
    poly(c, [skL, skR, [skR[0] + 2, skR[1] + 5.6], [skL[0] + 2.4, skL[1] + 6]], sh(M, 0.8), INK, 0.8);
    line(c, hx - prx * 5.5, hy - pry * 5.5 - 0.2, hx + prx * 5.5 + 0.3, hy + pry * 5.5 - 0.2, '#3a2413', 2.2);
    var hcx = shx + alx * 5.6 + 0.9, hcy = shy + aly * 5.6;
    circ(c, hcx, hcy, 4.6, C.skin, 'rgba(70,40,15,.7)', 0.9);
    circ(c, hcx + 3.7, hcy + 0.3, 1.1, C.skin); circ(c, hcx + 2.1, hcy - 0.6, 0.75, '#2a1a0c');
    if (o.hat === 'helm') helm(c, C, C.S.helm, hcx, hcy); else if (o.hat === 'straw') hat(c, C, 'straw', hcx, hcy); else hat(c, C, C.S.hat, hcx, hcy);
    drawArm(c, sB, hB, sh(L, 0.64), 4.0);
    drawArm(c, sF, hF, sh(L, 0.86), 4.2);
    if (o.tool) drawTool(c, hF, o.toolAng === undefined ? 0.2 : o.toolAng, C, 'hammer');
    c.restore();
  }

  K.horseLeg = horseLeg; K.drawCav = drawCav; K.crew = crew;
})(window.CC = window.CC || {});
