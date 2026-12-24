/* Crown & Coin - art_units_poses.js
 * Owner: hand-posed frame tables (idle, walk, attack, work, harvest, carry,
 * hurt, die) and the limb, weapon, banner and shield props used to draw them.
 * Companion to js/art_units.js (CC.unitArtKit); no image files.
 */
(function (CC) {
  'use strict';
  var K = CC.unitArtKit, sh = K.sh, circ = K.circ, ell = K.ell, line = K.line, poly = K.poly, rect = K.rect;
  var shield = K.shield, emblem = K.emblem;
  // ---------- poses ----------
  // Angles: limbs hang straight down at 0, positive swings forward (+x), PI is straight up.
  // wpn: tool/weapon angle measured clockwise from straight up. draw: bow string pull 0..1.
  var STAND = { bob: 0, hip: 0, lean: 0.02, shift: 0, legF: 0.10, kneeF: 0.10, legB: -0.12, kneeB: 0.14, armF: 0.35, elbF: 0.45, armB: 0.25, elbB: 0.5, wpn: 0.1, head: 0, rot: 0, lift: 0, draw: 0 };

  var LOCO = {
    idle: { bob: [0, 0.9, 0.4, -0.3], lean: [0.02, 0.035, 0.02, 0.0], shift: [0, 0.35, 0.6, 0.25], legF: [0.08, 0.09, 0.06, 0.07], kneeF: [0.12, 0.13, 0.11, 0.12], legB: [-0.09, -0.10, -0.07, -0.08], kneeB: [0.16, 0.17, 0.15, 0.16], head: [0, 0.05, 0, -0.05] },
    walk: { bob: [1.1, 0.3, -1.1, 1.1, 0.3, -1.1], lean: [0.14, 0.15, 0.13, 0.14, 0.15, 0.13], shift: [0.6, 0.2, -0.3, 0.6, 0.2, -0.3], legF: [0.62, 0.32, 0.02, -0.50, -0.34, 0.10], kneeF: [0.06, 0.28, 0.20, 0.42, 0.88, 1.00], legB: [-0.50, -0.34, 0.10, 0.62, 0.32, 0.02], kneeB: [0.42, 0.88, 1.00, 0.06, 0.28, 0.20], head: [0.02, 0, -0.02, 0.02, 0, -0.02] },
    carry: { bob: [1.0, 0.4, -0.9, 1.0, 0.4, -0.9], lean: [-0.03, -0.01, -0.04, -0.03, -0.01, -0.04], shift: [0.5, 0.2, -0.2, 0.5, 0.2, -0.2], legF: [0.50, 0.26, 0.0, -0.42, -0.28, 0.08], kneeF: [0.10, 0.32, 0.25, 0.45, 0.88, 0.98], legB: [-0.42, -0.28, 0.08, 0.50, 0.26, 0.0], kneeB: [0.45, 0.88, 0.98, 0.10, 0.32, 0.25], head: [0.02, 0, -0.02, 0.02, 0, -0.02] },
    hurt: { bob: [1.2, 0.3], lean: [-0.28, -0.06], shift: [-1.6, -0.5], head: [-0.25, -0.05], legF: [0.28, 0.16], kneeF: [0.3, 0.2], legB: [-0.30, -0.14], kneeB: [0.45, 0.2] },
    die: { rot: [0.06, 0.38, 0.85, 1.35, 1.50, 1.52], lift: [0, 0, 1, 3, 4.5, 4.5], bob: [2.5, 1.5, 0, 0, 0, 0], lean: [0.35, 0.2, 0.05, 0, 0, 0], shift: [0.5, 1.5, 2.5, 3, 3, 3], legF: [0.55, 0.5, 0.42, 0.32, 0.25, 0.22], kneeF: [0.5, 0.4, 0.3, 0.2, 0.15, 0.12], legB: [-0.2, -0.3, -0.3, -0.25, -0.2, -0.18], kneeB: [0.9, 0.7, 0.5, 0.35, 0.3, 0.28], head: [0.2, 0.2, 0.1, 0, -0.1, -0.1] }
  };

  // Attack tables: 8 frames each.
  // 0-2 wind-up / draw, 3-4 strike or release, 5-7 recovery back toward idle.
  var T_ATK = {
    chop: { // villager tool / monk staff overhead strike
      bob: [-0.2, -0.6, -1.0, 0.1, 1.3, 1.0, 0.5, 0.0], lean: [-0.05, -0.12, -0.24, 0.02, 0.40, 0.34, 0.20, 0.06], shift: [-0.4, -0.9, -1.5, -0.3, 2.2, 1.8, 1.0, 0.3],
      legF: [0.14, 0.12, 0.10, 0.24, 0.52, 0.46, 0.36, 0.18], kneeF: [0.12, 0.10, 0.10, 0.18, 0.42, 0.36, 0.28, 0.16], legB: [-0.18, -0.22, -0.28, -0.34, -0.46, -0.42, -0.36, -0.24], kneeB: [0.20, 0.26, 0.30, 0.24, 0.20, 0.20, 0.24, 0.24],
      armF: [1.95, 2.65, 3.05, 2.25, 0.70, 0.62, 0.56, 0.50], elbF: [0.90, 0.60, 0.32, 0.28, 0.20, 0.30, 0.45, 0.60], armB: [1.35, 2.20, 2.72, 1.90, 0.60, 0.52, 0.42, 0.30], elbB: [0.80, 0.60, 0.40, 0.35, 0.30, 0.40, 0.50, 0.50],
      wpn: [-0.40, -0.80, -1.02, -0.30, 2.50, 2.30, 1.60, 0.50], head: [0.05, 0.04, 0.06, 0.04, 0.12, 0.10, 0.06, 0.02]
    },
    thrust: { // spearman: coil back, hard thrust, hold, recover
      bob: [-0.2, -0.5, -0.7, 0.0, 0.9, 0.8, 0.4, 0.1], lean: [-0.06, -0.12, -0.16, 0.02, 0.26, 0.24, 0.14, 0.06], shift: [-0.6, -1.3, -1.9, -0.4, 2.3, 2.0, 1.1, 0.3],
      legF: [0.16, 0.15, 0.16, 0.28, 0.54, 0.50, 0.40, 0.24], kneeF: [0.14, 0.13, 0.14, 0.20, 0.42, 0.38, 0.30, 0.20], legB: [-0.24, -0.30, -0.34, -0.40, -0.50, -0.48, -0.40, -0.30], kneeB: [0.28, 0.34, 0.38, 0.26, 0.20, 0.22, 0.28, 0.30],
      armF: [-0.10, -0.40, -0.60, 0.30, 1.45, 1.30, 0.95, 0.60], elbF: [1.40, 1.70, 1.80, 0.90, 0.06, 0.16, 0.50, 0.90], armB: [0.80, 1.00, 1.05, 1.15, 1.45, 1.35, 1.10, 0.85], elbB: [0.90, 1.00, 1.05, 0.70, 0.12, 0.25, 0.55, 0.85],
      wpn: [1.42, 1.34, 1.30, 1.44, 1.57, 1.57, 1.53, 1.48], head: [0.02, 0.00, 0.00, 0.03, 0.08, 0.07, 0.04, 0.02]
    },
    slash: { // man-at-arms sword: high guard, big chop, follow-through, settle
      bob: [-0.1, -0.5, -0.8, -0.9, 0.4, 1.2, 0.7, 0.2], lean: [-0.04, -0.10, -0.16, -0.20, 0.22, 0.42, 0.30, 0.12], shift: [-0.3, -0.8, -1.2, -1.4, 0.6, 2.2, 1.4, 0.5],
      legF: [0.14, 0.13, 0.12, 0.12, 0.30, 0.56, 0.46, 0.26], kneeF: [0.12, 0.12, 0.12, 0.12, 0.22, 0.44, 0.34, 0.20], legB: [-0.18, -0.22, -0.26, -0.28, -0.34, -0.46, -0.40, -0.28], kneeB: [0.20, 0.24, 0.28, 0.30, 0.24, 0.22, 0.24, 0.26],
      armF: [1.80, 2.60, 2.95, 3.05, 2.00, 0.75, 0.60, 0.50], elbF: [0.90, 0.65, 0.40, 0.28, 0.20, 0.20, 0.35, 0.55], armB: [0.90, 0.75, 0.65, 0.60, 0.80, 1.15, 1.15, 1.00], elbB: [1.10, 1.15, 1.20, 1.20, 1.05, 0.90, 0.95, 1.05],
      wpn: [-0.60, -1.10, -1.40, -1.50, 0.10, 1.25, 1.15, 0.60], head: [0.00, 0.00, 0.00, 0.02, 0.08, 0.12, 0.08, 0.03]
    },
    bow: { // archer: reach, nock, half draw, full draw, loose, recoil, recover
      bob: [0.0, -0.2, -0.35, -0.4, 0.35, 0.15, 0.05, 0.0], lean: [-0.03, -0.05, -0.07, -0.09, 0.07, 0.04, 0.02, 0.01], shift: [0.0, -0.2, -0.4, -0.5, -0.9, -0.5, -0.2, 0.0],
      legF: [0.16, 0.16, 0.16, 0.16, 0.26, 0.22, 0.18, 0.14], kneeF: [0.12, 0.12, 0.12, 0.12, 0.20, 0.17, 0.14, 0.12], legB: [-0.20, -0.21, -0.22, -0.24, -0.31, -0.27, -0.23, -0.20], kneeB: [0.16, 0.17, 0.18, 0.20, 0.20, 0.18, 0.17, 0.16],
      armF: [0.90, 0.55, 0.25, 0.05, -0.55, -0.45, -0.10, 0.20], elbF: [1.30, 1.80, 2.15, 2.35, 1.60, 1.10, 0.75, 0.60], armB: [1.10, 1.35, 1.45, 1.50, 1.50, 1.40, 1.15, 1.00], elbB: [0.40, 0.20, 0.08, 0.02, 0.00, 0.10, 0.20, 0.35],
      draw: [0.0, 0.4, 0.8, 1.0, 0.0, 0.0, 0.0, 0.0], head: [0.0, 0.01, 0.02, 0.02, 0.04, 0.02, 0.0, 0.0]
    },
    xbow: { // crossbowman: raise, shoulder, aim, hold, loose, recoil, lower
      bob: [0.0, -0.1, -0.2, -0.2, 0.4, 0.3, 0.1, 0.0], lean: [0.00, 0.02, 0.04, 0.04, -0.10, -0.05, 0.00, 0.01], shift: [0.0, 0.1, 0.25, 0.3, -1.2, -0.7, -0.2, 0.0],
      legF: [0.14, 0.14, 0.14, 0.14, 0.22, 0.20, 0.16, 0.12], kneeF: [0.12, 0.12, 0.12, 0.12, 0.20, 0.18, 0.14, 0.12], legB: [-0.20, -0.21, -0.22, -0.22, -0.28, -0.25, -0.21, -0.18], kneeB: [0.16, 0.17, 0.18, 0.18, 0.18, 0.17, 0.16, 0.16],
      armF: [0.90, 1.20, 1.38, 1.40, 1.30, 1.18, 0.95, 0.70], elbF: [0.90, 0.55, 0.30, 0.25, 0.35, 0.50, 0.70, 0.85], armB: [1.00, 1.30, 1.48, 1.50, 1.42, 1.30, 1.10, 0.90], elbB: [0.50, 0.25, 0.12, 0.10, 0.22, 0.36, 0.50, 0.60],
      wpn: [1.05, 1.30, 1.46, 1.48, 1.42, 1.32, 1.20, 1.05], head: [0.0, 0.02, 0.04, 0.04, 0.06, 0.03, 0.01, 0.0]
    },
    herald: { // support herald: raise the banner and wave the line on
      bob: [0.0, -0.4, -0.8, -1.0, -0.6, -0.4, -0.1, 0.0], lean: [0.00, -0.04, -0.09, -0.12, -0.05, -0.02, 0.03, 0.02], shift: [0.0, -0.2, -0.4, -0.5, -0.2, -0.1, 0.0, 0.0],
      legF: [0.12, 0.12, 0.14, 0.16, 0.20, 0.16, 0.12, 0.10], kneeF: [0.12, 0.12, 0.14, 0.16, 0.18, 0.14, 0.12, 0.12], legB: [-0.18, -0.20, -0.22, -0.24, -0.24, -0.20, -0.18, -0.16], kneeB: [0.18, 0.20, 0.22, 0.22, 0.22, 0.18, 0.18, 0.16],
      armF: [0.70, 1.30, 1.85, 2.20, 2.35, 1.60, 1.00, 0.75], elbF: [0.95, 0.75, 0.50, 0.30, 0.22, 0.50, 0.80, 0.90], armB: [0.15, 0.00, -0.20, -0.35, -0.25, -0.05, 0.05, 0.10], elbB: [0.45, 0.40, 0.40, 0.50, 0.50, 0.45, 0.42, 0.40],
      wpn: [0.04, -0.12, -0.24, -0.30, -0.16, -0.06, 0.00, 0.04], head: [0.00, -0.06, -0.10, -0.12, -0.08, -0.04, 0.00, 0.00]
    },
    drum: { // war drummer beating the drum (also used for idle / walk / work)
      bob: [0.2, 0.5, 0.2, 0.5, 0.2, 0.5, 0.25, 0.45], lean: [0.05, 0.03, 0.05, 0.03, 0.05, 0.03, 0.04, 0.03], shift: [0, 0.2, 0, 0.2, 0, 0.2, 0, 0.2],
      legF: [0.12, 0.12, 0.12, 0.12, 0.12, 0.12, 0.12, 0.12], kneeF: [0.12, 0.12, 0.12, 0.12, 0.12, 0.12, 0.12, 0.12], legB: [-0.14, -0.14, -0.14, -0.14, -0.14, -0.14, -0.14, -0.14], kneeB: [0.16, 0.16, 0.16, 0.16, 0.16, 0.16, 0.16, 0.16],
      armF: [1.15, 1.5, 1.2, 1.55, 1.15, 1.5, 1.25, 1.6], elbF: [1.25, 1.55, 1.3, 1.6, 1.25, 1.55, 1.35, 1.65], armB: [1.5, 1.15, 1.55, 1.2, 1.5, 1.15, 1.6, 1.2], elbB: [1.6, 1.3, 1.6, 1.3, 1.6, 1.3, 1.7, 1.35], wpn: [0.6, 0.4, 0.6, 0.4, 0.6, 0.4, 0.55, 0.45], head: [0, 0, 0, 0, 0, 0, 0, 0]
    }
  };

  var T_WORK = { // hammering / sawing loop
    bob: [-0.2, -0.6, -0.9, 0.7, 0.95, 0.2], lean: [0.08, 0.02, -0.05, 0.30, 0.38, 0.20], shift: [0, -0.3, -0.5, 0.8, 1.2, 0.5],
    legF: [0.2, 0.2, 0.2, 0.36, 0.42, 0.3], kneeF: [0.16, 0.16, 0.16, 0.3, 0.36, 0.24], legB: [-0.2, -0.22, -0.24, -0.32, -0.38, -0.3], kneeB: [0.22, 0.26, 0.3, 0.22, 0.22, 0.26],
    armF: [1.7, 2.5, 2.9, 1.1, 0.85, 1.3], elbF: [1.2, 0.9, 0.5, 0.2, 0.3, 0.8], armB: [0.9, 1.0, 1.1, 0.9, 0.8, 0.9], elbB: [0.8, 0.8, 0.7, 0.7, 0.7, 0.7],
    wpn: [-0.4, -0.6, -0.8, 1.4, 2.1, 1.2], head: [0.1, 0.05, 0.0, 0.12, 0.16, 0.1]
  };

  var T_HARV = { // bend, reach, take, lift, stand with the load
    bob: [1.5, 3.5, 5.5, 6.2, 5.5, 2.8, 0.5, 0.8], hip: [0, 1, 2, 2, 2, 1, 0, 0], lean: [0.30, 0.62, 0.88, 0.94, 0.82, 0.45, 0.12, 0.18], shift: [0, 0.4, 0.9, 1.0, 0.8, 0.4, 0, 0],
    legF: [0.2, 0.34, 0.5, 0.55, 0.5, 0.36, 0.2, 0.18], kneeF: [0.2, 0.46, 0.78, 0.84, 0.7, 0.4, 0.2, 0.18], legB: [-0.2, -0.3, -0.4, -0.45, -0.4, -0.3, -0.2, -0.2], kneeB: [0.2, 0.46, 0.78, 0.84, 0.7, 0.4, 0.2, 0.2],
    armF: [0.55, 0.7, 0.85, 0.9, 0.75, 0.5, 0.8, 1.05], elbF: [0.5, 0.4, 0.3, 0.3, 0.5, 0.95, 1.2, 1.3], armB: [0.2, 0.5, 0.8, 0.9, 0.75, 0.5, 0.65, 0.9], elbB: [0.6, 0.5, 0.4, 0.4, 0.6, 1.0, 1.2, 1.1],
    wpn: [-0.2, -0.1, 0.1, 0.1, 0.0, -0.1, -0.2, -0.2], head: [0.1, 0.22, 0.32, 0.34, 0.26, 0.1, 0, 0.02]
  };

  function idleArms(role, C) {
    if (role === 'peasant') return { armF: 0.5, elbF: 0.85, armB: 0.12, elbB: 0.45, wpn: 0.10 };
    if (role === 'spearman') return { armF: 0.45, elbF: 1.25, armB: 0.62, elbB: 1.2, wpn: 0.04 };
    if (role === 'archer') return { armF: 0.28, elbF: 0.6, armB: 0.7, elbB: 0.5, wpn: 0.06 };
    if (role === 'crossbow') return { armF: 0.55, elbF: 1.0, armB: 0.48, elbB: 1.0, wpn: 0.95 };
    if (role === 'manatarms') return { armF: 0.42, elbF: 0.7, armB: 0.85, elbB: 1.15, wpn: -0.28 };
    if (C.kind === 'herald') return { armF: 0.5, elbF: 0.95, armB: 0.1, elbB: 0.4, wpn: 0.04 };
    if (C.kind === 'monk') return { armF: 0.5, elbF: 0.9, armB: 0.1, elbB: 0.4, wpn: 0.03 };
    return { armF: 1.05, elbF: 1.4, armB: 1.0, elbB: 1.4, wpn: 0.6 };
  }

  function poseFor(role, C, cls, act, f) {
    var p = {}, k, tbl;
    for (k in STAND) p[k] = STAND[k];
    if (act === 'attack') tbl = T_ATK[cls] || T_ATK.chop;
    else if (act === 'work') tbl = T_WORK;
    else if (act === 'harvest') tbl = T_HARV;
    else tbl = LOCO[act] || LOCO.idle;
    for (k in tbl) p[k] = tbl[k][f];
    var ia = idleArms(role, C);
    if (act === 'idle') {
      p.draw = 0;
      if (role === 'support' && C.kind === 'drummer') {
        var d = T_ATK.drum, dj = f & 7;
        p.armF = d.armF[dj]; p.elbF = d.elbF[dj]; p.armB = d.armB[dj]; p.elbB = d.elbB[dj]; p.wpn = 0.6;
      } else {
        p.armF = ia.armF + (f === 1 ? 0.04 : f === 3 ? -0.03 : 0);
        p.elbF = ia.elbF + (f === 1 ? 0.05 : 0);
        p.armB = ia.armB + (f === 2 ? 0.04 : 0);
        p.elbB = ia.elbB + (f === 2 ? -0.03 : 0);
        p.wpn = ia.wpn + (f === 2 ? 0.03 : 0);
      }
    } else if (act === 'walk') {
      p.armF = ia.armF + p.legF * 0.05; p.elbF = ia.elbF;
      p.armB = ia.armB - p.legF * 0.16; p.elbB = ia.elbB + Math.max(0, -p.legF) * 0.2;
      p.wpn = ia.wpn + (role === 'spearman' ? 0.10 : 0); p.draw = 0;
      if (role === 'support' && C.kind === 'drummer') { var d2 = T_ATK.drum; p.armF = d2.armF[f]; p.elbF = d2.elbF[f]; p.armB = d2.armB[f]; p.elbB = d2.elbB[f]; p.wpn = 0.6; }
    } else if (act === 'carry') {
      if (role === 'peasant' || (role === 'support' && C.kind !== 'drummer')) { p.armF = 1.08; p.elbF = 1.0; p.armB = 0.98; p.elbB = 1.1; p.wpn = 0.2; }
      else { p.armF = ia.armF + p.legF * 0.05; p.elbF = ia.elbF; p.armB = ia.armB - p.legF * 0.12; p.elbB = ia.elbB; p.wpn = ia.wpn + (role === 'spearman' ? 0.1 : 0); }
      p.draw = 0;
    } else if (act === 'hurt') {
      p.armF = ia.armF - 0.55 + f * 0.2; p.elbF = ia.elbF + 0.5; p.armB = ia.armB + 0.75 - f * 0.25; p.elbB = ia.elbB + 0.3; p.wpn = ia.wpn - 0.35 + f * 0.2; p.draw = 0;
    } else if (act === 'die') {
      p.armF = ia.armF + 0.25 * f / 5; p.elbF = ia.elbF + 0.3; p.armB = ia.armB - 0.6 * f / 5; p.elbB = ia.elbB;
      p.wpn = (role === 'manatarms' || role === 'peasant' || role === 'support') ? 1.3 : ia.wpn + 0.5 * f / 5; p.draw = 0;
    } else if (act === 'work' && role === 'support') {
      if (C.kind === 'drummer') { var d3 = T_ATK.drum; p.armF = d3.armF[f]; p.elbF = d3.elbF[f]; p.armB = d3.armB[f]; p.elbB = d3.elbB[f]; p.wpn = 0.6; }
      else if (C.kind === 'monk') { p.armF = [0.7, 1.2, 1.75, 1.5, 1.1, 0.7][f]; p.elbF = [0.6, 0.4, 0.25, 0.4, 0.6, 0.8][f]; p.armB = 0.15; p.elbB = 0.5; p.wpn = 0.03; p.lean = [0.04, 0.02, 0, 0.02, 0.04, 0.04][f]; p.bob = [0, -0.3, -0.5, -0.3, 0, 0.2][f]; }
    } else if (act === 'harvest' && role === 'support' && C.kind === 'drummer') {
      var d4 = T_ATK.drum; p.armF = d4.armF[f % 6]; p.elbF = d4.elbF[f % 6]; p.armB = d4.armB[f % 6]; p.elbB = d4.elbB[f % 6]; p.wpn = 0.6;
    }
    return p;
  }

  // ---------- limb helpers ----------
  function hand(s, a, e) {
    var ex = s[0] + Math.sin(a) * 7, ey = s[1] + Math.cos(a) * 7;
    return [ex + Math.sin(a + e) * 7, ey + Math.cos(a + e) * 7, ex, ey];
  }
  function drawLeg(c, x, y, a1, bend, l1, l2, w, col, boot) {
    var a2 = a1 - bend;
    var kx = x + Math.sin(a1) * l1, ky = y + Math.cos(a1) * l1;
    var fx = kx + Math.sin(a2) * l2, fy = ky + Math.cos(a2) * l2;
    c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(x, y); c.lineTo(kx, ky); c.lineTo(fx, fy); c.stroke();
    c.strokeStyle = boot; c.lineWidth = w * 0.95;
    c.beginPath(); c.moveTo(fx, fy); c.lineTo(fx + 3.8, fy + 0.5); c.stroke();
    return [fx, fy];
  }
  function drawArm(c, s, h, col, w) {
    c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(s[0], s[1]); c.lineTo(h[2], h[3]); c.lineTo(h[0], h[1]); c.stroke();
    circ(c, h[0], h[1], w * 0.62, '#e9c59b', 'rgba(80,45,20,.55)', 0.7);
  }

  // ---------- weapons and props (h = hand [x, y]) ----------
  function drawSpear(c, h, ang, C, len, pennon) {
    var dx = Math.sin(ang), dy = -Math.cos(ang), px = Math.cos(ang), py = Math.sin(ang), i;
    var bx = h[0] - dx * len * 0.34, by = h[1] - dy * len * 0.34, tx = h[0] + dx * len * 0.66, ty = h[1] + dy * len * 0.66;
    line(c, bx, by, tx, ty, C.woodD, 2.6);
    line(c, bx + 0.4, by - 0.4, tx, ty - 0.6, C.woodL, 1.2);
    // leaf head
    var hx0 = tx - dx * 1.0, hy0 = ty - dy * 1.0, hx1 = tx + dx * 8.5, hy1 = ty + dy * 8.5;
    poly(c, [[hx0 + px * 2.6, hy0 + py * 2.6], [hx0 + dx * 1.6, hy0 + dy * 1.6], [hx1, hy1], [hx0 - px * 2.6, hy0 - py * 2.6], [hx0 - dx * 1.6, hy0 - dy * 1.6]], C.steelL, C.steelD, 0.8);
    line(c, hx0 + dx * 2, hy0 + dy * 2, hx1 - dx * 1.5, hy1 - dy * 1.5, C.steelD, 0.7);
    if (pennon) {
      var qx = tx - dx * 7, qy = ty - dy * 7;
      poly(c, [[qx, qy], [qx - px * 7.5 - dy * 2, qy - py * 7.5 + dx * 2 + 2.5], [qx - px * 7.5 - dy * 6.5, qy - py * 7.5 + dx * 6.5 + 2.0], [qx - dx * 5.5, qy - dy * 5.5]], C.main, C.dark, 0.8);
      line(c, qx - px * 4.5 - dy * 2.6, qy - py * 4.5 + dx * 2.6 + 1.0, qx - px * 4.5 - dy * 4.6, qy - py * 4.5 + dx * 4.6 + 1.0, C.trim, 1.2);
    }
    circ(c, bx, by, 1.5, C.steelD);
  }

  function drawTool(c, h, ang, C, kind) {
    var dx = Math.sin(ang), dy = -Math.cos(ang), px = Math.cos(ang), py = Math.sin(ang);
    var bx = h[0] - dx * 6, by = h[1] - dy * 6, tx = h[0] + dx * 21, ty = h[1] + dy * 21;
    line(c, bx, by, tx, ty, C.woodD, 2.4);
    line(c, bx + 0.4, by - 0.4, tx - dx, ty - dy, C.woodL, 1.1);
    if (kind === 'hoe') {
      poly(c, [[tx - px * 0.8, ty - py * 0.8], [tx + px * 6.4 + dx * 1.2, ty + py * 6.4 + dy * 1.2], [tx + px * 6.6 + dx * 4.0, ty + py * 6.6 + dy * 4.0], [tx + px * 0.4 + dx * 3.0, ty + py * 0.4 + dy * 3.0]], C.steel, C.steelD, 0.9);
      line(c, tx + px * 1.0 + dx * 1.2, ty + py * 1.0 + dy * 1.2, tx + px * 5.4 + dx * 2.6, ty + py * 5.4 + dy * 2.6, C.steelL, 0.9);
    } else if (kind === 'axe') {
      poly(c, [[tx, ty], [tx + px * 6.5 - dx * 3.5, ty + py * 6.5 - dy * 3.5], [tx + px * 7.0 + dx * 3.0, ty + py * 7.0 + dy * 3.0], [tx + px * 0.5 + dx * 1.5, ty + py * 0.5 + dy * 1.5]], C.steel, C.steelD, 0.9);
      line(c, tx + px * 5.6 - dx * 1.4, ty + py * 5.6 - dy * 1.4, tx + px * 6.2 + dx * 1.2, ty + py * 6.2 + dy * 1.2, C.steelL, 0.9);
    } else { // hammer / mallet
      rect(c, tx - px * 3.4 - 2.2 * Math.abs(dx), ty - py * 3.4 - 2.2, 6.8 * Math.abs(dx) + 4.4, 6.8 * Math.abs(py) + 4.4, C.ironL, C.iron, 0.9);
      circ(c, tx + 0.6, ty - 0.6, 2.2, C.steelL, C.iron, 0.8);
    }
  }

  function drawSword(c, h, ang, C) {
    var a = ang - Math.PI / 2; // canvas rotation: 0 points along +x
    c.save(); c.translate(h[0], h[1]); c.rotate(a);
    rect(c, -4.4, -1.2, 4.0, 2.4, C.leatherD);           // grip
    circ(c, -4.8, 0, 1.6, C.trim, C.goldD, 0.7);          // pommel
    rect(c, -0.8, -4.4, 2.0, 8.8, C.trim, C.goldD, 0.7);  // crossguard
    poly(c, [[1.2, -1.9], [15.5, -1.2], [19.5, 0], [15.5, 1.2], [1.2, 1.9]], C.steelL, C.steelD, 0.9);
    line(c, 2.2, -0.5, 15.5, -0.2, '#ffffff', 0.9);
    c.restore();
  }

  function drawBow(c, C, h, tipX, tipY, pull, pullY, arrow) {
    var L = C.S.longbow ? 13.5 : 11.5;
    var top = [h[0] + 1.6, h[1] - L], bot = [h[0] + 1.6, h[1] + L];
    // bow stave bulging forward
    c.strokeStyle = '#5d3c1e'; c.lineWidth = 2.8; c.lineCap = 'round';
    c.beginPath(); c.moveTo(top[0], top[1]); c.quadraticCurveTo(h[0] + 9.5, h[1], bot[0], bot[1]); c.stroke();
    c.strokeStyle = C.woodL; c.lineWidth = 1.1;
    c.beginPath(); c.moveTo(top[0] + 0.5, top[1] + 2); c.quadraticCurveTo(h[0] + 10.2, h[1], bot[0] + 0.5, bot[1] - 2); c.stroke();
    // horn tips
    circ(c, top[0], top[1], 1.5, C.trim); circ(c, bot[0], bot[1], 1.5, C.trim);
    // grip wrap
    rect(c, h[0] - 0.6, h[1] - 2.6, 4.0, 5.2, C.leatherD);
    // string
    c.strokeStyle = 'rgba(245,240,225,.95)'; c.lineWidth = 1.0; c.lineCap = 'round';
    c.beginPath(); c.moveTo(top[0], top[1]);
    if (pull > 0.02) { c.lineTo(tipX, Math.max(top[1] + 1.5, Math.min(bot[1] - 1.5, pullY))); }
    c.lineTo(bot[0], bot[1]); c.stroke();
    if (arrow && pull > 0.02) {
      var ax = Math.max(top[1] + 1.5, Math.min(bot[1] - 1.5, pullY));
      line(c, tipX, ax, h[0] + 8.5, h[1], '#e6d6b0', 1.3);
      poly(c, [[h[0] + 8.5, h[1] - 1.6], [h[0] + 12.5, h[1]], [h[0] + 8.5, h[1] + 1.6]], C.steelL, C.steelD, 0.6);
    }
  }

  function drawCrossbow(c, C, mid, ang, cocked) {
    // stock along ang (clockwise from up); ang = PI/2 is level forward
    var dx = Math.sin(ang), dy = -Math.cos(ang), px = Math.cos(ang), py = Math.sin(ang);
    var bx = mid[0] - dx * 6, by = mid[1] - dy * 6, tx = mid[0] + dx * 15, ty = mid[1] + dy * 15;
    line(c, bx, by, tx, ty, C.woodD, 3.0);
    line(c, bx + 0.5, by - 0.8, tx - dx, ty - dy - 0.8, C.woodL, 1.2);
    // prod (bow) across the front
    var fx = mid[0] + dx * 11, fy = mid[1] + dy * 11;
    c.strokeStyle = '#3d2a16'; c.lineWidth = 2.6; c.lineCap = 'round';
    c.beginPath(); c.moveTo(fx - px * 9 - dx * 2.5, fy - py * 9 - dy * 2.5); c.quadraticCurveTo(fx + dx * 2.5, fy + dy * 2.5, fx + px * 9 - dx * 2.5, fy + py * 9 - dy * 2.5); c.stroke();
    line(c, fx - px * 7.5 - dx * 2.0, fy - py * 7.5 - dy * 2.0, fx + px * 7.5 - dx * 2.0, fy + py * 7.5 - dy * 2.0, C.steel, 1.0);
    // string + bolt
    if (cocked) {
      line(c, fx - px * 8.6 - dx * 2.4, fy - py * 8.6 - dy * 2.4, bx + dx * 3, by + dy * 3, 'rgba(245,240,225,.9)', 0.9);
      line(c, fx + px * 8.6 - dx * 2.4, fy + py * 8.6 - dy * 2.4, bx + dx * 3, by + dy * 3, 'rgba(245,240,225,.9)', 0.9);
      line(c, bx + dx * 2, by + dy * 2, tx + dx * 3, ty + dy * 3, '#e6d6b0', 1.5);
      poly(c, [[tx + dx * 3 - px * 1.7, ty + dy * 3 - py * 1.7], [tx + dx * 7, ty + dy * 7], [tx + dx * 3 + px * 1.7, ty + dy * 3 + py * 1.7]], C.steelL, C.steelD, 0.7);
    } else {
      line(c, fx - px * 8.6 - dx * 2.4, fy - py * 8.6 - dy * 2.4, fx + px * 8.6 - dx * 2.4, fy + py * 8.6 - dy * 2.4, 'rgba(245,240,225,.9)', 0.9);
    }
  }

  function drawBanner(c, C, h, ang, t, big) { // herald's pole + waving flag
    var dx = Math.sin(ang), dy = -Math.cos(ang), L = big ? 44 : 40;
    var tx = h[0] + dx * L, ty = h[1] + dy * L;
    line(c, h[0] - dx * 3, h[1] - dy * 3, tx, ty, '#3a2413', 2.2);
    line(c, h[0] - dx * 2, h[1] - dy * 2 - 0.5, tx, ty - 0.5, '#8a6534', 0.8);
    circ(c, tx, ty - 1.5, 2.0, C.trim, C.goldD, 0.8);
    var fw = big ? 22 : 19, fh = big ? 14 : 12, w = Math.sin(t * 2.2), w2 = Math.cos(t * 2.2 + 0.8);
    var x0 = tx + 1, y0 = ty + 3;
    c.beginPath();
    c.moveTo(x0, y0);
    c.quadraticCurveTo(x0 + fw * 0.5, y0 + 1.2 * w, x0 + fw, y0 + 1.8 + 1.8 * w);
    c.lineTo(x0 + fw, y0 + fh + 1.8 * w);
    c.quadraticCurveTo(x0 + fw * 0.5, y0 + fh - 1.2 * w, x0, y0 + fh);
    c.closePath();
    c.fillStyle = C.main; c.fill(); c.strokeStyle = C.dark; c.lineWidth = 1.0; c.lineJoin = 'round'; c.stroke();
    // trim bands
    line(c, x0 + 1.5, y0 + 1.4, x0 + 1.5, y0 + fh - 1.4, C.trim, 1.4);
    emblem(c, C.S.emblem, x0 + fw * 0.56, y0 + fh * 0.5 + 0.6 * w, 7, C.trim, C.main);
    // forked tail
    c.fillStyle = C.dark; c.beginPath(); c.moveTo(x0 + fw, y0 + 1.8 + 1.8 * w); c.lineTo(x0 + fw + 4, y0 + 4 + 1.2 * w); c.lineTo(x0 + fw, y0 + 6 + 1.5 * w); c.closePath(); c.fill();
    void w2;
  }

  function drawShieldTri(c, C, hF, hB, p, act) {
    // shield carried on the back arm; held forward in front of the body
    var x = hB[0] + 2.6, y = hB[1] - 1.2;
    var sc = 1.0, rot = 0.08;
    if (act === 'attack') { sc = 1.04; }
    shield(c, C, x, y, sc, rot);
    void hF; void p;
  }
  K.poseFor = poseFor; K.hand = hand; K.drawLeg = drawLeg; K.drawArm = drawArm;
  K.drawSpear = drawSpear; K.drawTool = drawTool; K.drawSword = drawSword; K.drawBow = drawBow;
  K.drawCrossbow = drawCrossbow; K.drawBanner = drawBanner; K.drawShieldTri = drawShieldTri;
})(window.CC = window.CC || {});
