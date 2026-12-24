/* Crown & Coin - art_buildings.js
 * Owner: painted building art helpers and the 13 building painters.
 * Every shape is drawn in code on a canvas (no image files). js/render_buildings.js
 * caches the static part of each painter into a sprite and adds the live parts
 * (smoke, flags, sails, fire, markers). Works in base pixels through CC.iso.
 */
(function (CC) {
  'use strict';
  var BAn = CC.BA = CC.BA || {};
  var iso = CC.iso, TAU = Math.PI * 2, sh = iso.shade;
  var ctx = null;
  BAn.setters = BAn.setters || [];
  BAn.setters.push(function (c) { ctx = c; });
  BAn.setCtx = function (c) { for (var i = 0; i < BAn.setters.length; i++) BAn.setters[i](c); };

  // Silhouette height above the footprint top corner (base pixels), for tap picking and markers.
  var TOP = {
    towncenter: 102, house: 64, woodcutter: 52, sawmill: 56, quarry: 60, farm: 44, mill: 82,
    bakery: 64, brewery: 64, market: 58, church: 94, barracks: 66, tower: 88
  };

  var C = {
    stoneT: '#dcd2bc', stoneL: '#938972', stoneR: '#c0b59d',
    stone2T: '#c6bca6', stone2L: '#807662', stone2R: '#aba089',
    cobT: '#cfc5ad', cobL: '#8a8170', cobR: '#aca28c',
    plasT: '#f5e9cc', plasL: '#c7b695', plasR: '#e6d6b3',
    plas2T: '#efdfbd', plas2L: '#bca986', plas2R: '#dcc9a4',
    timber: '#5a3c22', timberHi: '#7d5833', timberDk: '#3a2514',
    woodT: '#c49355', woodL: '#7a5229', woodR: '#9c6d3b',
    door: '#6e4726', iron: '#4a4e54', glass: '#f9dc85', glassDk: '#3c4046',
    sack: '#ecdcb8', sackDk: '#b79c6c', straw: '#e2bd58', strawDk: '#9a7730',
    leaf: '#4d7d3b', leafLt: '#6c9c4c', leafDk: '#355c2b',
    copper: '#b0703a', copperLt: '#dea058', copperDk: '#6e4220',
    brick: '#b06a4c', brickDk: '#7a4632', brickLt: '#cf8a68',
    thatch: '#d6ae58', thatchD: '#9a7631', thatchE: '#7c5c24'
  };

  // ---------- shared tool object: draws in tile space of the building being painted ----------
  var T = {
    tx: 0, ty: 0, z: 0, col: null,
    set: function (tx, ty, z, col) { T.tx = tx; T.ty = ty; T.z = z; T.col = col; return T; },
    P: function (lx, ly, lz) { return [iso.bx(T.tx + lx, T.ty + ly), iso.by(T.tx + lx, T.ty + ly, T.z + (lz || 0))]; },
    box: function (lx, ly, lw, lh, z0, z1, cT, cL, cR, edge) { iso.prism(T.tx + lx, T.ty + ly, lw, lh, T.z + z0, T.z + z1, cT, cL, cR, edge); },
    pyr: function (lx, ly, lw, lh, z0, rh, cA, cB) { iso.pyramid(T.tx + lx, T.ty + ly, lw, lh, T.z + z0, rh, cA, cB); },
    roofX: function (lx, ly, lw, lh, z0, rh, cR, cRD, cG) { iso.roofX(T.tx + lx, T.ty + ly, lw, lh, T.z + z0, rh, cR, cRD, cG); },
    roofY: function (lx, ly, lw, lh, z0, rh, cR, cRD, cG) { iso.roofY(T.tx + lx, T.ty + ly, lw, lh, T.z + z0, rh, cR, cRD, cG); },
    // Any polygon in tile space: pts = [[lx, ly, z], ...]
    poly: function (pts, fill, stroke, lw) {
      var out = [], i;
      for (i = 0; i < pts.length; i++) out.push(T.P(pts[i][0], pts[i][1], pts[i][2] || 0));
      iso.poly(out, fill, stroke || null, lw || 0.8);
    },
    // Point on a wall face. side 'R' = +x face, 'L' = +y face. u runs 0..1 along the face.
    fpt: function (side, lx, ly, lw, lh, u, z) {
      if (side === 'R') return T.P(lx + lw, ly + u * lh, z);
      return T.P(lx + u * lw, ly + lh, z);
    },
    face: function (side, lx, ly, lw, lh, u0, u1, z0, z1, fill, stroke, sw) {
      var p1 = T.fpt(side, lx, ly, lw, lh, u0, z0), p2 = T.fpt(side, lx, ly, lw, lh, u1, z0);
      var p3 = T.fpt(side, lx, ly, lw, lh, u1, z1), p4 = T.fpt(side, lx, ly, lw, lh, u0, z1);
      iso.poly([p1, p2, p3, p4], fill, stroke || null, sw || 0.8);
    },
    fline: function (side, lx, ly, lw, lh, u0, z0, u1, z1, col, sw) {
      var a = T.fpt(side, lx, ly, lw, lh, u0, z0), b = T.fpt(side, lx, ly, lw, lh, u1, z1);
      ctx.strokeStyle = col; ctx.lineWidth = sw || 1;
      ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
    }
  };

  // ---------- wall details ----------
  function courses(side, lx, ly, lw, lh, z0, z1, n, colour) {
    ctx.strokeStyle = colour; ctx.lineWidth = 0.8; ctx.beginPath();
    for (var i = 1; i < n; i++) {
      var zz = z0 + (z1 - z0) * i / n;
      var a = T.fpt(side, lx, ly, lw, lh, 0, zz), b = T.fpt(side, lx, ly, lw, lh, 1, zz);
      ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]);
    }
    ctx.stroke();
    // staggered vertical joints
    ctx.beginPath();
    for (i = 0; i < n; i++) {
      var zt = z0 + (z1 - z0) * i / n, zb = z0 + (z1 - z0) * (i + 1) / n;
      for (var k = 0; k < 5; k++) {
        var u = 0.1 + k * 0.2 + (i % 2 ? 0.1 : 0);
        if (u > 0.94) continue;
        var p = T.fpt(side, lx, ly, lw, lh, u, zt), q = T.fpt(side, lx, ly, lw, lh, u, zb);
        ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]);
      }
    }
    ctx.stroke();
  }

  function quoins(side, lx, ly, lw, lh, z0, z1, uA, uB, colour) {
    var n = Math.max(3, Math.round((z1 - z0) / 5)), lo = Math.min(uA, uB), hi = Math.max(uA, uB);
    for (var i = 0; i < n; i++) {
      var zz = z0 + (z1 - z0) * i / n, zh = (z1 - z0) / n, wide = i % 2 === 0;
      T.face(side, lx, ly, lw, lh, wide ? lo : lo + 0.05, wide ? hi : hi - 0.05, zz + 0.3, zz + zh - 0.4, colour, 'rgba(60,50,34,.4)', 0.6);
    }
  }

  // timber frame: posts, sill, plate, mid rail and braces over a plaster wall
  function timberWall(side, lx, ly, lw, lh, z0, z1, wood, plain) {
    var t = wood || C.timber, zm = z0 + (z1 - z0) * 0.5;
    T.face(side, lx, ly, lw, lh, 0, 0.09, z0, z1, t);
    T.face(side, lx, ly, lw, lh, 0.91, 1, z0, z1, t);
    T.face(side, lx, ly, lw, lh, 0, 1, z0, z0 + 2.3, t);
    T.face(side, lx, ly, lw, lh, 0, 1, z1 - 2.3, z1, t);
    T.face(side, lx, ly, lw, lh, 0, 1, zm - 1.05, zm + 1.05, t);
    if (!plain) {
      T.fline(side, lx, ly, lw, lh, 0.09, z0 + 2.4, 0.42, zm - 1.1, t, 2.1);
      T.fline(side, lx, ly, lw, lh, 0.91, z0 + 2.4, 0.58, zm - 1.1, t, 2.1);
      T.fline(side, lx, ly, lw, lh, 0.09, z1 - 2.4, 0.42, zm + 1.1, t, 2.1);
      T.fline(side, lx, ly, lw, lh, 0.91, z1 - 2.4, 0.58, zm + 1.1, t, 2.1);
    }
  }

  function win(side, lx, ly, lw, lh, u0, u1, z0, z1, o) {
    o = o || {};
    var du = u1 - u0, um = (u0 + u1) / 2, zm = (z0 + z1) / 2;
    if (o.shutter) {
      var sc = o.shutter, sd = sh(sc, 0.68);
      T.face(side, lx, ly, lw, lh, u0 - du * 0.95, u0 - du * 0.06, z0 - 0.6, z1 + 0.6, sc, 'rgba(28,18,8,.7)', 0.8);
      T.face(side, lx, ly, lw, lh, u1 + du * 0.06, u1 + du * 0.95, z0 - 0.6, z1 + 0.6, sc, 'rgba(28,18,8,.7)', 0.8);
      T.fline(side, lx, ly, lw, lh, u0 - du * 0.7, z0 + (z1 - z0) * 0.3, u0 - du * 0.75, z1 - (z1 - z0) * 0.3, sd, 1.4);
      T.fline(side, lx, ly, lw, lh, u1 + du * 0.75, z0 + (z1 - z0) * 0.3, u1 + du * 0.7, z1 - (z1 - z0) * 0.3, sd, 1.4);
    }
    T.face(side, lx, ly, lw, lh, u0 - du * 0.22, u1 + du * 0.22, z0 - 1.5, z1 + 1.5, o.frame || '#eadcbd', 'rgba(50,36,20,.55)', 0.7);
    T.face(side, lx, ly, lw, lh, u0, u1, z0, z1, o.dark ? C.glassDk : (o.glass || C.glass), '#33200f', 1);
    if (!o.dark) T.face(side, lx, ly, lw, lh, u0 + du * 0.12, u0 + du * 0.44, zm + 0.3, z1 - 0.8, 'rgba(255,248,210,.55)');
    T.face(side, lx, ly, lw, lh, um - du * 0.04, um + du * 0.04, z0, z1, '#33200f');
    T.face(side, lx, ly, lw, lh, u0, u1, zm - 0.55, zm + 0.55, '#33200f');
    T.face(side, lx, ly, lw, lh, u0 - du * 0.38, u1 + du * 0.38, z0 - 2.6, z0 - 1.2, o.sill || '#d9cdb2', 'rgba(40,28,14,.55)', 0.6);
    if (o.flowers) {
      T.face(side, lx, ly, lw, lh, u0 - du * 0.06, u1 + du * 0.06, z0 - 1.3, z0, C.leaf, '#2c4a22', 0.6);
      var fp = T.fpt(side, lx, ly, lw, lh, um, z0 - 0.4);
      ctx.fillStyle = '#e56a7c'; ctx.beginPath(); ctx.arc(fp[0] - 3, fp[1], 1.5, 0, TAU); ctx.fill();
      ctx.fillStyle = '#f3d76a'; ctx.beginPath(); ctx.arc(fp[0] + 1, fp[1] - 0.8, 1.5, 0, TAU); ctx.fill();
      ctx.fillStyle = '#f2f0e6'; ctx.beginPath(); ctx.arc(fp[0] + 4, fp[1] + 0.2, 1.4, 0, TAU); ctx.fill();
    }
  }

  function door(side, lx, ly, lw, lh, u0, u1, z1, o) {
    o = o || {};
    var du = u1 - u0, wood = o.wood || C.door;
    T.face(side, lx, ly, lw, lh, u0 - du * 0.2, u1 + du * 0.2, 0, z1 + 2.2, o.frame || '#cdbf9f', 'rgba(40,30,16,.65)', 0.8);
    T.face(side, lx, ly, lw, lh, u0 - du * 0.28, u1 + du * 0.28, z1 + 2.2, z1 + 4, o.lintel || '#dfd2b4', 'rgba(40,30,16,.65)', 0.8);
    T.face(side, lx, ly, lw, lh, u0, u1, 0, z1, wood, '#2c1a0b', 1);
    for (var i = 1; i < 4; i++) {
      var uu = u0 + du * i / 4;
      T.face(side, lx, ly, lw, lh, uu - du * 0.02, uu + du * 0.02, 0, z1, sh(wood, 0.66));
    }
    if (o.iron !== false) {
      T.face(side, lx, ly, lw, lh, u0, u1, z1 * 0.2, z1 * 0.2 + 1.6, C.iron);
      T.face(side, lx, ly, lw, lh, u0, u1, z1 * 0.68, z1 * 0.68 + 1.6, C.iron);
    }
    var hp = T.fpt(side, lx, ly, lw, lh, u0 + du * 0.22, z1 * 0.5);
    ctx.fillStyle = '#e8c25a'; ctx.beginPath(); ctx.arc(hp[0], hp[1], 1.5, 0, TAU); ctx.fill();
  }

  // ---------- roofs ----------
  function tilesX(lx, ly, lw, lh, z0, rh, nRows, colour) {
    var ym = ly + lh / 2, eaveY = ly + lh;
    ctx.strokeStyle = colour; ctx.lineWidth = 0.9; ctx.beginPath();
    for (var i = 1; i < nRows; i++) {
      var t = i / nRows, yy = eaveY + (ym - eaveY) * t, zz = z0 + rh * t;
      var a = T.P(lx, yy, zz), b = T.P(lx + lw, yy, zz);
      ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]);
      var t2 = (i - 0.8) / nRows, yy2 = eaveY + (ym - eaveY) * t2, zz2 = z0 + rh * t2;
      var off = (i % 2) * 0.06;
      for (var xx = lx + 0.07 + off; xx < lx + lw - 0.02; xx += 0.12) {
        var p1 = T.P(xx, yy, zz), p2 = T.P(xx, yy2, zz2);
        ctx.moveTo(p1[0], p1[1]); ctx.lineTo(p2[0], p2[1]);
      }
    }
    ctx.stroke();
  }

  function tilesY(lx, ly, lw, lh, z0, rh, nRows, colour) {
    var xm = lx + lw / 2, eaveX = lx + lw;
    ctx.strokeStyle = colour; ctx.lineWidth = 0.9; ctx.beginPath();
    for (var i = 1; i < nRows; i++) {
      var t = i / nRows, xx = eaveX + (xm - eaveX) * t, zz = z0 + rh * t;
      var a = T.P(xx, ly, zz), b = T.P(xx, ly + lh, zz);
      ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]);
      var t2 = (i - 0.8) / nRows, xx2 = eaveX + (xm - eaveX) * t2, zz2 = z0 + rh * t2;
      var off = (i % 2) * 0.06;
      for (var yy = ly + 0.07 + off; yy < ly + lh - 0.02; yy += 0.12) {
        var p1 = T.P(xx, yy, zz), p2 = T.P(xx2, yy, zz2);
        ctx.moveTo(p1[0], p1[1]); ctx.lineTo(p2[0], p2[1]);
      }
    }
    ctx.stroke();
  }

  function ridgeX(lx, ly, lw, lh, z0, rh, c) {
    var ym = ly + lh / 2, zr = z0 + rh, a = T.P(lx, ym, zr), b = T.P(lx + lw, ym, zr);
    ctx.lineCap = 'round';
    ctx.strokeStyle = c; ctx.lineWidth = 3.2; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,245,220,.4)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(a[0], a[1] - 1.2); ctx.lineTo(b[0], b[1] - 1.2); ctx.stroke();
    ctx.lineCap = 'butt';
    ctx.fillStyle = c; ctx.beginPath(); ctx.arc(a[0], a[1] - 1.4, 2.3, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.arc(b[0], b[1] - 1.4, 2.3, 0, TAU); ctx.fill();
  }

  function ridgeY(lx, ly, lw, lh, z0, rh, c) {
    var xm = lx + lw / 2, zr = z0 + rh, a = T.P(xm, ly, zr), b = T.P(xm, ly + lh, zr);
    ctx.lineCap = 'round';
    ctx.strokeStyle = c; ctx.lineWidth = 3.2; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,245,220,.4)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(a[0] - 1.2, a[1]); ctx.lineTo(b[0] - 1.2, b[1]); ctx.stroke();
    ctx.lineCap = 'butt';
  }

  function thatchX(lx, ly, lw, lh, z0, rh, col) {
    iso.roofX(T.tx + lx, T.ty + ly, lw, lh, T.z + z0, rh, C.thatch, C.thatchD, C.thatchD);
    var ym = ly + lh / 2, eaveY = ly + lh, i;
    var n = Math.round(lw * 12);
    for (i = 0; i < n; i++) {
      var f = (i + 0.5) / n, xx = lx + lw * f;
      var a = T.P(xx, ym + (eaveY - ym) * 0.2, z0 + rh * 0.8), b = T.P(xx, eaveY + 0.01, z0 - 0.5);
      ctx.strokeStyle = i % 2 ? 'rgba(255,238,176,.34)' : 'rgba(104,76,28,.36)'; ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
    }
    // ragged eave
    var m = Math.round(lw * 9);
    for (i = 0; i < m; i++) {
      var x0 = lx + lw * i / m, x1 = lx + lw * (i + 1) / m, xm = (x0 + x1) / 2;
      var drop = 1.4 + iso.hash(i, 5) * 2;
      var pA = T.P(x0, eaveY, z0), pB = T.P(x1, eaveY, z0), pM = T.P(xm, eaveY, z0 - drop);
      ctx.fillStyle = i % 3 ? C.thatchE : C.thatchD;
      ctx.beginPath(); ctx.moveTo(pA[0], pA[1]); ctx.lineTo(pB[0], pB[1]); ctx.lineTo(pM[0], pM[1]); ctx.closePath(); ctx.fill();
    }
    // ridge band in the civ colour
    var r1 = T.P(lx, ym, z0 + rh), r2 = T.P(lx + lw, ym, z0 + rh), rc = col ? col.main : C.thatchE;
    ctx.lineCap = 'round'; ctx.strokeStyle = C.thatchD; ctx.lineWidth = 4.2;
    ctx.beginPath(); ctx.moveTo(r1[0], r1[1]); ctx.lineTo(r2[0], r2[1]); ctx.stroke();
    ctx.strokeStyle = rc; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(r1[0], r1[1] - 1); ctx.lineTo(r2[0], r2[1] - 1); ctx.stroke();
    ctx.lineCap = 'butt';
  }

  function chimney(cx, cy, z0, zTop, s, style) {
    s = s || 0.18;
    var cT = style === 'brick' ? C.brickLt : C.stoneT, cL = style === 'brick' ? C.brickDk : C.stoneL, cR = style === 'brick' ? C.brick : C.stoneR;
    T.box(cx - s / 2, cy - s / 2, s, s, z0, zTop, cT, cL, cR, 'rgba(40,28,16,.55)');
    if (style === 'brick') {
      for (var i = 1; i < 4; i++) {
        var zz = z0 + (zTop - z0) * i / 4;
        T.face('R', cx - s / 2, cy - s / 2, s, s, 0, 1, zz - 0.5, zz + 0.5, 'rgba(70,36,24,.45)');
        T.face('L', cx - s / 2, cy - s / 2, s, s, 0, 1, zz - 0.5, zz + 0.5, 'rgba(60,30,20,.5)');
      }
    }
    // cap
    T.box(cx - s * 0.68, cy - s * 0.68, s * 1.36, s * 1.36, zTop, zTop + 2.6, sh(cT, 1.04), cL, cR, 'rgba(40,28,16,.6)');
    T.box(cx - s * 0.3, cy - s * 0.3, s * 0.6, s * 0.6, zTop + 2.6, zTop + 4, '#231810');
  }

  // ---------- small props (billboards that stand up from the ground point) ----------
  function groundShadow(p, rx, ry) {
    ctx.fillStyle = 'rgba(20,14,8,.25)';
    ctx.beginPath(); ctx.ellipse(p[0] + 1, p[1] + 0.5, rx, ry, 0, 0, TAU); ctx.fill();
  }

  function barrelAt(lx, ly, z0, s) {
    s = s || 1;
    var p = T.P(lx, ly, z0), x = p[0], y = p[1], w = 6.2 * s, h = 13 * s;
    groundShadow(p, w * 1.15, w * 0.5);
    ctx.fillStyle = '#a5713d';
    ctx.beginPath();
    ctx.moveTo(x - w * 0.8, y - h); ctx.quadraticCurveTo(x - w * 1.08, y - h * 0.5, x - w * 0.8, y);
    ctx.lineTo(x + w * 0.8, y); ctx.quadraticCurveTo(x + w * 1.08, y - h * 0.5, x + w * 0.8, y - h);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#4a2d16'; ctx.lineWidth = 1; ctx.stroke();
    ctx.fillStyle = 'rgba(250,210,150,.35)'; ctx.fillRect(x - w * 0.55, y - h + 1.5, w * 0.28, h - 3);
    ctx.strokeStyle = '#5d6268'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(x - w * 0.92, y - h * 0.78); ctx.lineTo(x + w * 0.92, y - h * 0.78);
    ctx.moveTo(x - w * 0.98, y - h * 0.28); ctx.lineTo(x + w * 0.98, y - h * 0.28); ctx.stroke();
    ctx.fillStyle = '#d9b47a'; ctx.beginPath(); ctx.ellipse(x, y - h, w * 0.8, w * 0.32, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#5b3a1c'; ctx.lineWidth = 0.9; ctx.stroke();
  }

  function sackAt(lx, ly, z0, s, c1) {
    s = s || 1;
    var p = T.P(lx, ly, z0), x = p[0], y = p[1], w = 6 * s, h = 13 * s;
    groundShadow(p, w * 1.1, w * 0.5);
    ctx.fillStyle = c1 || C.sack;
    ctx.beginPath();
    ctx.moveTo(x - w * 0.55, y - h * 0.84);
    ctx.quadraticCurveTo(x - w * 1.15, y - h * 0.4, x - w * 0.95, y);
    ctx.lineTo(x + w * 0.95, y);
    ctx.quadraticCurveTo(x + w * 1.15, y - h * 0.4, x + w * 0.55, y - h * 0.84);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#8f7a54'; ctx.lineWidth = 1; ctx.stroke();
    ctx.fillStyle = 'rgba(255,250,235,.4)'; ctx.beginPath(); ctx.ellipse(x - w * 0.35, y - h * 0.45, w * 0.3, h * 0.26, -0.3, 0, TAU); ctx.fill();
    ctx.fillStyle = C.sackDk;
    ctx.beginPath(); ctx.moveTo(x - w * 0.5, y - h * 0.84); ctx.lineTo(x - w * 0.24, y - h); ctx.lineTo(x, y - h * 0.88); ctx.lineTo(x + w * 0.24, y - h); ctx.lineTo(x + w * 0.5, y - h * 0.84); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#6f5a3a'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x - w * 0.5, y - h * 0.82); ctx.lineTo(x + w * 0.5, y - h * 0.82); ctx.stroke();
    ctx.strokeStyle = 'rgba(150,110,50,.7)'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(x, y - h * 0.68); ctx.lineTo(x, y - h * 0.22); ctx.moveTo(x - w * 0.32, y - h * 0.52); ctx.lineTo(x + w * 0.32, y - h * 0.52); ctx.stroke();
  }

  function crateAt(lx, ly, z0, s, c1) {
    s = s || 1;
    var q = 0.2 * s, h = 11 * s;
    T.box(lx - q / 2, ly - q / 2, q, q, z0, z0 + h, c1 || '#d3a566', '#7c5528', '#a37440', 'rgba(50,30,12,.6)');
    T.face('R', lx - q / 2, ly - q / 2, q, q, 0.06, 0.94, z0 + h * 0.34, z0 + h * 0.44, 'rgba(70,42,18,.5)');
    T.face('R', lx - q / 2, ly - q / 2, q, q, 0.06, 0.94, z0 + h * 0.68, z0 + h * 0.78, 'rgba(70,42,18,.5)');
    T.face('L', lx - q / 2, ly - q / 2, q, q, 0.06, 0.94, z0 + h * 0.34, z0 + h * 0.44, 'rgba(60,36,16,.55)');
    T.face('L', lx - q / 2, ly - q / 2, q, q, 0.06, 0.94, z0 + h * 0.68, z0 + h * 0.78, 'rgba(60,36,16,.55)');
  }

  function haystackAt(lx, ly, z0, s) {
    s = s || 1;
    var p = T.P(lx, ly, z0), x = p[0], y = p[1], w = 12 * s, h = 18 * s;
    groundShadow(p, w * 1.1, w * 0.5);
    ctx.fillStyle = C.straw;
    ctx.beginPath(); ctx.moveTo(x - w, y); ctx.quadraticCurveTo(x - w * 0.95, y - h * 0.7, x, y - h); ctx.quadraticCurveTo(x + w * 0.95, y - h * 0.7, x + w, y); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#8a6a2a'; ctx.lineWidth = 1; ctx.stroke();
    ctx.strokeStyle = 'rgba(140,104,36,.55)'; ctx.lineWidth = 1;
    ctx.beginPath();
    for (var k = -2; k <= 2; k++) { ctx.moveTo(x + k * w * 0.28, y - 1); ctx.quadraticCurveTo(x + k * w * 0.34, y - h * 0.5, x + k * w * 0.08, y - h * 0.94); }
    ctx.stroke();
    var hl = iso.hash(lx * 7, ly * 5);
    ctx.fillStyle = 'rgba(255,240,180,.35)'; ctx.beginPath(); ctx.ellipse(x - w * 0.35 - hl, y - h * 0.6, w * 0.25, h * 0.22, -0.5, 0, TAU); ctx.fill();
  }

  function bushAt(lx, ly, z0, s, flowers) {
    s = s || 1;
    var p = T.P(lx, ly, z0), x = p[0], y = p[1];
    groundShadow(p, 9 * s, 4 * s);
    ctx.fillStyle = C.leafDk; ctx.beginPath(); ctx.arc(x - 5 * s, y - 4 * s, 5.4 * s, 0, TAU); ctx.fill();
    ctx.fillStyle = C.leaf; ctx.beginPath(); ctx.arc(x + 4 * s, y - 4.5 * s, 5.6 * s, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.arc(x, y - 7 * s, 6.2 * s, 0, TAU); ctx.fill();
    ctx.fillStyle = C.leafLt; ctx.beginPath(); ctx.arc(x - 1.6 * s, y - 9.4 * s, 3.4 * s, 0, TAU); ctx.fill();
    if (flowers) {
      var fc = ['#f2f0e6', '#e56a7c', '#f3d76a'];
      for (var i = 0; i < 4; i++) {
        ctx.fillStyle = fc[i % 3]; ctx.beginPath(); ctx.arc(x + (iso.hash(i, 2) - 0.5) * 12 * s, y - (3 + iso.hash(i, 7) * 8) * s, 1.4 * s, 0, TAU); ctx.fill();
      }
    }
  }

  function fenceRun(pts, hgt, col) {
    hgt = hgt || 10;
    var c = col || '#8a6238', i, j;
    ctx.lineCap = 'round';
    for (i = 0; i < pts.length - 1; i++) {
      var a = pts[i], b = pts[i + 1], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) * 2.2));
      for (j = 0; j <= n; j++) {
        var f = j / n, q = T.P(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, 0);
        ctx.strokeStyle = '#5e4022'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(q[0], q[1]); ctx.lineTo(q[0], q[1] - hgt); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,225,170,.35)'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(q[0] - 0.6, q[1] - 1); ctx.lineTo(q[0] - 0.6, q[1] - hgt + 1); ctx.stroke();
      }
      var p0 = T.P(a[0], a[1], 0), p1 = T.P(b[0], b[1], 0);
      ctx.strokeStyle = c; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(p0[0], p0[1] - hgt * 0.75); ctx.lineTo(p1[0], p1[1] - hgt * 0.75);
      ctx.moveTo(p0[0], p0[1] - hgt * 0.36); ctx.lineTo(p1[0], p1[1] - hgt * 0.36); ctx.stroke();
    }
    ctx.lineCap = 'butt';
  }

  function washLine(x0, y0, x1, y1, hgt, col) {
    hgt = hgt || 17;
    var a = T.P(x0, y0, 0), b = T.P(x1, y1, 0), i;
    ctx.strokeStyle = '#5e4022'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(a[0], a[1] - hgt); ctx.moveTo(b[0], b[1]); ctx.lineTo(b[0], b[1] - hgt); ctx.stroke();
    ctx.strokeStyle = 'rgba(60,44,26,.85)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(a[0], a[1] - hgt + 1); ctx.quadraticCurveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - hgt + 4, b[0], b[1] - hgt + 1); ctx.stroke();
    var cols = ['#f4efe2', col ? col.main : '#b3282d', '#e9dcbc', col ? col.trim : '#e2b743'];
    for (i = 0; i < 4; i++) {
      var f = 0.2 + i * 0.2, sag = Math.sin(f * Math.PI) * 1.4;
      var cx = a[0] + (b[0] - a[0]) * f, cy = a[1] + (b[1] - a[1]) * f - hgt + 1 + sag;
      var w = 5.5, h = 8 + (i % 2) * 2.5;
      ctx.fillStyle = cols[i];
      ctx.beginPath(); ctx.moveTo(cx - w / 2, cy); ctx.lineTo(cx + w / 2, cy); ctx.lineTo(cx + w / 2 + 0.8, cy + h); ctx.lineTo(cx - w / 2 - 0.6, cy + h); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(60,44,26,.5)'; ctx.lineWidth = 0.7; ctx.stroke();
    }
  }

  function logStack(lx, ly, n, rows, s) {
    s = s || 1;
    groundShadow(T.P(lx + n * 0.07 * s, ly, 0), 12 * s, 5 * s);
    for (var r = 0; r < rows; r++) for (var k = 0; k < n - r; k++) {
      var p = T.P(lx + (k + r * 0.5) * 0.14 * s, ly, 6 * s + r * 10.4 * s);
      ctx.fillStyle = '#8a6a44'; ctx.beginPath(); ctx.ellipse(p[0], p[1], 5.8 * s, 5.6 * s, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#c99356'; ctx.beginPath(); ctx.ellipse(p[0], p[1], 4.6 * s, 4.5 * s, 0, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#4b2f1c'; ctx.lineWidth = 1; ctx.stroke();
      ctx.fillStyle = '#ecd09a'; ctx.beginPath(); ctx.ellipse(p[0], p[1], 2.6 * s, 2.5 * s, 0, 0, TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(120,84,40,.6)'; ctx.lineWidth = 0.7; ctx.beginPath(); ctx.ellipse(p[0], p[1], 1.2 * s, 1.1 * s, 0, 0, TAU); ctx.stroke();
    }
  }

  function plankStack(lx, ly, z0, n, s) {
    s = s || 1;
    for (var i = 0; i < n; i++) {
      var z = z0 + i * 2.6 * s, c = i % 2 ? '#d9b47c' : '#e9c98f';
      T.box(lx + (i % 2 ? 0.03 : 0), ly, 0.56 * s, 0.2 * s, z, z + 2.6 * s, c, '#96693a', '#b88a54', 'rgba(60,38,16,.5)');
    }
  }

  function logAt(lx, ly, len, z0, dir) {
    // a log lying on the ground: along x (dir 1) or along y (dir 0)
    var lw = dir ? len : 0.16, lh = dir ? 0.16 : len;
    T.box(lx, ly, lw, lh, z0, z0 + 5.5, '#c08a4e', '#7a5229', '#96683a', 'rgba(50,30,12,.55)');
    var e = T.P(lx + lw, ly + lh / 2, z0 + 2.6);
    ctx.fillStyle = '#ecd09a'; ctx.beginPath(); ctx.ellipse(e[0], e[1], 2.6, 2.9, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#4b2f1c'; ctx.lineWidth = 0.9; ctx.stroke();
  }

  function cartAt(lx, ly, z0, s, col, load) {
    s = s || 1;
    var p = T.P(lx, ly, z0), x = p[0], y = p[1];
    groundShadow(p, 15 * s, 6 * s);
    // bed
    ctx.fillStyle = '#a37440'; ctx.beginPath(); ctx.moveTo(x - 12 * s, y - 14 * s); ctx.lineTo(x + 10 * s, y - 14 * s); ctx.lineTo(x + 12 * s, y - 6 * s); ctx.lineTo(x - 10 * s, y - 6 * s); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#4f3418'; ctx.lineWidth = 1.1; ctx.stroke();
    if (load === 'hay') { ctx.fillStyle = C.straw; ctx.beginPath(); ctx.ellipse(x, y - 15 * s, 10 * s, 5 * s, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = '#8a6a2a'; ctx.stroke(); }
    else if (load === 'sacks') { ctx.fillStyle = C.sack; ctx.beginPath(); ctx.ellipse(x - 3 * s, y - 15 * s, 5 * s, 4.4 * s, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(x + 5 * s, y - 15 * s, 5 * s, 4.2 * s, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = '#8f7a54'; ctx.stroke(); }
    else if (load === 'goods') { var gc = ['#c9823a', '#b3282d', '#7d9a3d', '#e3b43f']; for (var i = 0; i < 4; i++) { ctx.fillStyle = gc[i]; ctx.beginPath(); ctx.arc(x - 7 * s + i * 4.6 * s, y - 15 * s, 2.8 * s, 0, TAU); ctx.fill(); } }
    // wheel
    ctx.fillStyle = '#6b4a28'; ctx.beginPath(); ctx.arc(x - 2 * s, y - 4 * s, 6.4 * s, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#3c2713'; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.fillStyle = '#c9a35a'; ctx.beginPath(); ctx.arc(x - 2 * s, y - 4 * s, 2 * s, 0, TAU); ctx.fill();
    // handle
    ctx.strokeStyle = '#6b4a28'; ctx.lineWidth = 2.2; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x + 10 * s, y - 12 * s); ctx.lineTo(x + 19 * s, y - 10 * s); ctx.stroke();
    if (col) { ctx.fillStyle = col.trim; ctx.beginPath(); ctx.arc(x - 8 * s, y - 13 * s, 2.4 * s, 0, TAU); ctx.fill(); }
    ctx.lineCap = 'butt';
  }

  function wellAt(lx, ly, z0, s) {
    s = s || 1;
    var p = T.P(lx, ly, z0), x = p[0], y = p[1];
    groundShadow(p, 12 * s, 5.5 * s);
    ctx.fillStyle = C.stone2L; ctx.beginPath(); ctx.ellipse(x, y - 3 * s, 10 * s, 5.6 * s, 0, 0, Math.PI); ctx.lineTo(x + 10 * s, y - 9 * s); ctx.lineTo(x - 10 * s, y - 9 * s); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#5c5444'; ctx.lineWidth = 1; ctx.stroke();
    ctx.fillStyle = C.stoneT; ctx.beginPath(); ctx.ellipse(x, y - 9 * s, 10 * s, 4.6 * s, 0, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#2e5b72'; ctx.beginPath(); ctx.ellipse(x, y - 9 * s, 6.6 * s, 2.9 * s, 0, 0, TAU); ctx.fill();
    // little roof on two posts
    ctx.strokeStyle = '#5e4022'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - 8 * s, y - 12 * s); ctx.lineTo(x - 8 * s, y - 27 * s); ctx.moveTo(x + 8 * s, y - 12 * s); ctx.lineTo(x + 8 * s, y - 27 * s); ctx.stroke();
    ctx.fillStyle = '#b85a3c'; ctx.beginPath(); ctx.moveTo(x - 12 * s, y - 26 * s); ctx.lineTo(x, y - 34 * s); ctx.lineTo(x + 12 * s, y - 26 * s); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#5e2c1a'; ctx.lineWidth = 1; ctx.stroke();
  }

  function pumpkinAt(lx, ly, z0, s) {
    s = s || 1;
    var p = T.P(lx, ly, z0); groundShadow(p, 5 * s, 2.2 * s);
    ctx.fillStyle = '#e08a2a'; ctx.beginPath(); ctx.ellipse(p[0], p[1] - 3.4 * s, 4.4 * s, 3.8 * s, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#8a4a12'; ctx.lineWidth = 0.9; ctx.stroke();
    ctx.strokeStyle = 'rgba(120,60,10,.6)'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(p[0] - 1.4 * s, p[1] - 7 * s); ctx.quadraticCurveTo(p[0] - 2 * s, p[1] - 3.4 * s, p[0] - 1.4 * s, p[1] - 0.4 * s); ctx.moveTo(p[0] + 1.4 * s, p[1] - 7 * s); ctx.quadraticCurveTo(p[0] + 2 * s, p[1] - 3.4 * s, p[0] + 1.4 * s, p[1] - 0.4 * s); ctx.stroke();
    ctx.fillStyle = '#4d7d3b'; ctx.fillRect(p[0] - 0.7 * s, p[1] - 8.4 * s, 1.4 * s, 2 * s);
  }

  // Hanging cloth banner painted on a wall face (static).
  function wallBanner(side, lx, ly, lw, lh, u0, u1, zTop, hgt, col) {
    var du = u1 - u0, um = (u0 + u1) / 2, zBot = zTop - hgt;
    T.face(side, lx, ly, lw, lh, u0, u1, zBot, zTop, col.main, 'rgba(24,14,6,.75)', 0.9);
    // swallowtail notch
    T.poly(side === 'R'
      ? [[lx + lw, ly + um * lh, zBot], [lx + lw, ly + (u1 + du * 0.1) * lh, zBot], [lx + lw, ly + um * lh, zBot + hgt * 0.22]]
      : [[lx + um * lw, ly + lh, zBot], [lx + (u1 + du * 0.1) * lw, ly + lh, zBot], [lx + um * lw, ly + lh, zBot + hgt * 0.22]], 'rgba(0,0,0,0)', null);
    T.face(side, lx, ly, lw, lh, u0, u1, zTop - hgt * 0.16, zTop - hgt * 0.06, col.trim);
    T.face(side, lx, ly, lw, lh, u0, u1, zTop - 1.6, zTop, C.iron);
    var cp = T.fpt(side, lx, ly, lw, lh, um, zTop - hgt * 0.5);
    ctx.fillStyle = col.trim; ctx.beginPath(); ctx.arc(cp[0], cp[1], Math.max(2.4, hgt * 0.14), 0, TAU); ctx.fill();
    ctx.fillStyle = col.dark; ctx.beginPath(); ctx.arc(cp[0], cp[1], Math.max(1.1, hgt * 0.06), 0, TAU); ctx.fill();
  }

  BAn.TOP = TOP; BAn.T = T; BAn.C = C;
  BAn.PAINT = BAn.PAINT || {}; BAn.DMG = BAn.DMG || {}; BAn.FX = BAn.FX || {};
  BAn.courses = courses; BAn.quoins = quoins; BAn.timberWall = timberWall; BAn.win = win; BAn.door = door;
  BAn.tilesX = tilesX; BAn.tilesY = tilesY; BAn.ridgeX = ridgeX; BAn.ridgeY = ridgeY; BAn.thatchX = thatchX; BAn.chimney = chimney;
  BAn.groundShadow = groundShadow; BAn.barrelAt = barrelAt; BAn.sackAt = sackAt; BAn.crateAt = crateAt; BAn.haystackAt = haystackAt;
  BAn.bushAt = bushAt; BAn.fenceRun = fenceRun; BAn.washLine = washLine; BAn.logStack = logStack; BAn.plankStack = plankStack; BAn.logAt = logAt;
  BAn.cartAt = cartAt; BAn.wellAt = wellAt; BAn.pumpkinAt = pumpkinAt; BAn.wallBanner = wallBanner;
})(window.CC = window.CC || {});
