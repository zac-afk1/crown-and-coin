/* Crown & Coin - render_buildings2.js
 * Owner: worker count badge above buildings that need workers (gold mine,
 * brick maker, farm, sawmill, quarry, woodcutter). All building bodies are
 * painted by CC.BA.PAINT (js/art_buildings*.js, including the goldmine and
 * brickmaker painters in js/art_buildings7.js) and drawn by
 * js/render_buildings.js with shadows, smoke, flags, scaffold and damage.
 */
(function (CC) {
  'use strict';
  var A = CC.art, iso = CC.iso, TAU = Math.PI * 2;
  var drawBase = A.drawBuilding;
  var BUILDINGS = CC.BUILDINGS;

  function ctxNow() { return iso.ctx; }

  // Rounded badge with a small worker silhouette, count text and a state colour.
  function workerBadge(x, y, txt, active, warn) {
    var c = ctxNow();
    if (!c) return;
    c.fillStyle = active ? 'rgba(28,18,8,.82)' : 'rgba(28,18,8,.62)';
    c.strokeStyle = warn ? '#e8c14a' : active ? '#f0d27a' : 'rgba(240,210,122,.55)';
    c.lineWidth = 1.4;
    c.beginPath();
    c.moveTo(x - 15 + 7, y - 8); c.lineTo(x + 15 - 7, y - 8);
    c.quadraticCurveTo(x + 15, y - 8, x + 15, y - 8 + 7);
    c.lineTo(x + 15, y + 8 - 6); c.quadraticCurveTo(x + 15, y + 8, x + 15 - 6, y + 8);
    c.lineTo(x - 15 + 6, y + 8); c.quadraticCurveTo(x - 15, y + 8, x - 15, y + 8 - 6);
    c.lineTo(x - 15, y - 8 + 7); c.quadraticCurveTo(x - 15, y - 8, x - 15 + 7, y - 8);
    c.closePath(); c.fill(); c.stroke();
    c.fillStyle = active ? '#ffe9a8' : '#d9cfb4';
    c.beginPath(); c.arc(x - 9, y - 2.4, 2.2, 0, TAU); c.fill();
    c.beginPath(); c.ellipse(x - 9, y + 2.6, 3.4, 2.8, 0, Math.PI, 0); c.fill();
    c.fillStyle = active ? '#fff3cf' : '#cfc5aa';
    c.font = 'bold 10px Georgia, serif'; c.textAlign = 'left'; c.textBaseline = 'middle';
    c.fillText(txt, x - 4, y + 0.6);
  }
  A.workerBadge = workerBadge;

  // Wrap the painted building draw: add the live worker badge above it.
  A.drawBuilding = function (b, state, opts) {
    var ghost = !!(opts && opts.ghost);
    drawBase(b, state, opts);
    if (ghost) return;
    var def = BUILDINGS[b.type];
    if (!def || !def.workers) return;
    var topFn = A.buildingTop || function () { return 48; };
    var z = CC.world.elevAt(state.world, b.x + b.w / 2, b.y + b.h / 2);
    var x = iso.bx(b.x + b.w / 2, b.y + b.h / 2);
    var y = iso.by(b.x + b.w / 2, b.y + b.h / 2, z + topFn(b.type) + 12);
    var count = b.workers ? b.workers.length : 0;
    workerBadge(x, y, count + '/' + def.workers, count > 0, b.status === 'noworkers' && count > 0);
  };
})(window.CC = window.CC || {});
