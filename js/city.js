/* Crown & Coin - city.js
 * Owner: buildings, placement rules, production chains, house growth
 * (peasants -> townsfolk) and demolition. No DOM access here.
 */
(function (CC) {
  'use strict';
  var B = CC.BUILDINGS, T = CC.T, H = CC.HOUSE;

  function tileIndex(state, tx, ty) { return ty * state.world.w + tx; }

  function buildingAtTile(state, tx, ty) {
    for (var i = 0; i < state.buildings.length; i++) {
      var b = state.buildings[i];
      if (tx >= b.x && tx < b.x + b.w && ty >= b.y && ty < b.y + b.h) return b;
    }
    return null;
  }

  function buildingAt(state, fx, fy) {
    return buildingAtTile(state, Math.floor(fx), Math.floor(fy));
  }

  function findForest(state, b, radius) {
    var w = state.world, W = w.w, R = radius || 3.4;
    var cx = b.x + b.w / 2, cy = b.y + b.h / 2, best = -1, bestD = 1e9;
    var y0 = Math.max(0, Math.floor(cy - R)), y1 = Math.min(w.h - 1, Math.ceil(cy + R));
    var x0 = Math.max(0, Math.floor(cx - R)), x1 = Math.min(W - 1, Math.ceil(cx + R));
    for (var ty = y0; ty <= y1; ty++) for (var tx = x0; tx <= x1; tx++) {
      var i = ty * W + tx;
      if (w.tiles[i] !== T.FOREST || w.amt[i] <= 0) continue;
      var dx = tx + 0.5 - cx, dy = ty + 0.5 - cy, d = dx * dx + dy * dy;
      if (d <= R * R && d < bestD) { bestD = d; best = i; }
    }
    return best;
  }

  function addBuilding(state, side, type, tx, ty) {
    var def = B[type];
    var b = {
      id: state.nextId++, side: side, type: type, x: tx, y: ty, w: def.w, h: def.h,
      hp: def.hp, maxHp: def.hp, level: 1, pop: 0, served: true, unservedT: 0, upT: 0,
      craftT: 0, status: 'ok', src: -1, deposit: 0, hitT: 0, nearMarket: true, nearChurch: true,
      match: 0
    };
    if (type === 'house') b.pop = (side === 'player') ? H.startPop : H.cap[0];
    if (type === 'quarry') {
      for (var dy = 0; dy < def.h; dy++) for (var dx = 0; dx < def.w; dx++) b.deposit += state.world.amt[tileIndex(state, tx + dx, ty + dy)];
    }
    if (def.prod && def.prod.source === 'forest') b.src = findForest(state, b);
    state.buildings.push(b);
    return b;
  }

  // Place the pre-built town centres, markets, houses, rival barracks and tower.
  function setupTowns(state) {
    CC.world.prebuilt().forEach(function (p) {
      addBuilding(state, p.side, p.type, p.x, p.y);
    });
  }

  function canPlace(state, type, tx, ty) {
    var def = B[type];
    if (!def) return { ok: false, reason: 'Unknown building' };
    if (type === 'towncenter') return { ok: false, reason: 'Cannot build a second Town Centre' };
    var w = state.world, W = w.w, Hh = w.h, i, dx, dy;
    if (tx < 0 || ty < 0 || tx + def.w > W || ty + def.h > Hh) return { ok: false, reason: 'Outside the map' };
    var want = (type === 'quarry') ? T.STONE : T.GRASS;
    for (dy = 0; dy < def.h; dy++) for (dx = 0; dx < def.w; dx++) {
      var x = tx + dx, y = ty + dy, t = w.tiles[y * W + x];
      if (buildingAtTile(state, x, y)) return { ok: false, reason: 'Something is already here' };
      if (t !== want) {
        if (type === 'quarry') {
          if (t === T.WATER || t === T.SAND) return { ok: false, reason: 'Cannot build on water or shore' };
          if (t === T.ROAD || t === T.BRIDGE) return { ok: false, reason: 'Cannot build on a road' };
          if (buildingAtTile(state, x, y)) return { ok: false, reason: 'Something is already here' };
          return { ok: false, reason: 'Must sit on a grey stone deposit' };
        }
        if (t === T.WATER || t === T.SAND) return { ok: false, reason: 'Cannot build on water or shore' };
        if (t === T.STONE) return { ok: false, reason: 'Stone ground: build a Quarry instead' };
        if (t === T.FOREST) return { ok: false, reason: 'Forest: build a Woodcutter to use the trees' };
        if (t === T.ROAD || t === T.BRIDGE) return { ok: false, reason: 'Cannot build on a road or bridge' };
        return { ok: false, reason: 'Blocked ground' };
      }
    }
    if (type === 'quarry') {
      var left = 0;
      for (dy = 0; dy < def.h; dy++) for (dx = 0; dx < def.w; dx++) left += w.amt[(ty + dy) * W + tx + dx];
      if (left <= 0) return { ok: false, reason: 'This stone deposit is empty' };
    }
    if (type === 'woodcutter') {
      if (findForest(state, { x: tx, y: ty, w: def.w, h: def.h }, 3.4) < 0) return { ok: false, reason: 'Needs forest within 3 tiles' };
    }
    return { ok: true, reason: '' };
  }

  function placeBuilding(state, type, tx, ty) {
    var chk = canPlace(state, type, tx, ty);
    if (!chk.ok) return chk;
    var civ = CC.getCiv(state.civId);
    var cost = CC.economy.costFor(civ, type);
    if (!CC.economy.canAfford(state.res, cost)) return { ok: false, reason: 'Not enough resources', cost: cost };
    CC.economy.pay(state, cost);
    var b = addBuilding(state, 'player', type, tx, ty);
    state.stats.built = (state.stats.built || 0) + 1;
    return { ok: true, building: b, cost: cost };
  }

  function demolish(state, id) {
    for (var i = 0; i < state.buildings.length; i++) {
      var b = state.buildings[i];
      if (b.id !== id) continue;
      if (b.side !== 'player') return { ok: false, reason: 'Not yours' };
      if (b.type === 'towncenter') return { ok: false, reason: 'The Town Centre cannot be demolished' };
      state.buildings.splice(i, 1);
      state.stats.demolished = (state.stats.demolished || 0) + 1;
      return { ok: true, building: b };
    }
    return { ok: false, reason: 'Not found' };
  }

  function produce(state, b, def, dt, civ) {
    var p = def.prod, w = state.world, res = state.res, g;
    var cycle = p.time;
    if (b.type === 'farm' && civ.eco && civ.eco.farm) cycle = cycle / civ.eco.farm;
    var status = 'ok';
    if (p.source === 'forest') {
      if (b.src < 0 || w.tiles[b.src] !== T.FOREST || w.amt[b.src] <= 0) b.src = findForest(state, b);
      if (b.src < 0) status = 'nosrc';
    } else if (p.source === 'deposit') {
      if (b.deposit <= 0) status = 'depleted';
    }
    if (status === 'ok' && p.in) {
      for (g in p.in) if ((res[g] || 0) + 1e-9 < p.in[g]) { status = 'noinput'; break; }
    }
    if (status !== 'ok') { b.status = status; b.craftT = 0; return; }
    b.status = 'ok';
    b.craftT += dt;
    if (b.craftT < cycle) return;
    b.craftT -= cycle;
    if (b.craftT > cycle) b.craftT = 0;
    if (p.source === 'forest' && b.src >= 0) {
      w.amt[b.src]--;
      if (w.amt[b.src] <= 0) {
        w.tiles[b.src] = T.GRASS; w.amt[b.src] = 0;
        if (!state.regrow) state.regrow = [];
        state.regrow.push({ i: b.src, t: state.time + CC.REGROW.forest });
        b.src = -1;
      }
    }
    if (p.source === 'deposit') {
      for (var dy = 0; dy < b.h; dy++) for (var dx = 0; dx < b.w; dx++) {
        var i = (b.y + dy) * w.w + b.x + dx;
        if (w.amt[i] > 0) { w.amt[i]--; b.deposit--; dy = b.h; break; }
      }
    }
    if (p.in) for (g in p.in) res[g] = Math.max(0, res[g] - p.in[g]);
    CC.economy.add(state, p.out, p.qty);
    state.stats.produced[p.out] = (state.stats.produced[p.out] || 0) + p.qty;
  }

  function tickHouses(state, dt, markets, churches, acc) {
    var res = state.res, civ = CC.getCiv(state.civId), taxMul = (civ.eco && civ.eco.tax) || 1;
    for (var i = 0; i < state.buildings.length; i++) {
      var b = state.buildings[i];
      if (b.side !== 'player' || b.type !== 'house') continue;
      var L = b.level - 1, cx = b.x + b.w / 2, cy = b.y + b.h / 2, k;
      b.nearMarket = false; b.nearChurch = false;
      for (k = 0; k < markets.length; k++) { var m = markets[k]; if ((m.x - cx) * (m.x - cx) + (m.y - cy) * (m.y - cy) <= m.r * m.r) { b.nearMarket = true; break; } }
      for (k = 0; k < churches.length; k++) { var c = churches[k]; if ((c.x - cx) * (c.x - cx) + (c.y - cy) * (c.y - cy) <= c.r * c.r) { b.nearChurch = true; break; } }

      var needBread = H.breadUse[L] * dt, needAle = H.aleUse[L] * dt;
      var covered = b.nearMarket && (L === 0 || b.nearChurch);
      var fed = covered;
      if (fed) {
        if (res.bread >= needBread) res.bread -= needBread; else fed = false;
        if (fed && needAle > 0) { if (res.ale >= needAle) res.ale -= needAle; else fed = false; }
      }
      b.served = fed;
      var cap = H.cap[L];
      if (fed) {
        b.pop = Math.min(cap, b.pop + H.growRate * dt);
        b.unservedT = 0;
        acc.tax += b.pop * H.taxPerPop[L] * taxMul;
        if (b.level === 1) {
          var canUp = b.pop >= H.upgradePop && b.nearChurch && res.ale >= 2 && res.planks >= H.upgradePlanks;
          if (canUp) {
            b.upT += dt;
            if (b.upT >= H.upgradeTime) {
              res.planks -= H.upgradePlanks;
              b.level = 2; b.upT = 0; b.pop = Math.min(H.cap[1], Math.max(b.pop, H.cap[0]));
              CC.event(state, 'A house prospered and became Townsfolk', 'good');
              state.stats.upgrades = (state.stats.upgrades || 0) + 1;
            }
          } else b.upT = Math.max(0, b.upT - dt * 0.5);
        }
      } else {
        b.pop = Math.max(cap * H.unservedPopFrac, b.pop - H.shrinkRate * dt);
        b.upT = 0;
        b.unservedT += dt;
        if (b.level === 2 && b.unservedT > H.downgradeAfter) {
          b.level = 1; b.unservedT = 0; b.pop = Math.min(b.pop, H.cap[0]);
          CC.event(state, 'Townsfolk left a house: it lacked ale or a church', 'bad');
        }
      }
      if (b.unservedT > 5 && !b.warned && state.time - (state.rates.lastHungryWarn || -99) > 25) {
        b.warned = true; state.rates.lastHungryWarn = state.time;
        CC.event(state, 'A house is unhappy: it needs bread and a market', 'bad');
      }
      if (b.served) b.warned = false;
    }
  }

  function regrowForest(state) {
    var r = state.regrow;
    if (!r || !r.length) return;
    var w = state.world;
    for (var i = r.length - 1; i >= 0; i--) {
      if (state.time < r[i].t) continue;
      var idx = r[i].i, tx = idx % w.w, ty = (idx / w.w) | 0;
      if (w.tiles[idx] === T.GRASS && !buildingAtTile(state, tx, ty)) { w.tiles[idx] = T.FOREST; w.amt[idx] = CC.REGROW.amt; }
      r.splice(i, 1);
    }
  }

  function tick(state, dt) {
    var civ = CC.getCiv(state.civId), res = state.res;
    var markets = [], churches = [], acc = { tax: 0, upkeep: 0, pop: 0 };
    var i, b, def, k;
    regrowForest(state);
    for (i = 0; i < state.buildings.length; i++) {
      b = state.buildings[i];
      if (b.side !== 'player') continue;
      if (b.type === 'market') markets.push({ x: b.x + b.w / 2, y: b.y + b.h / 2, r: B.market.radius });
      else if (b.type === 'church') churches.push({ x: b.x + b.w / 2, y: b.y + b.h / 2, r: B.church.radius });
    }
    // houses first, so tax for this tick uses the population after growth
    tickHouses(state, dt, markets, churches, acc);
    for (i = 0; i < state.buildings.length; i++) {
      b = state.buildings[i];
      if (b.side !== 'player') continue;
      def = B[b.type];
      acc.upkeep += def.upkeep || 0;
      if (def.prod) produce(state, b, def, dt, civ);
      if (b.type === 'house') acc.pop += b.pop;
    }
    state.population = acc.pop;
    CC.economy.applyTreasury(state, dt, acc.tax, acc.upkeep);
    state.prosperity = CC.economy.calcProsperity(state);
  }

  CC.city = {
    addBuilding: addBuilding, setupTowns: setupTowns, canPlace: canPlace,
    placeBuilding: placeBuilding, demolish: demolish, tick: tick,
    buildingAt: buildingAt, buildingAtTile: buildingAtTile, findForest: findForest
  };
})(window.CC = window.CC || {});
