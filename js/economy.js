/* Crown & Coin - economy.js
 * Owner: resources, costs, the treasury (taxes, upkeep), and the prosperity score.
 * No DOM access here.
 */
(function (CC) {
  'use strict';

  function fmt(n) {
    n = Math.floor(n + 1e-6);
    if (n >= 100000) return (n / 1000).toFixed(0) + 'k';
    if (n >= 10000) return (n / 1000).toFixed(1) + 'k';
    return String(n);
  }

  function price(n, digits) {
    var p = Math.pow(10, digits || 1);
    return Math.round(n * p) / p;
  }

  // Push a message for the UI (toasts / log). Logic modules only queue events.
  function event(state, msg, kind) {
    if (!state.events) state.events = [];
    state.events.push({ t: state.time, msg: msg, kind: kind || 'info' });
    if (state.events.length > 40) state.events.shift();
  }

  function costFor(civ, type) {
    var base = CC.BUILDINGS[type].cost || {};
    var mults = (civ.eco && civ.eco.buildCost) || {};
    var out = {};
    for (var g in base) {
      if (!base.hasOwnProperty(g)) continue;
      var m = mults[type] || 1;
      out[g] = Math.max(1, Math.round(base[g] * m));
    }
    return out;
  }

  function canAfford(res, cost) {
    for (var g in cost) {
      if (!cost.hasOwnProperty(g)) continue;
      if ((res[g] || 0) + 1e-9 < cost[g]) return false;
    }
    return true;
  }

  function pay(state, cost) {
    if (!canAfford(state.res, cost)) return false;
    for (var g in cost) {
      if (!cost.hasOwnProperty(g)) continue;
      state.res[g] = Math.max(0, (state.res[g] || 0) - cost[g]);
    }
    return true;
  }

  function add(state, good, n) {
    state.res[good] = Math.max(0, (state.res[good] || 0) + n);
  }

  // Apply taxes and upkeep for one tick. Returns nothing; updates state.rates.
  function applyTreasury(state, dt, tax, upkeep) {
    var civ = CC.getCiv(state.civId);
    var taxMul = (civ.eco && civ.eco.tax) || 1;
    var income = tax * taxMul;
    var net = income - upkeep;
    state.res.gold = Math.max(0, state.res.gold + net * dt);
    state.rates.tax = income;
    state.rates.upkeep = upkeep;
    state.rates.net = net;
    state.rates.taxMul = taxMul;
  }

  // Prosperity: a 0..100+ measure of how well your town is doing.
  // Goal is 100 together with 1800 gold.
  function calcProsperity(state) {
    var pop = 0, l1 = 0, l2 = 0, pts = 0, has = {}, prodCount = 0;
    for (var i = 0; i < state.buildings.length; i++) {
      var b = state.buildings[i];
      if (b.side !== 'player') continue;
      if (!has[b.type]) {
        has[b.type] = true;
        if (b.type === 'towncenter') pts += 4;
        else if (b.type === 'market') pts += 6;
        else if (b.type === 'church') pts += 8;
        else if (b.type === 'barracks') pts += 3;
        else if (b.type === 'tower') pts += 2;
      }
      if (b.type === 'house') { pop += b.pop; if (b.level === 1) l1++; else l2++; }
      else if (CC.BUILDINGS[b.type].prod) prodCount++;
    }
    pts += pop * 0.15;
    pts += l1 * 0.5 + l2 * 3;
    pts += prodCount * 1.0;
    var goodsUp = 0;
    ['bread', 'ale', 'planks', 'stone', 'flour', 'grain', 'wood'].forEach(function (g) {
      if ((state.res[g] || 0) > 0.5) goodsUp++;
    });
    pts += goodsUp * 1.0;
    pts += Math.min(10, state.res.gold / 150);
    return Math.floor(pts);
  }

  CC.fmt = fmt;
  CC.price = price;
  CC.event = event;
  CC.economy = {
    costFor: costFor, canAfford: canAfford, pay: pay, add: add,
    applyTreasury: applyTreasury, calcProsperity: calcProsperity
  };
})(window.CC = window.CC || {});
