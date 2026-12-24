/* Crown & Coin - render_buildings.js
 * Owner: canvas drawing of every building type (art, smoke, damage, warning
 * signs). Part of the map renderer: the canvas and the drawing helpers come
 * from js/render.js through CC.art.
 */
(function (CC) {
  'use strict';
  var A = CC.art, H = A.h, B = H.B, TAU = H.TAU;
  var circle = H.circle, ring = H.ring, rr = H.rr, fillRR = H.fillRR, hash = H.hash, sideCiv = H.sideCiv, sideColor = H.sideColor;
  var ctx = null;
  function setCtx(c) { ctx = c; }

  function banner(x, y, col, pole) {
    ctx.strokeStyle = '#3a2413'; ctx.lineWidth = 0.05;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - (pole || 0.6)); ctx.stroke();
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.moveTo(x, y - (pole || 0.6)); ctx.lineTo(x + 0.36, y - (pole || 0.6) + 0.11); ctx.lineTo(x, y - (pole || 0.6) + 0.24); ctx.closePath(); ctx.fill();
  }

  function smoke(x, y, time, seed) {
    for (var k = 0; k < 3; k++) {
      var f = ((time * 0.45 + seed * 0.37 + k / 3) % 1);
      ctx.fillStyle = 'rgba(240,236,226,' + (0.5 * (1 - f)) + ')';
      circle(x + Math.sin((time + k) * 1.3 + seed) * 0.1 + f * 0.22, y - f * 0.75, 0.09 + f * 0.12);
    }
  }

  function drawBuilding(b, state, opts) {
    opts = opts || {};
    var civ = sideCiv(state, b.side), col = civ.colors, time = state.time, def = B[b.type];
    var x = b.x, y = b.y, w = b.w, h = b.h, cx = x + w / 2, cy = y + h / 2;
    var ghost = opts.ghost;
    var team = sideColor(b.side);

    if (!ghost) {
      ctx.fillStyle = 'rgba(25,18,8,.28)';
      rr(x + 0.12, y + 0.2, w - 0.08, h - 0.08, 0.24); ctx.fill();
    }
    ctx.lineJoin = 'round';

    if (b.type === 'house') {
      fillRR(x + 0.16, y + 0.2, 1.7, 1.62, 0.2, '#cdb88c', 'rgba(80,60,30,.35)', 0.05);
      // walls
      fillRR(x + 0.36, y + 0.42, 1.3, 1.18, 0.06, '#efe0c0', '#5b3f24', 0.06);
      // door + window
      ctx.fillStyle = '#6b4423'; ctx.fillRect(x + 0.9, y + 1.2, 0.24, 0.38);
      ctx.fillStyle = '#f6d77a'; ctx.fillRect(x + 0.52, y + 1.0, 0.2, 0.2); ctx.fillRect(x + 18.5 - 17.3, y + 1.0, 0.2, 0.2);
      // roof
      if (b.level === 1) {
        fillRR(x + 0.24, y + 0.28, 1.54, 0.82, 0.14, '#c9a35a', '#6b4c20', 0.07);
        ctx.strokeStyle = 'rgba(120,85,35,.5)'; ctx.lineWidth = 0.045; ctx.beginPath();
        for (var r = 0; r < 4; r++) { ctx.moveTo(x + 0.36 + r * 0.34, y + 0.36); ctx.lineTo(x + 0.42 + r * 0.34, y + 1.02); }
        ctx.stroke();
        fillRR(x + 0.24, y + 0.24, 1.54, 0.16, 0.08, '#b58e47', '#6b4c20', 0.05);
      } else {
        fillRR(x + 0.2, y + 0.24, 1.62, 0.9, 0.14, '#6c7f99', '#33415a', 0.07);
        ctx.strokeStyle = 'rgba(30,45,70,.4)'; ctx.lineWidth = 0.04; ctx.beginPath();
        for (var r2 = 0; r2 < 4; r2++) { ctx.moveTo(x + 0.34 + r2 * 0.36, y + 0.32); ctx.lineTo(x + 0.42 + r2 * 0.36, y + 1.06); }
        ctx.stroke();
        // dormer windows + chimney
        fillRR(x + 0.62, y + 0.46, 0.26, 0.24, 0.05, '#f6d77a', '#33415a', 0.05);
        fillRR(x + 1.16, y + 0.48, 0.26, 0.24, 0.05, '#f6d77a', '#33415a', 0.05);
        fillRR(x + 1.48, y + 0.12, 0.22, 0.34, 0.04, '#9b8a76', '#4b3a28', 0.05);
        if (!ghost) smoke(x + 1.6, y + 0.12, time, b.id * 1.7);
      }
      if (!ghost && !b.served) {
        // little bucket / warning bubble
        drawBubble(x + w - 0.22, y + 0.14, '!', '#a3301f');
      }
    } else if (b.type === 'towncenter') {
      fillRR(x + 0.12, y + 0.12, 2.76, 2.76, 0.3, '#cbb894', '#6b5237', 0.08);
      ctx.strokeStyle = 'rgba(107,82,55,.35)'; ctx.lineWidth = 0.04;
      ctx.strokeRect(x + 0.36, y + 0.36, 2.28, 2.28);
      // corner towers
      [[0.5, 0.5], [2.5, 0.5], [0.5, 2.5], [2.5, 2.5]].forEach(function (p) {
        ctx.fillStyle = '#b3a894'; circle(x + p[0], y + p[1], 0.3);
        ctx.strokeStyle = '#5b4a35'; ctx.lineWidth = 0.06; ring(x + p[0], y + p[1], 0.3);
        ctx.fillStyle = col.main; circle(x + p[0], y + p[1], 0.17);
        ctx.fillStyle = col.trim; circle(x + p[0], y + p[1], 0.06);
      });
      // keep
      fillRR(x + 0.86, y + 0.82, 1.28, 1.3, 0.08, '#c4bba8', '#4b3a28', 0.08);
      // crenellations
      ctx.fillStyle = '#b3a894';
      for (var c = 0; c < 5; c++) { ctx.fillRect(x + 0.86 + c * 0.27, y + 0.74, 0.16, 0.17); }
      // roof pavilion
      fillRR(x + 1.0, y + 1.0, 1.0, 0.88, 0.1, col.main, col.dark, 0.07);
      ctx.strokeStyle = 'rgba(0,0,0,.22)'; ctx.lineWidth = 0.04; ctx.beginPath();
      ctx.moveTo(x + 1.5, y + 1.0); ctx.lineTo(x + 1.5, y + 1.88); ctx.moveTo(x + 1.0, y + 1.44); ctx.lineTo(x + 2.0, y + 1.44); ctx.stroke();
      fillRR(x + 1.36, y + 1.3, 0.28, 0.28, 0.05, col.trim, col.dark, 0.04);
      // gate
      fillRR(x + 1.34, y + 1.86, 0.32, 0.4, 0.14, '#4b3a28', '#2c1f14', 0.05);
      // banner
      banner(x + 1.5, y + 0.74, team, 0.72);
      ctx.fillStyle = col.trim; circle(x + 1.5, y + 0.06, 0.07);
    } else if (b.type === 'market') {
      fillRR(x + 0.12, y + 0.14, 1.76, 1.72, 0.2, '#e2cf9f', '#8a6a3a', 0.07);
      // stalls
      function stall(sx, sy, c1, c2) {
        fillRR(sx, sy + 0.34, 0.74, 0.44, 0.05, '#8a5a2b', '#4b2f1c', 0.05);
        for (var s = 0; s < 4; s++) {
          ctx.fillStyle = s % 2 ? c2 : c1;
          ctx.beginPath(); ctx.moveTo(sx + s * 0.185, sy + 0.36); ctx.lineTo(sx + (s + 1) * 0.185, sy + 0.36);
          ctx.lineTo(sx + (s + 1) * 0.185, sy + 0.16); ctx.lineTo(sx + s * 0.185 + 0.02, sy + 0.08); ctx.closePath(); ctx.fill();
        }
        ctx.strokeStyle = '#4b2f1c'; ctx.lineWidth = 0.045; ctx.beginPath(); ctx.moveTo(sx, sy + 0.36); ctx.lineTo(sx + 0.74, sy + 0.36); ctx.stroke();
      }
      stall(x + 0.26, y + 0.3, col.main, col.light);
      stall(x + 1.0, y + 0.92, col.trim, col.light);
      // goods
      ctx.fillStyle = '#c9823a'; circle(x + 0.42, y + 0.9, 0.1); circle(x + 0.64, y + 0.94, 0.09);
      ctx.fillStyle = '#8a5a2b'; circle(x + 1.14, y + 1.5, 0.1); circle(x + 1.36, y + 1.56, 0.09);
      ctx.fillStyle = '#b3282d'; circle(x + 1.52, y + 1.5, 0.08);
    } else if (b.type === 'woodcutter') {
      fillRR(x + 0.16, y + 0.2, 1.7, 1.6, 0.22, '#cdb88c', 'rgba(80,60,30,.3)', 0.05);
      fillRR(x + 0.3, y + 0.34, 0.95, 0.82, 0.08, '#e6d2a8', '#5b3f24', 0.06);
      fillRR(x + 0.24, y + 0.28, 1.07, 0.42, 0.1, '#8a5a3a', '#4b2f1c', 0.06);
      ctx.fillStyle = '#6b4423'; ctx.fillRect(x + 0.64, y + 0.86, 0.24, 0.3);
      // log pile
      ctx.strokeStyle = '#4b2f1c'; ctx.lineWidth = 0.05;
      ctx.fillStyle = '#a9743f'; circle(x + 1.5, y + 1.28, 0.17); circle(x + 1.82, y + 1.28, 0.17); circle(x + 1.66, y + 0.98, 0.17);
      ctx.strokeStyle = 'rgba(240,220,180,.55)'; ctx.lineWidth = 0.04;
      ring(x + 1.5, y + 1.28, 0.08); ring(x + 1.82, y + 1.28, 0.08); ring(x + 1.66, y + 0.98, 0.08);
      // stump + axe
      ctx.fillStyle = '#8a5a2b'; circle(x + 1.42, y + 0.62, 0.16);
      ctx.strokeStyle = '#d9d9d9'; ctx.lineWidth = 0.05; ctx.beginPath(); ctx.moveTo(x + 1.42, y + 0.62); ctx.lineTo(x + 1.62, y + 0.4); ctx.stroke();
      if (!ghost && b.status === 'nosrc') drawBubble(x + w - 0.22, y + 0.14, '!', '#a3301f');
    } else if (b.type === 'sawmill') {
      fillRR(x + 0.16, y + 0.2, 1.7, 1.6, 0.22, '#cdb88c', 'rgba(80,60,30,.3)', 0.05);
      fillRR(x + 0.28, y + 0.34, 1.0, 0.86, 0.08, '#e9d8b4', '#5b3f24', 0.06);
      fillRR(x + 0.22, y + 0.28, 1.12, 0.4, 0.1, '#b98a4a', '#5b3f24', 0.06);
      ctx.fillStyle = '#6b4423'; ctx.fillRect(x + 0.64, y + 0.9, 0.24, 0.28);
      // saw blade
      var ang = ghost ? 0 : time * 2.2;
      ctx.save(); ctx.translate(x + 1.56, y + 1.0); ctx.rotate(ang);
      ctx.fillStyle = '#d7dde0'; circle(0, 0, 0.33);
      ctx.strokeStyle = '#5c666b'; ctx.lineWidth = 0.06; ring(0, 0, 0.33);
      ctx.fillStyle = '#8a5a2b'; circle(0, 0, 0.09);
      ctx.strokeStyle = '#7c8589'; ctx.lineWidth = 0.045;
      ctx.beginPath(); for (var s = 0; s < 6; s++) { ctx.moveTo(0, 0); ctx.lineTo(Math.cos(s * TAU / 6) * 0.3, Math.sin(s * TAU / 6) * 0.3); } ctx.stroke();
      ctx.restore();
      // plank pile
      fillRR(x + 1.34, y + 1.42, 0.46, 0.12, 0.03, '#d9b47a', '#6b4c20', 0.04);
      fillRR(x + 1.38, y + 1.28, 0.44, 0.12, 0.03, '#e3c186', '#6b4c20', 0.04);
      if (!ghost && b.status === 'noinput') drawBubble(x + w - 0.22, y + 0.14, '!', '#a3301f');
    } else if (b.type === 'quarry') {
      fillRR(x + 0.1, y + 0.12, 1.8, 1.76, 0.2, '#8b8a80', '#55534b', 0.07);
      ctx.fillStyle = '#6f6f68'; ctx.beginPath(); ctx.ellipse(cx + 0.1, cy + 0.08, 0.62, 0.46, 0.3, 0, TAU); ctx.fill();
      ctx.fillStyle = '#a5a8a5'; ctx.beginPath(); ctx.ellipse(cx, cy, 0.54, 0.4, 0.3, 0, TAU); ctx.fill();
      fillRR(x + 0.24, y + 0.26, 0.46, 0.36, 0.05, '#c3c9cc', '#4a4f52', 0.06);
      fillRR(x + 0.76, y + 0.3, 0.4, 0.32, 0.05, '#b3b9bc', '#4a4f52', 0.06);
      fillRR(x + 1.3, y + 1.24, 0.44, 0.38, 0.05, '#c3c9cc', '#4a4f52', 0.06);
      // crane
      ctx.strokeStyle = '#5b3d22'; ctx.lineWidth = 0.08; ctx.beginPath(); ctx.moveTo(x + 1.56, y + 1.1); ctx.lineTo(x + 1.56, y + 0.5); ctx.lineTo(x + 1.02, y + 0.5); ctx.stroke();
      ctx.strokeStyle = '#3a2a1a'; ctx.lineWidth = 0.035; ctx.beginPath(); ctx.moveTo(x + 1.06, y + 0.5); ctx.lineTo(x + 1.06, y + 0.82); ctx.stroke();
      ctx.fillStyle = '#b8bcbd'; circle(x + 1.06, y + 0.86, 0.09);
      if (!ghost && b.status === 'depleted') drawBubble(x + w - 0.22, y + 0.14, '!', '#a3301f');
    } else if (b.type === 'farm') {
      fillRR(x + 0.1, y + 0.1, 1.8, 1.8, 0.16, '#d9b24c', '#8a6a2a', 0.07);
      ctx.strokeStyle = 'rgba(150,110,35,.6)'; ctx.lineWidth = 0.055; ctx.lineCap = 'round';
      ctx.beginPath();
      for (var r3 = 0; r3 < 6; r3++) {
        ctx.moveTo(x + 0.2, y + 0.3 + r3 * 0.27); ctx.lineTo(x + 1.8, y + 0.3 + r3 * 0.27);
      }
      ctx.stroke(); ctx.lineCap = 'butt';
      ctx.fillStyle = 'rgba(245,220,140,.85)';
      for (var g = 0; g < 9; g++) { ctx.beginPath(); ctx.ellipse(x + 0.3 + hash(g, 3) * 1.4, y + 0.3 + hash(4, g) * 1.4, 0.035, 0.085, 0.3, 0, TAU); ctx.fill(); }
      // little barn
      fillRR(x + 0.14, y + 0.14, 0.52, 0.42, 0.05, '#efe0c0', '#5b3f24', 0.05);
      fillRR(x + 0.1, y + 0.1, 0.6, 0.2, 0.06, '#a34a3a', '#5b2a20', 0.05);
    } else if (b.type === 'mill') {
      fillRR(x + 0.3, y + 0.3, 1.4, 1.4, 0.2, '#cdb88c', 'rgba(80,60,30,.3)', 0.05);
      ctx.fillStyle = '#e8dcc2'; circle(cx, cy, 0.56);
      ctx.strokeStyle = '#5b3f24'; ctx.lineWidth = 0.07; ring(cx, cy, 0.56);
      fillRR(cx - 0.2, cy + 0.24, 0.4, 0.36, 0.12, '#6b4423', '#3a2413', 0.05);
      // sails
      var a = ghost ? 0.4 : time * 0.7 + b.id;
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(a);
      for (var s2 = 0; s2 < 4; s2++) {
        ctx.rotate(Math.PI / 2);
        ctx.strokeStyle = '#5b3f24'; ctx.lineWidth = 0.08; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -1.02); ctx.stroke();
        ctx.fillStyle = '#f3e6c8'; ctx.fillRect(-0.15, -0.95, 0.3, 0.62);
        ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 0.035; ctx.strokeRect(-0.15, -0.95, 0.3, 0.62);
        ctx.beginPath(); ctx.moveTo(-0.15, -0.75); ctx.lineTo(0.15, -0.75); ctx.moveTo(-0.15, -0.56); ctx.lineTo(0.15, -0.56); ctx.stroke();
      }
      ctx.restore();
      ctx.fillStyle = col.trim; circle(cx, cy, 0.11);
    } else if (b.type === 'bakery') {
      fillRR(x + 0.16, y + 0.2, 1.7, 1.6, 0.22, '#cdb88c', 'rgba(80,60,30,.3)', 0.05);
      fillRR(x + 0.3, y + 0.38, 0.95, 0.8, 0.08, '#efe0c0', '#5b3f24', 0.06);
      fillRR(x + 0.24, y + 0.3, 1.07, 0.42, 0.1, '#c26a3a', '#6b3a20', 0.06);
      ctx.fillStyle = '#6b4423'; ctx.fillRect(x + 0.64, y + 0.86, 0.24, 0.3);
      // oven
      ctx.fillStyle = '#b8a48a'; circle(x + 1.52, y + 1.12, 0.42);
      ctx.strokeStyle = '#5b4a35'; ctx.lineWidth = 0.06; ring(x + 1.52, y + 1.12, 0.42);
      ctx.fillStyle = '#3a2413'; ctx.beginPath(); ctx.arc(x + 1.52, y + 1.18, 0.24, Math.PI, 0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#f2a03a'; ctx.beginPath(); ctx.arc(x + 1.52, y + 1.2, 0.14, Math.PI, 0); ctx.closePath(); ctx.fill();
      fillRR(x + 1.38, y + 0.36, 0.22, 0.3, 0.04, '#9b8a76', '#4b3a28', 0.05);
      if (!ghost) smoke(x + 1.49, y + 0.34, time, b.id * 1.3);
      // bread sign
      ctx.fillStyle = '#c9823a'; ctx.beginPath(); ctx.ellipse(x + 1.5, y + 1.68, 0.24, 0.13, 0, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 0.045; ctx.beginPath(); ctx.moveTo(x + 1.4, y + 1.66); ctx.lineTo(x + 1.46, y + 1.72); ctx.moveTo(x + 1.52, y + 1.64); ctx.lineTo(x + 1.58, y + 1.7); ctx.stroke();
      if (!ghost && b.status === 'noinput') drawBubble(x + w - 0.22, y + 0.14, '!', '#a3301f');
    } else if (b.type === 'brewery') {
      fillRR(x + 0.16, y + 0.2, 1.7, 1.6, 0.22, '#cdb88c', 'rgba(80,60,30,.3)', 0.05);
      fillRR(x + 0.3, y + 0.38, 0.92, 0.8, 0.08, '#e6d2a8', '#5b3f24', 0.06);
      fillRR(x + 0.24, y + 0.3, 1.04, 0.42, 0.1, '#8a5a2b', '#4b2f1c', 0.06);
      ctx.fillStyle = '#6b4423'; ctx.fillRect(x + 0.62, y + 0.86, 0.24, 0.3);
      // copper vat + barrel
      ctx.fillStyle = '#b5763a'; circle(x + 1.42, y + 1.02, 0.34);
      ctx.strokeStyle = '#5b3a1c'; ctx.lineWidth = 0.06; ring(x + 1.42, y + 1.02, 0.34);
      ctx.fillStyle = '#e3b45f'; circle(x + 1.42, y + 1.02, 0.2);
      fillRR(x + 1.42, y + 1.36, 0.52, 0.4, 0.16, '#a9743f', '#4b2f1c', 0.06);
      ctx.strokeStyle = '#5b3a1c'; ctx.lineWidth = 0.05; ctx.beginPath(); ctx.moveTo(x + 1.5, y + 1.4); ctx.lineTo(x + 1.5, y + 1.72); ctx.moveTo(x + 1.86, y + 1.4); ctx.lineTo(x + 1.86, y + 1.72); ctx.stroke();
      fillRR(x + 1.3, y + 0.36, 0.22, 0.3, 0.04, '#9b8a76', '#4b3a28', 0.05);
      if (!ghost) smoke(x + 1.41, y + 0.34, time, b.id * 0.9);
      if (!ghost && b.status === 'noinput') drawBubble(x + w - 0.22, y + 0.14, '!', '#a3301f');
    } else if (b.type === 'church') {
      fillRR(x + 0.2, y + 0.24, 1.6, 1.56, 0.16, '#cdb88c', 'rgba(80,60,30,.3)', 0.05);
      fillRR(x + 0.42, y + 0.62, 1.16, 1.0, 0.06, '#e6d9bd', '#5b4a35', 0.07);
      // roof
      fillRR(x + 0.36, y + 0.56, 1.28, 0.6, 0.12, '#7a6a55', '#3f3428', 0.07);
      ctx.strokeStyle = 'rgba(40,30,20,.35)'; ctx.lineWidth = 0.04; ctx.beginPath();
      ctx.moveTo(x + 0.4, y + 0.86); ctx.lineTo(x + 1.6, y + 0.86); ctx.stroke();
      // tower
      fillRR(x + 0.82, y + 0.16, 0.36, 0.52, 0.04, '#d9cdb2', '#5b4a35', 0.06);
      fillRR(x + 0.78, y + 0.12, 0.44, 0.16, 0.05, col.main, col.dark, 0.05);
      ctx.strokeStyle = col.trim; ctx.lineWidth = 0.07; ctx.beginPath(); ctx.moveTo(x + 1.0, y + 0.1); ctx.lineTo(x + 1.0, y - 0.2); ctx.moveTo(x + 0.9, y - 0.1); ctx.lineTo(x + 1.1, y - 0.1); ctx.stroke();
      // door + rose window
      fillRR(x + 0.88, y + 1.24, 0.28, 0.38, 0.12, '#4b3a28', '#2c1f14', 0.05);
      ctx.fillStyle = '#f6d77a'; circle(x + 1.0, y + 1.12, 0.1);
      ctx.strokeStyle = '#5b4a35'; ctx.lineWidth = 0.04; ring(x + 1.0, y + 1.12, 0.1);
    } else if (b.type === 'barracks') {
      fillRR(x + 0.16, y + 0.2, 1.7, 1.6, 0.22, '#c2b593', 'rgba(80,60,30,.35)', 0.05);
      fillRR(x + 0.36, y + 0.56, 1.3, 1.02, 0.08, '#cdc3ad', '#4b3a28', 0.07);
      // roof
      fillRR(x + 0.28, y + 0.4, 1.46, 0.56, 0.12, '#59606e', '#2f3440', 0.07);
      ctx.fillStyle = col.trim; ctx.fillRect(x + 1.36, y + 0.66, 0.26, 0.3);
      // door + swords
      fillRR(x + 0.86, y + 1.12, 0.3, 0.42, 0.06, '#4b3a28', '#2c1f14', 0.05);
      ctx.strokeStyle = '#d9d9d9'; ctx.lineWidth = 0.06; ctx.beginPath();
      ctx.moveTo(x + 0.62, y + 1.66); ctx.lineTo(x + 0.9, y + 1.4); ctx.moveTo(x + 1.4, y + 1.66); ctx.lineTo(x + 1.12, y + 1.4); ctx.stroke();
      ctx.strokeStyle = col.trim; ctx.lineWidth = 0.055; ctx.beginPath();
      ctx.moveTo(x + 0.62, y + 1.58); ctx.lineTo(x + 0.72, y + 1.68); ctx.moveTo(x + 1.4, y + 1.58); ctx.lineTo(x + 1.3, y + 1.68); ctx.stroke();
      // training dummy + banner
      ctx.fillStyle = '#8a5a2b'; circle(x + 0.34, y + 1.5, 0.14); ctx.strokeStyle = '#5b3d22'; ctx.lineWidth = 0.06;
      ctx.beginPath(); ctx.moveTo(x + 0.34, y + 1.5); ctx.lineTo(x + 0.34, y + 1.76); ctx.moveTo(x + 0.16, y + 1.56); ctx.lineTo(x + 0.52, y + 1.56); ctx.stroke();
      banner(x + 1.62, y + 0.42, team, 0.56);
    } else if (b.type === 'tower') {
      fillRR(x + 0.24, y + 0.24, 1.52, 1.5, 0.3, '#cdb88c', 'rgba(80,60,30,.3)', 0.05);
      ctx.fillStyle = '#9fa5a7'; circle(cx, cy, 0.62);
      ctx.strokeStyle = '#4a4f52'; ctx.lineWidth = 0.09; ring(cx, cy, 0.62);
      // crenellations
      ctx.fillStyle = '#c3c9cc';
      for (var k2 = 0; k2 < 8; k2++) { var a2 = k2 * TAU / 8 + 0.2; ctx.fillRect(cx + Math.cos(a2) * 0.6 - 0.09, cy + Math.sin(a2) * 0.6 - 0.09, 0.18, 0.18); }
      ctx.fillStyle = '#7b8184'; circle(cx, cy, 0.34);
      ctx.fillStyle = '#3a3f42'; ctx.fillRect(cx - 0.05, cy - 0.16, 0.1, 0.32);
      banner(cx + 0.1, cy - 0.28, team, 0.62);
      ctx.fillStyle = col.trim; circle(cx, cy + 0.02, 0.09);
      if (!ghost && b.hp < b.maxHp) drawBuildingHp(x + 0.35, y - 0.06, 1.3, b.hp / b.maxHp);
    }

    // damage marks + hp bar
    if (!ghost) {
      if (b.hitT > 0) { ctx.fillStyle = 'rgba(255,240,200,' + Math.min(0.55, b.hitT * 1.6) + ')'; rr(x + 0.1, y + 0.1, w - 0.16, h - 0.16, 0.2); ctx.fill(); }
      if (b.hp < b.maxHp && b.type !== 'tower') drawBuildingHp(x + 0.25, y - 0.12, w - 0.5, b.hp / b.maxHp);
      if (b.hp < b.maxHp * 0.6) {
        ctx.fillStyle = 'rgba(40,30,20,.5)';
        circle(x + 0.4 + hash(b.id, 1) * (w - 0.8), y + 0.5 + hash(b.id, 2) * (h - 1), 0.12);
        circle(x + 0.4 + hash(b.id, 3) * (w - 0.8), y + 0.5 + hash(b.id, 4) * (h - 1), 0.09);
      }
      if (b.type !== 'house' && b.hp < b.maxHp * 0.75) smoke(x + w * 0.7, y + 0.3, time, b.id * 2.1);
    }
  }

  function drawBuildingHp(x, y, w, frac) {
    frac = Math.max(0, Math.min(1, frac));
    ctx.fillStyle = 'rgba(20,12,6,.7)'; rr(x, y, w, 0.13, 0.06); ctx.fill();
    ctx.fillStyle = frac > 0.55 ? '#7fc25a' : frac > 0.28 ? '#e8c14a' : '#d9563f';
    if (frac > 0) { rr(x + 0.02, y + 0.025, Math.max(0.04, (w - 0.04) * frac), 0.08, 0.04); ctx.fill(); }
  }

  function drawBubble(x, y, txt, col) {
    ctx.fillStyle = '#fff4d6'; circle(x, y, 0.3);
    ctx.strokeStyle = 'rgba(90,60,30,.75)'; ctx.lineWidth = 0.055; ring(x, y, 0.3);
    ctx.fillStyle = col; ctx.font = 'bold 0.44px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(txt, x, y + 0.02);
  }

  A.setCtxB = setCtx;
  A.drawBuilding = drawBuilding;
})(window.CC = window.CC || {});
