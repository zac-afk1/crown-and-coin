/* Crown & Coin - render_units_fx.js
 * Owner: projectile flight (arrows with a trail and an arc, crossbow bolts,
 * trebuchet stones with a shadow, tower arrows), impact puffs, ground markers,
 * the inspect ring, order lines and the build ghost.
 * Companion to js/render_units.js (CC.renderUnits); reads game state only.
 */
(function (CC) {
  'use strict';
  var R = CC.renderUnits, A = R.A, H = R.H, iso = R.iso, T = R.T, B = R.B, TAU = R.TAU, U = R.U;
  var feetOf = R.feetOf, clamp = R.clamp, projMap = R.projMap, impacts = R.impacts;
  var ctx = null;
  function setCtx(c) { ctx = c; }
  // ---------- projectiles: arrows in an arc with a trail, bolts, trebuchet stones with shadows ----------
  function projMeta(state, p) {
    var m = projMap.get(p);
    if (m) return m;
    var kind = p.kind === 'stone' ? 'stone' : p.kind === 'tower' ? 'tower' : 'arrow';
    var role = '';
    if (p.kind === 'tower') role = 'tower';
    else if (p.attackerId != null) { var u = CC.battle.lookupUnit(state, p.attackerId); if (u) role = u.role; }
    if (!role) role = p.kind === 'stone' ? 'trebuchet' : 'archer';
    if (role === 'crossbow') kind = 'bolt';
    m = { kind: kind, role: role, side: p.side, tt: -1 };
    projMap.set(p, m);
    return m;
  }
  function projStartH(meta) {
    if (meta.kind === 'stone') return 44;
    if (meta.kind === 'tower') return 52;
    if (meta.role === 'crossbow') return 25;
    return 31;
  }
  function projEndH(state, p, meta) {
    if (p.targetKind === 'building') return 24;
    var u = CC.battle.lookupUnit(state, p.targetId);
    if (u) { var s = CC.unitStatsCached(u.civ, u.role); return s.cavalry ? 33 : s.siege ? 28 : 21; }
    return 20;
  }
  function projArc(meta, d) {
    if (meta.kind === 'stone') return Math.min(104, 66 + d * 0.12);
    if (meta.kind === 'bolt') return clamp(3 + d * 0.05, 4, 11);
    if (meta.kind === 'tower') return clamp(10 + d * 0.12, 12, 26);
    return clamp(10 + d * 0.22, 14, 48);
  }
  // Position of a projectile at fraction f of its flight (base pixels).
  function projPos(o, f) {
    f = clamp(f, 0, 1);
    var x = o.x0 + (o.x1 - o.x0) * f;
    var y = o.y0 + (o.y1 - o.y0) * f - o.arc * 4 * f * (1 - f);
    return { x: x, y: y };
  }
  function drawArrowSprite(x, y, ang, meta, sideCol, fletch) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
    var glow = meta.kind === 'tower';
    var shaft = glow ? '#ffe9a0' : meta.kind === 'bolt' ? '#3a2a1a' : '#6b4a28';
    var wire = meta.kind === 'bolt' ? 8.5 : 12.0;
    ctx.lineCap = 'round';
    ctx.strokeStyle = shaft; ctx.lineWidth = meta.kind === 'bolt' ? 2.2 : 1.7;
    ctx.beginPath(); ctx.moveTo(-wire, 0); ctx.lineTo(0, 0); ctx.stroke();
    if (glow) { ctx.strokeStyle = 'rgba(255,236,160,.35)'; ctx.lineWidth = 4.2; ctx.beginPath(); ctx.moveTo(-wire, 0); ctx.lineTo(-1, 0); ctx.stroke(); }
    // head
    ctx.fillStyle = glow ? '#fff6d8' : '#dfe6ea';
    ctx.beginPath(); ctx.moveTo(0, -1.9); ctx.lineTo(meta.kind === 'bolt' ? 5.6 : 4.4, 0); ctx.lineTo(0, 1.9); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = glow ? '#b98a20' : '#5c666b'; ctx.lineWidth = 0.6; ctx.stroke();
    // fletching
    ctx.fillStyle = fletch;
    ctx.beginPath(); ctx.moveTo(-wire, 0); ctx.lineTo(-wire - 3.6, -2.8); ctx.lineTo(-wire + 1.4, -1.0); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-wire, 0); ctx.lineTo(-wire - 3.6, 2.8); ctx.lineTo(-wire + 1.4, 1.0); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  function drawProjectiles(state) {
    var ps = state.projectiles || [], i, j, o, f, pos, ang, meta, d;
    // mark seen
    for (i = 0; i < ps.length; i++) { var mm = projMeta(state, ps[i]); mm.tt = state.time; }
    for (i = 0; i < ps.length; i++) {
      var p = ps[i];
      meta = projMeta(state, p);
      f = clamp(p.t / p.dur, 0, 1);
      var ex = p.tx, ey = p.ty, endH = projEndH(state, p, meta);
      var se = CC.world.elevAt(state.world, p.sx, p.sy), ee = CC.world.elevAt(state.world, ex, ey);
      o = {
        x0: iso.bx(p.sx, p.sy), y0: iso.by(p.sx, p.sy, se + projStartH(meta)),
        x1: iso.bx(ex, ey), y1: iso.by(ex, ey, ee + endH),
        gx0: iso.bx(p.sx, p.sy), gy0: iso.by(p.sx, p.sy, se),
        gx1: iso.bx(ex, ey), gy1: iso.by(ex, ey, ee)
      };
      d = Math.sqrt((o.x1 - o.x0) * (o.x1 - o.x0) + (o.y1 - o.y0) * (o.y1 - o.y0));
      o.arc = projArc(meta, d);
      pos = projPos(o, f);
      var sideCol = H.sideColor(meta.side);
      var fletch = meta.side === 'player' ? '#e8f0ff' : '#ffe1d6';
      if (meta.kind === 'stone') {
        // ground shadow first: it tightens as the stone comes down
        var gx = o.gx0 + (o.gx1 - o.gx0) * f, gy = o.gy0 + (o.gy1 - o.gy0) * f;
        var hFrac = 4 * f * (1 - f);
        ctx.fillStyle = 'rgba(20,16,8,' + (0.30 * (1 - 0.35 * hFrac)).toFixed(2) + ')';
        ctx.beginPath(); ctx.ellipse(gx, gy + 2, 7.5 - 2.5 * hFrac, 3.4 - 1.0 * hFrac, 0, 0, TAU); ctx.fill();
        // smoke-ish streak behind the stone
        for (j = 3; j >= 1; j--) {
          var bp = projPos(o, f - j * 0.035);
          ctx.fillStyle = 'rgba(230,220,200,' + (0.16 * (1 - j / 4)).toFixed(2) + ')';
          ctx.beginPath(); ctx.arc(bp.x, bp.y, 4.2 + j * 0.8, 0, TAU); ctx.fill();
        }
        // the stone, tumbling
        ctx.save(); ctx.translate(pos.x, pos.y); ctx.rotate(p.t * 7 + p.sx);
        ctx.fillStyle = '#8b9093'; ctx.strokeStyle = '#4a4f52'; ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(-6.4, -1.2); ctx.lineTo(-3.4, -5.6); ctx.lineTo(2.4, -6.2); ctx.lineTo(6.4, -2.4); ctx.lineTo(5.8, 3.4); ctx.lineTo(0.6, 6.0); ctx.lineTo(-4.6, 4.2); ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,.34)'; ctx.beginPath(); ctx.ellipse(-1.8, -2.6, 2.8, 1.7, -0.4, 0, TAU); ctx.fill();
        ctx.strokeStyle = 'rgba(40,44,46,.55)'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(-2.6, 0.4); ctx.lineTo(1.6, 1.0); ctx.lineTo(3.0, 3.2); ctx.stroke();
        ctx.restore();
      } else {
        // trail: a fading streak that follows the same arc
        if (f > 0.03) {
          var tl = meta.kind === 'bolt' ? 0.07 : 0.11;
          var steps = 4;
          ctx.lineCap = 'round';
          for (j = steps; j >= 1; j--) {
            var a0 = projPos(o, f - j * tl), a1 = projPos(o, f - (j - 1) * tl);
            ctx.strokeStyle = 'rgba(255,250,235,' + (0.34 * (1 - j / (steps + 1))).toFixed(3) + ')';
            ctx.lineWidth = (meta.kind === 'bolt' ? 2.6 : 1.8) * (1 - j / (steps + 2));
            ctx.beginPath(); ctx.moveTo(a0.x, a0.y); ctx.lineTo(a1.x, a1.y); ctx.stroke();
          }
        }
        var ahead = projPos(o, f + 0.02);
        var well = projPos(o, f - 0.02);
        ang = Math.atan2(ahead.y - well.y, ahead.x - well.x);
        drawArrowSprite(pos.x, pos.y, ang, meta, sideCol, fletch);
        if (meta.kind === 'tower' && f > 0.86) {
          ctx.fillStyle = 'rgba(255,240,170,' + (0.7 * (f - 0.86) / 0.14).toFixed(2) + ')';
          ctx.beginPath(); ctx.arc(pos.x, pos.y, 3 + (f - 0.86) * 34, 0, TAU); ctx.fill();
        }
      }
    }
    // impact puffs when a projectile leaves the list
    projMap.forEach(function (m, key) {
      if (ps.indexOf(key) >= 0) return;
      projMap.delete(key);
      if (m.tt < 0) return;
      var ex = key.tx, ey = key.ty, b = key.targetKind === 'building' ? CC.battle.lookupBuilding(state, key.targetId) : null;
      if (b) { ex = clamp(key.tx, b.x, b.x + b.w); ey = clamp(key.ty, b.y, b.y + b.h); }
      var e = CC.world.elevAt(state.world, ex, ey);
      impacts.push({ x: iso.bx(ex, ey), y: iso.by(ex, ey, e + (key.targetKind === 'building' ? 24 : 18)), gy: iso.by(ex, ey, e), kind: m.kind, t0: state.time });
      if (impacts.length > 24) impacts.shift();
    });
    for (i = impacts.length - 1; i >= 0; i--) {
      var im = impacts[i], age = state.time - im.t0, life = im.kind === 'stone' ? 0.5 : 0.26;
      if (age > life) { impacts.splice(i, 1); continue; }
      var u2 = age / life;
      if (im.kind === 'stone') {
        for (j = 0; j < 5; j++) {
          var an = j * 1.3 + im.x * 0.3, rad = 4 + u2 * (15 + (j % 3) * 5);
          ctx.fillStyle = 'rgba(214,200,170,' + (0.55 * (1 - u2)).toFixed(2) + ')';
          ctx.beginPath(); ctx.arc(im.gy === undefined ? im.x : im.x + Math.cos(an) * rad, im.gy - 3 - u2 * (7 + (j % 2) * 6) + Math.sin(an) * 2.5, 4.6 + u2 * 5.6, 0, TAU); ctx.fill();
        }
        ctx.fillStyle = 'rgba(70,70,62,' + (0.5 * (1 - u2)).toFixed(2) + ')';
        for (j = 0; j < 3; j++) { ctx.beginPath(); ctx.arc(im.x + (j - 1) * 8 * (0.4 + u2), im.gy - 6 - u2 * 16 - j * 3, 1.8, 0, TAU); ctx.fill(); }
      } else {
        ctx.fillStyle = 'rgba(255,246,220,' + (0.8 * (1 - u2)).toFixed(2) + ')';
        ctx.beginPath(); ctx.arc(im.x, im.y, 1.6 + u2 * 5.2, 0, TAU); ctx.fill();
        ctx.strokeStyle = 'rgba(255,246,220,' + (0.65 * (1 - u2)).toFixed(2) + ')'; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(im.x - 5 - u2 * 5, im.y - 3); ctx.lineTo(im.x + 5 + u2 * 5, im.y + 3); ctx.stroke();
      }
    }
    ctx.lineCap = 'butt';
  }

  // ---------- ground markers ----------
  function drawMarkers(state) {
    var ms = A.markers;
    for (var i = ms.length - 1; i >= 0; i--) {
      var m = ms[i], age = state.time - m.t;
      if (age > 0.75 || age < 0) { if (age > 0.75) ms.splice(i, 1); continue; }
      var f = age / 0.75;
      var by = iso.by(m.x, m.y, CC.world.elevAt(state.world, m.x, m.y));
      var bx = iso.bx(m.x, m.y);
      var col = m.kind === 'attack' ? '255,120,90' : '150,230,120';
      iso.groundEllipse(bx, by, 0.28 + f * 1.15, 'rgba(' + col + ',' + (1 - f).toFixed(2) + ')', 2, 'rgba(' + col + ',' + ((1 - f) * 0.25).toFixed(2) + ')');
    }
  }

  function drawInspectRing(state) {
    var ins = A.game && A.game.inspect;
    if (!ins) return;
    var w = state.world;
    if (ins.kind === 'building') {
      var b = CC.battle.lookupBuilding(state, ins.id);
      if (!b) return;
      var def = B[b.type], e = CC.world.elevAt(w, b.x + b.w / 2, b.y + b.h / 2);
      if (def.radius) {
        var bx = iso.bx(b.x + b.w / 2, b.y + b.h / 2), by = iso.by(b.x + b.w / 2, b.y + b.h / 2, e);
        iso.groundEllipse(bx, by, def.radius, 'rgba(255,225,150,.75)', 1.8, 'rgba(255,225,150,.08)', [8, 6]);
      }
      var pts = iso.q4([[b.x, b.y], [b.x + b.w, b.y], [b.x + b.w, b.y + b.h], [b.x, b.y + b.h]], e + 1);
      pts.push(pts[0]);
      ctx.strokeStyle = 'rgba(255,236,170,.95)'; ctx.lineWidth = 2; ctx.setLineDash([7, 5]);
      ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
      for (var i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
      ctx.stroke(); ctx.setLineDash([]);
    } else if (ins.kind === 'unit') {
      var u = CC.battle.lookupUnit(state, ins.id);
      if (!u) return;
      var p = feetOf(state, u.x, u.y);
      iso.groundEllipse(p.x, p.y + 1, 0.42, 'rgba(255,236,170,.95)', 2, 'rgba(255,236,170,.12)', [6, 5]);
    }
  }

  function drawOrderLines(state) {
    var sel = state.selection || [], drew = false, i;
    for (i = 0; i < sel.length; i++) {
      var u = CC.battle.lookupUnit(state, sel[i]);
      if (!u) continue;
      var tx = null, ty = null, kind = null;
      if (u.targetId != null) {
        if (u.targetKind === 'building') {
          var b = CC.battle.lookupBuilding(state, u.targetId);
          if (b) { tx = b.x + b.w / 2; ty = b.y + b.h / 2; kind = 'atk'; }
        } else {
          var t = CC.battle.lookupUnit(state, u.targetId);
          if (t) { tx = t.x; ty = t.y; kind = 'atk'; }
        }
      } else if (u.order && u.order.pts && u.order.i < u.order.pts.length) {
        var pt = u.order.pts[u.order.pts.length - 1];
        tx = pt.x; ty = pt.y; kind = 'mov';
      }
      if (tx == null) continue;
      if (!drew) { ctx.setLineDash([6, 5]); ctx.lineWidth = 1.8; drew = true; }
      var a = feetOf(state, u.x, u.y), c = feetOf(state, tx, ty);
      ctx.strokeStyle = kind === 'atk' ? 'rgba(255,140,100,.7)' : 'rgba(190,240,160,.65)';
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(c.x, c.y); ctx.stroke();
    }
    if (drew) ctx.setLineDash([]);
  }

  function drawGhost(state) {
    var g = A.game.ghost, bld = A.game.build;
    if (!bld || !g) return;
    var def = B[bld.type], w = state.world, ok = g.ok, dy, dx;
    for (dy = 0; dy < def.h; dy++) for (dx = 0; dx < def.w; dx++) {
      var tx = g.tx + dx, ty = g.ty + dy;
      if (tx < 0 || ty < 0 || tx >= w.w || ty >= w.h) continue;
      var z = w.elev[ty * w.w + tx];
      iso.diamond(tx, ty, z + 0.5, ok ? 'rgba(150,235,130,.42)' : 'rgba(250,100,80,.46)', ok ? 'rgba(50,130,40,.95)' : 'rgba(170,40,30,.95)', 1.6);
    }
    var cx = g.tx + def.w / 2, cy = g.ty + def.h / 2, ez = CC.world.elevAt(w, cx, cy);
    var bx = iso.bx(cx, cy), by = iso.by(cx, cy, ez);
    if (def.radius) iso.groundEllipse(bx, by, def.radius, 'rgba(255,225,150,.6)', 1.6, 'rgba(255,225,150,.08)', [8, 6]);
    if (bld.type === 'woodcutter') iso.groundEllipse(bx, by, 3.4, 'rgba(150,235,130,.7)', 1.6, null, [7, 6]);
    ctx.globalAlpha = 0.76;
    A.drawBuilding({ id: 0, side: 'player', type: bld.type, x: g.tx, y: g.ty, w: def.w, h: def.h, level: 1, hp: 1, maxHp: 1, status: 'ok', served: true, hitT: 0, flash: 0 }, state, { ghost: true });
    ctx.globalAlpha = 1;
  }

  CC.renderUnitsFX = {
    setCtx: setCtx, drawProjectiles: drawProjectiles, drawMarkers: drawMarkers,
    drawInspectRing: drawInspectRing, drawOrderLines: drawOrderLines, drawGhost: drawGhost
  };
})(window.CC = window.CC || {});
