/* Crown & Coin - art_units.js
 * Owner: shared kit for the unit artwork in js/art_units_*.js and
 * js/render_units*.js: frame table, drawing primitives, civ look, heraldry,
 * shields and the pavise. Every frame is posed by hand in code and drawn ONCE
 * into an offscreen sheet per civ + role; the scene only blits the right cell.
 * No image files.
 *
 * Frame sheet layout: 8 columns x 6 rows of 100 x 100 px cells, feet at (50, 88).
 * Actions and their frame counts live in CC.unitArt.ACTIONS.
 */
(function (CC) {
  'use strict';
  var TAU = Math.PI * 2;
  var CELL = 100, OX = 50, OY = 88, COLS = 8, ROWS = 6;

  var ACTIONS = [
    { id: 'idle',    start: 0,  n: 4,  dur: 0.30,  loop: true },
    { id: 'walk',    start: 4,  n: 6,  dur: 0.10,  loop: true },
    { id: 'attack',  start: 10, n: 8,  dur: 0.085, loop: false },
    { id: 'work',    start: 18, n: 6,  dur: 0.085, loop: true },
    { id: 'harvest', start: 24, n: 8,  dur: 0.11,  loop: true },
    { id: 'carry',   start: 32, n: 6,  dur: 0.105, loop: true },
    { id: 'hurt',    start: 38, n: 2,  dur: 0.11,  loop: false },
    { id: 'die',     start: 40, n: 6,  dur: 0.085, loop: false }
  ];
  var ACT = {};
  ACTIONS.forEach(function (a) { ACT[a.id] = a; });

  // ---------- tiny colour helpers ----------
  function rgb(h) { var n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function sh(h, f) {
    if (h.charAt(0) !== '#') return h;
    var c = rgb(h);
    return 'rgb(' + Math.max(0, Math.min(255, Math.round(c[0] * f))) + ',' + Math.max(0, Math.min(255, Math.round(c[1] * f))) + ',' + Math.max(0, Math.min(255, Math.round(c[2] * f))) + ')';
  }
  function mix(h1, h2, t) {
    var a = rgb(h1), b = rgb(h2);
    return 'rgb(' + Math.round(a[0] + (b[0] - a[0]) * t) + ',' + Math.round(a[1] + (b[1] - a[1]) * t) + ',' + Math.round(a[2] + (b[2] - a[2]) * t) + ')';
  }
  var INK = 'rgba(34,20,8,.72)';

  // ---------- drawing primitives (all in a cell whose feet are at 0,0) ----------
  function circ(c, x, y, r, fill, stroke, lw) {
    c.beginPath(); c.arc(x, y, r, 0, TAU);
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw || 1; c.stroke(); }
  }
  function ell(c, x, y, rx, ry, rot, fill, stroke, lw) {
    c.beginPath(); c.ellipse(x, y, rx, ry, rot || 0, 0, TAU);
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw || 1; c.stroke(); }
  }
  function line(c, x1, y1, x2, y2, col, lw, cap) {
    c.strokeStyle = col; c.lineWidth = lw; c.lineCap = cap || 'round';
    c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
  }
  function poly(c, pts, fill, stroke, lw) {
    c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
    for (var i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
    c.closePath();
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw || 1; c.lineJoin = 'round'; c.stroke(); }
  }
  function rect(c, x, y, w, h, fill, stroke, lw) {
    if (fill) { c.fillStyle = fill; c.fillRect(x, y, w, h); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw || 1; c.strokeRect(x, y, w, h); }
  }

  // ---------- civ look (colours come from civs.js; a few own details per civ) ----------
  // Every civ gets its own silhouette markers: headgear, shield shape, heraldry,
  // tunic pattern, plume colour, cloak and horse colours, so the six armies read
  // apart at a glance on a phone screen.
  var STYLES = {
    england:   { helm: 'kettle',  hat: 'straw',   shield: 'heater', emblem: 'cross',    hood: '#5c7a3a', trousers: '#7a6444', horseA: '#96603a', horseB: '#5a3a24', longbow: true,  slashed: false, cloak: false, pattern: 'cross',    plume: '#b3282d', plumeTip: '#f2dfbd', archerHat: 'hood',  shieldRim: '#e2b743' },
    france:    { helm: 'kettle',  hat: 'cap',     shield: 'heater', emblem: 'fleur',    hood: '#3f5fa8', trousers: '#6a5c84', horseA: '#a8794a', horseB: '#66727f', longbow: false, slashed: false, cloak: false, pattern: 'fleur',    plume: '#f3e9d2', plumeTip: '#2a4d9b', archerHat: 'cap',   shieldRim: '#e2b743' },
    hre:       { helm: 'sallet',  hat: 'feather', shield: 'heater', emblem: 'eagle',    hood: '#4a4a52', trousers: '#4a4a52', horseA: '#6b4a30', horseB: '#3b3028', longbow: false, slashed: true,  cloak: false, pattern: 'bars',     plume: '#e2b743', plumeTip: '#2c2c30', archerHat: 'feather', shieldRim: '#c9a24a' },
    castile:   { helm: 'morion',  hat: 'wide',    shield: 'heater', emblem: 'quarter',  hood: '#b59a6a', trousers: '#7a5a3a', horseA: '#a86a3c', horseB: '#7a4a2c', longbow: false, slashed: false, cloak: false, pattern: 'quarters', plume: '#a31d2b', plumeTip: '#f5ead2', archerHat: 'wide',  shieldRim: '#f5ead2' },
    byzantium: { helm: 'spangen', hat: 'cloth',   shield: 'round',  emblem: 'chi',      hood: '#6a3a9a', trousers: '#5a3a7a', horseA: '#7a5a44', horseB: '#463a3a', longbow: false, slashed: false, cloak: true,  pattern: 'lamellar', plume: '#e2b743', plumeTip: '#5b2a86', archerHat: 'hood',  shieldRim: '#e2b743' },
    ottoman:   { helm: 'turban',  hat: 'turban',  shield: 'round',  emblem: 'crescent', hood: '#2a8a5a', trousers: '#3a6a4a', horseA: '#c2b299', horseB: '#6a4a34', longbow: false, slashed: false, cloak: false, pattern: 'sash',     plume: '#e2b743', plumeTip: '#f3e7cc', archerHat: 'turban', shieldRim: '#e2b743' }
  };

  var PAL = {};
  function pal(civId) {
    if (PAL[civId]) return PAL[civId];
    var civ = CC.getCiv(civId), col = civ.colors;
    var C = {
      id: civ.id, kind: civ.support || 'herald', name: civ.short,
      main: col.main, dark: col.dark, light: col.light, trim: col.trim,
      S: STYLES[civ.id] || STYLES.england,
      skin: '#e9c59b', skinD: '#c09268', hair: '#4a2f18',
      steel: '#c3cad0', steelD: '#7b858d', steelL: '#f1f5f8', steelK: '#4f575e',
      mail: '#8d979e', mailD: '#5f6970',
      leather: '#7a5230', leatherD: '#4a3019', wood: '#8a5a2b', woodD: '#4f3219', woodL: '#b98248',
      rope: '#d9c79a', gold: '#e2b743', goldD: '#9a7420', iron: '#4a5055', ironL: '#8a949b',
      burlap: '#c9a36a', burlapD: '#7a5a2c'
    };
    PAL[civId] = C;
    return C;
  }

  // ---------- heraldry ----------
  // kind: cross | fleur | eagle | quarter | chi | crescent, drawn centred on x,y at half-size s
  function emblem(c, kind, x, y, s, colA, colB) {
    var k = s / 8, i;
    if (kind === 'cross') {
      rect(c, x - 1.15 * k, y - 5.2 * k, 2.3 * k, 10.4 * k, colA);
      rect(c, x - 4.8 * k, y - 1.8 * k, 9.6 * k, 2.8 * k, colA);
    } else if (kind === 'fleur') {
      ell(c, x, y - 1.6 * k, 1.5 * k, 3.4 * k, 0, colA);
      ell(c, x - 2.8 * k, y - 0.4 * k, 1.2 * k, 2.6 * k, -0.85, colA);
      ell(c, x + 2.8 * k, y - 0.4 * k, 1.2 * k, 2.6 * k, 0.85, colA);
      rect(c, x - 3.1 * k, y + 1.3 * k, 6.2 * k, 1.4 * k, colA);
      poly(c, [[x - 1.2 * k, y + 2.6 * k], [x + 1.2 * k, y + 2.6 * k], [x, y + 5.2 * k]], colA);
    } else if (kind === 'eagle') {
      poly(c, [[x - 0.9 * k, y - 1.6 * k], [x - 5.6 * k, y - 3.4 * k], [x - 4.8 * k, y + 0.4 * k], [x - 2.2 * k, y + 1.6 * k], [x - 0.9 * k, y + 2.6 * k]], colA);
      poly(c, [[x + 0.9 * k, y - 1.6 * k], [x + 5.6 * k, y - 3.4 * k], [x + 4.8 * k, y + 0.4 * k], [x + 2.2 * k, y + 1.6 * k], [x + 0.9 * k, y + 2.6 * k]], colA);
      ell(c, x, y + 0.4 * k, 1.5 * k, 3.0 * k, 0, colA);
      circ(c, x, y - 3.0 * k, 1.5 * k, colA);
      poly(c, [[x + 1.2 * k, y - 3.2 * k], [x + 2.8 * k, y - 2.6 * k], [x + 1.2 * k, y - 2.2 * k]], colA);
      poly(c, [[x - 1.2 * k, y + 2.8 * k], [x + 1.2 * k, y + 2.8 * k], [x, y + 4.8 * k]], colA);
    } else if (kind === 'quarter') {
      // quartered shield: castle (gold) on red, lion-ish gold on light
      var a = 5.0 * k, b = 6.0 * k;
      rect(c, x - a, y - b, a, b, colA);
      rect(c, x, y, a, b, colA);
      // castle in the top-left quarter
      rect(c, x - 4.1 * k, y - 4.2 * k, 3.4 * k, 3.2 * k, colB);
      rect(c, x - 4.4 * k, y - 5.0 * k, 1.0 * k, 1.0 * k, colB);
      rect(c, x - 3.2 * k, y - 5.0 * k, 1.0 * k, 1.0 * k, colB);
      rect(c, x - 2.0 * k, y - 5.0 * k, 1.0 * k, 1.0 * k, colB);
      // lion upright in the bottom-right quarter
      rect(c, x + 0.8 * k, y + 0.2 * k, 2.8 * k, 1.5 * k, colB);
      rect(c, x + 2.6 * k, y - 0.6 * k, 1.5 * k, 2.4 * k, colB);
      rect(c, x + 3.4 * k, y - 1.2 * k, 1.2 * k, 1.2 * k, colB);
    } else if (kind === 'chi') {
      rect(c, x - 1.0 * k, y - 5.0 * k, 2.0 * k, 10.0 * k, colA);
      rect(c, x - 4.4 * k, y - 2.2 * k, 8.8 * k, 2.0 * k, colA);
      circ(c, x - 3.4 * k, y - 4.0 * k, 1.2 * k, colA);
      circ(c, x + 3.4 * k, y - 4.0 * k, 1.2 * k, colA);
      circ(c, x, y + 4.0 * k, 1.4 * k, colA);
    } else if (kind === 'crescent') {
      circ(c, x - 0.4 * k, y, 3.8 * k, colA);
      circ(c, x + 1.5 * k, y - 0.4 * k, 3.2 * k, colB || '#1f7a4d');
      poly(c, [[x + 2.6 * k, y - 1.6 * k], [x + 3.2 * k, y - 0.2 * k], [x + 4.6 * k, y - 0.2 * k], [x + 3.5 * k, y + 0.8 * k], [x + 3.9 * k, y + 2.2 * k], [x + 2.6 * k, y + 1.3 * k], [x + 1.3 * k, y + 2.2 * k], [x + 1.7 * k, y + 0.8 * k], [x + 0.6 * k, y - 0.2 * k], [x + 2.0 * k, y - 0.2 * k]], colA);
    }
  }

  // shield centred on x,y; sc scales it; rot in radians
  function shield(c, C, x, y, sc, rot) {
    var S = C.S, M = C.main, D = C.dark, L = C.light, T = C.trim, kind = S.shield, em = S.emblem;
    c.save(); c.translate(x, y); c.rotate(rot || 0); c.scale(sc || 1, sc || 1);
    var bg = M;
    if (em === 'quarter') bg = L;
    if (em === 'crescent') bg = M;
    if (kind === 'heater') {
      c.beginPath();
      c.moveTo(-6.4, -8.2); c.lineTo(6.4, -8.2); c.lineTo(6.4, 0.6);
      c.quadraticCurveTo(6.2, 6.0, 0, 10.4); c.quadraticCurveTo(-6.2, 6.0, -6.4, 0.6);
      c.closePath();
      c.fillStyle = bg; c.fill();
      c.strokeStyle = D; c.lineWidth = 1.5; c.lineJoin = 'round'; c.stroke();
      // inner border
      c.strokeStyle = T; c.lineWidth = 1.0; c.beginPath();
      c.moveTo(-4.6, -6.8); c.lineTo(4.6, -6.8); c.lineTo(4.6, 0.4);
      c.quadraticCurveTo(4.4, 4.6, 0, 8.2); c.quadraticCurveTo(-4.4, 4.6, -4.6, 0.4);
      c.closePath(); c.stroke();
      if (em === 'quarter') {
        c.save(); c.beginPath(); c.moveTo(-6.4, -8.2); c.lineTo(6.4, -8.2); c.lineTo(6.4, 0.6); c.quadraticCurveTo(6.2, 6.0, 0, 10.4); c.quadraticCurveTo(-6.2, 6.0, -6.4, 0.6); c.closePath(); c.clip();
        // castle quarter (top-left) and lion quarter (bottom-right already light)
        rect(c, -7, -9, 7, 8.6, M);
        rect(c, -7, -9, 7, 8.6, null);
        rect(c, 0, 0, 7, 10.6, null);
        emblem(c, 'quarter', 0, 0, 8, M, T);
        c.restore();
      } else {
        var ecol = (em === 'cross' && C.id === 'england') ? T : (em === 'fleur' ? T : T);
        if (C.id === 'hre') ecol = T;
        if (C.id === 'castile') ecol = M;
        emblem(c, em, 0, 0, 8, ecol, M);
      }
      // steel rim studs along the top edge
      circ(c, -4.6, -7.2, 0.7, C.steelL, C.steelD, 0.4); circ(c, 0, -7.4, 0.7, C.steelL, C.steelD, 0.4); circ(c, 4.6, -7.2, 0.7, C.steelL, C.steelD, 0.4);
      // boss + shine
      ell(c, -2.6, -4.6, 1.6, 3.2, -0.3, 'rgba(255,255,255,.20)');
      line(c, -5.2, -5.6, -5.6, -1.4, 'rgba(255,255,255,.38)', 0.9);
    } else {
      circ(c, 0, 0, 8.4, bg, D, 1.5);
      // steel rim with studs
      c.strokeStyle = C.steelD; c.lineWidth = 1.5; c.beginPath(); c.arc(0, 0, 8.0, 0, TAU); c.stroke();
      c.strokeStyle = C.steelL; c.lineWidth = 0.7; c.beginPath(); c.arc(0, 0, 7.5, Math.PI * 1.05, Math.PI * 1.55); c.stroke();
      for (var ri = 0; ri < 8; ri++) { var ra = ri * Math.PI / 4 + 0.39; circ(c, Math.cos(ra) * 7.9, Math.sin(ra) * 7.9, 0.62, C.steelL, C.steelD, 0.35); }
      c.strokeStyle = T; c.lineWidth = 1.1; c.beginPath(); c.arc(0, 0, 6.3, 0, TAU); c.stroke();
      emblem(c, em, 0, 0, em === 'crescent' ? 8.2 : 7.3, T, M);
      circ(c, 0, 0, 1.5, C.gold, C.goldD, 0.8);
      ell(c, -3, -3.6, 2.2, 1.2, -0.7, 'rgba(255,255,255,.22)');
    }
    c.restore();
  }

  // tunic pattern per civ, drawn between two torso points (front-facing half).
  // x0,y0 = chest top, x1,y1 = waist, w = half width; kept tiny and cheap.
  function pattern(c, C, x0, y0, x1, y1, w) {
    var P = C.S.pattern, T = C.trim, i, fx0 = (x0 + x1) / 2, fy0 = (y0 + y1) / 2, ww = w * 0.62;
    if (P === 'cross') {
      line(c, fx0, y0 + 2.0, fx0 - 0.2, y1 - 1.6, T, 1.7);
      line(c, fx0 - ww, fy0 + 0.6, fx0 + ww, fy0 + 0.2, T, 1.5);
    } else if (P === 'fleur') {
      emblem(c, 'fleur', fx0, fy0 + 0.2, 4.6, T, C.main);
    } else if (P === 'bars') {
      for (i = 0; i < 3; i++) line(c, fx0 - ww, y0 + 3.4 + i * 3.0, fx0 + ww, y0 + 2.6 + i * 3.0, T, 1.2);
    } else if (P === 'quarters') {
      c.save(); c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.lineTo(x1 - w, y1 + 3.0); c.lineTo(x0 - w, y0 + 1.0); c.closePath(); c.clip();
      c.fillStyle = 'rgba(245,234,210,.82)'; c.fill();
      line(c, fx0 - 0.2, y0, fx0 - 0.2, y1 + 1, C.dark, 1.0);
      c.restore();
    } else if (P === 'lamellar') {
      for (i = 0; i < 4; i++) {
        var ly = y0 + 2.4 + i * 2.5;
        line(c, x0 - ww * 0.9, ly, x1 + ww * 0.9, ly + 0.4, C.steelD, 0.8);
        circ(c, fx0 - ww * 0.5, ly + 0.9, 0.55, C.gold, C.goldD, 0.3);
        circ(c, fx0 + ww * 0.5, ly + 1.1, 0.55, C.gold, C.goldD, 0.3);
      }
    } else if (P === 'sash') {
      line(c, fx0 + ww, y0 + 1.2, fx0 - ww, y1 - 1.0, T, 2.2);
      line(c, fx0 + ww, y0 + 0.2, fx0 - ww, y1 - 2.0, C.light, 0.8);
    }
  }

  // pavise (tall back-shield carried by crossbowmen), centred on x,y
  function pavise(c, C, x, y, rot) {
    var S = C.S, M = C.main, D = C.dark, L = C.light, T = C.trim, em = S.emblem;
    c.save(); c.translate(x, y); c.rotate(rot || 0);
    c.beginPath();
    c.moveTo(-6.8, -15.5); c.lineTo(0, -17.2); c.lineTo(6.8, -15.5); c.lineTo(7.2, 4.5);
    c.quadraticCurveTo(5.8, 11.5, 0, 14.5); c.quadraticCurveTo(-5.8, 11.5, -7.2, 4.5);
    c.closePath();
    c.fillStyle = (em === 'quarter') ? L : M; c.fill();
    c.strokeStyle = D; c.lineWidth = 1.5; c.lineJoin = 'round'; c.stroke();
    c.strokeStyle = T; c.lineWidth = 1.0;
    c.beginPath(); c.moveTo(-5.2, -13.8); c.lineTo(5.2, -13.8); c.lineTo(5.5, 4.2); c.quadraticCurveTo(4.4, 9.8, 0, 12.2); c.quadraticCurveTo(-4.4, 9.8, -5.5, 4.2); c.closePath(); c.stroke();
    if (em === 'quarter') {
      c.save(); c.beginPath(); c.moveTo(-6.8, -15.5); c.lineTo(0, -17.2); c.lineTo(6.8, -15.5); c.lineTo(7.2, 4.5); c.quadraticCurveTo(5.8, 11.5, 0, 14.5); c.quadraticCurveTo(-5.8, 11.5, -7.2, 4.5); c.closePath(); c.clip();
      rect(c, -8, -18, 8, 11.5, M);
      rect(c, 0, -6.5, 8, 22, M);
      c.restore();
    }
    emblem(c, em, 0, -3, 9.6, em === 'quarter' ? M : T, (em === 'quarter') ? T : M);
    // steel rim at the top
    line(c, -6.2, -14.2, 6.2, -14.2, C.steelD, 1.6);
    c.restore();
  }

  // ---------- shared kit for the companion art_units_*.js modules ----------
  CC.unitArtKit = {
    CELL: CELL, OX: OX, OY: OY, COLS: COLS, ROWS: ROWS, ACTIONS: ACTIONS, ACT: ACT, INK: INK, TAU: TAU,
    sh: sh, mix: mix, circ: circ, ell: ell, line: line, poly: poly, rect: rect,
    emblem: emblem, shield: shield, pavise: pavise, pattern: pattern, pal: pal, STYLES: STYLES
  };
})(window.CC = window.CC || {});
