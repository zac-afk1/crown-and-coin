/* Crown & Coin - ui.js
 * Owner: the DOM shell around the map: title screen, HUD, bottom-sheet frame
 * (open, close, refresh), selection and build bars, toasts, end screen, help
 * overlay, click/change routing and WebAudio tones. Sheet contents are built
 * by js/panels.js, icons come from js/icons.js. Reads CC.game.state; sends
 * actions to CC.game.*.
 */
(function (CC) {
  'use strict';

  var game, $ = function (id) { return document.getElementById(id); };
  var els = {};
  var panel = null;            // open panel name or null
  var panelHold = false;       // true while a pointer is down inside the panel
  var panelT = 0, panelScroll = 0;
  var titleSel = null;
  var soundOn = true, actx = null, lastSfx = {};
  var wasPausedForHelp = null;
  var helpFirst = false;
  var toastCount = 0;


  // Inline SVG icons live in js/icons.js; the bottom sheet contents live in js/panels.js.
  var ico = CC.icons.ico, bico = CC.icons.bico, unitIco = CC.icons.unitIco, shieldSvg = CC.icons.shieldSvg;

  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function fmtTime(s) { s = Math.max(0, Math.floor(s)); var m = Math.floor(s / 60), r = s % 60; return m + ':' + (r < 10 ? '0' : '') + r; }
  function goodName(g) { return CC.GOODS[g].name; }
  function costHtml(cost, res, compact) {
    var out = '';
    for (var g in cost) {
      if (!cost.hasOwnProperty(g)) continue;
      var ok = !res || (res[g] || 0) + 1e-9 >= cost[g];
      out += '<span class="cost ' + (ok ? 'ok' : 'missing') + '">' + ico(g, 'sm') + cost[g] + '</span>';
    }
    return out;
  }
  function hpBarHtml(frac) {
    frac = Math.max(0, Math.min(1, frac));
    var col = frac > 0.55 ? '#6fa64a' : frac > 0.28 ? '#c9a23a' : '#b9583f';
    return '<div style="height:8px;border-radius:5px;background:rgba(60,40,20,.25);overflow:hidden;margin:4px 0"><div style="height:100%;width:' + (frac * 100).toFixed(0) + '%;background:' + col + '"></div></div>';
  }
  function hasBarracks(st) {
    for (var i = 0; i < st.buildings.length; i++) if (st.buildings[i].side === 'player' && st.buildings[i].type === 'barracks') return st.buildings[i];
    return null;
  }

  // ============================================================ SOUND (WebAudio tones only)
  function ensureAudio() {
    if (actx) return;
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (AC) actx = new AC();
    } catch (e) { actx = null; }
  }
  function tone(freq, t0, dur, type, vol) {
    if (!actx) return;
    var t = actx.currentTime + t0;
    var o = actx.createOscillator(), g = actx.createGain();
    o.type = type || 'sine'; o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol || 0.05, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0006, t + dur);
    o.connect(g); g.connect(actx.destination);
    o.start(t); o.stop(t + dur + 0.03);
  }
  var SFX = {
    tap: function () { tone(520, 0, 0.055, 'triangle', 0.03); },
    build: function () { tone(330, 0, 0.1, 'triangle', 0.06); tone(440, 0.08, 0.14, 'triangle', 0.06); tone(550, 0.16, 0.16, 'triangle', 0.04); },
    coin: function () { tone(990, 0, 0.08, 'sine', 0.05); tone(1320, 0.07, 0.16, 'sine', 0.05); },
    error: function () { tone(170, 0, 0.14, 'sawtooth', 0.035); tone(140, 0.1, 0.16, 'sawtooth', 0.03); },
    order: function () { tone(620, 0, 0.05, 'square', 0.022); tone(780, 0.05, 0.06, 'square', 0.018); },
    recruit: function () { tone(392, 0, 0.08, 'triangle', 0.045); tone(523, 0.08, 0.13, 'triangle', 0.045); },
    good: function () { tone(660, 0, 0.08, 'sine', 0.04); tone(880, 0.07, 0.13, 'sine', 0.04); },
    bad: function () { tone(220, 0, 0.12, 'triangle', 0.05); tone(165, 0.1, 0.2, 'triangle', 0.05); },
    win: function () { [523, 659, 784, 1046].forEach(function (f, i) { tone(f, i * 0.13, 0.3, 'triangle', 0.065); }); tone(1318, 0.55, 0.5, 'triangle', 0.05); },
    lose: function () { [392, 330, 262, 196].forEach(function (f, i) { tone(f, i * 0.16, 0.34, 'triangle', 0.065); }); }
  };
  function sfx(kind) {
    if (!soundOn || !SFX[kind]) return;
    var now = performance.now();
    if (lastSfx[kind] && now - lastSfx[kind] < 70) return;
    lastSfx[kind] = now;
    ensureAudio();
    if (!actx) return;
    if (actx.state === 'suspended') { try { actx.resume(); } catch (e) { /* ignore */ } }
    try { SFX[kind](); } catch (e) { /* ignore */ }
  }

  // ============================================================ TOASTS
  function toast(msg, kind) {
    var box = els.toasts;
    if (!box) return;
    while (box.children.length >= 3) box.removeChild(box.firstChild);
    var d = document.createElement('div');
    d.className = 'toast ' + (kind || 'info');
    d.textContent = msg;
    box.appendChild(d);
    setTimeout(function () { d.classList.add('out'); }, 2800);
    setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 3200);
  }
  function drainEvents(st) {
    if (!st.events || !st.events.length) return;
    var evs = st.events.splice(0, st.events.length);
    for (var i = 0; i < evs.length; i++) {
      var e = evs[i];
      if (st.time - (e.t || 0) > 6) continue;            // skip stale events (e.g. after load)
      toast(e.msg, e.kind);
      if (e.kind === 'good') sfx('good');
      else if (e.kind === 'bad') sfx('bad');
    }
  }

  // ============================================================ STATUS HELPERS
  function statusInfo(st, b) {
    var def = CC.BUILDINGS[b.type], p = def.prod, civ = CC.getCiv(st.civId), res = st.res;
    if (b.type === 'towncenter') return { text: 'Your capital. If it falls, you lose.', cls: '' };
    if (b.type === 'house') {
      var L = b.level - 1;
      if (b.served) {
        if (b.level === 1) return { text: b.upT > 0 ? 'Peasants · growing into Townsfolk' : 'Peasants · happy', cls: 'good-t' };
        return { text: 'Townsfolk · happy', cls: 'good-t' };
      }
      var miss = [];
      if (!b.nearMarket) miss.push('a market in reach');
      if ((res.bread || 0) <= 0.05) miss.push('bread');
      if (b.level === 1) {
        if (!b.nearChurch) miss.push('a church (to become Townsfolk)');
        if (b.nearChurch && (res.ale || 0) < 2) miss.push('2 ale (to become Townsfolk)');
      } else {
        if (!b.nearChurch) miss.push('a church');
        if ((res.ale || 0) <= 0.05) miss.push('ale');
      }
      return { text: 'Unhappy: needs ' + (miss.length ? miss.join(', ') : 'goods'), cls: 'bad-t' };
    }
    if (b.type === 'market') return { text: 'Serves nearby houses · runs your trade cart', cls: '' };
    if (b.type === 'church') return { text: 'Lets served houses grow into Townsfolk', cls: '' };
    if (b.type === 'barracks') {
      var q = st.recruitQueue || [];
      if (q.length) return { text: 'Training ' + CC.unitStats(st.civId, q[0].role).name + ' · ' + Math.ceil(q[0].t) + 's', cls: 'good-t' };
      return { text: 'Ready to train soldiers', cls: '' };
    }
    if (b.type === 'tower') return { text: 'Shoots enemies within 6 tiles', cls: '' };
    if (p) {
      var outName = goodName(p.out).toLowerCase();
      if (b.status === 'nosrc') return { text: 'Stopped: no forest within 3 tiles', cls: 'bad-t' };
      if (b.status === 'depleted') return { text: 'Stopped: the stone deposit is empty', cls: 'bad-t' };
      if (b.status === 'noinput') {
        var need = [];
        for (var g in p.in) if ((res[g] || 0) + 1e-9 < p.in[g]) need.push(goodName(g).toLowerCase());
        return { text: 'Waiting for ' + (need.join(' and ') || 'goods'), cls: 'bad-t' };
      }
      if (!p.in) return { text: 'Working: +1 ' + outName + ' every ' + (p.time / ((b.type === 'farm' && civ.eco && civ.eco.farm) || 1)).toFixed(1) + ' s', cls: 'good-t' };
      var ins = [];
      for (var g2 in p.in) ins.push(p.in[g2] + ' ' + goodName(g2).toLowerCase());
      return { text: 'Working: ' + ins.join(' + ') + ' → 1 ' + outName + ' every ' + p.time.toFixed(1) + ' s', cls: 'good-t' };
    }
    return { text: def.desc || '', cls: '' };
  }

  function unitStateText(u) {
    if (u.routing) return 'Broken: fleeing home';
    if (u.targetId != null) return 'Fighting';
    if (u.order && u.order.pts) return 'Moving (' + (u.stance === 'hold' ? 'hold' : 'attack on sight') + ')';
    return u.stance === 'hold' ? 'Holding position' : 'On guard (attacks what comes near)';
  }

  // ============================================================ TITLE SCREEN
  function buildCivGrid() {
    var html = '';
    CC.CIVS.forEach(function (civ) {
      html += '<button type="button" class="civ-card" data-act="civ" data-id="' + civ.id + '" aria-pressed="false">' +
        '<span class="civ-rod" aria-hidden="true"></span>' +
        '<span class="shield-wrap">' + shieldSvg(civ) + '</span>' +
        '<span class="grow civ-txt"><span class="cname">' + esc(civ.name) + '</span><span class="cbonus">' + esc(civ.bonusText[0]) + '</span></span></button>';
    });
    els.civGrid.innerHTML = html;
  }
  function selectTitleCiv(id) {
    titleSel = id;
    var cards = els.civGrid.querySelectorAll('.civ-card');
    for (var i = 0; i < cards.length; i++) {
      var on = cards[i].getAttribute('data-id') === id;
      cards[i].classList.toggle('sel', on);
      cards[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
    var civ = CC.getCiv(id);
    els.civDetail.innerHTML = '<div class="cd-name">' + esc(civ.name) + '</div><div class="cd-era">' + esc(civ.era) + '</div>' +
      '<div style="margin-top:3px">' + esc(civ.blurb) + '</div><ul>' + civ.bonusText.map(function (b) { return '<li>' + esc(b) + '</li>'; }).join('') + '</ul>' +
      '<div class="small muted" style="margin-top:4px">Units: ' + CC.ROLE_ORDER.map(function (r) { return esc(civ.roster[r]); }).join(', ') + '</div>';
    els.btnBegin.disabled = false;
    els.btnBegin.textContent = 'Begin your reign as ' + civ.short;
    sfx('tap');
  }
  function refreshContinue() {
    var info = CC.save.info();
    if (!info) { els.btnContinue.classList.add('hidden'); return; }
    var civ = CC.getCiv(info.civId);
    els.btnContinue.classList.remove('hidden');
    els.btnContinue.textContent = 'Continue — ' + civ.short + ' · ' + fmtTime(info.time) + ' · Prosperity ' + info.prosperity;
  }


  // ============================================================ PANELS
  function openPanel(name) {
    if (game.mode !== 'playing') return;
    if (panel === name) { closePanel(); return; }
    panel = name; panelScroll = 0;
    els.panel.classList.remove('hidden');
    els.selBar.classList.add('hidden');
    renderPanel(true);
    markNav();
  }
  function closePanel() {
    if (!panel) return;
    if (panel === 'inspect') game.inspect = null;
    panel = null;
    els.panel.classList.add('hidden');
    els.panelBody.innerHTML = '';
    markNav();
  }
  function markNav() {
    var btns = els.nav.querySelectorAll('button[data-panel]');
    for (var i = 0; i < btns.length; i++) btns[i].classList.toggle('active', btns[i].getAttribute('data-panel') === panel);
  }
  function renderPanel(force) {
    if (!panel || !game.state) return;
    var st = game.state;
    var fn = CC.panels[panel];
    var out = fn ? fn(st) : null;
    if (!out) { closePanel(); return; }
    if (force) panelScroll = 0;
    els.panelTitle.textContent = out.title;
    if (els.panelCrest) {
      var crest = '';
      if (panel === 'inspect' && game.inspect) {
        var ins = game.inspect;
        if (ins.kind === 'unit') {
          var iu = CC.battle.lookupUnit(st, ins.id);
          crest = iu ? '<span class="crest-portrait">' + unitIco(iu.role) + '</span>' : '';
        } else {
          var ib = CC.battle.lookupBuilding(st, ins.id);
          crest = ib ? '<span class="crest-portrait">' + bico(ib.type) + '</span>' : '';
        }
      } else {
        var cmap = { town: 'town', build: 'build', trade: 'trade', army: 'army', menu: 'menu' };
        crest = '<span class="crest-ico">' + ico(cmap[panel] || 'crown') + '</span>';
      }
      els.panelCrest.innerHTML = crest;
    }
    els.panel.classList.toggle('inspecting', panel === 'inspect');
    els.panelBody.innerHTML = out.body;
    if (!force) els.panelBody.scrollTop = panelScroll;
    els.panelBody.scrollTop = force ? 0 : panelScroll;
  }

  // ============================================================ HUD / BARS
  function buildResRow() {
    var order = [['gold', 'gold'], ['wood', 'wood'], ['planks', 'planks'], ['stone', 'stone'], ['bread', 'bread'], ['pop', 'pop'], ['prosperity', 'crown']];
    els.resRow.innerHTML = order.map(function (p) {
      return '<span class="chip" id="chip-' + p[0] + '" title="' + p[0] + '">' + ico(p[1], 'sm') + '<b>0</b></span>';
    }).join('');
    els.chips = {};
    order.forEach(function (p) { els.chips[p[0]] = $('chip-' + p[0]).querySelector('b'); });
  }

  function refreshHud(st) {
    var r = st.res;
    els.chips.gold.textContent = CC.fmt(r.gold);
    els.chips.wood.textContent = CC.fmt(r.wood);
    els.chips.planks.textContent = CC.fmt(r.planks);
    els.chips.stone.textContent = CC.fmt(r.stone);
    els.chips.bread.textContent = CC.fmt(r.bread);
    els.chips.pop.textContent = String(Math.floor(st.population));
    els.chips.prosperity.textContent = String(st.prosperity);
    var pGoal = CC.WIN.prosperity, gGoal = CC.WIN.gold;
    var pp = Math.min(100, st.prosperity / pGoal * 100), gp = Math.min(100, r.gold / gGoal * 100);
    els.objProsperBar.style.width = pp + '%';
    els.objProsperBar.parentNode.classList.toggle('done', st.prosperity >= pGoal);
    els.objProsperTxt.textContent = Math.floor(st.prosperity) + '/' + pGoal;
    els.objGoldBar.style.width = gp + '%';
    els.objGoldBar.parentNode.classList.toggle('done', r.gold >= gGoal);
    els.objGoldTxt.textContent = CC.fmt(r.gold) + '/' + gGoal;
    els.btnPause.innerHTML = ico(game.paused ? 'play' : 'pause');
    els.btnPause.classList.toggle('paused', !!game.paused);
    els.btnSpeed.textContent = game.speed + '×';
  }

  function refreshBars(st) {
    var sel = st.selection || [];
    // build bar has priority over selection bar
    if (game.build) {
      els.buildBar.classList.remove('hidden');
      els.selBar.classList.add('hidden');
      renderBuildBar(st);
      return;
    }
    els.buildBar.classList.add('hidden');
    if (sel.length && !panel) {
      els.selBar.classList.remove('hidden');
      renderSelBar(st);
    } else els.selBar.classList.add('hidden');
  }

  function renderBuildBar(st) {
    var type = game.build && game.build.type;
    if (!type) return;
    var def = CC.BUILDINGS[type], civ = CC.getCiv(st.civId), cost = CC.economy.costFor(civ, type), g = game.ghost;
    var hint;
    if (!g) hint = 'Tap the map to pick a site';
    else if (g.ok) hint = def.tip || 'Good site';
    else hint = g.reason || 'Cannot build here';
    els.buildInfo.innerHTML = '<b>' + esc(def.name) + '</b><span class="cost-list">' + costHtml(cost, st.res) + '</span> <span class="' + (g && g.ok ? 'good-t' : 'muted') + ' small">' + esc(hint) + '</span>';
    els.btnPlace.classList.toggle('off', !(g && g.ok));
  }

  function renderSelBar(st) {
    var sel = st.selection || [], units = [], i, u;
    for (i = 0; i < sel.length; i++) { u = CC.battle.lookupUnit(st, sel[i]); if (u && u.side === 'player') units.push(u); }
    if (!units.length) { els.selBar.classList.add('hidden'); return; }
    var stance = game.selectedStance();
    var title, sub;
    if (units.length === 1) {
      u = units[0];
      var s = CC.unitStats(u.civ, u.role);
      title = s.name;
      sub = 'HP ' + Math.max(0, Math.round(u.hp)) + '/' + u.maxHp + ' · Morale ' + Math.round(Math.max(0, u.morale)) + ' · ' + unitStateText(u);
    } else {
      var counts = {}, order = [];
      for (i = 0; i < units.length; i++) {
        var nm = CC.unitStats(units[i].civ, units[i].role).name;
        if (!counts[nm]) { counts[nm] = 0; order.push(nm); }
        counts[nm]++;
      }
      var parts = order.slice(0, 3).map(function (nm) { return counts[nm] + ' ' + nm; });
      if (order.length > 3) parts.push('+' + (order.length - 3) + ' more');
      title = units.length + ' units selected';
      sub = parts.join(', ') + ' · ' + (stance === 'hold' ? 'Holding position' : 'Attack on sight');
    }
    if (els.selPortrait) {
      els.selPortrait.innerHTML = units.length === 1 ? unitIco(units[0].role) : ico('army', 'lg');
      els.selPortrait.classList.toggle('multi', units.length !== 1);
    }
    els.selInfo.innerHTML = '<b>' + esc(title) + '</b>' + esc(sub);
    els.btnStance.textContent = stance === 'hold' ? 'Hold' : 'Attack';
    els.btnStance.title = 'Toggle stance (currently ' + (stance === 'hold' ? 'hold position' : 'attack on sight') + ')';
  }

  // ============================================================ OVERLAYS
  function enterGame(st) {
    game = game || CC.game;
    els.title.classList.add('hidden');
    els.end.classList.add('hidden');
    els.hud.classList.remove('hidden');
    els.nav.classList.remove('hidden');
    els.sideBtns.classList.remove('hidden');
    els.panel.classList.add('hidden');
    els.selBar.classList.add('hidden');
    els.buildBar.classList.add('hidden');
    els.toasts.innerHTML = '';
    if (CC.artFx) CC.artFx.clear();
    panel = null; panelHold = false;
    markNav();
    els.help.classList.add('hidden');
  }
  function showTitle() {
    els.hud.classList.add('hidden');
    els.nav.classList.add('hidden');
    els.sideBtns.classList.add('hidden');
    els.panel.classList.add('hidden');
    els.selBar.classList.add('hidden');
    els.buildBar.classList.add('hidden');
    els.end.classList.add('hidden');
    els.title.classList.remove('hidden');
    els.toasts.innerHTML = '';
    if (CC.artFx) CC.artFx.clear();
    panel = null;
    refreshContinue();
    var info = CC.save.info();
    if (info && CC.getCiv(info.civId)) selectTitleCivSilent(info.civId);
  }
  function selectTitleCivSilent(id) {
    titleSel = id;
    var cards = els.civGrid.querySelectorAll('.civ-card');
    for (var i = 0; i < cards.length; i++) {
      var on = cards[i].getAttribute('data-id') === id;
      cards[i].classList.toggle('sel', on);
      cards[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
    var civ = CC.getCiv(id);
    els.civDetail.innerHTML = '<div class="cd-name">' + esc(civ.name) + '</div><div class="cd-era">' + esc(civ.era) + '</div>' +
      '<div style="margin-top:3px">' + esc(civ.blurb) + '</div><ul>' + civ.bonusText.map(function (b) { return '<li>' + esc(b) + '</li>'; }).join('') + '</ul>';
    els.btnBegin.disabled = false;
    els.btnBegin.textContent = 'Begin your reign as ' + civ.short;
  }

  function showEnd(st) {
    panel = null;
    els.panel.classList.add('hidden');
    els.selBar.classList.add('hidden');
    els.buildBar.classList.add('hidden');
    els.nav.classList.add('hidden');
    els.sideBtns.classList.add('hidden');
    var won = st.status === 'won', title, text, seal;
    if (st.endReason === 'conquest') { title = 'Conquest!'; text = 'The rival Town Centre lies in ruins. The realm bows to your crown.'; }
    else if (st.endReason === 'golden') { title = 'A Golden Age!'; text = 'Your treasury is full and your town shines. ' + CC.getCiv(st.rivalCivId).name + ' cannot match your crown and coin.'; }
    else { title = 'Your Banner Falls'; text = 'Your Town Centre has been destroyed. The rival realm rules on.'; }
    seal = won ? '♛' : '✕';
    $('endSeal').textContent = seal;
    $('endSeal').classList.toggle('lose', !won);
    els.end.classList.toggle('won', won);
    els.end.classList.toggle('lost', !won);
    var endCard = els.end.querySelector('.card');
    if (endCard) { endCard.classList.toggle('won', won); endCard.classList.toggle('lost', !won); }
    $('endTitle').textContent = title;
    $('endText').textContent = text;
    var stats = st.stats || {};
    var cell = function (label, val) { return '<div class="st"><b>' + esc(String(val)) + '</b><span>' + label + '</span></div>'; };
    $('endStats').innerHTML =
      cell('Time played', fmtTime(st.time)) + cell('Prosperity', st.prosperity) +
      cell('Gold held', CC.fmt(st.res.gold)) + cell('Rival units felled', stats.kills || 0) +
      cell('Your losses', (stats.losses || 0) + (stats.fled || 0) + (stats.buildingsLost || 0)) +
      cell('Trade income', CC.fmt(stats.tradeGold || 0) + 'g') +
      cell('Buildings raised', stats.built || 0) + cell('Trade trips', st.trade && st.trade.cart ? st.trade.cart.trips : 0);
    $('btnAgain').textContent = 'Play again as ' + CC.getCiv(st.civId).short;
    els.end.classList.remove('hidden');
    sfx(won ? 'win' : 'lose');
  }

  function showHelp(first) {
    helpFirst = !!first;
    wasPausedForHelp = game.paused;
    if (first) game.paused = true;
    $('helpTitle').textContent = first ? 'How to play' : 'How to play';
    $('helpBody').innerHTML =
      '<h3>Your realm</h3><ul>' +
      '<li><b>Win:</b> hold <b>' + CC.WIN.gold + ' gold</b> and <b>' + CC.WIN.prosperity + ' prosperity</b> at the same time, or destroy the rival Town Centre.</li>' +
      '<li><b>Lose:</b> if your own Town Centre falls.</li>' +
      '<li>Enemy war bands march down the road from the rival town. The first comes at 2:30. Later bands are bigger.</li></ul>' +
      '<h3>Build a town</h3><ul>' +
      '<li>Tap <b>Build</b>, pick a building, tap the map to choose a site, then press <b>Build here</b>.</li>' +
      '<li>Chains: Woodcutter (forest within 3 tiles) → <b>wood</b>. Sawmill: 2 wood → <b>planks</b>. Farm → grain → Mill → <b>flour</b> → Bakery → <b>bread</b>. Farm → Brewery → <b>ale</b>. Quarry (on grey stone) → <b>stone</b>.</li>' +
      '<li>Houses need a <b>Market</b> in reach and <b>bread</b>. With a <b>Church</b> in reach, ale and planks, a full house becomes <b>Townsfolk</b> and pays more tax.</li>' +
      '<li>Taxes pay gold every second. Every building also costs upkeep.</li></ul>' +
      '<h3>Trade</h3><ul>' +
      '<li>Tap <b>Trade</b> to sell or buy at the rival market. The cart drives the road and takes time.</li>' +
      '<li>Selling lowers the price. Buying raises it. Prices drift back over time.</li>' +
      '<li>Set a <b>standing order</b> and the cart trades on its own.</li></ul>' +
      '<h3>War</h3><ul>' +
      '<li>Build a <b>Barracks</b>, then recruit in <b>Army</b>.</li>' +
      '<li>Tap one of your soldiers to select it. Tap the map to move. Tap an enemy to attack. Drag a box (desktop) or press <b>All</b> to select your whole army.</li>' +
      '<li><b>Hold</b> keeps units in place. <b>Attack</b> lets them chase enemies nearby.</li>' +
      '<li>Spears beat cavalry. Cavalry beats archers. Archers beat slow heavy units. Rams and trebuchets break buildings.</li>' +
      '<li>Units that lose heart run home and leave the fight. Dead units cost their full price to replace.</li></ul>' +
      '<h3>Controls</h3><ul>' +
      '<li>Touch: drag to move the map, pinch to zoom, tap to select or order.</li>' +
      '<li>Desktop: WASD to move the map, wheel to zoom, right-click to move or attack, Shift+drag to select a group, G selects all, H changes stance, Space pauses.</li>' +
      '<li>Use the round buttons on the right to jump between your town and the rival town.</li></ul>';
    $('helpClose').textContent = first ? 'Begin' : 'Close';
    els.help.classList.remove('hidden');
  }
  function hideHelp() {
    els.help.classList.add('hidden');
    if (wasPausedForHelp !== null) { if (helpFirst) game.paused = wasPausedForHelp; wasPausedForHelp = null; }
    if (helpFirst) {
      helpFirst = false;
      try { if (window.localStorage) window.localStorage.setItem('crownandcoin_help_seen', '1'); } catch (e) { /* ignore */ }
    }
  }
  function helpSeen() {
    try { return !!(window.localStorage && window.localStorage.getItem('crownandcoin_help_seen')); } catch (e) { return false; }
  }

  // ============================================================ EVENTS / ACTIONS
  function onClick(e) {
    var t = e.target && e.target.closest ? e.target.closest('[data-act]') : null;
    if (!t) return;
    var act = t.getAttribute('data-act');
    ensureAudio();
    if (act !== 'civ' && act !== 'panel' && act !== 'sell' && act !== 'buy') sfx('tap');
    switch (act) {
      case 'civ': selectTitleCiv(t.getAttribute('data-id')); break;
      case 'begin': if (titleSel) { sfx('build'); game.newGame(titleSel); } break;
      case 'continue': sfx('build'); if (!game.loadGame()) { toast('No save found', 'bad'); refreshContinue(); } break;
      case 'again': game.newGame(game.state.civId); break;
      case 'toTitle': game.quitToTitle(false); break;
      case 'panel': openPanel(t.getAttribute('data-panel')); break;
      case 'closePanel': closePanel(); break;
      case 'build': game.beginBuild(t.getAttribute('data-type')); break;
      case 'place': game.confirmBuild(); break;
      case 'cancelBuild': game.cancelBuild(); break;
      case 'stance': game.toggleStance(); break;
      case 'selectAll': game.selectAllArmy(); break;
      case 'pause': game.togglePause(); break;
      case 'speed': game.cycleSpeed(); break;
      case 'goto': game.gotoTown(t.getAttribute('data-who')); break;
      case 'recruit': game.recruit(t.getAttribute('data-role')); break;
      case 'sell': game.tradeSell(t.getAttribute('data-good')); break;
      case 'buy': game.tradeBuy(t.getAttribute('data-good')); break;
      case 'standMode': { var s = game.state.trade.standing; game.setStanding(s.on, s.good, t.getAttribute('data-mode')); } break;
      case 'standToggle': { var s2 = game.state.trade.standing; game.setStanding(!s2.on, s2.good, s2.mode); } break;
      case 'inspect': if (t.getAttribute('data-kind') === 'unit') game.inspectUnit(+t.getAttribute('data-id'), true); else game.inspectBuilding(+t.getAttribute('data-id'), true); break;
      case 'centre': game.centreInspect(); break;
      case 'demolish': game.demolishInspected(); break;
      case 'save': game.saveNow(); break;
      case 'saveQuit': game.saveAndQuit(); break;
      case 'help': showHelp(false); break;
      case 'helpClose': hideHelp(); break;
      case 'sound': soundOn = !soundOn; saveSound(); sfx('tap'); if (panel === 'menu') renderPanel(true); break;
    }
  }
  function onChange(e) {
    if (e.target && e.target.id === 'standGood' && game.state) {
      var s = game.state.trade.standing;
      game.setStanding(s.on, e.target.value, s.mode);
    }
  }
  function saveSound() { try { if (window.localStorage) window.localStorage.setItem('crownandcoin_sound', soundOn ? '1' : '0'); } catch (e) { /* ignore */ } }
  function loadSound() { try { if (window.localStorage && window.localStorage.getItem('crownandcoin_sound') === '0') soundOn = false; } catch (e) { /* ignore */ } }

  function escapeKey() {
    if (game.build) { game.cancelBuild(); return; }
    if (!els.help.classList.contains('hidden')) { hideHelp(); return; }
    if (panel) { closePanel(); return; }
    if (game.state && game.state.selection.length) game.deselect();
  }

  // ============================================================ INIT + FRAME
  function init(gameRef) {
    game = gameRef;
    ['hud', 'resRow', 'toasts', 'sideBtns', 'selBar', 'selInfo', 'btnStance', 'buildBar', 'buildInfo', 'btnPlace', 'panel', 'panelTitle', 'panelBody', 'nav', 'title', 'civGrid', 'civDetail', 'btnBegin', 'btnContinue', 'end', 'help', 'helpBody', 'helpClose', 'btnPause', 'btnSpeed', 'btnHome', 'btnFoe', 'objProsperBar', 'objProsperTxt', 'objGoldBar', 'objGoldTxt', 'objProsperIco', 'objGoldIco'].forEach(function (id) { els[id] = $(id); });
    buildResRow();
    var nic = document.querySelectorAll('.nici');
    for (var i = 0; i < nic.length; i++) nic[i].innerHTML = ico(nic[i].getAttribute('data-ico') || 'town');
    els.btnHome.innerHTML = ico('home');
    els.btnFoe.innerHTML = ico('foe');
    els.objProsperIco.innerHTML = ico('crown', 'sm');
    els.objGoldIco.innerHTML = ico('gold', 'sm');
    els.btnPause.innerHTML = ico('pause');
    // drawn crest in the sheet banner and a portrait in the selection bar
    var head = els.panel.querySelector('.panel-head');
    if (head) {
      els.panelCrest = document.createElement('span');
      els.panelCrest.className = 'panel-crest';
      els.panelCrest.setAttribute('aria-hidden', 'true');
      head.insertBefore(els.panelCrest, head.firstChild);
    }
    els.selPortrait = document.createElement('span');
    els.selPortrait.className = 'sel-portrait';
    els.selPortrait.setAttribute('aria-hidden', 'true');
    els.selBar.insertBefore(els.selPortrait, els.selBar.firstChild);
    buildCivGrid();
    loadSound();
    document.addEventListener('click', onClick);
    document.addEventListener('change', onChange);
    els.panel.addEventListener('pointerdown', function () { panelHold = true; });
    window.addEventListener('pointerup', function () { panelHold = false; });
    window.addEventListener('pointercancel', function () { panelHold = false; });
    els.panelBody.addEventListener('scroll', function () { panelScroll = els.panelBody.scrollTop; }, { passive: true });
    refreshContinue();
    // pick a sensible default on the title screen
    if (!titleSel) selectTitleCivSilent(CC.save.info() ? CC.getCiv(CC.save.info().civId).id : 'england');
    window.addEventListener('pagehide', function () { if (game.mode === 'playing') game.saveNow(true); });
    document.addEventListener('visibilitychange', function () { if (document.hidden && game.mode === 'playing') game.saveNow(true); });
  }

  function frame(dt) {
    if (game.mode !== 'playing' || !game.state) return;
    var st = game.state;
    refreshHud(st);
    refreshBars(st);
    drainEvents(st);
    if (CC.artFx) CC.artFx.frame(dt);
    if (panel && !panelHold) {
      panelT++;
      if (panelT % 8 === 0) renderPanel(false);   // about 4 times a second at 30 fps
    }
  }

  CC.ui = {
    init: init, frame: frame, toast: toast, enterGame: enterGame, showTitle: showTitle, showEnd: showEnd,
    showHelp: showHelp, helpSeen: helpSeen, escape: escapeKey, closePanel: closePanel, sfx: sfx,
    toggleSound: function () { soundOn = !soundOn; saveSound(); },
    isSoundOn: function () { return soundOn; },
    openPanel: openPanel, panel: function () { return panel; },
    // helpers shared with js/panels.js
    _h: { esc: esc, ico: ico, bico: bico, unitIco: unitIco, costHtml: costHtml, hpBarHtml: hpBarHtml, hasBarracks: hasBarracks, fmtTime: fmtTime, statusInfo: statusInfo, unitStateText: unitStateText, goodName: goodName }
  };
})(window.CC = window.CC || {});
