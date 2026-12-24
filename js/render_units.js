/* Crown & Coin - render_units.js
 * Owner: unit animation control and drawing of a single unit: picks the pose
 * for every unit (idle, walk, attack, work, harvest, carry, hurt, die), and
 * draws its aura, shadow, rings, hit marks, routing flag and health bar, plus
 * corpses (a unit that just left the state falls and stays down a moment).
 * Frame selection and draw order only: all artwork is pre-baked in js/art_units*.js
 * (CC.unitArt), so this file only blits frames. Reads game state only; never
 * changes game rules.
 * Combat: an attack starts when the game sets u.flash (the battle tick on the
 * blow). Its length follows the unit's own reload stat, and the 8 baked attack
 * frames are spread with a wind-up / strike / recovery time warp so each role
 * has a readable anticipation, hit and settle. A hit (u.hitT) plays the flinch
 * frames and shoves the sprite back a little.
 * Companions: js/render_units_fx.js (projectiles, particles, markers, rings, ghost)
 * and js/render_units_scene.js (trade cart, whole scene order, CC.art API).
 */
(function (CC) {
  'use strict';
  var A = CC.art, H = A.h, iso = CC.iso, T = CC.T, B = H.B, TAU = Math.PI * 2, U = CC.unitArt;
  var ctx = null;
  function setCtx(c) { ctx = c; }

  function screenDir(f) {
    var cx = Math.cos(f), sy = Math.sin(f);
    return { x: (cx - sy) * 32, y: (cx + sy) * 16 };
  }
  function feetOf(state, x, y) {
    var e = CC.world.elevAt(state.world, x, y);
    return { x: iso.bx(x, y), y: iso.by(x, y, e) };
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  // Unknown or renamed roles draw with the peasant art and stats.
  function artRole(role) { return CC.ROLES && CC.ROLES[role] ? role : 'peasant'; }

  // ---------- animation state (one record per unit id, thrown away with the state) ----------
  var anim = {}, animN = 0;
  var corpses = [];
  var sceneState = null;
  var cartS = { x: 0, y: 0, dir: 1, moving: false, state: null };
  var projMap = new Map(), impacts = [];
  var lastSceneTime = 0;

  // ---------- attack timing ----------
  // Rows of the 8-frame attack sheet are spread over normalized time so the
  // wind-up reads, the strike is quick and the recovery settles back to idle.
  var ATK_WARP = {
    chop:   [0.10, 0.22, 0.38, 0.46, 0.56, 0.68, 0.82, 1.0],
    thrust: [0.08, 0.20, 0.34, 0.42, 0.50, 0.62, 0.78, 1.0],
    slash:  [0.10, 0.24, 0.40, 0.48, 0.58, 0.70, 0.84, 1.0],
    bow:    [0.08, 0.18, 0.30, 0.42, 0.52, 0.64, 0.80, 1.0],
    xbow:   [0.08, 0.18, 0.30, 0.42, 0.52, 0.64, 0.80, 1.0],
    cav:    [0.08, 0.20, 0.34, 0.44, 0.54, 0.66, 0.80, 1.0],
    ram:    [0.12, 0.28, 0.42, 0.52, 0.62, 0.74, 0.86, 1.0],
    treb:   [0.12, 0.26, 0.38, 0.48, 0.58, 0.70, 0.84, 1.0],
    herald: [0.08, 0.20, 0.32, 0.42, 0.54, 0.66, 0.82, 1.0],
    drum:   [0.10, 0.22, 0.38, 0.46, 0.56, 0.68, 0.82, 1.0]
  };
  // Base attack length in seconds of game time; scaled a little by reload.
  var ATK_BASE = { chop: 0.65, thrust: 0.78, slash: 0.82, bow: 0.85, xbow: 0.9, cav: 0.8, ram: 0.95, treb: 1.45, herald: 0.9, drum: 0.8 };
  function atkClass(role, st) {
    if (role === 'support') {
      var k = st && st.supportKind;
      return k === 'drummer' ? 'drum' : k === 'monk' ? 'chop' : 'herald';
    }
    if (role === 'knight' || role === 'horseman') return 'cav';
    if (role === 'peasant') return 'chop';
    if (role === 'spearman') return 'thrust';
    if (role === 'manatarms') return 'slash';
    if (role === 'archer') return 'bow';
    if (role === 'crossbow') return 'xbow';
    if (role === 'ram') return 'ram';
    if (role === 'trebuchet') return 'treb';
    return 'chop';
  }
  function atkDurFor(role, st) {
    var cls = atkClass(role, st);
    var base = ATK_BASE[cls] || 0.7;
    var reload = (st && st.reload) || 1.5;
    return clamp(base * (0.72 + reload * 0.05), 0.55, 1.85);
  }
  // Map normalized attack time u (0..1) to a frame index through the warp row.
  function atkFrame(cls, u, n) {
    var w = ATK_WARP[cls] || ATK_WARP.chop;
    u = clamp(u, 0, 0.9999);
    if (n !== w.length) { var f = Math.floor(u * n); return f < 0 ? 0 : f >= n ? n - 1 : f; }
    for (var i = 0; i < n; i++) if (u < w[i]) return i;
    return n - 1;
  }

  function strideFor(role, st) {
    if (st.cavalry) return 0.9;
    if (role === 'ram') return 0.8;
    if (role === 'trebuchet') return 0.5;
    return 1.15;
  }
  function resetScene(state) {
    for (var k in anim) delete anim[k];
    animN = 0; corpses.length = 0; sceneState = state; projMap.clear(); impacts.length = 0;
    if (CC.renderUnitsFX && CC.renderUnitsFX.reset) CC.renderUnitsFX.reset(state);
  }
  function pruneAnim() {
    var keep = {}, n = 0, id;
    // only drop records that have not been touched for a long time
    for (id in anim) {
      if (anim[id].lastT > (sceneState ? sceneState.time : 0) - 6) { keep[id] = anim[id]; n++; }
    }
    anim = keep; animN = n;
  }

  // Scan the near neighbourhood for a forest / stone tile and for adjacent buildings.
  // Only used to choose a pose; nothing here changes the simulation.
  function scanNear(state, u, a, st) {
    a.nearRes = false; a.nearBuild = false;
    var w = state.world;
    if (!w || st.cavalry || st.siege) return;
    if (u.role !== 'peasant' && u.role !== 'support' && u.role !== 'spearman' && u.role !== 'archer' && u.role !== 'crossbow' && u.role !== 'manatarms') return;
    var tx = Math.floor(u.x), ty = Math.floor(u.y), dx, dy, ix, iy, i;
    for (dy = -1; dy <= 1; dy++) for (dx = -1; dx <= 1; dx++) {
      ix = tx + dx; iy = ty + dy;
      if (ix < 0 || iy < 0 || ix >= w.w || iy >= w.h) continue;
      i = iy * w.w + ix;
      if ((w.tiles[i] === T.FOREST || w.tiles[i] === T.STONE) && w.amt && w.amt[i] > 0) {
        if (Math.abs(ix + 0.5 - u.x) < 1.45 && Math.abs(iy + 0.5 - u.y) < 1.45) { a.nearRes = true; break; }
      }
    }
    var bs = state.buildings;
    for (i = 0; i < bs.length; i++) {
      var b = bs[i];
      if (b.hp <= 0 || b.side !== u.side) continue;
      dx = Math.max(b.x - u.x, 0, u.x - (b.x + b.w));
      dy = Math.max(b.y - u.y, 0, u.y - (b.y + b.h));
      if (dx * dx + dy * dy > 1.45 * 1.45) continue;
      if (u.role === 'peasant' || b.hp < b.maxHp - 0.5) { a.nearBuild = true; break; }
    }
  }

  function getAnim(u, state, st) {
    var a = anim[u.id];
    if (a && a.state !== state) a = null;
    if (!a) {
      a = anim[u.id] = {
        state: state, x: u.x, y: u.y, phase: u.id * 0.37 % 1, move: 0, moving: false, flip: 1,
        seed: (u.id * 0.137) % 1, atkT: 9, atkDur: 0.5, atkCls: 'chop', hurtT: 9, prevFlash: 0, prevHit: 0, lastT: state.time,
        carryT: 0, harvT: 0, workT: 0, checkT: ((u.id * 0.29) % 0.5), nearRes: false, nearBuild: false,
        routing: false, civ: u.civ, role: u.role, action: 'idle', frame: 0,
        vx: 0, vy: 0, dirX: 1, dirY: 0, hasDir: false
      };
      animN++;
      if (animN > 520) pruneAnim();
    }
    return a;
  }

  // Pick the current action + frame without drawing anything.
  function stepAnim(u, state, st, a) {
    var FX = CC.renderUnitsFX;
    var t = state.time;
    var dt = t - a.lastT;
    if (dt < 0 || dt > 1) dt = 0;
    a.lastT = t;
    // ----- facing: follow where the unit walks or aims, with a dead band so it does not flicker ------
    if (u.facing !== undefined) {
      var sd = screenDir(u.facing);
      if (sd.x > 0.16) a.flip = 1; else if (sd.x < -0.16) a.flip = -1;
    }
    // ----- movement -> walk cycle phase (cycles, then x6 frames) ------
    var moved = Math.abs(u.x - a.x) + Math.abs(u.y - a.y);
    if (moved > 0.0007) {
      a.moving = true;
      a.phase += moved / strideFor(u.role, st);
      a.phase -= Math.floor(a.phase);
    } else a.moving = false;
    a.x = u.x; a.y = u.y; a.routing = !!u.routing;
    // ----- attack: every volley / blow sets u.flash for a moment ------
    if (u.flash > a.prevFlash + 0.055) {
      a.atkT = 0; a.atkCls = atkClass(u.role, st); a.atkDur = atkDurFor(u.role, st);
      if (FX && FX.onAttack) FX.onAttack(u, state, a, st);
    }
    a.prevFlash = u.flash || 0;
    // ----- hurt: a fresh hit sets u.hitT ------
    if (u.hitT > a.prevHit + 0.045) {
      a.hurtT = 0;
      if (FX && FX.onHit) FX.onHit(u, state, a, st);
    }
    a.prevHit = u.hitT || 0;
    a.atkT += dt; a.hurtT += dt;
    if (a.carryT > 0) a.carryT = Math.max(0, a.carryT - dt);
    // ----- nearby work / harvest spots (checked a few times a second) ------
    a.checkT -= dt;
    if (a.checkT <= 0) { a.checkT = 0.4 + a.seed * 0.3; scanNear(state, u, a, st); }

    var inCombat = u.targetId != null;
    var act = 'idle', frame = 0, n;
    if (a.atkT < a.atkDur) {
      act = 'attack';
      frame = atkFrame(a.atkCls || 'chop', a.atkT / a.atkDur, U.ACT.attack.n);
      a.harvT = 0;
    } else if (a.hurtT < 0.24) {
      act = 'hurt';
      frame = a.hurtT < 0.115 ? 0 : 1;
      a.harvT = 0;
    } else if (a.moving) {
      var carryAct = (u.role === 'peasant' || (u.role === 'support' && st.supportKind !== 'drummer'));
      act = (carryAct && a.carryT > 0 && !u.routing) ? 'carry' : 'walk';
      n = U.ACT[act].n;
      frame = Math.floor(a.phase * n) % n;
      a.harvT = 0;
    } else if (u.routing) {
      act = 'walk'; frame = 0;
    } else if (a.nearRes && !inCombat && !st.ranged) {
      act = 'harvest';
      a.harvT += dt;
      frame = Math.floor(a.harvT / U.ACT.harvest.dur) % U.ACT.harvest.n;
      if (a.harvT > 0.95 && a.carryT <= 0) a.carryT = 8;
    } else if (a.nearBuild && !inCombat) {
      act = 'work';
      a.workT += dt;
      frame = Math.floor(a.workT / U.ACT.work.dur) % U.ACT.work.n;
      a.harvT = 0;
    } else if (u.role === 'trebuchet' && u.reloadT > 0.75) {
      // winching the arm back down after a shot
      act = 'work';
      frame = Math.floor((t * 5 + a.seed * 6) % U.ACT.work.n);
      a.harvT = 0;
    } else {
      act = 'idle';
      frame = Math.floor((t / U.ACT.idle.dur + a.seed * 4) % U.ACT.idle.n);
      a.harvT = 0;
    }
    // units with no combat and no task keep their work/harvest loop from drifting oddly
    if (act !== 'work' && act !== 'harvest') a.harvT = 0;
    a.action = act; a.frame = frame;
    return a;
  }

  // ---------- one unit ----------
  function drawUnit(u, state, selected) {
    if (u.dead) return;
    var st = CC.unitStatsCached(u.civ, artRole(u.role));
    var p = feetOf(state, u.x, u.y), bx = p.x, by = p.y;
    var a = getAnim(u, state, st);
    stepAnim(u, state, st, a);
    var sheet = U.sheet(u.civ, artRole(u.role));
    var side = H.sideColor(u.side);
    var cav = st.cavalry, siege = st.siege;
    var rr = cav ? 17 : siege ? 19 : 11.5, ry = cav ? 7.4 : siege ? 8 : 5.6;

    // support aura
    if (st.support && !u.routing) iso.groundEllipse(bx, by, st.aura, 'rgba(255,226,140,.42)', 1.3, 'rgba(255,232,150,.06)', [5, 4]);
    // soft shadow under the sprite
    iso.shadow(bx + 2.4, by + 1.0, rr, ry, 0.30);
    // team ring under every unit
    ctx.strokeStyle = side; ctx.lineWidth = 2.1;
    ctx.beginPath(); ctx.ellipse(bx, by + 1, cav ? 16.2 : siege ? 19 : 13.4, cav ? 7.0 : siege ? 8.2 : 6.0, 0, 0, TAU); ctx.stroke();
    // selection: bright double ring plus a facing notch on the ring
    if (selected) {
      ctx.strokeStyle = '#fff6da'; ctx.lineWidth = 2.0;
      ctx.beginPath(); ctx.ellipse(bx, by + 1, rr + 6.8, ry + 3.4, 0, 0, TAU); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,226,140,.72)'; ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.ellipse(bx, by + 1, rr + 10.2, ry + 5.0, 0, 0, TAU); ctx.stroke();
      var d = screenDir(u.facing || 0), dl = Math.sqrt(d.x * d.x + d.y * d.y) || 1;
      var ux = d.x / dl, uy = d.y / dl, nrx = rr + 6.8, nry = ry + 3.4;
      var nx = bx + ux * nrx, ny = by + 1 + uy * nry;
      var tx = -uy, ty = ux;
      ctx.fillStyle = '#fff6da';
      ctx.beginPath();
      ctx.moveTo(nx + ux * 4.6, ny + uy * 3.0);
      ctx.lineTo(nx + tx * 3.4 - ux * 1.6, ny + ty * 2.2 - uy * 1.0);
      ctx.lineTo(nx - tx * 3.4 - ux * 1.6, ny - ty * 2.2 - uy * 1.0);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(40,24,10,.7)'; ctx.lineWidth = 0.8; ctx.stroke();
    }
    if (u.routing) {
      ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 1.6; ctx.setLineDash([4, 3]);
      ctx.beginPath(); ctx.ellipse(bx, by + 1, rr + 4.2, ry + 2.2, 0, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
    }

    // recoil on a hit: the sprite is shoved back briefly while it flinches
    var rec = 0;
    if (a.hurtT < 0.22) rec = Math.sin((1 - a.hurtT / 0.22) * Math.PI) * (siege ? 0 : cav ? 1.3 : 2.4);
    var dx = bx - a.flip * rec, dy = by - rec * 0.25;

    // the baked frame
    U.draw(ctx, sheet, a.action, a.frame, dx, dy, a.flip, 1);

    // weapon glint: a short catch of light on the blade, in idle and during wind-up
    if (!siege) {
      var glintOk = a.action === 'idle' || (a.action === 'attack' && a.frame <= 2) || (a.action === 'hurt');
      if (glintOk && u.role !== 'peasant') {
        var gt = state.time * 1.35 + a.seed * 11, gp = gt - Math.floor(gt);
        if (gp < 0.11) {
          var ga = Math.sin(gp / 0.11 * Math.PI), gs = 2.6 + ga * 2.4;
          var gx = dx + a.flip * (st.ranged ? 15 : 18), gy = dy - (cav ? 40 : st.ranged ? 29 : 31);
          ctx.strokeStyle = 'rgba(255,252,235,' + (ga * 0.9).toFixed(2) + ')'; ctx.lineWidth = 1.2; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(gx - gs, gy); ctx.lineTo(gx + gs, gy); ctx.moveTo(gx, gy - gs); ctx.lineTo(gx, gy + gs); ctx.stroke();
          ctx.lineCap = 'butt';
          ctx.fillStyle = 'rgba(255,246,200,' + (ga * 0.85).toFixed(2) + ')';
          ctx.beginPath(); ctx.moveTo(gx, gy - gs * 0.5); ctx.lineTo(gx + gs * 0.5, gy); ctx.lineTo(gx, gy + gs * 0.5); ctx.lineTo(gx - gs * 0.5, gy); ctx.closePath(); ctx.fill();
        }
      }
    }

    // bright hit flash on the attacker at the moment of the blow
    if (u.flash > 0) {
      var fa2 = Math.min(1, u.flash * 4.5);
      var fx = dx + a.flip * (st.ranged ? 16 : 18), fy = dy - (cav ? 36 : siege ? 30 : st.ranged ? 26 : 24);
      ctx.fillStyle = 'rgba(255,236,150,' + (fa2 * 0.85).toFixed(2) + ')';
      ctx.beginPath();
      var rr2 = 3 + u.flash * 11;
      for (var k = 0; k < 8; k++) { var an = k * Math.PI / 4, rk = (k % 2 ? rr2 * 0.42 : rr2); if (k === 0) ctx.moveTo(fx + Math.cos(an) * rk, fy + Math.sin(an) * rk); else ctx.lineTo(fx + Math.cos(an) * rk, fy + Math.sin(an) * rk); }
      ctx.closePath(); ctx.fill();
    }
    // a fresh wound: quick red mark so hits read clearly
    if (u.hitT > 0.02 && u.role !== 'peasant') {
      ctx.fillStyle = 'rgba(255,90,60,' + Math.min(0.55, u.hitT * 1.8).toFixed(2) + ')';
      ctx.beginPath(); ctx.arc(dx - a.flip * 2, dy - (cav ? 30 : siege ? 24 : 24), 2.2 + u.hitT * 6, 0, TAU); ctx.fill();
    }

    // white flag when routing
    if (u.routing) {
      var top = bx - 4, tyy = by - (cav ? 58 : siege ? 52 : 48);
      ctx.strokeStyle = '#3a2413'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(top, tyy + 8); ctx.lineTo(top, tyy - 8); ctx.stroke();
      ctx.fillStyle = '#f6f2e6';
      ctx.beginPath(); ctx.moveTo(top, tyy - 8); ctx.lineTo(top + 11, tyy - 5); ctx.lineTo(top, tyy - 2); ctx.closePath(); ctx.fill();
    }
    // health bar
    if (selected || u.hp < u.maxHp - 0.01) {
      var bw = cav || siege ? 32 : 28, bh = by - (cav ? 60 : siege ? 54 : 50);
      A.hpBar(bx, bh, bw, u.hp / u.maxHp, 4.2);
    }
  }

  // ---------- corpses: a unit that just left the state falls and stays down a moment ----------
  function syncCorpses(state) {
    var present = {}, us = state.units, i, id, a;
    for (i = 0; i < us.length; i++) present[us[i].id] = 1;
    for (id in anim) {
      a = anim[id];
      if (a.state !== state) { delete anim[id]; continue; }
      if (present[id]) continue;
      // vanished this frame: dead (corpse) or fled the field (no corpse)
      if (!a.routing && sceneState && sceneState.time - a.lastT < 0.8) {
        corpses.push({ x: a.x, y: a.y, flip: a.flip, civ: a.civ, role: a.role, t0: sceneState.time });
        if (corpses.length > 40) corpses.shift();
        if (CC.renderUnitsFX && CC.renderUnitsFX.onDeath) CC.renderUnitsFX.onDeath(a.x, a.y, a.flip, a.civ, artRole(a.role), state);
      }
      delete anim[id];
    }
  }
  function drawCorpse(cd, state) {
    var age = state.time - cd.t0;
    if (age < 0) age = 0;
    var p = feetOf(state, cd.x, cd.y), bx = p.x, by = p.y;
    var sheet = U.sheet(cd.civ, artRole(cd.role));
    var st = CC.unitStatsCached(cd.civ, artRole(cd.role));
    var fr = Math.min(5, Math.floor(age / U.ACT.die.dur));
    var alpha = age > 2.1 ? Math.max(0, 1 - (age - 2.1) / 0.8) : 1;
    if (!st.siege) iso.shadow(bx + 2, by + 1, st.cavalry ? 17 : 11, st.cavalry ? 7 : 5.2, 0.24 * alpha);
    U.draw(ctx, sheet, 'die', fr, bx, by, cd.flip, alpha);
  }

  var R = CC.renderUnits = {
    A: A, H: H, iso: iso, T: T, B: B, TAU: TAU, U: U,
    setCtx: setCtx, ctx: function () { return ctx; }, screenDir: screenDir, feetOf: feetOf, clamp: clamp,
    atkClass: atkClass, atkDurFor: atkDurFor, atkFrame: atkFrame, ATK_WARP: ATK_WARP,
    anim: anim, corpses: corpses, cartS: cartS, projMap: projMap, impacts: impacts,
    getSceneState: function () { return sceneState; }, setSceneState: function (v) { sceneState = v; },
    getLastSceneTime: function () { return lastSceneTime; }, setLastSceneTime: function (v) { lastSceneTime = v; },
    resetScene: resetScene, syncCorpses: syncCorpses, drawCorpse: drawCorpse, drawUnit: drawUnit
  };
})(window.CC = window.CC || {});
