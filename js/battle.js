/* Crown & Coin - battle.js
 * Owner: units on the map, recruitment queue, movement, target picking,
 * combat, counters, morale and routs, projectiles, tower fire, building damage.
 * No DOM access here.
 */
(function (CC) {
  'use strict';
  var B = CC.BUILDINGS, T = CC.T, BD = CC.BUILDING_DMG;

  function stats(u) { return CC.unitStatsCached(u.civ, u.role); }
  function dist(ax, ay, bx, by) { var dx = ax - bx, dy = ay - by; return Math.sqrt(dx * dx + dy * dy); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bCenter(b) { return { x: b.x + b.w / 2, y: b.y + b.h / 2 }; }
  function distToRect(x, y, b) {
    var dx = Math.max(b.x - x, 0, x - (b.x + b.w)), dy = Math.max(b.y - y, 0, y - (b.y + b.h));
    return Math.sqrt(dx * dx + dy * dy);
  }
  function nearestPointOnRect(x, y, b) {
    var px = clamp(x, b.x, b.x + b.w), py = clamp(y, b.y, b.y + b.h);
    if (px === x && py === y) return bCenter(b);
    return { x: px, y: py };
  }
  function lookupBuilding(state, id) {
    for (var i = 0; i < state.buildings.length; i++) if (state.buildings[i].id === id) return state.buildings[i];
    return null;
  }
  function lookupUnit(state, id) {
    for (var i = 0; i < state.units.length; i++) { var u = state.units[i]; if (u.id === id) return u.dead ? null : u; }
    return null;
  }

  // ---------- terrain / movement helpers ----------
  function tileFreeForPath(state, tx, ty) {
    var w = state.world;
    if (tx < 0 || ty < 0 || tx >= w.w || ty >= w.h) return false;
    var t = w.tiles[ty * w.w + tx];
    if (t === T.WATER) return false;
    if (CC.city.buildingAtTile(state, tx, ty)) return false;
    return true;
  }
  function canWalk(state, x, y) {
    var tx = Math.floor(x), ty = Math.floor(y);
    if (tx < 0 || ty < 0 || tx >= state.world.w || ty >= state.world.h) return false;
    var t = state.world.tiles[ty * state.world.w + tx];
    if (t === T.WATER) return false;
    if (CC.city.buildingAtTile(state, tx, ty)) return false;
    return true;
  }
  function findFreeNear(state, x, y, maxR) {
    maxR = maxR || 7;
    if (x > 0.5 && y > 0.5 && x < state.world.w - 0.5 && y < state.world.h - 0.5 && canWalk(state, x, y)) return { x: x, y: y };
    for (var r = 0.5; r <= maxR; r += 0.5) {
      for (var a = 0; a < 14; a++) {
        var ang = a / 14 * Math.PI * 2 + r;
        var px = x + Math.cos(ang) * r, py = y + Math.sin(ang) * r;
        if (px > 0.5 && py > 0.5 && px < state.world.w - 0.5 && py < state.world.h - 0.5 && canWalk(state, px, py)) return { x: px, y: py };
      }
    }
    return { x: x, y: y };
  }
  function nearestFreeTile(state, gx, gy, maxR) {
    gx = Math.floor(gx); gy = Math.floor(gy);
    if (tileFreeForPath(state, gx, gy)) return { x: gx, y: gy };
    for (var r = 1; r <= (maxR || 8); r++) {
      for (var dy = -r; dy <= r; dy++) for (var dx = -r; dx <= r; dx++) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
        if (tileFreeForPath(state, gx + dx, gy + dy)) return { x: gx + dx, y: gy + dy };
      }
    }
    return null;
  }

  // Tile path (Dijkstra, 4-way) turned into a short list of waypoints.
  function findPath(state, sx, sy, gx, gy) {
    var w = state.world, W = w.w, H = w.h, N = W * H;
    var s = nearestFreeTile(state, sx, sy), g = nearestFreeTile(state, gx, gy);
    if (!s || !g) return [{ x: gx, y: gy }];
    var endPoint = tileFreeForPath(state, Math.floor(gx), Math.floor(gy)) ? { x: gx, y: gy } : { x: g.x + 0.5, y: g.y + 0.5 };
    var si = s.y * W + s.x, gi = g.y * W + g.x;
    if (si === gi) return [endPoint];
    var d = new Float32Array(N), prev = new Int32Array(N), done = new Uint8Array(N), i;
    for (i = 0; i < N; i++) { d[i] = 1e9; prev[i] = -1; }
    d[si] = 0;
    var DX = [1, -1, 0, 0], DY = [0, 0, 1, -1];
    for (;;) {
      var u = -1, best = 1e9;
      for (i = 0; i < N; i++) if (!done[i] && d[i] < best) { best = d[i]; u = i; }
      if (u < 0) break;
      done[u] = 1;
      if (u === gi) break;
      var ux = u % W, uy = (u / W) | 0;
      for (var k = 0; k < 4; k++) {
        var vx = ux + DX[k], vy = uy + DY[k];
        if (!tileFreeForPath(state, vx, vy)) continue;
        var vi = vy * W + vx;
        if (done[vi]) continue;
        var t = w.tiles[vi];
        var c = t === T.ROAD || t === T.BRIDGE ? 0.75 : t === T.FOREST ? 1.3 : t === T.STONE ? 1.2 : 1;
        if (d[u] + c < d[vi]) { d[vi] = d[u] + c; prev[vi] = u; }
      }
    }
    if (prev[gi] < 0) return [endPoint];
    var nodes = [];
    for (var cur = gi; cur >= 0; cur = prev[cur]) nodes.push(cur);
    nodes.reverse();
    var pts = [];
    for (i = 1; i < nodes.length - 1; i++) {
      var a = nodes[i - 1], b = nodes[i], c2 = nodes[i + 1];
      var d1x = (b % W) - (a % W), d1y = ((b / W) | 0) - ((a / W) | 0);
      var d2x = (c2 % W) - (b % W), d2y = ((c2 / W) | 0) - ((b / W) | 0);
      if (d1x !== d2x || d1y !== d2y) pts.push({ x: (b % W) + 0.5, y: ((b / W) | 0) + 0.5 });
    }
    pts.push(endPoint);
    return pts;
  }

  // Move a unit toward a point. Returns true when it has arrived.
  function stepToward(state, u, st, tx, ty, dt, stopDist, speedMul) {
    var dx = tx - u.x, dy = ty - u.y, d = Math.sqrt(dx * dx + dy * dy);
    if (d <= stopDist || d < 1e-6) return true;
    var step = Math.min(st.speed * (speedMul || 1) * dt, d - stopDist);
    if (step <= 0) return true;
    var nx = u.x + dx / d * step, ny = u.y + dy / d * step;
    u.facing = Math.atan2(dy, dx);
    if (canWalk(state, nx, ny)) { u.x = nx; u.y = ny; return false; }
    if (canWalk(state, nx, u.y)) { u.x = nx; return false; }
    if (canWalk(state, u.x, ny)) { u.y = ny; return false; }
    return false;
  }

  // ---------- spawning / recruiting ----------
  function spawnUnit(state, side, role, x, y, opts) {
    opts = opts || {};
    var civId = side === 'player' ? state.civId : state.rivalCivId;
    var s = CC.unitStatsCached(civId, role);
    var pos = findFreeNear(state, x, y, 8);
    var u = {
      id: state.nextUnitId++, side: side, civ: civId, role: role, x: pos.x, y: pos.y,
      hp: s.hp, maxHp: s.hp, morale: s.morale, maxMorale: s.morale,
      stance: opts.stance || 'aggressive', order: opts.order || null,
      post: { x: opts.post ? opts.post.x : pos.x, y: opts.post ? opts.post.y : pos.y },
      targetId: null, targetKind: null, reloadT: 0.2 + Math.random() * 0.5, combatT: 0,
      routing: false, dead: false, facing: 0, hitT: 0, aura: 0, auraAtk: 1, flash: 0
    };
    if (opts.targetId != null) { u.targetId = opts.targetId; u.targetKind = opts.targetKind || 'unit'; }
    state.units.push(u);
    return u;
  }

  function homePoint(state, side) {
    for (var i = 0; i < state.buildings.length; i++) {
      var b = state.buildings[i];
      if (b.side === side && b.type === 'towncenter') return bCenter(b);
    }
    var L = CC.LAYOUT[side === 'player' ? 'player' : 'rival'];
    return { x: L.tc.x + 1.5, y: L.tc.y + 1.5 };
  }

  function spawnStartUnits(state) {
    spawnUnit(state, 'player', 'spearman', 11.2, 21.6, { stance: 'aggressive' });
    spawnUnit(state, 'player', 'spearman', 12.1, 22.3, { stance: 'aggressive' });
    spawnUnit(state, 'player', 'peasant', 11.3, 19.3, { stance: 'aggressive' });
    CC.GARRISON.start.forEach(function (pair) {
      for (var i = 0; i < pair[1]; i++) {
        var p = { x: 32.9, y: 22.2 };
        var u = spawnUnit(state, 'rival', pair[0], p.x, p.y, { stance: 'hold' });
        u.guard = true;
        u.post = { x: u.x, y: u.y };
      }
    });
  }

  function hasBarracks(state) {
    for (var i = 0; i < state.buildings.length; i++) if (state.buildings[i].side === 'player' && state.buildings[i].type === 'barracks') return state.buildings[i];
    return null;
  }

  function recruit(state, role) {
    if (!CC.ROLES[role]) return { ok: false, msg: 'Unknown unit' };
    if (state.status !== 'playing') return { ok: false, msg: 'The game is over' };
    if (!hasBarracks(state)) return { ok: false, msg: 'Build a Barracks first' };
    var army = 0, i;
    for (i = 0; i < state.units.length; i++) if (state.units[i].side === 'player' && !state.units[i].dead) army++;
    army += state.recruitQueue.length;
    if (army >= CC.WIN.armyCap) return { ok: false, msg: 'Army is at its limit (' + CC.WIN.armyCap + ')' };
    var cost = CC.ROLES[role].cost;
    if (!CC.economy.canAfford(state.res, cost)) return { ok: false, msg: 'Not enough resources' };
    CC.economy.pay(state, cost);
    state.recruitQueue.push({ role: role, t: CC.ROLES[role].time, total: CC.ROLES[role].time });
    return { ok: true };
  }

  function tickRecruit(state, dt) {
    var q = state.recruitQueue;
    if (!q || !q.length) return;
    var bks = hasBarracks(state);
    if (!bks) return;                     // queue waits for a barracks
    q[0].t -= dt;
    if (q[0].t > 0) return;
    var role = q.shift().role;
    var s = CC.unitStatsCached(state.civId, role);
    var u = spawnUnit(state, 'player', role, bks.x - 0.6, bks.y + bks.h + 0.6, { stance: 'aggressive' });
    u.post = { x: u.x, y: u.y };
    CC.event(state, s.name + ' is ready', 'good');
    state.stats.recruited = (state.stats.recruited || 0) + 1;
  }

  // ---------- damage, death, rout ----------
  function killUnit(state, u, attacker) {
    u.dead = true; u.hp = 0;
    if (u.side === 'player') {
      state.stats.losses = (state.stats.losses || 0) + 1;
      if (state.time - (state.rates.lastLossMsg || -99) > 3) {
        state.rates.lastLossMsg = state.time;
        CC.event(state, CC.battle.unitName(u) + ' has fallen', 'bad');
      }
    } else {
      state.stats.kills = (state.stats.kills || 0) + 1;
    }
  }

  function damageUnit(state, attacker, u, dmg) {
    if (u.dead) return;
    u.hp -= dmg; u.hitT = 0.25; u.combatT = 3.5;
    if (attacker) {
      attacker.combatT = 3.5;
      attacker.morale = Math.min(attacker.maxMorale, attacker.morale + 0.8);
    }
    var loss = dmg / u.maxHp * 100 * 0.5 * (u.aura > 0 ? 0.65 : 1);
    u.morale -= loss;
    if (u.hp <= 0) { killUnit(state, u, attacker); return; }
    if (u.morale <= 0 && !u.routing) {
      u.routing = true; u.targetId = null; u.targetKind = null; u.order = null;
      if (u.side === 'player' && state.time - (state.rates.lastRoutMsg || -99) > 4) {
        state.rates.lastRoutMsg = state.time;
        CC.event(state, CC.battle.unitName(u) + ' lost heart and routs!', 'bad');
      }
    }
  }

  function destroyBuilding(state, b) {
    var i = state.buildings.indexOf(b);
    if (i >= 0) state.buildings.splice(i, 1);
    if (b.side === 'player') CC.event(state, 'Your ' + B[b.type].name + ' was destroyed!', 'bad');
    else CC.event(state, 'Rival ' + B[b.type].name + ' destroyed', 'good');
    if (b.side === 'player') state.stats.buildingsLost = (state.stats.buildingsLost || 0) + 1;
    else state.stats.buildingsRazed = (state.stats.buildingsRazed || 0) + 1;
    if (b.type === 'towncenter') {
      if (b.side === 'rival') { state.status = 'won'; state.endReason = 'conquest'; }
      else { state.status = 'lost'; state.endReason = 'fallen'; }
    }
  }

  function applyHit(state, attacker, kind, id, dmg) {
    if (kind === 'building') {
      var b = lookupBuilding(state, id);
      if (!b) return;
      b.hp -= dmg; b.hitT = 0.3;
      if (b.hp <= 0) destroyBuilding(state, b);
      return;
    }
    var u = lookupUnit(state, id);
    if (u) damageUnit(state, attacker, u, dmg);
  }

  // ---------- targeting and combat ----------
  function autoTarget(state, u, st, hold) {
    var aggro = hold ? (st.ranged ? st.range + 0.3 : st.range + 0.7) : Math.max(1.5, st.aggro);
    var best = null, bestD = 1e9, i, v, d;
    for (i = 0; i < state.units.length; i++) {
      v = state.units[i];
      if (v.dead || v.routing || v.side === u.side) continue;
      d = dist(u.x, u.y, v.x, v.y);
      if (d <= aggro && d < bestD) { bestD = d; best = { kind: 'unit', id: v.id, ref: v }; }
    }
    if (best) return best;
    var bAggro = hold ? (st.ranged ? st.range + 0.3 : st.range + 0.8) : aggro + 0.8;
    for (i = 0; i < state.buildings.length; i++) {
      v = state.buildings[i];
      if (v.side === u.side) continue;
      d = distToRect(u.x, u.y, v);
      if (d <= bAggro && d < bestD) { bestD = d; best = { kind: 'building', id: v.id, ref: v }; }
    }
    return best;
  }

  function hitDamage(u, st, tgt, isB) {
    if (isB) {
      var multB = BD[u.role] || BD._default;
      return Math.max(1, (st.atk * u.auraAtk * multB - CC.BUILDING_ARMOR) * 0.85);
    }
    var mult = CC.counterMult(u.role, tgt.role);
    var d2 = st.atk * u.auraAtk * mult - stats(tgt).armor;
    return Math.max(1, d2 * 0.85);
  }

  function fire(state, u, st, tgt, isB) {
    u.reloadT = st.reload; u.combatT = 3.5; u.flash = 0.2;
    if (isB) u.facing = Math.atan2((tgt.y + tgt.h / 2) - u.y, (tgt.x + tgt.w / 2) - u.x);
    else u.facing = Math.atan2(tgt.y - u.y, tgt.x - u.x);
    var dmg = hitDamage(u, st, tgt, isB);
    if (st.ranged) {
      var tp = isB ? nearestPointOnRect(u.x, u.y, tgt) : { x: tgt.x, y: tgt.y };
      var dd = dist(u.x, u.y, tp.x, tp.y);
      state.projectiles.push({
        kind: st.siege ? 'stone' : 'arrow', side: u.side, sx: u.x, sy: u.y, tx: tp.x, ty: tp.y,
        t: 0, dur: Math.max(0.25, dd / (st.siege ? 9 : 15)), dmg: dmg, attackerId: u.id,
        targetKind: isB ? 'building' : 'unit', targetId: tgt.id, splash: st.splash || 0
      });
    } else {
      applyHit(state, u, isB ? 'building' : 'unit', tgt.id, dmg);
    }
  }

  function followOrder(state, u, st, dt) {
    var o = u.order;
    if (!o || !o.pts || o.i >= o.pts.length) { u.order = null; return; }
    var p = o.pts[o.i], ox = u.x, oy = u.y;
    var arrived = stepToward(state, u, st, p.x, p.y, dt, 0.14);
    if (arrived) { o.i++; o.stuck = 0; if (o.i >= o.pts.length) u.order = null; return; }
    // stuck check: if the unit could not move for a second, give up the order
    if (dist(ox, oy, u.x, u.y) < st.speed * dt * 0.25) {
      o.stuck = (o.stuck || 0) + dt;
      if (o.stuck > 1.0) { u.order = null; o.stuck = 0; }
    } else o.stuck = 0;
  }

  function updateUnit(state, u, dt) {
    var st = stats(u), tgt = null, tk = null, obj = null, isB, hold, d, reach, tp;
    u.combatT = Math.max(0, u.combatT - dt);
    u.hitT = Math.max(0, u.hitT - dt);
    u.flash = Math.max(0, u.flash - dt);
    // self-heal: if something was built on top of this unit, step to the nearest free tile
    if (!canWalk(state, u.x, u.y)) { var free = findFreeNear(state, u.x, u.y, 6); u.x = free.x; u.y = free.y; }

    if (u.routing) {
      var home = homePoint(state, u.side);
      stepToward(state, u, st, home.x, home.y, dt, 1.3, 1.3);
      if (dist(u.x, u.y, home.x, home.y) < 1.9) {
        u.dead = true; u.fled = true;
        if (u.side === 'player') {
          state.stats.fled = (state.stats.fled || 0) + 1;
          CC.event(state, CC.battle.unitName(u) + ' broke and fled the field', 'bad');
        }
      }
      return;
    }

    if (u.combatT <= 0) u.morale = Math.min(u.maxMorale, u.morale + (2.5 + u.aura * 2) * dt);

    // an explicit attack order pins the target until it dies
    if (u.order && u.order.type === 'attack') {
      var ot = u.order.kind === 'unit' ? lookupUnit(state, u.order.id) : lookupBuilding(state, u.order.id);
      if (ot) { u.targetId = u.order.id; u.targetKind = u.order.kind; }
      else { u.order = null; u.targetId = null; u.targetKind = null; }
    }
    if (u.targetId != null) {
      tk = u.targetKind === 'building' ? 'building' : 'unit';
      obj = tk === 'building' ? lookupBuilding(state, u.targetId) : lookupUnit(state, u.targetId);
      if (!obj || obj.dead) { obj = null; u.targetId = null; u.targetKind = null; }
    }
    hold = (u.stance === 'hold' && !(u.order && u.order.type === 'attack')) || st.support;
    if (!obj) {
      tgt = autoTarget(state, u, st, hold);
      if (tgt) { u.targetId = tgt.id; u.targetKind = tgt.kind; tk = tgt.kind; obj = tgt.ref; }
    }

    if (obj) {
      isB = tk === 'building';
      d = isB ? distToRect(u.x, u.y, obj) : dist(u.x, u.y, obj.x, obj.y);
      reach = isB ? (st.ranged ? st.range : 0.5 + (st.range - 1.0) * 0.5) : (st.ranged ? st.range : st.range + 0.25);
      if (d > reach * 0.9 && !hold) {
        tp = isB ? nearestPointOnRect(u.x, u.y, obj) : { x: obj.x, y: obj.y };
        stepToward(state, u, st, tp.x, tp.y, dt, reach * 0.9);
      }
      d = isB ? distToRect(u.x, u.y, obj) : dist(u.x, u.y, obj.x, obj.y);
      if (d <= reach + 0.3) {
        if (u.reloadT <= 0) fire(state, u, st, obj, isB);
      } else if (hold) {
        u.targetId = null; u.targetKind = null;
      }
    } else if (u.order) {
      followOrder(state, u, st, dt);
    }
    u.reloadT = Math.max(0, u.reloadT - dt);
  }

  // ---------- towers ----------
  function updateTowers(state, dt) {
    for (var i = 0; i < state.buildings.length; i++) {
      var b = state.buildings[i], def = B[b.type];
      if (!def.tower) continue;
      b.towerT = (b.towerT || 0) - dt;
      if (b.towerT > 0) continue;
      var c = bCenter(b), best = null, bestD = def.tower.range, j;
      for (j = 0; j < state.units.length; j++) {
        var u = state.units[j];
        if (u.dead || u.side === b.side) continue;
        var d = dist(c.x, c.y, u.x, u.y);
        if (d <= bestD) { bestD = d; best = u; }
      }
      if (!best) continue;
      var civ = CC.getCiv(b.side === 'player' ? state.civId : state.rivalCivId);
      var mul = (civ.eco && civ.eco.towerAtk) || 1;
      var dmg = Math.max(1, (def.tower.atk * mul - stats(best).armor * 0.5) * 0.9);
      state.projectiles.push({
        kind: 'tower', side: b.side, sx: c.x, sy: c.y, tx: best.x, ty: best.y, t: 0,
        dur: Math.max(0.2, dist(c.x, c.y, best.x, best.y) / 15), dmg: dmg, attackerId: null,
        targetKind: 'unit', targetId: best.id, splash: 0
      });
      b.towerT = def.tower.reload;
      b.flash = 0.15;
    }
  }

  // ---------- projectiles ----------
  function updateProjectiles(state, dt) {
    var ps = state.projectiles, i, j;
    for (i = ps.length - 1; i >= 0; i--) {
      var p = ps[i];
      p.t += dt;
      if (p.t < p.dur) continue;
      var ex = p.tx, ey = p.ty, attacker = p.attackerId != null ? lookupUnit(state, p.attackerId) : null;
      if (p.targetKind === 'building') {
        var b = lookupBuilding(state, p.targetId);
        if (b) { ex = clamp(p.tx, b.x, b.x + b.w); ey = clamp(p.ty, b.y, b.y + b.h); applyHit(state, attacker, 'building', b.id, p.dmg); }
      } else {
        var u = lookupUnit(state, p.targetId);
        if (u) { ex = u.x; ey = u.y; applyHit(state, attacker, 'unit', u.id, p.dmg); }
      }
      if (p.kind === 'stone' && p.splash > 0) {
        var victims = state.units.slice();
        for (j = 0; j < victims.length; j++) {
          var v = victims[j];
          if (v.dead || v.side === p.side || v.id === p.targetId) continue;
          if (dist(v.x, v.y, ex, ey) <= p.splash) applyHit(state, attacker, 'unit', v.id, Math.max(1, p.dmg * 0.5 - stats(v).armor));
        }
      }
      ps.splice(i, 1);
    }
  }

  function separate(state) {
    var us = state.units, n = us.length, i, j;
    for (i = 0; i < n; i++) {
      var a = us[i];
      if (a.dead) continue;
      for (j = i + 1; j < n; j++) {
        var b = us[j];
        if (b.dead) continue;
        var dx = b.x - a.x, dy = b.y - a.y;
        if (dx > 0.6 || dx < -0.6 || dy > 0.6 || dy < -0.6) continue;
        var d = Math.sqrt(dx * dx + dy * dy), min = 0.52;
        if (d >= min) continue;
        if (d < 0.001) { dx = (i % 2 ? 1 : -1) * 0.01; dy = 0.012; d = 0.0156; }
        var push = (min - d) * 0.5, ux = dx / d * push, uy = dy / d * push;
        if (canWalk(state, a.x - ux, a.y - uy)) { a.x -= ux; a.y -= uy; }
        if (canWalk(state, b.x + ux, b.y + uy)) { b.x += ux; b.y += uy; }
      }
    }
  }

  function tick(state, dt) {
    var i, j, u, v, s, ss;
    // morale auras from support units
    for (i = 0; i < state.units.length; i++) { state.units[i].aura = 0; state.units[i].auraAtk = 1; }
    for (i = 0; i < state.units.length; i++) {
      s = state.units[i];
      if (s.dead || s.routing) continue;
      ss = stats(s);
      if (!ss.support) continue;
      for (j = 0; j < state.units.length; j++) {
        v = state.units[j];
        if (v.dead || v.routing || v.side !== s.side) continue;
        if (dist(s.x, s.y, v.x, v.y) <= ss.aura) {
          if (ss.auraMorale > v.aura) v.aura = ss.auraMorale;
          if (ss.auraAtk > v.auraAtk) v.auraAtk = ss.auraAtk;
        }
      }
    }
    updateTowers(state, dt);
    for (i = 0; i < state.units.length; i++) { u = state.units[i]; if (!u.dead) updateUnit(state, u, dt); }
    updateProjectiles(state, dt);
    separate(state);
    for (i = state.units.length - 1; i >= 0; i--) if (state.units[i].dead) state.units.splice(i, 1);
    if (state.selection && state.selection.length) {
      state.selection = state.selection.filter(function (id) { var x = lookupUnit(state, id); return !!(x && x.side === 'player'); });
    }
    tickRecruit(state, dt);
  }

  // ---------- player commands ----------
  function commandMove(state, ids, x, y) {
    var units = [], i, cx = 0, cy = 0;
    for (i = 0; i < ids.length; i++) {
      var u = lookupUnit(state, ids[i]);
      if (u && u.side === 'player' && !u.routing) { units.push(u); cx += u.x; cy += u.y; }
    }
    if (!units.length) return 0;
    cx /= units.length; cy /= units.length;
    var dx = x - cx, dy = y - cy, len = Math.sqrt(dx * dx + dy * dy) || 1;
    var px = -dy / len, py = dx / len;
    var base = findPath(state, cx, cy, x, y);
    var n = units.length;
    for (i = 0; i < n; i++) {
      var un = units[i];
      var off = (i - (n - 1) / 2) * 0.9;
      var ox = x + px * off, oy = y + py * off;
      if (!canWalk(state, ox, oy)) { ox = x; oy = y; }
      var pts = base.slice();
      pts[pts.length - 1] = { x: ox, y: oy };
      un.order = { type: 'move', pts: pts, i: 0 };
      un.targetId = null; un.targetKind = null;
      un.post = { x: un.x, y: un.y };
    }
    return units.length;
  }

  function commandAttack(state, ids, kind, id) {
    var n = 0;
    for (var i = 0; i < ids.length; i++) {
      var u = lookupUnit(state, ids[i]);
      if (!u || u.side !== 'player' || u.routing) continue;
      u.order = { type: 'attack', kind: kind, id: id };
      u.targetId = id; u.targetKind = kind;
      u.post = { x: u.x, y: u.y };
      n++;
    }
    return n;
  }

  function commandAssault(state, ids, x, y, via) {
    // used by the AI: march along via points, then attack things near (x, y)
    for (var i = 0; i < ids.length; i++) {
      var u = lookupUnit(state, ids[i]);
      if (!u || u.routing) continue;
      var pts = (via || []).slice();
      var off = (i - (ids.length - 1) / 2) * 0.8;
      pts.push({ x: x + off * 0.6, y: y + off * 0.8 });
      u.order = { type: 'assault', pts: pts, i: 0 };
      u.targetId = null; u.targetKind = null;
      u.stance = 'aggressive';
      u.post = { x: u.x, y: u.y };
    }
  }

  function setStance(state, ids, stance) {
    var n = 0;
    for (var i = 0; i < ids.length; i++) {
      var u = lookupUnit(state, ids[i]);
      if (!u || u.side !== 'player') continue;
      u.stance = stance;
      if (stance === 'hold') {
        u.post = { x: u.x, y: u.y };
        if (u.order && u.order.type === 'move') u.order = null;
        if (u.order && u.order.type === 'attack') u.order = null;
        u.targetId = null; u.targetKind = null;
      }
      n++;
    }
    return n;
  }

  function unitAt(state, x, y, side, maxDist) {
    var best = null, bestD = maxDist || 0.85;
    for (var i = 0; i < state.units.length; i++) {
      var u = state.units[i];
      if (u.dead || (side && u.side !== side)) continue;
      var d = dist(x, y, u.x, u.y);
      if (d < bestD) { bestD = d; best = u; }
    }
    return best;
  }

  CC.battle = {
    tick: tick, spawnUnit: spawnUnit, spawnStartUnits: spawnStartUnits, recruit: recruit,
    commandMove: commandMove, commandAttack: commandAttack, commandAssault: commandAssault,
    setStance: setStance, unitAt: unitAt, findPath: findPath, canWalk: canWalk, findFreeNear: findFreeNear,
    homePoint: homePoint, lookupUnit: lookupUnit, lookupBuilding: lookupBuilding,
    stats: stats, unitName: function (u) { return stats(u).name; }
  };
})(window.CC = window.CC || {});
