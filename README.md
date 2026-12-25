# Crown & Coin

A medieval strategy game for the browser: build a town, run production chains, trade by cart with a rival market, and fight real-time battles to rule the realm. Plain HTML, CSS and JavaScript only. No framework, no build step, no external assets: all art is drawn in code on a canvas or with inline SVG, and sound is WebAudio tones only.

Play: https://zac-afk1.github.io/crown-and-coin/

Made for iPhone Safari in portrait (390 px wide) with touch first, and playable on desktop with mouse and keyboard.

## How to play

1. **Pick a realm.** Choose one of six civilizations: England, France, Holy Roman Empire, Crown of Castile, Byzantine Empire or Ottoman Empire. Each has its own colours, bonuses and ten unit names.
2. **Build a town.** Tap **Build**, pick a building, tap the map to place it, then press **Build here**.
   - Villagers chop raw **wood** by tapping forest tiles (or send a villager to a tree); Sawmill turns 2 wood into **planks**.
   - Farm makes **grain** (one Farm holds 5 villagers); Mill turns grain into **flour**; Bakery turns flour into **bread**; Brewery turns grain into **ale**.
   - Quarry must sit on grey stone and makes **stone**.
   - Houses need a **Market** nearby and **bread**. A full house with a **Church** nearby, ale and planks becomes **Townsfolk** and pays more tax.
3. **Trade.** Tap **Trade** to see prices. The trade cart drives the road to the rival market and back. Selling pushes the price down, buying pushes it up, and prices drift back to normal. Set a **standing order** and the cart repeats the trade on its own.
4. **Fight.** Enemy war bands march down the road from the rival town, the first at 2:30. Build a **Barracks** and recruit soldiers in **Army**. Units counter each other: spears beat cavalry, cavalry beats archers, archers beat slow heavy foot. Rams and trebuchets break buildings.
5. **Win** by holding **1800 gold** and **100 prosperity** at the same time (a Golden Age), or by destroying the rival Town Centre. **Lose** if your own Town Centre falls.

Progress saves in `localStorage`: it autosaves every 20 seconds and when you leave, and the title screen offers **Continue**.

## Controls

| Action | Touch | Desktop |
| --- | --- | --- |
| Pan the map | drag | drag, WASD or arrow keys |
| Zoom | pinch | mouse wheel, `+` / `-` |
| Select | tap a unit | click, or Shift+drag / drag from your own unit for a box |
| Clear selection | **×** on the selection bar (or the panel close button) | `R` |
| Move / attack | tap the ground / an enemy with units selected | right-click |
| Select whole army | **All** button | `G` |
| Hold / attack stance | **Attack / Hold** button | `H` |
| Cancel build / close panel | **Cancel** / × | `Esc` |
| Pause | pause button | `Space` |

The two round buttons on the right jump between your town and the rival town.

## Files

Scripts are classic `<script>` tags sharing the `CC` namespace, loaded in dependency order from `index.html`. The logic files (`config` through `ai`, plus `save`) do not touch the DOM, so they can be tested headlessly.

| File | Owns |
| --- | --- |
| `index.html` | Page skeleton: canvas, HUD, nav, panels, overlays, script order, favicon. |
| `css/style.css` | All styling: parchment, wood and brass theme, 390 px portrait layout and wider screens. |
| `js/config.js` | Game data and balance: goods, prices, building costs and chains, house tiers, trade constants, waves, map layout, win targets. |
| `js/civs.js` | The single civilization table (names, colours, bonuses, unit names, rival pick) plus small shield SVGs. |
| `js/units.js` | Shared unit roles, base stats, counter table, building damage, civ modifier merge. |
| `js/world.js` | Map generation: terrain, forest, stone, river, coast, road, bridges. |
| `js/pathfind.js` | Ground-unit pathfinding: A* over walkable tiles (water and buildings blocked), cached routes, loose formation slots around targets. |
| `js/economy.js` | Resources, costs, taxes and upkeep, prosperity formula, pop-up events. |
| `js/city.js` | Buildings: placement rules, production ticks, houses and level-ups, forest regrowth, demolition, stock of buildings by owner. |
| `js/trade.js` | Trade cart state machine, prices and drift, selling, buying, standing orders. |
| `js/battle.js` | Units: spawning, recruiting, movement, targeting, combat, counters, stances, morale and rout, projectiles, towers. |
| `js/ai.js` | Rival garrison, war waves, assault orders, reinforcements. |
| `js/save.js` | Save/load to `localStorage` (one slot, versioned), save info for the Continue button. |
| `js/icons.js` | Inline SVG icons: resources, buildings, unit roles, heraldic emblems and civ shields. |
| `js/render.js` | Canvas map core: terrain drawing, camera, pointer / touch / key input, markers; exposes drawing helpers as `CC.art`. |
| `js/render_buildings.js` | Canvas art for every building type (smoke, damage, warning signs). |
| `js/render_units.js` | Canvas art for units, projectiles, trade cart, selection rings, order lines and the build ghost; scene draw order. |
| `js/ui.js` | DOM shell: title, HUD, bottom-sheet frame, selection and build bars, toasts, end and help screens, sound. |
| `js/panels.js` | Contents of the bottom sheets: Town, Build, Trade, Army, Menu and Inspect. |
| `js/main.js` | Boot, fixed-step game loop, new/load/quit, the action API the UI and input call. |

## Run locally

Open `index.html` directly, or serve the folder with any static server, for example:

```
python3 -m http.server 8080
```

There is nothing to install or build.

## Not in this base (left for later)

- Ships and sea trade (reserved for a later addition).
- Extra maps, a tech tree, more building types and more unit roles.
- A rival economy: the rival town has a fixed garrison, waves and market prices, not its own production or building AI.
- Difficulty settings and per-civ campaigns; formations beyond the two stances.

