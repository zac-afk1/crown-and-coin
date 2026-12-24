/* Crown & Coin - world.js
 * Owner: the one map. Terrain, forest, stone, coast, river, bridge and the
 * dirt road that links the player market to the rival market.
 * No DOM access here.
 */
(function (CC) {
  'use strict';
  var T = CC.T;

  function mulberry32(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  function inReserved(x, y, pad) {
    for (var i = 0; i < CC.RESERVED.length; i++) {
      var r = CC.RESERVED[i];
      if (x >= r.x - pad && x < r.x + r.w + pad && y >= r.y - pad && y < r.y + r.h + pad) return true;
    }
    return false;
  }

  // Pre-built structures for both towns, from CC.LAYOUT.
  function prebuilt() {
    var out = [];
    ['player', 'rival'].forEach(function (side) {
      var L = CC.LAYOUT[side];
      out.push({ side: side, type: 'towncenter', x: L.tc.x, y: L.tc.y });
      out.push({ side: side, type: 'market', x: L.market.x, y: L.market.y });
      (L.houses || []).forEach(function (h) { out.push({ side: side, type: 'house', x: h.x, y: h.y }); });
      if (L.barracks) out.push({ side: side, type: 'barracks', x: L.barracks.x, y: L.barracks.y });
      if (L.tower) out.push({ side: side, type: 'tower', x: L.tower.x, y: L.tower.y });
    });
    return out;
  }

  function gen(seed) {
    seed = (seed === undefined || seed === null) ? CC.MAP.seed : seed;
    var W = CC.MAP.w, H = CC.MAP.h, rng = mulberry32(seed | 0);
    var tiles = new Uint8Array(W * H);
    var amt = new Uint16Array(W * H);
    var i, x, y, k;

    function get(xx, yy) { return (xx < 0 || yy < 0 || xx >= W || yy >= H) ? -1 : tiles[yy * W + xx]; }
    function set(xx, yy, t, a) {
      if (xx < 0 || yy < 0 || xx >= W || yy >= H) return;
      tiles[yy * W + xx] = t; amt[yy * W + xx] = a || 0;
    }

    // --- Coast along the bottom edge: sand, then sea ---
    for (x = 0; x < W; x++) {
      var shore = 40 + (Math.sin(x * 0.45 + 1) > 0.3 ? 1 : 0);
      for (y = shore; y < H; y++) set(x, y, T.WATER, 0);
      set(x, shore - 1, T.SAND, 0);
    }

    // --- River: winds from the north edge down to the sea, between the towns ---
    var rx = 22.0;
    for (y = 0; y <= 38; y++) {
      rx += (rng() - 0.5) * 0.8;
      if (rx < 19.6) rx = 19.6; if (rx > 24.0) rx = 24.0;
      var cx = Math.round(rx);
      set(cx, y, T.WATER, 0);
      if (rng() < 0.5) set(cx + 1, y, T.WATER, 0);
    }

    // --- Forest clusters ---
    function addForest(cx, cy, r, n) {
      var tries = Math.ceil(n * 4);
      for (var t = 0; t < tries; t++) {
        var a = rng() * Math.PI * 2, d = Math.sqrt(rng()) * r;
        var fx = Math.round(cx + Math.cos(a) * d), fy = Math.round(cy + Math.sin(a) * d);
        if (fx < 1 || fy < 1 || fx >= W - 1 || fy >= 37) continue;
        if (inReserved(fx, fy, 1)) continue;
        if (get(fx, fy) !== T.GRASS) continue;
        set(fx, fy, T.FOREST, CC.REGROW.amt);
      }
    }
    addForest(4, 12, 2.4, 18); addForest(40, 12, 2.4, 18);
    addForest(6, 30, 2.6, 18); addForest(38, 30, 2.6, 18);
    for (k = 0; k < 18; k++) {
      var fx0 = 3 + rng() * (W - 6), fy0 = 3 + rng() * 32;
      if (Math.abs(fx0 - 22) < 3.4) continue;
      addForest(fx0, fy0, 1.4 + rng() * 1.8, 8 + Math.floor(rng() * 8));
    }

    // --- Stone deposits (2x2 patches) ---
    function addStone(sx, sy) {
      for (var dy = 0; dy < 2; dy++) for (var dx = 0; dx < 2; dx++) {
        var t = get(sx + dx, sy + dy);
        if (t === T.GRASS || t === T.FOREST || t === T.STONE) set(sx + dx, sy + dy, T.STONE, 140);
      }
    }
    [[2, 28], [12, 13], [12, 28], [16, 5], [41, 13], [41, 27], [30, 28], [26, 31]].forEach(function (p) { addStone(p[0], p[1]); });

    // --- Road: cheapest path from player market to rival market ---
    var pm = CC.LAYOUT.player.market, rm = CC.LAYOUT.rival.market;
    var start = { x: pm.x + 1, y: pm.y + 1 }, goal = { x: rm.x + 1, y: rm.y + 1 };
    var blocked = new Uint8Array(W * H);
    prebuilt().forEach(function (p) {
      if (p.type === 'market') return;
      var d = CC.BUILDINGS[p.type];
      for (var dy = 0; dy < d.h; dy++) for (var dx = 0; dx < d.w; dx++) blocked[(p.y + dy) * W + p.x + dx] = 1;
    });
    // keep a small clear apron around the start and goal tiles
    [[start.x + 1, start.y], [start.x, start.y + 1], [goal.x - 1, goal.y], [goal.x, goal.y + 1]].forEach(function (p) {
      if (p.x >= 0 && p.y >= 0 && p.x < W && p.y < H) blocked[p.y * W + p.x] = 0;
    });

    var N = W * H;
    var dist = new Float64Array(N), prev = new Int32Array(N), done = new Uint8Array(N);
    for (i = 0; i < N; i++) { dist[i] = 1e9; prev[i] = -1; }
    var si = start.y * W + start.x, gi = goal.y * W + goal.x;
    dist[si] = 0;
    var DX = [1, -1, 0, 0], DY = [0, 0, 1, -1];
    for (;;) {
      var u = -1, best = 1e9;
      for (i = 0; i < N; i++) if (!done[i] && dist[i] < best) { best = dist[i]; u = i; }
      if (u < 0) break;
      done[u] = 1;
      if (u === gi) break;
      var ux = u % W, uy = (u / W) | 0;
      for (var d4 = 0; d4 < 4; d4++) {
        var vx = ux + DX[d4], vy = uy + DY[d4];
        if (vx < 0 || vy < 0 || vx >= W || vy >= H) continue;
        var vi = vy * W + vx;
        if (done[vi] || blocked[vi]) continue;
        var tt = tiles[vi];
        var c = tt === T.GRASS ? 1 : tt === T.ROAD ? 0.7 : tt === T.FOREST ? 2.2 : tt === T.STONE ? 6 : tt === T.WATER ? 7.5 : 8;
        if (inReserved(vx, vy, 0)) c += 0.6;
        if (dist[u] + c < dist[vi]) { dist[vi] = dist[u] + c; prev[vi] = u; }
      }
    }

    var path = [];
    for (var cur = gi; cur >= 0; cur = prev[cur]) path.push(cur);
    path.reverse();
    var roadPath = [], roadTiles = [], bridgeTiles = [];
    for (k = 0; k < path.length; k++) {
      var pi = path[k], tx = pi % W, ty = (pi / W) | 0;
      roadPath.push({ x: tx + 0.5, y: ty + 0.5 });
      if (pi === si || pi === gi) continue; // market tiles stay as they are
      if (tiles[pi] === T.WATER) { tiles[pi] = T.BRIDGE; amt[pi] = 0; bridgeTiles.push(pi); }
      else { tiles[pi] = T.ROAD; amt[pi] = 0; }
      roadTiles.push(pi);
    }

    return {
      w: W, h: H, seed: seed, tiles: tiles, amt: amt,
      roadPath: roadPath, roadTiles: roadTiles, bridgeTiles: bridgeTiles
    };
  }

  // ---------- elevation (purely presentational: the angled view uses it for hills, banks and cliffs)
  // Kept off the saved data: w.elev is a non-enumerable Uint8Array (pixels, base scale) rebuilt from w.tiles on demand.
  function ihash(x, y, seed) {
    var h = (x * 374761393 + y * 668265263 + (seed | 0) * 1442695041) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vnoise(x, y, seed) {
    var s = 6;
    var gx = x / s, gy = y / s, x0 = Math.floor(gx), y0 = Math.floor(gy), fx = gx - x0, fy = gy - y0;
    fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
    var a = ihash(x0, y0, seed), b = ihash(x0 + 1, y0, seed), c = ihash(x0, y0 + 1, seed), d = ihash(x0 + 1, y0 + 1, seed);
    var top = a + (b - a) * fx, bot = c + (d - c) * fx;
    return top + (bot - top) * fy;
  }
  function ensureElev(w) {
    if (w.elev) return w.elev;
    var W = w.w, H = w.h, tiles = w.tiles, N = W * H, i, x, y;
    // distance (in tiles) to the nearest water or bridge
    var dist = new Uint8Array(N), q = new Int32Array(N), qh = 0, qt = 0;
    for (i = 0; i < N; i++) dist[i] = 255;
    for (i = 0; i < N; i++) {
      if (tiles[i] === T.WATER || tiles[i] === T.BRIDGE) { dist[i] = 0; q[qt++] = i; }
    }
    while (qh < qt) {
      var u = q[qh++], ux = u % W, uy = (u / W) | 0, d1 = dist[u] + 1;
      if (ux > 0 && dist[u - 1] > d1) { dist[u - 1] = d1; q[qt++] = u - 1; }
      if (ux < W - 1 && dist[u + 1] > d1) { dist[u + 1] = d1; q[qt++] = u + 1; }
      if (uy > 0 && dist[u - W] > d1) { dist[u - W] = d1; q[qt++] = u - W; }
      if (uy < H - 1 && dist[u + W] > d1) { dist[u + W] = d1; q[qt++] = u + W; }
    }
    var elev = new Uint8Array(N), seed = w.seed || 0;
    for (y = 0; y < H; y++) for (x = 0; x < W; x++) {
      i = y * W + x;
      var t = tiles[i], e;
      if (t === T.WATER) { e = 0; }
      else if (t === T.SAND) { e = 4; }
      else if (t === T.BRIDGE) { e = 12; }
      else {
        var d = dist[i] === 255 ? 6 : dist[i];
        var base = 12 + Math.min(Math.max(d - 1, 0), 5) * 4;      // 12 .. 32 px above the water
        var hill = Math.max(0, vnoise(x, y, seed + 7) - 0.5) * 2.4 * 18;   // smooth grassy hills, up to ~21 px
        if (inReserved(x, y, 2)) hill *= 0.25;                    // keep both town sites gentle
        e = Math.round((base + hill) / 4) * 4;
        if (e < 8) e = 8;
      }
      elev[i] = e;
    }
    try {
      Object.defineProperty(w, 'elev', { value: elev, enumerable: false, configurable: true, writable: true });
    } catch (err) { w.elev = elev; }
    return elev;
  }
  // Smooth elevation (base pixels) at a continuous tile position, for units, carts and buildings.
  function elevAt(w, x, y) {
    var e = ensureElev(w), W = w.w, H = w.h;
    var fx = x - 0.5, fy = y - 0.5;
    var x0 = Math.floor(fx), y0 = Math.floor(fy), tx = fx - x0, ty = fy - y0;
    if (x0 < 0) x0 = 0; else if (x0 > W - 1) x0 = W - 1;
    if (y0 < 0) y0 = 0; else if (y0 > H - 1) y0 = H - 1;
    var x1 = Math.min(W - 1, x0 + 1), y1 = Math.min(H - 1, y0 + 1);
    var a = e[y0 * W + x0], b = e[y0 * W + x1], c = e[y1 * W + x0], d = e[y1 * W + x1];
    var top = a + (b - a) * tx, bot = c + (d - c) * tx;
    return top + (bot - top) * ty;
  }

  CC.world = {
    gen: gen,
    prebuilt: prebuilt,
    ensureElev: ensureElev,
    elevAt: elevAt,
    tileAt: function (w, tx, ty) {
      if (tx < 0 || ty < 0 || tx >= w.w || ty >= w.h) return -1;
      return w.tiles[ty * w.w + tx];
    },
    // Can a unit stand on this tile? (buildings are checked separately)
    walkableTerrain: function (w, tx, ty) {
      var t = CC.world.tileAt(w, tx, ty);
      if (t < 0) return false;
      if (t === T.WATER) return false;
      return true;
    },
    isWaterLike: function (w, tx, ty) {
      var t = CC.world.tileAt(w, tx, ty);
      return t === T.WATER || t === T.SAND;
    }
  };
})(window.CC = window.CC || {});
