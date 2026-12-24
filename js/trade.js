/* Crown & Coin - trade.js
 * Owner: the rival market, prices driven by supply and demand, the trade cart
 * that walks the road between the two markets, and standing trade orders.
 * No DOM access here.
 */
(function (CC) {
  'use strict';
  var TR = CC.TRADE;

  function hasMarket(state) {
    for (var i = 0; i < state.buildings.length; i++) {
      if (state.buildings[i].side === 'player' && state.buildings[i].type === 'market') return true;
    }
    return false;
  }

  function ensurePath(state) {
    var w = state.world, rp = w.roadPath || [], cum = [0], i;
    for (i = 1; i < rp.length; i++) {
      var dx = rp[i].x - rp[i - 1].x, dy = rp[i].y - rp[i - 1].y;
      cum.push(cum[i - 1] + Math.sqrt(dx * dx + dy * dy));
    }
    state.trade.cum = cum;
    state.trade.total = cum[cum.length - 1] || 1;
  }

  function posAt(state, u) {
    var rp = state.world.roadPath || [], cum = state.trade.cum || [0];
    if (!rp.length) return { x: 0, y: 0 };
    if (u <= 0) return { x: rp[0].x, y: rp[0].y };
    for (var i = 1; i < rp.length; i++) {
      if (u <= cum[i] || i === rp.length - 1) {
        var seg = (cum[i] - cum[i - 1]) || 1, f = Math.max(0, Math.min(1, (u - cum[i - 1]) / seg));
        return { x: rp[i - 1].x + (rp[i].x - rp[i - 1].x) * f, y: rp[i - 1].y + (rp[i].y - rp[i - 1].y) * f };
      }
    }
    var e = rp[rp.length - 1];
    return { x: e.x, y: e.y };
  }

  function init(state) {
    var prices = {};
    CC.TRADE_GOODS.forEach(function (g) { prices[g] = CC.GOODS[g].base; });
    state.trade = {
      prices: prices,
      cart: { leg: 'home', u: 0, good: null, qty: 0, mode: null, cash: 0, x: 0, y: 0, trips: 0 },
      standing: { on: false, good: 'planks', mode: 'sell' }
    };
    ensurePath(state);
    var p = posAt(state, 0);
    state.trade.cart.x = p.x; state.trade.cart.y = p.y;
    return state.trade;
  }

  function sellPrice(state, good) {
    var civ = CC.getCiv(state.civId);
    return state.trade.prices[good] * ((civ.eco && civ.eco.tradeSell) || 1);
  }

  function buyPrice(state, good) {
    var civ = CC.getCiv(state.civId);
    return state.trade.prices[good] * TR.spread * ((civ.eco && civ.eco.tradeBuy) || 1);
  }

  function nudgePrice(state, good, qty, mode) {
    var p = state.trade.prices[good];
    var f = mode === 'sell' ? TR.impactSell : TR.impactBuy;
    p *= Math.pow(f, qty);
    var base = CC.GOODS[good].base;
    state.trade.prices[good] = Math.max(base * TR.minMul, Math.min(base * TR.maxMul, p));
  }

  function cartBusy(state) { return state.trade.cart.leg !== 'home'; }

  // Send the cart to the rival market with goods (sell) or gold (buy).
  function startSale(state, good, qty, silent) {
    var c = state.trade.cart;
    if (!hasMarket(state)) return { ok: false, msg: 'Build a Market first' };
    if (cartBusy(state)) return { ok: false, msg: 'The trade cart is on the road' };
    if ((state.res[good] || 0) + 1e-9 < qty) return { ok: false, msg: 'Not enough ' + CC.GOODS[good].name.toLowerCase() };
    var revenue = Math.max(1, Math.round(sellPrice(state, good) * qty));
    state.res[good] -= qty;
    nudgePrice(state, good, qty, 'sell');
    c.leg = 'out'; c.u = 0; c.good = good; c.qty = qty; c.mode = 'sell'; c.cash = revenue;
    if (!silent) CC.event(state, 'Cart left for the rival market with ' + qty + ' ' + CC.GOODS[good].name.toLowerCase(), 'info');
    return { ok: true, cash: revenue };
  }

  function startPurchase(state, good, qty, silent) {
    var c = state.trade.cart;
    if (!hasMarket(state)) return { ok: false, msg: 'Build a Market first' };
    if (cartBusy(state)) return { ok: false, msg: 'The trade cart is on the road' };
    var cost = Math.ceil(buyPrice(state, good) * qty - 1e-9);
    if (state.res.gold + 1e-9 < cost) return { ok: false, msg: 'Not enough gold (needs ' + cost + ')' };
    state.res.gold -= cost;
    nudgePrice(state, good, qty, 'buy');
    c.leg = 'out'; c.u = 0; c.good = good; c.qty = qty; c.mode = 'buy'; c.cash = cost;
    if (!silent) CC.event(state, 'Cart left with ' + cost + ' gold to buy ' + qty + ' ' + CC.GOODS[good].name.toLowerCase(), 'info');
    return { ok: true, cost: cost };
  }

  function setStanding(state, on, good, mode) {
    var s = state.trade.standing;
    if (good && CC.GOODS[good]) s.good = good;
    if (mode === 'sell' || mode === 'buy') s.mode = mode;
    s.on = !!on;
    return { ok: true, standing: s };
  }

  function tick(state, dt) {
    var t = state.trade, c = t.cart, i;
    if (!t.cum) ensurePath(state);
    // prices drift back toward base
    for (i = 0; i < CC.TRADE_GOODS.length; i++) {
      var g = CC.TRADE_GOODS[i], base = CC.GOODS[g].base, p = t.prices[g];
      p += (base - p) * Math.min(1, TR.drift * dt);
      t.prices[g] = Math.max(base * TR.minMul, Math.min(base * TR.maxMul, p));
    }
    // cart movement
    if (c.leg === 'out') {
      c.u += TR.cartSpeed * dt;
      if (c.u >= t.total) {
        c.u = t.total;
        if (c.mode === 'buy') {
          CC.economy.add(state, c.good, c.qty);
          CC.event(state, 'Cart arrived: bought ' + c.qty + ' ' + CC.GOODS[c.good].name.toLowerCase() + ' for ' + c.cash + ' gold', 'good');
          c.good = null;
        }
        c.leg = 'back';
      }
    } else if (c.leg === 'back') {
      c.u -= TR.cartSpeed * dt;
      if (c.u <= 0) {
        c.u = 0;
        if (c.mode === 'sell' && c.good) {
          state.res.gold += c.cash;
          state.stats.tradeGold = (state.stats.tradeGold || 0) + c.cash;
          CC.event(state, 'Cart returned: sold ' + c.qty + ' ' + CC.GOODS[c.good].name.toLowerCase() + ' for ' + c.cash + ' gold', 'good');
          c.good = null;
        }
        c.leg = 'home'; c.mode = null; c.qty = 0; c.cash = 0; c.trips++;
        // clear the standing order trigger for the next tick
      }
    }
    var pos = posAt(state, c.u);
    c.x = pos.x; c.y = pos.y;

    // standing order
    var s = t.standing;
    if (s.on && c.leg === 'home' && hasMarket(state)) {
      if (s.mode === 'sell' && (state.res[s.good] || 0) >= TR.standQty + TR.sellReserve) {
        var r = startSale(state, s.good, TR.standQty);
        if (r.ok) CC.event(state, 'Standing order: cart took ' + TR.standQty + ' ' + CC.GOODS[s.good].name.toLowerCase() + ' to market', 'info');
      } else if (s.mode === 'buy' && state.res.gold >= Math.ceil(buyPrice(state, s.good) * TR.standQty) + TR.buyReserveGold) {
        var r2 = startPurchase(state, s.good, TR.standQty);
        if (r2.ok) CC.event(state, 'Standing order: cart went to buy ' + TR.standQty + ' ' + CC.GOODS[s.good].name.toLowerCase(), 'info');
      }
    }
  }

  // Short text for the trade panel / HUD.
  function cartStatus(state) {
    var c = state.trade.cart, g = c.good ? CC.GOODS[c.good].name.toLowerCase() : '';
    if (c.leg === 'out') return 'On the road to the rival market' + (g ? ' with ' + c.qty + ' ' + g : ' with gold');
    if (c.leg === 'back') return 'Coming home' + (c.mode === 'sell' ? ' with ' + c.cash + ' gold' : '');
    return 'Waiting at your market';
  }

  CC.trade = {
    init: init, tick: tick, ensurePath: ensurePath, hasMarket: hasMarket,
    sellPrice: sellPrice, buyPrice: buyPrice, startSale: startSale, startPurchase: startPurchase,
    setStanding: setStanding, cartStatus: cartStatus, posAt: posAt,
    sellQty: function () { return TR.sellQty; }, buyQty: function () { return TR.buyQty; }
  };
})(window.CC = window.CC || {});
