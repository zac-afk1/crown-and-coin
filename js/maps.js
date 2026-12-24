/* Crown & Coin - maps.js
 * Owner: the four playable maps of the era, their shared layout anchors, the
 * title-screen map picker (drawn preview cards), localStorage choice and the
 * save-load layout restore for old and new saves.
 *
 * Towns stay on the same coordinates on every map because battle.js / ai.js
 * place starting units and war bands at fixed tile positions near them; the
 * land around those towns, the coastlines, rivers, woods and deposits change
 * from map to map.
 */
(function (CC) {
  'use strict';

  var KEY = 'crownandcoin_map_v1';

  // Classic 44x44 layout and reserved areas, captured before anything changes.
  var CLASSIC_LAYOUT = JSON.parse(JSON.stringify(CC.LAYOUT));
  var CLASSIC_RESERVED = JSON.parse(JSON.stringify(CC.RESERVED));

  function sharedLayout() { return JSON.parse(JSON.stringify(CLASSIC_LAYOUT)); }
  function sharedReserved() { return JSON.parse(JSON.stringify(CLASSIC_RESERVED)); }

  // ---------- coast helpers (shared by world.js, used here for previews) ----------
  function inBay(x, y, cx, cy, rx, ry) {
    var dx = (x - cx) / rx, dy = (y - cy) / ry;
    return dx * dx + dy * dy < 1;
  }
  function landBritish(x, y, W, H) {
    var yn = 2.2 + 1.6 * Math.sin(x * 0.19 + 1.7) + 0.7 * Math.sin(x * 0.47);
    if (y < yn) return false;
    var ys = 44.5 + 2.4 * Math.sin(x * 0.21 + 0.4) + 1.2 * Math.sin(x * 0.53 + 2.1);
    if (y > ys) return false;
    var xe = 51.5 + 2.2 * Math.sin(y * 0.29 + 1.1) + 1.0 * Math.sin(y * 0.61);
    if (x > xe) return false;
    if (x > 34 && inBay(x, y, 45, 35.5, 15.5, 3.4)) return false;
    return true;
  }
  function landFrance(x, y, W, H) {
    var yn = Math.max(0, -9 + x * 0.36 + 2.0 * Math.sin(x * 0.31 + 0.7) + 1.0 * Math.sin(x * 0.7));
    if (x > 6 && y < yn) return false;
    if (x > 47 && y < 14 + (x - 47) * 0.8) return false;
    var ys = 54.5 + 2.0 * Math.sin(x * 0.18 + 1.0) + 1.0 * Math.sin(x * 0.5);
    if (y > ys) return false;
    var xe = 56 + 1.8 * Math.sin(y * 0.25 + 0.3);
    if (x > xe) return false;
    return true;
  }
  function landIberia(x, y, W, H) {
    var yn = 4.0 + 2.4 * Math.sin(x * 0.17 + 0.2) + 1.0 * Math.sin(x * 0.5 + 1.3);
    if (y < yn) return false;
    var ys = 41.5 + 4.2 * Math.sin(x * 0.16 + 0.7) + 1.6 * Math.sin(x * 0.43 + 1.9);
    if (y > ys) return false;
    var xe = 51 + 3.0 * Math.sin(y * 0.21 + 2.0) + 1.2 * Math.sin(y * 0.5);
    if (x > xe) return false;
    if (inBay(x, y, 52, 29, 8, 3.0)) return false;
    return true;
  }
  function landAnatolia(x, y, W, H) {
    var yn = 5.5 + 2.8 * Math.sin(x * 0.2 + 1.1) + 1.2 * Math.sin(x * 0.47 + 0.3);
    if (y < yn) return false;
    var ys = 45 + 3.6 * Math.sin(x * 0.15 + 2.2) + 1.4 * Math.sin(x * 0.41 + 0.8);
    if (y > ys) return false;
    if (x > 58 + 2.0 * Math.sin(y * 0.3 + 0.5)) return false;
    if (inBay(x, y, 50, 41, 11, 3.2)) return false;
    if (inBay(x, y, 47, 7, 6, 3.0)) return false;
    return true;
  }

  // ---------- the four maps ----------
  var LIST = [
    {
      id: 'british', name: 'British Isles', era: 'Lush island, oak woods and a wide firth',
      w: 58, h: 54, seed: 2101, theme: 'british', hill: 1.2, beach: 1,
      land: landBritish,
      rivers: [
        { x: function (y) { return 22.5 + 2.6 * Math.sin(y * 0.27 + 0.9) + 1.1 * Math.sin(y * 0.61); }, y0: 2, y1: 47 }
      ],
      forests: [[47, 22, 2.6, 1], [15, 38, 3.2, 1], [38, 41, 2.8, 1], [8, 36, 2.4, 1], [46, 10, 2.2, 1], [27, 8, 2.2, 1], [33, 29, 2.2, 1]],
      stones: [[46, 28], [16, 36], [44, 12]],
      golds: [[46, 8], [16, 38], [45, 31]]
    },
    {
      id: 'france', name: 'France & the Low Countries', era: 'Golden farmland, broad rivers and deep forests',
      w: 60, h: 58, seed: 2202, theme: 'france', hill: 0.85, beach: 1,
      land: landFrance,
      rivers: [
        { x: function (y) { return 23 + 2.8 * Math.sin(y * 0.24 + 0.4) + 1.2 * Math.sin(y * 0.55 + 1); }, y0: 0, y1: 58 },
        { x: function (y) { return 48.5 + 2.2 * Math.sin(y * 0.3 + 1.5) + 1.0 * Math.sin(y * 0.7); }, y0: 16, y1: 58 }
      ],
      forests: [[30, 36, 3.6, 1], [12, 36, 3.0, 1], [46, 38, 3.0, 1], [26, 8, 2.6, 1], [48, 27, 2.2, 1], [10, 7, 2.2, 1]],
      stones: [[44, 33], [20, 47], [30, 43], [6, 33]],
      golds: [[28, 44], [46, 43], [18, 33], [41, 8]]
    },
    {
      id: 'iberia', name: 'Iberia under Castile', era: 'Sun-baked coast, sandy shore and stone hills',
      w: 60, h: 56, seed: 2303, theme: 'iberia', hill: 1.25, beach: 2,
      land: landIberia,
      rivers: [
        { x: function (y) { return 21.5 + 3.0 * Math.sin(y * 0.22 + 1.4) + 1.2 * Math.sin(y * 0.57); }, y0: 0, y1: 56 },
        { x: function (y) { return 47 + 2.5 * Math.sin(y * 0.25 + 0.5); }, y0: 6, y1: 56 }
      ],
      forests: [[30, 34, 2.8, 1], [12, 36, 2.6, 1], [46, 20, 2.2, 1], [40, 34, 2.4, 1], [8, 8, 2.0, 1], [26, 8, 2.0, 1]],
      stones: [[18, 36], [34, 38], [47, 24], [8, 34], [36, 8], [44, 33]],
      golds: [[24, 38], [42, 37], [38, 8], [14, 32], [48, 8]]
    },
    {
      id: 'anatolia', name: 'Anatolia & the Levant', era: 'Sunlit rock, long coasts and sparse trees',
      w: 62, h: 58, seed: 2404, theme: 'anatolia', hill: 1.05, beach: 2,
      land: landAnatolia,
      rivers: [
        { x: function (y) { return 24 + 2.8 * Math.sin(y * 0.24 + 2.0) + 1.2 * Math.sin(y * 0.55); }, y0: 2, y1: 58 },
        { x: function (y) { return 47 + 2.2 * Math.sin(y * 0.26 + 0.4); }, y0: 10, y1: 58 }
      ],
      forests: [[30, 33, 2.4, 1], [14, 34, 2.2, 1], [49, 29, 2.0, 1], [20, 10, 2.0, 1], [53, 16, 2.2, 1]],
      stones: [[22, 36], [34, 37], [50, 25], [10, 35], [40, 10], [46, 36], [52, 31]],
      golds: [[26, 38], [44, 33], [38, 8], [14, 38], [54, 22]]
    }
  ];

  function byId(id) {
    for (var i = 0; i < LIST.length; i++) if (LIST[i].id === id) return LIST[i];
    return null;
  }
  function readChoice() {
    try { return localStorage.getItem(KEY) || ''; } catch (e) { return ''; }
  }
  function writeChoice(id) {
    try { localStorage.setItem(KEY, id); } catch (e) { /* ignore */ }
  }
  function selectedId() {
    var id = readChoice();
    if (!byId(id)) id = LIST[0].id;
    return id;
  }

  // Point CC.MAP / CC.LAYOUT / CC.RESERVED at one map (or the classic 44x44 layout).
  function apply(map) {
    if (!map) return applyClassic();
    CC.MAP.w = map.w; CC.MAP.h = map.h; CC.MAP.seed = map.seed; CC.MAP.id = map.id;
    CC.LAYOUT = sharedLayout();
    CC.RESERVED = sharedReserved();
    return map;
  }
  function applyClassic() {
    CC.LAYOUT = JSON.parse(JSON.stringify(CLASSIC_LAYOUT));
    CC.RESERVED = JSON.parse(JSON.stringify(CLASSIC_RESERVED));
    CC.MAP.w = 44; CC.MAP.h = 44; CC.MAP.seed = 1200; CC.MAP.id = 'classic';
  }

  function select(id) {
    var m = byId(id) || LIST[0];
    writeChoice(m.id);
    apply(m);
    paintPicker();
    return m;
  }

  // ---------- drawn preview cards ----------
  function themeOf(m) {
    var th = CC.ground && CC.ground.themes;
    return (th && th[m.theme]) || {};
  }
  function hexToRgb(hex) {
    var n = parseInt(hex.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function shade(hex, f) {
    var c = hexToRgb(hex);
    return 'rgb(' + Math.max(0, Math.min(255, Math.round(c[0] * f))) + ',' + Math.max(0, Math.min(255, Math.round(c[1] * f))) + ',' + Math.max(0, Math.min(255, Math.round(c[2] * f))) + ')';
  }
  function hash(x, y) {
    var h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263)) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (((h ^ (h >>> 16)) >>> 0) / 4294967296);
  }
  function nearRiver(m, x, y) {
    for (var i = 0; i < m.rivers.length; i++) {
      var r = m.rivers[i];
      if (y >= r.y0 && y <= r.y1 && Math.abs(x - r.x(y)) <= 0.62) return true;
    }
    return false;
  }
  function drawPreview(canvas, m) {
    var th = themeOf(m), W = m.w, H = m.h;
    var cw = canvas.width, ch = canvas.height;
    var c = canvas.getContext('2d');
    var cols = 88, rows = Math.round(cols * H / W);
    var cwid = cw / cols, chei = ch / rows;
    var sea = th.sea || '#27566f';
    var g = c.createLinearGradient(0, 0, 0, ch);
    g.addColorStop(0, shade(sea, 1.28)); g.addColorStop(0.55, sea); g.addColorStop(1, shade(sea, 0.78));
    c.fillStyle = g; c.fillRect(0, 0, cw, ch);
    // lazy swells on the sea
    c.strokeStyle = 'rgba(230,246,252,.16)'; c.lineWidth = 1;
    for (var q = 0; q < 9; q++) {
      var sx = hash(q, 3) * cw, sy = hash(q, 7) * ch, sl = 8 + hash(q, 11) * 16;
      c.beginPath(); c.moveTo(sx - sl, sy); c.quadraticCurveTo(sx, sy - 2, sx + sl, sy + 1); c.stroke();
    }
    var gr = th.grass || { low: '#6c9450', mid: '#7ea65b', hi: '#8eb465', forest: '#5c8546' };
    var sand = th.sand || { low: '#d8c18b', hi: '#ecd9a6' };
    var wat = th.water || { mid1: '#55a6b5' };
    // pre-compute forest membership (guaranteed town clusters + map extras)
    var clusters = [[6.5, 12.5, 2.7], [13.5, 27.5, 2.4], [39.2, 12.3, 2.7]].concat(m.forests || []);
    var deposits = [[2, 28, '#9a968d'], [12, 13, '#9a968d'], [41, 13, '#9a968d'], [41, 27, '#9a968d'], [2, 17, '#e2b743'], [15, 25, '#e2b743'], [29, 13, '#e2b743']];
    (m.stones || []).forEach(function (d) { deposits.push([d[0], d[1], '#9a968d']); });
    (m.golds || []).forEach(function (d) { deposits.push([d[0], d[1], '#e2b743']); });
    var land = [];
    for (var r = 0; r < rows; r++) {
      for (var i = 0; i < cols; i++) {
        var wx = (i + 0.5) / cols * W, wy = (r + 0.5) / rows * H;
        land.push(m.land(wx, wy, W, H));
      }
    }
    for (r = 0; r < rows; r++) {
      for (i = 0; i < cols; i++) {
        if (!land[r * cols + i]) continue;
        var wx2 = (i + 0.5) / cols * W, wy2 = (r + 0.5) / rows * H;
        var edge = false, dx, dy;
        for (dy = -1; dy <= 1 && !edge; dy++) for (dx = -1; dx <= 1; dx++) {
          var ii = i + dx, rr = r + dy;
          if (ii < 0 || rr < 0 || ii >= cols || rr >= rows || !land[rr * cols + ii]) { edge = true; break; }
        }
        var heart = wx2 > 1 && wx2 < 43 && wy2 > 11 && wy2 < 30;
        var col;
        if (nearRiver(m, wx2, wy2)) col = wat.mid1 || '#4f9dba';
        else if (edge && !heart) col = (i + r) % 2 ? sand.low : sand.hi;
        else {
          var n = hash(i * 3 + 5, r * 5 + 1);
          col = n < 0.36 ? gr.low : n < 0.72 ? gr.mid : gr.hi;
          for (var f = 0; f < clusters.length; f++) {
            var cl = clusters[f], fx = wx2 - cl[0], fy = wy2 - cl[1];
            if (fx * fx + fy * fy < cl[2] * cl[2] * 0.85 && hash(Math.floor(wx2 * 3 + f), Math.floor(wy2 * 3)) < 0.8) { col = gr.forest; break; }
          }
        }
        c.fillStyle = col;
        c.fillRect(i * cwid - 0.3, r * chei - 0.3, cwid + 0.8, chei + 0.8);
      }
    }
    // deposits as tiny bright marks
    deposits.forEach(function (d) {
      var px = (d[0] + 1) / W * cw, py = (d[1] + 1) / H * ch;
      c.fillStyle = 'rgba(30,20,10,.5)'; c.fillRect(px - 2, py - 2, cwid * 1.7 + 1.5, chei * 1.7 + 1.5);
      c.fillStyle = d[2]; c.fillRect(px - 2.8, py - 2.8, cwid * 1.7, chei * 1.7);
    });
    // road between the two markets, with bridge marks on rivers
    var pts = [];
    for (var s = 0; s <= 40; s++) {
      var t = s / 40, rx = 9 + t * 26, ry = 23 + Math.sin(t * Math.PI * 2.2) * 1.6 - Math.sin(t * Math.PI) * 3.2;
      pts.push([rx / W * cw, ry / H * ch, nearRiver(m, rx, ry)]);
    }
    c.lineCap = 'round'; c.lineJoin = 'round';
    c.strokeStyle = 'rgba(60,40,20,.55)'; c.lineWidth = 4.2;
    c.beginPath(); pts.forEach(function (p, k) { if (k) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]); }); c.stroke();
    c.strokeStyle = th.road ? th.road.hi : '#d1ad77'; c.lineWidth = 2.4;
    c.beginPath(); pts.forEach(function (p, k) { if (k) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]); }); c.stroke();
    pts.forEach(function (p) {
      if (!p[2]) return;
      c.fillStyle = '#7a5230'; c.fillRect(p[0] - 3.2, p[1] - 2.4, 6.4, 4.8);
      c.fillStyle = 'rgba(255,224,170,.45)'; c.fillRect(p[0] - 3.2, p[1] - 2.4, 6.4, 1.2);
    });
    // the two towns
    function town(tx, ty, col, dark) {
      var px = (tx + 1.5) / W * cw, py = (ty + 1.5) / H * ch;
      c.fillStyle = 'rgba(24,16,8,.45)'; c.beginPath(); c.ellipse(px + 1.5, py + 2, 8.5, 5.5, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = col; c.strokeStyle = dark; c.lineWidth = 1.4;
      c.beginPath(); c.moveTo(px - 6, py + 2); c.lineTo(px - 6, py - 3); c.lineTo(px - 2, py - 7); c.lineTo(px + 2, py - 3); c.lineTo(px + 2, py + 2); c.closePath(); c.fill(); c.stroke();
      c.beginPath(); c.moveTo(px + 2, py + 2); c.lineTo(px + 2, py - 5); c.lineTo(px + 6, py - 9); c.lineTo(px + 9, py - 5); c.lineTo(px + 9, py + 2); c.closePath(); c.fill(); c.stroke();
    }
    town(8, 18, '#4a94da', '#173f68');
    town(34, 18, '#d95a50', '#6d1c15');
    // soft inner shade so the card reads like a painted tile
    var vg = c.createRadialGradient(cw / 2, ch / 2, ch * 0.3, cw / 2, ch / 2, cw * 0.72);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(20,12,4,.34)');
    c.fillStyle = vg; c.fillRect(0, 0, cw, ch);
  }

  var CSS = '' +
    '.map-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px 8px;width:100%;max-width:430px}' +
    '.map-card{position:relative;display:flex;flex-direction:column;align-items:stretch;padding:6px 6px 7px;border-radius:10px;border:2px solid #6b4a2a;' +
    'background:repeating-linear-gradient(90deg,rgba(120,90,50,.05) 0 1px,transparent 1px 4px),linear-gradient(180deg,#fdf5e3 0%,#f3e4c4 55%,#e6d2a8 100%);' +
    'box-shadow:0 3px 0 #6b4a2a,0 5px 9px rgba(60,35,10,.25),inset 0 0 0 1px rgba(255,252,240,.65);cursor:pointer;touch-action:manipulation;color:#3a2210;font-family:inherit;text-align:left;margin:0}' +
    '.map-card canvas{display:block;width:100%;height:auto;border-radius:6px;border:1.5px solid #4b2f1c;box-shadow:0 1px 2px rgba(40,22,8,.4);background:#27566f}' +
    '.map-card .mname{font-weight:800;font-size:12.5px;line-height:1.1;margin-top:5px}' +
    '.map-card .mmeta{font-size:10px;line-height:1.2;color:#7a5a35;font-style:italic;margin-top:2px}' +
    '.map-card:active{transform:translateY(1px)}' +
    '.map-card.sel{border-color:#8c2f24;background:linear-gradient(180deg,#fff8e8 0%,#fbe9c8 55%,#f0d9ad 100%);box-shadow:0 3px 0 #6b2a1f,0 0 0 2px var(--brass) inset,0 6px 12px rgba(90,40,20,.3)}' +
    '.map-card.sel canvas{border-color:#8c2f24}' +
    '.map-card.sel::after{content:"\\2713";position:absolute;top:10px;right:10px;width:20px;height:20px;border-radius:50%;background:#8c2f24;color:#ffe9b0;font-weight:800;font-size:13px;line-height:20px;text-align:center;border:1.5px solid #2a1a0c;box-shadow:0 1px 2px rgba(0,0,0,.4)}' +
    '@media (max-width:340px){.map-grid{grid-template-columns:1fr}}';

  function ensurePicker() {
    if (typeof document === 'undefined') return null;
    var title = document.getElementById('title');
    if (!title) return null;
    if (!document.getElementById('ccMapCss')) {
      var st = document.createElement('style'); st.id = 'ccMapCss'; st.textContent = CSS;
      document.head.appendChild(st);
    }
    var grid = document.getElementById('mapGrid');
    if (grid) return grid;
    grid = document.createElement('div');
    grid.id = 'mapGrid';
    grid.className = 'map-grid';
    grid.setAttribute('role', 'group');
    grid.setAttribute('aria-label', 'Choose your map');
    var selId = selectedId();
    LIST.forEach(function (m) {
      var card = document.createElement('button');
      card.type = 'button';
      card.className = 'map-card' + (m.id === selId ? ' sel' : '');
      card.setAttribute('data-map', m.id);
      card.setAttribute('aria-pressed', m.id === selId ? 'true' : 'false');
      card.setAttribute('title', m.name + ' - ' + m.w + ' x ' + m.h + ' tiles');
      var cv = document.createElement('canvas');
      cv.width = 320; cv.height = Math.round(320 * m.h / m.w);
      drawPreview(cv, m);
      var nm = document.createElement('span'); nm.className = 'mname'; nm.textContent = m.name;
      var mt = document.createElement('span'); mt.className = 'mmeta'; mt.textContent = m.era + ' · ' + m.w + '×' + m.h;
      card.appendChild(cv); card.appendChild(nm); card.appendChild(mt);
      grid.appendChild(card);
    });
    var sec = document.createElement('div');
    sec.className = 'title-sec'; sec.textContent = 'Choose your land';
    var firstSec = title.querySelector('.title-sec');
    if (firstSec && firstSec.parentNode === title) {
      title.insertBefore(sec, firstSec);
      title.insertBefore(grid, firstSec);
    } else {
      title.appendChild(sec); title.appendChild(grid);
    }
    return grid;
  }

  function paintPicker() {
    if (typeof document === 'undefined') return;
    var grid = document.getElementById('mapGrid');
    if (!grid) return;
    var selId = selectedId();
    var cards = grid.querySelectorAll('.map-card');
    for (var i = 0; i < cards.length; i++) {
      var on = cards[i].getAttribute('data-map') === selId;
      cards[i].classList.toggle('sel', on);
      cards[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
  }

  var api = CC.MAPS = {
    list: LIST, byId: byId, selectedId: selectedId, select: select, apply: apply, applyClassic: applyClassic,
    current: function () { var m = byId(selectedId()); return m || LIST[0]; },
    drawPreview: drawPreview,
    CLASSIC_LAYOUT: CLASSIC_LAYOUT, CLASSIC_RESERVED: CLASSIC_RESERVED,
    key: KEY
  };

  // Start on the remembered map.
  apply(api.current());

  if (typeof document !== 'undefined') document.addEventListener('click', function (e) {
    var el = e.target && e.target.closest ? e.target.closest('.map-card') : null;
    if (!el) return;
    var id = el.getAttribute('data-map');
    if (!id) return;
    select(id);
    if (CC.ui && CC.ui.sfx) CC.ui.sfx('tap');
  });

  // Hook the title screen and save loading once ui.js and save.js exist.
  function hook() {
    if (CC.ui && CC.ui.showTitle && !CC.ui.showTitle._ccMaps) {
      var origShow = CC.ui.showTitle;
      var wrapped = function () {
        var out = origShow.apply(this, arguments);
        ensurePicker();
        paintPicker();
        return out;
      };
      wrapped._ccMaps = true;
      CC.ui.showTitle = wrapped;
    }
    if (CC.save && CC.save.load && !CC.save.load._ccMaps) {
      var origLoad = CC.save.load;
      var wrappedLoad = function () {
        var st = origLoad.apply(this, arguments);
        if (st && st.world) {
          var def = st.world.mapId ? byId(st.world.mapId) : null;
          if (def) apply(def); else applyClassic();
        }
        return st;
      };
      wrappedLoad._ccMaps = true;
      CC.save.load = wrappedLoad;
    }
  }
  hook();
})(window.CC = window.CC || {});
