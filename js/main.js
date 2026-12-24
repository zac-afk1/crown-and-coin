/* Crown & Coin - main.js
 * Owner: boot, the game loop (fixed 30 Hz simulation), game state creation and
 * the CC.game action API that the UI and the map input call.
 */
(function (CC) {
  'use strict';

  var game = CC.game = {
    state: null, mode: 'title', build: null, ghost: null, inspect: null,
    speed: 1, paused: false, autosaveT: 0, lastT: 0, acc: 0
  };
  var STEP = 1 / 30;
  var AUTOSAVE_EVERY = 20;

  function fmtTime(s) { s = Math.max(0, Math.floor(s)); var m = Math.floor(s / 60), r = s % 60; return m + ':' + (r < 10 ? '0' : '') + r; }

  // ------------------------------------------------------------ state creation
  function freshState(civId) {
    var st = {
      version: 1, civId: civId, rivalCivId: CC.rivalFor(civId).id, time: 0, status: 'playing', endReason: '',
      nextId: 1, nextUnitId: 1, units: [], buildings: [], projectiles: [], selection: [], recruitQueue: [], events: [], regrow: [],
      res: Object.assign({}, CC.START_RES), stats: { produced: {} }, rates: { tax: 0, upkeep: 0, net: 0 },
      population: 0, prosperity: 0
    };
    st.world = CC.world.gen(CC.MAP.seed);
    CC.city.setupTowns(st);
    CC.trade.init(st);
    CC.battle.spawnStartUnits(st);
    CC.ai.init(st);
    CC.city.tick(st, 0.0001);
    return st;
  }

  function enterState(st, isNew) {
    game.state = st; game.mode = 'playing'; game.build = null; game.ghost = null; game.inspect = null;
    game.speed = 1; game.paused = false; game.autosaveT = 0; game.acc = 0;
    st.selection = st.selection || [];
    CC.render.clearMarkers();
    CC.render.resetCamera(st, CC.LAYOUT.player.tc.x + 1.5, CC.LAYOUT.player.tc.y + 2.6);
    CC.ui.enterGame(st);
    if (isNew && !CC.ui.helpSeen()) CC.ui.showHelp(true);
  }

  game.newGame = function (civId) {
    var st = freshState(civId);
    enterState(st, true);
    CC.save.save(st);
    CC.event(st, 'Welcome, ruler of ' + CC.getCiv(civId).name + '. Build, trade and prepare for war.', 'info');
  };

  game.loadGame = function () {
    var st = CC.save.load();
    if (!st) return false;
    enterState(st, false);
    CC.ui.toast('Save loaded: ' + CC.getCiv(st.civId).name + ' · ' + fmtTime(st.time), 'good');
    return true;
  };

  game.quitToTitle = function (saveFirst) {
    if (saveFirst && game.state && game.state.status === 'playing') CC.save.save(game.state);
    game.mode = 'title'; game.state = null; game.build = null; game.ghost = null; game.inspect = null;
    CC.ui.closePanel();
    CC.ui.showTitle();
  };

  game.saveNow = function (quiet) {
    if (!game.state || game.state.status !== 'playing') return;
    var r = CC.save.save(game.state);
    if (!quiet) CC.ui.toast(r.ok ? 'Game saved' : (r.msg || 'Could not save'), r.ok ? 'good' : 'bad');
  };
  game.saveAndQuit = function () { game.saveNow(true); game.quitToTitle(false); };

  // ------------------------------------------------------------ simulation
  function finishGame() {
    var st = game.state;
    game.mode = 'ended'; game.build = null; game.ghost = null;
    CC.save.clear();
    CC.ui.showEnd(st);
  }

  function simTick(dt) {
    var st = game.state;
    if (!st || st.status !== 'playing') return;
    st.time += dt;
    CC.city.tick(st, dt);
    CC.trade.tick(st, dt);
    CC.ai.tick(st, dt);
    CC.battle.tick(st, dt);
    if (st.status === 'playing' && st.res.gold >= CC.WIN.gold && st.prosperity >= CC.WIN.prosperity) {
      st.status = 'won'; st.endReason = 'golden';
    }
    if (st.status !== 'playing') finishGame();
  }

  function frame(now) {
    if (!game.lastT) game.lastT = now;
    var dtReal = Math.min(0.1, Math.max(0, (now - game.lastT) / 1000));
    game.lastT = now;
    if (game.mode === 'playing' && game.state && !game.paused) {
      game.acc += dtReal * game.speed;
      var steps = 0;
      while (game.acc >= STEP && steps < 8) {
        simTick(STEP);
        game.acc -= STEP; steps++;
        if (game.mode !== 'playing') { game.acc = 0; break; }
      }
      if (steps >= 8) game.acc = 0;
      game.autosaveT += dtReal;
      if (game.autosaveT >= AUTOSAVE_EVERY) {
        game.autosaveT = 0;
        if (game.state && game.state.status === 'playing') CC.save.save(game.state);
      }
    }
    CC.render.frame(dtReal);
    CC.ui.frame(dtReal);
    window.requestAnimationFrame(frame);
  }

  // ------------------------------------------------------------ build mode
  function moveGhost(wx, wy) {
    var st = game.state, b = game.build;
    if (!st || !b) return;
    var def = CC.BUILDINGS[b.type];
    var tx = Math.round(wx - def.w / 2), ty = Math.round(wy - def.h / 2);
    tx = Math.max(0, Math.min(st.world.w - def.w, tx));
    ty = Math.max(0, Math.min(st.world.h - def.h, ty));
    var chk = CC.city.canPlace(st, b.type, tx, ty), ok = chk.ok, reason = chk.reason;
    if (ok) {
      var cost = CC.economy.costFor(CC.getCiv(st.civId), b.type);
      if (!CC.economy.canAfford(st.res, cost)) { ok = false; reason = 'Not enough resources'; }
    }
    game.ghost = { tx: tx, ty: ty, ok: ok, reason: reason };
  }

  game.beginBuild = function (type) {
    var st = game.state;
    if (!st || st.status !== 'playing' || game.mode !== 'playing') return;
    if (!CC.BUILDINGS[type] || type === 'towncenter') return;
    game.build = { type: type }; game.ghost = null; game.inspect = null;
    st.selection = [];
    if (CC.ui.panel()) CC.ui.closePanel();
    CC.render.closePanel && CC.render.closePanel();
    // start the ghost in the middle of the visible map
    var c = CC.render.screenToWorld(window.innerWidth / 2, window.innerHeight * 0.40);
    moveGhost(c.x, c.y);
  };

  game.confirmBuild = function () {
    var st = game.state, b = game.build, g = game.ghost;
    if (!st || !b) return;
    if (!g) { CC.ui.toast('Tap the map to pick a site first', 'info'); return; }
    var res = CC.city.placeBuilding(st, b.type, g.tx, g.ty);
    if (res.ok) {
      CC.ui.sfx('build');
      CC.ui.toast('Built ' + CC.BUILDINGS[b.type].name, 'good');
      game.ghost = null;
    } else {
      CC.ui.sfx('error');
      CC.ui.toast(res.reason || 'Cannot build here', 'bad');
    }
  };

  game.cancelBuild = function () {
    if (!game.build) return;
    game.build = null; game.ghost = null;
    CC.ui.sfx('tap');
  };

  // ------------------------------------------------------------ selection / orders
  function attackTarget(kind, id, x, y) {
    var st = game.state;
    if (!st || !st.selection.length) return;
    var n = CC.battle.commandAttack(st, st.selection, kind, id);
    if (n) { CC.render.addMarker(x, y, 'attack'); CC.ui.sfx('order'); }
  }

  function moveSelected(wx, wy) {
    var st = game.state;
    if (!st || !st.selection.length) return;
    var n = CC.battle.commandMove(st, st.selection, wx, wy);
    if (n) { CC.render.addMarker(wx, wy, 'move'); CC.ui.sfx('order'); }
  }

  function showInspect(obj) {
    if (CC.ui.panel() === 'inspect') CC.ui.closePanel();
    game.inspect = obj;
    CC.ui.openPanel('inspect');
  }

  game.inspectBuilding = function (id, centre) {
    var st = game.state;
    if (!st) return;
    var b = CC.battle.lookupBuilding(st, id);
    if (!b) return;
    if (centre) CC.render.centerOn(b.x + b.w / 2, b.y + b.h / 2 + 0.4);
    showInspect({ kind: 'building', id: id });
  };

  game.inspectUnit = function (id, centre) {
    var st = game.state;
    if (!st) return;
    var u = CC.battle.lookupUnit(st, id);
    if (!u) return;
    if (centre) CC.render.centerOn(u.x, u.y);
    showInspect({ kind: 'unit', id: id });
  };

  game.centreInspect = function () {
    var st = game.state, ins = game.inspect;
    if (!st || !ins) return;
    if (ins.kind === 'building') { var b = CC.battle.lookupBuilding(st, ins.id); if (b) CC.render.centerOn(b.x + b.w / 2, b.y + b.h / 2 + 0.4); }
    else { var u = CC.battle.lookupUnit(st, ins.id); if (u) CC.render.centerOn(u.x, u.y); }
    CC.ui.sfx('tap');
  };

  game.demolishInspected = function () {
    var st = game.state, ins = game.inspect;
    if (!st || !ins || ins.kind !== 'building') return;
    var r = CC.city.demolish(st, ins.id);
    if (r.ok) {
      CC.ui.toast('Demolished ' + CC.BUILDINGS[r.building.type].name, 'info');
      CC.ui.sfx('build');
      game.inspect = null;
      CC.ui.closePanel();
    } else {
      CC.ui.sfx('error');
      CC.ui.toast(r.reason || 'Cannot demolish', 'bad');
    }
  };

  game.deselect = function (silent) {
    if (game.state) game.state.selection = [];
    if (!silent) CC.ui.sfx('tap');
  };

  // A tap on the map: select, inspect, or (with a selection) move / attack.
  game.handleTap = function (wx, wy, additive) {
    var st = game.state;
    if (!st || st.status !== 'playing' || game.mode !== 'playing') return;
    if (game.build) { moveGhost(wx, wy); return; }
    if (CC.ui.panel()) CC.ui.closePanel();
    var pU = CC.battle.unitAt(st, wx, wy, 'player', 0.95);
    var rU = CC.battle.unitAt(st, wx, wy, 'rival', 0.95);
    var bld = CC.city.buildingAt(st, wx, wy);
    if (rU) {
      if (st.selection.length) { attackTarget('unit', rU.id, rU.x, rU.y); return; }
      game.inspectUnit(rU.id, false);
      return;
    }
    if (pU) {
      if (additive) {
        var i = st.selection.indexOf(pU.id);
        if (i >= 0) st.selection.splice(i, 1); else st.selection.push(pU.id);
      } else st.selection = [pU.id];
      game.inspect = null;
      CC.ui.sfx('tap');
      return;
    }
    if (bld) {
      if (bld.side === 'rival' && st.selection.length) { attackTarget('building', bld.id, bld.x + bld.w / 2, bld.y + bld.h / 2); return; }
      game.inspectBuilding(bld.id, false);
      return;
    }
    if (st.selection.length && !additive) { moveSelected(wx, wy); return; }
    if (additive) return;
    st.selection = []; game.inspect = null;
  };

  // Right-click on desktop, or a tap while units are selected (kept for symmetry).
  game.handleCommand = function (wx, wy) {
    var st = game.state;
    if (!st || st.status !== 'playing' || game.mode !== 'playing' || game.build) return;
    if (!st.selection.length) return;
    if (CC.ui.panel()) CC.ui.closePanel();
    var rU = CC.battle.unitAt(st, wx, wy, 'rival', 1.1);
    if (rU) { attackTarget('unit', rU.id, rU.x, rU.y); return; }
    var bld = CC.city.buildingAt(st, wx, wy);
    if (bld && bld.side === 'rival') { attackTarget('building', bld.id, bld.x + bld.w / 2, bld.y + bld.h / 2); return; }
    moveSelected(wx, wy);
  };

  game.selectInBox = function (x0, y0, x1, y1, additive) {
    var st = game.state;
    if (!st || st.status !== 'playing' || game.build || game.mode !== 'playing') return;
    var ids = [], i, u;
    for (i = 0; i < st.units.length; i++) {
      u = st.units[i];
      if (u.side !== 'player') continue;
      if (u.x >= x0 && u.x <= x1 && u.y >= y0 && u.y <= y1) ids.push(u.id);
    }
    if (additive) { for (i = 0; i < ids.length; i++) if (st.selection.indexOf(ids[i]) < 0) st.selection.push(ids[i]); }
    else st.selection = ids;
    if (ids.length && CC.ui.panel() === 'inspect') CC.ui.closePanel();
    if (ids.length) CC.ui.sfx('tap');
  };

  game.selectAllArmy = function () {
    var st = game.state;
    if (!st || st.status !== 'playing' || game.build || game.mode !== 'playing') return;
    var ids = [], i;
    for (i = 0; i < st.units.length; i++) if (st.units[i].side === 'player') ids.push(st.units[i].id);
    st.selection = ids;
    if (CC.ui.panel()) CC.ui.closePanel();
    CC.ui.sfx('tap');
    if (!ids.length) CC.ui.toast('No soldiers yet. Build a Barracks, then recruit in Army.', 'info');
    else if (ids.length > 0) CC.ui.toast(ids.length + ' units selected. Tap the map to move, or an enemy to attack.', 'info');
  };

  game.selectedStance = function () {
    var st = game.state;
    if (!st) return 'aggressive';
    for (var i = 0; i < st.selection.length; i++) {
      var u = CC.battle.lookupUnit(st, st.selection[i]);
      if (u && u.stance === 'hold') return 'hold';
    }
    return 'aggressive';
  };

  game.setStance = function (stance) {
    var st = game.state;
    if (!st || !st.selection.length) return;
    var n = CC.battle.setStance(st, st.selection, stance);
    if (n) {
      CC.ui.sfx('order');
      CC.ui.toast(stance === 'hold' ? 'Holding position' : 'Attack on sight', 'info');
    }
  };
  game.toggleStance = function () { game.setStance(game.selectedStance() === 'hold' ? 'aggressive' : 'hold'); };

  // ------------------------------------------------------------ economy / war actions
  game.recruit = function (role) {
    var st = game.state;
    if (!st) return;
    var r = CC.battle.recruit(st, role);
    if (r.ok) {
      CC.ui.sfx('recruit');
      CC.ui.toast('Training ' + CC.unitStats(st.civId, role).name + ' (' + CC.ROLES[role].time + 's)', 'good');
    } else {
      CC.ui.sfx('error');
      CC.ui.toast(r.msg || 'Cannot recruit', 'bad');
    }
  };

  game.tradeSell = function (good) {
    var st = game.state;
    if (!st) return;
    var r = CC.trade.startSale(st, good, CC.TRADE.sellQty);
    if (r.ok) CC.ui.sfx('order');
    else { CC.ui.sfx('error'); CC.ui.toast(r.msg || 'Cannot trade', 'bad'); }
  };

  game.tradeBuy = function (good) {
    var st = game.state;
    if (!st) return;
    var r = CC.trade.startPurchase(st, good, CC.TRADE.buyQty);
    if (r.ok) CC.ui.sfx('order');
    else { CC.ui.sfx('error'); CC.ui.toast(r.msg || 'Cannot trade', 'bad'); }
  };

  game.setStanding = function (on, good, mode) {
    var st = game.state;
    if (!st) return;
    CC.trade.setStanding(st, on, good, mode);
    CC.ui.sfx('tap');
    if (on) CC.ui.toast('Auto-trade on: ' + (mode === 'sell' ? 'sell' : 'buy') + ' ' + CC.TRADE.standQty + ' ' + CC.GOODS[good].name.toLowerCase() + ' per trip', 'info');
  };

  game.togglePause = function () {
    if (game.mode !== 'playing') return;
    game.paused = !game.paused;
    CC.ui.sfx('tap');
  };
  game.cycleSpeed = function () {
    if (game.mode !== 'playing') return;
    game.speed = game.speed === 1 ? 2 : 1;
    CC.ui.sfx('tap');
  };

  game.gotoTown = function (who) {
    var st = game.state, L = CC.LAYOUT[who === 'rival' ? 'rival' : 'player'];
    if (!st) return;
    CC.render.centerOn(L.tc.x + 1.5, L.tc.y + 1.5 + 0.8);
    CC.ui.sfx('tap');
  };

  // ------------------------------------------------------------ boot
  function boot() {
    CC.render.init(game);
    CC.ui.init(game);
    CC.ui.showTitle();
    window.requestAnimationFrame(frame);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})(window.CC = window.CC || {});
