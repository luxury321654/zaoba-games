/* Weapon art pass: pen/orbit deliberately stay on their existing render path. */
var WEAPON_ART12={
 dart:['#a7c7ff','#eea3ff',32,18],ruler:['#a1f0dc','#e5fff2',44,16],gold:['#ffd46e','#fff3bc',25,25],frost:['#83d9ff','#edffff',30,20],
 staple:['#b8e4ef','#f7ffff',25,18],printer:['#fff1cc','#f1a7b4',28,24],turret:['#f3bd68','#fff0bb',24,15],drone:['#8be7ed','#e3ffff',28,17],
 bolt:['#8ebdff','#eff7ff',24,24],nova:['#bf9cf3','#fff0d7',30,26],shield:['#7de7ca','#e4ffef',28,28],ink:['#8a9cf7','#ddd2ff',25,28],
 fire:['#ff9b59','#fff1b3',31,25],beaker:['#9beaa6','#f2ffcb',26,28],laser:['#ff879c','#fff2e5',28,17],projector:['#e3a3ee','#fff1db',28,17],
 storm:['#c3a2ed','#fff3d8',28,28],mopspin:['#91dcd8','#e4ffff',30,24],alarm:['#ffca72','#fff1ce',28,28],bell:['#e7bb78','#fff4ce',28,28],emp:['#96bde9','#e5faff',28,26],halo:['#97e0b4','#eaffd4',28,28]
};
var weaponSpriteCache12={};
function weaponSprite12(id){
 if(weaponSpriteCache12[id])return weaponSpriteCache12[id];
 var c=mkCanvas(48,48),x=c.getContext('2d'),p=WEAPON_ART12[id],ink='#17273b';x.imageSmoothingEnabled=false;
 function rect(a,b,w,h,col){x.fillStyle=col;x.fillRect(a,b,w,h);}
 function poly(pts,col){x.fillStyle=col;x.beginPath();x.moveTo(pts[0],pts[1]);for(var i=2;i<pts.length;i+=2)x.lineTo(pts[i],pts[i+1]);x.closePath();x.fill();}
 if(id==='ruler'){
  rect(2,15,44,18,ink);rect(4,17,40,14,'#548d89');rect(4,17,40,9,'#9ee1cb');rect(5,17,38,2,'#e5fff2');rect(5,29,38,2,'#31616b');
  for(var i=9;i<42;i+=4)rect(i,20,1,(i-9)%8===0?8:4,'#355d68');rect(6,21,2,6,'#dafff3');
 }else if(id==='dart'){
  poly([1,15,17,19,35,9,46,24,35,39,17,29,1,33,8,24],ink);
  poly([12,24,34,12,43,24,34,36],p[0]);poly([16,24,35,16,38,23],p[1]);poly([16,25,39,25,34,33],'#5785b7');
  rect(8,20,12,8,'#666183');rect(10,21,8,2,'#d6b1ee');rect(20,20,3,8,ink);rect(21,20,1,7,'#e8e9f3');
 }else if(id==='gold'){
  poly([10,8,34,8,42,16,42,32,34,40,10,40,3,32,3,16],ink);rect(10,11,24,26,'#b77c43');rect(8,16,29,16,'#e6ac51');rect(12,12,20,23,'#ffda7e');rect(13,12,18,3,'#fff5cc');rect(20,18,6,13,'#a96539');rect(16,21,14,5,'#a96539');rect(21,19,4,11,'#fff0b5');
 }else if(id==='frost'){
  poly([2,24,17,7,34,4,46,24,34,44,17,41],ink);poly([5,24,19,10,33,8,42,24,33,40,19,38],p[0]);poly([7,24,30,11,24,25,40,24,30,37,18,35],'#398fae');poly([10,24,30,12,24,24,38,23,27,32,19,32],p[1]);
 }else if(id==='staple'){
  rect(7,10,33,28,ink);rect(10,13,27,22,'#669bab');rect(10,13,27,5,'#dcf6f4');rect(10,30,27,5,'#a8d8de');rect(16,19,25,10,ink);rect(13,19,4,11,'#e8ffff');
 }else if(id==='printer'||id==='storm'){
  poly([8,5,34,5,41,13,41,41,8,41],ink);poly([11,8,31,8,38,15,38,38,11,38],'#fff0ce');poly([31,8,31,16,38,16],'#b59ca0');rect(14,12,12,3,p[0]);for(var i=20;i<33;i+=5)rect(15,i,i===30?13:19,2,'#a59aaa');rect(28,29,7,7,'#d78c91');rect(29,30,5,2,'#ffd0b3');
 }else if(['ink','beaker'].includes(id)){
  rect(17,3,14,7,ink);rect(19,4,10,3,'#dfc8a1');poly([17,10,31,10,31,17,38,24,38,40,10,40,10,24,17,17],ink);poly([20,11,28,11,28,19,35,26,35,37,13,37,13,26,20,19],'#7096b1');rect(14,26,20,10,p[0]);rect(16,23,3,12,'#efffea');rect(22,28,8,6,p[1]);
 }else{
  // Existing original pixel icon becomes a crisp enlarged material sprite.
  var key=ICONS[id]?id:id==='gold'?'coin':'nova';x.drawImage(iconCanvas(key),7,7,34,34);
 }
 return weaponSpriteCache12[id]=c;
}
function paintProjectile12(b,x,y,angle){
 var p=WEAPON_ART12[b.wid];if(!p)return false;
 var a=angle+(b.spin||0),w=p[2],h=p[3];ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.rotate(a);
 if(options9.effects&&perf8.visual>=2){
  ctx.globalAlpha=.16;ctx.drawImage(weaponSprite12(b.wid),-w/2-10,-h/2,w,h);ctx.globalAlpha=.28;ctx.drawImage(weaponSprite12(b.wid),-w/2-5,-h/2,w,h);ctx.globalAlpha=1;
  ctx.strokeStyle=p[0];ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(-w*.6,-h*.32);ctx.lineTo(-w*.95,-h*.1);ctx.moveTo(-w*.6,h*.32);ctx.lineTo(-w*.85,h*.12);ctx.stroke();
 }
 ctx.drawImage(weaponSprite12(b.wid),-w/2,-h/2,w,h);ctx.restore();return true;
}
function paintSkillFx12(f){
 var p=WEAPON_ART12[f.wid12];if(!p||!['ring','beam','bolt','flash','impact12'].includes(f.kind))return false;
 var life=f.life/f.max,t=1-life,x=(f.x||0)-G.cam.x,y=(f.y||0)-G.cam.y;ctx.save();ctx.lineCap='round';
 var light=options9.effects&&perf8.visual>=2;
 if(f.kind==='beam'){
  var a=Math.atan2(f.y2-f.y1,f.x2-f.x1),len=Math.hypot(f.x2-f.x1,f.y2-f.y1);ctx.translate(f.x1-G.cam.x,f.y1-G.cam.y);ctx.rotate(a);
  ctx.globalAlpha=life;ctx.fillStyle='#17273b';ctx.fillRect(0,-8*life,len,16*life);ctx.fillStyle=p[0];ctx.fillRect(0,-5*life,len,10*life);ctx.fillStyle=p[1];ctx.fillRect(0,-1.5,len,3);
  ctx.strokeStyle=p[0];ctx.lineWidth=1;for(var i=1;i<5;i++){var u=len*i/5;ctx.strokeRect(u-5,-7,10,14);}ctx.fillStyle=p[1];ctx.fillRect(len-3,-6,6,12);
 }else if(f.kind==='bolt'){
  ctx.globalAlpha=life;for(var i=1;i<f.pts.length;i++){var a=f.pts[i-1],b=f.pts[i],sx=a.x-G.cam.x,sy=a.y-G.cam.y,dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy)||1;ctx.beginPath();ctx.moveTo(sx,sy);
   for(var j=1;j<=6;j++){var k=j/6,offset=j===6?0:(j%2?7:-7);ctx.lineTo(sx+dx*k-dy/len*offset,sy+dy*k+dx/len*offset);}ctx.strokeStyle='#223a66';ctx.lineWidth=10;ctx.stroke();ctx.strokeStyle=p[0];ctx.lineWidth=6;ctx.stroke();ctx.strokeStyle=p[1];ctx.lineWidth=2.4;ctx.stroke();}
 }else if(f.kind==='impact12'){
  ctx.translate(x,y);ctx.rotate(f.a||0);ctx.globalAlpha=life;ctx.strokeStyle=p[0];ctx.lineWidth=2;
  var n=f.wid12==='frost'?6:4;for(var i=0;i<n;i++){var a=i*6.283/n,r=5+t*15;ctx.save();ctx.rotate(a);ctx.fillStyle=i%2?p[0]:p[1];ctx.beginPath();ctx.moveTo(r,0);ctx.lineTo(r+5,-2);ctx.lineTo(r+11,0);ctx.lineTo(r+5,2);ctx.closePath();ctx.fill();ctx.restore();}
 }else{
  var r=f.kind==='ring'?f.r+(f.maxR-f.r)*t:f.r*(.65+t*.45);ctx.translate(x,y);ctx.globalAlpha=life*.85;ctx.strokeStyle=p[0];ctx.lineWidth=f.kind==='flash'?6:3.5;
  if(f.wid12==='emp'||f.wid12==='shield'){
   ctx.beginPath();for(var i=0;i<=6;i++){var a=i*1.0472;var px=Math.cos(a)*r,py=Math.sin(a)*r;i?ctx.lineTo(px,py):ctx.moveTo(px,py);}ctx.stroke();
  }else{for(var i=0;i<6;i++){var a=i*1.0472+t;ctx.beginPath();ctx.arc(0,0,r,a,a+.68);ctx.stroke();}}
  if(light){ctx.strokeStyle=p[1];ctx.lineWidth=1;ctx.beginPath();ctx.arc(0,0,r*.8,0,6.283);ctx.stroke();
   for(var i=0;i<6;i++){ctx.save();ctx.rotate(i*1.0472-t);ctx.drawImage(weaponSprite12(f.wid12),r-6,-6,12,12);ctx.restore();}}
 }
 ctx.restore();return true;
}
function tagWeaponFx12(id,start){if(!WEAPON_ART12[id])return;for(var i=start;i<G.fx.length;i++)G.fx[i].wid12=id;}
function wrapWeaponArt12(fn){return function(w){var at=G.fx.length,shots=G.inkshots.length;var out=fn.apply(this,arguments);if(w&&WEAPON_ART12[w.id]){tagWeaponFx12(w.id,at);for(var i=shots;i<G.inkshots.length;i++)G.inkshots[i].wid12=w.id;}return out;};}
firePen=wrapWeaponArt12(firePen);fireRuler=wrapWeaponArt12(fireRuler);fireBolt=wrapWeaponArt12(fireBolt);fireLaser=wrapWeaponArt12(fireLaser);fireNova=wrapWeaponArt12(fireNova);fireLob=wrapWeaponArt12(fireLob);fireAlarm=wrapWeaponArt12(fireAlarm);fireEmp=wrapWeaponArt12(fireEmp);fireStorm=wrapWeaponArt12(fireStorm);
var explodeBase12=explodeInk;explodeInk=function(sh){var at=G.fx.length;var out=explodeBase12(sh);tagWeaponFx12(sh.wid12||(sh.fire?'fire':'ink'),at);return out;};
var hitBase12=directHit8;directHit8=function(b,x,y,a,elem){if(!WEAPON_ART12[b.wid])return hitBase12(b,x,y,a,elem);if(G.fx.length<145)G.fx.push({kind:'impact12',wid12:b.wid,x:x,y:y,a:a,life:.22,max:.22});};
function paintDeploy12(id,obj){
 var x=obj.x-G.cam.x,y=obj.y-G.cam.y,p=WEAPON_ART12[id];if(!p)return;
 ctx.save();ctx.translate(x,y);ctx.globalAlpha=Math.min(1,(obj.life||2)/.5);
 if(id==='drone'){ctx.translate(0,Math.sin(G.time*4)*2);ctx.strokeStyle=p[0];ctx.lineWidth=2;for(var i=-1;i<=1;i+=2){ctx.beginPath();ctx.ellipse(i*13,-5,7,2,0,0,6.283);ctx.stroke();}}
 else{ctx.fillStyle='#1b2b3a';ctx.fillRect(-14,8,28,4);ctx.fillStyle=p[0];ctx.fillRect(-12,7,5,3);ctx.fillRect(7,7,5,3);}
 ctx.drawImage(weaponSprite12(id),-23,-23,46,46);ctx.restore();
}
function paintPage12(w,a,x,y){ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.globalAlpha=.2;ctx.drawImage(weaponSprite12('storm'),-17,-13,26,26);ctx.globalAlpha=1;ctx.drawImage(weaponSprite12('storm'),-13,-13,26,26);ctx.restore();}
function paintHalo12(x,y,r){ctx.save();ctx.strokeStyle='#a5e8be';ctx.lineWidth=1.5;ctx.globalAlpha=.55;for(var i=0;i<8;i++){var a=i*.7854+G.time*.3;ctx.beginPath();ctx.arc(x,y,r,a,a+.4);ctx.stroke();var px=x+Math.cos(a)*r,py=y+Math.sin(a)*r;ctx.fillStyle='#e5f3be';ctx.fillRect(px-2,py-2,4,4);}ctx.strokeStyle='#527f91';ctx.globalAlpha=.4;ctx.setLineDash([2,7]);ctx.beginPath();ctx.arc(x,y,r*.91,0,6.283);ctx.stroke();ctx.restore();}
function paintPool12(z){if(!z.wid12)return false;var p=WEAPON_ART12[z.wid12],x=z.x-G.cam.x,y=z.y-G.cam.y;ctx.save();ctx.translate(x,y);ctx.globalAlpha=Math.min(.55,z.life*.4);ctx.fillStyle=z.wid12==='beaker'?'#487d6f':'#555486';ctx.beginPath();for(var i=0;i<=20;i++){var a=i*6.283/20,r=z.r*(.83+.08*Math.sin(i*2.2));i?ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r*.75):ctx.moveTo(r,0);}ctx.closePath();ctx.fill();ctx.strokeStyle=p[0];ctx.lineWidth=1.5;ctx.stroke();ctx.globalAlpha=.7;for(var i=0;i<5;i++){var a=i*1.256+G.time*.2,rr=z.r*.5;ctx.beginPath();ctx.arc(Math.cos(a)*rr,Math.sin(a)*rr*.6,2+(i+G.time)%3,0,6.283);ctx.stroke();}ctx.restore();return true;}
var explodeTagBase12=explodeInk;explodeInk=function(sh){var at=G.zones.length;var out=explodeTagBase12(sh);for(var i=at;i<G.zones.length;i++)G.zones[i].wid12=sh.wid12||(sh.fire?'fire':'ink');return out;};
