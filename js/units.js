/* Crown & Coin - units.js
 * Owner: the shared unit roles, their base stats and the counter table.
 * Civ names and small bonuses come from civs.js and are merged in unitStats().
 *
 * Roles (10, shared by every civ):
 *   peasant, spearman, archer, crossbow, manatarms, knight, horseman, ram, trebuchet, support
 */
(function (CC) {
  'use strict';

  CC.ROLE_ORDER = ['peasant', 'spearman', 'archer', 'crossbow', 'manatarms', 'knight', 'horseman', 'ram', 'trebuchet', 'support'];

  // stats: hp, atk, armor, range (tiles), reload (s), speed (tiles/s), morale, aggro (auto-engage radius)
  // cost: goods from the town stock. time: seconds in the recruit queue.
  CC.ROLES = {
    peasant: {
      hp: 50, atk: 6, armor: 0, range: 1.0, reload: 1.3, speed: 2.1, morale: 55, aggro: 5,
      cost: { gold: 10, bread: 15 }, time: 4, tags: ['infantry', 'light'],
      desc: 'Cheap militia. Weak in a fight, but numbers help.'
    },
    spearman: {
      hp: 100, atk: 12, armor: 1, range: 1.3, reload: 1.6, speed: 1.95, morale: 80, aggro: 6,
      cost: { gold: 25, bread: 20 }, time: 6, tags: ['infantry'],
      desc: 'Braced spears. Strong against cavalry.'
    },
    archer: {
      hp: 58, atk: 11, armor: 0, range: 5.5, reload: 2.3, speed: 2.1, morale: 65, aggro: 6.5,
      cost: { gold: 30, bread: 15, planks: 5 }, time: 7, tags: ['ranged'],
      desc: 'Shoots from afar. Strong against slow heavy units.'
    },
    crossbow: {
      hp: 68, atk: 17, armor: 1, range: 5.2, reload: 3.6, speed: 1.7, morale: 72, aggro: 6.5,
      cost: { gold: 38, bread: 15, planks: 8 }, time: 8, tags: ['ranged'],
      desc: 'Slow to reload, heavy punch. Strong against heavy infantry.'
    },
    manatarms: {
      hp: 155, atk: 15, armor: 4, range: 1.2, reload: 1.7, speed: 1.5, morale: 90, aggro: 6,
      cost: { gold: 45, bread: 20, planks: 8 }, time: 9, tags: ['infantry', 'heavy'],
      desc: 'Armoured foot soldier. Strong against spears, weak to arrows.'
    },
    knight: {
      hp: 195, atk: 21, armor: 4, range: 1.4, reload: 2.0, speed: 2.65, morale: 95, aggro: 7,
      cost: { gold: 70, bread: 35, planks: 10 }, time: 12, tags: ['cavalry', 'heavy'],
      desc: 'Heavy horse. Crushes archers, but spears stop it.'
    },
    horseman: {
      hp: 110, atk: 14, armor: 2, range: 1.3, reload: 1.6, speed: 3.3, morale: 80, aggro: 7,
      cost: { gold: 45, bread: 25, planks: 6 }, time: 9, tags: ['cavalry', 'light'],
      desc: 'Fast light horse. Hunts archers and siege.'
    },
    ram: {
      hp: 340, atk: 55, armor: 6, range: 1.7, reload: 3.5, speed: 0.85, morale: 75, aggro: 5,
      cost: { gold: 60, wood: 40, planks: 10 }, time: 14, tags: ['siege'], siege: true,
      desc: 'Slow. Smashes buildings. Helpless against soldiers.'
    },
    trebuchet: {
      hp: 170, atk: 85, armor: 2, range: 8.0, reload: 7.0, speed: 0.62, morale: 60, aggro: 7.5,
      cost: { gold: 80, wood: 50, planks: 20 }, time: 16, tags: ['siege', 'ranged'], siege: true, splash: 1.2,
      desc: 'Long-range stone thrower. Rains on buildings and tight groups.'
    },
    support: {
      hp: 75, atk: 5, armor: 1, range: 1.2, reload: 1.8, speed: 2.05, morale: 85, aggro: 4,
      cost: { gold: 40, bread: 20 }, time: 8, tags: ['support'], support: true, aura: 4.5, auraMorale: 10, auraAtk: 1.15,
      desc: 'Lifts the morale of nearby troops and steadies them in a rout.'
    }
  };

  // Counter table: attacker role -> { defender role: damage multiplier }.
  // spears > cavalry > archers > slow heavy units.
  CC.COUNTERS = {
    spearman: { knight: 2.0, horseman: 2.0 },
    knight: { archer: 1.8, crossbow: 1.8, trebuchet: 1.9, ram: 1.5, support: 1.5, peasant: 1.3 },
    horseman: { archer: 1.75, crossbow: 1.75, trebuchet: 1.8, support: 1.5, peasant: 1.2 },
    archer: { manatarms: 1.55, ram: 1.3, spearman: 1.15 },
    crossbow: { manatarms: 1.65, ram: 1.35, knight: 1.15, spearman: 1.15 },
    manatarms: { spearman: 1.45, peasant: 1.6, archer: 1.25, support: 1.35 },
    peasant: { support: 1.2 },
    ram: {},
    trebuchet: {},
    support: {}
  };

  // Damage multipliers against buildings.
  CC.BUILDING_DMG = { ram: 3.4, trebuchet: 4.0, _default: 0.6 };
  CC.BUILDING_ARMOR = 1;

  // Counter hints for the army panel.
  CC.COUNTER_HINTS = {
    peasant: 'Numbers only',
    spearman: 'Strong vs cavalry',
    archer: 'Strong vs heavy foot, weak vs cavalry',
    crossbow: 'Strong vs heavy foot, weak vs cavalry',
    manatarms: 'Strong vs spears, weak vs archers',
    knight: 'Strong vs archers, weak vs spears',
    horseman: 'Strong vs archers and siege, weak vs spears',
    ram: 'Smashes buildings, weak in a fight',
    trebuchet: 'Long range vs buildings and groups',
    support: 'Boosts morale and attack nearby'
  };

  CC.counterMult = function (attackerRole, defenderRole) {
    var t = CC.COUNTERS[attackerRole];
    return (t && t[defenderRole]) || 1;
  };

  // Merge base role stats with civ bonuses and the civ's unit name.
  CC.unitStats = function (civId, role) {
    var base = CC.ROLES[role];
    var civ = CC.getCiv(civId);
    var m = (civ.unitMods && civ.unitMods[role]) || {};
    var s = {
      role: role, name: (civ.roster && civ.roster[role]) || base.desc || role,
      desc: base.desc, hp: Math.round(base.hp * (m.hp || 1)), atk: +(base.atk * (m.atk || 1)).toFixed(2),
      armor: base.armor + (m.armor || 0), range: +(base.range + (m.range || 0)).toFixed(2), reload: base.reload,
      speed: +(base.speed * (m.speed || 1)).toFixed(2), morale: Math.round(base.morale * (m.morale || 1)),
      aggro: (base.aggro || 6) + (m.range || 0), cost: base.cost, time: base.time, tags: base.tags || [],
      siege: !!base.siege, support: !!base.support, splash: base.splash || 0,
      aura: (base.aura || 0) * (m.aura || 1), auraMorale: base.auraMorale || 0, auraAtk: base.auraAtk || 1,
      ranged: (base.tags || []).indexOf('ranged') >= 0,
      cavalry: (base.tags || []).indexOf('cavalry') >= 0,
      civId: civId, supportKind: civ.support, colors: civ.colors
    };
    return s;
  };

  var cache = {};
  CC.unitStatsCached = function (civId, role) {
    var k = civId + ':' + role;
    if (!cache[k]) cache[k] = CC.unitStats(civId, role);
    return cache[k];
  };
})(window.CC = window.CC || {});
