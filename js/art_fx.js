/* Crown & Coin - art_fx.js
 * Owner: the light overlay layer above the map canvas and below the HUD.
 * Watches unit and building health in the game state and shows a short hit
 * flash and a floating damage number at the point of the hit. It only reads
 * state and uses CC.render.worldToScreen; it changes no game rules.
 */
(function (CC) {
  'use strict';

  var layer = null;
  var prevU = {}, prevB = {}, lastHit = {};
  var pool = [], live = 0, MAX = 20;
  var THROTTLE = 0.24;           // game seconds between numbers on one target

  function ensure() {
    if (layer && layer.parentNode) return;
    layer = document.createElement('div');
    layer.id = 'fxLayer';
    layer.setAttribute('aria-hidden', 'true');
    var canvas = document.getElementById('game');
    if (canvas && canvas.parentNode) canvas.parentNode.insertBefore(layer, canvas.nextSibling);
    else document.body.appendChild(layer);
  }

  function makeEl(cls) {
    var d = document.createElement('div');
    d.className = cls;
    d.style.display = 'none';
    layer.appendChild(d);
    return d;
  }

  function spawn(text, x, y, kind) {
    if (!layer) return;
    if (live >= MAX) return;
    var d;
    if (pool.length) d = pool.pop();
    else d = makeEl('fx-num');
    d.className = 'fx-num ' + kind;
    d.textContent = text;
    d.style.left = Math.round(x) + 'px';
    d.style.top = Math.round(y) + 'px';
    d.style.display = 'block';
    d.style.animation = 'none';
    /* restart the CSS animation on a reused node */
    void d.offsetWidth;
    d.style.animation = '';
    live++;
    clearTimeout(d._t);
    d._t = setTimeout(function () {
      d.style.display = 'none';
      live = Math.max(0, live - 1);
      pool.push(d);
    }, 900);
  }

  function hurt(id, x, y, dmg, now, kind) {
    if (lastHit[id] && now - lastHit[id] < THROTTLE) return;
    lastHit[id] = now;
    var p = CC.render.worldToScreen(x, y);
    if (!p || p.x < -40 || p.y < -40 || p.x > window.innerWidth + 40 || p.y > window.innerHeight + 40) return;
    spawn('-' + Math.max(1, Math.round(dmg)), p.x, p.y - 14, kind);
  }

  function frame(dt) {
    var game = CC.game;
    if (!game || game.mode !== 'playing' || !game.state) return;
    ensure();
    var st = game.state, now = st.time || 0, i, u, b, k;
    var seen = 0;

    for (i = 0; i < st.units.length; i++) {
      u = st.units[i];
      k = 'u' + u.id;
      var ph = prevU[k];
      if (ph !== undefined && u.hp < ph - 0.5) {
        hurt(k, u.x, u.y, ph - u.hp, now, u.side === 'player' ? 'hurt' : 'foe');
      }
      prevU[k] = u.hp;
      seen++;
    }
    if (seen === 0 && Object.keys(prevU).length > 0) prevU = {};

    for (i = 0; i < st.buildings.length; i++) {
      b = st.buildings[i];
      k = 'b' + b.id;
      var pb = prevB[k];
      if (pb !== undefined && b.hp < pb - 0.5) {
        hurt(k, b.x + b.w / 2, b.y + b.h / 2, pb - b.hp, now, b.side === 'player' ? 'hurt' : 'foe');
      }
      prevB[k] = b.hp;
    }
  }

  function clear() {
    prevU = {}; prevB = {}; lastHit = {};
    if (!layer) return;
    for (var i = layer.children.length - 1; i >= 0; i--) {
      var d = layer.children[i];
      if (d._t) clearTimeout(d._t);
      layer.removeChild(d);
    }
    pool = []; live = 0;
  }

  CC.artFx = { frame: frame, clear: clear };
})(window.CC = window.CC || {});
