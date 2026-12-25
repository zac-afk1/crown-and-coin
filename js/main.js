!function(e){'use strict';var t=e.game={state:null,mode:'title',build:null,ghost:null,inspect:null,groupHi:null,speed:1,paused:!1,autosaveT:0,lastT:0,acc:0},i=1/30;function a(i,a){t.state=i,t.mode='playing',t.build=null,t.ghost=null,t.inspect=null,t.speed=1,t.paused=!1,t.autosaveT=0,t.acc=0,t.groupHi=null,i.selection=i.selection||[],e.render.clearMarkers(),e.render.resetCamera(i,e.LAYOUT.player.tc.x+1.5,e.LAYOUT.player.tc.y+2.6),e.ui.enterGame(i),a&&!e.ui.helpSeen()&&e.ui.showHelp(!0)}function n(i){var a=t.state;a&&'playing'===a.status&&(a.time+=i,e.village.tick(a,i),e.city.tick(a,i),e.trade.tick(a,i),e.ai.tick(a,i),e.battle.tick(a,i),'playing'===a.status&&a.res.gold>=e.WIN.gold&&a.prosperity>=e.WIN.prosperity&&(a.status='won',a.endReason='golden'),'playing'!==a.status&&function(){var i=t.state;t.mode='ended',t.build=null,t.ghost=null,e.save.clear(),e.ui.showEnd(i)}())}function o(a){t.lastT||(t.lastT=a);var s=Math.min(.1,Math.max(0,(a-t.lastT)/1e3));if(t.lastT=a,'playing'===t.mode&&t.state&&!t.paused){t.acc+=s*t.speed;for(var l=0;t.acc>=i&&l<8;)if(n(i),t.acc-=i,l++,'playing'!==t.mode){t.acc=0;break}l>=8&&(t.acc=0),t.autosaveT+=s,t.autosaveT>=20&&(t.autosaveT=0,t.state&&'playing'===t.state.status&&e.save.save(t.state))}e.render.frame(s),e.ui.frame(s),window.requestAnimationFrame(o)}function s(i,a){var n=t.state,o=t.build;if(n&&o){var s=e.BUILDINGS[o.type],l=Math.round(i-s.w/2),r=Math.round(a-s.h/2);l=Math.max(0,Math.min(n.world.w-s.w,l)),r=Math.max(0,Math.min(n.world.h-s.h,r));var u=e.city.canPlace(n,o.type,l,r),d=u.ok,c=u.reason;if(d){var f=e.economy.costFor(e.getCiv(n.civId),o.type);e.economy.canAfford(n.res,f)||(d=!1,c='Not enough resources')}t.ghost={tx:l,ty:r,ok:d,reason:c}}}function l(i,a,n,o){var s=t.state;s&&s.selection.length&&(e.battle.commandAttack(s,s.selection,i,a)&&(e.render.addMarker(n,o,'attack'),e.ui.sfx('order')))}function r(i,a){var n=t.state;if(n&&n.selection.length){for(var o=0;o<n.selection.length;o++){var s=e.battle.lookupUnit(n,n.selection[o]);s&&'peasant'===s.role&&(s.jobKind||null!=s.jobId)&&e.village.untask(n,s.id)}e.battle.commandMove(n,n.selection,i,a)&&(e.render.addMarker(i,a,'move'),e.ui.sfx('order'))}}function u(t){for(var i=[],a=[],n=0;n<t.selection.length;n++){var o=e.battle.lookupUnit(t,t.selection[n]);o&&'player'===o.side&&('peasant'===o.role?i.push(o.id):a.push(o.id))}return{v:i,s:a}}function d(t,i,a,n,o){if(o){var s=e.BUILDINGS[o.type],l=e.village.taskBuilding(t,i,o);return l.ok?(e.ui.sfx('order'),e.ui.toast(l.assigned+' villager'+(l.assigned>1?'s':'')+' → '+s.name+(l.full?' ('+l.full+' could not fit)':''),'good')):(e.ui.sfx('error'),e.ui.toast(l.reason||'Cannot work there','bad')),!0}if(e.village.resourceAt(t,a,n)){var r=e.village.taskTile(t,i,Math.floor(a),Math.floor(n));return r.ok?(e.ui.sfx('order'),e.ui.toast(r.assigned+' villager'+(r.assigned>1?'s':'')+' → gather '+e.GOODS[r.good].name.toLowerCase(),'good')):(e.ui.sfx('error'),e.ui.toast(r.reason||'Cannot gather there','bad')),r.ok}return!1}t.newGame=function(t){var i=function(t){var i={version:2,civId:t,rivalCivId:e.rivalFor(t).id,time:0,status:'playing',endReason:'',nextId:1,nextUnitId:1,units:[],buildings:[],projectiles:[],selection:[],recruitQueue:[],villQueue:[],events:[],regrow:[],res:Object.assign({},e.START_RES),stats:{produced:{}},rates:{tax:0,upkeep:0,net:0},population:0,popCap:0,prosperity:0,groupHi:null};return i.world=e.world.gen(e.MAP.seed),e.ai.init(i),e.city.setupTowns(i),e.trade.init(i),e.battle.spawnStartUnits(i),e.village.init(i),e.city.tick(i,1e-4),i}(t);a(i,!0),e.save.save(i),e.event(i,'Welcome, ruler of '+e.getCiv(t).name+'. Build, trade and prepare for war.','info')};function cs(n){if(!n||!n.buildings)return;var t,i,o={},s=[],r=0;for(t=0;t<n.buildings.length;t++){i=n.buildings[t];if(i&&e.BUILDINGS[i.type])s.push(i);else{o[i.id]=1;r++}}if(!r)return;n.buildings=s;for(t=0;t<(n.units||[]).length;t++){i=n.units[t];if(i&&'peasant'===i.role&&'building'===i.jobKind&&o[i.jobId])e.village.untask(n,i.id)}for(t=0;t<n.buildings.length;t++){i=n.buildings[t];if(i.workers&&i.workers.length)i.workers=i.workers.filter(function(e){return!o[e]})}};t.loadGame=function(){var t,i,n=e.save.load();return!!n&&(cs(n),a(n,!1),e.ui.toast('Save loaded: '+e.getCiv(n.civId).name+' · '+(t=n.time,i=(t=Math.max(0,Math.floor(t)))%60,Math.floor(t/60)+':'+(i<10?'0':'')+i),'good'),!0)},t.quitToTitle=function(i){i&&t.state&&'playing'===t.state.status&&e.save.save(t.state),t.mode='title',t.state=null,t.build=null,t.ghost=null,t.inspect=null,e.ui.closePanel(),e.ui.showTitle()},t.saveNow=function(i){if(t.state&&'playing'===t.state.status){var a=e.save.save(t.state);i||e.ui.toast(a.ok?'Game saved':a.msg||'Could not save',a.ok?'good':'bad')}},t.saveAndQuit=function(){t.saveNow(!0),t.quitToTitle(!1)},t.beginBuild=function(i){var a=t.state;if(a&&'playing'===a.status&&'playing'===t.mode&&e.BUILDINGS[i]&&'towncenter'!==i){t.build={type:i},t.ghost=null,t.inspect=null,a.selection=[],t.groupHi=null,e.ui.panel()&&e.ui.closePanel(),e.render.closePanel&&e.render.closePanel();var n=e.render.screenToWorld(window.innerWidth/2,.4*window.innerHeight);s(n.x,n.y)}},t.confirmBuild=function(){var i=t.state,a=t.build,n=t.ghost;if(i&&a)if(n){var o=e.city.placeBuilding(i,a.type,n.tx,n.ty);o.ok?(e.ui.sfx('build'),e.ui.toast('Built '+e.BUILDINGS[a.type].name,'good'),t.ghost=null):(e.ui.sfx('error'),e.ui.toast(o.reason||'Cannot build here','bad'))}else e.ui.toast('Tap the map to pick a site first','info')},t.cancelBuild=function(){t.build&&(t.build=null,t.ghost=null,e.ui.sfx('tap'))},t.trainVillager=function(){var i=t.state;if(i){var a=e.village.trainVillager(i);a.ok?(e.ui.sfx('recruit'),e.ui.toast('Training a villager ('+e.VILLAGER.time+'s)','good')):(e.ui.sfx('error'),e.ui.toast(a.msg||'Cannot train a villager','bad'))}},t.addWorker=function(i){var a=t.state;if(a){var n=e.village.addWorker(a,i);n.ok?e.ui.sfx('order'):(e.ui.sfx('error'),e.ui.toast(n.msg||'Cannot add a worker','bad'))}},t.removeWorker=function(i){var a=t.state;if(a){var n=e.village.removeWorker(a,i);n.ok?e.ui.sfx('tap'):(e.ui.sfx('error'),e.ui.toast(n.msg||'No worker to remove','bad'))}},t.upgradeHouse=function(i){var a=t.state;if(a){var n=e.city.upgradeHouse(a,i);n.ok?(e.ui.sfx('build'),e.ui.toast('House upgraded to a townhouse: population limit +'+e.HOUSE.cap[1],'good')):(e.ui.sfx('error'),e.ui.toast(n.msg||'Cannot upgrade','bad'))}};var c=-1;function f(i){'inspect'===e.ui.panel()&&e.ui.closePanel(),t.inspect=i,e.ui.openPanel('inspect')}function g(){e.render.init(t),attachDoubleTap(),e.ui.init(t),e.ui.showTitle(),window.requestAnimationFrame(o)}t.selectIdleVillager=function(){var i=t.state;if(i){var a=e.village.idleVillagers(i);if(!a.length)return e.ui.sfx('error'),void e.ui.toast('No idle villagers','info');var n=a[c=(c+1)%a.length];i.selection=[n.id],t.groupHi=null,t.inspect=null,e.ui.panel()&&e.ui.closePanel(),e.render.centerOn(n.x,n.y),e.ui.sfx('tap'),e.ui.toast('Idle villager '+(c+1)+' of '+a.length+'. Tap a building or a resource tile to give a job.','info')}},t.inspectBuilding=function(i,a){var n=t.state;if(n){var o=e.battle.lookupBuilding(n,i);o&&(a&&e.render.centerOn(o.x+o.w/2,o.y+o.h/2+.4),f({kind:'building',id:i}))}},t.inspectUnit=function(i,a){var n=t.state;if(n){var o=e.battle.lookupUnit(n,i);o&&(a&&e.render.centerOn(o.x,o.y),f({kind:'unit',id:i}))}},t.centreInspect=function(){var i=t.state,a=t.inspect;if(i&&a){if('building'===a.kind){var n=e.battle.lookupBuilding(i,a.id);n&&e.render.centerOn(n.x+n.w/2,n.y+n.h/2+.4)}else{var o=e.battle.lookupUnit(i,a.id);o&&e.render.centerOn(o.x,o.y)}e.ui.sfx('tap')}},t.demolishInspected=function(){var i=t.state,a=t.inspect;if(i&&a&&'building'===a.kind){var n=e.city.demolish(i,a.id);n.ok?(e.ui.toast('Demolished '+e.BUILDINGS[n.building.type].name,'info'),e.ui.sfx('build'),t.inspect=null,e.ui.closePanel()):(e.ui.sfx('error'),e.ui.toast(n.reason||'Cannot demolish','bad'))}},t.deselect=function(i){t.state&&(t.state.selection=[]),t.state&&(t.state.groupHi=null),t.groupHi=null,t.inspect=null,e.ui.panel()&&e.ui.closePanel(),i||e.ui.sfx('tap')},t.handleTap=function(i,a,n){var o=t.state;if(o&&'playing'===o.status&&'playing'===t.mode)if(t.build)s(i,a);else{e.ui.panel()&&e.ui.closePanel();var c=e.battle.unitAt(o,i,a,'player',.95),f=e.battle.unitAt(o,i,a,'rival',.95),g=e.city.buildingAt(o,i,a);if(f)return o.selection.length?void l('unit',f.id,f.x,f.y):void t.inspectUnit(f.id,!1);if(c){if(n){var v=o.selection.indexOf(c.id);v>=0?o.selection.splice(v,1):o.selection.push(c.id)}else o.selection=[c.id];t.groupHi=null;return t.inspect=null,void e.ui.sfx('tap')}var p=u(o);if(g){if('rival'===g.side&&o.selection.length)return void l('building',g.id,g.x+g.w/2,g.y+g.h/2);if('player'===g.side&&p.v.length&&e.BUILDINGS[g.type].workers>0&&d(o,p.v,g.x+g.w/2,g.y+g.h/2,g))return void(p.s.length&&r(i,a));t.inspectBuilding(g.id,!1)}else p.v.length&&d(o,p.v,i,a,null)?p.s.length&&r(i,a):!o.selection.length||n?n||(o.selection=[],t.inspect=null):r(i,a)}},t.handleCommand=function(i,a){var n=t.state;if(n&&'playing'===n.status&&'playing'===t.mode&&!t.build&&n.selection.length){e.ui.panel()&&e.ui.closePanel();var o=e.battle.unitAt(n,i,a,'rival',1.1);if(o)l('unit',o.id,o.x,o.y);else{var s=u(n),c=e.city.buildingAt(n,i,a);c&&'rival'===c.side?l('building',c.id,c.x+c.w/2,c.y+c.h/2):c&&'player'===c.side&&s.v.length&&e.BUILDINGS[c.type].workers>0&&d(n,s.v,c.x+c.w/2,c.y+c.h/2,c)||s.v.length&&d(n,s.v,i,a,null)?s.s.length&&r(i,a):r(i,a)}}},t.selectInBox=function(i,a,n,o,s){var l=t.state;if(l&&'playing'===l.status&&!t.build&&'playing'===t.mode){var r,u,d=[];for(r=0;r<l.units.length;r++)'player'===(u=l.units[r]).side&&u.x>=i&&u.x<=n&&u.y>=a&&u.y<=o&&d.push(u.id);if(s)for(r=0;r<d.length;r++)l.selection.indexOf(d[r])<0&&l.selection.push(d[r]);else l.selection=d;t.groupHi=null,d.length&&'inspect'===e.ui.panel()&&e.ui.closePanel(),d.length&&e.ui.sfx('tap')}},t.selectAllArmy=function(){var i=t.state;if(i&&'playing'===i.status&&!t.build&&'playing'===t.mode){var a,n=[];for(a=0;a<i.units.length;a++)'player'===i.units[a].side&&'peasant'!==i.units[a].role&&n.push(i.units[a].id);i.selection=n,t.groupHi=null,e.ui.panel()&&e.ui.closePanel(),e.ui.sfx('tap'),n.length?n.length>0&&e.ui.toast(n.length+' units selected. Tap the map to move, or an enemy to attack.','info'):e.ui.toast('No soldiers yet. Build a Barracks, then recruit in Army.','info')}},t.selectedStance=function(){var i=t.state;if(!i)return'aggressive';for(var a=0;a<i.selection.length;a++){var n=e.battle.lookupUnit(i,i.selection[a]);if(n&&'hold'===n.stance)return'hold'}return'aggressive'},t.setStance=function(i){var a=t.state;a&&a.selection.length&&(e.battle.setStance(a,a.selection,i)&&(e.ui.sfx('order'),e.ui.toast('hold'===i?'Holding position':'Attack on sight','info')))},t.toggleStance=function(){t.setStance('hold'===t.selectedStance()?'aggressive':'hold')},t.recruit=function(i){var a=t.state;if(a){var n=e.battle.recruit(a,i);n.ok?(e.ui.sfx('recruit'),e.ui.toast('Training '+e.unitStats(a.civId,i).name+' ('+e.ROLES[i].time+'s)','good')):(e.ui.sfx('error'),e.ui.toast(n.msg||'Cannot recruit','bad'))}},t.tradeSell=function(i){var a=t.state;if(a){var n=e.trade.startSale(a,i,e.TRADE.sellQty);n.ok?e.ui.sfx('order'):(e.ui.sfx('error'),e.ui.toast(n.msg||'Cannot trade','bad'))}},t.tradeBuy=function(i){var a=t.state;if(a){var n=e.trade.startPurchase(a,i,e.TRADE.buyQty);n.ok?e.ui.sfx('order'):(e.ui.sfx('error'),e.ui.toast(n.msg||'Cannot trade','bad'))}},t.setStanding=function(i,a,n){var o=t.state;o&&(e.trade.setStanding(o,i,a,n),e.ui.sfx('tap'),i&&e.ui.toast('Auto-trade on: '+('sell'===n?'sell':'buy')+' '+e.TRADE.standQty+' '+e.GOODS[a].name.toLowerCase()+' per trip','info'))},t.togglePause=function(){'playing'===t.mode&&(t.paused=!t.paused,e.ui.sfx('tap'))},t.cycleSpeed=function(){'playing'===t.mode&&(t.speed=1===t.speed?2:1,e.ui.sfx('tap'))},t.gotoTown=function(i){var a=t.state,n=e.LAYOUT['rival'===i?'rival':'player'];a&&(e.render.centerOn(n.tc.x+1.5,n.tc.y+1.5+.8),e.ui.sfx('tap'))},'loading'===document.readyState?document.addEventListener('DOMContentLoaded',g):g()  // ============================================================ DOUBLE TAP GROUP SELECT
  // Double-tap one of your units to select every unit of the same role (same unit
  // name for your civ) within GROUP_RADIUS tiles of the tapped unit.
  var GROUP_RADIUS = 10,
    DOUBLE_TAP_MS = 350,
    DOUBLE_TAP_PX = 18,
    TAP_MOVE_PX = 10;

  function pluralUnit(n) {
    return /man$/i.test(n) ? n.replace(/man$/i, 'men') : /(s|x|z|ch|sh)$/i.test(n) ? n + 'es' : n + 's';
  }

  // Player unit under a screen point: first by tile (as the spec asks), then by
  // the upright sprite body (same idea as the map renderer's own pick).
  function unitAtScreen(st, sx, sy) {
    var w = e.render.screenToWorld(sx, sy),
      u = e.battle.unitAt(st, w.x, w.y, 'player', .95);
    if (u) return u;
    var cam = e.render.getCamera ? e.render.getCamera() : { zoom: 1 },
      z = cam.zoom || 1,
      best = null,
      bd = 1e9,
      k;
    for (k = 0; k < st.units.length; k++) {
      var v = st.units[k];
      if (v.dead || 'player' !== v.side) continue;
      var p = e.render.worldToScreen(v.x, v.y),
        vst = e.unitStatsCached(v.civ, v.role),
        hgt = vst.cavalry ? 52 : vst.siege ? 46 : 42,
        dx = (sx - p.x) / z,
        dy = (sy - p.y) / z;
      if (Math.abs(dx) < 22 && dy < 10 && dy > -hgt - 6) {
        var d = Math.abs(dx) * 1.2 + Math.abs(dy + 14);
        if (d < bd) {
          bd = d;
          best = v;
        }
      }
    }
    return best;
  }

  // Select the tapped unit and every same-role unit near it; flag the group for the gold ring.
  t.selectGroup = function(u) {
    var s = t.state;
    if (!s || !u || 'player' !== u.side) return 0;
    e.ui.panel() && e.ui.closePanel();
    t.inspect = null;
    var ids = [u.id],
      r2 = GROUP_RADIUS * GROUP_RADIUS,
      k;
    for (k = 0; k < s.units.length; k++) {
      var v = s.units[k];
      if (v.id === u.id || v.dead || v.routing || 'player' !== v.side || v.role !== u.role) continue;
      var dx = v.x - u.x,
        dy = v.y - u.y;
      if (dx * dx + dy * dy <= r2) ids.push(v.id);
    }
    s.selection = ids;
    t.groupHi = null;
    if (ids.length > 1) {
      var set = {};
      for (k = 0; k < ids.length; k++) set[ids[k]] = 1;
      t.groupHi = {
        role: u.role,
        ids: set
      };
    }
    e.ui.sfx('tap');
    e.ui.toast(ids.length + ' ' + pluralUnit(e.unitStats(u.civ, u.role).name) + ' selected', 'good');
    return ids.length;
  };

  // Own pointer listener on the map canvas: a second clean tap on the same unit
  // within 350 ms becomes a group select. Single taps are left to the map renderer.
  function attachDoubleTap() {
    var cv = e.render.getCanvas();
    if (!cv || cv._ccDoubleTap) return;
    cv._ccDoubleTap = true;
    var down = {},
      nDown = 0,
      last = { t: 0, x: 0, y: 0, id: 0 };

    cv.addEventListener('pointerdown', function(ev) {
      if (ev.pointerType === 'mouse' && ev.button !== 0) return;
      nDown++;
      down[ev.pointerId] = {
        x: ev.clientX,
        y: ev.clientY,
        moved: false,
        multi: nDown > 1,
        build: !!t.build
      };
      if (nDown > 1) {
        last.t = 0;
        for (var k in down) down[k].multi = true;
      }
    });
    cv.addEventListener('pointermove', function(ev) {
      var d = down[ev.pointerId];
      if (d && Math.hypot(ev.clientX - d.x, ev.clientY - d.y) > TAP_MOVE_PX) d.moved = true;
    });

    function endTap(ev, cancelled) {
      var d = down[ev.pointerId];
      if (d) {
        delete down[ev.pointerId];
        nDown = Math.max(0, nDown - 1);
      }
      if (!d) return;
      var now = performance.now(),
        st = t.state;
      if (cancelled || d.moved || d.multi || d.build || t.build || nDown > 0 || !st || 'playing' !== st.status || 'playing' !== t.mode) {
        last.t = 0;
        return;
      }
      var u = unitAtScreen(st, ev.clientX, ev.clientY);
      if (!u) {
        last.t = 0;
        return;
      }
      if (last.id === u.id && now - last.t <= DOUBLE_TAP_MS && Math.hypot(ev.clientX - last.x, ev.clientY - last.y) <= DOUBLE_TAP_PX) {
        last.t = 0;
        t.selectGroup(u);
      } else {
        last.t = now;
        last.x = ev.clientX;
        last.y = ev.clientY;
        last.id = u.id;
      }
    }
    cv.addEventListener('pointerup', function(ev) {
      endTap(ev, false);
    });
    cv.addEventListener('pointercancel', function(ev) {
      endTap(ev, true);
    });
  }

}(window.CC=window.CC||{});
