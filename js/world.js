/* Crown & Coin - world.js
 * Owner: map generation. Builds the terrain grid for the map chosen on the
 * title screen (js/maps.js): coastline, rivers, beaches, forests, stone and
 * gold deposits, the grid road between the two markets (with bridges where it
 * crosses water), then elevation from distance-to-water and hills.
 *
 * Keeps the public API used by the other files:
 *   CC.world.gen(seed)       -> new world object (uses CC.MAPS.current())
 *   CC.world.prebuilt()      -> starting buildings from CC.LAYOUT
 *   CC.world.ensureElev(w)   -> fills w.elev (Uint8Array, non-enumerable)
 *   CC.world.elevAt / tileAt / walkableTerrain / isWaterLike
 */
(function (r) {
  'use strict';
  var a = r.T;

  function inReserved(x, y, e) {
    for (var n = 0; n < r.RESERVED.length; n++) {
      var o = r.RESERVED[n];
      if (x >= o.x - e && x < o.x + o.w + e && y >= o.y - e && y < o.y + o.h + e) return true;
    }
    return false;
  }

  // Starting buildings on both sides, from CC.LAYOUT.
  function prebuilt() {
    var out = [];
    ['player', 'rival'].forEach(function (side) {
      var e = r.LAYOUT[side];
      out.push({ side: side, type: 'towncenter', x: e.tc.x, y: e.tc.y });
      out.push({ side: side, type: 'market', x: e.market.x, y: e.market.y });
      (e.houses || []).forEach(function (h) { out.push({ side: side, type: 'house', x: h.x, y: h.y }); });
      if (e.barracks) out.push({ side: side, type: 'barracks', x: e.barracks.x, y: e.barracks.y });
      if (e.tower) out.push({ side: side, type: 'tower', x: e.tower.x, y: e.tower.y });
      if (e.farm) out.push({ side: side, type: 'farm', x: e.farm.x, y: e.farm.y });
      if (e.woodcutter) out.push({ side: side, type: 'woodcutter', x: e.woodcutter.x, y: e.woodcutter.y });
    });
    return out;
  }

  // ---------- elevation ----------
  function vhash(x, y, s) {
    var e = 374761393 * x + 668265263 * y + 1442695041 * (0 | s) | 0;
    return (((e = Math.imul(e ^ e >>> 13, 1274126177)) ^ e >>> 16) >>> 0) / 4294967296;
  }
  function vnoise(x, y, s) {
    var e = x / 6, o = y / 6, i = Math.floor(e), f = Math.floor(o), u = e - i, v = o - f;
    u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
    var h = vhash(i, f, s), y1 = vhash(i + 1, f, s), c = vhash(i, f + 1, s);
    var top = h + (y1 - h) * u;
    return top + (c + (vhash(i + 1, f + 1, s) - c) * u - top) * v;
  }

  function ensureElev(w) {
    if (w.elev) return w.elev;
    var e, n, i, f = w.w, u = w.h, v = w.tiles, h = f * u;
    var dist = new Uint8Array(h), queue = new Int32Array(h), qh = 0, qt = 0;
    for (e = 0; e < h; e++) dist[e] = 255;
    for (e = 0; e < h; e++) {
      if (v[e] === a.WATER || v[e] === a.BRIDGE) { dist[e] = 0; queue[qt++] = e; }
    }
    while (qh < qt) {
      var A = queue[qh++], ax = A % f, ay = A / f | 0, nd = dist[A] + 1;
      if (ax > 0 && dist[A - 1] > nd) { dist[A - 1] = nd; queue[qt++] = A - 1; }
      if (ax < f - 1 && dist[A + 1] > nd) { dist[A + 1] = nd; queue[qt++] = A + 1; }
      if (ay > 0 && dist[A - f] > nd) { dist[A - f] = nd; queue[qt++] = A - f; }
      if (ay < u - 1 && dist[A + f] > nd) { dist[A + f] = nd; queue[qt++] = A + f; }
    }
    var hill = 1;
    if (w.mapId && r.MAPS && r.MAPS.byId) {
      var def = r.MAPS.byId(w.mapId);
      if (def && def.hill) hill = def.hill;
    }
    var R = new Uint8Array(h), d = w.seed || 0;
    for (i = 0; i < u; i++) for (n = 0; n < f; n++) {
      var M, p = v[e = i * f + n];
      if (p === a.WATER) M = 0;
      else if (p === a.SAND) M = 4;
      else if (p === a.BRIDGE) M = 12;
      else {
        var T = dist[e] === 255 ? 6 : dist[e];
        var S = 12 + 4 * Math.min(Math.max(T - 1, 0), 5);
        var m = 2.4 * Math.max(0, vnoise(n, i, d + 7) - 0.5) * 18 * hill;
        if (inReserved(n, i, 2)) m *= 0.25;
        M = 4 * Math.round((S + m) / 4);
        if (M < 8) M = 8;
      }
      R[e] = M;
    }
    try {
      Object.defineProperty(w, 'elev', { value: R, enumerable: false, configurable: true, writable: true });
    } catch (err) { w.elev = R; }
    return R;
  }

  // ---------- small heap for the road path ----------
  function Heap() { this.k = []; this.v = []; }
  Heap.prototype.push = function (key, val) {
    var k = this.k, v = this.v, i = k.length;
    k.push(key); v.push(val);
    while (i > 0) {
      var p = (i - 1) >> 1;
      if (k[p] <= k[i]) break;
      var tk = k[p]; k[p] = k[i]; k[i] = tk;
      var tv = v[p]; v[p] = v[i]; v[i] = tv;
      i = p;
    }
  };
  Heap.prototype.pop = function () {
    var k = this.k, v = this.v, top = v[0], lk = k.pop(), lv = v.pop();
    if (k.length) {
      k[0] = lk; v[0] = lv;
      var i = 0, n = k.length;
      for (;;) {
        var l = i * 2 + 1, r2 = l + 1, m = i;
        if (l < n && k[l] < k[m]) m = l;
        if (r2 < n && k[r2] < k[m]) m = r2;
        if (m === i) break;
        var tk = k[m]; k[m] = k[i]; k[i] = tk;
        var tv = v[m]; v[m] = v[i]; v[i] = tv;
        i = m;
      }
    }
    return top;
  };

  // ---------- map generation ----------
  function gen(seed) {
    var map = null;
    if (r.MAPS && r.MAPS.current) map = r.MAPS.current();
    if (map && r.MAPS.apply) r.MAPS.apply(map);
    if (!map) {
      // Fallback: tiny classic-like 44x44 island (only used if maps.js is missing).
      map = {
        id: 'classic', w: 44, h: 44, seed: 1200, hill: 1, beach: 1,
        land: function (x, y) { return y < 40 + (Math.sin(0.45 * x + 1) > 0.3 ? 1 : 0); },
        rivers: [], forests: [[4, 12, 2.4, 1], [40, 12, 2.4, 1], [6, 30, 2.6, 1], [38, 30, 2.6, 1]],
        stones: [], golds: []
      };
    }
    seed = seed == null ? map.seed : (seed === r.MAP.seed ? map.seed : seed);
    var W = map.w, H = map.h, N = W * H;
    var o = (seed | 0) ^ 0x5bd1e995;
    function rnd() {
      o = 1831565813 + (o |= 0) | 0;
      var t = Math.imul(o ^ o >>> 15, 1 | o);
      return (((t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t) ^ t >>> 14) >>> 0) / 4294967296;
    }
    var tiles = new Uint8Array(N), amt = new Uint16Array(N);

    function at(x, y) { return x < 0 || y < 0 || x >= W || y >= H ? -1 : tiles[y * W + x]; }
    function set(x, y, t, q) {
      if (x < 0 || y < 0 || x >= W || y >= H) return;
      tiles[y * W + x] = t; amt[y * W + x] = q || 0;
    }
    function heart(x, y) { return x >= 1 && x <= 43 && y >= 11 && y <= 30; }

    // 1. land or sea from the map's coastline, everything on land starts as grass
    var x, y, i;
    for (y = 0; y < H; y++) for (x = 0; x < W; x++) {
      if (map.land(x + 0.5, y + 0.5, W, H)) tiles[y * W + x] = a.GRASS;
      else tiles[y * W + x] = a.WATER;
    }

    // 2. rivers (carved only through land, so they end at the coast)
    (map.rivers || []).forEach(function (rv) {
      for (var yy = rv.y0; yy <= rv.y1; yy += 0.25) {
        var tx = Math.floor(rv.x(yy));
        if (tx < 0 || tx >= W || yy < 0 || yy >= H) continue;
        if (tiles[(yy | 0) * W + tx] !== a.WATER) set(tx, yy | 0, a.WATER, 0);
      }
    });

    // 3. forests: guaranteed woods beside both towns, then the map's own clusters
    function cluster(cx, cy, rad, dens) {
      var tries = Math.ceil(6.4 * rad * rad * (dens || 1)), k;
      for (k = 0; k < tries; k++) {
        var ang = rnd() * Math.PI * 2, d = Math.sqrt(rnd()) * rad;
        var tx = Math.round(cx + Math.cos(ang) * d), ty = Math.round(cy + Math.sin(ang) * d);
        if (tx < 1 || ty < 1 || tx >= W - 1 || ty >= H - 1) continue;
        if (inReserved(tx, ty, 1)) continue;
        if (at(tx, ty) !== a.GRASS) continue;
        set(tx, ty, a.FOREST, r.REGROW.amt);
      }
    }
    // Player woods (north-west and south-east of your town) and rival woods (north and south)
    cluster(6.5, 12.5, 2.7, 1.15);
    cluster(13.5, 27.5, 2.4, 1.1);
    cluster(39.2, 12.3, 2.7, 1.15);
    cluster(33.5, 27.5, 2.2, 1);
    (map.forests || []).forEach(function (c) { cluster(c[0], c[1], c[2], c[3]); });
    // a few scattered lone trees inside the heartland, away from towns
    for (i = 0; i < 26; i++) {
      var fx = 15 + Math.floor(rnd() * 14), fy = 11 + Math.floor(rnd() * 20);
      if (at(fx, fy) === a.GRASS && !inReserved(fx, fy, 1)) set(fx, fy, a.FOREST, r.REGROW.amt);
    }

    // 4. stone and gold deposits (2x2 each). Guaranteed ones near both towns, then map extras.
    var built = new Uint8Array(N);
    prebuilt().forEach(function (b) {
      var bd = r.BUILDINGS[b.type];
      if (!bd) return;
      for (var e = 0; e < bd.h; e++) for (var n = 0; n < bd.w; n++) built[(b.y + e) * W + b.x + n] = 1;
    });
    function deposit(cx, cy, type, force) {
      var dx, dy, tx, ty, all = true;
      for (dy = 0; dy < 2; dy++) for (dx = 0; dx < 2; dx++) {
        tx = cx + dx; ty = cy + dy;
        if (tx < 1 || ty < 1 || tx >= W - 1 || ty >= H - 1) { all = false; continue; }
        var t = tiles[ty * W + tx];
        if (t === a.WATER || t === a.SAND || built[ty * W + tx]) all = false;
        if (!force && inReserved(tx, ty, 1)) all = false;
      }
      if (!all) return false;
      for (dy = 0; dy < 2; dy++) for (dx = 0; dx < 2; dx++) set(cx + dx, cy + dy, type, 140);
      return true;
    }
    var STONES = [[2, 28], [12, 13], [41, 13], [41, 27], [30, 28], [16, 5], [26, 31]];
    var GOLDS = [[2, 17], [15, 25], [41, 17], [29, 13], [10, 5]];
    STONES.concat(map.stones || []).forEach(function (d) {
      deposit(d[0], d[1], a.STONE, STONES.indexOf(d) >= 0);
    });
    GOLDS.concat(map.golds || []).forEach(function (d) {
      deposit(d[0], d[1], a.GOLD, GOLDS.indexOf(d) >= 0);
    });

    // 5. beaches: sand ring along the coast (wider on the dry maps), never in the heartland
    var beachTiles = new Uint8Array(N), frontier = [];
    var beachW = map.beach || 1;
    for (y = 0; y < H; y++) for (x = 0; x < W; x++) {
      i = y * W + x;
      if (tiles[i] !== a.WATER) continue;
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) {
        var nx = x + d[0], ny = y + d[1];
        if (nx < 0 || ny < 0 || nx >= W || ny >= H) return;
        var j = ny * W + nx;
        if (tiles[j] === a.GRASS && !beachTiles[j]) { beachTiles[j] = 1; frontier.push(j); }
      });
    }
    // BFS rings: mark the first ring as sand, then expand up to beachW rings
    var ring = new Uint8Array(N), q = frontier.slice(), qh = 0, qt = q.length, depth = 0;
    for (i = 0; i < q.length; i++) ring[q[i]] = 1;
    var sandList = [];
    while (qh < qt && depth < beachW) {
      var levelCount = qt - qh;
      for (i = 0; i < levelCount; i++) {
        var u = q[qh++], ux = u % W, uy = u / W | 0;
        var t = tiles[u];
        if (t === a.GRASS && !heart(ux, uy) && !inReserved(ux, uy, 1)) {
          set(ux, uy, a.SAND, 0);
          sandList.push(u);
        }
        [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) {
          var nx = ux + d[0], ny = uy + d[1];
          if (nx < 0 || ny < 0 || nx >= W || ny >= H) return;
          var j = ny * W + nx;
          if (ring[j] || tiles[j] !== a.GRASS) return;
          // sand cannot pass into the heartland or a reserved town area
          if (heart(nx, ny) || inReserved(nx, ny, 1)) return;
          ring[j] = 1; q.push(j); qt++;
        });
      }
      depth++;
    }

    // 6. road: cheapest path from your market door to the rival market door
    var pmx = r.LAYOUT.player.market.x + 1, pmy = r.LAYOUT.player.market.y + 1;
    var rmx = r.LAYOUT.rival.market.x + 1, rmy = r.LAYOUT.rival.market.y + 1;
    var blocked = new Uint8Array(N);
    prebuilt().forEach(function (b) {
      var bd = r.BUILDINGS[b.type];
      for (var e = 0; e < bd.h; e++) for (var n = 0; n < bd.w; n++) blocked[(b.y + e) * W + b.x + n] = 1;
    });
    // the road starts and ends on the market door tile, never under a building
    blocked[pmy * W + pmx] = 0;
    blocked[rmy * W + rmx] = 0;
    var dist = new Float64Array(N), prev = new Int32Array(N), done = new Uint8Array(N);
    for (i = 0; i < N; i++) { dist[i] = 1e9; prev[i] = -1; }
    var S = pmy * W + pmx, G = rmy * W + rmx;
    var heap = new Heap();
    dist[S] = 0; heap.push(0, S);
    var DX = [1, -1, 0, 0], DY = [0, 0, 1, -1];
    while (heap.k.length) {
      var cur = heap.pop();
      if (done[cur]) continue;
      done[cur] = 1;
      if (cur === G) break;
      var cx = cur % W, cy = cur / W | 0;
      for (i = 0; i < 4; i++) {
        var nx = cx + DX[i], ny = cy + DY[i];
        if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
        var j = ny * W + nx;
        if (done[j] || blocked[j]) continue;
        var tt = tiles[j], cost;
        if (tt === a.GRASS) cost = 1;
        else if (tt === a.ROAD) cost = 0.7;
        else if (tt === a.FOREST) cost = 2.2;
        else if (tt === a.STONE || tt === a.GOLD) cost = 6;
        else if (tt === a.WATER) cost = 7.5;
        else cost = 8; // sand
        if (inReserved(nx, ny, 0)) cost += 0.6;
        var nd = dist[cur] + cost;
        if (nd < dist[j]) { dist[j] = nd; prev[j] = cur; heap.push(nd, j); }
      }
    }
    var cells = [];
    for (var J = G; J >= 0; J = prev[J]) { cells.push(J); if (J === S) break; }
    cells.reverse();
    var roadPath = [], roadTiles = [], bridgeTiles = [];
    for (i = 0; i < cells.length; i++) {
      var Z = cells[i], zx = Z % W, zy = Z / W | 0;
      roadPath.push({ x: zx + 0.5, y: zy + 0.5 });
      if (Z !== S && Z !== G) {
        if (tiles[Z] === a.WATER) { tiles[Z] = a.BRIDGE; amt[Z] = 0; bridgeTiles.push(Z); }
        else tiles[Z] = a.ROAD;
        amt[Z] = 0;
        roadTiles.push(Z);
      }
    }

    return {
      w: W, h: H, seed: seed, mapId: map.id,
      tiles: tiles, amt: amt,
      roadPath: roadPath, roadTiles: roadTiles, bridgeTiles: bridgeTiles
    };
  }

  r.world = {
    gen: gen,
    prebuilt: prebuilt,
    ensureElev: ensureElev,
    elevAt: function (w, x, y) {
      var e = ensureElev(w), n = w.w, o = w.h;
      var f = x - 0.5, u = y - 0.5, v = Math.floor(f), h = Math.floor(u), fx = f - v, fy = u - h;
      if (v < 0) v = 0; else if (v > n - 1) v = n - 1;
      if (h < 0) h = 0; else if (h > o - 1) h = o - 1;
      var s = Math.min(n - 1, v + 1), l = Math.min(o - 1, h + 1);
      var A = e[h * n + v], w1 = e[h * n + s], E = e[l * n + v];
      var top = A + (w1 - A) * fx;
      return top + (E + (e[l * n + s] - E) * fx - top) * fy;
    },
    tileAt: function (w, x, y) {
      return x < 0 || y < 0 || x >= w.w || y >= w.h ? -1 : w.tiles[y * w.w + x];
    },
    walkableTerrain: function (w, x, y) {
      var t = r.world.tileAt(w, x, y);
      return !(t < 0) && t !== a.WATER;
    },
    isWaterLike: function (w, x, y) {
      var t = r.world.tileAt(w, x, y);
      return t === a.WATER || t === a.SAND;
    }
  };
})(window.CC = window.CC || {});
