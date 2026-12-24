/* Crown & Coin - panels.js
 * Owner: the contents of the bottom sheets: Town, Build, Trade, Army, Menu and
 * the building / unit Inspect view. Pure HTML builders; the sheet frame, open
 * and close logic live in js/ui.js, which hands the shared helpers over in
 * CC.ui._h and calls CC.panels[panel](state).
 */
(function (CC) {
  'use strict';

  var H = CC.ui._h;
  var esc = H.esc, ico = H.ico, bico = H.bico, unitIco = H.unitIco, costHtml = H.costHtml, hpBarHtml = H.hpBarHtml;
  var hasBarracks = H.hasBarracks, fmtTime = H.fmtTime, statusInfo = H.statusInfo, unitStateText = H.unitStateText, goodName = H.goodName;

  var ROLE_LABEL = {
    peasant: 'Villager', spearman: 'Spearman', archer: 'Archer', crossbow: 'Crossbowman', manatarms: 'Heavy foot',
    knight: 'Heavy cavalry', horseman: 'Light cavalry', ram: 'Siege ram', trebuchet: 'Siege engine', support: 'Support'
  };


  function panelTown(st) {
    var civ = CC.getCiv(st.civId), r = st.rates, l1 = 0, l2 = 0, i, b;
    var list = [];
    for (i = 0; i < st.buildings.length; i++) {
      b = st.buildings[i];
      if (b.side !== 'player') continue;
      if (b.type === 'house') { if (b.level === 1) l1++; else l2++; }
      list.push(b);
    }
    var body = '<div class="card">' +
      '<div class="row between"><div><div class="card-name">Treasury</div><div class="card-sub">Taxes +' + r.tax.toFixed(2) + '/s · Upkeep −' + r.upkeep.toFixed(2) + '/s</div></div>' +
      '<div class="' + (r.net >= 0 ? 'gold-t' : 'bad-t') + '" style="font-size:17px;white-space:nowrap">' + (r.net >= 0 ? '+' : '') + r.net.toFixed(2) + ' gold/s</div></div>' +
      '<div class="row wrap" style="margin-top:6px">' +
      '<span class="pill">' + ico('pop', 'sm') + ' ' + Math.floor(st.population) + ' people</span>' +
      '<span class="pill">Peasant homes ' + l1 + '</span><span class="pill">Townsfolk homes ' + l2 + '</span>' +
      '<span class="pill">' + ico('crown', 'sm') + ' Prosperity ' + st.prosperity + '</span></div></div>';
    body += '<div class="sec-title">Stock</div><div class="goods-grid">' +
      CC.GOOD_ORDER.map(function (g) { return '<span class="good-chip" title="' + goodName(g) + '">' + ico(g, 'sm') + '<b>' + CC.fmt(st.res[g] || 0) + '</b> <span class="nm">' + goodName(g) + '</span></span>'; }).join('') + '</div>';
    body += '<div class="sec-title">Buildings (' + list.length + ')</div>';
    for (i = 0; i < list.length; i++) {
      b = list[i];
      var s = statusInfo(st, b), def = CC.BUILDINGS[b.type];
      var title = def.name;
      if (b.type === 'house') title += b.level === 2 ? ' · Townsfolk' : ' · Peasants';
      body += '<button type="button" class="list-row" data-act="inspect" data-kind="building" data-id="' + b.id + '">' + bico(b.type) +
        '<span class="grow"><span class="lr-t">' + esc(title) + '</span><br><span class="lr-s ' + s.cls + '">' + esc(s.text) + '</span></span>' +
        (b.hp < b.maxHp ? '<span class="bad-t small">' + Math.round(b.hp) + '/' + b.maxHp + '</span>' : '') + '</button>';
    }
    return { title: 'Your town', body: body };
  }

  function panelBuild(st) {
    var civ = CC.getCiv(st.civId);
    var body = '<div class="panel-note">Pick a building, then tap the map to choose a site and press <b>Build here</b>.</div><div class="build-grid">';
    CC.BUILD_ORDER.forEach(function (type) {
      var def = CC.BUILDINGS[type], cost = CC.economy.costFor(civ, type);
      var ok = CC.economy.canAfford(st.res, cost);
      body += '<button type="button" class="build-card' + (ok ? '' : ' cant') + '" data-act="build" data-type="' + type + '">' + bico(type) +
        '<span class="grow"><span class="bc-name">' + esc(def.name) + '</span><span class="bc-cost">' + costHtml(cost, st.res) + '</span></span></button>';
    });
    body += '</div><div class="panel-note" style="margin-top:8px">Houses serve a Market and a Church within about 6 tiles. Woodcutters need forest within 3 tiles. Quarries must sit on grey stone.</div>';
    return { title: 'Build', body: body };
  }

  function panelTrade(st) {
    var tr = st.trade, s = tr.standing, riv = CC.getCiv(st.rivalCivId), TR = CC.TRADE;
    var body = '<div class="card"><div class="row"><span style="color:#5a3d22">' + ico('cart', 'md') + '</span><div class="grow"><div class="card-name">' + esc(riv.name) + ' market</div>' +
      '<div class="card-sub">' + esc(CC.trade.cartStatus(st)) + '</div></div></div></div>';
    body += '<div class="card"><div class="card-name">Standing order</div><div class="card-sub">The cart repeats this trade on its own when it is home. Selling keeps ' + TR.sellReserve + ' in stock. Buying keeps ' + TR.buyReserveGold + ' gold.</div>' +
      '<div class="row wrap" style="margin-top:6px"><select id="standGood" class="csel grow" aria-label="Standing order good">' +
      CC.TRADE_GOODS.map(function (g) { return '<option value="' + g + '"' + (s.good === g ? ' selected' : '') + '>' + goodName(g) + '</option>'; }).join('') +
      '</select><div class="seg"><button type="button" data-act="standMode" data-mode="sell" class="' + (s.mode === 'sell' ? 'on' : '') + '">Sell ' + TR.standQty + '</button>' +
      '<button type="button" data-act="standMode" data-mode="buy" class="' + (s.mode === 'buy' ? 'on' : '') + '">Buy ' + TR.standQty + '</button></div></div>' +
      '<div class="row" style="margin-top:6px"><button type="button" class="btn grow ' + (s.on ? 'danger' : 'primary') + '" data-act="standToggle">' + (s.on ? 'Stop auto-trade' : 'Start auto-trade') + '</button></div>' +
      '<div class="panel-note ' + (s.on ? 'good' : '') + '" style="margin:6px 0 0">' + (s.on ? 'Auto-trade is ON: ' + (s.mode === 'sell' ? 'selling' : 'buying') + ' ' + TR.standQty + ' ' + goodName(s.good).toLowerCase() + ' per trip.' : 'Auto-trade is OFF.') + '</div></div>';
    body += '<div class="sec-title">Prices</div>';
    CC.TRADE_GOODS.forEach(function (g) {
      var p = tr.prices[g], base = CC.GOODS[g].base;
      var gain = Math.max(1, Math.round(CC.trade.sellPrice(st, g) * TR.sellQty));
      var cost = Math.ceil(CC.trade.buyPrice(st, g) * TR.buyQty - 1e-9);
      var trend = p > base * 1.03 ? '<span class="trend up">▲</span>' : p < base * 0.97 ? '<span class="trend down">▼</span>' : '<span class="muted">•</span>';
      body += '<div class="trade-row"><div class="tr-top">' + ico(g, 'md') + '<span class="tr-name grow">' + goodName(g) + '</span>' +
        '<span class="tr-stock">You: ' + CC.fmt(st.res[g] || 0) + '</span><span class="tr-price">' + p.toFixed(1) + 'g ' + trend + '</span></div>' +
        '<div class="tr-btns"><button type="button" class="btn small" data-act="sell" data-good="' + g + '">Sell ' + TR.sellQty + ' · +' + gain + 'g</button>' +
        '<button type="button" class="btn small" data-act="buy" data-good="' + g + '">Buy ' + TR.buyQty + ' · −' + cost + 'g</button></div></div>';
    });
    body += '<div class="panel-note">Selling pushes the price down. Buying pushes it up. Prices drift back to normal over time.</div>';
    return { title: 'Trade', body: body };
  }

  function panelArmy(st) {
    var civ = CC.getCiv(st.civId), bks = hasBarracks(st), q = st.recruitQueue || [];
    var army = 0, i;
    for (i = 0; i < st.units.length; i++) if (st.units[i].side === 'player') army++;
    army += q.length;
    var body = '<div class="card"><div class="row between"><div class="card-name">Army ' + army + '/' + CC.WIN.armyCap + '</div>' +
      '<span class="pill ' + (bks ? 'good-t' : 'bad-t') + '">' + (bks ? 'Barracks ready' : 'No Barracks') + '</span></div>' +
      (q.length ? '<div class="card-sub" style="margin-top:4px">Training: ' + esc(CC.unitStats(st.civId, q[0].role).name) + ' · ' + Math.ceil(q[0].t) + 's left' + (bks ? '' : ' (paused until you build a Barracks)') + '</div>' : '') +
      '<div class="card-sub" style="margin-top:4px">' + civ.bonusText.map(esc).join(' · ') + '</div></div>';
    if (!bks) body += '<div class="panel-note warn">You need a Barracks (Build → Barracks) before you can recruit.</div>';
    CC.ROLE_ORDER.forEach(function (role) {
      var s = CC.unitStats(st.civId, role), base = CC.ROLES[role];
      var ok = CC.economy.canAfford(st.res, base.cost);
      body += '<div class="army-card"><div class="ac-top">' + unitIco(role) +
        '<div class="grow"><div class="ac-name">' + esc(s.name) + '</div><div class="ac-sub">' + ROLE_LABEL[role] + ' · ' + CC.COUNTER_HINTS[role] + '</div>' +
        '<div class="cost-list" style="margin-top:2px">' + costHtml(base.cost, st.res) + ' <span class="muted small">· ' + base.time + 's</span></div></div>' +
        '<button type="button" class="btn small primary' + (ok ? '' : ' off') + '" data-act="recruit" data-role="' + role + '">Recruit</button></div></div>';
    });
    return { title: 'Army', body: body };
  }

  function panelMenu(st) {
    var civ = CC.getCiv(st.civId), riv = CC.getCiv(st.rivalCivId);
    var body = '<div class="stack">' +
      '<button type="button" class="btn primary" data-act="save">Save game</button>' +
      '<button type="button" class="btn" data-act="help">How to play</button>' +
      '<button type="button" class="btn" data-act="sound">' + ico('sound', 'sm') + ' Sound: ' + (CC.ui.isSoundOn() ? 'On' : 'Off') + '</button>' +
      '<button type="button" class="btn" data-act="saveQuit">Save and quit to title</button>' +
      '</div><div class="panel-note" style="margin-top:8px">' + esc(civ.name) + ' against ' + esc(riv.name) + ' · time played ' + fmtTime(st.time) + '. The game also saves itself every 20 seconds.</div>';
    return { title: 'Menu', body: body };
  }

  function panelInspect(st) {
    var ins = CC.game.inspect;
    if (!ins) return null;
    if (ins.kind === 'building') {
      var b = CC.battle.lookupBuilding(st, ins.id);
      if (!b) return null;
      var def = CC.BUILDINGS[b.type], s = statusInfo(st, b), civ = CC.getCiv(b.side === 'player' ? st.civId : st.rivalCivId);
      var mine = b.side === 'player';
      var body = '<div class="card"><div class="card-head">' + bico(b.type) + '<div class="grow"><div class="card-name">' + esc(def.name) + (b.type === 'house' ? (b.level === 2 ? ' · Townsfolk' : ' · Peasants') : '') + '</div>' +
        '<div class="card-sub">' + (mine ? 'Your building' : 'Rival ' + esc(civ.name) + ' building') + '</div></div></div>' +
        hpBarHtml(b.hp / b.maxHp) + '<div class="small muted">Health ' + Math.max(0, Math.round(b.hp)) + ' / ' + b.maxHp + '</div>' +
        '<div class="small ' + s.cls + '" style="margin-top:4px;font-weight:700">' + esc(s.text) + '</div></div>';
      if (mine && b.type === 'house') {
        var res = st.res, L = b.level - 1, row = function (ok, txt) { return '<div class="row small" style="margin:2px 0">' + (ok ? '<span class="good-t">' + ico('check', 'sm') + '</span>' : '<span class="bad-t">' + ico('cross', 'sm') + '</span>') + '<span>' + txt + '</span></div>'; };
        body += '<div class="card"><div class="card-name">Needs</div>' +
          row(b.nearMarket, 'A Market within reach ' + (b.nearMarket ? '(covered)' : '(too far)')) +
          row((res.bread || 0) > 0.05 || b.served, 'Bread in stock (' + CC.fmt(res.bread || 0) + ')') +
          row(b.nearChurch, 'A Church within reach ' + (b.nearChurch ? '(covered)' : '(for Townsfolk)')) +
          row((res.ale || 0) > 0.05 || L === 0, 'Ale in stock (' + CC.fmt(res.ale || 0) + ') for Townsfolk') +
          '<div class="card-sub" style="margin-top:5px">' + (b.level === 1 ? 'A happy house with 8 people, a church, ale and 4 planks becomes Townsfolk after ' + CC.HOUSE.upgradeTime + ' s.' : 'Townsfolk pay higher taxes but need ale and a church.') + '</div></div>';
      } else if (mine && (b.type === 'market' || b.type === 'church')) {
        var cx = b.x + b.w / 2, cy = b.y + b.h / 2, n = 0, total = 0;
        for (var i = 0; i < st.buildings.length; i++) {
          var h = st.buildings[i];
          if (h.side !== 'player' || h.type !== 'house') continue;
          total++;
          var hx = h.x + h.w / 2, hy = h.y + h.h / 2;
          if ((hx - cx) * (hx - cx) + (hy - cy) * (hy - cy) <= def.radius * def.radius) n++;
        }
        body += '<div class="card"><div class="card-name">Coverage</div><div class="small">Covers ' + n + ' of your ' + total + ' houses (radius ' + def.radius.toFixed(0) + ' tiles, shown on the map).</div></div>';
      } else {
        body += '<div class="card"><div class="card-sub">' + esc(def.desc || '') + '</div></div>';
      }
      body += '<div class="row wrap"><button type="button" class="btn small" data-act="centre">' + ico('ring', 'sm') + ' Centre</button>' +
        (mine && b.type !== 'towncenter' ? '<button type="button" class="btn small danger" data-act="demolish">Demolish</button>' : '') +
        '<button type="button" class="btn small" data-act="closePanel">Close</button></div>';
      if (mine && b.type !== 'towncenter') body += '<div class="panel-note" style="margin-top:6px">Demolish gives no refund.</div>';
      return { title: def.name, body: body };
    }
    if (ins.kind === 'unit') {
      var u = CC.battle.lookupUnit(st, ins.id);
      if (!u) return null;
      var us = CC.unitStats(u.civ, u.role);
      var body2 = '<div class="card"><div class="card-head">' + unitIco(u.role) + '<div class="grow"><div class="card-name">' + esc(us.name) + '</div>' +
        '<div class="card-sub">' + (u.side === 'player' ? 'Your unit' : 'Rival ' + esc(CC.getCiv(u.civ).name) + ' unit') + ' · ' + ROLE_LABEL[u.role] + '</div></div></div>' +
        hpBarHtml(u.hp / u.maxHp) + '<div class="small muted">Health ' + Math.max(0, Math.round(u.hp)) + ' / ' + u.maxHp + ' · Morale ' + Math.round(u.morale) + ' / ' + u.maxMorale + '</div>' +
        '<div class="small" style="margin-top:4px;font-weight:700">' + unitStateText(u) + '</div>' +
        '<div class="card-sub" style="margin-top:4px">' + esc(us.desc) + ' Attack ' + us.atk + ' · Armour ' + us.armor + ' · Range ' + us.range + '</div></div>' +
        '<div class="row wrap"><button type="button" class="btn small" data-act="centre">' + ico('ring', 'sm') + ' Centre</button><button type="button" class="btn small" data-act="closePanel">Close</button></div>';
      return { title: us.name, body: body2 };
    }
    return null;
  }


  CC.panels = { town: panelTown, build: panelBuild, trade: panelTrade, army: panelArmy, menu: panelMenu, inspect: panelInspect };
})(window.CC = window.CC || {});
