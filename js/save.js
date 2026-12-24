/* Crown & Coin - save.js
 * Owner: localStorage saves. One slot, versioned, with compact world arrays.
 * No DOM access here.
 */
(function (CC) {
  'use strict';
  var VERSION = 1;

  function storage() {
    try { return (typeof localStorage !== 'undefined') ? localStorage : null; } catch (e) { return null; }
  }

  function pack(state) {
    var out = {}, k;
    for (k in state) {
      if (!state.hasOwnProperty(k)) continue;
      if (k === 'selection' || k === 'events' || k === 'projectiles') continue;
      if (k === 'world') continue;
      if (k === 'ui') continue;
      out[k] = state[k];
    }
    var w = state.world;
    // world.tiles / world.amt are typed arrays: store as plain arrays so JSON keeps them
    var ww = {};
    for (k in w) if (w.hasOwnProperty(k) && k !== 'tiles' && k !== 'amt') ww[k] = w[k];
    ww.tiles = Array.prototype.slice.call(w.tiles);
    ww.amt = Array.prototype.slice.call(w.amt);
    out.world = ww;
    out.selection = [];
    out.projectiles = [];
    out.savedAt = Date.now();
    out.version = VERSION;
    return out;
  }

  function save(state) {
    var ls = storage();
    if (!ls) return { ok: false, msg: 'Saving is not available in this browser' };
    try {
      ls.setItem(CC.SAVE_KEY, JSON.stringify(pack(state)));
      state.lastSavedAt = Date.now();
      return { ok: true };
    } catch (e) {
      return { ok: false, msg: 'Could not save (storage is full or blocked)' };
    }
  }

  function readRaw() {
    var ls = storage();
    if (!ls) return null;
    try {
      var raw = ls.getItem(CC.SAVE_KEY);
      if (!raw) return null;
      var st = JSON.parse(raw);
      if (!st || st.version !== VERSION || !st.world || !st.res || !st.civId) return null;
      return st;
    } catch (e) { return null; }
  }

  function load() {
    var st = readRaw();
    if (!st) return null;
    try {
      var w = st.world;
      w.tiles = new Uint8Array(w.tiles);
      w.amt = new Uint16Array(w.amt);
      st.selection = [];
      st.projectiles = [];
      st.events = [];
      if (!st.recruitQueue) st.recruitQueue = [];
      if (!st.units) st.units = [];
      if (!st.stats) st.stats = {};
      if (!st.stats.produced) st.stats.produced = {};
      if (!st.rates) st.rates = { tax: 0, upkeep: 0, net: 0 };
      if (!st.trade || !st.trade.prices) return null;
      CC.trade.ensurePath(st);
      return st;
    } catch (e) { return null; }
  }

  function clear() {
    var ls = storage();
    if (!ls) return;
    try { ls.removeItem(CC.SAVE_KEY); } catch (e) { /* ignore */ }
  }

  function info() {
    var st = readRaw();
    if (!st) return null;
    return {
      civId: st.civId, time: st.time || 0, prosperity: st.prosperity || 0,
      savedAt: st.savedAt || 0, gold: st.res.gold || 0
    };
  }

  CC.save = { save: save, load: load, clear: clear, info: info, has: function () { return !!readRaw(); } };
})(window.CC = window.CC || {});
