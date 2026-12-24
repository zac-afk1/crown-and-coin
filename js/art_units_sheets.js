/* Crown & Coin - art_units_sheets.js
 * Owner: bakes every hand-posed frame ONCE into an offscreen sheet per civ + role
 * (8 x 6 cells of 100 x 100 px, feet at 50, 88), blits the right cell for a unit
 * and draws the live trade cart. Public API: CC.unitArt (sheet, draw, drawCart,
 * pal, ACTIONS, ACT, stats).
 * Companion to js/art_units.js (CC.unitArtKit); no image files.
 */
(function (CC) {
  'use strict';
  var K = CC.unitArtKit, CELL = K.CELL, OX = K.OX, OY = K.OY, COLS = K.COLS, ROWS = K.ROWS, TAU = K.TAU;
  var ACTIONS = K.ACTIONS, ACT = K.ACT, sh = K.sh, circ = K.circ, ell = K.ell, line = K.line, poly = K.poly, rect = K.rect;
  var pal = K.pal, emblem = K.emblem, hat = K.hat, wheel = K.wheel, horseLeg = K.horseLeg;
  var hand = K.hand, drawLeg = K.drawLeg, drawArm = K.drawArm;
  var drawCav = K.drawCav, drawFoot = K.drawFoot, drawRam = K.drawRam, drawTreb = K.drawTreb;
  // ---------- frame sheets ----------
  // Roles with a dedicated painter. Any new or renamed role falls back to the peasant art.
  var PAINT_ROLES = { peasant: 1, spearman: 1, archer: 1, crossbow: 1, manatarms: 1, knight: 1, horseman: 1, ram: 1, trebuchet: 1, support: 1 };
  function artRole(role) { return PAINT_ROLES[role] ? role : 'peasant'; }
  function drawRole(c, role, C, act, f, n) {
    role = artRole(role);
    if (role === 'knight' || role === 'horseman') drawCav(c, role, C, act, f);
    else if (role === 'ram') drawRam(c, C, act, f);
    else if (role === 'trebuchet') drawTreb(c, C, act, f);
    else drawFoot(c, role, C, act, f, n);
  }

  var sheets = {}, sheetCount = 0, bakeErrors = 0;
  function getSheet(civId, role) {
    role = artRole(role);
    var key = civId + ':' + role;
    if (sheets[key]) return sheets[key];
    var cv = document.createElement('canvas');
    cv.width = COLS * CELL; cv.height = ROWS * CELL;
    var c = cv.getContext('2d');
    c.lineCap = 'round'; c.lineJoin = 'round';
    var C = pal(civId), i, a, f, idx, col, row;
    for (i = 0; i < ACTIONS.length; i++) {
      a = ACTIONS[i];
      for (f = 0; f < a.n; f++) {
        idx = a.start + f; col = idx % COLS; row = (idx / COLS) | 0;
        c.save();
        c.translate(col * CELL + OX, row * CELL + OY);
        try { drawRole(c, role, C, a.id, f, a.n); }
        catch (err) { bakeErrors++; if (window.console) console.error('unit art bake', key, a.id, f, err); }
        c.restore();
      }
    }
    sheetCount++;
    var s = { canvas: cv, key: key };
    sheets[key] = s;
    return s;
  }

  function draw(ctx, s, actId, frame, x, y, flip, alpha) {
    var a = ACT[actId] || ACT.idle;
    var f = frame | 0; if (f < 0) f = 0; if (f >= a.n) f = a.n - 1;
    var idx = a.start + f, sx = (idx % COLS) * CELL, sy = ((idx / COLS) | 0) * CELL;
    var fade = (alpha !== undefined && alpha < 0.999);
    if (fade) ctx.globalAlpha = alpha;
    if (flip < 0) {
      ctx.save(); ctx.translate(x, y); ctx.scale(-1, 1);
      ctx.drawImage(s.canvas, sx, sy, CELL, CELL, -OX, -OY, CELL, CELL);
      ctx.restore();
    } else {
      ctx.drawImage(s.canvas, sx, sy, CELL, CELL, x - OX, y - OY, CELL, CELL);
    }
    if (fade) ctx.globalAlpha = 1;
  }

  // ---------- trade cart on the road (drawn live, one cart only) ----------
  // Origin is the cart's ground centre; it faces +x and is mirrored by o.dir.
  function drawCartLive(c, C, o) {
    var T = C.trim, M = C.main, D = C.dark, L = C.light, i;
    var moving = !!o.moving, t = o.t || 0;
    c.save();
    if (o.dir < 0) c.scale(-1, 1);
    var hc = C.S.horseA, hd = sh(hc, 0.62), hoof = '#2a1c12', mane = sh(hc, 0.5);
    var ph = t * 11.0, g6 = Math.floor(((ph % TAU) + TAU) % TAU / TAU * 6) % 6;
    var bob = moving ? [-1.0, -1.6, 0.0, 1.2, 0.5, -0.3][g6] : Math.abs(Math.sin(t * 2.0)) * 0.5;
    var hA = moving ? [-0.6, -0.25, 0.15, 0.45, 0.2, -0.3][g6] : -0.08, hK = moving ? [0.35, 0.55, 0.8, 0.6, 0.35, 0.3][g6] : 0.15;
    var fA = moving ? [0.4, 0.0, -0.45, -0.65, -0.3, 0.15][g6] : 0.08, fK = moving ? [0.25, 0.55, 0.9, 1.1, 0.8, 0.3][g6] : 0.08;
    c.save(); c.translate(0, bob);
    horseLeg(c, 15.4, -15.5, hA + 0.16, hK, 1, hd, sh(hoof, 0.8));
    horseLeg(c, 24.6, -15.5, fA + 0.16, fK, 1, hd, sh(hoof, 0.8));
    c.strokeStyle = mane; c.lineWidth = 3.0; c.lineCap = 'round';
    var tw = moving ? Math.sin(t * 10) * 2.2 : Math.sin(t * 1.6) * 1.0;
    c.beginPath(); c.moveTo(8.8, -20.8); c.quadraticCurveTo(4.4, -19.0 + tw, 3.6, -10.8 + tw * 0.8); c.stroke();
    ell(c, 17.4, -18.8, 9.0, 5.4, 0, hc, sh(hc, 0.5), 1.1);
    ell(c, 18.8, -21.6, 5.4, 1.8, -0.05, 'rgba(255,255,255,.15)');
    horseLeg(c, 14.2, -15.5, hA, hK, 1, hc, hoof);
    horseLeg(c, 23.2, -15.5, fA, fK, 1, hc, hoof);
    // neck, head, mane, bridle
    poly(c, [[23.4, -21.6], [27.2, -28.6], [32.2, -28.2], [31.2, -19.6], [24.4, -15.8]], hc, sh(hc, 0.5), 1.1);
    poly(c, [[30.4, -28.6], [36.4, -26.4], [38.2, -23.8], [35.6, -22.0], [31.2, -22.6]], hc, sh(hc, 0.5), 1.0);
    poly(c, [[30.6, -28.6], [29.8, -31.4], [32.6, -29.0]], hc, sh(hc, 0.5), 0.8);
    circ(c, 35.0, -25.8, 0.9, '#20140c');
    c.strokeStyle = mane; c.lineWidth = 2.0;
    for (i = 0; i < 4; i++) { var mx = 24.4 + i * 1.7, my = -27.8 - i * 0.1; c.beginPath(); c.moveTo(mx, my + 0.8); c.quadraticCurveTo(mx - 2.2, my - 1.8, mx - 3.8, my - 0.8); c.stroke(); }
    line(c, 30.8, -26.6, 36.8, -24.6, C.leatherD, 1.3);
    line(c, 24.4, -22.2, 27.2, -27.2, C.leather, 1.6);
    circ(c, 25.2, -24.8, 1.5, T, C.goldD, 0.7);
    c.restore();
    // shafts to the horse
    line(c, -2.0, -12.2, 14.8, -14.2, C.woodD, 2.4);
    line(c, -2.0, -10.4, 14.8, -12.0, C.wood, 1.5);
    // far wheels
    var roll = moving ? t * 7.5 : 0.4;
    wheel(c, -9.0, -6.2, 6.0, roll + 0.5 + (o.dir < 0 ? 0 : 0), sh(C.wood, 0.6), '#2a1c12', sh(C.woodL, 0.6));
    wheel(c, 0.8, -6.2, 6.0, roll + 0.9, sh(C.wood, 0.6), '#2a1c12', sh(C.woodL, 0.6));
    // cart body
    rect(c, -17.5, -21.0, 19.5, 11.6, C.woodL, '#3f2814', 1.3);
    rect(c, -17.5, -21.0, 19.5, 3.0, C.wood, '#3f2814', 1.0);
    for (i = 0; i < 4; i++) line(c, -13.6 + i * 4.4, -17.8, -13.6 + i * 4.4, -9.8, 'rgba(70,45,22,.55)', 1.0);
    line(c, -17.5, -18.0, 2.0, -18.0, T, 1.7);
    rect(c, -18.4, -21.8, 2.2, 12.8, C.woodD, '#241408', 0.9);
    rect(c, 1.2, -21.8, 2.2, 12.8, C.woodD, '#241408', 0.9);
    // cargo
    if (o.mode === 'sell' && o.goodCol) {
      for (i = 0; i < 5; i++) {
        var gx = -15.0 + (i % 3) * 5.6 + (i > 2 ? 2.6 : 0), gy = -22.0 - (i > 2 ? 4.6 : 0);
        ell(c, gx, gy, 3.6, 3.2, 0, o.goodCol, 'rgba(50,30,10,.7)', 0.9);
        circ(c, gx - 1.0, gy - 1.0, 1.1, 'rgba(255,255,255,.3)');
      }
    } else if (o.mode === 'buy') {
      for (i = 0; i < 5; i++) { var kx = -14.4 + (i % 3) * 5.8 + (i > 2 ? 2.8 : 0), ky = -22.4 - (i > 2 ? 3.2 : 0); circ(c, kx, ky, 3.4, C.gold, C.goldD, 0.9); circ(c, kx - 0.9, ky - 0.9, 1.2, '#fff0bd'); }
    } else {
      ell(c, -8.0, -22.2, 8.6, 2.6, -0.03, C.burlap, C.burlapD, 0.9);
    }
    // near wheels
    wheel(c, -11.5, -6.5, 6.5, roll, C.wood, '#1e1712', C.woodL);
    wheel(c, -2.0, -6.5, 6.5, roll + 0.45, C.wood, '#1e1712', C.woodL);
    // driver on the box
    var db = moving ? [0, 0.6, 0.2, -0.4, 0, 0.5][g6] : Math.sin(t * 2.0) * 0.3;
    var dhx = -1.8, dhy = -21.4 + db, dl = 0.16;
    var dax = Math.sin(dl), day = -Math.cos(dl), dpx = Math.cos(dl), dpy = Math.sin(dl);
    var dshx = dhx + dax * 11, dshy = dhy + day * 11;
    drawLeg(c, dhx, dhy, 1.35, 1.25, 6.2, 6.2, 3.8, sh(C.S.trousers, 0.8), C.leatherD);
    poly(c, [[dhx - dpx * 4.8, dhy - dpy * 4.8], [dshx - dpx * 5.4, dshy - dpy * 5.4], [dshx + dpx * 5.4, dshy + dpy * 5.4], [dhx + dpx * 4.8, dhy + dpy * 4.8]], M, 'rgba(30,20,10,.7)', 1.0);
    line(c, dshx + dpx * 2.8, dshy + dpy * 2.8 + 1.2, dhx + dpx * 3.0, dhy + dpy * 3.0 - 0.6, T, 1.7);
    var dhcx = dshx + dax * 5.0 + 0.8, dhcy = dshy + day * 5.0;
    circ(c, dhcx, dhcy, 4.4, C.skin, 'rgba(70,40,15,.7)', 0.9);
    circ(c, dhcx + 3.6, dhcy + 0.3, 1.05, C.skin); circ(c, dhcx + 2.0, dhcy - 0.5, 0.75, '#2a1a0c');
    hat(c, C, C.S.hat, dhcx, dhcy);
    var dS = [dshx + dpx * 1.2 + 0.3, dshy + dpy * 1.2 + 0.8];
    var dH = hand(dS, 1.05 + (moving ? Math.sin(t * 9) * 0.06 : 0), 0.55);
    line(c, dH[0], dH[1], 35.4, -25.2, C.leatherD, 1.1);
    drawArm(c, dS, dH, sh(L, 0.86), 4.0);
    // banner pole at the back of the cart
    line(c, -16.4, -20.8, -16.4, -46.4, '#3a2413', 2.0);
    circ(c, -16.4, -47.0, 2.0, T, C.goldD, 0.8);
    var w1 = moving ? Math.sin(t * 6.5) * 1.6 : Math.sin(t * 2.2) * 1.0;
    var fx0 = -15.4, fy0 = -45.6, fw = 17, fh = 11;
    c.beginPath();
    c.moveTo(fx0, fy0); c.quadraticCurveTo(fx0 + fw * 0.5, fy0 + w1, fx0 + fw, fy0 + 1.6 + w1);
    c.lineTo(fx0 + fw, fy0 + fh + 1.6 + w1); c.quadraticCurveTo(fx0 + fw * 0.5, fy0 + fh - w1, fx0, fy0 + fh); c.closePath();
    c.fillStyle = M; c.fill(); c.strokeStyle = D; c.lineWidth = 1.0; c.stroke();
    line(c, fx0 + 1.4, fy0 + 1.2, fx0 + 1.4, fy0 + fh - 1.2, T, 1.3);
    emblem(c, C.S.emblem, fx0 + fw * 0.56, fy0 + fh * 0.5 + 0.5 * w1, 6.4, T, M);
    c.restore();
  }

  CC.unitArt = {
    CELL: CELL, OX: OX, OY: OY, ACTIONS: ACTIONS, ACT: ACT,
    pal: pal, sheet: getSheet, draw: draw, drawCart: drawCartLive,
    stats: function () { return { sheets: sheetCount, errors: bakeErrors }; }
  };
})(window.CC = window.CC || {});
