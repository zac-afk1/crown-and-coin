/* Crown & Coin - render_units_scene.js
 * Owner: the scene draw order (trees, rocks, buildings, units, corpses and the
 * trade cart sorted by depth), the live trade cart state and the CC.art unit
 * drawing API used by js/render.js.
 * Companion to js/render_units.js (CC.renderUnits) and js/render_units_fx.js.
 */
(function (CC) {
  'use strict';
  var R = CC.renderUnits, FX = CC.renderUnitsFX, A = R.A, H = R.H, iso = R.iso, T = R.T, B = R.B, U = R.U, TAU = R.TAU;
  var feetOf = R.feetOf, screenDir = R.screenDir, cartS = R.cartS, anim = R.anim, corpses = R.corpses;
  var drawUnit = R.drawUnit, drawCorpse = R.drawCorpse, syncCorpses = R.syncCorpses, resetScene = R.resetScene;
  var drawInspectRing = FX.drawInspectRing, drawMarkers = FX.drawMarkers, drawOrderLines = FX.drawOrderLines;
  var drawGhost = FX.drawGhost, drawProjectiles = FX.drawProjectiles;
  var ctx = null;
  function setCtx(c) { ctx = c; }
  // ---------- trade cart on the road ----------
  function drawCart(state) {
    var c = state.trade && state.trade.cart;
    if (!c) return;
    if (cartS.state !== state) { cartS.state = state; cartS.x = c.x; cartS.y = c.y; cartS.dir = 1; cartS.moving = false; }
    var dx = c.x - cartS.x, dy = c.y - cartS.y;
    if (Math.abs(dx) + Math.abs(dy) > 0.0004) {
      var d = screenDir(Math.atan2(dy, dx));
      if (Math.abs(d.x) > 0.5) cartS.dir = d.x < 0 ? -1 : 1;
      cartS.moving = true;
    } else cartS.moving = false;
    cartS.x = c.x; cartS.y = c.y;
    var e = CC.world.elevAt(state.world, c.x, c.y);
    var bx = iso.bx(c.x, c.y), by = iso.by(c.x, c.y, e);
    iso.shadow(bx + 3, by + 1, 27, 8.5, 0.28);
    // soft dust behind the wheels while rolling
    if (cartS.moving) {
      var p1 = Math.sin(state.time * 7 + c.x * 2) * 3;
      ctx.fillStyle = 'rgba(210,195,160,.22)';
      ctx.beginPath(); ctx.ellipse(bx - cartS.dir * 20, by - 1 - Math.abs(p1) * 0.6, 6 + Math.abs(p1), 3.2, 0, 0, TAU); ctx.fill();
    }
    ctx.save(); ctx.translate(bx, by);
    var civ = CC.getCiv(state.civId);
    var gc = (c.mode === 'sell' && c.good && CC.GOODS[c.good]) ? (CC.GOODS[c.good].color || CC.GOODS[c.good].col || '#c9a24a') : null;
    U.drawCart(ctx, U.pal(civ.id), { t: state.time, moving: cartS.moving, dir: cartS.dir, mode: c.mode, goodCol: gc });
    ctx.restore();
  }

  // ---------- whole scene ----------
  function draw(state) {
    var w = state.world, v = H.view(), i, tx, ty, idx;
    var tiles = w.tiles, amt = w.amt, elev = w.elev;
    if (state !== R.getSceneState()) resetScene(state);
    if (state.time < R.getLastSceneTime() - 0.01) resetScene(state);
    R.setLastSceneTime(state.time);
    var selSet = {}, sel = state.selection || [];
    for (i = 0; i < sel.length; i++) selSet[sel[i]] = 1;

    syncCorpses(state);
    drawInspectRing(state);
    drawMarkers(state);
    drawOrderLines(state);

    var items = [];
    var xs0 = v.x0 - 26, xs1 = v.x1 + 26, ys0 = v.y0 - 80, ys1 = v.y1 + 20;
    var txMin = 1e9, txMax = -1e9, tyMin = 1e9, tyMax = -1e9;
    [[xs0, ys0], [xs1, ys0], [xs0, ys1], [xs1, ys1]].forEach(function (p) {
      var bx = p[0] - iso.ox, by = p[1] - iso.oy;
      var a = ((bx / 32) + (by / 16)) / 2, b = ((by / 16) - (bx / 32)) / 2;
      if (a < txMin) txMin = a; if (a > txMax) txMax = a;
      if (b < tyMin) tyMin = b; if (b > tyMax) tyMax = b;
    });
    txMin = Math.max(0, Math.floor(txMin) - 1); txMax = Math.min(w.w - 1, Math.ceil(txMax) + 1);
    tyMin = Math.max(0, Math.floor(tyMin) - 1); tyMax = Math.min(w.h - 1, Math.ceil(tyMax) + 1);
    for (ty = tyMin; ty <= tyMax; ty++) {
      for (tx = txMin; tx <= txMax; tx++) {
        idx = ty * w.w + tx;
        var t = tiles[idx];
        if (t === T.FOREST && amt[idx] > 0) items.push({ k: 'tree', d: tx + ty + 0.9, tx: tx, ty: ty, f: amt[idx] / CC.REGROW.amt });
        else if (t === T.STONE && amt[idx] > 0) items.push({ k: 'rock', d: tx + ty + 0.55, tx: tx, ty: ty, f: amt[idx] / 140 });
        else if (t === T.GOLD && amt[idx] > 0) items.push({ k: 'goldrock', d: tx + ty + 0.55, tx: tx, ty: ty, f: amt[idx] / 140 });
      }
    }
    var topFn = A.buildingTop || function () { return 50; };
    for (i = 0; i < state.buildings.length; i++) {
      var b = state.buildings[i];
      if (b.hp <= 0) continue;
      var be = CC.world.elevAt(w, b.x + b.w / 2, b.y + b.h / 2);
      var left = iso.bx(b.x, b.y + b.h), right = iso.bx(b.x + b.w, b.y);
      var top = iso.by(b.x, b.y, be + topFn(b.type)) - 10, bottom = iso.by(b.x + b.w, b.y + b.h, be) + 6;
      if (right < v.x0 - 8 || left > v.x1 + 8 || bottom < v.y0 - 8 || top > v.y1 + 8) continue;
      items.push({ k: 'b', d: b.x + b.w / 2 + b.y + b.h / 2, o: b });
    }
    // units: keep the animation records warm even when just off screen near the edge
    var us = state.units;
    for (i = 0; i < us.length; i++) {
      var u = us[i];
      if (u.dead) continue;
      var ue = CC.world.elevAt(w, u.x, u.y);
      var ubx = iso.bx(u.x, u.y), uby = iso.by(u.x, u.y, ue);
      if (ubx < v.x0 - 30 || ubx > v.x1 + 30 || uby < v.y0 - 6 || uby - 72 > v.y1 + 6) continue;
      items.push({ k: 'u', d: u.x + u.y, o: u, sel: !!selSet[u.id] });
    }
    for (i = 0; i < corpses.length; i++) {
      var cd = corpses[i];
      if (state.time - cd.t0 > 2.9) { corpses.splice(i, 1); i--; continue; }
      items.push({ k: 'corpse', d: cd.x + cd.y - 0.01, o: cd });
    }
    var cart = state.trade && state.trade.cart;
    if (cart) items.push({ k: 'cart', d: cart.x + cart.y - 0.05 });
    items.sort(function (a, c) { return a.d - c.d; });
    for (i = 0; i < items.length; i++) {
      var it = items[i];
      if (it.k === 'tree') {
        var te = elev[it.ty * w.w + it.tx];
        iso.tree(it.tx + 0.5, it.ty + 0.5, te, 9, 0.5 + 0.5 * Math.max(0.35, Math.min(1, it.f)));
      } else if (it.k === 'rock') {
        iso.rocks(it.tx + 0.5, it.ty + 0.5, elev[it.ty * w.w + it.tx], Math.max(0.25, Math.min(1, it.f)), 0);
      } else if (it.k === 'goldrock') {
        iso.goldRocks(it.tx + 0.5, it.ty + 0.5, elev[it.ty * w.w + it.tx], Math.max(0.25, Math.min(1, it.f)), 0);
      } else if (it.k === 'b') {
        A.drawBuilding(it.o, state, {});
      } else if (it.k === 'u') {
        drawUnit(it.o, state, it.sel);
      } else if (it.k === 'corpse') {
        drawCorpse(it.o, state);
      } else if (it.k === 'cart') {
        drawCart(state);
      }
    }
    drawGhost(state);
    drawProjectiles(state);
  }


  A.setCtxU = function (c) { R.setCtx(c); FX.setCtx(c); setCtx(c); };
  A.drawUnit = drawUnit;
  A.drawProjectiles = drawProjectiles;
  A.drawMarkers = drawMarkers;
  A.drawGhost = drawGhost;
  A.drawInspectRing = drawInspectRing;
  A.drawOrderLines = drawOrderLines;
  A.drawScene = draw;
  A.drawCart = drawCart;
  A.unitAnim = function (id) { return anim[id]; };
})(window.CC = window.CC || {});
