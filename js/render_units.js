(function(CC) {
'use strict';
var A=CC.art,H=A.h,iso=CC.iso,T=CC.T,B=H.B,TAU=Math.PI*2;
var ctx=null;
function setCtx(c) {
ctx=c;
}
function screenDir(f) {
var cx=Math.cos(f),sy=Math.sin(f);
return{
x:(cx-sy)*32,y:(cx+sy)*16}
;
}
var anim={
}
,animN=0;
var cartS={
x:0,y:0,dir:1,moving:false,idle:0}
;
function feetOf(state,x,y) {
var e=CC.world.elevAt(state.world,x,y);
return{
x:iso.bx(x,y),y:iso.by(x,y,e)}
;
}
function drawFoot(u,st,col,moving,phase) {
var leg=moving?Math.sin(phase)*3.6:0;
ctx.lineCap='round';
ctx.strokeStyle=u.role==='support'?'#4a3524':'#3a2a1a';
ctx.lineWidth=2.5;
ctx.beginPath();
ctx.moveTo(-2.4,-9);
ctx.lineTo(-2.4+leg,0);
ctx.moveTo(2.4,-9);
ctx.lineTo(2.4-leg,0);
ctx.stroke();
var robe=st.supportKind==='monk'&&u.role==='support'&&st.support;
ctx.fillStyle=robe?'#7a5a3a':col.main;
ctx.beginPath();
ctx.moveTo(-6.5,-7);
ctx.lineTo(-6.5,-18);
ctx.quadraticCurveTo(-6.5,-22,-3,-22);
ctx.lineTo(3,-22);
ctx.quadraticCurveTo(6.5,-22,6.5,-18);
ctx.lineTo(6.5,-7);
ctx.closePath();
ctx.fill();
ctx.strokeStyle=col.dark;
ctx.lineWidth=1;
ctx.stroke();
ctx.fillStyle=col.trim;
ctx.fillRect(-1.4,-21,2.8,12);
ctx.fillStyle='#e8c9a0';
ctx.beginPath();
ctx.arc(0,-26,4.2,0,TAU);
ctx.fill();
ctx.strokeStyle='rgba(60,35,15,.55)';
ctx.lineWidth=0.9;
ctx.stroke();
if(u.role==='peasant') {
ctx.fillStyle='#d9b24c';
ctx.beginPath();
ctx.ellipse(0,-29,8,2.6,0,0,TAU);
ctx.fill();
ctx.fillStyle='#c39a38';
ctx.beginPath();
ctx.arc(0,-30.5,3.4,Math.PI,0);
ctx.fill();
ctx.strokeStyle='#6b4a2a';
ctx.lineWidth=1.8;
ctx.beginPath();
ctx.moveTo(8,-3);
ctx.lineTo(13,-33);
ctx.stroke();
ctx.strokeStyle='#b8bfc2';
ctx.lineWidth=1.5;
ctx.beginPath();
ctx.moveTo(13,-33);
ctx.lineTo(18,-32);
ctx.moveTo(12.4,-36.5);
ctx.lineTo(16,-35.5);
ctx.stroke();
}
else if(u.role==='spearman') {
ctx.fillStyle='#b8bcc0';
ctx.beginPath();
ctx.arc(0,-27,4.7,Math.PI,0);
ctx.closePath();
ctx.fill();
ctx.strokeStyle='#5c666b';
ctx.lineWidth=1;
ctx.stroke();
ctx.fillStyle=col.trim;
ctx.beginPath();
ctx.ellipse(-8,-14,4.4,8,0.12,0,TAU);
ctx.fill();
ctx.strokeStyle=col.dark;
ctx.lineWidth=1.1;
ctx.stroke();
ctx.fillStyle=col.main;
ctx.beginPath();
ctx.arc(-8,-14,2.2,0,TAU);
ctx.fill();
ctx.strokeStyle='#6b4a2a';
ctx.lineWidth=2;
ctx.beginPath();
ctx.moveTo(4,-4);
ctx.lineTo(22,-42);
ctx.stroke();
ctx.fillStyle='#d7dde0';
ctx.beginPath();
ctx.moveTo(22,-42);
ctx.lineTo(25,-46);
ctx.lineTo(19.5,-39.5);
ctx.closePath();
ctx.fill();
ctx.strokeStyle=col.trim;
ctx.lineWidth=1.6;
ctx.beginPath();
ctx.moveTo(21,-41);
ctx.lineTo(23,-37);
ctx.stroke();
}
else if(u.role==='archer'||u.role==='crossbow') {
ctx.fillStyle=u.role==='archer'?'#5f7a3a':'#6d6a55';
ctx.beginPath();
ctx.moveTo(-5,-26);
ctx.lineTo(-1,-34);
ctx.lineTo(4.5,-31);
ctx.lineTo(5,-25);
ctx.closePath();
ctx.fill();
ctx.strokeStyle='rgba(30,30,15,.5)';
ctx.lineWidth=0.9;
ctx.stroke();
if(u.role==='archer') {
ctx.strokeStyle='#6b4423';
ctx.lineWidth=2.1;
ctx.beginPath();
ctx.arc(9,-17,10,-1.25,1.25);
ctx.stroke();
ctx.strokeStyle='rgba(240,235,215,.85)';
ctx.lineWidth=1;
ctx.beginPath();
ctx.moveTo(12.2,-26.5);
ctx.lineTo(12.2,-7.5);
ctx.stroke();
}
else{
ctx.strokeStyle='#5b3d22';
ctx.lineWidth=2.4;
ctx.beginPath();
ctx.moveTo(4,-16);
ctx.lineTo(19,-16);
ctx.stroke();
ctx.strokeStyle='#9aa3a6';
ctx.lineWidth=2;
ctx.beginPath();
ctx.moveTo(14,-24);
ctx.quadraticCurveTo(19,-16,13,-8);
ctx.stroke();
}
}
else if(u.role==='manatarms') {
ctx.fillStyle='#b8bcc0';
ctx.beginPath();
ctx.arc(0,-27,4.8,Math.PI,0);
ctx.closePath();
ctx.fill();
ctx.fillStyle='#b8bcc0';
ctx.fillRect(-0.9,-28,1.8,6);
ctx.strokeStyle='#5c666b';
ctx.lineWidth=1;
ctx.stroke();
ctx.fillStyle=col.trim;
ctx.beginPath();
ctx.moveTo(-12,-23);
ctx.lineTo(-4,-23);
ctx.lineTo(-4,-12);
ctx.lineTo(-8,-6);
ctx.lineTo(-12,-12);
ctx.closePath();
ctx.fill();
ctx.strokeStyle=col.dark;
ctx.lineWidth=1.2;
ctx.stroke();
ctx.fillStyle=col.main;
ctx.fillRect(-10,-19,4,8);
ctx.strokeStyle='#e3e8ea';
ctx.lineWidth=2;
ctx.beginPath();
ctx.moveTo(5,-10);
ctx.lineTo(16,-30);
ctx.stroke();
ctx.strokeStyle=col.trim;
ctx.lineWidth=2;
ctx.beginPath();
ctx.moveTo(3.5,-12);
ctx.lineTo(8,-10);
ctx.stroke();
}
else if(u.role==='support') {
if(st.supportKind==='monk') {
ctx.strokeStyle='#d9c9a5';
ctx.lineWidth=1.8;
ctx.beginPath();
ctx.moveTo(8,-2);
ctx.lineTo(8,-36);
ctx.moveTo(4,-31);
ctx.lineTo(12,-31);
ctx.stroke();
ctx.fillStyle=col.dark;
ctx.beginPath();
ctx.arc(0,-26,5.2,Math.PI,0);
ctx.closePath();
ctx.fill();
}
else if(st.supportKind==='herald') {
ctx.strokeStyle='#3a2413';
ctx.lineWidth=1.9;
ctx.beginPath();
ctx.moveTo(7,-2);
ctx.lineTo(7,-40);
ctx.stroke();
ctx.fillStyle=col.main;
ctx.beginPath();
ctx.moveTo(7,-40);
ctx.lineTo(21,-36);
ctx.lineTo(7,-30);
ctx.closePath();
ctx.fill();
ctx.strokeStyle=col.dark;
ctx.lineWidth=1;
ctx.stroke();
ctx.fillStyle=col.trim;
ctx.beginPath();
ctx.arc(12,-35,2,0,TAU);
ctx.fill();
}
else{
var dp=ctx;
void dp;
ctx.fillStyle='#c9a24a';
ctx.beginPath();
ctx.ellipse(7,-12,6,7.5,0,0,TAU);
ctx.fill();
ctx.strokeStyle='#6b4a18';
ctx.lineWidth=1.3;
ctx.stroke();
ctx.fillStyle='#f3e6c8';
ctx.beginPath();
ctx.ellipse(7,-17.5,6,2.2,0,0,TAU);
ctx.fill();
ctx.strokeStyle=col.trim;
ctx.lineWidth=1.2;
ctx.beginPath();
ctx.moveTo(7,-16);
ctx.lineTo(7,-8);
ctx.stroke();
ctx.strokeStyle='#e9e2d2';
ctx.lineWidth=1.4;
var beat=moving?Math.sin(phase*2)*2:0;
ctx.beginPath();
ctx.moveTo(2,-20);
ctx.lineTo(8,-18+beat);
ctx.moveTo(12,-20);
ctx.lineTo(6,-18-beat);
ctx.stroke();
}
}
}
function drawCavalry(u,st,col,moving,phase) {
var horse=u.role==='knight'?'#6b4d33':'#9a7448';
var gallop=moving?Math.sin(phase)*3.4:0;
ctx.lineCap='round';
ctx.strokeStyle='#3a2413';
ctx.lineWidth=2.2;
ctx.beginPath();
ctx.moveTo(-16,-17);
ctx.quadraticCurveTo(-22,-14,-21,-8);
ctx.stroke();
ctx.strokeStyle='#3a2413';
ctx.lineWidth=2.6;
ctx.beginPath();
ctx.moveTo(-10,-10);
ctx.lineTo(-10+gallop,0);
ctx.moveTo(-5,-10);
ctx.lineTo(-5-gallop,0);
ctx.moveTo(7,-10);
ctx.lineTo(7-gallop,0);
ctx.moveTo(12,-10);
ctx.lineTo(12+gallop,0);
ctx.stroke();
ctx.fillStyle=horse;
ctx.beginPath();
ctx.ellipse(-2,-15,15,7.6,0,0,TAU);
ctx.fill();
ctx.strokeStyle='rgba(30,20,10,.5)';
ctx.lineWidth=1;
ctx.stroke();
ctx.fillStyle=col.main;
ctx.beginPath();
ctx.moveTo(-12,-16);
ctx.quadraticCurveTo(-4,-23,6,-19);
ctx.lineTo(6,-11);
ctx.quadraticCurveTo(-4,-8,-12,-11);
ctx.closePath();
ctx.fill();
ctx.strokeStyle=col.trim;
ctx.lineWidth=1.2;
ctx.stroke();
ctx.fillStyle=horse;
ctx.beginPath();
ctx.moveTo(8,-18);
ctx.lineTo(15,-32);
ctx.lineTo(22,-30);
ctx.lineTo(17,-14);
ctx.closePath();
ctx.fill();
ctx.beginPath();
ctx.ellipse(21,-30.5,4.4,2.8,0.35,0,TAU);
ctx.fill();
ctx.fillStyle='#2a1a0c';
ctx.beginPath();
ctx.arc(20,-32,0.9,0,TAU);
ctx.fill();
ctx.fillStyle=col.main;
ctx.beginPath();
ctx.ellipse(-2,-27,5.6,7,0,0,TAU);
ctx.fill();
ctx.strokeStyle=col.dark;
ctx.lineWidth=1;
ctx.stroke();
ctx.fillStyle='#e8c9a0';
ctx.beginPath();
ctx.arc(-2,-35,3.8,0,TAU);
ctx.fill();
ctx.fillStyle='#c9ccd1';
ctx.beginPath();
ctx.arc(-2,-36,4.3,Math.PI,0);
ctx.closePath();
ctx.fill();
ctx.strokeStyle='#5c666b';
ctx.lineWidth=0.9;
ctx.stroke();
if(u.role==='knight') {
ctx.fillStyle=col.trim;
ctx.beginPath();
ctx.moveTo(-2,-40);
ctx.quadraticCurveTo(-9,-45,-13,-39);
ctx.quadraticCurveTo(-7,-39,-4,-37);
ctx.closePath();
ctx.fill();
}
ctx.strokeStyle=u.role==='knight'?'#e9e2d2':'#8a6a44';
ctx.lineWidth=2;
ctx.beginPath();
ctx.moveTo(-8,-25);
ctx.lineTo(29,-33);
ctx.stroke();
if(u.role==='knight') {
ctx.fillStyle='#d7dde0';
ctx.beginPath();
ctx.moveTo(29,-33);
ctx.lineTo(34,-34.5);
ctx.lineTo(28.5,-31);
ctx.closePath();
ctx.fill();
}
ctx.fillStyle=col.trim;
ctx.beginPath();
ctx.moveTo(13,-28.5);
ctx.lineTo(18,-33);
ctx.lineTo(18,-27.5);
ctx.closePath();
ctx.fill();
}
function drawRam(u,st,col,moving,phase) {
var roll=moving?Math.sin(phase)*0.05:0;
ctx.strokeStyle='#5b3d22';
ctx.lineWidth=5;
ctx.lineCap='round';
ctx.beginPath();
ctx.moveTo(-8,-13);
ctx.lineTo(24,-13-u.flash*10);
ctx.stroke();
ctx.fillStyle='#3a3f42';
ctx.beginPath();
ctx.moveTo(24,-17-u.flash*10);
ctx.lineTo(30,-13-u.flash*10);
ctx.lineTo(24,-9-u.flash*10);
ctx.closePath();
ctx.fill();
ctx.lineCap='butt';
ctx.fillStyle='#8a5a2b';
ctx.fillRect(-16,-26,34,14);
ctx.strokeStyle='#3f2712';
ctx.lineWidth=1.3;
ctx.strokeRect(-16,-26,34,14);
ctx.strokeStyle='rgba(60,38,18,.6)';
ctx.lineWidth=1;
ctx.beginPath();
ctx.moveTo(-6,-26);
ctx.lineTo(-6,-12);
ctx.moveTo(6,-26);
ctx.lineTo(6,-12);
ctx.stroke();
ctx.fillStyle='#6b4423';
ctx.beginPath();
ctx.moveTo(-20,-26);
ctx.lineTo(-2,-38);
ctx.lineTo(18,-26);
ctx.closePath();
ctx.fill();
ctx.strokeStyle='#3f2712';
ctx.lineWidth=1.2;
ctx.stroke();
ctx.fillStyle=col.trim;
ctx.fillRect(-2,-34,14,5);
var wa=u.x*3+roll*10;
[-10,8].forEach(function(wx) {
ctx.fillStyle='#33291f';
ctx.beginPath();
ctx.arc(wx,-5,5.6,0,TAU);
ctx.fill();
ctx.strokeStyle='#c9a35a';
ctx.lineWidth=1.2;
ctx.beginPath();
ctx.moveTo(wx-Math.cos(wa)*3.6,-5-Math.sin(wa)*3.6);
ctx.lineTo(wx+Math.cos(wa)*3.6,-5+Math.sin(wa)*3.6);
ctx.moveTo(wx-Math.cos(wa+1.57)*3.6,-5-Math.sin(wa+1.57)*3.6);
ctx.lineTo(wx+Math.cos(wa+1.57)*3.6,-5+Math.sin(wa+1.57)*3.6);
ctx.stroke();
}
);
ctx.fillStyle='#e8c9a0';
ctx.beginPath();
ctx.arc(-12,-29,3.4,0,TAU);
ctx.fill();
ctx.fillStyle='#b8bcc0';
ctx.beginPath();
ctx.arc(-12,-30,3.8,Math.PI,0);
ctx.closePath();
ctx.fill();
}
function drawTrebuchet(u,st,col,moving,phase) {
void phase;
ctx.strokeStyle='#5b3d22';
ctx.lineWidth=4;
ctx.lineCap='round';
ctx.beginPath();
ctx.moveTo(-18,-3);
ctx.lineTo(16,-3);
ctx.stroke();
ctx.strokeStyle='#7a5a3a';
ctx.lineWidth=3;
ctx.beginPath();
ctx.moveTo(-12,-3);
ctx.lineTo(-1,-28);
ctx.lineTo(10,-3);
ctx.stroke();
ctx.strokeStyle='#5b3d22';
ctx.lineWidth=2;
ctx.beginPath();
ctx.moveTo(-12,-3);
ctx.lineTo(10,-3);
ctx.stroke();
var loading=u.reloadT>0;
var ang=loading?-0.55:(-1.15+(moving?Math.sin(phase)*0.06:0));
ctx.save();
ctx.translate(-1,-28);
ctx.rotate(ang);
ctx.strokeStyle='#6b4423';
ctx.lineWidth=3.2;
ctx.beginPath();
ctx.moveTo(-13,0);
ctx.lineTo(23,0);
ctx.stroke();
ctx.fillStyle='#5c666b';
ctx.beginPath();
ctx.arc(-13,0,5,0,TAU);
ctx.fill();
ctx.strokeStyle='#9a8a6a';
ctx.lineWidth=1;
ctx.beginPath();
ctx.moveTo(23,0);
ctx.lineTo(23,8);
ctx.stroke();
ctx.fillStyle='#7a7f82';
ctx.beginPath();
ctx.arc(23,9,2.6,0,TAU);
ctx.fill();
ctx.restore();
ctx.fillStyle='#c9a35a';
ctx.beginPath();
ctx.arc(-1,-28,2.4,0,TAU);
ctx.fill();
ctx.fillStyle='#3a2a1a';
ctx.beginPath();
ctx.arc(-10,-1,4.6,0,TAU);
ctx.fill();
ctx.beginPath();
ctx.arc(8,-1,4.6,0,TAU);
ctx.fill();
ctx.fillStyle='#e8c9a0';
ctx.beginPath();
ctx.arc(15,-11,3.2,0,TAU);
ctx.fill();
ctx.fillStyle=col.main;
ctx.fillRect(12.4,-9,5.2,9);
ctx.lineCap='butt';
}
function drawUnit(u,state,selected) {
var st=CC.unitStatsCached(u.civ,u.role),col=st.colors;
var p=feetOf(state,u.x,u.y),bx=p.x,by=p.y;
var a=anim[u.id];
if(!a) {
a=anim[u.id]={
x:u.x,y:u.y,phase:0,move:0}
;
animN++;
if(animN>400) {
anim={
}
;
animN=0;
a=anim[u.id]={
x:u.x,y:u.y,phase:0,move:0}
;
}
}
var moved=Math.abs(a.x-u.x)+Math.abs(a.y-u.y);
if(moved>0.002) {
a.move=Math.min(1,a.move+0.3);
a.phase+=moved*9+0.25;
}
else a.move=Math.max(0,a.move-0.25);
a.x=u.x;
a.y=u.y;
var moving=a.move>0.05;
var dir=screenDir(u.facing||0);
var flip=dir.x<-0.5?-1:1;
var side=H.sideColor(u.side);
var s=(st.cavalry||st.siege)?1:1;
if(st.support&&!u.routing) iso.groundEllipse(bx,by,st.aura,'rgba(255,226,140,.42)',1.3,'rgba(255,232,150,.06)',[5,4]);
iso.shadow(bx+2,by+1,st.cavalry?17:(st.siege?17:11),st.cavalry||st.siege?7:5.4,0.3);
ctx.strokeStyle=side;
ctx.lineWidth=2.2;
ctx.beginPath();
ctx.ellipse(bx,by+1,14,6.6,0,0,TAU);
ctx.stroke();
if(selected) {
ctx.strokeStyle='#fff6da';
ctx.lineWidth=1.8;
ctx.beginPath();
ctx.ellipse(bx,by+1,17.5,8.4,0,0,TAU);
ctx.stroke();
ctx.strokeStyle='rgba(255,226,140,.75)';
ctx.lineWidth=1.3;
ctx.beginPath();
ctx.ellipse(bx,by+1,21,10,0,0,TAU);
ctx.stroke();
}
if(u.routing) {
ctx.strokeStyle='rgba(255,255,255,.85)';
ctx.lineWidth=1.6;
ctx.setLineDash([4,3]);
ctx.beginPath();
ctx.ellipse(bx,by+1,18,8.6,0,0,TAU);
ctx.stroke();
ctx.setLineDash([]);
}
ctx.save();
ctx.translate(bx,by);
ctx.scale(flip*s,s);
if(u.role==='knight'||u.role==='horseman') drawCavalry(u,st,col,moving,a.phase);
else if(u.role==='ram') drawRam(u,st,col,moving,a.phase);
else if(u.role==='trebuchet') drawTrebuchet(u,st,col,moving,a.phase);
else drawFoot(u,st,col,moving,a.phase);
if(u.flash>0) {
ctx.fillStyle='rgba(255,236,150,'+Math.min(1,u.flash*4.5).toFixed(2)+')';
ctx.beginPath();
ctx.arc(st.ranged?20:26,st.ranged?-16:-24,4.5+u.flash*10,0,TAU);
ctx.fill();
}
ctx.restore();
if(u.routing) {
var top=bx-4,ty=by-(st.cavalry?52:42);
ctx.strokeStyle='#3a2413';
ctx.lineWidth=1.4;
ctx.beginPath();
ctx.moveTo(top,ty+8);
ctx.lineTo(top,ty-8);
ctx.stroke();
ctx.fillStyle='#f6f2e6';
ctx.beginPath();
ctx.moveTo(top,ty-8);
ctx.lineTo(top+11,ty-5);
ctx.lineTo(top,ty-2);
ctx.closePath();
ctx.fill();
}
if(selected||u.hp<u.maxHp-0.01) {
var bw=28,bh=by-(st.cavalry?48:(st.siege?42:38));
A.hpBar(bx,bh,bw,u.hp/u.maxHp,4.2);
}
}
function drawProjectiles(state) {
var ps=state.projectiles,i;
for(i=0;
i<ps.length;
i++) {
var p=ps[i],f=Math.min(1,p.t/p.dur);
var ex=p.tx,ey=p.ty,endH=p.kind==='tower'?26:16;
if(p.targetKind==='building') {
var b=CC.battle.lookupBuilding(state,p.targetId);
if(b) {
ex=b.x+b.w/2;
ey=b.y+b.h/2;
endH=22;
}
}
else{
var u=CC.battle.lookupUnit(state,p.targetId);
if(u) {
ex=u.x;
ey=u.y;
endH=16;
}
}
var startH=p.kind==='tower'?50:(p.kind==='stone'?34:20);
var se=CC.world.elevAt(state.world,p.sx,p.sy),ee=CC.world.elevAt(state.world,ex,ey);
var sx0=iso.bx(p.sx,p.sy),sy0=iso.by(p.sx,p.sy,se+startH);
var sx1=iso.bx(ex,ey),sy1=iso.by(ex,ey,ee+endH);
var cx=sx0+(sx1-sx0)*f,cy=sy0+(sy1-sy0)*f;
if(p.kind==='stone') {
var arc=Math.sin(f*Math.PI)*78;
ctx.fillStyle='rgba(20,16,8,.22)';
ctx.beginPath();
ctx.ellipse(cx,cy+Math.sin(f*Math.PI)*14,6,3,0,0,TAU);
ctx.fill();
ctx.fillStyle='#85898c';
ctx.beginPath();
ctx.arc(cx,cy-arc,6.4,0,TAU);
ctx.fill();
ctx.fillStyle='rgba(255,255,255,.32)';
ctx.beginPath();
ctx.arc(cx-2,cy-arc-2,2.2,0,TAU);
ctx.fill();
}
else{
var ang=Math.atan2(sy1-sy0,sx1-sx0);
var ln=p.kind==='tower'?13:12;
var ax=cx-Math.cos(ang)*ln,ay=cy-Math.sin(ang)*ln;
ctx.strokeStyle=p.kind==='tower'?'#fff0c0':'#3a2a1a';
ctx.lineWidth=1.8;
ctx.lineCap='round';
ctx.beginPath();
ctx.moveTo(cx,cy);
ctx.lineTo(ax,ay);
ctx.stroke();
ctx.fillStyle=p.kind==='tower'?'#fff6d8':'#e8e0c8';
ctx.beginPath();
ctx.arc(ax,ay,1.7,0,TAU);
ctx.fill();
if(p.kind==='tower'&&f>0.9) {
ctx.fillStyle='rgba(255,240,170,.75)';
ctx.beginPath();
ctx.arc(cx,cy,3+(f-0.9)*40,0,TAU);
ctx.fill();
}
}
}
ctx.lineCap='butt';
}
function drawMarkers(state) {
var ms=A.markers;
for(var i=ms.length-1;
i>=0;
i--) {
var m=ms[i],age=state.time-m.t;
if(age>0.75||age<0) {
if(age>0.75) ms.splice(i,1);
continue;
}
var f=age/0.75;
var by=iso.by(m.x,m.y,CC.world.elevAt(state.world,m.x,m.y));
var bx=iso.bx(m.x,m.y);
var col=m.kind==='attack'?'255,120,90':'150,230,120';
iso.groundEllipse(bx,by,0.28+f*1.15,'rgba('+col+','+(1-f).toFixed(2)+')',2,'rgba('+col+','+((1-f)*0.25).toFixed(2)+')');
}
}
function drawInspectRing(state) {
var ins=A.game&&A.game.inspect;
if(!ins) return;
var w=state.world;
if(ins.kind==='building') {
var b=CC.battle.lookupBuilding(state,ins.id);
if(!b) return;
var def=B[b.type],e=CC.world.elevAt(w,b.x+b.w/2,b.y+b.h/2);
if(def.radius) {
var bx=iso.bx(b.x+b.w/2,b.y+b.h/2),by=iso.by(b.x+b.w/2,b.y+b.h/2,e);
iso.groundEllipse(bx,by,def.radius,'rgba(255,225,150,.75)',1.8,'rgba(255,225,150,.08)',[8,6]);
}
var pts=iso.q4([[b.x,b.y],[b.x+b.w,b.y],[b.x+b.w,b.y+b.h],[b.x,b.y+b.h]],e+1);
pts.push(pts[0]);
ctx.strokeStyle='rgba(255,236,170,.95)';
ctx.lineWidth=2;
ctx.setLineDash([7,5]);
ctx.beginPath();
ctx.moveTo(pts[0][0],pts[0][1]);
for(var i=1;
i<pts.length;
i++) ctx.lineTo(pts[i][0],pts[i][1]);
ctx.stroke();
ctx.setLineDash([]);
}
else if(ins.kind==='unit') {
var u=CC.battle.lookupUnit(state,ins.id);
if(!u) return;
var p=feetOf(state,u.x,u.y);
iso.groundEllipse(p.x,p.y+1,0.42,'rgba(255,236,170,.95)',2,'rgba(255,236,170,.12)',[6,5]);
}
}
function drawOrderLines(state) {
var sel=state.selection||[],w=state.world,drew=false,i;
for(i=0;
i<sel.length;
i++) {
var u=CC.battle.lookupUnit(state,sel[i]);
if(!u) continue;
var tx=null,ty=null,kind=null;
if(u.targetId!=null) {
if(u.targetKind==='building') {
var b=CC.battle.lookupBuilding(state,u.targetId);
if(b) {
tx=b.x+b.w/2;
ty=b.y+b.h/2;
kind='atk';
}
}
else{
var t=CC.battle.lookupUnit(state,u.targetId);
if(t) {
tx=t.x;
ty=t.y;
kind='atk';
}
}
}
else if(u.order&&u.order.pts&&u.order.i<u.order.pts.length) {
var pt=u.order.pts[u.order.pts.length-1];
tx=pt.x;
ty=pt.y;
kind='mov';
}
if(tx==null) continue;
if(!drew) {
ctx.setLineDash([6,5]);
ctx.lineWidth=1.8;
drew=true;
}
var a=feetOf(state,u.x,u.y),c=feetOf(state,tx,ty);
ctx.strokeStyle=kind==='atk'?'rgba(255,140,100,.7)':'rgba(190,240,160,.65)';
ctx.beginPath();
ctx.moveTo(a.x,a.y);
ctx.lineTo(c.x,c.y);
ctx.stroke();
}
if(drew) ctx.setLineDash([]);
}
function drawGhost(state) {
var g=A.game.ghost,bld=A.game.build;
if(!bld||!g) return;
var def=B[bld.type],w=state.world;
var ok=g.ok;
for(var dy=0;
dy<def.h;
dy++) for(var dx=0;
dx<def.w;
dx++) {
var tx=g.tx+dx,ty=g.ty+dy;
if(tx<0||ty<0||tx>=w.w||ty>=w.h) continue;
var z=w.elev[ty*w.w+tx];
iso.diamond(tx,ty,z+0.5,ok?'rgba(150,235,130,.42)':'rgba(250,100,80,.46)',ok?'rgba(50,130,40,.95)':'rgba(170,40,30,.95)',1.6);
}
var cx=g.tx+def.w/2,cy=g.ty+def.h/2,ez=CC.world.elevAt(w,cx,cy);
var bx=iso.bx(cx,cy),by=iso.by(cx,cy,ez);
if(def.radius) iso.groundEllipse(bx,by,def.radius,'rgba(255,225,150,.6)',1.6,'rgba(255,225,150,.08)',[8,6]);
if(bld.type==='woodcutter') iso.groundEllipse(bx,by,3.4,'rgba(150,235,130,.7)',1.6,null,[7,6]);
ctx.globalAlpha=0.76;
A.drawBuilding({
id:0,side:'player',type:bld.type,x:g.tx,y:g.ty,w:def.w,h:def.h,level:1,hp:1,maxHp:1,status:'ok',served:true,hitT:0,flash:0}
,state,{
ghost:true}
);
ctx.globalAlpha=1;
}
function drawCart(state) {
var c=state.trade&&state.trade.cart;
if(!c) return;
var w=state.world;
var dx=c.x-cartS.x,dy=c.y-cartS.y;
if(Math.abs(dx)+Math.abs(dy)>0.0005) {
var d=screenDir(Math.atan2(dy,dx));
if(Math.abs(d.x)>0.6) cartS.dir=d.x<0?-1:1;
cartS.moving=true;
}
else cartS.moving=false;
cartS.x=c.x;
cartS.y=c.y;
var e=CC.world.elevAt(w,c.x,c.y);
var bx=iso.bx(c.x,c.y),by=iso.by(c.x,c.y,e);
var t=state.time,moving=cartS.moving;
iso.shadow(bx+2,by+1,22,7.5,0.3);
ctx.save();
ctx.translate(bx,by);
ctx.scale(cartS.dir,1);
var bob=moving?Math.abs(Math.sin(t*9))*1.4:0;
ctx.translate(0,-bob);
var gallop=moving?Math.sin(t*13)*3:0;
ctx.strokeStyle='#3a2413';
ctx.lineWidth=2.4;
ctx.lineCap='round';
ctx.beginPath();
ctx.moveTo(11,-9);
ctx.lineTo(11+gallop,0);
ctx.moveTo(16,-9);
ctx.lineTo(16-gallop,0);
ctx.moveTo(21,-9);
ctx.lineTo(21+gallop,0);
ctx.moveTo(25,-9);
ctx.lineTo(25-gallop,0);
ctx.stroke();
ctx.fillStyle='#8a6644';
ctx.beginPath();
ctx.ellipse(18,-13,10,5.6,0,0,TAU);
ctx.fill();
ctx.beginPath();
ctx.moveTo(24,-15);
ctx.lineTo(29,-25);
ctx.lineTo(35,-23);
ctx.lineTo(30,-12);
ctx.closePath();
ctx.fill();
ctx.beginPath();
ctx.ellipse(34,-23.5,3.8,2.5,0.35,0,TAU);
ctx.fill();
ctx.fillStyle='#2a1a0c';
ctx.beginPath();
ctx.arc(33,-25,0.8,0,TAU);
ctx.fill();
ctx.fillStyle='#3a2413';
ctx.beginPath();
ctx.moveTo(9,-14);
ctx.quadraticCurveTo(4,-12,4,-5);
ctx.lineTo(7,-6);
ctx.closePath();
ctx.fill();
ctx.strokeStyle='#5b3d22';
ctx.lineWidth=1.8;
ctx.beginPath();
ctx.moveTo(-12,-10);
ctx.lineTo(11,-12);
ctx.stroke();
ctx.fillStyle='#b98a4a';
ctx.beginPath();
ctx.moveTo(-15,-21);
ctx.lineTo(4,-21);
ctx.lineTo(4,-9);
ctx.lineTo(-15,-9);
ctx.closePath();
ctx.fill();
ctx.strokeStyle='#4b2f1c';
ctx.lineWidth=1.4;
ctx.stroke();
ctx.strokeStyle='rgba(70,45,22,.6)';
ctx.lineWidth=1;
ctx.beginPath();
ctx.moveTo(-11,-21);
ctx.lineTo(-11,-9);
ctx.moveTo(-6,-21);
ctx.lineTo(-6,-9);
ctx.moveTo(-1,-21);
ctx.lineTo(-1,-9);
ctx.stroke();
if(c.mode==='sell'&&c.good) {
var gc=CC.GOODS[c.good].color;
for(var k=0;
k<5;
k++) {
ctx.fillStyle=gc;
ctx.beginPath();
ctx.arc(-12+(k%3)*6.4,-24.5-Math.floor(k/3)*5,3.5,0,TAU);
ctx.fill();
ctx.strokeStyle='rgba(50,30,10,.6)';
ctx.lineWidth=0.9;
ctx.stroke();
}
}
else if(c.mode==='buy') {
ctx.fillStyle='#e2b743';
[-12,-5.6,-9,-12,-6].forEach(function(gx,i) {
ctx.beginPath();
ctx.arc(gx+(i>2?-1.5:0),-24.5-(i>2?5:0),3.5,0,TAU);
ctx.fill();
ctx.strokeStyle='#8a6a1e';
ctx.lineWidth=0.9;
ctx.stroke();
}
);
}
var wa=t*(moving?7:0)+c.x;
[-10,0].forEach(function(wx) {
ctx.fillStyle='#4b2f1c';
ctx.beginPath();
ctx.arc(wx,-5,5.8,0,TAU);
ctx.fill();
ctx.fillStyle='#c9a35a';
ctx.beginPath();
ctx.arc(wx,-5,2,0,TAU);
ctx.fill();
ctx.strokeStyle='#c9a35a';
ctx.lineWidth=1.2;
ctx.beginPath();
ctx.moveTo(wx-Math.cos(wa)*4,-5-Math.sin(wa)*4);
ctx.lineTo(wx+Math.cos(wa)*4,-5+Math.sin(wa)*4);
ctx.moveTo(wx-Math.cos(wa+1.57)*4,-5-Math.sin(wa+1.57)*4);
ctx.lineTo(wx+Math.cos(wa+1.57)*4,-5+Math.sin(wa+1.57)*4);
ctx.stroke();
}
);
ctx.fillStyle=col_main;
ctx.fillRect(-2.4,-31,5.4,10);
ctx.fillStyle='#e8c9a0';
ctx.beginPath();
ctx.arc(0.3,-34,3.4,0,TAU);
ctx.fill();
ctx.fillStyle='#5f7a3a';
ctx.beginPath();
ctx.ellipse(0.3,-36.5,5.4,1.8,0,0,TAU);
ctx.fill();
ctx.strokeStyle='#3a2413';
ctx.lineWidth=1.5;
ctx.beginPath();
ctx.moveTo(-15,-9);
ctx.lineTo(-15,-34);
ctx.stroke();
ctx.fillStyle=H.sideColor('player');
ctx.beginPath();
ctx.moveTo(-15,-34);
ctx.lineTo(-4,-31);
ctx.lineTo(-15,-27);
ctx.closePath();
ctx.fill();
ctx.lineCap='butt';
ctx.restore();
}
var col_main=CC.CIVS&&CC.CIVS[0]?CC.CIVS[0].colors.main:'#b3282d';
function draw(state) {
var w=state.world,v=H.view(),i,tx,ty,idx;
var tiles=w.tiles,amt=w.amt,elev=w.elev;
var selSet={
}
,sel=state.selection||[];
for(i=0;
i<sel.length;
i++) selSet[sel[i]]=1;
if(state.units.length) {
col_main=CC.getCiv(state.civId).colors.main;
}
drawInspectRing(state);
drawMarkers(state);
drawOrderLines(state);
var items=[];
var xs0=v.x0-26,xs1=v.x1+26,ys0=v.y0-80,ys1=v.y1+20;
var txMin=1e9,txMax=-1e9,tyMin=1e9,tyMax=-1e9;
[[xs0,ys0],[xs1,ys0],[xs0,ys1],[xs1,ys1]].forEach(function(p) {
var bx=p[0]-iso.ox,by=p[1]-iso.oy;
var a=((bx/32)+(by/16))/2,b=((by/16)-(bx/32))/2;
if(a<txMin) txMin=a;
if(a>txMax) txMax=a;
if(b<tyMin) tyMin=b;
if(b>tyMax) tyMax=b;
}
);
txMin=Math.max(0,Math.floor(txMin)-1);
txMax=Math.min(w.w-1,Math.ceil(txMax)+1);
tyMin=Math.max(0,Math.floor(tyMin)-1);
tyMax=Math.min(w.h-1,Math.ceil(tyMax)+1);
for(ty=tyMin;
ty<=tyMax;
ty++) {
for(tx=txMin;
tx<=txMax;
tx++) {
idx=ty*w.w+tx;
var t=tiles[idx];
if(t===T.FOREST&&amt[idx]>0) items.push({
k:'tree',d:tx+ty+0.9,tx:tx,ty:ty,f:amt[idx]/CC.REGROW.amt}
);
else if(t===T.STONE&&amt[idx]>0) items.push({
k:'rock',d:tx+ty+0.55,tx:tx,ty:ty,f:amt[idx]/140}
);
}
}
var topFn=A.buildingTop||function() {
return 50;
}
;
for(i=0;
i<state.buildings.length;
i++) {
var b=state.buildings[i];
if(b.hp<=0) continue;
var be=CC.world.elevAt(w,b.x+b.w/2,b.y+b.h/2);
var left=iso.bx(b.x,b.y+b.h),right=iso.bx(b.x+b.w,b.y);
var top=iso.by(b.x,b.y,be+topFn(b.type))-10,bottom=iso.by(b.x+b.w,b.y+b.h,be)+6;
if(right<v.x0-8||left>v.x1+8||bottom<v.y0-8||top>v.y1+8) continue;
items.push({
k:'b',d:b.x+b.w/2+b.y+b.h/2,o:b}
);
}
for(i=0;
i<state.units.length;
i++) {
var u=state.units[i];
if(u.dead) continue;
var ue=CC.world.elevAt(w,u.x,u.y);
var ubx=iso.bx(u.x,u.y),uby=iso.by(u.x,u.y,ue);
if(ubx<v.x0-36||ubx>v.x1+36||uby<v.y0-8||uby-58>v.y1+8) continue;
items.push({
k:'u',d:u.x+u.y,o:u,sel:! !selSet[u.id]}
);
}
var cart=state.trade&&state.trade.cart;
if(cart) items.push({
k:'cart',d:cart.x+cart.y-0.05}
);
items.sort(function(a,c) {
return a.d-c.d;
}
);
for(i=0;
i<items.length;
i++) {
var it=items[i];
if(it.k==='tree') {
var te=elev[it.ty*w.w+it.tx];
iso.tree(it.tx+0.5,it.ty+0.5,te,9,0.5+0.5*Math.max(0.35,Math.min(1,it.f)));
}
else if(it.k==='rock') {
iso.rocks(it.tx+0.5,it.ty+0.5,elev[it.ty*w.w+it.tx],Math.max(0.25,Math.min(1,it.f)),0);
}
else if(it.k==='b') {
A.drawBuilding(it.o,state,{
}
);
}
else if(it.k==='u') {
drawUnit(it.o,state,it.sel);
}
else if(it.k==='cart') {
drawCart(state);
}
}
drawGhost(state);
drawProjectiles(state);
}
A.setCtxU=setCtx;
A.drawUnit=drawUnit;
A.drawProjectiles=drawProjectiles;
A.drawMarkers=drawMarkers;
A.drawGhost=drawGhost;
A.drawInspectRing=drawInspectRing;
A.drawOrderLines=drawOrderLines;
A.drawScene=draw;
A.drawCart=drawCart;
}
)(window.CC=window.CC||{
}
);
