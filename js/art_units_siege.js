/* Crown & Coin - art_units_siege.js
 * Owner: the battering ram (log under a pitched roof on wheels) and the
 * trebuchet (throwing arm, counterweight, sling and winch crew).
 * Companion to js/art_units.js (CC.unitArtKit); no image files.
 */
(function (CC) {
  'use strict';
  var K = CC.unitArtKit, sh = K.sh, circ = K.circ, ell = K.ell, line = K.line, poly = K.poly, rect = K.rect;
  var emblem = K.emblem, crew = K.crew;
  // ---------- battering ram: log under a pitched roof on wheels ----------
  function wheel(c, x, y, r, ang, col, colD, colL) {
    circ(c, x, y, r, colD, '#1e1712', 1.2);
    circ(c, x, y, r * 0.78, col, colD, 0.9);
    for (var i = 0; i < 4; i++) {
      var a = ang + i * Math.PI / 4;
      line(c, x - Math.cos(a) * r * 0.72, y - Math.sin(a) * r * 0.72, x + Math.cos(a) * r * 0.72, y + Math.sin(a) * r * 0.72, colL, 1.2);
    }
    circ(c, x, y, r * 0.24, colL, colD, 0.8);
  }

  function drawRam(c, C, act, f) {
    var S = C.S, M = C.main, D = C.dark, L = C.light, T = C.trim, i;
    var walk = (act === 'walk' || act === 'carry');
    var roll = walk ? f / 6 * 1.1 : 0;
    var logOff = 0, lunge = 0, roofRot = 0, roofX = 0, roofY = 0, shake = 0, col = 0;
    if (act === 'attack') { logOff = [-5, -8, -9, 1, 10, 6, 2, 0][f]; lunge = [-1, -1.8, -2.2, 0, 3.0, 2.0, 0.8, 0.2][f]; roofRot = [-0.012, -0.024, -0.03, 0.0, 0.04, 0.024, 0.008, 0][f]; }
    else if (act === 'hurt') { shake = [1.8, -1.3][f]; roofRot = [0.045, -0.03][f]; logOff = [-3, -1][f]; }
    else if (act === 'die') { col = [0.04, 0.14, 0.26, 0.40, 0.50, 0.52][f]; logOff = [0, -2, -6, -12, -18, -20][f]; }
    else if (act === 'harvest') { lunge = [0, 0, 0.5, 0.8, 0.5, 0, 0, 0][f]; }
    else if (act === 'work') { shake = [0, 0.4, -0.5, 0.7, -0.3, 0][f]; }
    else if (act === 'idle') { roofRot = [0, 0.008, 0, -0.006][f]; }

    // crew pushing behind (and hammering on work)
    var lf = walk ? [0.5, 0.26, 0.0, -0.42, -0.26, 0.08][f] : -0.1;
    var lb = walk ? [-0.42, -0.26, 0.08, 0.5, 0.26, 0.0][f] : -0.5;
    var cl = act === 'attack' ? [-0.05, -0.15, -0.25, 0.10, 0.50, 0.45, 0.32, 0.25][f] : act === 'harvest' ? [0.4, 0.7, 0.95, 1.0, 0.9, 0.5, 0.3, 0.32][f] : 0.3;
    var cb = act === 'harvest' ? [0.4, 2.4, 4.6, 5.2, 4.6, 2.2, 0.4, 0.6][f] : 0.2;
    crew(c, -25.5 + lunge, 0, 0.9, C, { bob: cb + (act === 'work' ? [0, -0.2, -0.4, 0.4, 0.5, 0.1][f] : 0), lean: cl, legF: lf, kneeF: walk ? [0.1, 0.3, 0.25, 0.4, 0.8, 0.95][f] : 0.12, legB: lb, kneeB: walk ? [0.4, 0.8, 0.95, 0.1, 0.3, 0.25][f] : 0.5, armF: act === 'work' ? [1.7, 2.5, 2.9, 1.1, 0.85, 1.3][f] : 1.15, elbF: act === 'work' ? [1.2, 0.9, 0.5, 0.2, 0.3, 0.8][f] : 0.45, armB: 0.9, elbB: 0.6, hat: 'helm', tool: act === 'work', toolAng: [0.3, 0, -0.4, 2.3, 2.6, 2.2][f] });
    crew(c, -31.0 + lunge, 0, 0.88, C, { bob: cb * 0.8, lean: cl + 0.04, legF: lb, kneeF: walk ? [0.4, 0.8, 0.95, 0.1, 0.3, 0.25][f] : 0.2, legB: lf, kneeB: walk ? [0.1, 0.3, 0.25, 0.4, 0.8, 0.95][f] : 0.3, armF: 1.2, elbF: 0.4, armB: 1.0, elbB: 0.5, hat: 'straw' });

    c.save();
    c.translate(shake, 0);
    // far wheels
    wheel(c, -8.0, -6.4, 6.2, roll + 0.4, sh(C.wood, 0.6), '#2a1c12', sh(C.woodL, 0.6));
    wheel(c, 13.0, -6.4, 6.2, roll + 0.9, sh(C.wood, 0.6), '#2a1c12', sh(C.woodL, 0.6));

    // chassis beam
    rect(c, -21, -14.5, 43, 4.6, C.woodD, '#241408', 1.0);
    line(c, -20, -13.6, 21, -13.6, C.wood, 1.1);

    // log + iron ram head (falls forward as the ram is destroyed)
    c.save();
    if (act === 'die') { c.translate(-16, -14); c.rotate(col * 0.95); c.translate(16, 14); }
    var lx0 = -17 + logOff, lx1 = 26 + logOff;
    line(c, lx0, -18.5, lx1, -18.5, '#6b4423', 7.4);
    line(c, lx0 + 1, -21.0, lx1 - 1, -21.0, '#a9743f', 1.8);
    line(c, lx0 + 1, -16.2, lx1 - 1, -16.2, '#3e2712', 1.8);
    circ(c, lx0, -18.5, 3.7, '#8a6534', '#3e2712', 1.0);
    circ(c, lx0, -18.5, 1.7, '#5b3f24');
    for (i = 0; i < 3; i++) { line(c, lx0 + 6 + i * 9, -22.2, lx0 + 6 + i * 9, -14.8, C.ironL, 1.8); }
    // iron head shaped like a ram's head
    poly(c, [[lx1 - 2, -23.4], [lx1 + 5, -22.6], [lx1 + 9, -19.6], [lx1 + 6.4, -15.2], [lx1 - 2, -13.6]], C.iron, '#22282c', 1.1);
    poly(c, [[lx1 + 0.4, -21.8], [lx1 + 5.6, -21.2], [lx1 + 7.4, -19.2], [lx1 + 3.0, -19.8]], C.ironL);
    ell(c, lx1 + 3.0, -18.2, 1.5, 1.1, 0, T);
    line(c, lx1 - 1, -22.8, lx1 + 5, -22.2, T, 1.4);
    c.restore();

    // suspension ropes
    line(c, -7, -30, -7 + logOff * 0.55, -21.6, C.rope, 1.4);
    line(c, 7, -30, 7 + logOff * 0.55, -21.6, C.rope, 1.4);
    circ(c, -7 + logOff * 0.55, -21.8, 1.5, C.rope, C.woodD, 0.6);
    circ(c, 7 + logOff * 0.55, -21.8, 1.5, C.rope, C.woodD, 0.6);

    // near wheels
    if (act === 'die') {
      wheel(c, -11.0 - col * 7, -6.6, 6.8, roll + col * 4, C.wood, '#1e1712', C.woodL);
      wheel(c, 10.0 + col * 9, -6.8, 6.8, roll + 0.5 - col * 3, C.wood, '#1e1712', C.woodL);
    } else {
      wheel(c, -11.0, -7.0, 6.8, roll, C.wood, '#1e1712', C.woodL);
      wheel(c, 10.0, -7.0, 6.8, roll + 0.5, C.wood, '#1e1712', C.woodL);
    }

    // roof with civ-coloured cloth
    c.save();
    if (act === 'die') { c.translate(4, -24); c.rotate(col * 1.15); c.translate(10 + col * 16, 24 - 6 + col * 16); }
    else { c.translate(0, -30); c.rotate(roofRot); c.translate(0, 30 + roofY + lunge * 0.2); c.translate(roofX, 0); }
    poly(c, [[-22, -21.6], [-22, -27.4], [0, -39.6], [22, -27.4], [22, -21.6]], C.woodD, '#241408', 1.2);
    poly(c, [[-19.4, -23.6], [-19.4, -27.8], [0, -37.6], [19.4, -27.8], [19.4, -23.6]], M, D, 1.2);
    line(c, -19.2, -26.4, 19.2, -26.4, T, 1.6);
    line(c, 0, -38.2, 0, -22.8, sh(M, 0.72), 1.2);
    emblem(c, S.emblem, 0, -31.0, 9.0, T, M);
    line(c, -21.6, -28.0, 0, -40.2, C.woodL, 2.2);
    line(c, 0, -40.2, 21.6, -28.0, C.wood, 2.2);
    circ(c, 0, -40.6, 2.1, T, C.goldD, 0.8);
    c.restore();
    c.restore();
  }
  // ---------- trebuchet: throwing arm, counterweight, sling and winch crew ----------
  function drawTreb(c, C, act, f) {
    var S = C.S, M = C.main, D = C.dark, L = C.light, T = C.trim, i;
    var walk = (act === 'walk' || act === 'carry');
    var roll = walk ? f / 6 * 1.25 : 0;
    var armA, ext = 0, stone = true, col = 0, shake = 0;
    if (act === 'idle') armA = [0.62, 0.63, 0.62, 0.61][f];
    else if (walk) armA = 0.62 + [0, 0.02, 0, -0.02, 0, 0.02][f];
    else if (act === 'attack') { armA = [0.62, 0.56, 0.46, -0.10, -0.62, -0.84, -0.60, -0.20][f]; ext = [0, 0, 0, 0.2, 1, 0.85, 0.3, 0][f]; stone = f <= 3; }
    else if (act === 'work') armA = [0.62, 0.52, 0.40, 0.30, 0.42, 0.54][f];
    else if (act === 'hurt') { armA = 0.62 + [0.10, -0.07][f]; shake = [1.8, -1.2][f]; }
    else if (act === 'die') { col = [0.16, 0.40, 0.68, 0.95, 1.10, 1.15][f]; armA = 0.62 + col * 0.78; stone = false; }
    else if (act === 'harvest') armA = [0.62, 0.62, 0.60, 0.56, 0.52, 0.55, 0.60, 0.62][f];
    else armA = 0.62;

    // crew: winch crank on the left, loader on the right
    var cw = f * 1.05;
    var wArmF = 0.95 + 0.45 * Math.sin(cw), wElbF = 0.85 + 0.25 * Math.cos(cw);
    var wArmB = 0.95 - 0.45 * Math.sin(cw), wElbB = 0.85 - 0.25 * Math.cos(cw);
    var wLean = 0.2, wBob = 0.2;
    if (act === 'attack') { wLean = [-0.05, -0.10, -0.18, 0.15, 0.4, 0.34, 0.26, 0.2][f]; wBob = [0, -0.2, -0.4, 0.2, 1.0, 0.7, 0.4, 0.25][f]; }
    if (act === 'harvest') { wLean = [0.3, 0.6, 0.9, 0.95, 0.8, 0.45, 0.2, 0.2][f]; wBob = [0.4, 2.4, 4.6, 5.2, 4.6, 2.2, 0.4, 0.6][f]; }
    if (act === 'die') { wLean = 0.5 + col * 0.3; wBob = 3 + col * 8; }
    crew(c, -27.0, 0, 0.9, C, { bob: wBob, lean: wLean, legF: 0.16, kneeF: 0.18, legB: -0.2, kneeB: 0.24, armF: act === 'harvest' ? [0.6, 0.75, 0.9, 0.95, 0.8, 0.55, 0.8, 1.0][f] : wArmF, elbF: act === 'harvest' ? 0.4 : wElbF, armB: act === 'harvest' ? 0.4 : wArmB, elbB: act === 'harvest' ? 0.5 : wElbB, hat: 'cap' });
    var lBob = act === 'attack' ? [0, 0, 0.2, 1.0, 3.0, 4.0, 2.4, 0.8][f] : act === 'harvest' ? [0.4, 2.2, 4.4, 5.0, 4.4, 2.0, 0.4, 0.5][f] : (act === 'work' ? [0.6, 0.4, 0.3, 0.5, 0.4, 0.3][f] : 0.2);
    var lLean = act === 'attack' ? [0.12, 0.10, 0.12, 0.24, 0.34, 0.36, 0.28, 0.18][f] : act === 'harvest' ? [0.3, 0.58, 0.85, 0.9, 0.8, 0.45, 0.15, 0.16][f] : (act === 'work' ? [0.3, 0.42, 0.5, 0.44, 0.5, 0.42][f] : 0.14);
    var lArm = act === 'attack' ? [0.7, 0.72, 0.78, 0.86, 0.9, 0.86, 0.82, 0.76][f] : (act === 'work' ? [1.0, 1.2, 1.35, 1.25, 1.35, 1.2][f] : 0.72);
    crew(c, 15.5, 0, 0.9, C, { bob: lBob, lean: lLean, legF: 0.14, kneeF: 0.16, legB: -0.18, kneeB: 0.2, armF: act === 'harvest' ? [0.55, 0.72, 0.86, 0.9, 0.76, 0.52, 0.8, 1.0][f] : lArm, elbF: act === 'harvest' ? 0.35 : (act === 'work' ? 0.8 : 0.8), armB: act === 'harvest' ? 0.35 : lArm - 0.1, elbB: 0.8, hat: 'straw' });

    c.save();
    c.translate(shake, 0);
    if (act === 'die') { c.translate(0, -col * 3.5); c.rotate(col * 0.10); }

    // wheels
    wheel(c, -15.0, -5.2, 5.0, roll + 0.5, sh(C.wood, 0.6), '#2a1c12', sh(C.woodL, 0.6));
    wheel(c, 21.0, -5.2, 5.0, roll + 1.0, sh(C.wood, 0.6), '#2a1c12', sh(C.woodL, 0.6));
    // base beam
    rect(c, -23, -8.4, 46, 4.2, C.woodD, '#241408', 1.0);
    line(c, -22, -7.6, 22, -7.6, C.wood, 1.1);
    // A-frame
    line(c, -19, -7.4, 0, -38.5, '#3f2814', 4.6);
    line(c, -19, -7.4, 0, -38.5, C.wood, 2.8);
    line(c, 19, -7.4, 0, -38.5, '#3f2814', 4.6);
    line(c, 19, -7.4, 0, -38.5, C.wood, 2.8);
    line(c, 19, -7.4, 0, -38.5, 'rgba(255,220,160,.25)', 0.9);
    line(c, -10.4, -19.5, 10.4, -19.5, C.woodD, 3.2);
    line(c, -10.6, -21.4, 10.6, -21.4, '#3f2814', 2.2);
    // cloth banner hung on the crossbar
    rect(c, -10.2, -29.4, 20.4, 8.6, M, D, 1.1);
    line(c, -10.0, -28.0, 10.0, -28.0, T, 1.3);
    line(c, -10.0, -22.2, 10.0, -22.2, T, 1.3);
    emblem(c, S.emblem, 0, -25.2, 7.0, T, M);

    // winch drum + rope to the arm
    circ(c, -14.0, -17.5, 3.6, C.wood, '#3f2814', 1.0);
    for (i = 0; i < 3; i++) { var wa2 = (act === 'idle' || act === 'work' || walk) ? cw + i * 1.047 : i * 1.047; line(c, -14.0 - Math.cos(wa2) * 3.2, -17.5 - Math.sin(wa2) * 3.2, -14.0 + Math.cos(wa2) * 3.2, -17.5 + Math.sin(wa2) * 3.2, C.woodL, 1.1); }
    line(c, -11.2, -19.6, 0.5, -35.5, C.rope, 1.3);

    // pivot + arm
    var pvx = 0, pvy = -38.5;
    var tipx = pvx + Math.cos(armA) * 30, tipy = pvy + Math.sin(armA) * 30;
    line(c, pvx, pvy, tipx, tipy, '#3f2814', 4.4);
    line(c, pvx, pvy, tipx, tipy, C.wood, 2.6);
    line(c, pvx + 1, pvy - 1.0, tipx - 1, tipy - 1.0, C.woodL, 1.0);
    for (i = 0; i < 2; i++) { var bx2 = pvx + Math.cos(armA) * (10 + i * 12), by2 = pvy + Math.sin(armA) * (10 + i * 12); circ(c, bx2, by2, 2.1, C.ironL, C.iron, 0.8); }
    // short arm and counterweight (kept upright)
    var scx = pvx - Math.cos(armA) * 9, scy = pvy - Math.sin(armA) * 9;
    line(c, pvx, pvy, scx, scy, C.woodD, 3.4);
    var cwx = pvx + (-12.0 * Math.cos(armA) - 4.8 * Math.sin(armA)), cwy = pvy + (-12.0 * Math.sin(armA) + 4.8 * Math.cos(armA));
    line(c, scx, scy, cwx, cwy - 5.6, C.iron, 2.0);
    c.save(); c.translate(cwx, cwy); c.rotate(armA * 0.25);
    rect(c, -6.8, -5.6, 13.6, 11.2, '#8b8172', '#3a342c', 1.2);
    line(c, -6.8, -2.4, 6.8, -2.4, C.iron, 1.6); line(c, -6.8, 2.4, 6.8, 2.4, C.iron, 1.6);
    line(c, -6.8, -5.6, 6.8, -5.6, C.ironL, 1.5); line(c, -2.4, -5.6, -2.4, 5.6, C.ironL, 1.2); line(c, 2.4, -5.6, 2.4, 5.6, C.ironL, 1.2);
    c.restore();
    circ(c, pvx, pvy, 2.8, C.steel, C.steelD, 0.9);
    circ(c, pvx, pvy, 1.1, C.steelD);

    // sling: hanging when loaded, whipping over the top as it throws
    if (ext > 0) {
      var e2 = ext, px2 = tipx + Math.cos(armA) * (3 + 14 * e2) + Math.sin(armA) * 4 * (1 - e2), py2 = tipy + Math.sin(armA) * (3 + 14 * e2) - Math.cos(armA) * 4 * (1 - e2);
      line(c, tipx, tipy, px2, py2, C.rope, 1.5);
      if (stone) {
        line(c, tipx, tipy, px2 - 4, py2 + 3, C.rope, 1.1);
        circ(c, px2 + 4, py2 - 1, 4.0, '#8f9497', '#4a4f52', 1.0);
        circ(c, px2 + 2.8, py2 - 2.4, 1.4, 'rgba(255,255,255,.45)');
      } else {
        line(c, px2, py2, px2 - 4, py2 + 8, C.rope, 1.3);
      }
    } else if (stone) {
      line(c, tipx, tipy, tipx + 1.2, -11.0, C.rope, 1.5);
      line(c, tipx, tipy, tipx - 2.6, -9.0, C.rope, 1.1);
      circ(c, tipx + 1.6, -7.6, 4.0, '#8f9497', '#4a4f52', 1.0);
      circ(c, tipx + 0.4, -9.0, 1.4, 'rgba(255,255,255,.45)');
    }
    circ(c, tipx, tipy, 1.9, C.steelD);

    // near wheels
    wheel(c, -18.0, -5.4, 5.4, roll, C.wood, '#1e1712', C.woodL);
    wheel(c, 18.0, -5.4, 5.4, roll + 0.6, C.wood, '#1e1712', C.woodL);
    c.restore();
  }

  K.wheel = wheel; K.drawRam = drawRam; K.drawTreb = drawTreb;
})(window.CC = window.CC || {});
