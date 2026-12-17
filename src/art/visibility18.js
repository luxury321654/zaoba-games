/* High-visibility weapon bodies; numerical range/collision stays in combat. */
Object.keys(WEAPON_ART12).forEach(function(id){var p=WEAPON_ART12[id];p[2]=Math.min(58,Math.round(p[2]*1.32));p[3]=Math.min(50,Math.round(p[3]*1.32));});
WEAPON_ART12.mopspin=['#7eddec','#effff0',34,48];
var mopSprite18=null;
function makeMop18(){
 if(mopSprite18)return mopSprite18;
 var c=mkCanvas(48,64),x=c.getContext('2d');
 function r(a,b,w,h,col){x.fillStyle=col;x.fillRect(a,b,w,h);}
 r(20,2,8,40,'#152e42');r(22,4,4,33,'#b58b67');r(22,4,1,32,'#f5deb5');r(21,5,6,8,'#416e84');r(23,6,2,6,'#acd9dc');
 r(11,33,26,8,'#162e43');r(13,34,22,5,'#91d1d7');r(14,35,20,2,'#e8fff1');
 r(8,41,32,17,'#153447');r(10,40,28,16,'#5e97b1');
 for(var i=0;i<7;i++){r(10+i*4,41,3,14+(i%3),'#a4e4e6');r(10+i*4,41,1,12,'#e4fff4');r(11+i*4,52,2,4,'#74b8cc');}
 r(14,58,3,2,'#beeff0');r(33,57,3,3,'#8bd9e5');mopSprite18=c;return c;
}
var spriteBase18=weaponSprite12;weaponSprite12=function(id){return id==='mopspin'?makeMop18():spriteBase18(id);};
function paintMopVortex18(w,s){
 var px=G.player.x-G.cam.x,py=G.player.y-G.cam.y,r=s.radius,t=G.time,a0=w.angle||0,rich=options9.effects&&perf8.visual>=2;
 ctx.save();ctx.translate(px,py);
 if(options9.effects){
  ctx.lineCap='round';
  for(var i=0;i<(rich?4:2);i++){var a=t*2.4+i*1.5708;ctx.globalAlpha=.7;ctx.strokeStyle=i%2?'#e2fff4':'#74d5e9';ctx.lineWidth=i%2?2:5;
   ctx.beginPath();ctx.arc(0,0,r,a,a+.65);ctx.stroke();}
 }
 ctx.globalAlpha=1;
 for(var i=0;i<s.count;i++){
  var a=a0+i*6.283/s.count,x=Math.cos(a)*r,y=Math.sin(a)*r;
  ctx.save();ctx.translate(x,y);ctx.rotate(a+Math.PI*.5);
  if(rich){ctx.globalAlpha=.18;ctx.drawImage(makeMop18(),-22,-25,32,46);ctx.globalAlpha=.3;ctx.drawImage(makeMop18(),-18,-24,32,46);}
  ctx.globalAlpha=1;ctx.drawImage(makeMop18(),-16,-23,32,46);ctx.restore();
  if(rich)for(var j=0;j<3;j++){
   var phase=(t*2+j*.29+i*.17)%1,da=a-.3-phase*.35,rr=r+phase*16,dx=Math.cos(da)*rr,dy=Math.sin(da)*rr;
   ctx.globalAlpha=(1-phase)*.85;ctx.fillStyle=j%2?'#ecfff6':'#86e4ee';ctx.beginPath();ctx.ellipse(dx,dy,2.5,4.5,da,0,6.283);ctx.fill();
  }
 }
 ctx.restore();
}
var effectBase18=paintSkillFx12;paintSkillFx12=function(f){
 if(f.wid12==='mopspin'&&['slash','impact12'].includes(f.kind)){
  var life=f.life/f.max,t=1-life;ctx.save();ctx.translate(f.x-G.cam.x,f.y-G.cam.y);ctx.rotate(f.a||f.a0||0);ctx.globalAlpha=life;ctx.lineWidth=3;ctx.strokeStyle='#d8fff4';
  for(var i=0;i<3;i++){ctx.beginPath();ctx.moveTo(-18,8+i*4);ctx.quadraticCurveTo(2,-16-i*5,25+t*12,-4+i*4);ctx.stroke();}
  for(var i=0;i<6;i++){var a=i*1.047,r=9+t*25;ctx.fillStyle=i%2?'#effff3':'#7fdce9';ctx.fillRect(Math.cos(a)*r-2,Math.sin(a)*r-2,4,4);}ctx.restore();return true;
 }
 if(WEAPON_ART12[f.wid12]&&f.kind==='impact12'){
  var x=f.x-G.cam.x,y=f.y-G.cam.y;ctx.save();ctx.translate(x,y);ctx.scale(1.35,1.35);ctx.translate(-x,-y);var result=effectBase18(f);ctx.restore();return result;
 }
 return effectBase18(f);
};
