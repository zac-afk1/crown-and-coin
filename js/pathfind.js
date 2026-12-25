/* Crown & Coin - pathfind.js
 * Owner: grid pathfinding for ground units.
 * A* over walkable tiles of the current world: water and buildings are blocked,
 * bridges and roads are cheap, forests and deposits cost a little more. Paths
 * are cached per state and start/goal tile so a whole army reuses them; the
 * cache is dropped when a building is placed or removed.
 *
 * Public API (CC.path):
 *   find(st, sx, sy, gx, gy)  -> [{x,y},...] waypoints, last point is the goal
 *                                (exact point when its tile is walkable, else
 *                                the nearest walkable tile centre); null if no
 *                                route exists.
 *   nearest(st, x, y, maxR)   -> centre of the nearest walkable tile or null.
 *   ringSlots(st, bx, by, bw, bh, n) -> n walkable tile-centre points spread
 *                                around a building rect (or a single tile when
 *                                bw/bh are 0).
 *   walkable(st, x, y)        -> true when the tile at (x, y) can be walked.
 *   clear(st)                 -> forget the cache for one state.
 */
(function (CC) {
  'use strict';
  var T = CC.T, SQ2 = Math.SQRT2, caches = new WeakMap();

  function tileAt(ws, W, H, x, y) {
    return x < 0 || y < 0 || x >= W || y >= H ? -1 : ws.tiles[y * W + x];
  }

  // Walkable = inside the map, not water, not inside any building.
  function walkAt(ws, W, H, x, y) {
    if (x < 0 || y < 0 || x >= W || y >= H) return false;
    var i = y * W + x;
    return ws.tiles[i] !== T.WATER && !ws.blocked[i];
  }

  // Cache entry for one state. Rebuilds the blocked grid when buildings change.
  function grid(st) {
    var c = caches.get(st);
    if (!c) { c = { sig: null, blocked: null, paths: {}, n: 0 }; caches.set(st, c); }
    var bs = st.buildings || [], sig = bs.length | 0, i, b;
    for (i = 0; i < bs.length; i++) {
      b = bs[i];
      sig = (Math.imul(sig, 31) + (b.id | 0)) | 0;
      sig = (Math.imul(sig, 131) + ((b.x | 0) * 73 + (b.y | 0) * 179 + (b.w | 0) * 11 + (b.h | 0) * 7)) | 0;
    }
    if (c.sig !== sig) {
      var w = st.world, W = w.w, H = w.h, N = W * H, blocked = new Uint8Array(N), x, y;
      for (i = 0; i < bs.length; i++) {
        b = bs[i];
        for (y = b.y; y < b.y + b.h; y++) for (x = b.x; x < b.x + b.w; x++) {
          if (x >= 0 && y >= 0 && x < W && y < H) blocked[y * W + x] = 1;
        }
      }
      c.sig = sig; c.blocked = blocked; c.paths = {}; c.n = 0;
      if (!c.tiles || c.tiles !== w.tiles) {
        c.tiles = w.tiles;
        c.W = W; c.H = H; c.N = N;
        c.dist = new Float32Array(N); c.prev = new Int32Array(N);
        c.stamp = new Int32Array(N); c.closed = new Int32Array(N); c.gen = 0;
        c.hk = []; c.hv = [];
      }
    }
    return c;
  }

  // Nearest walkable tile to (tx, ty) inside maxR, closest to the point (px, py).
  function nearestTile(ws, W, H, tx, ty, maxR, px, py) {
    px = px == null ? tx + 0.5 : px; py = py == null ? ty + 0.5 : py;
    if (walkAt(ws, W, H, tx, ty)) return { x: tx, y: ty };
    for (var r = 1; r <= maxR; r++) {
      var best = null, bd = 1e9, dx, dy, nx, ny, d;
      for (dy = -r; dy <= r; dy++) for (dx = -r; dx <= r; dx++) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
        nx = tx + dx; ny = ty + dy;
        if (!walkAt(ws, W, H, nx, ny)) continue;
        d = (nx + 0.5 - px) * (nx + 0.5 - px) + (ny + 0.5 - py) * (ny + 0.5 - py);
        if (d < bd) { bd = d; best = { x: nx, y: ny }; }
      }
      if (best) return best;
    }
    return null;
  }

  function tileCost(ws, i) {
    var t = ws.tiles[i];
    return t === T.ROAD || t === T.BRIDGE ? 0.75 : t === T.FOREST ? 1.3 : t === T.STONE || t === T.GOLD ? 1.2 : 1;
  }

  // A* from start tile index to goal tile index. Returns tile index list or null.
  function astar(ws, W, H, sIdx, gIdx) {
    var gen = ++ws.gen;
    if (gen > 1073741820) { ws.stamp.fill(0); ws.closed.fill(0); gen = ws.gen = 1; }
    var dist = ws.dist, prev = ws.prev, stamp = ws.stamp, closed = ws.closed;
    var hk = ws.hk, hv = ws.hv; hk.length = 0; hv.length = 0;
    var gx = gIdx % W, gy = (gIdx / W) | 0;

    function push(k, v) {
      var i = hk.length; hk.push(k); hv.push(v);
      while (i > 0) {
        var p = (i - 1) >> 1;
        if (hk[p] <= hk[i]) break;
        var tk = hk[p]; hk[p] = hk[i]; hk[i] = tk;
        var tv = hv[p]; hv[p] = hv[i]; hv[i] = tv;
        i = p;
      }
    }
    function pop() {
      var top = hv[0], lk = hk.pop(), lv = hv.pop();
      if (hk.length) {
        hk[0] = lk; hv[0] = lv;
        var i = 0, n = hk.length;
        for (;;) {
          var l = i * 2 + 1, r = l + 1, m = i;
          if (l < n && hk[l] < hk[m]) m = l;
          if (r < n && hk[r] < hk[m]) m = r;
          if (m === i) break;
          var tk = hk[m]; hk[m] = hk[i]; hk[i] = tk;
          var tv = hv[m]; hv[m] = hv[i]; hv[i] = tv;
          i = m;
        }
      }
      return top;
    }
    function heur(x, y) {
      var dx = Math.abs(x - gx), dy = Math.abs(y - gy);
      return ((dx + dy) + (SQ2 - 2) * Math.min(dx, dy)) * 0.75;
    }

    stamp[sIdx] = gen; closed[sIdx] = 0; dist[sIdx] = 0; prev[sIdx] = -1;
    push(heur(sIdx % W, (sIdx / W) | 0), sIdx);
    var DX = [1, -1, 0, 0, 1, 1, -1, -1], DY = [0, 0, 1, -1, 1, -1, 1, -1];
    while (hk.length) {
      var cur = pop();
      if (closed[cur] === gen) continue;
      closed[cur] = gen;
      if (cur === gIdx) break;
      var cx = cur % W, cy = (cur / W) | 0, base = dist[cur], k, nx, ny, ni, step, nd;
      for (k = 0; k < 8; k++) {
        nx = cx + DX[k]; ny = cy + DY[k];
        if (!walkAt(ws, W, H, nx, ny)) continue;
        if (k >= 4 && (!walkAt(ws, W, H, cx + DX[k], cy) || !walkAt(ws, W, H, cx, cy + DY[k]))) continue;
        ni = ny * W + nx;
        if (closed[ni] === gen) continue;
        step = tileCost(ws, ni) * (k >= 4 ? SQ2 : 1);
        nd = base + step;
        if (stamp[ni] !== gen || nd < dist[ni]) {
          stamp[ni] = gen; dist[ni] = nd; prev[ni] = cur;
          push(nd + heur(nx, ny), ni);
        }
      }
    }
    if (closed[gIdx] !== gen) return null;
    var out = [];
    for (var j = gIdx; j >= 0; j = prev[j]) { out.push(j); if (j === sIdx) break; }
    if (out[out.length - 1] !== sIdx) return null;
    out.reverse();
    return out;
  }

  function find(st, sx, sy, gx, gy) {
    if (!st || !st.world) return null;
    var ws = grid(st), W = ws.W, H = ws.H;
    if (sx < 0 || sy < 0 || gx < 0 || gy < 0 || sx >= W || sy >= H || gx >= W || gy >= H) return null;
    var stx = Math.floor(sx), sty = Math.floor(sy), gtx = Math.floor(gx), gty = Math.floor(gy);
    var s = walkAt(ws, W, H, stx, sty) ? { x: stx, y: sty } : nearestTile(ws, W, H, stx, sty, 8, sx, sy);
    if (!s) return null;
    var exact = walkAt(ws, W, H, gtx, gty);
    var g = exact ? { x: gtx, y: gty } : nearestTile(ws, W, H, gtx, gty, 14, gx, gy);
    if (!g) return null;
    var goalPt = exact ? { x: gx, y: gy } : { x: g.x + 0.5, y: g.y + 0.5 };
    if (s.x === g.x && s.y === g.y) return [goalPt];
    var key = s.x + ',' + s.y + '>' + g.x + ',' + g.y;
    var tiles = ws.paths[key];
    if (!tiles) {
      tiles = astar(ws, W, H, s.y * W + s.x, g.y * W + g.x);
      if (!tiles) return null;
      if (ws.n >= 500) { ws.paths = {}; ws.n = 0; }
      ws.paths[key] = tiles; ws.n++;
    }
    var out = [];
    for (var i = 1; i < tiles.length; i++) {
      var t = tiles[i];
      out.push({ x: (t % W) + 0.5, y: ((t / W) | 0) + 0.5 });
    }
    if (out.length) out[out.length - 1] = goalPt; else out.push(goalPt);
    return out;
  }

  function nearest(st, x, y, maxR) {
    if (!st || !st.world) return null;
    var ws = grid(st), p = nearestTile(ws, ws.W, ws.H, Math.floor(x), Math.floor(y), maxR || 8, x, y);
    return p ? { x: p.x + 0.5, y: p.y + 0.5 } : null;
  }

  // Loose ring of walkable tile centres around a building rect or a single tile.
  function ringSlots(st, bx, by, bw, bh, n) {
    var out = [], ws = grid(st), W = ws.W, H = ws.H, need = n | 0;
    if (need <= 0) return out;
    bx = Math.floor(bx); by = Math.floor(by); bw = bw | 0; bh = bh | 0;
    var x0 = bx, x1 = bw > 0 ? bx + bw - 1 : bx, y0 = by, y1 = bh > 0 ? by + bh - 1 : by;
    var cx = bw > 0 ? bx + bw / 2 : bx + 0.5, cy = bh > 0 ? by + bh / 2 : by + 0.5;
    var r, x, y, ring, i;
    for (r = 1; out.length < need && r < 18; r++) {
      ring = [];
      for (y = y0 - r; y <= y1 + r; y++) for (x = x0 - r; x <= x1 + r; x++) {
        if (bw === 0 && bh === 0 && x === bx && y === by) continue;
        if (x >= x0 && x <= x1 && y >= y0 && y <= y1) continue;
        if (!walkAt(ws, W, H, x, y)) continue;
        ring.push({ x: x + 0.5, y: y + 0.5 });
      }
      if (!ring.length) continue;
      ring.sort(function (a, b) { return Math.atan2(a.y - cy, a.x - cx) - Math.atan2(b.y - cy, b.x - cx); });
      var left = need - out.length;
      if (ring.length <= left) { for (i = 0; i < ring.length; i++) out.push(ring[i]); }
      else {
        var step = ring.length / left;
        for (i = 0; i < left; i++) out.push(ring[Math.floor(i * step)]);
      }
    }
    if (!out.length) {
      var p = nearestTile(ws, W, H, Math.floor(cx), Math.floor(cy), 14, cx, cy);
      if (p) out.push({ x: p.x + 0.5, y: p.y + 0.5 });
    }
    for (i = 0; out.length < need && out.length > 0; i++) out.push(out[i % out.length]);
    return out;
  }

  function walkable(st, x, y) {
    if (!st || !st.world) return false;
    var ws = grid(st);
    var tx = Math.floor(x), ty = Math.floor(y);
    if (x < 0.5 || y < 0.5 || tx >= ws.W || ty >= ws.H) return false;
    return walkAt(ws, ws.W, ws.H, tx, ty);
  }

  CC.path = {
    find: find, nearest: nearest, ringSlots: ringSlots, walkable: walkable,
    clear: function (st) { if (st) caches.delete(st); }
  };
})(window.CC = window.CC || {});
