/* Crown & Coin - render_bits.js
 * Glue drawn on top of the unit renderer: the idle-villager bubble and the
 * pulsing gold group ring for a double-tap group selection
 * (game.groupHi = { role, ids: { unitId: 1 } }; kept off the saved state).
 */
!function(t) {
  'use strict';
  var i = t.art, e = t.iso, o = 2 * Math.PI, n = i.drawUnit, inScene = false;

  // ids of the selected units that belong to the double-tap group (only if 2 or more are still selected)
  function grpIds(st) {
    var g = t.game && t.game.groupHi, ids = g && g.ids, sel = st && st.selection || [], m = null, k;
    if (!ids || sel.length < 2) return null;
    for (k = 0; k < sel.length; k++) ids[sel[k]] && (m || (m = {}), m[sel[k]] = 1);
    return m && Object.keys(m).length > 1 ? m : null;
  }

  function ring(u, st) {
    if (!u || u.side !== 'player' || u.dead) return;
    var m = grpIds(st);
    if (!m || !m[u.id]) return;
    var l = e.ctx;
    if (!l || !t.world || !t.world.elevAt) return;
    var d = t.world.elevAt(st.world, u.x, u.y),
      s = e.bx(u.x, u.y),
      b = e.by(u.x, u.y, d) + 1;
    var rs = t.unitStatsCached(u.civ, u.role),
      cav = rs.cavalry, sg = rs.siege;
    var rx = cav ? 16.2 : sg ? 19 : 13.4,
      ry = cav ? 7.0 : sg ? 8.2 : 6.0;
    var ph = (st.time || 0) * 4.2,
      pulse = .5 + .5 * Math.sin(ph),
      gr = .88 + .2 * pulse;
    l.save();
    // soft gold glow under the unit
    l.fillStyle = 'rgba(255,214,90,' + (.14 + .14 * pulse).toFixed(3) + ')';
    l.beginPath();
    l.ellipse(s, b, rx * 1.75 * gr, ry * 2.15 * gr, 0, 0, o);
    l.fill();
    // dark rim so the ring reads on grass, sand and stone
    l.strokeStyle = 'rgba(58,36,13,.6)';
    l.lineWidth = 4.4;
    l.beginPath();
    l.ellipse(s, b, rx + 7.6 * gr, ry + 4.0 * gr, 0, 0, o);
    l.stroke();
    // bright pulsing gold ring
    l.strokeStyle = 'rgba(255,224,110,' + (.78 + .22 * pulse).toFixed(3) + ')';
    l.lineWidth = 2.4;
    l.beginPath();
    l.ellipse(s, b, rx + 7.6 * gr, ry + 4.0 * gr, 0, 0, o);
    l.stroke();
    // marching dashed outer ring
    l.strokeStyle = 'rgba(246,200,74,' + (.65 + .3 * pulse).toFixed(3) + ')';
    l.lineWidth = 1.7;
    l.setLineDash([5, 3.6]);
    l.lineDashOffset = -(st.time || 0) * 16;
    l.beginPath();
    l.ellipse(s, b, rx + 12.2 * gr, ry + 6.2 * gr, 0, 0, o);
    l.stroke();
    l.setLineDash([]);
    l.restore();
  }

  i.drawUnit = function(u, r, a) {
    n(u, r, a);
    // idle villager bubble (unchanged)
    if (u && 'player' === u.side && 'peasant' === u.role && !u.routing && !u.jobKind && null == u.jobId) {
      var l = e.ctx;
      if (l) {
        var d = t.world.elevAt(r.world, u.x, u.y),
          s = e.bx(u.x, u.y),
          b = e.by(u.x, u.y, d) - 48;
        b += 1.6 * Math.sin(3 * (r.time || 0) + u.id), l.fillStyle = '#f6c84a', l.strokeStyle = 'rgba(90,60,20,.85)', l.lineWidth = 1.4, l.beginPath(), l.arc(s, b, 8.5, 0, o), l.fill(), l.stroke(), l.strokeStyle = '#4b2f1c', l.lineWidth = 2, l.lineCap = 'round', l.beginPath(), l.moveTo(s - 3.6, b + 4.2), l.lineTo(s + 3.2, b - 3.8), l.stroke(), l.strokeStyle = '#4b2f1c', l.lineWidth = 2.2, l.beginPath(), l.moveTo(s - 4.6, b - 3.2), l.quadraticCurveTo(s + .4, b - 5.6, s + 4.4, b - 2.8), l.stroke(), l.lineCap = 'butt'
      }
    }
    // group ring, unless the scene pre-pass already drew it
    if (!inScene) ring(u, r);
  };

  // The scene draws units through its own local reference, so draw the group
  // rings on the ground for every unit in the group before the scene pass.
  var ds = i.drawScene;
  if (ds) i.drawScene = function(st) {
    if (st && grpIds(st)) {
      for (var k = 0; k < st.units.length; k++) ring(st.units[k], st);
    }
    inScene = true;
    try { ds(st); } finally { inScene = false; }
  };
}(window.CC = window.CC || {});
