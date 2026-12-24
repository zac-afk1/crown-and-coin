/* Crown & Coin - render_units.js
 * Owner: canvas drawing of units, projectiles, trade cart, markers, order
 * lines and the build ghost, plus the scene draw order. The canvas and helpers
 * come from js/render.js through CC.art; buildings come from CC.art.drawBuilding.
 */
(function (CC) {
  'use strict';
  var A = CC.art, H = A.h, B = H.B, TAU = H.TAU;
  var circle = H.circle, ring = H.ring, rr = H.rr, fillRR = H.fillRR, hash = H.hash, sideColor = H.sideColor, sideCiv = H.sideCiv;
  var ctx = null;
  function setCtx(c) { ctx = c; }

  function drawUnit(u, state, selected) {
    var st = CC.unitStatsCached(u.civ, u.role), col = st.colors, time = state.time;
    var x = u.x, y = u.y, side = sideColor(u.side), a = u.facing || 0;
    var r = st.cavalry ? 0.56 : st.siege ? 0.62 : 0.36;

    // support aura
    if (st.support && !u.routing) {
      ctx.fillStyle = 'rgba(255,232,150,.07)'; circle(x, y, st.aura);
      ctx.strokeStyle = 'rgba(255,226,140,.32)'; ctx.lineWidth = 0.04; ctx.setLineDash([0.18, 0.16]); ring(x, y, st.aura); ctx.setLineDash([]);
    }
    // shadow + ring
    ctx.fillStyle = 'rgba(20,14,6,.3)'; ctx.beginPath(); ctx.ellipse(x + 0.05, y + 0.14, r, r * 0.6, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = side; ctx.lineWidth = 0.1; ring(x, y, r);
    if (selected) {
      ctx.strokeStyle = '#fff6da'; ctx.lineWidth = 0.075; ring(x, y, r + 0.14);
      ctx.strokeStyle = 'rgba(255,226,140,.65)'; ctx.lineWidth = 0.05; ring(x, y, r + 0.26);
    }
    if (u.routing) {
      ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 0.06; ctx.setLineDash([0.14, 0.12]); ring(x, y, r + 0.12); ctx.setLineDash([]);
    }

    ctx.save();
    ctx.translate(x, y);
    var body = col.main, dark = col.dark, trim = col.trim;

    if (u.role === 'knight' || u.role === 'horseman') {
      ctx.save(); ctx.rotate(a);
      // horse
      ctx.fillStyle = u.role === 'knight' ? '#6b4d33' : '#9a7448';
      ctx.beginPath(); ctx.ellipse(0, 0, 0.5, 0.27, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#4e3623'; ctx.beginPath(); ctx.ellipse(0.48, 0, 0.16, 0.15, 0, 0, TAU); ctx.fill();
      if (u.role === 'knight') {
        ctx.fillStyle = body; ctx.beginPath(); ctx.ellipse(-0.08, 0, 0.32, 0.3, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = trim; ctx.fillRect(0.16, -0.28, 0.1, 0.56);
      }
      // rider
      ctx.fillStyle = body; circle(-0.06, 0, 0.2);
      ctx.fillStyle = '#c9ccd1'; circle(-0.06, 0, 0.11);
      // lance
      ctx.strokeStyle = '#e9e2d2'; ctx.lineWidth = 0.06; ctx.beginPath(); ctx.moveTo(0.05, 0.22); ctx.lineTo(0.95, 0.22); ctx.stroke();
      ctx.fillStyle = trim; ctx.beginPath(); ctx.moveTo(0.5, 0.22); ctx.lineTo(0.62, 0.12); ctx.lineTo(0.62, 0.32); ctx.closePath(); ctx.fill();
      ctx.restore();
    } else if (st.siege === true && u.role === 'ram') {
      ctx.save(); ctx.rotate(a);
      ctx.fillStyle = '#4b2f1c'; ctx.beginPath(); ctx.ellipse(0.55, 0, 0.3, 0.13, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#8a5a2b'; fillRR(-0.45, -0.33, 0.9, 0.66, 0.1, '#8a5a2b', '#3f2712', 0.07);
      ctx.fillStyle = '#6b4423'; ctx.beginPath(); ctx.moveTo(-0.5, -0.3); ctx.lineTo(0, -0.48); ctx.lineTo(0.5, -0.3); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(60,38,18,.6)'; ctx.lineWidth = 0.045; ctx.beginPath(); ctx.moveTo(-0.3, -0.32); ctx.lineTo(-0.3, 0.32); ctx.moveTo(0.1, -0.32); ctx.lineTo(0.1, 0.32); ctx.stroke();
      ctx.fillStyle = '#33291f';
      [[-0.3, -0.36], [0.3, -0.36], [-0.3, 0.36], [0.3, 0.36]].forEach(function (p) { circle(p[0], p[1], 0.1); });
      ctx.restore();
    } else if (u.role === 'trebuchet') {
      ctx.save(); ctx.rotate(a);
      fillRR(-0.42, -0.34, 0.84, 0.68, 0.08, '#8a6a44', '#3f2712', 0.07);
      ctx.strokeStyle = '#5b3d22'; ctx.lineWidth = 0.08;
      ctx.beginPath(); ctx.moveTo(-0.25, 0.25); ctx.lineTo(0.0, -0.3); ctx.lineTo(0.25, 0.25); ctx.stroke();
      // arm
      var arm = u.reloadT > 0 ? 0.5 : -0.9 + Math.sin(time * 3 + u.id) * 0.05;
      ctx.save(); ctx.translate(0, -0.12); ctx.rotate(arm);
      ctx.strokeStyle = '#6b4423'; ctx.lineWidth = 0.09; ctx.beginPath(); ctx.moveTo(-0.25, 0); ctx.lineTo(0.75, 0); ctx.stroke();
      ctx.fillStyle = '#5c666b'; circle(0.75, 0, 0.12);
      ctx.fillStyle = '#7a7f82'; circle(-0.25, 0, 0.17);
      ctx.restore();
      ctx.restore();
    } else {
      // foot units and support
      ctx.save(); ctx.rotate(a);
      ctx.fillStyle = body; ctx.beginPath(); ctx.ellipse(0, 0, 0.25, 0.21, 0, 0, TAU); ctx.fill();
      ctx.strokeStyle = dark; ctx.lineWidth = 0.045; ctx.stroke();
      if (u.role === 'archer') {
        ctx.strokeStyle = '#6b4423'; ctx.lineWidth = 0.075; ctx.beginPath(); ctx.arc(0.24, 0, 0.3, -1.15, 1.15); ctx.stroke();
        ctx.strokeStyle = 'rgba(240,235,220,.8)'; ctx.lineWidth = 0.03; ctx.beginPath(); ctx.moveTo(0.36, -0.27); ctx.lineTo(0.36, 0.27); ctx.stroke();
      } else if (u.role === 'crossbow') {
        ctx.strokeStyle = '#5b3d22'; ctx.lineWidth = 0.07; ctx.beginPath(); ctx.moveTo(0.05, 0); ctx.lineTo(0.55, 0); ctx.stroke();
        ctx.strokeStyle = '#8a8f93'; ctx.lineWidth = 0.055; ctx.beginPath(); ctx.moveTo(0.42, -0.24); ctx.lineTo(0.42, 0.24); ctx.stroke();
      } else if (u.role === 'spearman') {
        ctx.strokeStyle = '#e9e2d2'; ctx.lineWidth = 0.055; ctx.beginPath(); ctx.moveTo(0.05, 0.14); ctx.lineTo(0.86, 0.14); ctx.stroke();
        ctx.fillStyle = '#c9ccd1'; ctx.beginPath(); ctx.moveTo(0.86, 0.08); ctx.lineTo(1.02, 0.14); ctx.lineTo(0.86, 0.2); ctx.closePath(); ctx.fill();
        ctx.fillStyle = trim; ctx.beginPath(); ctx.ellipse(-0.08, -0.22, 0.14, 0.19, 0, 0, TAU); ctx.fill();
        ctx.strokeStyle = dark; ctx.lineWidth = 0.04; ctx.stroke();
      } else if (u.role === 'manatarms') {
        ctx.strokeStyle = '#e9e2d2'; ctx.lineWidth = 0.065; ctx.beginPath(); ctx.moveTo(0.1, -0.16); ctx.lineTo(0.56, -0.16); ctx.stroke();
        ctx.fillStyle = trim; fillRR(-0.34, -0.18, 0.2, 0.36, 0.06, trim, dark, 0.045);
      } else if (u.role === 'peasant') {
        ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 0.06; ctx.beginPath(); ctx.moveTo(0.05, 0.1); ctx.lineTo(0.5, 0.1); ctx.stroke();
        ctx.fillStyle = '#c9a35a'; circle(-0.02, 0, 0.13);
      } else if (u.role === 'support') {
        if (st.supportKind === 'monk') {
          ctx.strokeStyle = '#d9c9a5'; ctx.lineWidth = 0.06; ctx.beginPath(); ctx.moveTo(0.1, 0.15); ctx.lineTo(0.1, -0.62); ctx.moveTo(-0.06, -0.48); ctx.lineTo(0.26, -0.48); ctx.stroke();
          ctx.fillStyle = col.dark; ctx.beginPath(); ctx.arc(-0.05, 0, 0.2, 0, TAU); ctx.fill();
        } else if (st.supportKind === 'herald') {
          ctx.strokeStyle = '#3a2413'; ctx.lineWidth = 0.055; ctx.beginPath(); ctx.moveTo(0.08, 0.1); ctx.lineTo(0.08, -0.7); ctx.stroke();
          ctx.fillStyle = col.main; ctx.beginPath(); ctx.moveTo(0.08, -0.7); ctx.lineTo(0.55, -0.56); ctx.lineTo(0.08, -0.4); ctx.closePath(); ctx.fill();
          ctx.fillStyle = trim; circle(0.24, -0.55, 0.07);
        } else {
          ctx.fillStyle = '#c9a24a'; circle(0.28, 0, 0.19);
          ctx.strokeStyle = '#6b4a18'; ctx.lineWidth = 0.045; ring(0.28, 0, 0.19);
          ctx.strokeStyle = '#e9e2d2'; ctx.lineWidth = 0.045; ctx.beginPath(); ctx.moveTo(0.2, -0.2); ctx.lineTo(0.34, 0); ctx.moveTo(0.36, -0.2); ctx.lineTo(0.22, 0); ctx.stroke();
        }
      }
      ctx.restore();
      // head / helmet (top-down)
      ctx.fillStyle = u.role === 'support' && st.supportKind === 'monk' ? col.light : (u.role === 'peasant' ? '#d9b47a' : '#c9ccd1');
      circle(0, 0, 0.125);
      ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 0.035; ring(0, 0, 0.125);
      if (u.role === 'knight' || u.role === 'manatarms') { ctx.fillStyle = trim; ctx.beginPath(); ctx.arc(0, 0, 0.13, -2.4, -0.7); ctx.lineTo(0, 0); ctx.fill(); }
    }
    ctx.restore();

    // flash on attack
    if (u.flash > 0) {
      ctx.fillStyle = 'rgba(255,240,170,' + Math.min(1, u.flash * 4) + ')';
      circle(x + Math.cos(a) * (st.ranged ? 0.5 : 0.7), y + Math.sin(a) * (st.ranged ? 0.5 : 0.7), 0.12);
    }

    // hp bar
    if (selected || u.hp < u.maxHp - 0.01) {
      var by = y - (st.cavalry || st.siege ? 0.82 : 0.62), bw = 0.78;
      ctx.fillStyle = 'rgba(20,12,6,.72)'; rr(x - bw / 2, by, bw, 0.14, 0.06); ctx.fill();
      var f = Math.max(0, u.hp / u.maxHp);
      ctx.fillStyle = f > 0.55 ? '#7fc25a' : f > 0.28 ? '#e8c14a' : '#d9563f';
      rr(x - bw / 2 + 0.02, by + 0.025, Math.max(0.04, (bw - 0.04) * f), 0.09, 0.04); ctx.fill();
    }
    // rout flag
    if (u.routing) {
      ctx.strokeStyle = '#3a2413'; ctx.lineWidth = 0.05; ctx.beginPath(); ctx.moveTo(x + 0.05, y - 0.5); ctx.lineTo(x + 0.05, y - 1.0); ctx.stroke();
      ctx.fillStyle = '#f6f2e6'; ctx.beginPath(); ctx.moveTo(x + 0.05, y - 1.0); ctx.lineTo(x + 0.42, y - 0.88); ctx.lineTo(x + 0.05, y - 0.74); ctx.closePath(); ctx.fill();
    }
  }

  function targetPos(state, kind, id) {
    if (kind === 'building') {
      var b = CC.battle.lookupBuilding(state, id);
      return b ? { x: b.x + b.w / 2, y: b.y + b.h / 2, ref: b } : null;
    }
    var u = CC.battle.lookupUnit(state, id);
    return u ? { x: u.x, y: u.y, ref: u } : null;
  }

  function drawProjectiles(state) {
    var ps = state.projectiles, i, p, f, tp, ex, ey, sx, sy, cx, cy;
    for (i = 0; i < ps.length; i++) {
      p = ps[i]; f = Math.min(1, p.t / p.dur);
      tp = targetPos(state, p.targetKind, p.targetId);
      ex = tp ? tp.x : p.tx; ey = tp ? tp.y : p.ty;
      sx = p.sx; sy = p.sy;
      cx = sx + (ex - sx) * f; cy = sy + (ey - sy) * f;
      if (p.kind === 'stone') {
        var arc = Math.sin(f * Math.PI) * 0.9;
        ctx.fillStyle = 'rgba(30,22,12,.25)'; ctx.beginPath(); ctx.ellipse(cx, cy, 0.14 * (1 - arc * 0.3), 0.08, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = '#85898c'; circle(cx, cy - arc, 0.17);
        ctx.fillStyle = 'rgba(255,255,255,.3)'; circle(cx - 0.05, cy - arc - 0.05, 0.06);
      } else {
        var ang = Math.atan2(ey - sy, ex - sx);
        var ln = p.kind === 'tower' ? 0.34 : 0.3;
        ctx.strokeStyle = p.kind === 'tower' ? '#fff0c0' : '#3a2a1a'; ctx.lineWidth = 0.055; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx - Math.cos(ang) * ln, cy - Math.sin(ang) * ln); ctx.stroke();
        if (p.kind === 'tower' && f > 0.9) { ctx.fillStyle = 'rgba(255,240,170,.7)'; circle(cx, cy, 0.1 + (f - 0.9) * 2); }
      }
    }
    ctx.lineCap = 'butt';
  }

  function drawMarkers(state) {
    var markers = A.markers;
    for (var i = markers.length - 1; i >= 0; i--) {
      var m = markers[i], age = state.time - m.t;
      if (age > 0.75 || age < 0) { if (age > 0.75) markers.splice(i, 1); continue; }
      var f = age / 0.75;
      ctx.strokeStyle = m.kind === 'attack' ? 'rgba(255,120,90,' + (1 - f) + ')' : 'rgba(150,230,120,' + (1 - f) + ')';
      ctx.lineWidth = 0.09; ring(m.x, m.y, 0.25 + f * 1.1);
      ctx.fillStyle = m.kind === 'attack' ? 'rgba(255,120,90,' + ((1 - f) * 0.3) + ')' : 'rgba(150,230,120,' + ((1 - f) * 0.3) + ')';
      circle(m.x, m.y, 0.2 + f * 0.5);
    }
  }

  function drawGhost(state) {
    var game = A.game;
    var g = game.ghost, bld = game.build;
    if (!bld) return;
    var def = B[bld.type];
    if (!g) return;
    // footprint
    for (var dy = 0; dy < def.h; dy++) for (var dx = 0; dx < def.w; dx++) {
      ctx.fillStyle = g.ok ? 'rgba(150,235,130,.38)' : 'rgba(250,100,80,.4)';
      ctx.fillRect(g.tx + dx + 0.04, g.ty + dy + 0.04, 0.92, 0.92);
      ctx.strokeStyle = g.ok ? 'rgba(60,130,50,.9)' : 'rgba(170,40,30,.9)'; ctx.lineWidth = 0.06;
      ctx.strokeRect(g.tx + dx + 0.04, g.ty + dy + 0.04, 0.92, 0.92);
    }
    // radius hints
    if (def.radius) {
      ctx.fillStyle = 'rgba(255,225,150,.1)'; ctx.strokeStyle = 'rgba(255,225,150,.6)'; ctx.lineWidth = 0.06; ctx.setLineDash([0.25, 0.2]);
      var gx = g.tx + def.w / 2, gy = g.ty + def.h / 2; circle(gx, gy, def.radius); ring(gx, gy, def.radius); ctx.setLineDash([]);
    }
    if (bld.type === 'woodcutter') {
      ctx.strokeStyle = 'rgba(150,235,130,.55)'; ctx.lineWidth = 0.06; ctx.setLineDash([0.2, 0.2]);
      var wx = g.tx + 1, wy = g.ty + 1; ring(wx, wy, 3.4); ctx.setLineDash([]);
    }
    ctx.globalAlpha = 0.72;
    A.drawBuilding({ id: 0, side: 'player', type: bld.type, x: g.tx, y: g.ty, w: def.w, h: def.h, level: 1, hp: 1, maxHp: 1, status: 'ok', served: true, hitT: 0, bnull: true }, state, { ghost: true });
    ctx.globalAlpha = 1;
  }

  function drawInspectRing(state) {
    var game = A.game;
    if (!game.inspect || game.inspect.kind !== 'building') return;
    var b = CC.battle.lookupBuilding(state, game.inspect.id);
    if (!b) return;
    var def = B[b.type];
    if (def.radius) {
      var cx = b.x + b.w / 2, cy = b.y + b.h / 2;
      ctx.fillStyle = 'rgba(255,225,150,.1)'; circle(cx, cy, def.radius);
      ctx.strokeStyle = 'rgba(255,225,150,.75)'; ctx.lineWidth = 0.07; ctx.setLineDash([0.25, 0.2]); ring(cx, cy, def.radius); ctx.setLineDash([]);
    }
    ctx.strokeStyle = 'rgba(255,236,170,.9)'; ctx.lineWidth = 0.07; ctx.setLineDash([0.2, 0.14]);
    rr(b.x + 0.02, b.y + 0.02, b.w - 0.04, b.h - 0.04, 0.2); ctx.stroke(); ctx.setLineDash([]);
  }

  function drawOrderLines(state) {
    var sel = state.selection || [];
    if (!sel.length) return;
    for (var i = 0; i < sel.length; i++) {
      var u = CC.battle.lookupUnit(state, sel[i]);
      if (!u) continue;
      var tx = null, ty = null;
      if (u.targetId != null) {
        var tp = targetPos(state, u.targetKind, u.targetId);
        if (tp) { tx = tp.x; ty = tp.y; }
      } else if (u.order && u.order.pts && u.order.i < u.order.pts.length) {
        tx = u.order.pts[u.order.pts.length - 1].x; ty = u.order.pts[u.order.pts.length - 1].y;
      }
      if (tx != null) {
        ctx.strokeStyle = u.targetId != null ? 'rgba(255,140,100,.45)' : 'rgba(180,240,150,.4)';
        ctx.lineWidth = 0.05; ctx.setLineDash([0.16, 0.16]);
        ctx.beginPath(); ctx.moveTo(u.x, u.y); ctx.lineTo(tx, ty); ctx.stroke(); ctx.setLineDash([]);
      }
    }
  }

  function draw(state) {
    var i, b, u, time = state.time;
    H.drawTerrain(state);
    drawInspectRing(state);
    // buildings sorted by y
    var bs = state.buildings.slice().sort(function (a, c) { return (a.y + a.h) - (c.y + c.h); });
    for (i = 0; i < bs.length; i++) A.drawBuilding(bs[i], state, {});
    drawMarkers(state);
    drawOrderLines(state);
    var selSet = {};
    for (i = 0; i < state.selection.length; i++) selSet[state.selection[i]] = 1;
    var us = state.units.slice().sort(function (a, c) { return a.y - c.y; });
    for (i = 0; i < us.length; i++) drawUnit(us[i], state, !!selSet[us[i].id]);
    drawProjectiles(state);
    // trade cart
    var c = state.trade && state.trade.cart;
    if (c) drawCart(c, state);
    drawGhost(state);
  }

  function drawCart(c, state) {
    var x = c.x, y = c.y, moving = c.leg !== 'home';
    ctx.fillStyle = 'rgba(20,14,6,.3)'; ctx.beginPath(); ctx.ellipse(x + 0.05, y + 0.16, 0.38, 0.2, 0, 0, TAU); ctx.fill();
    // horse
    ctx.fillStyle = '#7a5a3e'; ctx.beginPath(); ctx.ellipse(x + 0.22, y, 0.2, 0.12, 0, 0, TAU); ctx.fill();
    // cart
    fillRR(x - 0.34, y - 0.2, 0.44, 0.4, 0.07, '#b98a4a', '#4b2f1c', 0.055);
    ctx.fillStyle = '#3a2a1a'; circle(x - 0.26, y - 0.22, 0.08); circle(x - 0.26, y + 0.22, 0.08); circle(x + 0.0, y - 0.22, 0.08); circle(x + 0.0, y + 0.22, 0.08);
    if (c.mode === 'sell' && c.good) {
      var gc = CC.GOODS[c.good].color;
      ctx.fillStyle = gc; circle(x - 0.12, y - 0.04, 0.11); circle(x - 0.2, y + 0.06, 0.09);
      ctx.strokeStyle = 'rgba(0,0,0,.4)'; ctx.lineWidth = 0.03; ring(x - 0.12, y - 0.04, 0.11);
    } else if (c.mode === 'buy') {
      ctx.fillStyle = '#e2b743'; circle(x - 0.12, y, 0.12); ctx.strokeStyle = '#8a6a1e'; ctx.lineWidth = 0.035; ring(x - 0.12, y, 0.12);
    }
    if (moving) {
      var bob = Math.sin(state.time * 8) * 0.04;
      ctx.fillStyle = 'rgba(255,240,190,.65)'; circle(x - 0.5, y + bob, 0.06);
    }
    // team pennant
    ctx.strokeStyle = '#3a2413'; ctx.lineWidth = 0.045; ctx.beginPath(); ctx.moveTo(x - 0.32, y - 0.2); ctx.lineTo(x - 0.32, y - 0.56); ctx.stroke();
    ctx.fillStyle = sideColor('player'); ctx.beginPath(); ctx.moveTo(x - 0.32, y - 0.56); ctx.lineTo(x - 0.06, y - 0.47); ctx.lineTo(x - 0.32, y - 0.38); ctx.closePath(); ctx.fill();
  }
  A.setCtxU = setCtx;
  A.drawUnit = drawUnit;
  A.targetPos = targetPos;
  A.drawProjectiles = drawProjectiles;
  A.drawMarkers = drawMarkers;
  A.drawGhost = drawGhost;
  A.drawInspectRing = drawInspectRing;
  A.drawOrderLines = drawOrderLines;
  A.drawScene = draw;
  A.drawCart = drawCart;
})(window.CC = window.CC || {});
