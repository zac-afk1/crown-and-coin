/* Crown & Coin - render.js
 * Owner: the canvas 2D map core in the angled (2:1 isometric) view: the cached
 * terrain picture, the camera, and all pointer / touch / keyboard input on the
 * map (including the angled hit-testing used to pick units, buildings and
 * tiles). Building art lives in js/render_buildings.js, unit art in
 * js/render_units.js and the projection helpers in js/art_iso.js.
 * Reads CC.game.state and calls CC.game.* commands. No DOM UI.
 */
(function (CC) {
  'use strict';

  var canvas, ctx, dpr = 1, vw = 0, vh = 0;
  var game = null;
  var iso = CC.iso;
  var HW = iso.HW, HH = iso.HH;
  var cam = { x: 1300, y: 900, zoom: 0.64 };     // centre of the view, in base pixels
  var VIEW_Y = 0.5;                               // camera centre height as a share of the screen
  var ZMIN = 0.34, ZMAX = 1.6;
  var markers = [];
  var pointers = {}, pinch = null, drag = null, boxRect = null, inputBox = null;
  var T = CC.T, B = CC.BUILDINGS;
  var TAU = Math.PI * 2;

  // terrain cache (the ground is painted once into an offscreen canvas)
  var tcan = null, tctx = null, tWorld = null, tKey = -1, tBuilds = 0;

  // ---------- small helpers ----------
  function hash(x, y) {
    var h = (x * 374761393 + y * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function sideCiv(state, side) { return CC.getCiv(side === 'player' ? state.civId : state.rivalCivId); }
  function sideColor(side) { return side === 'player' ? '#2f7fd0' : '#c53a30'; }
  function sideDark(side) { return side === 'player' ? '#173f68' : '#6d1c15'; }

  function resize() {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    vw = Math.max(280, window.innerWidth); vh = Math.max(360, window.innerHeight);
    canvas.width = Math.round(vw * dpr); canvas.height = Math.round(vh * dpr);
    canvas.style.width = vw + 'px'; canvas.style.height = vh + 'px';
  }

  function ensureWorld() {
    var w = game && game.state && game.state.world;
    if (!w) return null;
    if (CC.world.ensureElev) CC.world.ensureElev(w);
    if (iso.cw === 0 || w !== iso._w || w.w !== iso._ww) {
      iso.configure(w.w, w.h);
      iso._w = w; iso._ww = w.w;
    }
    return w;
  }

  // camera <-> screen
  function screenX(bx) { return (bx - cam.x) * cam.zoom + vw / 2; }
  function screenY(by) { return (by - cam.y) * cam.zoom + vh * VIEW_Y; }
  function baseX(sx) { return (sx - vw / 2) / cam.zoom + cam.x; }
  function baseY(sy) { return (sy - vh * VIEW_Y) / cam.zoom + cam.y; }

  function clampCam() {
    var w = ensureWorld();
    if (!w) return;
    cam.zoom = Math.max(ZMIN, Math.min(ZMAX, cam.zoom));
    var hw = vw / 2 / cam.zoom, hTop = vh * VIEW_Y / cam.zoom, hBot = vh * (1 - VIEW_Y) / cam.zoom;
    var minX = iso.ox - w.h * HW, maxX = iso.ox + w.w * HW;
    var minY = iso.oy - 64, maxY = iso.oy + (w.w + w.h) * HH;
    if (maxX - minX < hw * 2) cam.x = (minX + maxX) / 2;
    else cam.x = Math.max(minX + hw, Math.min(maxX - hw, cam.x));
    if (maxY - minY < hTop + hBot) cam.y = (minY + maxY) / 2;
    else cam.y = Math.max(minY + hTop, Math.min(maxY - hBot, cam.y));
  }

  // Centre the camera on a tile-space point (e.g. a building centre).
  function centerOn(tx, ty) {
    var w = ensureWorld();
    if (!w) return;
    var e = CC.world.elevAt(w, tx, ty);
    cam.x = iso.bx(tx, ty);
    cam.y = iso.by(tx, ty, e);
    clampCam();
  }

  function centerOnBase(bx, by) {
    cam.x = bx; cam.y = by;
    clampCam();
  }

  function resetCamera(state, tx, ty) {
    ensureWorld();
    cam.zoom = vw < 700 ? 0.62 : 0.95;
    centerOn(tx, ty === undefined ? (CC.LAYOUT.player.tc.y + 2.0) : ty);
  }

  // tile-space point -> screen pixels
  function worldToScreen(tx, ty) {
    var w = ensureWorld();
    if (!w) return { x: 0, y: 0 };
    var e = CC.world.elevAt(w, tx, ty);
    return { x: screenX(iso.bx(tx, ty)), y: screenY(iso.by(tx, ty, e)) };
  }

  // screen pixels -> tile coordinates, taking the tile height into account
  function screenToWorld(sx, sy) {
    var w = ensureWorld();
    if (!w) return { x: 0, y: 0 };
    var bx = baseX(sx) - iso.ox, by = baseY(sy) - iso.oy;
    var t0 = iso.toTile(bx, by, 0);
    var x0 = Math.floor(t0.x), y0 = Math.floor(t0.y);
    var best = null, bE = -1, bS = -1e9, dx, dy, tx, ty;
    for (dy = -2; dy <= 2; dy++) for (dx = -2; dx <= 2; dx++) {
      tx = x0 + dx; ty = y0 + dy;
      if (tx < 0 || ty < 0 || tx >= w.w || ty >= w.h) continue;
      var e = w.elev[ty * w.w + tx];
      var cx = iso.bx(tx + 0.5, ty + 0.5) - iso.ox, cy = iso.by(tx + 0.5, ty + 0.5, e) - iso.oy;
      if (Math.abs(bx - cx) / HW + Math.abs(by - cy) / HH <= 1.0) {
        if (e > bE || (e === bE && tx + ty > bS)) { bE = e; bS = tx + ty; best = { tx: tx, ty: ty, e: e }; }
      }
    }
    var z = best ? best.e : 0;
    var t = iso.toTile(bx, by, z);
    return { x: Math.max(0, Math.min(w.w, t.x)), y: Math.max(0, Math.min(w.h, t.y)) };
  }

  // ============================================================ TERRAIN CACHE
  var PAL = {
    grassTop: ['#7fa25a', '#789c54', '#86a85f'],
    forestTop: '#6f9350',
    grassL: '#4f7038', grassR: '#648848',
    earthL: '#6d5a3c', earthR: '#87714c',
    sandTop: ['#e3cf9c', '#dcc691'],
    sandL: '#b79f70', sandR: '#cdb684',
    stoneTop: ['#8f8e84', '#86857c'],
    stoneL: '#5f5e57', stoneR: '#74736b',
    waterTop: ['#4a8cb4', '#4586ae'],
    road: ['#c7a56f', '#be9b64'],
    bridgeTop: '#b08050', bridgeL: '#6b4a2a', bridgeR: '#8a6238'
  };

  function terrainKey(w) {
    var tiles = w.tiles, s = 0, i;
    for (i = 0; i < tiles.length; i++) s = (Math.imul(s, 31) + tiles[i] + i) | 0;
    return s;
  }

  function ensureTerrain(state) {
    var w = state.world;
    ensureWorld();
    if (tcan && tWorld === w && tKey === terrainKey(w)) return;
    tWorld = w; tKey = terrainKey(w);
    if (!tcan) { tcan = document.createElement('canvas'); }
    tcan.width = iso.cw; tcan.height = iso.ch;
    tctx = tcan.getContext('2d');
    buildTerrain(w);
    tBuilds++;
  }

  // Paint every tile (top face + visible side faces) in depth order into the cache.
  function buildTerrain(w) {
    var c = tctx, W = w.w, H = w.h, tiles = w.tiles, elev = w.elev, i, x, y, d;
    // deep water everywhere around the island
    c.fillStyle = '#2f5f7d';
    c.fillRect(0, 0, iso.cw, iso.ch);
    c.lineJoin = 'round';
    for (d = 0; d < W + H - 1; d++) {
      var xa = Math.max(0, d - (H - 1)), xb = Math.min(W - 1, d);
      for (x = xa; x <= xb; x++) {
        y = d - x;
        i = y * W + x;
        drawTile(c, w, x, y, i, tiles[i], elev[i]);
      }
    }
  }

  // Elevation of the neighbour across a tile edge; outside the map counts as deep water (0).
  function nElev(w, x, y) {
    if (x < 0 || y < 0 || x >= w.w || y >= w.h) return 0;
    return w.elev[y * w.w + x];
  }

  function drawTile(c, w, x, y, i, t, e) {
    var h = hash(x, y), h2 = hash(x * 3 + 1, y * 5 + 2);
    var eR = nElev(w, x + 1, y), eL = nElev(w, x, y + 1);
    var A = [x, y], Bp = [x + 1, y], Cp = [x + 1, y + 1], Dp = [x, y + 1];
    function P(p, z) { return [iso.bx(p[0], p[1]), iso.by(p[0], p[1], z)]; }
    var top, cL, cR, isWater = (t === T.WATER);
    if (t === T.GRASS || t === T.FOREST || t === T.ROAD) {
      top = t === T.FOREST ? PAL.forestTop : PAL.grassTop[h < 0.34 ? 0 : (h < 0.67 ? 1 : 2)];
      cL = PAL.grassL; cR = PAL.grassR;
    } else if (t === T.SAND) {
      top = PAL.sandTop[h < 0.5 ? 0 : 1]; cL = PAL.sandL; cR = PAL.sandR;
    } else if (t === T.STONE) {
      top = PAL.stoneTop[h < 0.5 ? 0 : 1]; cL = PAL.stoneL; cR = PAL.stoneR;
    } else if (t === T.WATER) {
      top = PAL.waterTop[h < 0.5 ? 0 : 1];
    } else if (t === T.BRIDGE) {
      top = PAL.bridgeTop; cL = PAL.bridgeL; cR = PAL.bridgeR;
    }

    // --- side faces (only where this tile stands above its neighbour)
    if (!isWater) {
      if (e > eL) {
        var big = (e - eL) > 8;
        var fillL = big ? PAL.earthL : cL;
        c.fillStyle = fillL;
        c.beginPath(); c.moveTo(P(Dp, e)[0], P(Dp, e)[1]); c.lineTo(P(Cp, e)[0], P(Cp, e)[1]);
        c.lineTo(P(Cp, eL)[0], P(Cp, eL)[1]); c.lineTo(P(Dp, eL)[0], P(Dp, eL)[1]); c.closePath(); c.fill();
        // grass lip on top of earth banks
        if (big && (t === T.GRASS || t === T.FOREST || t === T.ROAD)) {
          c.fillStyle = PAL.grassL;
          var D0 = P(Dp, e), C0 = P(Cp, e);
          c.beginPath(); c.moveTo(D0[0], D0[1]); c.lineTo(C0[0], C0[1]); c.lineTo(C0[0], C0[1] + 3); c.lineTo(D0[0], D0[1] + 3); c.closePath(); c.fill();
        }
      }
      if (e > eR) {
        var bigR = (e - eR) > 8;
        c.fillStyle = bigR ? PAL.earthR : cR;
        c.beginPath(); c.moveTo(P(Bp, e)[0], P(Bp, e)[1]); c.lineTo(P(Cp, e)[0], P(Cp, e)[1]);
        c.lineTo(P(Cp, eR)[0], P(Cp, eR)[1]); c.lineTo(P(Bp, eR)[0], P(Bp, eR)[1]); c.closePath(); c.fill();
        if (bigR && (t === T.GRASS || t === T.FOREST || t === T.ROAD)) {
          c.fillStyle = PAL.grassR;
          var B0 = P(Bp, e), C1 = P(Cp, e);
          c.beginPath(); c.moveTo(B0[0], B0[1]); c.lineTo(C1[0], C1[1]); c.lineTo(C1[0], C1[1] + 3); c.lineTo(B0[0], B0[1] + 3); c.closePath(); c.fill();
        }
      }
    }

    // --- top face
    var a = P(A, e), b = P(Bp, e), cc = P(Cp, e), dd = P(Dp, e);
    c.fillStyle = top;
    c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.lineTo(cc[0], cc[1]); c.lineTo(dd[0], dd[1]); c.closePath();
    c.fill();
    c.strokeStyle = top; c.lineWidth = 1; c.stroke();      // hides seams between neighbours

    // --- surface detail
    if (t === T.GRASS) {
      if (h2 > 0.80) {          // grass tufts
        var tx = iso.bx(x + 0.3 + h * 0.4, y + 0.55) , ty = iso.by(x + 0.3 + h * 0.4, y + 0.55, e);
        c.strokeStyle = 'rgba(70,105,55,.6)'; c.lineWidth = 1.1; c.beginPath();
        c.moveTo(tx - 3, ty); c.lineTo(tx - 4.5, ty - 4); c.moveTo(tx, ty + 0.6); c.lineTo(tx + 0.5, ty - 5); c.moveTo(tx + 3, ty); c.lineTo(tx + 4.5, ty - 4); c.stroke();
      } else if (h < 0.07) {    // wild flowers
        var fx = iso.bx(x + 0.35 + h * 5, y + 0.5 + h2 * 0.2), fy = iso.by(x + 0.35 + h * 5, y + 0.5 + h2 * 0.2, e);
        c.fillStyle = h < 0.035 ? '#f5e9b0' : '#e9b6b0';
        c.beginPath(); c.arc(fx, fy, 1.6, 0, TAU); c.fill();
      }
    } else if (t === T.ROAD) {
      // dirt strip on the grass
      var mx = (a[0] + cc[0]) / 2, my = (a[1] + cc[1]) / 2, k = 1.03;
      c.fillStyle = PAL.road[h < 0.5 ? 0 : 1];
      c.beginPath();
      c.moveTo(mx + (a[0] - mx) * k, my + (a[1] - my) * k);
      c.lineTo(mx + (b[0] - mx) * k, my + (b[1] - my) * k);
      c.lineTo(mx + (cc[0] - mx) * k, my + (cc[1] - my) * k);
      c.lineTo(mx + (dd[0] - mx) * k, my + (dd[1] - my) * k);
      c.closePath(); c.fill();
      c.strokeStyle = 'rgba(110,80,40,.35)'; c.lineWidth = 1; c.stroke();
      c.fillStyle = 'rgba(120,90,55,.45)';
      c.beginPath(); c.arc(mx - 8 + h * 14, my - 3 + h2 * 6, 1.6, 0, TAU); c.fill();
      c.beginPath(); c.arc(mx + 9 - h * 12, my + 2 + h * 3, 1.3, 0, TAU); c.fill();
    } else if (t === T.SAND) {
      c.fillStyle = 'rgba(150,120,70,.4)';
      c.beginPath(); c.arc(a[0] * 0.35 + cc[0] * 0.65 - 6 + h * 10, a[1] * 0.4 + cc[1] * 0.6 + h2 * 4, 1.4, 0, TAU); c.fill();
      c.beginPath(); c.arc(a[0] * 0.55 + cc[0] * 0.45 + 8 - h * 8, a[1] * 0.5 + cc[1] * 0.5 + 5, 1.6, 0, TAU); c.fill();
    } else if (t === T.WATER) {
      // small wave arcs
      c.strokeStyle = 'rgba(225,242,252,.34)'; c.lineWidth = 1.4; c.lineCap = 'round';
      for (var k2 = 0; k2 < 2; k2++) {
        var wxp = iso.bx(x + 0.25 + hash(x * 3 + k2, y * 5 + 1) * 0.5, y + 0.3 + hash(x * 5 + 2, y * 3 + k2) * 0.45);
        var wyp = iso.by(x + 0.25 + hash(x * 3 + k2, y * 5 + 1) * 0.5, y + 0.3 + hash(x * 5 + 2, y * 3 + k2) * 0.45, e);
        c.beginPath(); c.moveTo(wxp - 6, wyp); c.quadraticCurveTo(wxp, wyp - 3.2, wxp + 6, wyp); c.stroke();
      }
      c.lineCap = 'butt';
      // foam along the shore
      c.strokeStyle = 'rgba(240,248,250,.6)'; c.lineWidth = 1.8;
      var nb = [[x - 1, y, dd, a], [x + 1, y, b, cc], [x, y - 1, a, b], [x, y + 1, cc, dd]];
      for (var q = 0; q < 4; q++) {
        var nn = nb[q][0], ny = nb[q][1];
        if (nn < 0 || ny < 0 || nn >= w.w || ny >= w.h) continue;
        var nt = w.tiles[ny * w.w + nn];
        if (nt !== T.WATER && nt !== T.BRIDGE) {
          c.beginPath(); c.moveTo(nb[q][2][0], nb[q][2][1]); c.lineTo(nb[q][3][0], nb[q][3][1]); c.stroke();
        }
      }
    } else if (t === T.BRIDGE) {
      // plank deck + rails on the two front edges
      c.strokeStyle = 'rgba(70,45,22,.55)'; c.lineWidth = 1.1;
      for (var p = 1; p < 4; p++) {
        var f = p / 4;
        c.beginPath();
        c.moveTo(a[0] + (dd[0] - a[0]) * f, a[1] + (dd[1] - a[1]) * f);
        c.lineTo(b[0] + (cc[0] - b[0]) * f, b[1] + (cc[1] - b[1]) * f);
        c.stroke();
      }
      c.strokeStyle = '#5b3d22'; c.lineWidth = 2.4; c.lineCap = 'round';
      c.beginPath(); c.moveTo(b[0] * 0.85 + cc[0] * 0.15, b[1] * 0.85 + cc[1] * 0.15 - 1); c.lineTo(cc[0], cc[1] - 1); c.stroke();
      c.beginPath(); c.moveTo(dd[0] * 0.85 + cc[0] * 0.15, dd[1] * 0.85 + cc[1] * 0.15 - 1); c.lineTo(cc[0], cc[1] - 1); c.stroke();
      c.lineCap = 'butt';
      c.fillStyle = '#6b4a2a';
      c.beginPath(); c.arc(cc[0], cc[1] - 2, 2.6, 0, TAU); c.fill();
    } else if (t === T.FOREST) {
      c.fillStyle = 'rgba(40,66,28,.35)';
      c.beginPath(); c.ellipse((a[0] + cc[0]) / 2, (a[1] + cc[1]) / 2, 16, 8, 0, 0, TAU); c.fill();
    } else if (t === T.STONE) {
      c.fillStyle = 'rgba(70,70,62,.35)';
      c.beginPath(); c.ellipse((a[0] + cc[0]) / 2, (a[1] + cc[1]) / 2 + 1, 15, 7, 0, 0, TAU); c.fill();
    }
  }

  // ============================================================ FRAME
  function frame() {
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (!game || !game.state || game.mode === 'title') {
      ctx.fillStyle = '#2a1b0e'; ctx.fillRect(0, 0, vw, vh);
      return;
    }
    var state = game.state;
    ensureWorld();
    ensureTerrain(state);
    // backdrop: deep sea around the island
    ctx.fillStyle = '#2f5f7d';
    ctx.fillRect(0, 0, vw, vh);
    // camera transform: base pixels -> screen pixels
    ctx.save();
    ctx.translate(vw / 2, vh * VIEW_Y);
    ctx.scale(cam.zoom, cam.zoom);
    ctx.translate(-cam.x, -cam.y);
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(tcan, 0, 0);
    CC.art.drawScene(state);
    ctx.restore();
    // selection box in screen space
    if (boxRect) {
      var x0 = Math.min(boxRect.x0, boxRect.x1), y0 = Math.min(boxRect.y0, boxRect.y1);
      var w = Math.abs(boxRect.x1 - boxRect.x0), h = Math.abs(boxRect.y1 - boxRect.y0);
      ctx.fillStyle = 'rgba(255,226,140,.16)'; ctx.fillRect(x0, y0, w, h);
      ctx.strokeStyle = 'rgba(255,226,140,.9)'; ctx.lineWidth = 1.5; ctx.setLineDash([6, 4]); ctx.strokeRect(x0, y0, w, h); ctx.setLineDash([]);
    }
  }

  // ============================================================ HIT-TESTING
  // Screen-space pick: units first (their upright bodies), then buildings (footprint + height), then the tile.
  function pickUnit(st, bx, by) {
    var best = null, bestD = 1e9;
    for (var i = 0; i < st.units.length; i++) {
      var u = st.units[i];
      if (u.dead) continue;
      var e = CC.world.elevAt(st.world, u.x, u.y);
      var fx = iso.bx(u.x, u.y), fy = iso.by(u.x, u.y, e);
      var s = CC.unitStatsCached(u.civ, u.role);
      var hgt = s.cavalry ? 52 : (s.siege ? 46 : 42);
      var dx = bx - fx, dy = by - fy;
      if (Math.abs(dx) < 20 && dy < 8 && dy > -hgt) {
        var d = Math.abs(dx) * 1.2 + Math.abs(dy + 14);
        if (d < bestD) { bestD = d; best = u; }
      }
    }
    return best;
  }

  // point inside polygon (array of [x, y])
  function inPoly(px, py, pts) {
    var inside = false;
    for (var i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      var xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) inside = !inside;
    }
    return inside;
  }

  // A building is picked by its upright silhouette: the footprint diamond swept upward by its height.
  function pickBuilding(st, bx, by) {
    var best = null, bestD = -1e9, topFn = CC.art.buildingTop || function () { return 50; };
    for (var i = 0; i < st.buildings.length; i++) {
      var b = st.buildings[i];
      if (b.hp <= 0) continue;
      var e = CC.world.elevAt(st.world, b.x + b.w / 2, b.y + b.h / 2);
      var H = topFn(b.type);
      var A = [iso.bx(b.x, b.y), iso.by(b.x, b.y, e)];
      var B = [iso.bx(b.x + b.w, b.y), iso.by(b.x + b.w, b.y, e)];
      var C = [iso.bx(b.x + b.w, b.y + b.h), iso.by(b.x + b.w, b.y + b.h, e) + 2];
      var D = [iso.bx(b.x, b.y + b.h), iso.by(b.x, b.y + b.h, e)];
      var hex = [[B[0], B[1] - H], [A[0], A[1] - H], [D[0], D[1] - H], D, C, B];
      if (inPoly(bx, by, hex)) {
        var depth = b.x + b.y + (b.w + b.h) / 2;
        if (depth > bestD) { bestD = depth; best = b; }
      }
    }
    return best;
  }

  function pickAndTap(sx, sy, shift) {
    var st = game.state;
    if (!st) return;
    if (game.build) {
      var t = screenToWorld(sx, sy);
      game.handleTap(t.x, t.y, shift);
      return;
    }
    var bx = baseX(sx), by = baseY(sy);
    var u = pickUnit(st, bx, by);
    if (u) { game.handleTap(u.x, u.y, shift); return; }
    var b = pickBuilding(st, bx, by);
    if (b) { game.handleTap(b.x + b.w / 2, b.y + b.h / 2, shift); return; }
    var p = screenToWorld(sx, sy);
    game.handleTap(p.x, p.y, shift);
  }

  // ============================================================ INPUT
  function localPointer(e) { return { x: e.clientX, y: e.clientY }; }

  function onDown(e) {
    if (!game || game.mode !== 'playing') return;
    if (e.button !== undefined && e.pointerType === 'mouse' && e.button !== 0) return;
    try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    var p = localPointer(e);
    pointers[e.pointerId] = { x: p.x, y: p.y };
    if (Object.keys(pointers).length === 2) {
      var ids = Object.keys(pointers), a = pointers[ids[0]], b = pointers[ids[1]];
      var mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      pinch = { d0: Math.max(10, Math.hypot(a.x - b.x, a.y - b.y)), z0: cam.zoom, wx: baseX(mid.x), wy: baseY(mid.y) };
      drag = null; boxRect = null; inputBox = null;
      return;
    }
    if (Object.keys(pointers).length > 2) return;
    var w = screenToWorld(p.x, p.y);
    var mode = 'pan';
    if (!game.build && e.pointerType === 'mouse') {
      var own = CC.battle.unitAt(game.state, w.x, w.y, 'player', 0.95);
      if (own || e.shiftKey) mode = 'box';
    }
    drag = { id: e.pointerId, sx: p.x, sy: p.y, lx: p.x, ly: p.y, moved: false, mode: mode, t: performance.now(), shift: !!e.shiftKey };
  }

  function onMove(e) {
    if (!drag && !pinch) return;
    var p = localPointer(e);
    if (pointers[e.pointerId]) { pointers[e.pointerId].x = p.x; pointers[e.pointerId].y = p.y; }
    if (pinch && Object.keys(pointers).length >= 2) {
      var ids = Object.keys(pointers), a = pointers[ids[0]], b = pointers[ids[1]];
      var d = Math.max(10, Math.hypot(a.x - b.x, a.y - b.y));
      var mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      cam.zoom = Math.max(ZMIN, Math.min(ZMAX, pinch.z0 * d / pinch.d0));
      cam.x = pinch.wx - (mid.x - vw / 2) / cam.zoom;
      cam.y = pinch.wy - (mid.y - vh * VIEW_Y) / cam.zoom;
      clampCam();
      return;
    }
    if (!drag || drag.id !== e.pointerId) return;
    var dx = p.x - drag.lx, dy = p.y - drag.ly;
    drag.lx = p.x; drag.ly = p.y;
    if (!drag.moved && Math.hypot(p.x - drag.sx, p.y - drag.sy) > 8) drag.moved = true;
    if (!drag.moved) return;
    if (drag.mode === 'pan') {
      cam.x -= dx / cam.zoom; cam.y -= dy / cam.zoom; clampCam();
    } else {
      inputBox = { x0: drag.sx, y0: drag.sy, x1: p.x, y1: p.y };
      boxRect = inputBox;
    }
  }

  function endPointer(e, cancelled) {
    var p = localPointer(e);
    delete pointers[e.pointerId];
    if (pinch) {
      if (Object.keys(pointers).length < 2) { pinch = null; drag = null; boxRect = null; inputBox = null; }
      return;
    }
    if (!drag || drag.id !== e.pointerId) return;
    var dr = drag; drag = null;
    if (dr.moved && dr.mode === 'box' && inputBox && !cancelled) {
      // tile-space box that covers the screen rectangle
      var c1 = screenToWorld(Math.min(inputBox.x0, inputBox.x1), Math.min(inputBox.y0, inputBox.y1));
      var c2 = screenToWorld(Math.max(inputBox.x0, inputBox.x1), Math.min(inputBox.y0, inputBox.y1));
      var c3 = screenToWorld(Math.min(inputBox.x0, inputBox.x1), Math.max(inputBox.y0, inputBox.y1));
      var c4 = screenToWorld(Math.max(inputBox.x0, inputBox.x1), Math.max(inputBox.y0, inputBox.y1));
      var x0 = Math.min(c1.x, c2.x, c3.x, c4.x), x1 = Math.max(c1.x, c2.x, c3.x, c4.x);
      var y0 = Math.min(c1.y, c2.y, c3.y, c4.y), y1 = Math.max(c1.y, c2.y, c3.y, c4.y);
      game.selectInBox(x0, y0, x1, y1, dr.shift);
    } else if (!dr.moved && !cancelled && performance.now() - dr.t < 700) {
      pickAndTap(p.x, p.y, dr.shift);
    }
    boxRect = null; inputBox = null;
  }

  function onWheel(e) {
    if (!game || game.mode !== 'playing') return;
    e.preventDefault();
    var wx = baseX(e.clientX), wy = baseY(e.clientY);
    cam.zoom = Math.max(ZMIN, Math.min(ZMAX, cam.zoom * Math.exp(-e.deltaY * 0.0014)));
    cam.x = wx - (e.clientX - vw / 2) / cam.zoom;
    cam.y = wy - (e.clientY - vh * VIEW_Y) / cam.zoom;
    clampCam();
  }

  function onContextMenu(e) {
    e.preventDefault();
    if (!game || game.mode !== 'playing' || game.build) return;
    var w = screenToWorld(e.clientX, e.clientY);
    game.handleCommand(w.x, w.y);
  }

  function onKey(e) {
    if (!game || game.mode !== 'playing') return;
    var t = e.target;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'SELECT' || t.tagName === 'TEXTAREA')) return;
    var k = e.key;
    var step = 90 / cam.zoom, stepY = 60 / cam.zoom, moved = true;
    if (k === 'ArrowLeft' || k === 'a' || k === 'A') cam.x -= step;
    else if (k === 'ArrowRight' || k === 'd' || k === 'D') cam.x += step;
    else if (k === 'ArrowUp' || k === 'w' || k === 'W') cam.y -= stepY;
    else if (k === 'ArrowDown' || k === 's' || k === 'S') cam.y += stepY;
    else if (k === '+' || k === '=') cam.zoom *= 1.15;
    else if (k === '-' || k === '_') cam.zoom /= 1.15;
    else if (k === ' ') { game.togglePause(); e.preventDefault(); return; }
    else if (k === 'Escape') { if (game.build) game.cancelBuild(); else if (CC.ui) CC.ui.escape(); return; }
    else if (k === 'g' || k === 'G') { game.selectAllArmy(); return; }
    else if (k === 'h' || k === 'H') {
      if (game.state.selection.length) game.setStance(game.selectedStance() === 'hold' ? 'aggressive' : 'hold');
      return;
    } else if (k === 'r' || k === 'R') { if (game.state.selection.length) game.deselect(); return; }
    else moved = false;
    if (moved) { clampCam(); e.preventDefault(); }
  }

  // ============================================================ PUBLIC
  function init(gameRef) {
    game = gameRef;
    canvas = document.getElementById('game');
    ctx = canvas.getContext('2d');
    CC.art.game = game;
    CC.iso.setCtx(ctx);
    if (CC.art.setCtxB) CC.art.setCtxB(ctx);
    if (CC.art.setCtxU) CC.art.setCtxU(ctx);
    resize();
    window.addEventListener('resize', function () { resize(); clampCam(); });
    window.addEventListener('orientationchange', function () { setTimeout(function () { resize(); clampCam(); }, 200); });
    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerup', function (e) { endPointer(e, false); });
    canvas.addEventListener('pointercancel', function (e) { endPointer(e, true); });
    canvas.addEventListener('wheel', onWheel, { passive: false });
    canvas.addEventListener('contextmenu', onContextMenu);
    window.addEventListener('keydown', onKey);
    // block Safari page pinch-zoom over the map
    document.addEventListener('gesturestart', function (e) { e.preventDefault(); });
    document.addEventListener('gesturechange', function (e) { e.preventDefault(); });
  }

  // shared with js/render_buildings.js and js/render_units.js (CC.art)
  CC.art = CC.art || {};
  CC.art.h = {
    hash: hash, sideCiv: sideCiv, sideColor: sideColor, sideDark: sideDark, B: B, TAU: TAU,
    view: function () {
      var hw = vw / 2 / cam.zoom, ht = vh * VIEW_Y / cam.zoom, hb = vh * (1 - VIEW_Y) / cam.zoom;
      return { x0: cam.x - hw, x1: cam.x + hw, y0: cam.y - ht, y1: cam.y + hb, zoom: cam.zoom, vw: vw, vh: vh };
    }
  };
  CC.art.markers = markers;

  CC.render = {
    init: init, frame: frame, resize: resize, centerOn: centerOn, resetCamera: resetCamera,
    worldToScreen: worldToScreen, screenToWorld: screenToWorld, clampCam: clampCam,
    baseToScreen: function (bx, by) { return { x: screenX(bx), y: screenY(by) }; },
    getCamera: function () { return { zoom: cam.zoom, bx: cam.x, by: cam.y }; },
    getCacheInfo: function () { return { builds: tBuilds, w: iso.cw, h: iso.ch }; },
    addMarker: function (x, y, kind) {
      markers.push({ x: x, y: y, t: game && game.state ? game.state.time : 0, kind: kind || 'move' });
      if (markers.length > 12) markers.shift();
    },
    clearMarkers: function () { markers.length = 0; },
    getCanvas: function () { return canvas; }
  };
})(window.CC = window.CC || {});
