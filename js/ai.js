/* Crown & Coin - ai.js
 * Owner: the rival realm. It musters attack waves that march down the road,
 * keeps a town garrison, and sends alerted defenders after your buildings.
 * No DOM access here.
 */
(function (CC) {
  'use strict';

  function init(state) {
    state.ai = {
      waveNo: 0,
      nextWave: CC.WAVES[0].at,
      reinforceT: CC.GARRISON.reinforceEvery,
      thinkT: 1.5
    };
  }

  function hasBarracks(state, side) {
    for (var i = 0; i < state.buildings.length; i++) {
      var b = state.buildings[i];
      if (b.side === side && b.type === 'barracks') return b;
    }
    return null;
  }

  function guardCount(state) {
    var n = 0;
    for (var i = 0; i < state.units.length; i++) if (state.units[i].side === 'rival' && state.units[i].guard) n++;
    return n;
  }

  function spawnGuard(state, role) {
    var u = CC.battle.spawnUnit(state, 'rival', role, 32.9, 22.2, { stance: 'hold' });
    u.guard = true;
    u.post = { x: u.x, y: u.y };
    return u;
  }

  function reinforce(state) {
    if (guardCount(state) >= CC.GARRISON.max) return;
    if (!hasBarracks(state, 'rival')) return;
    var order = ['spearman', 'archer', 'manatarms', 'crossbow', 'horseman', 'knight', 'support', 'crossbow'];
    var n = state.ai.reinforced || 0;
    spawnGuard(state, order[n % order.length]);
    state.ai.reinforced = n + 1;
  }

  function spawnWave(state) {
    var ai = state.ai, idx = Math.min(ai.waveNo, CC.WAVES.length - 1);
    var w = CC.WAVES[idx];
    var L = CC.LAYOUT.player, R = CC.LAYOUT.rival;
    var tc = { x: L.tc.x + 1.5, y: L.tc.y + 1.5 };
    var via = (state.world.roadPath || []).slice().reverse().map(function (p) { return { x: p.x, y: p.y }; });
    via.push(tc);
    var ids = [], i;
    var list = w.units.slice();
    var extra = ai.waveNo - (CC.WAVES.length - 1);
    if (extra > 0) list.push(['spearman', Math.min(5, extra)]);
    for (i = 0; i < list.length; i++) {
      for (var n = 0; n < list[i][1]; n++) {
        var u = CC.battle.spawnUnit(state, 'rival', list[i][0], 32.4, 22.6, { stance: 'aggressive' });
        u.guard = false;
        ids.push(u.id);
      }
    }
    CC.battle.commandAssault(state, ids, tc.x, tc.y, via);
    CC.event(state, 'Enemy war band (' + ids.length + ' strong) is marching on your town!', 'bad');
    state.stats.waves = (state.stats.waves || 0) + 1;
    ai.waveNo++;
    var next = CC.WAVES[ai.waveNo];
    ai.nextWave = next ? next.at : state.time + CC.WAVE_REPEAT;
  }

  function nearestPlayerBuilding(state, x, y) {
    var best = null, bestD = 1e9;
    for (var i = 0; i < state.buildings.length; i++) {
      var b = state.buildings[i];
      if (b.side !== 'player') continue;
      var cx = b.x + b.w / 2, cy = b.y + b.h / 2;
      var d = Math.abs(cx - x) + Math.abs(cy - y);
      if (b.type === 'towncenter') d -= 8;          // prefer the town centre
      if (d < bestD) { bestD = d; best = b; }
    }
    return best;
  }

  function think(state) {
    for (var i = 0; i < state.units.length; i++) {
      var u = state.units[i];
      if (u.dead || u.side !== 'rival' || u.routing || u.guard) continue;
      if (u.targetId != null) continue;
      if (u.order && u.order.pts && u.order.i < u.order.pts.length) continue;   // still marching
      var b = nearestPlayerBuilding(state, u.x, u.y);
      if (!b) continue;
      var tx = b.x + b.w / 2, ty = b.y + b.h / 2;
      var path = CC.battle.findPath(state, u.x, u.y, tx, ty);
      var dest = path[path.length - 1];
      CC.battle.commandAssault(state, [u.id], dest.x, dest.y, path.slice(0, -1));
    }
  }

  function tick(state, dt) {
    var ai = state.ai;
    if (!ai) return;
    if (state.time >= ai.nextWave) spawnWave(state);
    if (state.time >= ai.reinforceT) {
      ai.reinforceT = state.time + CC.GARRISON.reinforceEvery;
      reinforce(state);
    }
    if (state.time >= ai.thinkT) {
      ai.thinkT = state.time + 1.2;
      think(state);
    }
  }

  CC.ai = { init: init, tick: tick, spawnWave: spawnWave };
})(window.CC = window.CC || {});
