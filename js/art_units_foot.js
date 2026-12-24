/* Crown & Coin - art_units_foot.js
 * Owner: drawing one posed frame of every foot role (villager, spearman, archer,
 * crossbowman, man-at-arms, support herald / monk / drummer) for a given civ.
 * Companion to js/art_units.js (CC.unitArtKit); no image files.
 */
(function (CC) {
  'use strict';
  var K = CC.unitArtKit, sh = K.sh, circ = K.circ, ell = K.ell, line = K.line, poly = K.poly, rect = K.rect, INK = K.INK;
  var shield = K.shield, pavise = K.pavise, helm = K.helm, hat = K.hat, hood = K.hood, emblem = K.emblem, plume = K.plume, pattern = K.pattern;
  var poseFor = K.poseFor, hand = K.hand, drawLeg = K.drawLeg, drawArm = K.drawArm;
  var drawSpear = K.drawSpear, drawTool = K.drawTool, drawSword = K.drawSword, drawBow = K.drawBow;
  var drawCrossbow = K.drawCrossbow, drawBanner = K.drawBanner, drawShieldTri = K.drawShieldTri;
  // ---------- foot units and villagers ----------
  var CLASS = { peasant: 'chop', spearman: 'thrust', archer: 'bow', crossbow: 'xbow', manatarms: 'slash' };

  function drawFoot(c, role, C, act, f, n) {
    var S = C.S, M = C.main, D = C.dark, L = C.light, T = C.trim;
    var isMonk = role === 'support' && C.kind === 'monk';
    var isHerald = role === 'support' && C.kind === 'herald';
    var isDrum = role === 'support' && C.kind === 'drummer';
    var cls = role === 'support' ? (isDrum ? 'drum' : isHerald ? 'herald' : 'chop') : CLASS[role];
    var p = poseFor(role, C, cls, act, f);
    var i;
    if (act === 'die') { c.save(); c.translate(0, -p.lift); c.rotate(p.rot); }
    var hx = p.shift, hy = -20 + p.bob + p.hip;
    var alx = Math.sin(p.lean), aly = -Math.cos(p.lean), prx = Math.cos(p.lean), pry = Math.sin(p.lean);
    var shx = hx + alx * 13, shy = hy + aly * 13;
    var sF = [shx + prx * 1.4 + 0.4, shy + pry * 1.4 + 1.0], sB = [shx - prx * 0.6 - 0.4, shy - pry * 0.6 + 1.0];
    var hF = hand(sF, p.armF, p.elbF), hB = hand(sB, p.armB, p.elbB);
    var hcx = shx + alx * 5.6 + 0.9, hcy = shy + aly * 5.6;

    var sleeve = (role === 'manatarms') ? C.mail : (role === 'peasant' || role === 'archer' || role === 'crossbow') ? sh(L, 0.9) : M;
    var legCol, bootCol;
    if (role === 'manatarms') { legCol = '#8d979e'; bootCol = '#69737b'; }
    else if (isDrum) { legCol = sh(D, 1.3); bootCol = T; }
    else if (role === 'peasant') { legCol = S.trousers; bootCol = '#4a3320'; }
    else { legCol = S.trousers; bootCol = '#3d2a18'; }

    // ----- back leg, cloak, front leg (or monk robe) -----
    if (!isMonk) {
      drawLeg(c, hx - 1.2, hy, p.legB, p.kneeB, 10, 10, 4.0, sh(legCol, 0.76), sh(bootCol, 0.85));
      if (role === 'manatarms') { ell(c, hx - 1.2 + Math.sin(p.legB) * 10, hy + Math.cos(p.legB) * 10, 2.2, 2.0, 0, C.steel, C.steelD, 0.7); }
    }
    if (S.cloak) {
      var sw = p.legF * 3.0 + (act === 'walk' || act === 'carry' ? 1.5 : 0);
      poly(c, [[shx - prx * 4.6 - 0.4, shy + 1], [hx - 9.4 - sw, hy + 13], [hx - 4.0 - sw * 0.6, hy + 14.5], [hx - 1.2, hy + 2], [shx - 0.4, shy + 2.0]], D, C.trim, 0.9);
    }
    if (!isMonk) {
      drawLeg(c, hx + 1.2, hy, p.legF, p.kneeF, 10, 10, 4.2, legCol, bootCol);
      if (role === 'manatarms') { ell(c, hx + 1.2 + Math.sin(p.legF) * 10, hy + Math.cos(p.legF) * 10, 2.2, 2.0, 0, C.steel, C.steelD, 0.7); }
    }

    // ----- things carried behind the torso -----
    if (role === 'crossbow') pavise(c, C, shx - 1.2, shy + 8.5, -0.10);
    if (role === 'archer') {
      // quiver on the back with three arrows poking over the shoulder
      c.save(); c.translate(shx - 3.4, shy + 5.0); c.rotate(-0.42);
      rect(c, -2.8, -9, 5.6, 15, C.leather, C.leatherD, 0.9);
      rect(c, -2.8, -9, 5.6, 2.6, sh(C.leather, 1.3), C.leatherD, 0.6);
      for (i = 0; i < 3; i++) {
        line(c, -1.5 + i * 1.5, -9, -2.4 + i * 1.6, -15.5, '#d9c8a0', 1.1);
        poly(c, [[-3.6 + i * 1.6, -15.5], [-2.4 + i * 1.6, -18.2], [-1.0 + i * 1.6, -15.5], [-2.4 + i * 1.6, -14.4]], i === 1 ? T : L, 'rgba(40,25,10,.6)', 0.6);
      }
      c.restore();
    }

    // ----- torso -----
    var hL = [hx - prx * 5.3, hy - pry * 5.3], hR = [hx + prx * 5.3, hy + pry * 5.3];
    var sL = [shx - prx * 6.0, shy - pry * 6.0], sR = [shx + prx * 6.0, shy + pry * 6.0];
    if (isMonk) {
      var robeCol = C.id === 'byzantium' ? '#4d3b63' : '#6d4a2a';
      var sway = (p.legF - p.legB) * 1.8;
      c.beginPath();
      c.moveTo(sL[0], sL[1]); c.lineTo(sR[0], sR[1]);
      c.quadraticCurveTo(hx + 8.4 + sway, hy + 9, hx + 8.8 + sway, -1.2);
      c.lineTo(hx - 8.2 + sway * 0.4, -1.2);
      c.quadraticCurveTo(hx - 8.6, hy + 8, hL[0], hL[1]);
      c.closePath();
      c.fillStyle = robeCol; c.fill(); c.strokeStyle = sh(robeCol, 0.6); c.lineWidth = 1.1; c.stroke();
      // hem trim, front fold, rope belt
      line(c, hx - 7.6 + sway * 0.4, -2.4, hx + 8.2 + sway, -2.4, C.trim, 1.6);
      line(c, shx + prx * 2.0, shy + 3, hx + prx * 2.2 + 0.6 + sway * 0.4, -3.5, sh(robeCol, 1.28), 1.3);
      line(c, hL[0], hy + 0.2, hR[0], hy + 0.4, C.rope, 2.0);
      line(c, hR[0] - 1.2, hy + 0.6, hR[0] - 1.8, hy + 8.5, C.rope, 1.5);
      circ(c, hR[0] - 1.3, hy + 1.0, 1.7, C.rope, C.woodD, 0.7);
      // pectoral cross
      line(c, hx + ax0(alx) + 1.6, shy + 4.2, hx + ax0(alx) + 1.6, shy + 8.6, C.gold, 1.7);
      line(c, hx + ax0(alx) - 0.4, shy + 6.0, hx + ax0(alx) + 3.6, shy + 6.0, C.gold, 1.5);
    } else {
      poly(c, [hL, sL, sR, hR], (role === 'manatarms') ? '#9aa4ab' : M, INK, 1.0);
      // shaded back half
      poly(c, [hL, sL, [shx, shy], [hx, hy]], 'rgba(20,10,0,.18)');
      // highlight on the front edge
      line(c, sR[0] - 0.9, sR[1] + 1.2, hR[0] - 0.9, hR[1] - 1.2, 'rgba(255,255,255,.20)', 1.3);
      if (role === 'manatarms') {
        // heraldic tabard over mail: civ colour front with the civ emblem on the chest
        poly(c, [[shx + prx * 0.4, shy + pry * 0.4], [sR[0], sR[1]], [hR[0], hR[1]], [hx + prx * 0.4, hy + pry * 0.4]], M, D, 0.8);
        line(c, shx + prx * 3.4, shy + pry * 3.4 + 1.5, hx + prx * 3.6 + 0.2, hy + pry * 3.6 - 1.0, T, 1.5);
        pattern(c, C, [shx + prx * 2.2 + 0.3, shy + pry * 2.2 + 2.0], [hx + prx * 2.4 + 0.3, hy + pry * 2.4 - 1.0], 4.0);
        // mail links hint
        c.strokeStyle = 'rgba(40,50,55,.45)'; c.lineWidth = 0.7;
        c.beginPath(); for (i = 0; i < 3; i++) { var my = shy + 4 + i * 3.4; c.moveTo(shx - 4.6, my); c.lineTo(shx - 0.6, my - 0.5); } c.stroke();
      } else {
        // tunic front stripe, civ pattern and lacing
        line(c, shx + prx * 2.8, shy + pry * 2.8 + 1.6, hx + prx * 3.0, hy + pry * 3.0 - 0.8, T, 1.9);
        pattern(c, C, [shx + prx * 2.0 + 0.2, shy + pry * 2.0 + 1.8], [hx + prx * 2.2 + 0.2, hy + pry * 2.2 - 0.4], 4.2);
        if (role === 'peasant' || role === 'archer' || role === 'crossbow') {
          for (i = 0; i < 3; i++) line(c, shx - 1.6, shy + 5 + i * 3.0, shx + 0.6, shy + 5.4 + i * 3.0, 'rgba(30,18,8,.5)', 0.8);
        }
        if (S.slashed && (role === 'spearman' || role === 'manatarms')) {
          for (i = 0; i < 3; i++) line(c, hx - 4.6, hy + 1.5 + i * 3.4, hx + 3.6, hy + 0.6 + i * 3.4, T, 1.0);
        }
      }
      if (role === 'spearman' || role === 'manatarms') {
        // mail coif under the helmet
        ell(c, hcx - 0.4, hcy + 4.0, 5.6, 3.4, 0, C.mail, C.mailD, 0.8);
      }
      // skirt
      var skL = [hx - prx * 5.8, hy - pry * 5.8], skR = [hx + prx * 5.8, hy + pry * 5.8];
      var flut = (p.legF - p.legB) * 1.4;
      poly(c, [skL, skR, [skR[0] + 2.2 + flut, skR[1] + 5.6], [skL[0] + 2.8 + flut, skL[1] + 6.2]], (role === 'manatarms') ? '#87919a' : sh(M, 0.8), INK, 0.8);
      if (role === 'manatarms') {
        poly(c, [[hx + prx * 2.2, hy + pry * 2.2], skR, [skR[0] + 2.2 + flut, skR[1] + 5.6], [hx + prx * 2.6 + 2.4 + flut, hy + pry * 2.6 + 5.2]], M, D, 0.8);
      } else if (isHerald || isDrum) {
        line(c, hx + prx * 2.8 + flut, hy + pry * 2.8 + 1.5, hx + prx * 3.0 + 2.6 + flut, hy + pry * 3.0 + 5.6, T, 1.6);
      }
      // belt
      line(c, hx - prx * 5.5, hy - pry * 5.5 - 0.2, hx + prx * 5.5 + 0.3, hy + pry * 5.5 - 0.2, '#3a2413', 2.3);
      circ(c, hx + prx * 2.6 + 0.3, hy + pry * 2.6 - 0.2, 1.6, T, C.goldD, 0.7);
    }

    // ----- carried load -----
    if ((role === 'peasant' || isHerald || isMonk) && (act === 'carry' || (act === 'harvest' && f >= 6))) {
      var lx = (hF[0] + hB[0]) / 2 + 2.6, ly = (hF[1] + hB[1]) / 2 - 2.2;
      ell(c, lx, ly, 6.6, 7.6, -0.18, C.burlap, C.burlapD, 1.0);
      ell(c, lx - 1.6, ly - 2.4, 3.0, 3.6, -0.3, 'rgba(255,240,200,.35)');
      line(c, lx + 2.4, ly - 6.4, lx + 5.0, ly - 9.2, C.rope, 1.6);
      line(c, lx + 4.2, ly - 8.0, lx + 6.4, ly - 7.0, C.rope, 1.4);
      if (act === 'harvest') {
        for (i = 0; i < 3; i++) line(c, lx + 2 + i * 1.2, ly - 7.6, lx + 3.5 + i * 1.8, ly - 13 - i, '#e3c46e', 1.3);
      }
    } else if (role === 'peasant' && act === 'harvest') {
      // stooping villager: a cut sheaf sits near the hands once lifted
      if (f >= 4) {
        var sx2 = hF[0] + 1.5, sy2 = hF[1] - 2.0;
        for (i = 0; i < 4; i++) line(c, sx2 - 2 + i * 1.4, sy2 + 3, sx2 - 3.2 + i * 2.0, sy2 - 8 - (i % 2), '#d9b24c', 1.5);
        line(c, sx2 - 2.6, sy2 - 0.6, sx2 + 2.8, sy2 - 1.2, M, 1.5);
      }
    }

    // ----- head -----
    circ(c, hcx, hcy, 4.7, C.skin, 'rgba(70,40,15,.7)', 0.9);
    circ(c, hcx + 3.8, hcy + 0.3, 1.15, C.skin);
    circ(c, hcx + 2.2, hcy - 0.6, 0.8, '#2a1a0c');
    line(c, hcx + 1.4, hcy + 2.5, hcx + 3.4, hcy + 2.3, 'rgba(90,50,30,.65)', 0.8);
    if (role === 'peasant') hat(c, C, S.hat, hcx, hcy);
    else if (role === 'archer') {
      hood(c, C, (C.id === 'england') ? '#5c7a3a' : sh(S.hood, 0.9), hcx, hcy, true);
      if (S.archerHat && S.archerHat !== 'hood') hat(c, C, S.archerHat, hcx, hcy - 0.6);
    }
    else if (role === 'crossbow') { helm(c, C, S.helm, hcx, hcy); if (C.id !== 'castile' && C.id !== 'ottoman') plume(c, C, hcx - 2.4, hcy - 5.6, 7.5, 0); }
    else if (role === 'spearman' || role === 'manatarms') {
      helm(c, C, S.helm, hcx, hcy);
      if (C.id !== 'castile' && C.id !== 'ottoman') plume(c, C, hcx - 2.6, hcy - 5.4, role === 'manatarms' ? 9 : 7.5, 0);
      if (role === 'manatarms') circ(c, hcx + 0.2, hcy - 6.4, 1.5, T, C.goldD, 0.6);
    }
    else if (isHerald) { hat(c, C, S.hat, hcx, hcy - 1.0); poly(c, [[hcx - 0.6, hcy - 8.4], [hcx - 5.6, hcy - 15.5], [hcx - 0.4, hcy - 10.4], [hcx + 1.8, hcy - 9.0]], T, C.goldD, 0.7); }
    else if (isMonk) {
      var rc = C.id === 'byzantium' ? '#4d3b63' : '#6d4a2a';
      hood(c, C, rc, hcx, hcy, true);
      if (C.id === 'byzantium') { rect(c, hcx - 4.2, hcy - 12.5, 8.4, 7.4, '#2e2338', '#1a1422', 0.9); line(c, hcx - 4.2, hcy - 6.2, hcx + 4.2, hcy - 6.2, C.trim, 1.3); }
      // face opening + beard
      circ(c, hcx + 1.6, hcy + 0.2, 3.0, C.skin);
      circ(c, hcx + 3.8, hcy + 0.3, 1.1, C.skin); circ(c, hcx + 2.3, hcy - 0.7, 0.75, '#2a1a0c');
      if (C.id === 'byzantium') poly(c, [[hcx - 0.6, hcy + 2.0], [hcx + 4.4, hcy + 2.2], [hcx + 2.6, hcy + 8.6], [hcx + 0.2, hcy + 6.0]], '#d8d2c6', '#8a8072', 0.7);
    } else if (isDrum) {
      // tall felt cap with a plume
      c.fillStyle = L; c.beginPath(); c.moveTo(hcx - 4.6, hcy - 1.8); c.lineTo(hcx - 3.6, hcy - 11.0); c.quadraticCurveTo(hcx, hcy - 13.0, hcx + 3.8, hcy - 10.6); c.lineTo(hcx + 4.6, hcy - 1.8); c.closePath(); c.fill();
      c.strokeStyle = sh(L, 0.65); c.lineWidth = 0.9; c.stroke();
      line(c, hcx - 4.5, hcy - 3.4, hcx + 4.6, hcy - 3.4, M, 2.2);
      poly(c, [[hcx - 0.4, hcy - 12.4], [hcx - 1.6, hcy - 17.6], [hcx + 1.6, hcy - 13.0]], T, C.goldD, 0.6);
    }

    // ----- monk staff / herald banner / shield arm -----
    var drawBackArm = true, armColB = sh(sleeve, 0.8), armColF = sleeve;
    if (isMonk) { armColB = sh('#6d4a2a', 0.8); armColF = '#6d4a2a'; }
    if (isMonk && C.id === 'byzantium') { armColB = sh('#4d3b63', 0.8); armColF = '#4d3b63'; }
    if (role === 'manatarms') { armColB = C.mail; armColF = C.mail; }
    if (role === 'peasant' || role === 'archer' || role === 'crossbow') armColB = sh(sh(L, 0.9), 0.82);

    if (drawBackArm) {
      drawArm(c, sB, hB, armColB, 4.1);
      if (role === 'archer') {
        var pulling = (act === 'attack' && f <= 3) || (act === 'bowdraw');
        drawBow(c, C, hB, pulling ? hF[0] : 0, 0, (act === 'attack') ? p.draw : 0, pulling ? hF[1] : 0, act === 'attack' && f <= 3);
      } else if (role === 'spearman') {
        shield(c, C, hB[0] + 2.6, hB[1] - 1.2, 0.78, 0.06);
      } else if (role === 'manatarms') {
        drawShieldTri(c, C, hF, hB, p, act);
      }
    }

    // drum body sits between the arms (Ottoman war drummer)
    if (isDrum) {
      var dx0 = hx + 5.2, dy0 = hy - 1.8;
      ell(c, dx0, dy0, 6.8, 8.2, 0.08, M, D, 1.2);
      ell(c, dx0 + 0.8, dy0 - 5.4, 6.4, 2.4, 0.08, L, C.woodD, 1.0);
      ell(c, dx0 + 0.8, dy0 + 5.8, 6.2, 2.3, 0.08, sh(M, 0.7), C.woodD, 1.0);
      c.strokeStyle = T; c.lineWidth = 1.1; c.beginPath(); c.moveTo(dx0 - 6.2, dy0 - 2.2); c.lineTo(dx0 + 6.8, dy0 - 1.4); c.moveTo(dx0 - 6.2, dy0 + 2.4); c.lineTo(dx0 + 6.8, dy0 + 3.0); c.stroke();
      line(c, hx - 4.0, shy + 2.0, dx0 - 5.6, dy0 - 4.6, C.rope, 1.4);
      line(c, sF[0], sF[1] + 1, dx0 + 5.0, dy0 - 4.8, C.rope, 1.4);
    }

    // ----- front arm and weapon -----
    drawArm(c, sF, hF, armColF, 4.3);
    if (role === 'peasant') {
      if (act !== 'harvest') {
        drawTool(c, hF, p.wpn, C, act === 'work' ? 'hammer' : 'hoe');
      } else if (f < 4) {
        // sickle in the hand while stooping
        drawTool(c, hF, Math.min(2.4, p.wpn + 1.9), C, 'hoe');
      }
    } else if (role === 'spearman') {
      drawSpear(c, hF, p.wpn, C, 54, true);
    } else if (role === 'archer') {
      // nothing in the string hand (arrows come from the quiver)
    } else if (role === 'crossbow') {
      var mx = (hF[0] + hB[0]) / 2 + 1.6, my = (hF[1] + hB[1]) / 2 - 1.4;
      if (act === 'idle' || act === 'walk' || act === 'carry' || act === 'hurt' || act === 'die') { mx = hF[0] + 1.0; my = hF[1] - 1.0; }
      drawCrossbow(c, C, [mx, my], p.wpn, !(act === 'attack' && f >= 3));
    } else if (role === 'manatarms') {
      drawSword(c, hF, p.wpn, C);
    } else if (isHerald) {
      drawBanner(c, C, hF, p.wpn, f * 0.55, true);
    } else if (isMonk) {
      var dxs = Math.sin(p.wpn), dys = -Math.cos(p.wpn), sl = 40;
      var stx = hF[0] + dxs * sl * 0.72, sty = hF[1] + dys * sl * 0.72;
      line(c, hF[0] - dxs * 9, hF[1] - dys * 9, stx, sty, C.woodD, 2.4);
      line(c, hF[0] - dxs * 8, hF[1] - dys * 8 - 0.6, stx, sty - 0.6, C.woodL, 1.0);
      // gold cross head
      line(c, stx - dxs * 5, sty - dys * 5, stx + dxs * 2.6, sty + dys * 2.6, C.gold, 2.2);
      line(c, stx - dys * 4.4 - dxs * 1.2, sty + dxs * 4.4 - dys * 1.2, stx + dys * 4.4 - dxs * 1.2, sty - dxs * 4.4 - dys * 1.2, C.gold, 2.0);
      circ(c, stx - dxs * 1.2, sty - dys * 1.2, 1.6, C.goldD);
      // hanging cross
      line(c, hF[0] + 2.0, hF[1] + 0.5, hF[0] + 3.0, hF[1] + 7.0, C.rope, 1.0);
      line(c, hF[0] + 3.0, hF[1] + 7.2, hF[0] + 3.2, hF[1] + 11.6, C.gold, 1.6);
      line(c, hF[0] + 1.6, hF[1] + 8.6, hF[0] + 4.8, hF[1] + 8.6, C.gold, 1.4);
    } else if (isDrum) {
      // mallets from both hands toward the drum head
      var tx1 = hx + 4.6, ty1 = hy - 5.2, tx2 = hx + 6.2, ty2 = hy - 4.4;
      line(c, hB[0], hB[1], tx1 - 1.5, ty1 + 1.5, C.woodL, 1.5); circ(c, tx1, ty1, 1.7, L, C.woodD, 0.6);
      line(c, hF[0], hF[1], tx2 + 1.5, ty2 + 1.5, C.woodL, 1.5); circ(c, tx2, ty2, 1.7, L, C.woodD, 0.6);
    }

    if (act === 'die') c.restore();
  }
  function ax0(alx) { return alx * 13.0; }

  K.drawFoot = drawFoot;
})(window.CC = window.CC || {});
