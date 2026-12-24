/* Crown & Coin - icons.js
 * Owner: every inline SVG icon (resources, buildings, unit roles, heraldic
 * emblems and civ shields), drawn in code. No image files.
 */
(function (CC) {
  'use strict';

  // ============================================================ ICONS (inline SVG, drawn in code)
  var ICO = {
    gold: '<circle cx="12" cy="12" r="9" fill="#e2b743" stroke="#7a5a1a" stroke-width="2"/><circle cx="12" cy="12" r="4.6" fill="none" stroke="#9a762c" stroke-width="1.6"/>',
    wood: '<rect x="3" y="6.5" width="18" height="5.2" rx="2.6" fill="#a9743f" stroke="#4b2f1c" stroke-width="1.5"/><rect x="5" y="12.8" width="16" height="5.2" rx="2.6" fill="#8a5a2b" stroke="#4b2f1c" stroke-width="1.5"/><circle cx="7.2" cy="9.1" r="1.5" fill="#e6c890"/><circle cx="9.2" cy="15.4" r="1.5" fill="#e6c890"/>',
    planks: '<rect x="3" y="4.6" width="18" height="4.2" rx="1.1" fill="#e0bd82" stroke="#6b4c20" stroke-width="1.5"/><rect x="3" y="9.9" width="18" height="4.2" rx="1.1" fill="#c99a54" stroke="#6b4c20" stroke-width="1.5"/><rect x="3" y="15.2" width="18" height="4.2" rx="1.1" fill="#d9b47a" stroke="#6b4c20" stroke-width="1.5"/>',
    stone: '<path d="M4 16l3-8 7-3 6 5-2 8-8 2z" fill="#b3b9bc" stroke="#4a4f52" stroke-width="1.8" stroke-linejoin="round"/><path d="M9 9.5l5 3.5 4-3M14 13l-1 6" fill="none" stroke="#6b7276" stroke-width="1.4"/>',
    grain: '<path d="M12 21V6" stroke="#b98a2c" stroke-width="2"/><ellipse cx="12" cy="5" rx="3" ry="3.6" fill="#e3b43f" stroke="#8a6a1e" stroke-width="1.2"/><ellipse cx="7.4" cy="11" rx="2.4" ry="3.6" transform="rotate(-32 7.4 11)" fill="#e3b43f" stroke="#8a6a1e" stroke-width="1.2"/><ellipse cx="16.6" cy="11" rx="2.4" ry="3.6" transform="rotate(32 16.6 11)" fill="#e3b43f" stroke="#8a6a1e" stroke-width="1.2"/>',
    flour: '<path d="M7 9c0-3 2-5 5-5s5 2 5 5l2 10c0 1.5-1 2-2.5 2h-9C6 21 5 20.5 5 19z" fill="#f3ead6" stroke="#8a7a5a" stroke-width="1.8"/><path d="M8.5 5.5L12 8l3.5-2.5" fill="none" stroke="#b9a67f" stroke-width="1.6"/>',
    bread: '<path d="M4 14c0-4.5 3.5-7 8-7s8 2.5 8 7c0 3-2 5-5 5H9c-3 0-5-2-5-5z" fill="#c9823a" stroke="#6b4423" stroke-width="2"/><path d="M8 11l2.5 3.5M12 10l2.5 3.5M16 11l2 3" stroke="#f3d9a4" stroke-width="1.8" stroke-linecap="round"/>',
    ale: '<path d="M6 7h10v12a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2z" fill="#c9a24a" stroke="#4b2f1c" stroke-width="2"/><path d="M16 10h2.5a2.5 2.5 0 0 1 0 5H16" fill="none" stroke="#4b2f1c" stroke-width="2"/><path d="M6 10c2-2 8-2 10 0v2H6z" fill="#f6ecd4" stroke="#4b2f1c" stroke-width="1.5"/>',
    pop: '<circle cx="12" cy="8" r="4" fill="#e8c8a0" stroke="#4b2f1c" stroke-width="1.8"/><path d="M4.5 21c0-4.5 3.4-7 7.5-7s7.5 2.5 7.5 7z" fill="#e2b743" stroke="#6b4a18" stroke-width="1.8"/>',
    crown: '<path d="M4 18l2-10 4 4 2-7 2 7 4-4 2 10z" fill="#e2b743" stroke="#5b3d22" stroke-width="2" stroke-linejoin="round"/><rect x="4" y="18" width="16" height="3.4" rx="1" fill="#e2b743" stroke="#5b3d22" stroke-width="2"/>',
    town: '<path d="M3 21V11l5-4 5 4v10M13 21V8l4-3 4 3v13M3 21h18" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><rect x="7" y="14" width="2.4" height="4" fill="currentColor"/>',
    build: '<path d="M4 20l7.5-7.5M10 7.5l4.5-4.5 6.5 6.5-4.5 4.5zM9 11l4 4" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round" stroke-linecap="round"/>',
    trade: '<path d="M12 4v16M6 7h12M6 7l-3 6a3.2 3.2 0 0 0 6 0zM18 7l-3 6a3.2 3.2 0 0 0 6 0zM8 20h8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
    army: '<path d="M5 4l14 14M19 4L5 18M4 15l5 5M20 15l-5 5" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
    home: '<path d="M4 20V11l8-6 8 6v9zM9 20v-6h6v6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/>',
    foe: '<circle cx="12" cy="12" r="7" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="12" r="2" fill="currentColor"/>',
    cart: '<path d="M2.5 6h3.2l2 9.2h9.2l2-6.2H7" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/><circle cx="9.5" cy="18.6" r="1.8" fill="currentColor"/><circle cx="16" cy="18.6" r="1.8" fill="currentColor"/>',
    chev: '<path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>',
    check: '<path d="M4 12.5l5 5L20 6.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>',
    cross: '<path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>',
    sound: '<path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    ring: '<circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="3" fill="currentColor"/>'
  };

  var BICO = {
    towncenter: '<path d="M5 27V13h6V9h10v4h6v14z" fill="#d9cdb2" stroke="#4b3a28" stroke-width="2" stroke-linejoin="round"/><path d="M8 13V8h2v2h2V8h2v2h2V8h2v2h2V8h2v5" fill="none" stroke="#4b3a28" stroke-width="2"/><path d="M13 27v-7a3 3 0 0 1 6 0v7z" fill="#6b4423"/><path d="M16 8V3l6 2-6 2" fill="#b3282d" stroke="#4b3a28" stroke-width="1.6"/>',
    house: '<path d="M4 15L16 5l12 10" fill="none" stroke="#8c2f24" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><rect x="7" y="14" width="18" height="13" fill="#efe0c0" stroke="#4b2f1c" stroke-width="2"/><rect x="13" y="19" width="6" height="8" fill="#6b4423"/><rect x="9" y="17" width="3" height="3" fill="#f6d77a"/>',
    woodcutter: '<path d="M21 27V14" stroke="#6b4423" stroke-width="3"/><circle cx="21" cy="10" r="6" fill="#4f7a3a" stroke="#2f5226" stroke-width="1.6"/><rect x="3.5" y="17" width="12" height="5" rx="2.5" fill="#a9743f" stroke="#4b2f1c" stroke-width="1.8"/><rect x="4.5" y="22.5" width="10" height="5" rx="2.5" fill="#8a5a2b" stroke="#4b2f1c" stroke-width="1.8"/><circle cx="6.5" cy="19.5" r="1.2" fill="#e6c890"/>',
    sawmill: '<path d="M4 27V14l7-6 7 6v13z" fill="#e6d2a8" stroke="#4b2f1c" stroke-width="2" stroke-linejoin="round"/><path d="M3 14l8-7 8 7" fill="none" stroke="#b98a4a" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="23.5" cy="20" r="6" fill="#d7dde0" stroke="#5c666b" stroke-width="2"/><circle cx="23.5" cy="20" r="1.6" fill="#5c666b"/>',
    quarry: '<rect x="3.5" y="18" width="11.5" height="8.5" rx="1" fill="#b3b9bc" stroke="#4a4f52" stroke-width="1.8"/><rect x="16.5" y="18" width="12" height="8.5" rx="1" fill="#c3c9cc" stroke="#4a4f52" stroke-width="1.8"/><rect x="9.5" y="8.5" width="13" height="8.5" rx="1" fill="#d0d5d7" stroke="#4a4f52" stroke-width="1.8"/><path d="M6 22.5h6M19 22.5h6M12.5 13h7" stroke="#6b7276" stroke-width="1.4"/>',
    farm: '<path d="M9 27V8M16 27V6M23 27V9" stroke="#b98a2c" stroke-width="2.2" stroke-linecap="round"/><ellipse cx="9" cy="8" rx="3" ry="4" fill="#e3b43f" stroke="#8a6a1e" stroke-width="1.5"/><ellipse cx="16" cy="6" rx="3" ry="4" fill="#e3b43f" stroke="#8a6a1e" stroke-width="1.5"/><ellipse cx="23" cy="9" rx="3" ry="4" fill="#e3b43f" stroke="#8a6a1e" stroke-width="1.5"/><path d="M4 27h24" stroke="#8a6a2a" stroke-width="2.4" stroke-linecap="round"/>',
    mill: '<path d="M13 27l2.4-11h5.2L23 27z" fill="#e8dcc2" stroke="#4b2f1c" stroke-width="2" stroke-linejoin="round"/><g stroke="#7a5a35" stroke-width="2.4" stroke-linecap="round"><path d="M16 13L9 6M16 13l7-7M16 13l-7 7M16 13l7 7"/></g><rect x="14.6" y="7.6" width="4" height="5" fill="#f3e6c8" stroke="#8a6a3a" stroke-width="1.2"/><rect x="21.4" y="7.6" width="4" height="5" fill="#f3e6c8" stroke="#8a6a3a" stroke-width="1.2"/><circle cx="16" cy="13" r="2.4" fill="#e2b743" stroke="#5b3d22" stroke-width="1.5"/>',
    bakery: '<path d="M4 22c0-8 5.5-12 12-12s12 4 12 12c0 3-2.2 5-5.5 5h-13C6.2 27 4 25 4 22z" fill="#c9823a" stroke="#6b4423" stroke-width="2.2"/><path d="M9.5 17l3.5 5M15.5 15.5l3.5 5M21.5 17l2.5 4" stroke="#f3d9a4" stroke-width="2.4" stroke-linecap="round"/>',
    brewery: '<path d="M8 8c-3.4 4.5-3.4 12.5 0 17h16c3.4-4.5 3.4-12.5 0-17z" fill="#a9743f" stroke="#4b2f1c" stroke-width="2.2"/><path d="M6.6 13.5h18.8M6.6 19.5h18.8" stroke="#5b3a1c" stroke-width="2.2"/><path d="M12 8c0-2 1-3.5 3-3.5h2c2 0 3 1.5 3 3.5" fill="none" stroke="#4b2f1c" stroke-width="2.2"/>',
    market: '<path d="M4 13h24l-3.5-7h-17z" fill="#b3282d" stroke="#4b2f1c" stroke-width="2" stroke-linejoin="round"/><path d="M4 13v2.5c0 2.2 3 2.2 3 0 0 2.2 3 2.2 3 0 0 2.2 3 2.2 3 0 0 2.2 3 2.2 3 0 0 2.2 3 2.2 3 0 0 2.2 3 2.2 3 0V13" fill="#f6ecd4" stroke="#4b2f1c" stroke-width="1.6"/><path d="M7.5 13v2.5M13.5 13v2.5M19.5 13v2.5M25.5 13v2.5" stroke="#b3282d" stroke-width="2"/><rect x="6" y="20" width="4" height="7" fill="#8a5a2b"/><rect x="22" y="20" width="4" height="7" fill="#8a5a2b"/><rect x="12" y="22.5" width="8" height="4.5" rx="1" fill="#e2b743" stroke="#6b4a18" stroke-width="1.5"/>',
    church: '<path d="M7 27V14l9-7 9 7v13z" fill="#e6d9bd" stroke="#4b3a28" stroke-width="2" stroke-linejoin="round"/><path d="M4.5 14L16 5l11.5 9" fill="none" stroke="#7a6a55" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M16 2v8M12.5 4.5h7" stroke="#c9a24a" stroke-width="2.6" stroke-linecap="round"/><path d="M13 27v-6a3 3 0 0 1 6 0v6z" fill="#6b4423"/><circle cx="16" cy="16.5" r="2.4" fill="#f6d77a" stroke="#5b4a35" stroke-width="1.4"/>',
    barracks: '<rect x="4" y="12" width="24" height="15" rx="1.5" fill="#cdc3ad" stroke="#4b3a28" stroke-width="2"/><path d="M3 12l13-8 13 8z" fill="#59606e" stroke="#2f3440" stroke-width="2" stroke-linejoin="round"/><rect x="13" y="18" width="6" height="9" fill="#4b3a28"/><path d="M7.5 22l4.5-4.5M24.5 22L20 17.5" stroke="#e9e2d2" stroke-width="2.4" stroke-linecap="round"/><path d="M6.5 19.5l2.4 2.4M25.5 19.5L23 21.9" stroke="#e2b743" stroke-width="2.2" stroke-linecap="round"/>',
    tower: '<path d="M9 27V12h3V8h3v3h2V8h3v4h3v15z" fill="#b3b9bc" stroke="#4a4f52" stroke-width="2" stroke-linejoin="round"/><path d="M13.5 27v-6a2.5 2.5 0 0 1 5 0v6z" fill="#4a4f52"/><path d="M11 17h10" stroke="#6b7276" stroke-width="2"/><path d="M16 8V3l5 2-5 2" fill="#b3282d" stroke="#4a4f52" stroke-width="1.4"/>'
  };

  var UNIT_ICO = {
    peasant: '<path d="M9 21l6-15M15 6V3M13 5h6M15 6v3" fill="none" stroke="#8a5a2b" stroke-width="2.2" stroke-linecap="round"/><path d="M4 20l4-4" stroke="#c9a35a" stroke-width="3.4" stroke-linecap="round"/>',
    spearman: '<path d="M4 20L18 6" stroke="#8a5a2b" stroke-width="2.4" stroke-linecap="round"/><path d="M18 6l3.5-3.5-1.2 4.7z" fill="#d7dde0" stroke="#4a4f52" stroke-width="1.3" stroke-linejoin="round"/><path d="M14.5 5.5l4 4" stroke="#e2b743" stroke-width="2.6" stroke-linecap="round"/>',
    archer: '<path d="M8 3c7 4.5 7 13.5 0 18" fill="none" stroke="#6b4423" stroke-width="2.6" stroke-linecap="round"/><path d="M8 3v18" stroke="#d9c9a5" stroke-width="1.4"/><path d="M4 12h13M14 9l3 3-3 3" fill="none" stroke="#3a2413" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>',
    crossbow: '<path d="M4 12h15" stroke="#6b4423" stroke-width="2.6" stroke-linecap="round"/><path d="M8.5 5.5c3.4 3.4 3.4 9.6 0 13" fill="none" stroke="#8a5a2b" stroke-width="2.6" stroke-linecap="round"/><path d="M8.5 5.5l.5 13" stroke="#d9c9a5" stroke-width="1.2"/><path d="M12.5 12l4.5 4.5" stroke="#3a2413" stroke-width="2.2" stroke-linecap="round"/>',
    manatarms: '<path d="M12 2.5l7.5 3v6.3c0 5-3.2 8.3-7.5 10.5-4.3-2.2-7.5-5.5-7.5-10.5V5.5z" fill="#c9ccd1" stroke="#4a4f52" stroke-width="1.9" stroke-linejoin="round"/><path d="M12 6v12M7.8 11.2h8.4" stroke="#8c2f24" stroke-width="2.3"/>',
    knight: '<path d="M6 18V12c0-4.6 2.5-8 6-8s6 3.4 6 8v6z" fill="#c9ccd1" stroke="#4a4f52" stroke-width="1.9" stroke-linejoin="round"/><path d="M6 13h12M9.5 13v5M14.5 13v5" stroke="#5c666b" stroke-width="1.6"/><path d="M12 4.2c1.8-3 5.2-2.4 5.2-2.4s-.2 3.4-3.2 4.6" fill="#b3282d" stroke="#6f1418" stroke-width="1.2"/>',
    horseman: '<path d="M5 21c0-5 2-9 5-12l-1-4 4 1 2-2 3 3c3 2 4 5 3 8l-3 1-2 5h-4l1-5-2-1c-1 2-1 4-1 6z" fill="#9a7448" stroke="#4b2f1c" stroke-width="1.9" stroke-linejoin="round"/><circle cx="15.4" cy="9" r="1" fill="#2a1a0c"/>',
    ram: '<rect x="7" y="7" width="16" height="9" rx="4.5" fill="#8a5a2b" stroke="#4b2f1c" stroke-width="1.9"/><path d="M3 11.5h6" stroke="#4b2f1c" stroke-width="3" stroke-linecap="round"/><path d="M10 16l-2.5 4.5M19.5 16l2.5 4.5M14.8 16v4.5" stroke="#5b3d22" stroke-width="2.2" stroke-linecap="round"/>',
    trebuchet: '<path d="M5 22l6-8 6 8z" fill="none" stroke="#5b3d22" stroke-width="2.3" stroke-linejoin="round"/><path d="M11 14L20 5" stroke="#6b4423" stroke-width="2.6" stroke-linecap="round"/><circle cx="20.4" cy="4.6" r="2.5" fill="#85898c" stroke="#4a4f52" stroke-width="1.3"/><path d="M11 14l-3.5 2.5" stroke="#6b4423" stroke-width="2.4" stroke-linecap="round"/><path d="M3.5 22h17" stroke="#5b3d22" stroke-width="2.2" stroke-linecap="round"/>',
    support: '<path d="M7 21V3" stroke="#3a2413" stroke-width="2.3" stroke-linecap="round"/><path d="M7 4h11l-3 4 3 4H7z" fill="#e2b743" stroke="#6b4a18" stroke-width="1.7" stroke-linejoin="round"/>'
  };

  // heraldic emblems, drawn inside the shield
  var EMBLEM = {
    england: '<path d="M22 11v26M11 21h22" stroke="#f2dfbd" stroke-width="4.6" stroke-linecap="round"/>',
    france: '<path d="M22 10c4 5 4 10 0 14-4-4-4-9 0-14zM22 24c-6.5 1-10-2-9-7 4.5 0 8 2.5 9 7zM22 24c6.5 1 10-2 9-7-4.5 0-8 2.5-9 7zM15 29h14v4.5H15z" fill="#e2b743"/>',
    hre: '<path d="M11.5 31l2-13 5 6.2 3.5-8.2 3.5 8.2 5-6.2 2 13z" fill="#e2b743"/><rect x="11.5" y="31" width="21" height="4.6" rx="1" fill="#e2b743"/>',
    castile: '<path d="M12.5 34V21h4v-3.2h3.2V21h4.6v-3.2H27.5V21h4V34z" fill="#f5ead2"/><path d="M19.4 34v-7.4a2.6 2.6 0 0 1 5.2 0V34z" fill="#a31d2b"/>',
    byzantium: '<path d="M22 10l3.6 8.4L34 20l-6.6 4.2L29 33l-7-5.4L15 33l1.6-8.8L10 20l8.4-1.6z" fill="#e2b743"/>',
    ottoman: '<circle cx="21.5" cy="23.5" r="11.5" fill="#f3e7cc"/><circle cx="25" cy="22" r="9.4" fill="#1f7a4d"/><path d="M28.6 25.6l1.5 3.1 3.4.5-2.5 2.4.6 3.4-3-1.7-3 1.7.6-3.4-2.5-2.4 3.4-.5z" fill="#f3e7cc"/>'
  };


  function ico(name, cls) { return '<svg class="ico ' + (cls || '') + '" viewBox="0 0 24 24" aria-hidden="true">' + (ICO[name] || '') + '</svg>'; }
  function bico(name) { return '<svg class="bico" viewBox="0 0 32 32" aria-hidden="true">' + (BICO[name] || '') + '</svg>'; }
  function unitIco(role) { return '<svg class="bico" viewBox="0 0 24 24" aria-hidden="true">' + (UNIT_ICO[role] || '') + '</svg>'; }
  function shieldSvg(civ) {
    return '<svg class="shield" viewBox="0 0 44 48" aria-hidden="true">' +
      '<path d="M6 5h32v18c0 10-9 17-16 21-7-4-16-11-16-21z" fill="' + civ.colors.main + '" stroke="' + civ.colors.trim + '" stroke-width="3.2"/>' +
      '<path d="M6 5h32v18c0 10-9 17-16 21-7-4-16-11-16-21z" fill="none" stroke="#2a1a0c" stroke-width="1.4"/>' +
      (EMBLEM[civ.id] || '') + '</svg>';
  }

  CC.icons = { ico: ico, bico: bico, unitIco: unitIco, shieldSvg: shieldSvg };
})(window.CC = window.CC || {});
