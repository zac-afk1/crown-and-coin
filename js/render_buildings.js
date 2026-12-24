/* Crown & Coin - render_buildings.js
 * Owner: draws every building on the map. The painted body of each building
 * lives in js/art_buildings.js (CC.BA); this file caches that body as a sprite
 * per type / level / civ / damage tier, then adds the live parts each frame:
 * chimney smoke, waving flags, mill sails, saw blade, crane, fire, damage
 * warnings, an attack marker, health bars and the construction frame.
 * Building state is only read here, never changed.
 */
(function (CC) {
  'use strict';
  var A = CC.art = CC.art || {}, iso = CC.iso, TAU = Math.PI * 2;
  var ctx = null;
  function setCtx(c) { ctx = c; if (CC.BA) CC.BA.setCtx(c); }

  var TOP = (CC.BA && CC.BA.TOP) || {};
  A.buildingTop = function (type) { return TOP[type] || 48; };

  var CS = 2;                    // sprite pixels per base pixel
  var cache = {}, cacheN = 0;
  var mem = { state: null, seen: {}, hitAt: {}, scanAt: -1, scanKey: -1, targets: {} };

  function resetMem(state) {
    if (mem.state === state) return;
    mem = { state: state, seen: {}, hitAt: {}, scanAt: -1, scanKey: -1, targets: {} };
    cache = {}; cacheN = 0;
  }

  // ---------- sprite cache ----------
  function getSprite(type, level, w, h, civ, tier) {
    var key = type + '|' + level + '|' + civ.id + '|' + tier;
    var sp = cache[key];
    if (sp) return sp;
    if (cacheN > 110) { cache = {}; cacheN = 0; }
    var topH = TOP[type] || 48;
    var ax = iso.bx(0, 0), ay = iso.by(0, 0, 0);
    var fx0 = ax - h * 32 - 36, fy0 = ay - topH - 30, fw = (w + h) * 64 + 72, fh = (w + h) * 16 + topH + 54;
    var cv = document.createElement('canvas');
    cv.width = Math.ceil(fw * CS); cv.height = Math.ceil(fh * CS);
    var sx = cv.getContext('2d');
    var oldCtx = ctx, oldIso = iso.ctx;
    ctx = sx; CC.BA.setCtx(sx); iso.setCtx(sx);
    try {
      sx.setTransform(CS, 0, 0, CS, -fx0 * CS, -fy0 * CS);
      sx.lineJoin = 'round'; sx.lineCap = 'butt';
      CC.BA.T.set(0, 0, 0, civ.colors);
      CC.BA.PAINT[type]({ type: type, level: level, w: w, h: h, x: 0, y: 0, id: 0 }, civ.colors, tier);
      CC.BA.paintDamage(type, tier);
    } finally {
      ctx = oldCtx; CC.BA.setCtx(oldCtx); iso.setCtx(oldIso);
    }
    sp = { cv: cv, rx: fx0 - ax, ry: fy0 - ay, w: fw, h: fh };
    cache[key] = sp; cacheN++;
    return sp;
  }

  // ---------- smoke ----------
  function smokeRGB(bx, by, time, seed, rgb, sc, alpha) {
    sc = sc || 1; alpha = alpha === undefined ? 0.5 : alpha;
    for (var k = 0; k < 3; k++) {
      var f = ((time * 0.42 + seed * 0.37 + k / 3) % 1);
      var a = alpha * (1 - f) * Math.min(1, f * 6);
      if (a <= 0.01) continue;
      ctx.fillStyle = 'rgba(' + (rgb || '242,238,228') + ',' + a.toFixed(2) + ')';
      ctx.beginPath();
      ctx.arc(bx + Math.sin((time + k) * 1.3 + seed) * 4 * sc + f * 11 * sc, by - f * 32 * sc, (3 + f * 6.5) * sc, 0, TAU);
      ctx.fill();
    }
  }
  function smoke(bx, by, time, seed) { smokeRGB(bx, by, time, seed, '242,238,228', 1, 0.5); }
  A.smoke = smoke;

  // ---------- waving flag (live) ----------
  function drawFlag(x, y0, pole, col, time, phase, kind, big) {
    var topY = y0 - pole, i, f, L, H, wave;
    ctx.strokeStyle = '#3a2514'; ctx.lineWidth = 1.8; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, topY); ctx.stroke();
    ctx.lineCap = 'butt';
    ctx.fillStyle = col.trim; ctx.beginPath(); ctx.arc(x, topY - 1.6, 2.2, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(30,18,8,.7)'; ctx.lineWidth = 0.7; ctx.stroke();
    if (kind === 'pennant') {
      L = pole * 0.85; H = pole * 0.36;
      ctx.beginPath();
      for (i = 0; i <= 4; i++) { f = i / 4; var wx = x + f * L, wy = topY + 2 + Math.sin(time * 3.4 + phase + f * 3.6) * 2 * f - f * 1.5; if (i === 0) ctx.moveTo(wx, wy); else ctx.lineTo(wx, wy); }
      for (i = 4; i >= 0; i--) { f = i / 4; ctx.lineTo(x + f * L, topY + 2 + H * (1 - f * 0.85) + Math.sin(time * 3.4 + phase + f * 3.6) * 2 * f - f * 1.5); }
      ctx.closePath(); ctx.fillStyle = col.main; ctx.fill();
      ctx.strokeStyle = 'rgba(30,18,8,.6)'; ctx.lineWidth = 0.8; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x, topY + 3); ctx.lineTo(x + L * 0.8, topY + 3.4 - L * 0.04); ctx.lineTo(x + L * 0.62, topY + 2 + H * 0.3); ctx.closePath(); ctx.fillStyle = col.trim; ctx.fill();
      return;
    }
    // rectangular banner with a swallowtail
    L = pole * (big ? 1.0 : 0.95); H = pole * (big ? 0.56 : 0.52); wave = 2.4;
    function edge(dy) {
      for (var q = 0; q <= 4; q++) { var g = q / 4; var px = x + g * L, py = topY + 2 + dy + Math.sin(time * 3 + phase + g * 4) * wave * g; if (dy === 0 && q === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py); }
    }
    ctx.beginPath(); edge(0);
    ctx.lineTo(x + L * 0.72, topY + 2 + H * 0.5 + Math.sin(time * 3 + phase + 3) * wave);
    for (i = 4; i >= 0; i--) { f = i / 4; ctx.lineTo(x + f * L, topY + 2 + H + Math.sin(time * 3 + phase + f * 4 + 0.7) * wave * f); }
    ctx.closePath(); ctx.fillStyle = col.main; ctx.fill();
    ctx.strokeStyle = 'rgba(28,16,8,.7)'; ctx.lineWidth = 0.9; ctx.stroke();
    // trim band along the top and a gold emblem
    ctx.beginPath();
    for (i = 0; i <= 4; i++) { f = i / 4; var tx2 = x + f * L, ty2 = topY + 3 + Math.sin(time * 3 + phase + f * 4) * wave * f; if (i === 0) ctx.moveTo(tx2, ty2); else ctx.lineTo(tx2, ty2); }
    for (i = 4; i >= 0; i--) { f = i / 4; ctx.lineTo(x + f * L, topY + 2 + H * 0.15 + Math.sin(time * 3 + phase + f * 4) * wave * f); }
    ctx.closePath(); ctx.fillStyle = col.trim; ctx.fill();
    ctx.fillStyle = col.trim; ctx.beginPath(); ctx.arc(x + L * 0.42, topY + 2 + H * 0.48, Math.max(2, H * 0.12), 0, TAU); ctx.fill();
    ctx.fillStyle = col.dark; ctx.beginPath(); ctx.arc(x + L * 0.42, topY + 2 + H * 0.48, Math.max(1, H * 0.055), 0, TAU); ctx.fill();
  }

  // ---------- mill sails (live) ----------
  function drawSails(s, ang, col) {
    var p = CC.BA.T.P(s.x, s.y, s.z);
    ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(ang);
    for (var k = 0; k < 4; k++) {
      ctx.rotate(Math.PI / 2);
      ctx.strokeStyle = '#5b3c20'; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -s.r); ctx.stroke();
      var r0 = s.r * 0.3, r1 = s.r * 0.97, hw = s.r * 0.2;
      ctx.fillStyle = '#f6ead0'; ctx.fillRect(-hw + 1, -r1, hw * 2 - 2, r1 - r0);
      ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 1; ctx.strokeRect(-hw + 1, -r1, hw * 2 - 2, r1 - r0);
      ctx.beginPath();
      for (var q = 1; q <= 3; q++) { var yy = -r0 - (r1 - r0) * q / 4; ctx.moveTo(-hw + 1, yy); ctx.lineTo(hw - 1, yy); }
      ctx.stroke();
      ctx.fillStyle = col.main; ctx.fillRect(-hw + 1, -r1, hw * 2 - 2, 3);
    }
    ctx.restore();
    ctx.fillStyle = col.trim; ctx.beginPath(); ctx.arc(p[0], p[1], 3.8, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#3a2514'; ctx.lineWidth = 1; ctx.stroke();
  }

  // ---------- saw disc (live) ----------
  function drawSaw(s, ang, col) {
    var p = CC.BA.T.P(s.x, s.y, s.z);
    ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(ang);
    ctx.fillStyle = '#aab2b7';
    ctx.beginPath();
    for (var i = 0; i < 16; i++) {
      var a = i / 16 * TAU, r = i % 2 ? 8.6 : 6.6;
      if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r); else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#4e585d'; ctx.lineWidth = 1; ctx.stroke();
    ctx.strokeStyle = 'rgba(70,82,88,.8)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(-6, 0); ctx.lineTo(6, 0); ctx.moveTo(0, -6); ctx.lineTo(0, 6); ctx.stroke();
    ctx.restore();
    ctx.fillStyle = '#c9a35a'; ctx.beginPath(); ctx.arc(p[0], p[1], 2, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#3a2514'; ctx.lineWidth = 0.9; ctx.stroke();
  }

  // ---------- crane rope and hanging block (live) ----------
  function drawCrane(c, time, b, col) {
    var T = CC.BA.T, p = T.P(c.x, c.y, c.z);
    var sway = Math.sin(time * 1.5 + b.id) * 2.2, len = 15 + Math.sin(time * 0.9 + b.id) * 2;
    ctx.strokeStyle = '#3a2a1a'; ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(p[0] + sway, p[1] + len); ctx.stroke();
    T.box(c.x - 0.09, c.y - 0.08, 0.18, 0.16, c.z - len - 7, c.z - len, '#cfd5d7', '#7d8386', '#a6acae', 'rgba(50,54,56,.6)');
    var tp = T.P(c.x, c.y, c.z - len);
    ctx.fillStyle = col.trim; ctx.beginPath(); ctx.arc(tp[0] + sway * 0.5, tp[1] + 2, 1.8, 0, TAU); ctx.fill();
  }

  // ---------- fire on badly hurt buildings (live) ----------
  function drawFire(b, time, type, w, h) {
    var d = CC.BA.DMG[type], r = d ? d.roof : [w / 2, h / 2, 30], ph = b.id * 1.3, i;
    var spots = [[r[0] - 0.16, r[1] - 0.1, r[2] + 5], [r[0] + 0.15, r[1] + 0.06, r[2] + 2]];
    for (i = 0; i < spots.length; i++) {
      var p = CC.BA.T.P(spots[i][0], spots[i][1], spots[i][2]);
      var fl = 0.82 + 0.18 * Math.sin(time * 11 + ph + i * 2.1);
      var hgt = (10 + 5 * Math.sin(time * 8.3 + ph + i)) * fl, wd = 5.2 * fl, sw = Math.sin(time * 9 + i + ph) * 1.6;
      ctx.fillStyle = 'rgba(226,92,28,.9)';
      ctx.beginPath(); ctx.moveTo(p[0] - wd, p[1]); ctx.quadraticCurveTo(p[0] - wd * 0.9, p[1] - hgt * 0.6, p[0] + sw, p[1] - hgt); ctx.quadraticCurveTo(p[0] + wd * 0.9, p[1] - hgt * 0.55, p[0] + wd, p[1]); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,214,96,.95)';
      ctx.beginPath(); ctx.moveTo(p[0] - wd * 0.5, p[1]); ctx.quadraticCurveTo(p[0] - wd * 0.45, p[1] - hgt * 0.5, p[0] + sw * 0.7, p[1] - hgt * 0.68); ctx.quadraticCurveTo(p[0] + wd * 0.45, p[1] - hgt * 0.45, p[0] + wd * 0.5, p[1]); ctx.closePath(); ctx.fill();
    }
    var ep = CC.BA.T.P(r[0], r[1], r[2] + 6);
    for (i = 0; i < 3; i++) {
      var f = (time * 0.9 + i / 3 + b.id * 0.31) % 1;
      ctx.fillStyle = 'rgba(255,190,80,' + (0.9 * (1 - f)).toFixed(2) + ')';
      ctx.beginPath(); ctx.arc(ep[0] + Math.sin((time + i) * 2.2 + b.id) * 9 * f, ep[1] - f * 26, 1.4, 0, TAU); ctx.fill();
    }
  }

  // ---------- construction frame (live): timber poles, rails and braces ----------
  function drawScaffold(b, type, w, h, z, frac) {
    var T = CC.BA.T; T.set(b.x, b.y, z, null);
    var H = (TOP[type] || 48) * 0.9 + 4;
    var cor = [[0.1, 0.1], [w - 0.1, 0.1], [w - 0.1, h - 0.1], [0.1, h - 0.1]];
    var i, k;
    var bot = [], top = [];
    for (i = 0; i < 4; i++) { bot.push(T.P(cor[i][0], cor[i][1], -2)); top.push(T.P(cor[i][0], cor[i][1], H)); }
    // poles
    ctx.strokeStyle = '#7a5530'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
    ctx.beginPath();
    for (i = 0; i < 4; i++) { ctx.moveTo(bot[i][0], bot[i][1]); ctx.lineTo(top[i][0], top[i][1]); }
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,225,170,.4)'; ctx.lineWidth = 0.9;
    ctx.beginPath();
    for (i = 0; i < 4; i++) { ctx.moveTo(bot[i][0] - 0.7, bot[i][1]); ctx.lineTo(top[i][0] - 0.7, top[i][1]); }
    ctx.stroke();
    // rails + braces on the two visible faces (right 1-2 and left 2-3)
    var lv = [0.36, 0.72];
    for (k = 0; k < lv.length; k++) {
      var f = lv[k], col = k % 2 ? '#c79a5c' : '#a3763f';
      ctx.strokeStyle = col; ctx.lineWidth = 1.8;
      ctx.beginPath();
      for (i = 1; i <= 3; i++) {
        var a = [(bot[i][0] + (top[i][0] - bot[i][0]) * f), (bot[i][1] + (top[i][1] - bot[i][1]) * f)];
        var jj = i === 3 ? 1 : i + 1;
        var c = [(bot[jj][0] + (top[jj][0] - bot[jj][0]) * f), (bot[jj][1] + (top[jj][1] - bot[jj][1]) * f)];
        ctx.moveTo(a[0], a[1]); ctx.lineTo(c[0], c[1]);
      }
      ctx.stroke();
    }
    ctx.strokeStyle = '#a3763f'; ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (i = 1; i <= 3; i++) {
      var j = i === 3 ? 1 : i + 1;
      var p1 = [bot[i][0] * 0.92 + top[i][0] * 0.08, bot[i][1] * 0.92 + top[i][1] * 0.08];
      var p2 = [bot[j][0] * 0.42 + top[j][0] * 0.58, bot[j][1] * 0.42 + top[j][1] * 0.58];
      ctx.moveTo(p1[0], p1[1]); ctx.lineTo(p2[0], p2[1]);
    }
    ctx.stroke();
    ctx.lineCap = 'butt';
    // rising dust / sawn timber glow at the working level
    var ep = T.P(cor[2][0], cor[2][1], -2 + H * frac);
    ctx.fillStyle = 'rgba(255,236,180,' + (0.28 * (1 - frac)).toFixed(2) + ')';
    ctx.beginPath(); ctx.ellipse(ep[0], ep[1], 22, 8, 0, 0, TAU); ctx.fill();
  }

  // framed outline for the build ghost
  function drawOutline(b, w, h, z) {
    var T = CC.BA.T, g = A.game && A.game.ghost, ok = !g || g.ok !== false;
    T.set(b.x, b.y, z, null);
    var c1 = ok ? 'rgba(120,225,100,.95)' : 'rgba(250,110,90,.95)', c2 = ok ? 'rgba(40,120,40,.9)' : 'rgba(170,40,30,.9)';
    var H = (TOP[b.type] || 48) * 0.62;
    var cor = [[0.06, 0.06], [w - 0.06, 0.06], [w - 0.06, h - 0.06], [0.06, h - 0.06]], i;
    ctx.strokeStyle = c1; ctx.lineWidth = 2; ctx.lineJoin = 'round';
    for (var lvl = 0; lvl < 2; lvl++) {
      var zz = lvl ? H : 0;
      ctx.beginPath();
      for (i = 0; i <= 4; i++) { var p = T.P(cor[i % 4][0], cor[i % 4][1], zz); if (i === 0) ctx.moveTo(p[0], p[1]); else ctx.lineTo(p[0], p[1]); }
      ctx.stroke();
    }
    ctx.strokeStyle = c2; ctx.lineWidth = 1.8;
    ctx.beginPath();
    for (i = 0; i < 4; i++) { var a = T.P(cor[i][0], cor[i][1], 0), c = T.P(cor[i][0], cor[i][1], H); ctx.moveTo(a[0], a[1]); ctx.lineTo(c[0], c[1]); }
    ctx.stroke();
    // ridge marker
    var r1 = T.P(0.2, h / 2, H + 8), r2 = T.P(w - 0.2, h / 2, H + 8);
    ctx.setLineDash([5, 4]); ctx.strokeStyle = c1; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(r1[0], r1[1]); ctx.lineTo(r2[0], r2[1]); ctx.stroke(); ctx.setLineDash([]);
  }

  // ---------- per-frame under-attack scan (read only) ----------
  function attackedSet(state) {
    var t = state.time, key = (state.units || []).length;
    if (mem.scanAt === t && mem.scanKey === key) return mem.targets;
    mem.scanAt = t; mem.scanKey = key;
    var set = {}, us = state.units || [];
    for (var i = 0; i < us.length; i++) {
      var u = us[i];
      if (!u.dead && u.targetKind === 'building' && u.targetId != null) set[u.targetId] = 1;
    }
    mem.targets = set;
    return set;
  }

  // ---------- main draw ----------
  function drawBuilding(b, state, opts) {
    if (!ctx || !CC.BA) return;
    opts = opts || {};
    var ghost = !!opts.ghost;
    resetMem(state);
    var civ;
    if (b.side === 'player') civ = CC.getCiv(state.civId);
    else if (b.side === 'rival') civ = CC.getCiv(state.rivalCivId);
    else civ = CC.CIVS[0];
    var col = civ.colors, type = b.type, level = b.level || 1;
    if (!CC.BA.PAINT[type]) type = 'house';
    var tx = b.x, ty = b.y, w = b.w, h = b.h, time = state.time || 0;
    var z = CC.world.elevAt(state.world, tx + w / 2, ty + h / 2);
    var ax = iso.bx(tx, ty), ay = iso.by(tx, ty, z);
    var hpFrac = b.maxHp ? Math.max(0, Math.min(1, b.hp / b.maxHp)) : 1;
    var tier = ghost ? 0 : (hpFrac < 0.34 ? 2 : hpFrac < 0.68 ? 1 : 0);

    // construction progress: a fresh building raises its frame over 2.4 s (or follows b.buildT if the game sets it)
    var frac = 1, building = false;
    if (!ghost) {
      if (mem.seen[b.id] === undefined) mem.seen[b.id] = time;
      if (b.constructing) frac = typeof b.buildT === 'number' ? Math.max(0, Math.min(1, b.buildT)) : 0.45;
      else if (typeof b.buildT === 'number' && b.buildT < 1) frac = Math.max(0, b.buildT);
      else if (time - mem.seen[b.id] < 2.4) frac = Math.max(0, (time - mem.seen[b.id]) / 2.4);
      building = frac < 1;
    }

    // soft ground shadow
    if (!ghost) iso.poly(iso.q4([[tx + 0.12, ty + 0.16], [tx + w + 0.1, ty + 0.16], [tx + w + 0.1, ty + h + 0.12], [tx + 0.12, ty + h + 0.12]], z - 1), 'rgba(20,16,8,.25)');

    var sp = getSprite(type, level, w, h, civ, tier);
    var dx = ax + sp.rx, dy = ay + sp.ry;

    if (building) {
      var ey = ay + (w + h) * 16 + 22, topY = ay - (TOP[type] || 48) - 12;
      var cut = ey - (ey - topY) * frac;
      ctx.save();
      ctx.beginPath(); ctx.rect(dx, cut, sp.w, ey - cut + 6); ctx.clip();
      ctx.drawImage(sp.cv, dx, dy, sp.w, sp.h);
      ctx.restore();
      drawScaffold(b, type, w, h, z, frac);
      return;
    }

    ctx.drawImage(sp.cv, dx, dy, sp.w, sp.h);
    if (ghost) { drawOutline(b, w, h, z); return; }

    var T = CC.BA.T; T.set(tx, ty, z, col);
    var fxc = CC.BA.FX[type] ? CC.BA.FX[type](level) : null, i;
    if (fxc) {
      if (fxc.smoke) for (i = 0; i < fxc.smoke.length; i++) {
        var s = fxc.smoke[i], p = T.P(s.x, s.y, s.z);
        smokeRGB(p[0], p[1], time * (s.slow || 1), b.id * 1.7 + i * 3.1, s.rgb, s.s, s.rgb ? 0.42 : 0.52);
      }
      if (fxc.flags) for (i = 0; i < fxc.flags.length; i++) {
        var f = fxc.flags[i], fp = T.P(f.x, f.y, f.z);
        drawFlag(fp[0], fp[1], f.pole, col, state.paused ? 0 : time, b.id * 0.9 + i * 1.7, f.kind, f.big);
      }
      if (fxc.sail) drawSails(fxc.sail, state.paused ? b.id * 0.7 : time * 0.85 + b.id * 0.7, col);
      if (fxc.saw) drawSaw(fxc.saw, state.paused ? 0.4 : time * 5 + b.id, col);
      if (fxc.crane) drawCrane(fxc.crane, state.paused ? 0 : time, b, col);
    }
    if (tier >= 2) {
      var dp = T.P((CC.BA.DMG[type] ? CC.BA.DMG[type].roof[0] : w * 0.6), (CC.BA.DMG[type] ? CC.BA.DMG[type].roof[1] : h * 0.6), (CC.BA.DMG[type] ? CC.BA.DMG[type].roof[2] : 30));
      smokeRGB(dp[0], dp[1] + 4, time * 1.5 + 2, b.id * 2.3, '62,54,48', 1.3, 0.55);
      drawFire(b, state.paused ? 0 : time, type, w, h);
    }
    if (b.flash > 0) {
      var flp = T.P(w * 0.5, h * 0.5, (TOP[type] || 48) * 0.9);
      ctx.fillStyle = 'rgba(255,240,170,' + Math.min(0.75, b.flash * 4).toFixed(2) + ')';
      ctx.beginPath(); ctx.arc(flp[0], flp[1], 10, 0, TAU); ctx.fill();
    }

    // ---------- warnings, attack marker, health bar ----------
    if (b.hitT > 0) mem.hitAt[b.id] = time;
    var hitAt = mem.hitAt[b.id];
    var under = (hitAt !== undefined && time - hitAt < 3) || !!attackedSet(state)[b.id];
    if (b.hitT > 0) {
      iso.poly(iso.q4([[tx + 0.15, ty + 0.15], [tx + w - 0.15, ty + 0.15], [tx + w - 0.15, ty + h - 0.15], [tx + 0.15, ty + h - 0.15]], z + 1), 'rgba(255,240,200,' + Math.min(0.45, b.hitT * 1.6).toFixed(2) + ')');
    }
    var top = T.P(w / 2, h / 2, (TOP[type] || 48) + 8);
    if (under) {
      var pulse = 0.5 + 0.5 * Math.sin(time * 7 + b.id);
      iso.groundEllipse(ax, ay + (w + h) * 8, 0.92 + pulse * 0.14, 'rgba(236,72,48,' + (0.55 + pulse * 0.4).toFixed(2) + ')', 2.2, 'rgba(236,72,48,' + (0.08 + pulse * 0.1).toFixed(2) + ')');
      var by = top[1] + Math.sin(time * 6.5 + b.id) * 1.8;
      ctx.fillStyle = 'rgba(190,40,26,' + (0.25 + pulse * 0.3).toFixed(2) + ')';
      ctx.beginPath(); ctx.arc(top[0], by, 13 + pulse * 3, 0, TAU); ctx.fill();
      A.bubbleAt(top[0], by, '!', '#a3301f');
      hpBar(top[0], by + 21, 46, hpFrac, 5.5);
      return;
    }
    if (hpFrac < 1) hpBar(top[0], top[1] + 4, 42, hpFrac);
    if ((type === 'house' && b.served === false) || b.status === 'nosrc' || b.status === 'noinput' || b.status === 'depleted') {
      A.bubbleAt(top[0], top[1], '!', '#b8791f');
    }
  }

  // Upright health bar in base pixels.
  function hpBar(x, y, w, frac, hgt) {
    frac = Math.max(0, Math.min(1, frac));
    var h = hgt || 4.5;
    ctx.fillStyle = 'rgba(20,12,6,.75)';
    ctx.fillRect(x - w / 2, y - h / 2, w, h);
    ctx.fillStyle = frac > 0.55 ? '#7fc25a' : frac > 0.28 ? '#e8c14a' : '#d9563f';
    if (frac > 0) ctx.fillRect(x - w / 2 + 1, y - h / 2 + 1, Math.max(1.5, (w - 2) * frac), h - 2);
  }
  A.hpBar = hpBar;

  // Warning bubble at a base-pixel point.
  function bubbleAt(x, y, txt, col) {
    ctx.fillStyle = '#fff4d6'; ctx.beginPath(); ctx.arc(x, y, 9, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(90,60,30,.85)'; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.fillStyle = col; ctx.font = 'bold 13px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(txt, x, y + 0.5);
  }
  A.bubbleAt = bubbleAt;

  A.setCtxB = setCtx;
  A.drawBuilding = drawBuilding;
})(window.CC = window.CC || {});
