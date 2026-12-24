/* Crown & Coin - village.js
 * Owner: villagers. Training at the Town Centre, jobs at buildings or resource
 * tiles, walking to the workplace, the worker yield tick, population rules and
 * idle villagers. No DOM access here.
 *
 * A villager unit is role 'peasant'. Job fields on the unit:
 *   jobId    - building id when working at a building (also in b.workers)
 *   jobKind  - null | 'building' | 'tile'
 *   jobTx/jobTy - resource tile when jobKind === 'tile'
 *   workState - 'idle' | 'walk' | 'working'
 *   jobStand - {x, y} tile point where the villager works
 */
(function (CC) {
  'use strict';
  var B = CC.BUILDINGS, T = CC.T, TAU = Math.PI * 2;

  function dist(ax, ay, bx, by) { var dx = ax - bx, dy = ay - by; return Math.sqrt(dx * dx + dy * dy); }

  function normalize(state) {
    if (!state.villQueue) state.villQueue = [];
    if (!state.ai) state.ai = {};
    if (!state.ai.res) state.ai.res = { food: 80, gold: 40, wood: 30, planks: 20, stone: 15, bricks: 0 };
    for (var i = 0; i < state.buildings.length; i++) if (!state.buildings[i].workers) state.buildings[i].workers = [];
    for (var j = 0; j < state.units.length; j++) {
      var u = state.units[j];
      if (u.role !== 'peasant') continue;
      if (u.jobKind === undefined) u.jobKind = null;
      if (u.jobId === undefined) u.jobId = null;
      if (!u.workState) u.workState = 'idle';
    }
  }

  function init(state) {
    state.villQueue = [];
    normalize(state);
    // task the rival's starting villagers to the rival farm and lodge
    var n = 0;
    for (var i = 0; i < state.units.length; i++) {
      var u = state.units[i];
      if (u.side !== 'rival' || u.role !== 'peasant' || u.jobKind) continue;
      taskRival(state, u, n++);
    }
  }

  function tcOf(state, side) {
    for (var i = 0; i < state.buildings.length; i++) {
      var b = state.buildings[i];
      if (b.side === side && b.type === 'towncenter') return b;
    }
    return null;
  }

  function isAlive(state, id) { var u = CC.battle.lookupUnit(state, id); return !!(u && u.role === 'peasant' && u.side === 'player'); }

  // ---------- population ----------
  function popUsed(state) {
    var n = 0, i;
    for (i = 0; i < state.units.length; i++) { var u = state.units[i]; if (!u.dead && u.side === 'player') n++; }
    n += (state.villQueue ? state.villQueue.length : 0) + (state.recruitQueue ? state.recruitQueue.length : 0);
    return n;
  }
  function popLimit(state, side) {
    side = side || 'player';
    var n = 0, hasTc = false;
    for (var i = 0; i < state.buildings.length; i++) {
      var b = state.buildings[i];
      if (b.side !== side) continue;
      if (b.type === 'towncenter') hasTc = true;
      if (b.type === 'house') n += CC.HOUSE.cap[(b.level || 1) - 1] || 0;
    }
    return (hasTc ? CC.POP.base : 0) + n;
  }
  function armyCount(state) {
    var n = 0, i;
    for (i = 0; i < state.units.length; i++) { var u = state.units[i]; if (!u.dead && u.side === 'player' && u.role !== 'peasant') n++; }
    n += (state.recruitQueue ? state.recruitQueue.length : 0);
    return n;
  }

  // ---------- training villagers at the Town Centre ----------
  function trainVillager(state) {
    if (state.status !== 'playing') return { ok: false, msg: 'The game is over' };
    var tc = tcOf(state, 'player');
    if (!tc) return { ok: false, msg: 'You need a Town Centre' };
    if (state.villQueue.length >= CC.VILLAGER.maxQueue) return { ok: false, msg: 'The Town Centre queue is full' };
    if (popUsed(state) >= popLimit(state, 'player')) return { ok: false, msg: 'Population limit reached (' + popUsed(state) + '/' + popLimit(state, 'player') + '). Build a House.' };
    var cost = CC.VILLAGER.cost;
    if (!CC.economy.canAfford(state.res, cost)) return { ok: false, msg: 'Not enough resources for a villager (needs ' + cost.food + ' food, ' + cost.gold + ' gold)' };
    CC.economy.pay(state, cost);
    state.villQueue.push({ t: CC.VILLAGER.time, total: CC.VILLAGER.time });
    return { ok: true };
  }

  function spawnVillager(state, side, x, y) {
    var u = CC.battle.spawnUnit(state, side, 'peasant', x, y, { stance: 'hold' });
    u.post = { x: u.x, y: u.y };
    u.jobId = null; u.jobKind = null; u.workState = 'idle'; u.jobStand = null; u.gatherT = 0;
    return u;
  }

  function tickQueue(state, dt) {
    var q = state.villQueue;
    if (!q || !q.length) return;
    var tc = tcOf(state, 'player');
    if (!tc) return;
    q[0].t -= dt;
    if (q[0].t > 0) return;
    q.shift();
    var u = spawnVillager(state, 'player', tc.x + 1.5, tc.y + 3.4);
    CC.event(state, 'A new villager is ready. Tap a building or a resource tile to give a job.', 'good');
    state.stats.recruited = (state.stats.recruited || 0) + 1;
  }

  // ---------- job helpers ----------
  function resourceAt(state, tx, ty) {
    tx = Math.floor(tx); ty = Math.floor(ty);
    var w = state.world;
    if (tx < 0 || ty < 0 || tx >= w.w || ty >= w.h) return null;
    var i = ty * w.w + tx, t = w.tiles[i];
    if (t === T.FOREST && w.amt[i] > 0) return { tx: tx, ty: ty, good: 'wood', kind: 'forest' };
    if (t === T.STONE && w.amt[i] > 0) return { tx: tx, ty: ty, good: 'stone', kind: 'stone' };
    if (t === T.GOLD && w.amt[i] > 0) return { tx: tx, ty: ty, good: 'gold', kind: 'gold' };
    return null;
  }

  function buildingCenter(b) { return { x: b.x + b.w / 2, y: b.y + b.h / 2 }; }

  function freeTileNear(state, tx, ty, bx, by) {
    // nearest walkable tile around (tx, ty) to the point (bx, by)
    var w = state.world, best = null, bestD = 1e9;
    for (var r = 1; r <= 3 && !best; r++) {
      for (var dy = -r; dy <= r; dy++) for (var dx = -r; dx <= r; dx++) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
        var x = tx + dx, y = ty + dy;
        if (x < 0 || y < 0 || x >= w.w || y >= w.h) continue;
        if (w.tiles[y * w.w + x] === T.WATER) continue;
        if (CC.city.buildingAtTile(state, x, y)) continue;
        var d = dist(x + 0.5, y + 0.5, bx, by);
        if (d < bestD) { bestD = d; best = { x: x + 0.5, y: y + 0.5 }; }
      }
    }
    return best || { x: tx + 0.5, y: ty + 0.5 };
  }

  function standForBuilding(state, b, u) {
    var c = buildingCenter(b), best = null, bestD = 1e9;
    for (var r = 1; r <= 2; r++) {
      for (var x = b.x - r; x <= b.x + b.w + r - 1; x++) for (var y = b.y - r; y <= b.y + b.h + r - 1; y++) {
        if (x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h) continue;
        if (r > 1 && x > b.x - 1 && x < b.x + b.w && y > b.y - 1 && y < b.y + b.h) continue;
        var w = state.world;
        if (x < 0 || y < 0 || x >= w.w || y >= w.h) continue;
        if (w.tiles[y * w.w + x] === T.WATER) continue;
        if (CC.city.buildingAtTile(state, x, y)) continue;
        var dx = x + 0.5 - c.x, dy = y + 0.5 - c.y, d = dx * dx + dy * dy;
        var du = dist(x + 0.5, y + 0.5, u.x, u.y);
        var score = d + du * 0.05 + Math.abs(dx - dy) * 0.4;   // favour the front faces
        if (score < bestD) { bestD = score; best = { x: x + 0.5, y: y + 0.5 }; }
      }
      if (best) break;
    }
    return best || { x: c.x, y: c.y + b.h / 2 + 0.6 };
  }

  function sendToStand(state, u, stand) {
    u.jobStand = stand;
    u.workState = 'walk';
    u.jobRetry = 0;
    CC.battle.commandMove(state, [u.id], stand.x, stand.y);
  }

  function clearJob(u) {
    u.jobId = null; u.jobKind = null; u.jobTx = -1; u.jobTy = -1;
    u.workState = 'idle'; u.jobStand = null; u.gatherT = 0; u.order = null;
  }

  function dropFromBuilding(state, u) {
    if (u.jobId == null) return;
    var b = CC.battle.lookupBuilding(state, u.jobId);
    if (b && b.workers) {
      var i = b.workers.indexOf(u.id);
      if (i >= 0) b.workers.splice(i, 1);
    }
  }

  // Stop a villager's job (player move order, remove worker, building lost).
  function untask(state, unitId) {
    var u = CC.battle.lookupUnit(state, unitId);
    if (!u || u.role !== 'peasant') return;
    dropFromBuilding(state, u);
    clearJob(u);
  }
  function untaskAll(state, ids) { for (var i = 0; i < ids.length; i++) untask(state, ids[i]); }

  function sendIdleHome(state, u) {
    var tc = tcOf(state, u.side);
    if (!tc) return;
    var spot = freeTileNear(state, tc.x + 1, tc.y + tc.h, tc.x + 1.5, tc.y + tc.h + 1.2);
    if (dist(u.x, u.y, spot.x, spot.y) > 1.2) CC.battle.commandMove(state, [u.id], spot.x, spot.y);
  }

  function onUnitDeath(state, u) {
    if (u.role !== 'peasant') return;
    dropFromBuilding(state, u);
  }

  function onBuildingLost(state, b) {
    if (!b.workers || !b.workers.length) return;
    var ids = b.workers.slice();
    b.workers.length = 0;
    for (var i = 0; i < ids.length; i++) {
      var u = CC.battle.lookupUnit(state, ids[i]);
      if (u) { clearJob(u); sendIdleHome(state, u); }
    }
  }

  // ---------- tasking ----------
  function taskBuilding(state, ids, b, quiet) {
    var def = B[b.type], slots = def.workers || 0;
    if (!slots) return { ok: false, reason: def.name + ' has no worker jobs' };
    if (b.side !== 'player') return { ok: false, reason: 'Not your building' };
    if (!b.workers) b.workers = [];
    var assigned = 0, full = 0, i, u;
    for (i = 0; i < ids.length; i++) {
      u = CC.battle.lookupUnit(state, ids[i]);
      if (!u || u.side !== 'player' || u.role !== 'peasant') continue;
      if (u.jobId === b.id) continue;
      if (b.workers.length >= slots) { full++; continue; }
      dropFromBuilding(state, u);
      u.jobId = b.id; u.jobKind = 'building'; u.jobTx = -1; u.jobTy = -1;
      b.workers.push(u.id);
      sendToStand(state, u, standForBuilding(state, b, u));
      assigned++;
    }
    return {
      ok: assigned > 0, assigned: assigned, full: full,
      reason: assigned ? '' : (full ? def.name + ' is full (' + slots + '/' + slots + ' workers)' : 'No villagers to assign')
    };
  }

  function taskTile(state, ids, tx, ty) {
    tx = Math.floor(tx); ty = Math.floor(ty);
    var res = resourceAt(state, tx, ty);
    if (!res) return { ok: false, reason: 'Nothing to gather here' };
    var assigned = 0, i, u, w = state.world, c = { x: tx + 0.5, y: ty + 0.5 };
    for (i = 0; i < ids.length; i++) {
      u = CC.battle.lookupUnit(state, ids[i]);
      if (!u || u.side !== 'player' || u.role !== 'peasant') continue;
      dropFromBuilding(state, u);
      u.jobId = null; u.jobKind = 'tile'; u.jobTx = tx; u.jobTy = ty; u.gatherT = 0;
      var stand = freeTileNear(state, tx, ty, u.x, u.y);
      if (stand.x === c.x && stand.y === c.y) stand = freeTileNear(state, tx, ty, tx + 1.6, ty + 1.6);
      sendToStand(state, u, stand);
      assigned++;
    }
    return { ok: assigned > 0, assigned: assigned, good: res.good, reason: assigned ? '' : 'No villagers to assign' };
  }

  function addWorker(state, bId) {
    var b = CC.battle.lookupBuilding(state, bId);
    if (!b || b.side !== 'player') return { ok: false, msg: 'Not your building' };
    var def = B[b.type], slots = def.workers || 0;
    if (!slots) return { ok: false, msg: def.name + ' does not need workers' };
    if (!b.workers) b.workers = [];
    if (b.workers.length >= slots) return { ok: false, msg: def.name + ' is full (' + slots + '/' + slots + ' workers)' };
    var c = buildingCenter(b), best = null, bestD = 1e9;
    for (var i = 0; i < state.units.length; i++) {
      var u = state.units[i];
      if (u.dead || u.side !== 'player' || u.role !== 'peasant' || u.jobKind) continue;
      var d = dist(u.x, u.y, c.x, c.y);
      if (d < bestD) { bestD = d; best = u; }
    }
    if (!best) return { ok: false, msg: 'No idle villagers. Train one at the Town Centre.' };
    var r = taskBuilding(state, [best.id], b);
    return { ok: r.ok, msg: r.ok ? '' : r.reason };
  }

  function removeWorker(state, bId) {
    var b = CC.battle.lookupBuilding(state, bId);
    if (!b || !b.workers || !b.workers.length) return { ok: false, msg: 'No workers here' };
    var id = b.workers.pop();
    var u = CC.battle.lookupUnit(state, id);
    if (u) { clearJob(u); sendIdleHome(state, u); }
    return { ok: true };
  }

  // Idle villagers of the player, in unit order.
  function idleVillagers(state) {
    var out = [];
    for (var i = 0; i < state.units.length; i++) {
      var u = state.units[i];
      if (!u.dead && u.side === 'player' && u.role === 'peasant' && !u.jobKind) out.push(u);
    }
    return out;
  }

  // ---------- rival villagers (fair AI economy) ----------
  function taskRival(state, u, n) {
    var wants = (n % 2 === 0) ? 'farm' : 'woodcutter';
    var b = null, i;
    for (i = 0; i < state.buildings.length; i++) {
      if (state.buildings[i].side !== 'rival' || state.buildings[i].type !== wants) continue;
      if (!state.buildings[i].workers) state.buildings[i].workers = [];
      if (state.buildings[i].workers.length < B[wants].workers) { b = state.buildings[i]; break; }
    }
    if (!b) {
      for (i = 0; i < state.buildings.length; i++) {
        var x = state.buildings[i];
        if (x.side === 'rival' && B[x.type].workers > 0 && (x.workers ? x.workers.length < B[x.type].workers : true)) { b = x; break; }
      }
    }
    if (!b) return false;
    if (!b.workers) b.workers = [];
    u.jobId = b.id; u.jobKind = 'building'; u.workState = 'walk';
    b.workers.push(u.id);
    sendToStand(state, u, standForBuilding(state, b, u));
    return true;
  }

  // ---------- per-tick jobs ----------
  function tickVillager(state, u, dt) {
    if (u.role !== 'peasant' || u.routing) return;
    if (!u.jobKind) {
      // idle: marker shows on the map
      return;
    }
    if (u.jobKind === 'building') {
      var b = CC.battle.lookupBuilding(state, u.jobId);
      if (!b) { clearJob(u); sendIdleHome(state, u); return; }
      if (!b.workers) b.workers = [];
      if (b.workers.indexOf(u.id) < 0) b.workers.push(u.id);
      if (u.workState === 'working') {
        var c = buildingCenter(b);
        if (!u.order) u.facing = Math.atan2(c.y - u.y, c.x - u.x);
        return;
      }
      if (!u.jobStand) u.jobStand = standForBuilding(state, b, u);
      var d = dist(u.x, u.y, u.jobStand.x, u.jobStand.y);
      if (d < 0.75) {
        u.workState = 'working'; u.order = null;
        var cc = buildingCenter(b);
        u.facing = Math.atan2(cc.y - u.y, cc.x - u.x);
      } else {
        u.jobRetry = (u.jobRetry || 0) - dt;
        if ((!u.order && d > 1.1 && u.jobRetry <= 0)) { u.jobRetry = 1.2; CC.battle.commandMove(state, [u.id], u.jobStand.x, u.jobStand.y); }
      }
      return;
    }
    if (u.jobKind === 'tile') {
      var res = resourceAt(state, u.jobTx, u.jobTy);
      if (!res) {
        clearJob(u); sendIdleHome(state, u);
        if (u.side === 'player') CC.event(state, 'A resource tile is empty. A villager is idle.', 'info');
        return;
      }
      if (u.workState === 'working') {
        if (!u.order) u.facing = Math.atan2(u.jobTy + 0.5 - u.y, u.jobTx + 0.5 - u.x);
        return;
      }
      if (!u.jobStand) u.jobStand = freeTileNear(state, u.jobTx, u.jobTy, u.x, u.y);
      var d2 = dist(u.x, u.y, u.jobStand.x, u.jobStand.y);
      if (d2 < 0.75) {
        u.workState = 'working'; u.order = null;
        u.facing = Math.atan2(u.jobTy + 0.5 - u.y, u.jobTx + 0.5 - u.x);
      } else {
        u.jobRetry = (u.jobRetry || 0) - dt;
        if ((!u.order && d2 > 1.1 && u.jobRetry <= 0)) { u.jobRetry = 1.2; CC.battle.commandMove(state, [u.id], u.jobStand.x, u.jobStand.y); }
      }
    }
  }

  // Direct gathering from a resource tile by a working villager.
  function tickTileGather(state, u, dt) {
    if (u.role !== 'peasant' || u.jobKind !== 'tile' || u.workState !== 'working' || u.routing) return;
    var w = state.world, i = u.jobTy * w.w + u.jobTx, t = w.tiles[i];
    var res = resourceAt(state, u.jobTx, u.jobTy);
    if (!res) return;
    var time = res.kind === 'forest' ? 1.5 : res.kind === 'stone' ? 2.0 : 2.6;
    if (res.kind === 'food') time = 1.8;
    var stock = u.side === 'player' ? state.res : (state.ai.res || null);
    if (!stock) return;
    u.gatherT = (u.gatherT || 0) + dt;
    if (u.gatherT < time) return;
    u.gatherT -= time;
    if (u.gatherT > time) u.gatherT = 0;
    if (w.amt[i] > 0) w.amt[i]--;
    stock[res.good] = (stock[res.good] || 0) + 1;
    if (u.side === 'player') state.stats.produced[res.good] = (state.stats.produced[res.good] || 0) + 1;
    if (w.amt[i] <= 0) {
      if (res.kind === 'forest') {
        w.tiles[i] = T.GRASS; w.amt[i] = 0;
        if (!state.regrow) state.regrow = [];
        state.regrow.push({ i: i, t: state.time + CC.REGROW.forest });
      }
      if (u.side === 'player') CC.event(state, 'The ' + CC.GOODS[res.good].name.toLowerCase() + ' deposit is used up. A villager is idle.', 'info');
      clearJob(u); sendIdleHome(state, u);
    }
  }

  function tick(state, dt) {
    tickQueue(state, dt);
    for (var i = 0; i < state.units.length; i++) {
      var u = state.units[i];
      if (u.dead || u.role !== 'peasant') continue;
      tickVillager(state, u, dt);
      if (!u.dead) tickTileGather(state, u, dt);
    }
    // prune dead or reassigned workers from building slots
    for (var j = 0; j < state.buildings.length; j++) {
      var b = state.buildings[j];
      if (!b.workers || !b.workers.length) continue;
      for (var k = b.workers.length - 1; k >= 0; k--) {
        var w = CC.battle.lookupUnit(state, b.workers[k]);
        if (!w || w.jobId !== b.id) b.workers.splice(k, 1);
      }
    }
  }

  CC.village = {
    init: init, normalize: normalize, tick: tick, trainVillager: trainVillager, spawnVillager: spawnVillager,
    resourceAt: resourceAt, taskBuilding: taskBuilding, taskTile: taskTile, taskRival: taskRival,
    addWorker: addWorker, removeWorker: removeWorker, untask: untask, untaskAll: untaskAll,
    idleVillagers: idleVillagers, onUnitDeath: onUnitDeath, onBuildingLost: onBuildingLost,
    popUsed: popUsed, popLimit: popLimit, armyCount: armyCount, tcOf: tcOf
  };
})(window.CC = window.CC || {});
