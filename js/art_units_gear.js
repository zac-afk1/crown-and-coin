/* Crown & Coin - art_units_gear.js
 * Owner: helmets, civilian hats and hoods for the unit sprites.
 * Companion to js/art_units.js (CC.unitArtKit); no image files.
 */
(function (CC) {
  'use strict';
  var K = CC.unitArtKit, sh = K.sh, circ = K.circ, ell = K.ell, line = K.line, poly = K.poly, rect = K.rect;
  // ---------- headgear ----------
  // kind: kettle | sallet | morion | spangen | turban | none ; (x,y) is the head centre
  function helm(c, C, kind, x, y) {
    var M = C.main, D = C.dark, L = C.light, T = C.trim, ST = C.steel, STD = C.steelD, STL = C.steelL, STK = C.steelK, i;
    if (kind === 'kettle') {
      c.fillStyle = ST; c.beginPath(); c.arc(x - 0.2, y - 1.8, 5.6, Math.PI, 0); c.closePath(); c.fill();
      c.strokeStyle = STD; c.lineWidth = 1; c.stroke();
      c.strokeStyle = STL; c.lineWidth = 1.2; c.beginPath(); c.arc(x - 1.0, y - 2.2, 3.4, Math.PI * 1.12, Math.PI * 1.52); c.stroke();
      ell(c, x + 0.4, y - 1.7, 8.4, 2.3, 0.03, STD, '#3f474d', 0.9);
      line(c, x - 7.0, y - 1.6, x + 7.4, y - 1.1, ST, 1.2);
      line(c, x + 3.7, y - 1.4, x + 4.0, y + 3.8, STD, 1.8);            // nasal
      if (C.id === 'france') { line(c, x - 6.4, y - 2.6, x + 7.0, y - 2.1, T, 1.3); circ(c, x + 0.2, y - 5.6, 1.3, T, C.goldD, 0.7); }
      if (C.id === 'england') { circ(c, x - 6.2, y - 1.8, 0.9, T); circ(c, x + 6.8, y - 1.2, 0.9, T); }
    } else if (kind === 'sallet') {
      c.fillStyle = sh(STK, 1.35); c.beginPath();
      c.moveTo(x - 6.6, y + 0.6); c.quadraticCurveTo(x - 6.8, y - 5.6, x - 0.4, y - 6.2);
      c.quadraticCurveTo(x + 5.6, y - 6.0, x + 5.8, y - 1.2); c.lineTo(x + 6.4, y + 0.6); c.lineTo(x + 2.2, y + 1.2);
      c.lineTo(x + 1.8, y + 3.2); c.lineTo(x - 4.6, y + 2.6); c.closePath(); c.fill();
      c.strokeStyle = '#23262a'; c.lineWidth = 1; c.stroke();
      line(c, x - 6.2, y + 0.4, x + 6.2, y + 0.4, T, 1.3);
      line(c, x - 4.6, y - 5.4, x + 1.6, y - 5.8, 'rgba(255,255,255,.28)', 1.1);
      line(c, x + 3.6, y - 1.4, x + 3.9, y + 3.4, sh(STK, 1.35), 2.0);
    } else if (kind === 'morion') {
      // upturned crescent brim + comb
      c.fillStyle = ST; c.beginPath();
      c.moveTo(x - 8.6, y - 0.6); c.quadraticCurveTo(x - 2.0, y - 1.4, x + 2.0, y - 1.8);
      c.quadraticCurveTo(x + 6.4, y - 2.2, x + 8.4, y - 4.8);
      c.quadraticCurveTo(x + 8.8, y + 1.6, x + 4.6, y + 2.4); c.quadraticCurveTo(x - 3.0, y + 2.8, x - 8.6, y - 0.6);
      c.closePath(); c.fill(); c.strokeStyle = STD; c.lineWidth = 1; c.stroke();
      c.fillStyle = ST; c.beginPath(); c.arc(x + 0.2, y - 2.0, 4.8, Math.PI * 0.98, Math.PI * 2.02); c.closePath(); c.fill(); c.stroke();
      line(c, x - 3.8, y - 5.0, x + 4.2, y - 4.4, STL, 1.3);
      line(c, x + 3.7, y - 2.4, x + 4.0, y + 3.4, STD, 1.7);
      circ(c, x + 0.4, y - 7.2, 1.8, M, D, 0.8); circ(c, x - 0.6, y - 8.6, 1.5, T);   // plume
    } else if (kind === 'spangen') {
      c.fillStyle = ST; c.beginPath();
      c.moveTo(x - 5.8, y + 0.8); c.quadraticCurveTo(x - 5.6, y - 6.4, x - 0.2, y - 6.6);
      c.quadraticCurveTo(x + 5.2, y - 6.0, x + 5.6, y + 0.4); c.closePath(); c.fill(); c.strokeStyle = STD; c.lineWidth = 1; c.stroke();
      line(c, x - 5.6, y - 1.4, x + 5.6, y - 1.4, T, 1.4);
      line(c, x - 0.4, y - 6.6, x - 0.2, y - 1.4, T, 1.2); circ(c, x - 0.3, y - 2.2, 1.0, T);
      line(c, x + 3.7, y - 1.2, x + 4.0, y + 4.0, STD, 1.8);
      // mail aventail
      poly(c, [[x - 5.6, y + 0.2], [x - 3.6, y + 4.4], [x - 4.8, y + 6.6], [x - 7.0, y + 4.6], [x - 7.0, y + 0.8]], C.mail, C.mailD, 0.8);
    } else if (kind === 'turban') {
      c.fillStyle = ST; c.beginPath(); c.arc(x + 0.2, y - 2.4, 5.2, Math.PI, 0); c.closePath(); c.fill();
      c.strokeStyle = STD; c.lineWidth = 0.9; c.stroke();
      ell(c, x + 0.2, y - 4.2, 6.4, 3.8, 0, L, sh(L, 0.72), 0.9);
      c.strokeStyle = sh(L, 0.62); c.lineWidth = 1; c.beginPath(); c.moveTo(x - 4.6, y - 5.4); c.quadraticCurveTo(x, y - 2.6, x + 5.0, y - 5.2); c.stroke();
      line(c, x - 5.2, y - 1.6, x + 5.8, y - 1.4, T, 1.5);
      line(c, x + 3.7, y - 1.4, x + 4.0, y + 3.8, STD, 1.7);
      circ(c, x - 0.4, y - 8.6, 1.9, T, C.goldD, 0.8); circ(c, x + 0.4, y - 10.4, 1.3, T);
    }
  }

  // civilian hats. kind: straw | cap | feather | wide | cloth | turban
  function hat(c, C, kind, x, y) {
    var S = C.S, M = C.main, D = C.dark, L = C.light, T = C.trim;
    if (kind === 'straw') {
      ell(c, x + 0.6, y - 3.2, 9.4, 2.6, 0.02, '#e3c46e', '#9a7a30', 0.9);
      ell(c, x + 0.2, y - 4.4, 5.0, 3.2, 0, '#d9b24c', '#9a7a30', 0.9);
      line(c, x - 4.4, y - 3.8, x + 4.8, y - 3.6, M, 1.5);
    } else if (kind === 'cap') {
      c.fillStyle = D; c.beginPath(); c.arc(x + 0.2, y - 3.6, 5.4, Math.PI, 0); c.quadraticCurveTo(x + 6.6, y - 3.0, x + 5.6, y - 1.6); c.lineTo(x - 5.4, y - 1.8); c.closePath(); c.fill();
      ell(c, x + 5.6, y - 2.6, 2.2, 1.6, 0.3, M, D, 0.8);
    } else if (kind === 'feather') {
      ell(c, x + 0.4, y - 3.4, 7.4, 2.2, 0.04, sh(M, 1.25), D, 0.9);
      ell(c, x, y - 4.6, 4.8, 3.2, 0, D, '#222', 0.8);
      poly(c, [[x - 1.6, y - 6.4], [x - 6.8, y - 11.6], [x - 4.6, y - 6.8]], T, C.goldD, 0.7);
      poly(c, [[x - 3.2, y - 7.6], [x - 7.6, y - 9.6], [x - 4.0, y - 6.2]], M);
    } else if (kind === 'wide') {
      ell(c, x + 0.6, y - 3.0, 9.8, 2.8, 0.03, '#6a4a2a', '#3d2a16', 0.9);
      ell(c, x + 0.2, y - 5.0, 4.6, 3.4, 0, '#7a5632', '#3d2a16', 0.9);
      line(c, x - 4.2, y - 3.6, x + 4.6, y - 3.4, T, 1.5);
    } else if (kind === 'cloth') {
      c.fillStyle = D; c.beginPath(); c.moveTo(x - 5.4, y - 1.6); c.quadraticCurveTo(x - 5.6, y - 6.8, x + 0.2, y - 6.8); c.quadraticCurveTo(x + 5.4, y - 6.4, x + 5.0, y - 1.8); c.closePath(); c.fill();
      poly(c, [[x - 4.6, y - 5.4], [x - 8.4, y - 8.2], [x - 3.4, y - 6.8]], D, '#221', 0.7);
      line(c, x - 5.0, y - 2.0, x + 5.2, y - 2.0, T, 1.4);
    } else if (kind === 'turban') {
      ell(c, x + 0.2, y - 3.6, 6.2, 3.8, 0, L, sh(L, 0.7), 0.9);
      line(c, x - 4.4, y - 4.6, x + 5.0, y - 4.4, sh(L, 0.62), 1.0);
      line(c, x - 5.2, y - 1.8, x + 5.6, y - 1.6, M, 1.6);
    }
  }

  // hood for archers / monks: covers top and back of the head
  function hood(c, C, col, x, y, pointBack) {
    c.fillStyle = col;
    c.beginPath();
    c.moveTo(x - 6.0, y + 3.2);
    c.quadraticCurveTo(x - 7.0, y - 5.2, x - 0.4, y - 6.4);
    c.quadraticCurveTo(x + 5.4, y - 6.0, x + 5.2, y - 1.6);
    c.quadraticCurveTo(x + 2.6, y - 3.0, x - 0.6, y - 2.4);
    c.quadraticCurveTo(x - 3.4, y - 1.6, x - 3.4, y + 3.2);
    c.closePath(); c.fill();
    c.strokeStyle = sh(col, 0.6); c.lineWidth = 0.9; c.stroke();
    if (pointBack) poly(c, [[x - 5.4, y - 3.0], [x - 9.2, y - 4.4], [x - 5.8, y + 0.6]], col, sh(col, 0.6), 0.8);
  }
  // flowing feather plume pinned at (x,y), swept back and down
  function plume(c, C, x, y, len, sway) {
    var P = C.S.plume || C.trim, P2 = C.S.plumeTip || C.trim;
    len = len || 9; sway = sway || 0;
    c.lineCap = 'round';
    c.strokeStyle = sh(P, 0.7); c.lineWidth = 3.2;
    c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x - len * 0.7, y - len * 0.95 + sway, x - len * 1.3, y - len * 0.2 + sway * 1.4); c.stroke();
    c.strokeStyle = P; c.lineWidth = 2.2;
    c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x - len * 0.7, y - len * 0.95 + sway, x - len * 1.3, y - len * 0.2 + sway * 1.4); c.stroke();
    c.strokeStyle = P2; c.lineWidth = 0.9;
    c.beginPath(); c.moveTo(x - 0.8, y - 0.8); c.quadraticCurveTo(x - len * 0.72, y - len * 0.88 + sway, x - len * 1.24, y - len * 0.26 + sway * 1.4); c.stroke();
    circ(c, x, y, 1.8, C.trim, C.goldD, 0.6);
  }
  K.helm = helm; K.hat = hat; K.hood = hood; K.plume = plume;
})(window.CC = window.CC || {});
