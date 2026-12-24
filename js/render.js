/* Crown & Coin - render.js
 * Owner: the canvas 2D map core: terrain drawing, the camera, and all pointer /
 * touch / keyboard input on the map. Building art lives in js/render_buildings.js
 * and unit art in js/render_units.js; they share this file's canvas and helpers
 * through CC.art. Reads CC.game.state and calls CC.game.* commands. No DOM UI.
 */
(function (CC) {
  'use strict';

  var canvas, ctx, dpr = 1, vw = 0, vh = 0;
  var game = null;
  var cam = { x: 22, y: 23, zoom: 36 };
  var YF = 0.47;
  var markers = [];
  var pointers = {}, pinch = null, drag = null, boxRect = null;
  var T = CC.T, B = CC.BUILDINGS;
  var TAU = Math.PI * 2;

  // ---------- small helpers ----------
  function hash(x, y) {
    var h = (x * 374761393 + y * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function circle(x, y, r) { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); }
  function ring(x, y, r) { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke(); }
  function rr(x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y); ctx.arcTo(x + w, y, x + w, y + r, r);
    ctx.lineTo(x + w, y + h - r); ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
    ctx.lineTo(x + r, y + h); ctx.arcTo(x, y + h, x, y + h - r, r);
    ctx.lineTo(x, y + r); ctx.arcTo(x, y, x + r, y, r);
    ctx.closePath();
  }
  function fillRR(x, y, w, h, r, fill, stroke, lw) {
    rr(x, y, w, h, r);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 0.06; ctx.stroke(); }
  }
  function worldToScreen(wx, wy) { return { x: (wx - cam.x) * cam.zoom + vw / 2, y: (wy - cam.y) * cam.zoom + vh * YF }; }
  function screenToWorld(sx, sy) { return { x: (sx - vw / 2) / cam.zoom + cam.x, y: (sy - vh * YF) / cam.zoom + cam.y }; }

  function sideCiv(state, side) { return CC.getCiv(side === 'player' ? state.civId : state.rivalCivId); }
  function sideColor(side) { return side === 'player' ? '#2f7fd0' : '#c53a30'; }
  function sideDark(side) { return side === 'player' ? '#173f68' : '#6d1c15'; }

  function resize() {
    dpr = Math.min(2.5, window.devicePixelRatio || 1);
    vw = Math.max(280, window.innerWidth); vh = Math.max(360, window.innerHeight);
    canvas.width = Math.round(vw * dpr); canvas.height = Math.round(vh * dpr);
    canvas.style.width = vw + 'px'; canvas.style.height = vh + 'px';
  }

  function clampCam() {
    if (!game || !game.state) return;
    var w = game.state.world;
    cam.zoom = Math.max(19, Math.min(72, cam.zoom));
    var hw = vw / 2 / cam.zoom, hh = vh * 0.5 / cam.zoom;
    var minX = Math.min(w.w / 2, hw - 0.5), maxX = Math.max(w.w / 2, w.w - hw + 0.5);
    var minY = Math.min(w.h / 2, hh - 2.4), maxY = Math.max(w.h / 2, w.h - hh + 0.3);
    cam.x = Math.max(minX, Math.min(maxX, cam.x));
    cam.y = Math.max(minY, Math.min(maxY, cam.y));
  }

  function centerOn(x, y) {
    cam.x = x; cam.y = y;
    clampCam();
  }

  function resetCamera(state, x, y) {
    cam.zoom = vw < 700 ? Math.max(27, Math.min(44, vw / 10.5)) : 44;
    centerOn(x, y === undefined ? (CC.LAYOUT.player.tc.y + 1.5 + 0.9) : y);
  }

  // ============================================================ DRAWING
  function drawTerrain(state) {
    var w = state.world, tiles = w.tiles, amt = w.amt, time = state.time;
    var half = 0.5;
    var x0 = Math.max(0, Math.floor(cam.x - vw / 2 / cam.zoom) - 1), x1 = Math.min(w.w - 1, Math.ceil(cam.x + vw / 2 / cam.zoom) + 1);
    var y0 = Math.max(0, Math.floor(cam.y - vh * YF / cam.zoom) - 2), y1 = Math.min(w.h - 1, Math.ceil(cam.y + vh * (1 - YF) / cam.zoom) + 2);
    var x, y, i, t, h, hx = 0.5, hy = 0.5;
    // base
    ctx.fillStyle = '#7fa25a';
    ctx.fillRect(cam.x - vw / 2 / cam.zoom - 1, cam.y - vh * YF / cam.zoom - 1, vw / cam.zoom + 2, vh / cam.zoom + 2);

    for (y = y0; y <= y1; y++) {
      for (x = x0; x <= x1; x++) {
        i = y * w.w + x; t = tiles[i]; h = hash(x, y);
        if (t === T.GRASS) {
          ctx.fillStyle = h < 0.34 ? '#7fa25a' : (h < 0.67 ? '#789c54' : '#86a85f');
          ctx.fillRect(x, y, 1.02, 1.02);
          if (h > 0.86) {        // grass tufts
            ctx.strokeStyle = 'rgba(70,105,55,.55)'; ctx.lineWidth = 0.05; ctx.beginPath();
            ctx.moveTo(x + 0.3, y + 0.62); ctx.lineTo(x + 0.26, y + 0.46);
            ctx.moveTo(x + 0.36, y + 0.62); ctx.lineTo(x + 0.40, y + 0.46);
            ctx.stroke();
          } else if (h < 0.06) { // tiny flower
            ctx.fillStyle = h < 0.03 ? '#f5e9b0' : '#e9b6b0'; ctx.beginPath(); ctx.arc(x + 0.7, y + 0.35, 0.055, 0, TAU); ctx.fill();
          }
        } else if (t === T.SAND) {
          ctx.fillStyle = h < 0.5 ? '#e3cf9c' : '#dcc691';
          ctx.fillRect(x, y, 1.02, 1.02);
          ctx.fillStyle = 'rgba(150,120,70,.35)';
          ctx.beginPath(); ctx.arc(x + 0.2 + h * 0.6, y + 0.25 + (1 - h) * 0.5, 0.035, 0, TAU); ctx.fill();
          ctx.beginPath(); ctx.arc(x + 0.75 - h * 0.4, y + 0.72, 0.045, 0, TAU); ctx.fill();
        } else if (t === T.WATER) {
          ctx.fillStyle = h < 0.5 ? '#4a8cb4' : '#4586ae';
          ctx.fillRect(x, y, 1.02, 1.02);
          // animated wave strokes
          ctx.strokeStyle = 'rgba(225,242,252,.30)'; ctx.lineWidth = 0.055; ctx.lineCap = 'round';
          for (var k = 0; k < 2; k++) {
            var wx = x + 0.15 + hash(x * 3 + k, y * 5 + 1) * 0.55, wy = y + 0.2 + hash(x * 5 + 2, y * 3 + k) * 0.6;
            var ph = Math.sin(time * 1.1 + (x + y * 2 + k) * 0.9) * 0.06;
            ctx.globalAlpha = 0.55 + 0.35 * Math.sin(time * 1.3 + x * 0.7 + y * 0.5 + k);
            ctx.beginPath(); ctx.moveTo(wx - 0.14, wy + ph); ctx.quadraticCurveTo(wx, wy - 0.09 + ph, wx + 0.14, wy + ph); ctx.stroke();
          }
          ctx.globalAlpha = 1; ctx.lineCap = 'butt';
          // foam against the shore
          ctx.strokeStyle = 'rgba(240,248,250,.55)'; ctx.lineWidth = 0.1;
          if (x > 0 && tiles[i - 1] !== T.WATER && tiles[i - 1] !== T.BRIDGE) { ctx.beginPath(); ctx.moveTo(x, y + 0.05); ctx.lineTo(x, y + 0.98); ctx.stroke(); }
          if (x < w.w - 1 && tiles[i + 1] !== T.WATER && tiles[i + 1] !== T.BRIDGE) { ctx.beginPath(); ctx.moveTo(x + 1, y + 0.05); ctx.lineTo(x + 1, y + 0.98); ctx.stroke(); }
          if (y > 0 && tiles[i - w.w] !== T.WATER && tiles[i - w.w] !== T.BRIDGE) { ctx.beginPath(); ctx.moveTo(x + 0.05, y); ctx.lineTo(x + 0.98, y); ctx.stroke(); }
          if (y < w.h - 1 && tiles[i + w.w] !== T.WATER && tiles[i + w.w] !== T.BRIDGE) { ctx.beginPath(); ctx.moveTo(x + 0.05, y + 1); ctx.lineTo(x + 0.98, y + 1); ctx.stroke(); }
        } else if (t === T.ROAD) {
          ctx.fillStyle = '#7fa25a'; ctx.fillRect(x, y, 1.02, 1.02);
          fillRR(x + 0.06, y + 0.06, 0.92, 0.92, 0.2, h < 0.5 ? '#c7a56f' : '#be9b64', 'rgba(110,80,40,.35)', 0.04);
          ctx.fillStyle = 'rgba(120,90,55,.4)';
          ctx.beginPath(); ctx.arc(x + 0.3 + h * 0.4, y + 0.35 + (1 - h) * 0.35, 0.04, 0, TAU); ctx.fill();
          ctx.beginPath(); ctx.arc(x + 0.7 - h * 0.3, y + 0.7, 0.035, 0, TAU); ctx.fill();
        } else if (t === T.BRIDGE) {
          ctx.fillStyle = '#4a8cb4'; ctx.fillRect(x, y, 1.02, 1.02);
          fillRR(x + 0.02, y - 0.02, 0.98, 1.06, 0.04, '#a97b4b', '#5b3d22', 0.07);
          ctx.strokeStyle = 'rgba(70,45,22,.55)'; ctx.lineWidth = 0.045;
          ctx.beginPath();
          for (var p = 1; p < 5; p++) { ctx.moveTo(x + 0.02, y + p * 0.2); ctx.lineTo(x + 1.0, y + p * 0.2); }
          ctx.stroke();
          ctx.fillStyle = '#6b4a2a'; ctx.fillRect(x, y - 0.04, 0.1, 1.1); ctx.fillRect(x + 0.92, y - 0.04, 0.1, 1.1);
        } else if (t === T.FOREST) {
          ctx.fillStyle = '#6f9350'; ctx.fillRect(x, y, 1.02, 1.02);
          var f = Math.max(0.35, Math.min(1, amt[i] / CC.REGROW.amt));
          for (var tr = 0; tr < 2; tr++) {
            var ox = x + 0.28 + hash(x * 7 + tr, y * 3) * 0.44, oy = y + 0.3 + hash(x * 3, y * 7 + tr) * 0.4;
            var sz = (0.26 + hash(x + tr, y * 2 + tr) * 0.1) * (0.55 + 0.45 * f);
            ctx.fillStyle = 'rgba(30,50,20,.28)'; ctx.beginPath(); ctx.ellipse(ox + 0.08, oy + 0.14, sz * 0.95, sz * 0.6, 0, 0, TAU); ctx.fill();
            ctx.fillStyle = '#5a3d22'; ctx.fillRect(ox - 0.045, oy + 0.02, 0.09, 0.2);
            ctx.fillStyle = '#35602e'; circle(ox, oy, sz);
            ctx.fillStyle = '#47793a'; circle(ox - sz * 0.25, oy + 0.07, sz * 0.68);
            ctx.fillStyle = '#5c8f47'; circle(ox - sz * 0.3, oy - sz * 0.25, sz * 0.42);
          }
        } else if (t === T.STONE) {
          ctx.fillStyle = '#8b8a80'; ctx.fillRect(x, y, 1.02, 1.02);
          var sf = Math.max(0.25, Math.min(1, amt[i] / 140));
          var rocks = 1 + Math.round(sf * 2);
          for (var r = 0; r < rocks; r++) {
            var rx = x + 0.25 + hash(x * 5 + r, y * 2) * 0.5, ry = y + 0.25 + hash(x * 2, y * 5 + r) * 0.5;
            var rs = (0.14 + hash(x + r, y + r * 3) * 0.1) * (0.6 + 0.4 * sf);
            ctx.fillStyle = '#6f6f68'; ctx.beginPath(); ctx.ellipse(rx + 0.04, ry + 0.06, rs * 1.1, rs * 0.7, 0, 0, TAU); ctx.fill();
            ctx.fillStyle = r ? '#b8bcbd' : '#c7cccd'; circle(rx, ry, rs);
            ctx.fillStyle = 'rgba(255,255,255,.35)'; circle(rx - rs * 0.3, ry - rs * 0.3, rs * 0.35);
          }
        }
      }
    }
  }

  function frame(dtReal) {
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (!game || !game.state || game.mode === 'title') {
      ctx.fillStyle = '#2a1b0e'; ctx.fillRect(0, 0, vw, vh);
      return;
    }
    ctx.clearRect(0, 0, vw, vh);
    var z = cam.zoom * dpr;
    ctx.setTransform(z, 0, 0, z, (vw / 2 - cam.x * cam.zoom) * dpr, (vh * YF - cam.y * cam.zoom) * dpr);
    CC.art.drawScene(game.state);
    // selection box in screen space
    if (boxRect) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var x0 = Math.min(boxRect.x0, boxRect.x1), y0 = Math.min(boxRect.y0, boxRect.y1);
      var w = Math.abs(boxRect.x1 - boxRect.x0), h = Math.abs(boxRect.y1 - boxRect.y0);
      ctx.fillStyle = 'rgba(255,226,140,.16)'; ctx.fillRect(x0, y0, w, h);
      ctx.strokeStyle = 'rgba(255,226,140,.9)'; ctx.lineWidth = 1.5; ctx.setLineDash([6, 4]); ctx.strokeRect(x0, y0, w, h); ctx.setLineDash([]);
    }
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
      pinch = { d0: Math.max(10, Math.hypot(a.x - b.x, a.y - b.y)), z0: cam.zoom, world: screenToWorld(mid.x, mid.y) };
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

  var inputBox = null;

  function onMove(e) {
    if (!drag && !pinch) return;
    var p = localPointer(e);
    if (pointers[e.pointerId]) { pointers[e.pointerId].x = p.x; pointers[e.pointerId].y = p.y; }
    if (pinch && Object.keys(pointers).length >= 2) {
      var ids = Object.keys(pointers), a = pointers[ids[0]], b = pointers[ids[1]];
      var d = Math.max(10, Math.hypot(a.x - b.x, a.y - b.y));
      var mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      cam.zoom = Math.max(19, Math.min(72, pinch.z0 * d / pinch.d0));
      cam.x = pinch.world.x - (mid.x - vw / 2) / cam.zoom;
      cam.y = pinch.world.y - (mid.y - vh * YF) / cam.zoom;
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
      var a = screenToWorld(Math.min(inputBox.x0, inputBox.x1), Math.min(inputBox.y0, inputBox.y1));
      var b = screenToWorld(Math.max(inputBox.x0, inputBox.x1), Math.max(inputBox.y0, inputBox.y1));
      game.selectInBox(a.x, a.y, b.x, b.y, dr.shift);
    } else if (!dr.moved && !cancelled && performance.now() - dr.t < 700) {
      var w = screenToWorld(p.x, p.y);
      game.handleTap(w.x, w.y, dr.shift);
    }
    boxRect = null; inputBox = null;
  }

  function onWheel(e) {
    if (!game || game.mode !== 'playing') return;
    e.preventDefault();
    var w = screenToWorld(e.clientX, e.clientY);
    cam.zoom = Math.max(19, Math.min(72, cam.zoom * Math.exp(-e.deltaY * 0.0014)));
    cam.x = w.x - (e.clientX - vw / 2) / cam.zoom;
    cam.y = w.y - (e.clientY - vh * YF) / cam.zoom;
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
    var step = 1.3;
    if (k === 'ArrowLeft' || k === 'a' || k === 'A') { cam.x -= step; clampCam(); e.preventDefault(); }
    else if (k === 'ArrowRight' || k === 'd' || k === 'D') { cam.x += step; clampCam(); e.preventDefault(); }
    else if (k === 'ArrowUp' || k === 'w' || k === 'W') { cam.y -= step; clampCam(); e.preventDefault(); }
    else if (k === 'ArrowDown' || k === 's' || k === 'S') { cam.y += step; clampCam(); e.preventDefault(); }
    else if (k === '+' || k === '=') { cam.zoom *= 1.15; clampCam(); e.preventDefault(); }
    else if (k === '-' || k === '_') { cam.zoom /= 1.15; clampCam(); e.preventDefault(); }
    else if (k === ' ') { game.togglePause(); e.preventDefault(); }
    else if (k === 'Escape') { if (game.build) game.cancelBuild(); else if (CC.ui) CC.ui.escape(); }
    else if (k === 'g' || k === 'G') { game.selectAllArmy(); }
    else if (k === 'h' || k === 'H') {
      if (game.state.selection.length) game.setStance(game.selectedStance() === 'hold' ? 'aggressive' : 'hold');
    } else if (k === 'r' || k === 'R') { if (game.state.selection.length) game.deselect(); }
  }

  // ============================================================ PUBLIC
  function init(gameRef) {
    game = gameRef;
    canvas = document.getElementById('game');
    ctx = canvas.getContext('2d');
    CC.art.game = game;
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
  CC.art.h = { circle: circle, ring: ring, rr: rr, fillRR: fillRR, hash: hash, sideCiv: sideCiv, sideColor: sideColor, sideDark: sideDark, B: B, TAU: TAU, drawTerrain: drawTerrain };
  CC.art.markers = markers;

  CC.render = {
    init: init, frame: frame, resize: resize, centerOn: centerOn, resetCamera: resetCamera,
    worldToScreen: worldToScreen, screenToWorld: screenToWorld, clampCam: clampCam,
    getCamera: function () { return cam; },
    addMarker: function (x, y, kind) {
      markers.push({ x: x, y: y, t: game && game.state ? game.state.time : 0, kind: kind || 'move' });
      if (markers.length > 12) markers.shift();
    },
    clearMarkers: function () { markers.length = 0; },
    getCanvas: function () { return canvas; }
  };
})(window.CC = window.CC || {});
