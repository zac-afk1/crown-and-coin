/* Crown & Coin - render_units_fx.js
 * Owner: projectile flight (arrows with a trail and an arc, crossbow bolts,
 * trebuchet stones with a shadow, tower arrows), impact puffs, and the pooled
 * battle-effect particles: metal sparks on a hit, slash arcs on a blow, dust
 * puffs on a death or a building hit, hoof dust behind cavalry and glints on
 * steel. Also ground markers, the inspect ring, order lines and the build ghost.
 * Companion to js/render_units.js (CC.renderUnits); reads game state only.
 * All particles live in a fixed ring buffer (no per-frame allocation, hard cap).
 */
(function (CC) {
  'use strict';
  var R = CC.renderUnits, A = R.A, H = R.H, iso = R.iso, T = R.T, B = R.B, TAU = R.TAU, U = R.U;
  var feetOf = R.feetOf, clamp = R.clamp, projMap = R.projMap, impacts = R.impacts;
  var ctx = null;
  function setCtx(c) { ctx = c; }

  // ---------- pooled particles ----------
  // kind: 0 dust puff, 1 spark streak, 2 debris chip, 3 ground ring, 4 smoke, 5 slash arc, 6 glint
  var MAXP = 150;
  var parts = new Array(MAXP), pHead = 0;
  for (var pi = 0; pi < MAXP; pi++) parts[pi] = { on: false, kind: 0, x: 0, y: 0, vx: 0, vy: 0, g: 0, life: 0, max: 1, r: 2, r2: 4, rot: 0, vr: 0, col: '', delay: 0 };
  var fxT = -1, prevHitB = {}, hoofMap = {}, hoofTick = 0, partSpawned = 0;

  function spawn(kind, x, y, vx, vy, g, life, r, r2, col, delay, rot, vr) {
    var p = parts[pHead]; pHead = (pHead + 1) % MAXP;
    p.on = true; p.kind = kind; p.x = x; p.y = y; p.vx = vx; p.vy = vy; p.g = g;
    p.life = life; p.max = life; p.r = r; p.r2 = r2; p.col = col; p.delay = delay || 0; p.rot = rot || 0; p.vr = vr || 0;
    partSpawned++;
  }
  function puff(x, y, n, spread, size, col, delay, dir) {
    for (var i = 0; i < n; i++) {
      spawn(0, x + (Math.random() - 0.5) * spread, y - Math.random() * 3,
        (Math.random() - 0.5) * 20 + (dir ? -dir * 14 : 0), -7 - Math.random() * 13, 5,
        0.38 + Math.random() * 0.32, size, size + 3.0 + Math.random() * 3.0, col, (delay || 0) + Math.random() * 0.04, 0, 0);
    }
  }
  function sparks(x, y, n, col, power, delay) {
    for (var i = 0; i < n; i++) {
      var an = Math.random() * TAU, sp = power * (0.35 + Math.random() * 0.8);
      spawn(1, x + (Math.random() - 0.5) * 4, y + (Math.random() - 0.5) * 4,
        Math.cos(an) * sp, Math.sin(an) * sp - 26, 150, 0.18 + Math.random() * 0.15, 0, 0, col, delay, 0, 0);
    }
  }
  function debris(x, y, n, col, delay) {
    for (var i = 0; i < n; i++) {
      spawn(2, x + (Math.random() - 0.5) * 10, y - Math.random() * 6,
        (Math.random() - 0.5) * 110, -45 - Math.random() * 55, 260, 0.32 + Math.random() * 0.24,
        1.6 + Math.random() * 1.1, 0, col, delay, Math.random() * TAU, 8);
    }
  }
  function ringFx(x, y, r0, r1, col, life, delay) {
    spawn(3, x, y, 0, 0, 0, life, r0, r1, col, delay, 0, 0);
  }
  function arcFx(x, y, rot, r, half, col, life, delay) {
    spawn(5, x, y, 0, 0, 0, life, r, half, col, delay, rot, 0);
  }
  function glintFx(x, y, col, life, size, delay) {
    spawn(6, x, y, 0, 0, 0, life, size, 0, col, delay, 0.6, 0);
  }

  // ---------- triggers wired from render_units.js ----------
  // A blow: schedule the slash arc and steel glint for the impact frame of the attack.
  function onAttack(u, state, a, st) {
    var p = feetOf(state, u.x, u.y), bx = p.x, by = p.y, fl = a.flip, cls = a.atkCls, d = a.atkDur;
    if (cls === 'ram') {
      var rx = bx + fl * 28, ry = by - 4;
      puff(rx, ry, 4, 12, 5, '222,208,175', d * 0.48, fl);
      ringFx(rx, ry, 3, 15, '236,224,196', d * 0.46, d * 0.46);
      sparks(rx, ry - 10, 5, '255,232,150', 70, d * 0.48);
    } else if (cls === 'treb') {
      glintFx(bx + fl * 6, by - 46, '255,250,220', 0.16, 5, d * 0.44);
      puff(bx + fl * 2, by - 40, 3, 8, 4, '226,216,196', d * 0.46, fl);
    } else if (cls === 'bow' || cls === 'xbow') {
      glintFx(bx + fl * 15, by - (st.cavalry ? 38 : 29), '255,248,214', 0.12, 4, d * 0.40);
    } else if (st.cavalry) {
      var h = 36;
      arcFx(bx + fl * 10, by - h, fl > 0 ? -0.35 : Math.PI + 0.35, 15, 1.15, '255,244,205', 0.16, d * 0.45);
      sparks(bx + fl * 22, by - h + 2, 4, '255,236,170', 80, d * 0.48);
    } else {
      var h2 = cls === 'chop' ? 25 : 27;
      arcFx(bx + fl * 9, by - h2, fl > 0 ? -0.4 : Math.PI + 0.4, 14, 1.2, '255,246,214', 0.15, d * 0.47);
      glintFx(bx + fl * 20, by - h2, '255,250,225', 0.10, 3.4, d * 0.47);
    }
  }
  // A blow lands: metal sparks, clash glint and a little ground dust.
  function onHit(u, state, a, st) {
    var p = feetOf(state, u.x, u.y), bx = p.x, by = p.y;
    if (st.cavalry) {
      sparks(bx - a.flip * 2, by - 32, 5, '255,232,150', 70, 0);
      puff(bx, by, 2, 8, 4, '214,198,162', 0, 0);
    } else if (st.siege) {
      sparks(bx, by - 20, 4, '255,236,170', 60, 0);
      puff(bx, by, 3, 12, 5, '214,200,172', 0, 0);
      debris(bx, by - 4, 2, '120,104,82', 0);
    } else {
      var heavy = (u.role === 'manatarms' || u.role === 'knight') ? 2 : 0;
      sparks(bx - a.flip * 2, by - 24, 4 + heavy, '255,234,160', 66, 0);
      puff(bx, by, 1, 6, 3.6, '222,208,175', 0, 0);
    }
    glintFx(bx - a.flip * 3, by - (st.cavalry ? 32 : st.siege ? 22 : 24), '255,252,236', 0.10, 4.2, 0);
  }
  // A unit dies: a dust cloud at the feet and a few kicked chips.
  function onDeath(x, y, flip, civ, role, state) {
    if (!state || !state.world) return;
    var p = feetOf(state, x, y), st = CC.unitStatsCached(civ, role);
    var big = st.cavalry || st.siege;
    puff(p.x, p.y + 1, big ? 6 : 4, big ? 18 : 12, big ? 6 : 4.6, '222,208,175', 0, flip * 0.5);
    ringFx(p.x, p.y + 1, 3, big ? 22 : 15, '236,224,196', 0.42, 0);
    if (big) debris(p.x, p.y - 4, 3, '124,108,84', 0);
  }

  // ---------- per-frame FX update ----------
  function updateBuildings(state) {
    var bs = state.buildings, i, b, prev, ex, ey, e, bx, by, k;
    for (i = 0; i < bs.length; i++) {
      b = bs[i];
      prev = prevHitB[b.id];
      if (prev !== undefined && b.hitT > prev + 0.08) {
        ex = b.x + b.w * (0.2 + Math.random() * 0.6); ey = b.y + b.h * (0.78 + Math.random() * 0.22);
        e = CC.world.elevAt(state.world, ex, ey);
        bx = iso.bx(ex, ey); by = iso.by(ex, ey, e + 6);
        puff(bx, by, 4, 16, 6, '214,200,172', 0, 0);
        puff(bx, by - 14, 2, 10, 7, '158,148,132', 0, 0);
        debris(bx, by - 4, 3, '128,112,88', 0);
      }
      prevHitB[b.id] = b.hitT;
    }
    if (++updateBuildings.n > 90) {
      updateBuildings.n = 0;
      var keep = {};
      for (i = 0; i < bs.length; i++) { k = bs[i].id; if (prevHitB[k] !== undefined) keep[k] = prevHitB[k]; }
      prevHitB = keep;
    }
  }
  updateBuildings.n = 0;

  function updateHooves(state) {
    var us = state.units, i, u, h, d, st, p, dir;
    for (i = 0; i < us.length; i++) {
      u = us[i];
      if (u.dead) continue;
      st = CC.unitStatsCached(u.civ, u.role);
      if (!st.cavalry) continue;
      h = hoofMap[u.id];
      if (!h) { hoofMap[u.id] = { x: u.x, y: u.y, acc: 0 }; continue; }
      d = Math.abs(u.x - h.x) + Math.abs(u.y - h.y);
      if (d > 0.0006 && d < 0.6) {
        h.acc += d;
        if (h.acc > 0.42) {
          h.acc = 0;
          p = feetOf(state, u.x, u.y);
          dir = R.screenDir(u.facing || 0).x >= 0 ? -1 : 1;
          spawn(0, p.x + dir * (7 + Math.random() * 5), p.y - Math.random() * 2, dir * (10 + Math.random() * 14), -6 - Math.random() * 8, 4,
            0.32 + Math.random() * 0.22, 3.8, 7.0 + Math.random() * 2.4, '214,198,162', 0, 0, 0);
        }
      }
      h.x = u.x; h.y = u.y;
    }
    if (++hoofTick > 150) {
      hoofTick = 0;
      var present = {};
      for (i = 0; i < us.length; i++) if (!us[i].dead) present[us[i].id] = 1;
      for (var id in hoofMap) if (!present[id]) delete hoofMap[id];
    }
  }

  function updateFx(state) {
    var t = state.time || 0, dt = fxT < 0 ? 0 : t - fxT, i, p;
    if (dt < 0 || dt > 0.25) dt = 0;
    fxT = t;
    for (i = 0; i < MAXP; i++) {
      p = parts[i];
      if (!p.on) continue;
      if (p.delay > 0) { p.delay -= dt; if (p.delay > 0) continue; }
      p.life -= dt;
      if (p.life <= 0) { p.on = false; continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.g * dt; p.rot += p.vr * dt;
    }
    updateBuildings(state);
    updateHooves(state);
  }

  function drawParts() {
    var i, p, u, a, rad;
    ctx.lineCap = 'round';
    for (i = 0; i < MAXP; i++) {
      p = parts[i];
      if (!p.on || p.delay > 0) continue;
      u = 1 - p.life / p.max;
      if (p.kind === 0 || p.kind === 4) {
        a = (p.kind === 0 ? 0.54 : 0.36) * (1 - u) * (1 - u * 0.25);
        if (a <= 0.01) continue;
        ctx.fillStyle = 'rgba(' + p.col + ',' + a.toFixed(2) + ')';
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r + (p.r2 - p.r) * u, 0, TAU); ctx.fill();
        if (p.kind === 0 && u < 0.5) { ctx.fillStyle = 'rgba(255,248,225,' + (0.22 * (1 - u * 2)).toFixed(2) + ')'; ctx.beginPath(); ctx.arc(p.x - 1, p.y - 1, (p.r + (p.r2 - p.r) * u) * 0.55, 0, TAU); ctx.fill(); }
      } else if (p.kind === 1) {
        a = p.life / p.max;
        ctx.strokeStyle = 'rgba(' + p.col + ',' + a.toFixed(2) + ')';
        ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * 0.030, p.y - p.vy * 0.030); ctx.stroke();
      } else if (p.kind === 2) {
        a = p.life / p.max;
        ctx.fillStyle = 'rgba(' + p.col + ',' + (0.85 * a).toFixed(2) + ')';
        ctx.fillRect(p.x - p.r * 0.5, p.y - p.r * 0.5, p.r, p.r);
      } else if (p.kind === 3) {
        a = p.life / p.max;
        rad = p.r + (p.r2 - p.r) * u;
        ctx.strokeStyle = 'rgba(' + p.col + ',' + (0.62 * a).toFixed(2) + ')';
        ctx.lineWidth = 0.6 + 1.4 * a;
        ctx.beginPath(); ctx.ellipse(p.x, p.y, rad, rad * 0.5, 0, 0, TAU); ctx.stroke();
      } else if (p.kind === 5) {
        a = p.life / p.max;
        rad = p.r + (1 - a) * 3.0;
        ctx.strokeStyle = 'rgba(' + p.col + ',' + (0.9 * a).toFixed(2) + ')';
        ctx.lineWidth = 0.8 + 3.2 * a;
        ctx.beginPath(); ctx.arc(p.x, p.y, rad, p.rot - p.r2 + (1 - a) * 0.35, p.rot + p.r2); ctx.stroke();
      } else if (p.kind === 6) {
        a = p.life / p.max;
        rad = p.r * (0.55 + 0.45 * a);
        ctx.strokeStyle = 'rgba(' + p.col + ',' + (a * 0.95).toFixed(2) + ')';
        ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(p.x - rad, p.y); ctx.lineTo(p.x + rad, p.y); ctx.moveTo(p.x, p.y - rad); ctx.lineTo(p.x, p.y + rad); ctx.stroke();
        ctx.fillStyle = 'rgba(' + p.col + ',' + (a * 0.8).toFixed(2) + ')';
        ctx.beginPath(); ctx.moveTo(p.x, p.y - rad * 0.45); ctx.lineTo(p.x + rad * 0.45, p.y); ctx.lineTo(p.x, p.y + rad * 0.45); ctx.lineTo(p.x - rad * 0.45, p.y); ctx.closePath(); ctx.fill();
      }
    }
    ctx.lineCap = 'butt';
  }

  function reset(state) {
    for (var i = 0; i < MAXP; i++) parts[i].on = false;
    pHead = 0; prevHitB = {}; hoofMap = {}; hoofTick = 0; fxT = -1;
    updateBuildings.n = 0;
  }

  // ---------- projectiles: arrows in an arc with a trail, bolts, trebuchet stones with shadows ----------
  function projMeta(state, p) {
    var m = projMap.get(p);
    if (m) return m;
    var kind = p.kind === 'stone' ? 'stone' : p.kind === 'tower' ? 'tower' : 'arrow';
    var role = '';
    if (p.kind === 'tower') role = 'tower';
    else if (p.attackerId != null) { var u = CC.battle.lookupUnit(state, p.attackerId); if (u) role = u.role; }
    if (!role) role = p.kind === 'stone' ? 'trebuchet' : 'archer';
    if (role === 'crossbow') kind = 'bolt';
    m = { kind: kind, role: role, side: p.side, tt: -1 };
    projMap.set(p, m);
    return m;
  }
  function projStartH(meta) {
    if (meta.kind === 'stone') return 44;
    if (meta.kind === 'tower') return 52;
    if (meta.role === 'crossbow') return 25;
    return 31;
  }
  function projEndH(state, p, meta) {
    if (p.targetKind === 'building') return 24;
    var u = CC.battle.lookupUnit(state, p.targetId);
    if (u) { var s = CC.unitStatsCached(u.civ, u.role); return s.cavalry ? 33 : s.siege ? 28 : 21; }
    return 20;
  }
  function projArc(meta, d) {
    if (meta.kind === 'stone') return Math.min(104, 66 + d * 0.12);
    if (meta.kind === 'bolt') return clamp(3 + d * 0.05, 4, 11);
    if (meta.kind === 'tower') return clamp(10 + d * 0.12, 12, 26);
    return clamp(10 + d * 0.22, 14, 48);
  }
  // Position of a projectile at fraction f of its flight (base pixels).
  function projPos(o, f) {
    f = clamp(f, 0, 1);
    var x = o.x0 + (o.x1 - o.x0) * f;
    var y = o.y0 + (o.y1 - o.y0) * f - o.arc * 4 * f * (1 - f);
    return { x: x, y: y };
  }
  function drawArrowSprite(x, y, ang, meta, sideCol, fletch) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
    var glow = meta.kind === 'tower';
    var shaft = glow ? '#ffe9a0' : meta.kind === 'bolt' ? '#3a2a1a' : '#6b4a28';
    var wire = meta.kind === 'bolt' ? 8.5 : 12.0;
    ctx.lineCap = 'round';
    if (meta.kind === 'bolt') {
      // heavier quarrel: thick dark shaft with a bright steel head
      ctx.strokeStyle = 'rgba(30,20,10,.35)'; ctx.lineWidth = 4.2;
      ctx.beginPath(); ctx.moveTo(-wire, 0); ctx.lineTo(0, 0); ctx.stroke();
    }
    ctx.strokeStyle = shaft; ctx.lineWidth = meta.kind === 'bolt' ? 2.3 : 1.7;
    ctx.beginPath(); ctx.moveTo(-wire, 0); ctx.lineTo(0, 0); ctx.stroke();
    if (glow) { ctx.strokeStyle = 'rgba(255,236,160,.35)'; ctx.lineWidth = 4.2; ctx.beginPath(); ctx.moveTo(-wire, 0); ctx.lineTo(-1, 0); ctx.stroke(); }
    // head
    ctx.fillStyle = glow ? '#fff6d8' : '#dfe6ea';
    ctx.beginPath(); ctx.moveTo(0, -1.9); ctx.lineTo(meta.kind === 'bolt' ? 6.0 : 4.4, 0); ctx.lineTo(0, 1.9); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = glow ? '#b98a20' : '#5c666b'; ctx.lineWidth = 0.6; ctx.stroke();
    // fletching in the side colour
    ctx.fillStyle = fletch;
    ctx.beginPath(); ctx.moveTo(-wire, 0); ctx.lineTo(-wire - 3.6, -2.8); ctx.lineTo(-wire + 1.4, -1.0); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-wire, 0); ctx.lineTo(-wire - 3.6, 2.8); ctx.lineTo(-wire + 1.4, 1.0); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  function drawProjectiles(state) {
    var ps = state.projectiles || [], i, j, o, f, pos, ang, meta, d;
    updateFx(state);
    drawParts();
    // mark seen
    for (i = 0; i < ps.length; i++) { var mm = projMeta(state, ps[i]); mm.tt = state.time; }
    for (i = 0; i < ps.length; i++) {
      var p = ps[i];
      meta = projMeta(state, p);
      f = clamp(p.t / p.dur, 0, 1);
      var ex = p.tx, ey = p.ty, endH = projEndH(state, p, meta);
      var se = CC.world.elevAt(state.world, p.sx, p.sy), ee = CC.world.elevAt(state.world, ex, ey);
      o = {
        x0: iso.bx(p.sx, p.sy), y0: iso.by(p.sx, p.sy, se + projStartH(meta)),
        x1: iso.bx(ex, ey), y1: iso.by(ex, ey, ee + endH),
        gx0: iso.bx(p.sx, p.sy), gy0: iso.by(p.sx, p.sy, se),
        gx1: iso.bx(ex, ey), gy1: iso.by(ex, ey, ee)
      };
      d = Math.sqrt((o.x1 - o.x0) * (o.x1 - o.x0) + (o.y1 - o.y0) * (o.y1 - o.y0));
      o.arc = projArc(meta, d);
      pos = projPos(o, f);
      var sideCol = H.sideColor(meta.side);
      var fletch = meta.side === 'player' ? '#e8f0ff' : '#ffe1d6';
      if (meta.kind === 'stone') {
        // ground shadow first: it tightens as the stone comes down
        var gx = o.gx0 + (o.gx1 - o.gx0) * f, gy = o.gy0 + (o.gy1 - o.gy0) * f;
        var hFrac = 4 * f * (1 - f);
        ctx.fillStyle = 'rgba(20,16,8,' + (0.30 * (1 - 0.35 * hFrac)).toFixed(2) + ')';
        ctx.beginPath(); ctx.ellipse(gx, gy + 2, 7.5 - 2.5 * hFrac, 3.4 - 1.0 * hFrac, 0, 0, TAU); ctx.fill();
        // smoke-ish streak behind the stone
        for (j = 3; j >= 1; j--) {
          var bp = projPos(o, f - j * 0.035);
          ctx.fillStyle = 'rgba(230,220,200,' + (0.16 * (1 - j / 4)).toFixed(2) + ')';
          ctx.beginPath(); ctx.arc(bp.x, bp.y, 4.2 + j * 0.8, 0, TAU); ctx.fill();
        }
        // the stone, tumbling
        ctx.save(); ctx.translate(pos.x, pos.y); ctx.rotate(p.t * 7 + p.sx);
        ctx.fillStyle = '#8b9093'; ctx.strokeStyle = '#4a4f52'; ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(-6.4, -1.2); ctx.lineTo(-3.4, -5.6); ctx.lineTo(2.4, -6.2); ctx.lineTo(6.4, -2.4); ctx.lineTo(5.8, 3.4); ctx.lineTo(0.6, 6.0); ctx.lineTo(-4.6, 4.2); ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,.34)'; ctx.beginPath(); ctx.ellipse(-1.8, -2.6, 2.8, 1.7, -0.4, 0, TAU); ctx.fill();
        ctx.strokeStyle = 'rgba(40,44,46,.55)'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(-2.6, 0.4); ctx.lineTo(1.6, 1.0); ctx.lineTo(3.0, 3.2); ctx.stroke();
        ctx.restore();
      } else {
        // small ground shadow so arrows read against grass and stone
        var agx = o.gx0 + (o.gx1 - o.gx0) * f, agy = o.gy0 + (o.gy1 - o.gy0) * f;
        ctx.fillStyle = 'rgba(20,16,8,.16)';
        ctx.beginPath(); ctx.ellipse(agx, agy + 1, 3.2, 1.5, 0, 0, TAU); ctx.fill();
        // trail: a fading streak that follows the same arc
        if (f > 0.03) {
          var tl = meta.kind === 'bolt' ? 0.07 : 0.11;
          var steps = 4;
          ctx.lineCap = 'round';
          for (j = steps; j >= 1; j--) {
            var a0 = projPos(o, f - j * tl), a1 = projPos(o, f - (j - 1) * tl);
            ctx.strokeStyle = 'rgba(255,250,235,' + (0.34 * (1 - j / (steps + 1))).toFixed(3) + ')';
            ctx.lineWidth = (meta.kind === 'bolt' ? 2.6 : 1.8) * (1 - j / (steps + 2));
            ctx.beginPath(); ctx.moveTo(a0.x, a0.y); ctx.lineTo(a1.x, a1.y); ctx.stroke();
          }
        }
        var ahead = projPos(o, f + 0.02);
        var well = projPos(o, f - 0.02);
        ang = Math.atan2(ahead.y - well.y, ahead.x - well.x);
        drawArrowSprite(pos.x, pos.y, ang, meta, sideCol, fletch);
        if (meta.kind === 'tower' && f > 0.86) {
          ctx.fillStyle = 'rgba(255,240,170,' + (0.7 * (f - 0.86) / 0.14).toFixed(2) + ')';
          ctx.beginPath(); ctx.arc(pos.x, pos.y, 3 + (f - 0.86) * 34, 0, TAU); ctx.fill();
        }
      }
    }
    // impact puffs when a projectile leaves the list
    projMap.forEach(function (m, key) {
      if (ps.indexOf(key) >= 0) return;
      projMap.delete(key);
      if (m.tt < 0) return;
      var ex = key.tx, ey = key.ty, b = key.targetKind === 'building' ? CC.battle.lookupBuilding(state, key.targetId) : null;
      if (b) { ex = clamp(key.tx, b.x, b.x + b.w); ey = clamp(key.ty, b.y, b.y + b.h); }
      var e = CC.world.elevAt(state.world, ex, ey);
      var ix = iso.bx(ex, ey), iy = iso.by(ex, ey, e + (key.targetKind === 'building' ? 24 : 18)), igy = iso.by(ex, ey, e);
      impacts.push({ x: ix, y: iy, gy: igy, kind: m.kind, t0: state.time });
      if (impacts.length > 24) impacts.shift();
      // pooled particle burst on top of the drawn impact
      if (m.kind === 'stone') {
        puff(ix, igy + 1, 9, 26, 6, '214,200,170', 0, 0);
        puff(ix, igy - 6, 4, 14, 8, '158,148,132', 0, 0);
        debris(ix, igy - 4, 6, '104,100,88', 0);
        ringFx(ix, igy + 1, 4, 30, '236,224,196', 0.55, 0);
      } else {
        puff(ix, igy + 1, 2, 8, 3.6, '222,208,175', 0, 0);
        sparks(ix, iy, 2, '255,240,190', 46, 0);
      }
    });
    for (i = impacts.length - 1; i >= 0; i--) {
      var im = impacts[i], age = state.time - im.t0, life = im.kind === 'stone' ? 0.5 : 0.26;
      if (age > life) { impacts.splice(i, 1); continue; }
      var u2 = age / life;
      if (im.kind === 'stone') {
        for (j = 0; j < 5; j++) {
          var an = j * 1.3 + im.x * 0.3, rad = 4 + u2 * (15 + (j % 3) * 5);
          ctx.fillStyle = 'rgba(214,200,170,' + (0.35 + 0.20 * (1 - u2)).toFixed(2) + ')';
          ctx.beginPath(); ctx.arc(im.x + Math.cos(an) * rad, im.gy - 3 - u2 * (7 + (j % 2) * 6) + Math.sin(an) * 2.5, 4.6 + u2 * 5.6, 0, TAU); ctx.fill();
        }
        ctx.fillStyle = 'rgba(70,70,62,' + (0.5 * (1 - u2)).toFixed(2) + ')';
        for (j = 0; j < 3; j++) { ctx.beginPath(); ctx.arc(im.x + (j - 1) * 8 * (0.4 + u2), im.gy - 6 - u2 * 16 - j * 3, 1.8, 0, TAU); ctx.fill(); }
      } else {
        ctx.fillStyle = 'rgba(255,246,220,' + (0.8 * (1 - u2)).toFixed(2) + ')';
        ctx.beginPath(); ctx.arc(im.x, im.y, 1.6 + u2 * 5.2, 0, TAU); ctx.fill();
        ctx.strokeStyle = 'rgba(255,246,220,' + (0.65 * (1 - u2)).toFixed(2) + ')'; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(im.x - 5 - u2 * 5, im.y - 3); ctx.lineTo(im.x + 5 + u2 * 5, im.y + 3); ctx.stroke();
      }
    }
    ctx.lineCap = 'butt';
  }

  // ---------- ground markers ----------
  function drawMarkers(state) {
    var ms = A.markers;
    for (var i = ms.length - 1; i >= 0; i--) {
      var m = ms[i], age = state.time - m.t;
      if (age > 0.75 || age < 0) { if (age > 0.75) ms.splice(i, 1); continue; }
      var f = age / 0.75;
      var by = iso.by(m.x, m.y, CC.world.elevAt(state.world, m.x, m.y));
      var bx = iso.bx(m.x, m.y);
      var col = m.kind === 'attack' ? '255,120,90' : '150,230,120';
      iso.groundEllipse(bx, by, 0.28 + f * 1.15, 'rgba(' + col + ',' + (1 - f).toFixed(2) + ')', 2, 'rgba(' + col + ',' + ((1 - f) * 0.25).toFixed(2) + ')');
    }
  }

  function drawInspectRing(state) {
    var ins = A.game && A.game.inspect;
    if (!ins) return;
    var w = state.world;
    if (ins.kind === 'building') {
      var b = CC.battle.lookupBuilding(state, ins.id);
      if (!b) return;
      var def = B[b.type], e = CC.world.elevAt(w, b.x + b.w / 2, b.y + b.h / 2);
      if (def.radius) {
        var bx = iso.bx(b.x + b.w / 2, b.y + b.h / 2), by = iso.by(b.x + b.w / 2, b.y + b.h / 2, e);
        iso.groundEllipse(bx, by, def.radius, 'rgba(255,225,150,.75)', 1.8, 'rgba(255,225,150,.08)', [8, 6]);
      }
      var pts = iso.q4([[b.x, b.y], [b.x + b.w, b.y], [b.x + b.w, b.y + b.h], [b.x, b.y + b.h]], e + 1);
      pts.push(pts[0]);
      ctx.strokeStyle = 'rgba(255,236,170,.95)'; ctx.lineWidth = 2; ctx.setLineDash([7, 5]);
      ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
      for (var i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
      ctx.stroke(); ctx.setLineDash([]);
    } else if (ins.kind === 'unit') {
      var u = CC.battle.lookupUnit(state, ins.id);
      if (!u) return;
      var p = feetOf(state, u.x, u.y);
      iso.groundEllipse(p.x, p.y + 1, 0.42, 'rgba(255,236,170,.95)', 2, 'rgba(255,236,170,.12)', [6, 5]);
    }
  }

  function drawOrderLines(state) {
    var sel = state.selection || [], drew = false, i;
    for (i = 0; i < sel.length; i++) {
      var u = CC.battle.lookupUnit(state, sel[i]);
      if (!u) continue;
      var tx = null, ty = null, kind = null;
      if (u.targetId != null) {
        if (u.targetKind === 'building') {
          var b = CC.battle.lookupBuilding(state, u.targetId);
          if (b) { tx = b.x + b.w / 2; ty = b.y + b.h / 2; kind = 'atk'; }
        } else {
          var t = CC.battle.lookupUnit(state, u.targetId);
          if (t) { tx = t.x; ty = t.y; kind = 'atk'; }
        }
      } else if (u.order && u.order.pts && u.order.i < u.order.pts.length) {
        var pt = u.order.pts[u.order.pts.length - 1];
        tx = pt.x; ty = pt.y; kind = 'mov';
      }
      if (tx == null) continue;
      if (!drew) { ctx.setLineDash([6, 5]); ctx.lineWidth = 1.8; drew = true; }
      var a = feetOf(state, u.x, u.y), c = feetOf(state, tx, ty);
      ctx.strokeStyle = kind === 'atk' ? 'rgba(255,140,100,.7)' : 'rgba(190,240,160,.65)';
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(c.x, c.y); ctx.stroke();
    }
    if (drew) ctx.setLineDash([]);
  }

  function drawGhost(state) {
    var g = A.game.ghost, bld = A.game.build;
    if (!bld || !g) return;
    var def = B[bld.type], w = state.world, ok = g.ok, dy, dx;
    for (dy = 0; dy < def.h; dy++) for (dx = 0; dx < def.w; dx++) {
      var tx = g.tx + dx, ty = g.ty + dy;
      if (tx < 0 || ty < 0 || tx >= w.w || ty >= w.h) continue;
      var z = w.elev[ty * w.w + tx];
      iso.diamond(tx, ty, z + 0.5, ok ? 'rgba(150,235,130,.42)' : 'rgba(250,100,80,.46)', ok ? 'rgba(50,130,40,.95)' : 'rgba(170,40,30,.95)', 1.6);
    }
    var cx = g.tx + def.w / 2, cy = g.ty + def.h / 2, ez = CC.world.elevAt(w, cx, cy);
    var bx = iso.bx(cx, cy), by = iso.by(cx, cy, ez);
    if (def.radius) iso.groundEllipse(bx, by, def.radius, 'rgba(255,225,150,.6)', 1.6, 'rgba(255,225,150,.08)', [8, 6]);
    if (bld.type === 'woodcutter') iso.groundEllipse(bx, by, 3.4, 'rgba(150,235,130,.7)', 1.6, null, [7, 6]);
    ctx.globalAlpha = 0.76;
    A.drawBuilding({ id: 0, side: 'player', type: bld.type, x: g.tx, y: g.ty, w: def.w, h: def.h, level: 1, hp: 1, maxHp: 1, status: 'ok', served: true, hitT: 0, flash: 0 }, state, { ghost: true });
    ctx.globalAlpha = 1;
  }

  CC.renderUnitsFX = {
    setCtx: setCtx, drawProjectiles: drawProjectiles, drawMarkers: drawMarkers,
    drawInspectRing: drawInspectRing, drawOrderLines: drawOrderLines, drawGhost: drawGhost,
    reset: reset, onAttack: onAttack, onHit: onHit, onDeath: onDeath,
    stats: function () { var n = 0; for (var i = 0; i < MAXP; i++) if (parts[i].on) n++; return { live: n, cap: MAXP, spawned: partSpawned }; }
  };
})(window.CC = window.CC || {});
