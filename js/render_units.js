/* Crown & Coin - render_units.js
 * Owner: canvas drawing of units, projectiles, trade carts, selection rings,
 * order lines, move markers and the build ghost, plus drawScene which calls
 * the terrain (js/render.js) and buildings (js/render_buildings.js) in order.
 * Part of the map renderer: canvas and helpers come from CC.art.
 */
(function (CC) {
  'use strict';
  var A = CC.art, H = A.h, B = H.B, TAU = H.TAU;
  var circle = H.circle, ring = H.ring, rr = H.rr, fillRR = H.fillRR, hash = H.hash, sideCiv = H.sideCiv, sideColor = H.sideColor, sideDark = H.sideDark;
  var ctx = null;
  function setCtx(c) { ctx = c; }

  function drawUnit(u, state) {
    var def = CC.ROLES[u.role], civ = sideCiv(state, u.side), col = civ.colors, lk = civ.look || {};
    var x = u.x, y = u.y, r = def.radius;
    var team = sideColor(u.side), dark = sideDark(u.side);
    var time = state.time;
    var mounted = def.mounted, big = def.siege || def.role === 'ram' || def.role === 'trebuchet';
    var moving = u.state === 'move' || u.state === 'attackMove';
    var bob = moving ? Math.sin(time * 11 + u.id) * 0.035 : 0;

    // shadow
    ctx.fillStyle = 'rgba(20,14,6,.3)';
    ctx.beginPath(); ctx.ellipse(x + 0.05, y + r * 0.62, r * (mounted || big ? 1.25 : 0.95), r * 0.5, 0, 0, TAU); ctx.fill();

    // breaking / routing tint
    if (u.morale < 25) {
      ctx.fillStyle = 'rgba(255,120,80,.22)'; circle(x, y + bob, r * 1.25);
    }

    if (big) {
      // timber frame silhouette for siege weapons
      var isTre = def.role === 'trebuchet';
      fillRR(x - r * 1.1, y - r * 0.75 + bob, r * 2.2, r * 1.5, r * 0.35, isTre ? '#8a6a3f' : '#a9743f', '#4b2f1c', 0.07);
      ctx.strokeStyle = '#3a2413'; ctx.lineWidth = 0.07;
      if (isTre) {
        ctx.beginPath(); ctx.moveTo(x - r * 0.8, y + r * 0.7 + bob); ctx.lineTo(x, y - r * 0.1 + bob); ctx.lineTo(x + r * 0.8, y + r * 0.7 + bob); ctx.stroke();
        var arm = u.atkT > 0 ? 0.4 : -0.9;
        ctx.beginPath(); ctx.moveTo(x - r * 0.2, y - r * 0.5 + bob); ctx.lineTo(x + r * 0.9 * Math.cos(arm), y - r * 0.5 + bob + r * 0.9 * Math.sin(arm)); ctx.stroke();
        ctx.fillStyle = '#5c666b'; circle(x - r * 0.2, y - r * 0.5 + bob, r * 0.24);
      } else {
        // ram: log on wheels + roof
        fillRR(x - r * 1.0, y - r * 0.55 + bob, r * 2.0, r * 0.5, r * 0.16, lk.roof || '#6b4a2a', '#3a2413', 0.06);
        ctx.fillStyle = '#3a2413';
        circle(x - r * 0.65, y + r * 0.72 + bob, r * 0.26); circle(x + r * 0.65, y + r * 0.72 + bob, r * 0.26);
        ctx.fillStyle = '#c3c9cc'; circle(x - r * 1.12, y + r * 0.1 + bob, r * 0.2);
      }
      // crew head + pennant
      ctx.fillStyle = col.main; circle(x + r * 0.15, y - r * 0.95 + bob, r * 0.32);
      ctx.fillStyle = '#e8c9a0'; circle(x + r * 0.15, y - r * 1.02 + bob, r * 0.22);
      drawTeamBar(u, x, y, r);
      return;
    }

    if (mounted) {
      // horse body
      fillRR(x - r * 1.15, y - r * 0.3 + bob, r * 2.1, r * 0.95, r * 0.45, lk.mount || '#7a5a3a', '#3a2413', 0.06);
      // neck + head
      ctx.fillStyle = lk.mount || '#7a5a3a'; ctx.beginPath(); ctx.moveTo(x + r * 0.7, y - r * 0.15 + bob); ctx.lineTo(x + r * 1.25, y - r * 0.95 + bob); ctx.lineTo(x + r * 1.6, y - r * 0.85 + bob); ctx.lineTo(x + r * 1.1, y - r * 0.1 + bob); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#4a3420'; circle(x + r * 1.4, y - r * 0.9 + bob, r * 0.13);
      // caparison in civ colours
      fillRR(x - r * 0.55, y - r * 0.42 + bob, r * 1.0, r * 0.95, r * 0.2, col.main, col.dark, 0.05);
      // legs
      ctx.strokeStyle = '#3a2413'; ctx.lineWidth = r * 0.14;
      var gallop = moving ? Math.sin(time * 16 + u.id) * r * 0.22 : 0;
      ctx.beginPath();
      ctx.moveTo(x - r * 0.8, y + r * 0.5 + bob); ctx.lineTo(x - r * 0.8 + gallop, y + r * 0.95 + bob);
      ctx.moveTo(x + r * 0.75, y + r * 0.5 + bob); ctx.lineTo(x + r * 0.75 - gallop, y + r * 0.95 + bob);
      ctx.stroke();
      // rider
      ctx.fillStyle = col.main; circle(x + r * 0.05, y - r * 0.55 + bob, r * 0.42);
      ctx.fillStyle = col.trim; rr(x + r * 0.05 - r * 0.32, y - r * 0.8 + bob, r * 0.64, r * 0.26, r * 0.1); ctx.fill();
      ctx.fillStyle = '#e8c9a0'; circle(x + r * 0.05, y - r * 0.62 + bob, r * 0.27);
      // lance
      ctx.strokeStyle = '#6b4a2a'; ctx.lineWidth = r * 0.11;
      ctx.beginPath(); ctx.moveTo(x - r * 0.5, y + r * 0.1 + bob); ctx.lineTo(x + r * 1.7, y - r * 1.05 + bob); ctx.stroke();
      ctx.fillStyle = col.trim; ctx.beginPath(); ctx.moveTo(x + r * 1.15, y - r * 0.72 + bob); ctx.lineTo(x + r * 1.5, y - r * 1.25 + bob); ctx.lineTo(x + r * 0.95, y - r * 0.92 + bob); ctx.closePath(); ctx.fill();
      drawTeamBar(u, x, y, r);
      return;
    }

    // ---------- foot units ----------
    // legs
    ctx.strokeStyle = '#3a2a1a'; ctx.lineWidth = r * 0.2;
    var stride = moving ? Math.sin(time * 13 + u.id) * r * 0.3 : 0;
    ctx.beginPath();
    ctx.moveTo(x - r * 0.28, y + r * 0.45 + bob); ctx.lineTo(x - r * 0.28 + stride, y + r * 0.95);
    ctx.moveTo(x + r * 0.28, y + r * 0.45 + bob); ctx.lineTo(x + r * 0.28 - stride, y + r * 0.95);
    ctx.stroke();
    // body / tunic
    fillRR(x - r * 0.52, y - r * 0.42 + bob, r * 1.04, r * 1.05, r * 0.34, col.main, col.dark, 0.065);
    // sash / trim
    ctx.fillStyle = col.trim; ctx.fillRect(x - r * 0.1, y - r * 0.36 + bob, r * 0.2, r * 0.9);
    if (lk.cape) { ctx.fillStyle = lk.cape; ctx.beginPath(); ctx.moveTo(x - r * 0.5, y - r * 0.36 + bob); ctx.lineTo(x - r * 0.92, y + r * 0.5 + bob); ctx.lineTo(x - r * 0.3, y + r * 0.45 + bob); ctx.closePath(); ctx.fill(); }
    // head
    ctx.fillStyle = '#e8c9a0'; circle(x, y - r * 0.72 + bob, r * 0.34);

    var role = def.role;
    if (role === 'peasant') {
      // straw hat
      ctx.fillStyle = '#d9b24c'; ctx.beginPath(); ctx.ellipse(x, y - r * 0.92 + bob, r * 0.62, r * 0.2, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#c39a38'; circle(x, y - r * 1.0 + bob, r * 0.28);
      // pitchfork / hoe
      ctx.strokeStyle = '#6b4a2a'; ctx.lineWidth = r * 0.11;
      ctx.beginPath(); ctx.moveTo(x + r * 0.6, y + r * 0.75 + bob); ctx.lineTo(x + r * 0.82, y - r * 0.95 + bob); ctx.stroke();
      ctx.strokeStyle = '#9aa3a6'; ctx.lineWidth = r * 0.09;
      ctx.beginPath(); ctx.moveTo(x + r * 0.62, y - r * 0.95 + bob); ctx.lineTo(x + r * 1.02, y - r * 0.88 + bob); ctx.moveTo(x + r * 0.66, y - r * 1.1 + bob); ctx.lineTo(x + r * 0.9, y - r * 1.06 + bob); ctx.stroke();
    } else if (role === 'spearman') {
      ctx.fillStyle = lk.helm || '#b8bcc0'; ctx.beginPath(); ctx.arc(x, y - r * 0.82 + bob, r * 0.38, Math.PI, 0); ctx.closePath(); ctx.fill();
      // shield
      ctx.fillStyle = col.trim; circle(x - r * 0.55, y, r * 0.36 + bob); ctx.strokeStyle = col.dark; ctx.lineWidth = 0.06; ring(x - r * 0.55, y, r * 0.36 + bob);
      ctx.fillStyle = col.main; circle(x - r * 0.55, y + bob, r * 0.14);
      // spear
      ctx.strokeStyle = '#6b4a2a'; ctx.lineWidth = r * 0.13;
      ctx.beginPath(); ctx.moveTo(x + r * 0.3, y + r * 0.9 + bob); ctx.lineTo(x + r * 1.15, y - r * 1.55 + bob); ctx.stroke();
      ctx.fillStyle = '#cfd6d9'; ctx.beginPath(); ctx.moveTo(x + r * 1.15, y - r * 1.95 + bob); ctx.lineTo(x + r * 1.32, y - r * 1.42 + bob); ctx.lineTo(x + r * 0.98, y - r * 1.5 + bob); ctx.closePath(); ctx.fill();
    } else if (role === 'archer' || role === 'crossbow') {
      ctx.fillStyle = lk.hat || '#5f7a3a'; ctx.beginPath(); ctx.moveTo(x - r * 0.42, y - r * 0.86 + bob); ctx.lineTo(x, y - r * 1.35 + bob); ctx.lineTo(x + r * 0.42, y - r * 0.86 + bob); ctx.closePath(); ctx.fill();
      ctx.fillStyle = lk.feather || '#e8dcc0'; ctx.beginPath(); ctx.moveTo(x - r * 0.1, y - r * 1.35 + bob); ctx.lineTo(x - r * 0.5, y - r * 1.55 + bob); ctx.lineTo(x - r * 0.12, y - r * 1.1 + bob); ctx.closePath(); ctx.fill();
      if (role === 'archer') {
        // longbow
        ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = r * 0.12;
        ctx.beginPath(); ctx.arc(x + r * 0.75, y + bob, r * 0.95, -1.25, 1.25); ctx.stroke();
        ctx.strokeStyle = '#e8e0c8'; ctx.lineWidth = 0.04;
        ctx.beginPath(); ctx.moveTo(x + r * 0.75 + r * 0.95 * Math.cos(-1.25), y + r * 0.95 * Math.sin(-1.25)); ctx.lineTo(x + r * 0.75 + r * 0.95 * Math.cos(1.25), y + r * 0.95 * Math.sin(1.25)); ctx.stroke();
      } else {
        // crossbow
        ctx.strokeStyle = '#6b4a2a'; ctx.lineWidth = r * 0.13;
        ctx.beginPath(); ctx.moveTo(x + r * 0.2, y + r * 0.35 + bob); ctx.lineTo(x + r * 1.35, y - r * 0.25 + bob); ctx.stroke();
        ctx.strokeStyle = '#9aa3a6'; ctx.lineWidth = r * 0.11;
        ctx.beginPath(); ctx.moveTo(x + r * 1.25, y - r * 0.72 + bob); ctx.quadraticCurveTo(x + r * 1.55, y - r * 0.22 + bob, x + r * 1.15, y + r * 0.25 + bob); ctx.stroke();
      }
    } else if (role === 'manatarms') {
      ctx.fillStyle = lk.helm || '#aeb4b8'; ctx.beginPath(); ctx.arc(x, y - r * 0.82 + bob, r * 0.4, Math.PI, 0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = lk.helm || '#aeb4b8'; ctx.fillRect(x - r * 0.1, y - r * 0.86 + bob, r * 0.2, r * 0.36);
      ctx.fillStyle = col.trim; circle(x - r * 0.6, y + r * 0.02 + bob, r * 0.4); ctx.strokeStyle = col.dark; ctx.lineWidth = 0.06; ring(x - r * 0.6, y + r * 0.02 + bob, r * 0.4);
      ctx.fillStyle = col.main; ctx.fillRect(x - r * 0.66, y - r * 0.06 + bob, r * 0.12, r * 0.16); ctx.fillRect(x - r * 0.54, y - r * 0.06 + bob, r * 0.12, r * 0.16);
      // sword
      ctx.strokeStyle = '#d7dde0'; ctx.lineWidth = r * 0.14;
      ctx.beginPath(); ctx.moveTo(x + r * 0.45, y + r * 0.1 + bob); ctx.lineTo(x + r * 1.25, y - r * 1.15 + bob); ctx.stroke();
      ctx.strokeStyle = col.trim; ctx.lineWidth = r * 0.12; ctx.beginPath(); ctx.moveTo(x + r * 0.28, y - r * 0.14 + bob); ctx.lineTo(x + r * 0.7, y + r * 0.16 + bob); ctx.stroke();
    } else if (role === 'knight') {
      // great helm + plume
      ctx.fillStyle = lk.helm || '#c4cad0'; ctx.beginPath(); ctx.arc(x, y - r * 0.8 + bob, r * 0.42, Math.PI, 0); ctx.closePath(); ctx.fill();
      ctx.fillRect(x - r * 0.42, y - r * 0.86 + bob, r * 0.84, r * 0.5);
      ctx.fillStyle = '#2a1f14'; ctx.fillRect(x - r * 0.28, y - r * 0.68 + bob, r * 0.56, r * 0.1);
      ctx.fillStyle = col.trim; ctx.beginPath(); ctx.moveTo(x, y - r * 1.2 + bob); ctx.quadraticCurveTo(x - r * 0.5, y - r * 1.75 + bob, x - r * 0.95, y - r * 1.35 + bob); ctx.quadraticCurveTo(x - r * 0.45, y - r * 1.32 + bob, x - r * 0.1, y - r * 1.1 + bob); ctx.closePath(); ctx.fill();
      // shield with charge
      ctx.fillStyle = col.trim; ctx.beginPath(); ctx.moveTo(x - r * 0.98, y - r * 0.36 + bob); ctx.lineTo(x - r * 0.3, y - r * 0.36 + bob); ctx.lineTo(x - r * 0.3, y + r * 0.34 + bob); ctx.lineTo(x - r * 0.64, y + r * 0.72 + bob); ctx.lineTo(x - r * 0.98, y + r * 0.34 + bob); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = col.dark; ctx.lineWidth = 0.06; ctx.stroke();
      ctx.fillStyle = col.main; ctx.beginPath(); ctx.moveTo(x - r * 0.82, y - r * 0.12 + bob); ctx.lineTo(x - r * 0.64, y - r * 0.28 + bob); ctx.lineTo(x - r * 0.46, y - r * 0.12 + bob); ctx.lineTo(x - r * 0.46, y + r * 0.16 + bob); ctx.lineTo(x - r * 0.64, y + r * 0.36 + bob); ctx.lineTo(x - r * 0.82, y + r * 0.16 + bob); ctx.closePath(); ctx.fill();
      // sword
      ctx.strokeStyle = '#e3e8ea'; ctx.lineWidth = r * 0.15;
      ctx.beginPath(); ctx.moveTo(x + r * 0.5, y + r * 0.2 + bob); ctx.lineTo(x + r * 1.3, y - r * 1.3 + bob); ctx.stroke();
    } else if (role === 'lightcav') {
      // (mounted handled above)
    } else if (role === 'herald') {
      // robed support with banner
      ctx.fillStyle = col.trim; ctx.beginPath(); ctx.moveTo(x, y - r * 1.9 + bob); ctx.lineTo(x + r * 0.8, y - r * 1.6 + bob); ctx.lineTo(x + r * 0.1, y - r * 1.25 + bob); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#3a2413'; ctx.lineWidth = r * 0.1; ctx.beginPath(); ctx.moveTo(x, y + r * 0.6 + bob); ctx.lineTo(x, y - r * 1.9 + bob); ctx.stroke();
      ctx.fillStyle = '#e8c9a0'; circle(x, y - r * 0.68 + bob, r * 0.3);
      ctx.fillStyle = lk.hat || '#efe6d0'; ctx.beginPath(); ctx.arc(x, y - r * 0.72 + bob, r * 0.36, Math.PI, 0); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#d9b24c'; ctx.lineWidth = 0.05; ctx.beginPath(); ctx.arc(x, y - r * 0.72 + bob, r * 0.36, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
      // horn
      ctx.fillStyle = '#d9b24c'; ctx.beginPath(); ctx.moveTo(x + r * 0.3, y - r * 0.5 + bob); ctx.lineTo(x + r * 0.95, y - r * 0.72 + bob); ctx.lineTo(x + r * 0.95, y - r * 0.62 + bob); ctx.lineTo(x + r * 0.34, y - r * 0.36 + bob); ctx.closePath(); ctx.fill();
    }
    drawTeamBar(u, x, y, r);
  }

  function drawTeamBar(u, x, y, r) {
    // thin health bar + morale pip under every unit
    var w = Math.max(0.5, r * 1.5), h = 0.12, bx = x - w / 2, by = y + r * 1.12;
    var hp = Math.max(0, Math.min(1, u.hp / u.maxHp));
    if (hp < 0.999) {
      ctx.fillStyle = 'rgba(20,12,6,.65)'; ctx.fillRect(bx, by, w, h);
      ctx.fillStyle = hp > 0.55 ? '#7fc25a' : hp > 0.28 ? '#e8c14a' : '#d9563f'; ctx.fillRect(bx + 0.02, by + 0.02, Math.max(0.02, (w - 0.04) * hp), h - 0.04);
    }
    if (u.morale < 45) {
      ctx.fillStyle = 'rgba(20,12,6,.65)'; ctx.fillRect(bx, by + (hp < 0.999 ? 0.15 : 0), w, h * 0.7);
      ctx.fillStyle = '#e8c14a'; ctx.fillRect(bx + 0.02, by + (hp < 0.999 ? 0.15 : 0) + 0.02, Math.max(0.02, (w - 0.04) * u.morale / 100), h * 0.7 - 0.04);
    }
  }

  function targetPos(u, state) {
    if (!u.order) return null;
    if (u.order.kind === 'unit') {
      var t = CC.battle.unitById(state, u.order.id);
      if (!t) return null;
      return { x: t.x, y: t.y };
    }
    if (u.order.kind === 'building') {
      var b = CC.battle.buildingById(state, u.order.id);
      if (!b) return null;
      return { x: b.x + b.w / 2, y: b.y + b.h / 2 };
    }
    if (u.order.x !== undefined) return { x: u.order.x, y: u.order.y };
    if (u.order.kind === 'occupy') { var r = CC.battle.rallyPoint(state, u.side); return r; }
    return null;
  }

  function drawProjectiles(state) {
    var i, p;
    for (i = 0; i < state.projectiles.length; i++) {
      p = state.projectiles[i];
      var f = 1 - p.t / p.dur;
      var x = p.x0 + (p.x1 - p.x0) * f, y = p.y0 + (p.y1 - p.y0) * f;
      if (p.arc) {
        var hgt = Math.sin(Math.max(0, Math.min(1, f)) * Math.PI) * p.arc;
        // shadow on the ground
        ctx.fillStyle = 'rgba(20,14,6,.25)'; ctx.beginPath(); ctx.ellipse(x, y, 0.12, 0.07, 0, 0, TAU); ctx.fill();
        y -= hgt;
        if (p.kind === 'boulder') {
          ctx.fillStyle = '#8b8a80'; circle(x, y, 0.2); ctx.fillStyle = '#b8bcbd'; circle(x - 0.05, y - 0.05, 0.11);
        } else {
          ctx.strokeStyle = '#4b3a28'; ctx.lineWidth = 0.07; ctx.beginPath(); ctx.moveTo(x - 0.2, y + 0.06); ctx.lineTo(x + 0.2, y - 0.02); ctx.stroke();
          ctx.fillStyle = '#c3c9cc'; ctx.beginPath(); ctx.moveTo(x + 0.22, y - 0.04); ctx.lineTo(x + 0.08, y - 0.12); ctx.lineTo(x + 0.1, y + 0.06); ctx.closePath(); ctx.fill();
        }
      } else if (p.kind === 'bolt') {
        var dx = p.x1 - p.x0, dy = p.y1 - p.y0, dl = Math.hypot(dx, dy) || 1;
        ctx.strokeStyle = '#3a2a1a'; ctx.lineWidth = 0.07; ctx.beginPath(); ctx.moveTo(x - dx / dl * 0.2, y - dy / dl * 0.2); ctx.lineTo(x + dx / dl * 0.14, y + dy / dl * 0.14); ctx.stroke();
        ctx.fillStyle = '#e8e0c8'; ctx.fillRect(x - dx / dl * 0.24 - 0.04, y - dy / dl * 0.24, 0.08, 0.08);
      } else {
        // arrow
        var dx2 = p.x1 - p.x0, dy2 = p.y1 - p.y0, dl2 = Math.hypot(dx2, dy2) || 1;
        ctx.strokeStyle = '#3a2a1a'; ctx.lineWidth = 0.055; ctx.beginPath(); ctx.moveTo(x - dx2 / dl2 * 0.3, y - dy2 / dl2 * 0.3); ctx.lineTo(x + dx2 / dl2 * 0.16, y + dy2 / dl2 * 0.16); ctx.stroke();
        ctx.fillStyle = '#f1ead6'; ctx.beginPath(); ctx.moveTo(x - dx2 / dl2 * 0.3, y - dy2 / dl2 * 0.3); ctx.lineTo(x - dx2 / dl2 * 0.36 - dy2 / dl2 * 0.08, y - dy2 / dl2 * 0.36 + dx2 / dl2 * 0.08); ctx.lineTo(x - dx2 / dl2 * 0.26 - dy2 / dl2 * 0.08, y - dy2 / dl2 * 0.26 + dx2 / dl2 * 0.08); ctx.closePath(); ctx.fill();
      }
    }
  }

  function drawMarkers(state) {
    var i, m, mk = A.markers;
    for (i = mk.length - 1; i >= 0; i--) {
      m = mk[i];
      var age = state.time - m.t;
      if (age > 0.7) { mk.splice(i, 1); continue; }
      var f = age / 0.7;
      ctx.strokeStyle = 'rgba(255,232,150,' + (1 - f) + ')'; ctx.lineWidth = 0.09;
      ring(m.x, m.y, 0.15 + f * 0.55);
      if (m.kind === 'attack') { ctx.strokeStyle = 'rgba(255,120,90,' + (1 - f) + ')'; ring(m.x, m.y, 0.1 + f * 0.6); }
    }
  }

  // ---------- build ghost ----------
  function drawGhost(state) {
    var b = CC.game.build;
    if (!b || !b.validX && b.validX !== 0 || b.x === undefined) return;
    var def = B[b.type];
    var gx = b.x, gy = b.y;
    // footprint
    var ok = b.ok;
    ctx.fillStyle = ok ? 'rgba(120,220,120,.22)' : 'rgba(230,80,60,.26)';
    rr(gx, gy, def.w, def.h, 0.2); ctx.fill();
    ctx.strokeStyle = ok ? 'rgba(150,255,150,.95)' : 'rgba(255,110,90,.95)'; ctx.lineWidth = 0.09; ring(gx + def.w / 2, gy + def.h / 2, 0.01); rr(gx, gy, def.w, def.h, 0.2); ctx.stroke();
    ctx.save(); ctx.globalAlpha = 0.6;
    A.drawBuilding({ id: 0, type: b.type, side: 'player', x: gx, y: gy, w: def.w, h: def.h, hp: 1, maxHp: 1, level: 1, hitT: 0, served: true, status: '', flip: 0 }, state, { ghost: true });
    ctx.restore();
    // road reach hint: tint tiles within reach
    var reach = CC.CITY.reachTiles(state, gx + def.w / 2, gy + def.h / 2, state.civId);
    ctx.fillStyle = 'rgba(255,226,140,.10)';
    for (var i = 0; i < reach.length; i++) { ctx.fillRect(reach[i][0], reach[i][1], 1, 1); }
  }

  function drawInspectRing(state) {
    var ins = state.inspect;
    if (!ins) return;
    var t = state.time;
    ctx.strokeStyle = 'rgba(255,232,150,' + (0.65 + 0.3 * Math.sin(t * 5)) + ')'; ctx.lineWidth = 0.1; ctx.setLineDash([0.35, 0.22]);
    if (ins.kind === 'building') {
      var b = CC.battle.buildingById(state, ins.id);
      if (b) { rr(b.x - 0.12, b.y - 0.12, b.w + 0.24, b.h + 0.24, 0.3); ctx.stroke(); }
    } else if (ins.kind === 'unit') {
      var u = CC.battle.unitById(state, ins.id);
      if (u) { ring(u.x, u.y, 0.7); }
    }
    ctx.setLineDash([]);
  }

  function drawOrderLines(state, sel) {
    if (!sel.length) return;
    ctx.save(); ctx.setLineDash([0.22, 0.2]); ctx.lineWidth = 0.06;
    for (var i = 0; i < sel.length; i++) {
      var u = sel[i];
      if (u.order && (u.order.kind === 'unit' || u.order.kind === 'building' || u.order.x !== undefined)) {
        var tp = targetPos(u, state);
        if (!tp) continue;
        ctx.strokeStyle = 'rgba(255,238,170,.55)';
        ctx.beginPath(); ctx.moveTo(u.x, u.y); ctx.lineTo(tp.x, tp.y); ctx.stroke();
      }
    }
    ctx.restore();
  }

  // ============================================================ MAIN DRAW
  function draw(state) {
    H.drawTerrain(state);
    drawInspectRing(state);
    // rally flag for player units without orders (while army selected or always subtle)
    // sort buildings and units by y for a little depth
    var items = [], i;
    for (i = 0; i < state.buildings.length; i++) {
      var b = state.buildings[i];
      if (b.type === 'farm' || b.type === 'bridge') items.push({ y: b.y + b.h * 0.35, t: 'b', o: b });
      else items.push({ y: b.y + b.h - 0.15, t: 'b', o: b });
    }
    // town centers draw last of the buildings
    var units = state.units.slice().sort(function (a, c) { return a.y - c.y; });
    for (i = 0; i < units.length; i++) items.push({ y: units[i].y + 0.5, t: 'u', o: units[i] });
    items.sort(function (a, c) { return a.y - c.y; });
    var selSet = {};
    for (i = 0; i < state.selection.length; i++) selSet[state.selection[i]] = 1;
    for (i = 0; i < items.length; i++) {
      var it = items[i];
      if (it.t === 'b') {
        // small red zone under enemy buildings that can shoot
        A.drawBuilding(it.o, state, {});
        if (it.o.side === 'player' && it.o.hp < it.o.maxHp * 0.5) { /* fire hint handled in smoke */ }
      } else {
        drawUnit(it.o, state);
        if (selSet[it.o.id]) {
          ctx.strokeStyle = it.o.side === 'player' ? '#ffe98a' : '#ff6a5a'; ctx.lineWidth = 0.085;
          ctx.beginPath(); ctx.ellipse(it.o.x, it.o.y + 0.42, 0.62, 0.36, 0, 0, TAU); ctx.stroke();
        }
      }
    }
    drawProjectiles(state);
    drawOrderLines(state, state.selection.map(function (id) { return CC.battle.unitById(state, id); }).filter(Boolean));
    drawGhost(state);
    drawMarkers(state);

    // floating terrain labels (once, cheap)
    if (!draw._labels) draw._labels = 1;
    // trade carts are drawn in state.carts as simple sprites
    for (i = 0; i < state.carts.length; i++) drawCart(state.carts[i], state);
  }

  function drawCart(c, state) {
    var x = c.x, y = c.y;
    var time = state.time;
    ctx.fillStyle = 'rgba(20,14,6,.28)'; ctx.beginPath(); ctx.ellipse(x + 0.05, y + 0.26, 0.5, 0.26, 0, 0, TAU); ctx.fill();
    // horse
    fillRR(x + 0.22, y - 0.3, 0.55, 0.34, 0.15, '#7a5a3a', '#3a2413', 0.05);
    ctx.fillStyle = '#7a5a3a'; ctx.beginPath(); ctx.moveTo(x + 0.68, y - 0.2); ctx.lineTo(x + 0.86, y - 0.52); ctx.lineTo(x + 1.0, y - 0.48); ctx.lineTo(x + 0.82, y - 0.1); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#3a2413'; ctx.lineWidth = 0.06;
    var gallop = c.moving ? Math.sin(time * 14 + c.id) * 0.1 : 0;
    ctx.beginPath(); ctx.moveTo(x + 0.36, y + 0.02); ctx.lineTo(x + 0.36 + gallop, y + 0.22); ctx.moveTo(x + 0.66, y + 0.02); ctx.lineTo(x + 0.66 - gallop, y + 0.22); ctx.stroke();
    // cart body
    fillRR(x - 0.55, y - 0.34, 0.8, 0.5, 0.1, '#a9743f', '#4b2f1c', 0.06);
    ctx.fillStyle = c.load ? '#e8c14a' : '#d9b47a'; ctx.fillRect(x - 0.45, y - 0.46, 0.58, 0.2);
    ctx.fillStyle = '#3a2413'; circle(x - 0.36, y + 0.18, 0.15); circle(x + 0.12, y + 0.18, 0.15);
    ctx.fillStyle = '#6b4a2a'; circle(x - 0.36, y + 0.18, 0.06); circle(x + 0.12, y + 0.18, 0.06);
    // driver
    ctx.fillStyle = '#e8c9a0'; circle(x - 0.02, y - 0.52, 0.14);
    if (c.load) {
      ctx.fillStyle = 'rgba(255,232,150,.9)'; ctx.font = 'bold 0.34px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('$', x - 0.16, y - 0.92 + Math.sin(time * 3 + c.id) * 0.05);
    }
  }

  A.setCtxU = setCtx;
  A.drawScene = draw;
  A.drawUnit = drawUnit;
  A.targetPos = targetPos;
  A.drawProjectiles = drawProjectiles;
  A.drawMarkers = drawMarkers;
  A.drawGhost = drawGhost;
  A.drawInspectRing = drawInspectRing;
  A.drawOrderLines = drawOrderLines;
  A.drawCart = drawCart;
})(window.CC = window.CC || {});
