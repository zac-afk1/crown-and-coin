!function(t){'use strict';
var r=t.BUILDINGS,a=t.T,e=t.BUILDING_DMG;
var PF=t.path;
function n(r){return t.unitStatsCached(r.civ,r.role)}
function i(t,r,a,e){var n=t-a,i=r-e;
return Math.sqrt(n*n+i*i)}
function l(t,r,a){return t<r?r:t>a?a:t}
function o(t){return{x:t.x+t.w/2,y:t.y+t.h/2}
}
function u(t,r,a){var e=Math.max(a.x-t,0,t-(a.x+a.w)),n=Math.max(a.y-r,0,r-(a.y+a.h));
return Math.sqrt(e*e+n*n)}
function s(t,r,a){var e=l(t,a.x,a.x+a.w),n=l(r,a.y,a.y+a.h);
return e===t&&n===r?o(a):{x:e,y:n}
}
function d(t,r){for(var a=0;
a<t.buildings.length;
a++)if(t.buildings[a].id===r)return t.buildings[a];
return null}
function g(t,r){for(var a=0;
a<t.units.length;
a++){var e=t.units[a];
if(e.id===r)return e.dead?null:e}
return null}
function f(r,e,n){var i=r.world;
return!(e<0||n<0||e>=i.w||n>=i.h)&&(i.tiles[n*i.w+e]!==a.WATER&&!t.city.buildingAtTile(r,e,n))}
function y(r,e,n){var i=Math.floor(e),l=Math.floor(n);
return!(i<0||l<0||i>=r.world.w||l>=r.world.h)&&(r.world.tiles[l*r.world.w+i]!==a.WATER&&!t.city.buildingAtTile(r,i,l))}
function v(t,r,a,e){if(e=e||7,r>.5&&a>.5&&r<t.world.w-.5&&a<t.world.h-.5&&y(t,r,a))return{x:r,y:a}
;
for(var n=.5;
n<=e;
n+=.5)for(var i=0;
i<14;
i++){var l=i/14*Math.PI*2+n,o=r+Math.cos(l)*n,u=a+Math.sin(l)*n;
if(o>.5&&u>.5&&o<t.world.w-.5&&u<t.world.h-.5&&y(t,o,u))return{x:o,y:u}
}
return{x:r,y:a}
}
function h(t,r,a,e){if(f(t,r=Math.floor(r),a=Math.floor(a)))return{x:r,y:a}
;
for(var n=1;
n<=(e||8);
n++)for(var i=-n;
i<=n;
i++)for(var l=-n;
l<=n;
l++)if(Math.max(Math.abs(l),Math.abs(i))===n&&f(t,r+l,a+i))return{x:r+l,y:a+i}
;
return null}
function c(t,r,e,n,i){var l=t.world,o=l.w,u=o*l.h,s=h(t,r,e),d=h(t,n,i);
if(!s||!d)return[{x:n,y:i}
];
var g=f(t,Math.floor(n),Math.floor(i))?{x:n,y:i}
:{x:d.x+.5,y:d.y+.5}
,y=s.y*o+s.x,v=d.y*o+d.x;
if(y===v)return[g];
var c,x=new Float32Array(u),p=new Int32Array(u),m=new Uint8Array(u);
for(c=0;
c<u;
c++)x[c]=1e9,p[c]=-1;
x[y]=0;
for(var k=[1,-1,0,0],b=[0,0,1,-1];
;
){var M=-1,w=1e9;
for(c=0;
c<u;
c++)!m[c]&&x[c]<w&&(w=x[c],M=c);
if(M<0)break;
if(m[M]=1,M===v)break;
for(var I=M%o,T=M/o|0,A=0;
A<4;
A++){var R=I+k[A],K=T+b[A];
if(f(t,R,K)){var S=K*o+R;
if(!m[S]){var C=l.tiles[S],L=C===a.ROAD||C===a.BRIDGE?.75:C===a.FOREST?1.3:C===a.STONE?1.2:1;
x[M]+L<x[S]&&(x[S]=x[M]+L,p[S]=M)}
}
}
}
if(p[v]<0)return[g];
for(var N=[],E=v;
E>=0;
E=p[E])N.push(E);
N.reverse();
var U=[];
for(c=1;
c<N.length-1;
c++){var O=N[c-1],B=N[c],D=N[c+1];
B%o-O%o===D%o-B%o&&(B/o|0)-(O/o|0)===(D/o|0)-(B/o|0)||U.push({x:B%o+.5,y:.5+(B/o|0)}
)}
return U.push(g),U}
function x(t,r,a,e,n,i,l,o){var u=e-r.x,s=n-r.y,d=Math.sqrt(u*u+s*s);
if(d<=l+1e-6||d<1e-6)return!0;
var g=Math.min(a.speed*(o||1)*i,d-l);
if(g<=0)return!0;
var f=r.x+u/d*g,v=r.y+s/d*g;
return r.facing=Math.atan2(s,u),y(t,f,v)?(r.x=f,r.y=v,!1):y(t,f,r.y)?(r.x=f,!1):!!y(t,r.x,v)&&(r.y=v,!1)}
function p(r,a,e,n,i,l){l=l||{}
;
var o='player'===a?r.civId:r.rivalCivId,u=t.unitStatsCached(o,e),s=v(r,n,i,8),d={id:r.nextUnitId++,side:a,civ:o,role:e,x:s.x,y:s.y,hp:u.hp,maxHp:u.hp,morale:u.morale,maxMorale:u.morale,stance:l.stance||'aggressive',order:l.order||null,post:{x:l.post?l.post.x:s.x,y:l.post?l.post.y:s.y}
,targetId:null,targetKind:null,reloadT:.2+.5*Math.random(),combatT:0,routing:!1,dead:!1,facing:0,hitT:0,aura:0,auraAtk:1,flash:0,jobId:null,jobKind:null,workState:'idle',jobStand:null,gatherT:0}
;
return null!=l.targetId&&(d.targetId=l.targetId,d.targetKind=l.targetKind||'unit'),r.units.push(d),d}
function m(r,a){for(var e=0;
e<r.buildings.length;
e++){var n=r.buildings[e];
if(n.side===a&&'towncenter'===n.type)return o(n)}
var i=t.LAYOUT['player'===a?'player':'rival'];
return{x:i.tc.x+1.5,y:i.tc.y+1.5}
}
function needB(role){var g=t.ROLES[role]&&t.ROLES[role].tags||[];
return g.indexOf('cavalry')>=0?'stables':g.indexOf('siege')>=0?'foundry':'barracks'}
function hasB(t,r,a){for(var e=0;
e<t.buildings.length;
e++){var n=t.buildings[e];
if(n.side===r&&n.type===a)return n}
return null}
function b(r,a,e,n){if(!e.dead){e.hp-=n,e.hitT=.25,e.combatT=3.5,a&&(a.combatT=3.5,a.morale=Math.min(a.maxMorale,a.morale+.8));
var i=n/e.maxHp*100*.5*(e.aura>0?.65:1);
e.morale-=i,e.hp<=0?function(r,a){a.dead=!0,a.hp=0,t.village&&t.village.onUnitDeath(r,a),'player'===a.side?(r.stats.losses=(r.stats.losses||0)+1,r.time-(r.rates.lastLossMsg||-99)>3&&(r.rates.lastLossMsg=r.time,t.event(r,t.battle.unitName(a)+' has fallen','bad'))):r.stats.kills=(r.stats.kills||0)+1}
(r,e):e.morale<=0&&!e.routing&&(e.routing=!0,e.targetId=null,e.targetKind=null,e.order=null,'player'===e.side&&r.time-(r.rates.lastRoutMsg||-99)>4&&(r.rates.lastRoutMsg=r.time,t.event(r,t.battle.unitName(e)+' lost heart and routs!','bad')))}
}
function M(a,e,n,i,l){if('building'===n){var o=d(a,i);
if(!o)return;
return o.hp-=l,o.hitT=.3,void(o.hp<=0&&function(a,e){var n=a.buildings.indexOf(e);
n>=0&&a.buildings.splice(n,1),t.village&&t.village.onBuildingLost(a,e),'player'===e.side?t.event(a,'Your '+r[e.type].name+' was destroyed!','bad'):t.event(a,'Rival '+r[e.type].name+' destroyed','good'),'player'===e.side?a.stats.buildingsLost=(a.stats.buildingsLost||0)+1:a.stats.buildingsRazed=(a.stats.buildingsRazed||0)+1,'towncenter'===e.type&&('rival'===e.side?(a.status='won',a.endReason='conquest'):(a.status='lost',a.endReason='fallen'))}
(a,o))}
var u=g(a,i);
u&&b(a,e,u,l)}
function w(r,a,l,o,u){a.reloadT=l.reload,a.combatT=3.5,a.flash=.2,a.facing=u?Math.atan2(o.y+o.h/2-a.y,o.x+o.w/2-a.x):Math.atan2(o.y-a.y,o.x-a.x);
var d=function(r,a,i,l){if(l){var o=e[r.role]||e._default;
return Math.max(1,.85*(a.atk*r.auraAtk*o-t.BUILDING_ARMOR))}
var u=t.counterMult(r.role,i.role),s=a.atk*r.auraAtk*u-n(i).armor;
return Math.max(1,.85*s)}
(a,l,o,u);
if(l.ranged){var g=u?s(a.x,a.y,o):{x:o.x,y:o.y}
,f=i(a.x,a.y,g.x,g.y);
r.projectiles.push({kind:l.siege?'stone':'arrow',side:a.side,sx:a.x,sy:a.y,tx:g.x,ty:g.y,t:0,dur:Math.max(.25,f/(l.siege?9:15)),dmg:d,attackerId:a.id,targetKind:u?'building':'unit',targetId:o.id,splash:l.splash||0}
)}
else M(r,a,u?'building':'unit',o.id,d)}
function F(t,r,a,e){var n=r.order;
if(!n||!n.pts||n.i>=n.pts.length)return 1;
var l=n.pts[n.i],o=r.x,u=r.y,st=n.i<n.pts.length-1?.45:.12;
if(x(t,r,a,l.x,l.y,e,st,1)){n.i++,n.stuck=0,n.pd=0;
return n.i>=n.pts.length?1:2}
var nd=i(r.x,r.y,l.x,l.y);
n.pd==null||nd>n.pd-1e-3?n.stuck=(n.stuck||0)+e:n.stuck=0;
n.pd=nd;
if(n.stuck>.7){n.stuck=0,n.pd=0;
return -1}
return 0}
function RA(t,r,a,b,l,f){var n=r.order;
if(!n)return;
var gx,gy,q,e;
if(l&&null!=n.gx&&null!=n.gy){gx=n.gx;
gy=n.gy}
else if(!l){gx=b.x+(n.ox||0);
gy=b.y+(n.oy||0);
if(!y(t,gx,gy)&&PF){q=PF.nearest(t,gx,gy,5);
if(q){gx=q.x;
gy=q.y}
}
}
else{e=s(r.x,r.y,b);
q=PF?PF.nearest(t,e.x,e.y,12):null;
if(q){gx=n.gx=q.x;
gy=n.gy=q.y}
else{gx=e.x;
gy=e.y}
}
var tx=Math.floor(gx),ty=Math.floor(gy);
if(!f&&n.pts&&n.i<n.pts.length&&n.ttx===tx&&n.tty===ty)return;
if(!f&&n.pts&&n.i<n.pts.length&&n.rpT&&t.time-n.rpT<.4)return;
var p=PF?PF.find(t,r.x,r.y,gx,gy):null;
n.rpT=t.time;
n.ttx=tx;
n.tty=ty;
if(p&&p.length){n.pts=p;
n.i=0}
else{n.pts=[{x:gx,y:gy}
];
n.i=0}
}
function OM(t,r,a,e){var n=r.order;
if(!n)return;
if('move'!==n.type&&'assault'!==n.type){r.order=null;
return}
if(!n.pts||n.i>=n.pts.length){r.order=null;
if('move'===n.type)r.post={x:r.x,y:r.y}
;
return}
var l=F(t,r,a,e);
if(l===-1){var gx=null!=n.gx?n.gx:n.pts[n.pts.length-1].x,gy=null!=n.gy?n.gy:n.pts[n.pts.length-1].y,p;
n.rp=(n.rp||0)+1;
if(!n.rpT||t.time-n.rpT>Math.min(2.5,.3+.3*n.rp)){n.rpT=t.time;
p=PF?PF.find(t,r.x,r.y,gx,gy):null;
if(p&&p.length){n.pts=p;
n.i=0}
else{n.pts=[{x:gx,y:gy}
];
n.i=0}
}
}
else if(l===1){r.order=null;
if('move'===n.type)r.post={x:r.x,y:r.y}
}
}
function I(r,a,e){var l,o,f,h,c=n(a),p=null,k=null,b=null;
if(a.combatT=Math.max(0,a.combatT-e),a.hitT=Math.max(0,a.hitT-e),a.flash=Math.max(0,a.flash-e),!y(r,a.x,a.y)){var M=v(r,a.x,a.y,6);
a.x=M.x,a.y=M.y}
if(a.routing){var I=m(r,a.side),H=a.routP;
if(!H||a.routI>=H.length){H=a.routP=PF?PF.find(r,a.x,a.y,I.x,I.y):null;
a.routI=0}
H&&a.routI<H.length?x(r,a,c,H[a.routI].x,H[a.routI].y,e,.2,1.3)&&a.routI++:x(r,a,c,I.x,I.y,e,1.3,1.3);
return void(i(a.x,a.y,I.x,I.y)<1.9&&(a.dead=!0,a.fled=!0,'player'===a.side&&(r.stats.fled=(r.stats.fled||0)+1,t.event(r,t.battle.unitName(a)+' broke and fled the field','bad'))))}
(a.combatT<=0&&(a.morale=Math.min(a.maxMorale,a.morale+(2.5+2*a.aura)*e)),a.order&&'attack'===a.order.type)&&(('unit'===a.order.kind?g(r,a.order.id):d(r,a.order.id))?(a.targetId=a.order.id,a.targetKind=a.order.kind):(a.order=null,a.targetId=null,a.targetKind=null));
null!=a.targetId&&((b='building'===(k='building'===a.targetKind?'building':'unit')?d(r,a.targetId):g(r,a.targetId))&&!b.dead||(b=null,a.targetId=null,a.targetKind=null)),o='hold'===a.stance&&!(a.order&&'attack'===a.order.type)||c.support,b||(p=function(t,r,a,e){var n,l,o,s=e?a.ranged?a.range+.3:a.range+.7:Math.max(1.5,a.aggro),d=null,g=1e9;
for(n=0;
n<t.units.length;
n++)(l=t.units[n]).dead||l.routing||l.side===r.side||(o=i(r.x,r.y,l.x,l.y))<=s&&o<g&&(g=o,d={kind:'unit',id:l.id,ref:l}
);
if(d)return d;
var f=e?a.ranged?a.range+.3:a.range+.8:s+.8;
for(n=0;
n<t.buildings.length;
n++)(l=t.buildings[n]).side!==r.side&&(o=u(r.x,r.y,l))<=f&&o<g&&(g=o,d={kind:'building',id:l.id,ref:l}
);
return d}
(r,a,c,o),p&&(a.targetId=p.id,a.targetKind=p.kind,k=p.kind,b=p.ref)),b?(function(){l='building'===k;
f=l?(c.ranged?c.range:.5+.5*(c.range-1)):(c.ranged?c.range:c.range+.25);
var D=l?u(a.x,a.y,b):i(a.x,a.y,b.x,b.y),q,ox,oy,st;
if(D>.9*f&&!o){if(a.order&&'attack'===a.order.type){RA(r,a,c,b,l,false);
q=F(r,a,c,e);
if(q===-1){st=a.order;
st.rp=(st.rp||0)+1;
if(!st.rpT||r.time-st.rpT>Math.min(2,.4+.25*st.rp)){RA(r,a,c,b,l,true);
st.rpT=r.time}
}
if(a.order&&(!a.order.pts||a.order.i>=a.order.pts.length)){h=l?s(a.x,a.y,b):{x:b.x,y:b.y}
;
ox=a.x;
oy=a.y;
x(r,a,c,h.x,h.y,e,.9*f);
if(i(ox,oy,a.x,a.y)<c.speed*e*.15){a.order.stuck=(a.order.stuck||0)+e;
if(a.order.stuck>.5){a.order.stuck=0;
a.order.rp=(a.order.rp||0)+1;
if(!a.order.rpT||r.time-a.order.rpT>Math.min(2,.4+.25*a.order.rp)){RA(r,a,c,b,l,true);
a.order.rpT=r.time}
}
}
else a.order.stuck=0}
}
else{h=l?s(a.x,a.y,b):{x:b.x,y:b.y}
;
x(r,a,c,h.x,h.y,e,.9*f)}
}
D=l?u(a.x,a.y,b):i(a.x,a.y,b.x,b.y);
D<=f+.3?(a.reloadT<=0&&w(r,a,c,b,l)):(o&&(a.targetId=null,a.targetKind=null))}
)():a.order&&OM(r,a,c,e),a.reloadT=Math.max(0,a.reloadT-e)}
t.battle={tick:function(a,e){var u,s,f,v,h,c;
for(u=0;
u<a.units.length;
u++)a.units[u].aura=0,a.units[u].auraAtk=1;
for(u=0;
u<a.units.length;
u++)if(!(h=a.units[u]).dead&&!h.routing&&(c=n(h)).support)for(s=0;
s<a.units.length;
s++)(v=a.units[s]).dead||v.routing||v.side!==h.side||i(h.x,h.y,v.x,v.y)<=c.aura&&(c.auraMorale>v.aura&&(v.aura=c.auraMorale),c.auraAtk>v.auraAtk&&(v.auraAtk=c.auraAtk));
for(function(a,e){for(var l=0;
l<a.buildings.length;
l++){var u=a.buildings[l],s=r[u.type];
if(s.tower&&(u.towerT=(u.towerT||0)-e,!(u.towerT>0))){var d,g=o(u),f=null,y=s.tower.range;
for(d=0;
d<a.units.length;
d++){var v=a.units[d];
if(!v.dead&&v.side!==u.side){var h=i(g.x,g.y,v.x,v.y);
h<=y&&(y=h,f=v)}
}
if(f){var c=t.getCiv('player'===u.side?a.civId:a.rivalCivId),x=c.eco&&c.eco.towerAtk||1,p=Math.max(1,.9*(s.tower.atk*x-.5*n(f).armor));
a.projectiles.push({kind:'tower',side:u.side,sx:g.x,sy:g.y,tx:f.x,ty:f.y,t:0,dur:Math.max(.2,i(g.x,g.y,f.x,f.y)/15),dmg:p,attackerId:null,targetKind:'unit',targetId:f.id,splash:0}
),u.towerT=s.tower.reload,u.flash=.15}
}
}
}
(a,e),u=0;
u<a.units.length;
u++)(f=a.units[u]).dead||I(a,f,e);
for(function(t,r){var a,e,o=t.projectiles;
for(a=o.length-1;
a>=0;
a--){var u=o[a];
if(u.t+=r,!(u.t<u.dur)){var s=u.tx,f=u.ty,y=null!=u.attackerId?g(t,u.attackerId):null;
if('building'===u.targetKind){var v=d(t,u.targetId);
v&&(s=l(u.tx,v.x,v.x+v.w),f=l(u.ty,v.y,v.y+v.h),M(t,y,'building',v.id,u.dmg))}
else{var h=g(t,u.targetId);
h&&(s=h.x,f=h.y,M(t,y,'unit',h.id,u.dmg))}
if('stone'===u.kind&&u.splash>0){var c=t.units.slice();
for(e=0;
e<c.length;
e++){var x=c[e];
x.dead||x.side===u.side||x.id===u.targetId||i(x.x,x.y,s,f)<=u.splash&&M(t,y,'unit',x.id,Math.max(1,.5*u.dmg-n(x).armor))}
}
o.splice(a,1)}
}
}
(a,e),function(t){var r,a,e=t.units,n=e.length;
for(r=0;
r<n;
r++){var i=e[r];
if(!i.dead)for(a=r+1;
a<n;
a++){var l=e[a];
if(!l.dead){var o=l.x-i.x,u=l.y-i.y;
if(!(o>.6||o<-.6||u>.6||u<-.6)){var s=Math.sqrt(o*o+u*u);
if(!(s>=.52)){s<.001&&(o=.01*(r%2?1:-1),u=.012,s=.0156);
var d=.5*(.52-s),g=o/s*d,f=u/s*d;
y(t,i.x-g,i.y-f)&&(i.x-=g,i.y-=f),y(t,l.x+g,l.y+f)&&(l.x+=g,l.y+=f)}
}
}
}
}
}
(a),u=a.units.length-1;
u>=0;
u--)a.units[u].dead&&a.units.splice(u,1);
a.selection&&a.selection.length&&(a.selection=a.selection.filter(function(t){var r=g(a,t);
return!(!r||'player'!==r.side)}
)),function(r,a){var e=r.recruitQueue;
if(e&&e.length){var n=hasB(r,'player',needB(e[0].role));
if(n&&(e[0].t-=a,!(e[0].t>0))){var i=e.shift().role,l=t.unitStatsCached(r.civId,i),o=p(r,'player',i,n.x-.6,n.y+n.h+.6,{stance:'aggressive'}
);
o.post={x:o.x,y:o.y}
,t.event(r,l.name+' is ready','good'),r.stats.recruited=(r.stats.recruited||0)+1}
}
}
(a,e)}
,spawnUnit:p,spawnStartUnits:function(r){p(r,'player','spearman',11.2,21.6,{stance:'aggressive'}
),p(r,'player','spearman',12.1,22.3,{stance:'aggressive'}
),[[11,19.4],[11.9,19.9],[12.5,20.7]].forEach(function(t){var a=p(r,'player','peasant',t[0],t[1],{stance:'hold'}
);
a.post={x:a.x,y:a.y}
}
),t.GARRISON.start.forEach(function(t){for(var a=0;
a<t[1];
a++){var e={x:32.9,y:22.2}
,n=p(r,'rival',t[0],e.x,e.y,{stance:'hold'}
);
n.guard=!0,n.post={x:n.x,y:n.y}
}
}
),[[37.3,21.4],[36.9,22.3]].forEach(function(t){var a=p(r,'rival','peasant',t[0],t[1],{stance:'hold'}
);
a.post={x:a.x,y:a.y}
}
)}
,recruit:function(r,a){if(!t.ROLES[a])return{ok:!1,msg:'Unknown unit'}
;
if('peasant'===a)return{ok:!1,msg:'Train villagers at the Town Centre'}
;
if('playing'!==r.status)return{ok:!1,msg:'The game is over'}
;
var bt=needB(a);
if(!hasB(r,'player',bt))return{ok:!1,msg:'Build a '+t.BUILDINGS[bt].name+' first'}
;
if(t.village.armyCount(r)>=t.WIN.armyCap)return{ok:!1,msg:'Army is at its limit ('+t.WIN.armyCap+')'}
;
var e=t.village.popUsed(r),n=t.village.popLimit(r,'player');
if(e>=n)return{ok:!1,msg:'Population limit reached ('+e+'/'+n+'). Build a House.'}
;
var i=t.ROLES[a].cost;
return t.economy.canAfford(r.res,i)?(t.economy.pay(r,i),r.recruitQueue.push({role:a,t:t.ROLES[a].time,total:t.ROLES[a].time}
),{ok:!0}
):{ok:!1,msg:'Not enough resources'}
}
,commandMove:function(t,r,a,e){var n,i=[],l=0,o=0;
for(n=0;
n<r.length;
n++){var u=g(t,r[n]);
u&&!u.routing&&(i.push(u),l+=u.x,o+=u.y)}
if(!i.length)return 0;
l/=i.length;
o/=i.length;
var s=a-l,d=e-o,f=Math.sqrt(s*s+d*d)||1,PX=-d/f,F=s/f,G=d/f,p=i.length,q=Math.min(5,Math.max(1,Math.ceil(Math.sqrt(p)))),H=Math.ceil(p/q),z=1.2,shared=PF?PF.find(t,l,o,a,e):null;
for(n=0;
n<p;
n++){var m=i[n],k=n%q,J=Math.floor(n/q),K=Math.min(q,p-J*q),L=(k-(K-1)/2)*z,N=(J-(H-1)/2)*z,b=a+F*N+PX*L,M=e+G*N+F*L;
if(!y(t,b,M)){var O=v(t,b,M,3);
b=O.x;
M=O.y}
var w=PF?PF.find(t,m.x,m.y,b,M):null;
if(!w||!w.length){w=shared&&shared.length?shared.slice():[];
w.push({x:b,y:M}
)}
m.order={type:'move',pts:w,i:0,gx:b,gy:M,stuck:0,rp:0,rpT:0}
;
m.targetId=null;
m.targetKind=null;
m.post={x:m.x,y:m.y}
}
return i.length}
,commandAttack:function(t,r,a,e){var n=0,i=[],l=null,o,h,u;
for(o=0;
o<r.length;
o++){u=g(t,r[o]);
u&&!u.routing&&i.push(u)}
if(!i.length)return 0;
if('building'===a)l=d(t,e);
h='building'===a&&l&&PF?PF.ringSlots(t,l.x,l.y,l.w,l.h,i.length):null;
for(o=0;
o<i.length;
o++){u=i[o];
var gx=null,gy=null,ox=0,oy=0;
if(h&&h.length){var sl=h[o%h.length];
gx=sl.x;
gy=sl.y}
else if('unit'===a){var m=o*2.399963,k=.75+.3*Math.floor(o/8)+.15*(o%8);
ox=Math.cos(m)*k;
oy=Math.sin(m)*k}
u.order={type:'attack',kind:a,id:e,pts:null,i:0,rpT:0,stuck:0,rp:0,gx:gx,gy:gy,ox:ox,oy:oy}
;
u.targetId=e;
u.targetKind=a;
u.post={x:u.x,y:u.y}
;
n++}
return n}
,commandAssault:function(t,r,a,e,n){var i=PF?PF.ringSlots(t,Math.floor(a),Math.floor(e),0,0,r.length):null,o;
for(o=0;
o<r.length;
o++){var l=g(t,r[o]);
if(!l||l.routing)continue;
var gx=a,gy=e;
if(i&&i.length&&i[o%i.length]){var sl=i[o%i.length];
gx=sl.x;
gy=sl.y}
var p=PF?PF.find(t,l.x,l.y,gx,gy):null;
if(!p||!p.length)p=n&&n.length?n.slice():[{x:gx,y:gy}
];
l.order={type:'assault',pts:p,i:0,gx:gx,gy:gy,stuck:0,rp:0,rpT:0}
;
l.targetId=null;
l.targetKind=null;
l.stance='aggressive';
l.post={x:l.x,y:l.y}
}
}
,setStance:function(t,r,a){for(var e=0,n=0;
n<r.length;
n++){var i=g(t,r[n]);
i&&'player'===i.side&&(i.stance=a,'hold'===a&&(i.post={x:i.x,y:i.y}
,i.order&&'move'===i.order.type&&(i.order=null),i.order&&'attack'===i.order.type&&(i.order=null),i.targetId=null,i.targetKind=null),e++)}
return e}
,unitAt:function(t,r,a,e,n){for(var l=null,o=n||.85,u=0;
u<t.units.length;
u++){var s=t.units[u];
if(!(s.dead||e&&s.side!==e)){var d=i(r,a,s.x,s.y);
d<o&&(o=d,l=s)}
}
return l}
,requiredBuilding:needB,findBuilding:hasB,findPath:c,canWalk:y,findFreeNear:v,homePoint:m,lookupUnit:g,lookupBuilding:d,stats:n,unitName:function(t){return n(t).name}
}
}
(window.CC=window.CC||{}
);
