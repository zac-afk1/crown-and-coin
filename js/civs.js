/* Crown & Coin - civs.js
 * Owner: the six playable civilizations (one data table).
 * Rename a civ, change colours, bonuses or unit names here only.
 *
 * Fields per civ:
 *   id, name, short, era, blurb
 *   colors { main, dark, light, trim }
 *   support     'herald' | 'monk' | 'drummer'  (how the support unit is drawn)
 *   bonusText   short lines shown on the title screen and the army panel
 *   eco         { tax, tradeSell, tradeBuy, farm, towerAtk, buildCost:{type:mult} }
 *   unitMods    { role: { hp, atk, speed, morale (multipliers), armor, range (additive), aura } }
 *   roster      { role: display name }  for the 10 shared roles
 */
(function (CC) {
  'use strict';

  CC.CIVS = [
    {
      id: 'england', name: 'England', short: 'English', era: 'Plantagenet England, 1200-1400',
      colors: { main: '#b3282d', dark: '#6f1418', light: '#f2dfbd', trim: '#e2b743' },
      support: 'herald',
      blurb: 'Yeoman archers and steady billmen. English wool and cloth fill the rival markets.',
      bonusText: ['Longbowmen: +1.5 range, +5% attack', 'Billmen: +8% health', 'Trade sales: +8% gold'],
      eco: { tradeSell: 1.08 },
      unitMods: { archer: { range: 1.5, atk: 1.05 }, manatarms: { hp: 1.08 } },
      roster: {
        peasant: 'Cottar', spearman: 'Fyrd Spearman', archer: 'Longbowman', crossbow: 'Pavise Crossbowman',
        manatarms: 'Billman', knight: 'Knight of the Garter', horseman: 'Hobelar', ram: 'Battering Ram',
        trebuchet: 'Siege Trebuchet', support: 'Royal Herald'
      }
    },
    {
      id: 'france', name: 'France', short: 'French', era: 'Capetian and Valois France',
      colors: { main: '#2a4d9b', dark: '#152a5c', light: '#f3e9d2', trim: '#e2b743' },
      support: 'herald',
      blurb: 'The finest heavy cavalry in Christendom, and cheap housing for a fast-growing town.',
      bonusText: ['Knights: +18% health, +8% attack', 'Horsemen: +8% speed', 'Houses cost 20% less'],
      eco: { buildCost: { house: 0.8 } },
      unitMods: { knight: { hp: 1.18, atk: 1.08 }, horseman: { speed: 1.08 } },
      roster: {
        peasant: 'Paysan', spearman: 'Sergent à Pied', archer: 'Archer Franc', crossbow: 'Arbalétrier',
        manatarms: 'Homme d\'Armes', knight: 'Chevalier', horseman: 'Chevau-léger', ram: 'Bélier',
        trebuchet: 'Trébuchet', support: 'Héraut Royal'
      }
    },
    {
      id: 'hre', name: 'Holy Roman Empire', short: 'Imperial', era: 'The Empire of the German Lands',
      colors: { main: '#2c2c30', dark: '#141416', light: '#f1e6c8', trim: '#e2b743' },
      support: 'monk',
      blurb: 'Armoured landsknechts and deep workshops. Imperial craftsmen build for less wood.',
      bonusText: ['Men-at-Arms: +2 armour, +12% health', 'Spearmen: +8% health', 'Production buildings cost 15% less'],
      eco: { buildCost: { woodcutter: 0.85, sawmill: 0.85, quarry: 0.85, farm: 0.85, mill: 0.85, bakery: 0.85, brewery: 0.85 } },
      unitMods: { manatarms: { armor: 2, hp: 1.12 }, spearman: { hp: 1.08 } },
      roster: {
        peasant: 'Bauer', spearman: 'Landsknecht', archer: 'Bogenschütze', crossbow: 'Armbrustschütze',
        manatarms: 'Doppelsöldner', knight: 'Reichsritter', horseman: 'Reiter', ram: 'Sturmbock',
        trebuchet: 'Tribok', support: 'Mönch'
      }
    },
    {
      id: 'castile', name: 'Crown of Castile', short: 'Castilian', era: 'Castile and León',
      colors: { main: '#a31d2b', dark: '#5e0f18', light: '#f5ead2', trim: '#e2b743' },
      support: 'monk',
      blurb: 'Hardy crossbowmen, swift jinetes and rich farmland on the dry plains.',
      bonusText: ['Crossbowmen: +20% attack', 'Horsemen (Jinetes): +12% attack', 'Farms produce 15% faster'],
      eco: { farm: 1.15 },
      unitMods: { crossbow: { atk: 1.2 }, horseman: { atk: 1.12 } },
      roster: {
        peasant: 'Campesino', spearman: 'Rodelero', archer: 'Arquero', crossbow: 'Ballestero',
        manatarms: 'Hombre de Armas', knight: 'Caballero de Santiago', horseman: 'Jinete', ram: 'Ariete',
        trebuchet: 'Trabuquete', support: 'Fraile'
      }
    },
    {
      id: 'byzantium', name: 'Byzantine Empire', short: 'Byzantine', era: 'The Eastern Roman Empire',
      colors: { main: '#5b2a86', dark: '#2e1347', light: '#f0e4cc', trim: '#e2b743' },
      support: 'monk',
      blurb: 'Veteran spearmen hold the line while Greek fire towers guard the walls.',
      bonusText: ['Spearmen: +15% health, +1 armour', 'Knights: +5% health, +1 armour', 'Watchtowers: +35% damage', 'Imports cost 10% less'],
      eco: { towerAtk: 1.35, tradeBuy: 0.9 },
      unitMods: { spearman: { hp: 1.15, armor: 1 }, knight: { hp: 1.05, armor: 1 } },
      roster: {
        peasant: 'Paroikos', spearman: 'Skoutatos', archer: 'Toxotes', crossbow: 'Tzangratoros',
        manatarms: 'Varangian Guard', knight: 'Kataphraktos', horseman: 'Prokoursatores', ram: 'Krios',
        trebuchet: 'Manganon', support: 'Monachos'
      }
    },
    {
      id: 'ottoman', name: 'Ottoman Empire', short: 'Ottoman', era: 'The House of Osman',
      colors: { main: '#1f7a4d', dark: '#0e3d26', light: '#f3e7cc', trim: '#e2b743' },
      support: 'drummer',
      blurb: 'Fast akıncı raiders and war drummers. A growing realm pays its taxes well.',
      bonusText: ['Akıncı horsemen: +18% speed, +10% attack', 'War drummers: +40% aura radius', 'Taxes: +10% gold'],
      eco: { tax: 1.10 },
      unitMods: { horseman: { speed: 1.18, atk: 1.10 }, support: { aura: 1.4 } },
      roster: {
        peasant: 'Reaya', spearman: 'Azap', archer: 'Okçu', crossbow: 'Arbaletçi',
        manatarms: 'Kapıkulu', knight: 'Sipahi', horseman: 'Akıncı', ram: 'Koçbaşı',
        trebuchet: 'Mancınık', support: 'Mehter Drummer'
      }
    }
  ];

  // Each civ has a fixed historic rival for the one-map base.
  CC.RIVALS = {
    england: 'france', france: 'england', hre: 'ottoman',
    castile: 'ottoman', byzantium: 'ottoman', ottoman: 'byzantium'
  };

  CC.getCiv = function (id) {
    for (var i = 0; i < CC.CIVS.length; i++) if (CC.CIVS[i].id === id) return CC.CIVS[i];
    return CC.CIVS[0];
  };

  CC.rivalFor = function (civId) {
    return CC.getCiv(CC.RIVALS[civId] || 'france');
  };
})(window.CC = window.CC || {});
