/* Crown & Coin - config.js
 * Owner: shared balance + data tables (goods, buildings, houses, waves, trade).
 * No DOM access here. Everything is plain data so balance can be tuned in one place.
 */
(function (CC) {
  'use strict';

  CC.TILE = 32;                       // base pixels per map tile
  CC.SAVE_KEY = 'crownandcoin_save_v1';

  // Terrain codes used in world.tiles
  CC.T = { GRASS: 0, FOREST: 1, STONE: 2, WATER: 3, SAND: 4, ROAD: 5, BRIDGE: 6 };

  CC.MAP = { w: 44, h: 44, seed: 1200 };

  // Goods. "base" is the neutral market price in gold per unit.
  CC.GOODS = {
    wood:   { name: 'Wood',   base: 2,  color: '#8a5a2b' },
    planks: { name: 'Planks', base: 6,  color: '#c99a54' },
    stone:  { name: 'Stone',  base: 5,  color: '#9aa3ab' },
    grain:  { name: 'Grain',  base: 3,  color: '#e3b43f' },
    flour:  { name: 'Flour',  base: 6,  color: '#efe3c8' },
    bread:  { name: 'Bread',  base: 10, color: '#c9823a' },
    ale:    { name: 'Ale',    base: 12, color: '#a35a1f' }
  };
  CC.GOOD_ORDER = ['wood', 'planks', 'stone', 'grain', 'flour', 'bread', 'ale'];
  CC.TRADE_GOODS = ['planks', 'stone', 'bread', 'grain', 'flour', 'ale', 'wood'];

  // Buildings. Sizes are in tiles. cost = goods paid on placement.
  // prod: { in:{good:n}, out:good, qty:n, time:seconds, source:'forest'|'deposit' }
  CC.BUILDINGS = {
    towncenter: {
      name: 'Town Centre', w: 3, h: 3, hp: 1800, upkeep: 0.10, cost: {}, cat: 'core',
      desc: 'Heart of your realm. If it falls, you lose.',
      tip: 'Keep it safe.'
    },
    house: {
      name: 'House', w: 2, h: 2, hp: 260, upkeep: 0.04, cost: { wood: 10, planks: 6 }, cat: 'town',
      desc: 'Home for peasants. It grows to townsfolk when bread, ale, a market and a church serve it.',
      tip: 'Needs a market within reach and bread to grow.'
    },
    woodcutter: {
      name: "Woodcutter's Lodge", w: 2, h: 2, hp: 320, upkeep: 0.10, cost: { wood: 8 }, cat: 'goods',
      prod: { out: 'wood', qty: 1, time: 1.0, source: 'forest' },
      desc: 'Fells nearby forest for wood.', tip: 'Place within 3 tiles of forest.'
    },
    sawmill: {
      name: 'Sawmill', w: 2, h: 2, hp: 380, upkeep: 0.15, cost: { wood: 14, stone: 6 }, cat: 'goods',
      prod: { in: { wood: 2 }, out: 'planks', qty: 1, time: 2.4 },
      desc: 'Turns 2 wood into 1 plank every 2.4 s.'
    },
    quarry: {
      name: 'Quarry', w: 2, h: 2, hp: 380, upkeep: 0.15, cost: { wood: 14, planks: 6 }, cat: 'goods',
      prod: { out: 'stone', qty: 1, time: 2.0, source: 'deposit' },
      desc: 'Cuts stone from a rock deposit.', tip: 'Must sit on a grey stone deposit.'
    },
    farm: {
      name: 'Farm', w: 2, h: 2, hp: 300, upkeep: 0.10, cost: { wood: 14 }, cat: 'goods',
      prod: { out: 'grain', qty: 1, time: 1.5 },
      desc: 'Grows grain on open grass.'
    },
    mill: {
      name: 'Mill', w: 2, h: 2, hp: 380, upkeep: 0.15, cost: { wood: 14, stone: 10 }, cat: 'goods',
      prod: { in: { grain: 1 }, out: 'flour', qty: 1, time: 1.5 },
      desc: 'Grinds 1 grain into 1 flour every 1.5 s.'
    },
    bakery: {
      name: 'Bakery', w: 2, h: 2, hp: 380, upkeep: 0.15, cost: { wood: 12, stone: 10, planks: 4 }, cat: 'goods',
      prod: { in: { flour: 1 }, out: 'bread', qty: 1, time: 1.5 },
      desc: 'Bakes 1 flour into 1 bread every 1.5 s. Bread feeds your people.'
    },
    brewery: {
      name: 'Brewery', w: 2, h: 2, hp: 380, upkeep: 0.15, cost: { wood: 12, stone: 8, planks: 6 }, cat: 'goods',
      prod: { in: { grain: 1 }, out: 'ale', qty: 1, time: 1.5 },
      desc: 'Brews 1 grain into 1 ale every 1.5 s. Townsfolk demand ale.'
    },
    market: {
      name: 'Market', w: 2, h: 2, hp: 480, upkeep: 0.20, cost: { wood: 24, planks: 12, stone: 10 }, cat: 'civic',
      radius: 6.6,
      desc: 'Serves nearby houses and runs your trade carts.', tip: 'Houses within 6 tiles need a market.'
    },
    church: {
      name: 'Church', w: 2, h: 2, hp: 480, upkeep: 0.20, cost: { stone: 24, planks: 14 }, cat: 'civic',
      radius: 6.6,
      desc: 'Lets served houses grow into townsfolk.', tip: 'Must be within reach of a house.'
    },
    barracks: {
      name: 'Barracks', w: 2, h: 2, hp: 480, upkeep: 0.30, cost: { wood: 24, planks: 14, stone: 8 }, cat: 'military',
      desc: 'Unlocks recruiting soldiers and siege engines.'
    },
    tower: {
      name: 'Watchtower', w: 2, h: 2, hp: 560, upkeep: 0.20, cost: { stone: 28, planks: 10 }, cat: 'military',
      tower: { atk: 9, range: 6.5, reload: 2.0 },
      desc: 'Shoots arrows at enemies that come close.'
    }
  };
  CC.BUILD_ORDER = ['house', 'woodcutter', 'sawmill', 'quarry', 'farm', 'mill', 'bakery', 'brewery', 'market', 'church', 'barracks', 'tower'];

  // House rules (peasants -> townsfolk).
  CC.HOUSE = {
    cap: [8, 12],              // population per level
    breadUse: [0.05, 0.08],    // bread per second
    aleUse: [0, 0.03],         // ale per second (townsfolk only)
    taxPerPop: [0.045, 0.09],  // gold per pop per second
    growRate: 0.55,            // pop per second when fully served
    shrinkRate: 0.35,          // pop per second when unserved
    upgradePop: 8,             // pop needed to start upgrading
    upgradePlanks: 4,          // planks spent on the upgrade
    upgradeTime: 20,           // seconds served at full pop before upgrading
    downgradeAfter: 16,        // seconds without ale before townsfolk fall back
    startPop: 6,               // pop in a newly built house
    unservedPopFrac: 0.3       // unserved houses shrink to this share of cap
  };

  // Trade rules.
  CC.TRADE = {
    cartSpeed: 4.4,          // tiles per second
    spread: 1.15,            // you pay price * spread when buying
    sellQty: 10,             // manual sell lot
    buyQty: 10,              // manual buy lot
    standQty: 8,             // standing order lot
    sellReserve: 10,         // standing sell keeps this many units
    buyReserveGold: 80,      // standing buy keeps this much gold
    impactSell: 0.985,       // price change per unit sold
    impactBuy: 1.020,        // price change per unit bought
    drift: 0.02,             // share of the gap back to base price per second
    minMul: 0.45, maxMul: 2.2
  };

  // Starting resources.
  CC.START_RES = { gold: 260, wood: 90, planks: 40, stone: 30, grain: 0, flour: 0, bread: 30, ale: 0 };

  // Victory / defeat.
  CC.WIN = { gold: 1800, prosperity: 100, armyCap: 26 };

  // Enemy attack waves (role, count). 'at' is game time in seconds.
  CC.WAVES = [
    { at: 150, units: [['spearman', 2], ['archer', 1]] },
    { at: 350, units: [['spearman', 2], ['archer', 2], ['manatarms', 1]] },
    { at: 550, units: [['spearman', 3], ['crossbow', 2], ['horseman', 1], ['ram', 1]] },
    { at: 750, units: [['spearman', 3], ['crossbow', 2], ['knight', 1], ['ram', 1], ['support', 1]] },
    { at: 960, units: [['manatarms', 3], ['archer', 3], ['knight', 2], ['trebuchet', 1], ['ram', 1]] },
    { at: 1180, units: [['spearman', 4], ['crossbow', 3], ['knight', 3], ['trebuchet', 2], ['ram', 1], ['support', 1]] }
  ];
  CC.WAVE_REPEAT = 260;        // after the last listed wave, repeat it every N seconds
  CC.REGROW = { forest: 90, amt: 40 };   // cut forest tiles grow back after N seconds
  CC.GARRISON = { start: [['spearman', 2], ['archer', 1]], reinforceEvery: 75, max: 7 };

  // Map layout: top-left tile of each pre-built structure.
  CC.LAYOUT = {
    player: {
      tc: { x: 8, y: 18 }, market: { x: 8, y: 22 }, houses: [{ x: 4, y: 17 }, { x: 4, y: 22 }]
    },
    rival: {
      tc: { x: 34, y: 18 }, market: { x: 34, y: 22 }, houses: [{ x: 38, y: 17 }, { x: 38, y: 22 }],
      barracks: { x: 31, y: 16 }, tower: { x: 31, y: 20 }
    }
  };

  // Roads/buildings the player can never build on, and town areas kept clear.
  CC.RESERVED = [
    { x: 3, y: 16, w: 12, h: 10 },   // player town
    { x: 30, y: 15, w: 12, h: 10 }   // rival town
  ];

  CC.colors = {
    player: '#3f8fd6', playerDark: '#1d4f80', rival: '#d0483f', rivalDark: '#7c221c',
    grass: '#7fa25a', grassDark: '#6f9350', grassLight: '#8cae66'
  };
})(window.CC = window.CC || {});
