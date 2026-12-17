/* Course storm only: perforated timetable sheets, wind ribbons and paper cuts. */
var timetableArt13=null;
function timetableSprite13(){
 if(timetableArt13)return timetableArt13;
 var c=mkCanvas(64,80),x=c.getContext('2d');x.imageSmoothingEnabled=false;
 function r(a,b,w,h,col){x.fillStyle=col;x.fillRect(a,b,w,h);}
 x.fillStyle='#203846';x.beginPath();x.moveTo(9,3);x.lineTo(45,3);x.lineTo(57,15);x.lineTo(57,74);x.lineTo(9,74);x.closePath();x.fill();
 x.fillStyle='#f9ebc9';x.beginPath();x.moveTo(12,6);x.lineTo(43,6);x.lineTo(54,17);x.lineTo(54,71);x.lineTo(12,71);x.closePath();x.fill();
 r(12,6,5,65,'#d8cbb1');r(17,7,25,10,'#477c79');r(21,10,17,2,'#e0f5d9');r(43,7,2,11,'#a7b5a0');r(45,17,9,2,'#a7b5a0');
 for(var i=0;i<4;i++){r(11,14+i*15,4,4,'#203846');r(15,15+i*15,2,2,'#fff7db');}
 r(20,22,29,4,'#819f91');
 for(var row=0;row<5;row++)for(var col=0;col<4;col++){r(20+col*7,29+row*6,6,5,['#c4dfd0','#ead9ab','#c6d5e1','#ded0dc'][(row+col)%4]);r(22+col*7,30+row*6,2,1,'#8a9f9c');}
 r(20,62,16,2,'#ab9c85');r(20,66,23,1,'#c3b59a');
 x.save();x.translate(44,57);x.rotate(-.25);x.strokeStyle='#b65f59';x.lineWidth=2;x.strokeRect(-6,-6,12,12);x.beginPath();x.moveTo(-3,0);x.lineTo(-1,3);x.lineTo(4,-3);x.stroke();x.restore();
 timetableArt13=c;return c;
}
function paintStormField13(w,s){
 if(!options9.effects)return;
 var x=G.player.x-G.cam.x,y=G.player.y-G.cam.y,r=s.radius,t=G.time,rich=perf8.visual>=2;
 ctx.save();ctx.translate(x,y);ctx.lineCap='round';
 // Broken spiral strokes leave both the player and red warnings unobscured.
 for(var layer=0;layer<(rich?3:1);layer++){
  var rr=r*(.75+layer*.13),start=t*(layer%2?-1.4:1.1)+layer*2;
  ctx.globalAlpha=layer===1?.3:.17;ctx.strokeStyle=layer===1?'#e6f3d0':'#8bcbbd';ctx.lineWidth=layer===1?3:1.3;
  for(var i=0;i<3;i++){ctx.beginPath();ctx.arc(0,0,rr,start+i*2.094,start+i*2.094+.65);ctx.stroke();}
 }
 if(rich)for(var i=0;i<8;i++){
  var a=t*(i%2?.75:-.55)+i*.7854,rr=r*(.45+(i%3)*.17);ctx.save();ctx.translate(Math.cos(a)*rr,Math.sin(a)*rr);ctx.rotate(a+t);
  ctx.globalAlpha=.3;ctx.fillStyle=i%2?'#eae4c9':'#a7d5c7';ctx.fillRect(-3,-2,6,4);ctx.fillStyle='#597a79';ctx.fillRect(-2,-1,4,1);ctx.restore();
 }
 ctx.restore();
}
function paintTimetable13(w,a,x,y){
 var t=G.time,flutter=Math.sin(t*7+a*3),phase=flutter*.12;
 ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.rotate(a*.22+Math.sin(t*2.7+a)*.24);ctx.scale(1.2*(1+phase*.25),1.2*(1-phase*.15));
 if(options9.effects&&perf8.visual>=2){
  ctx.globalAlpha=.13;ctx.drawImage(timetableSprite13(),-23,-16,27,34);ctx.globalAlpha=.22;ctx.drawImage(timetableSprite13(),-19,-18,27,34);
  ctx.globalAlpha=.5;ctx.strokeStyle='#b4ded0';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(-16,-7);ctx.quadraticCurveTo(-25,-13,-32,-4);ctx.moveTo(-17,6);ctx.quadraticCurveTo(-28,1,-34,9);ctx.stroke();
 }
 ctx.globalAlpha=1;ctx.drawImage(timetableSprite13(),-14,-18,28,35);
 if(w.evolved||w.capped9){ctx.strokeStyle=w.awakened?'#f4d490':'#a4e9d5';ctx.globalAlpha=.7;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(10,-13);ctx.lineTo(10,15);ctx.stroke();}
 ctx.restore();
}
function paintStormHit13(f){
 if(f.wid12!=='storm'||!['slash','impact12'].includes(f.kind))return false;
 var life=f.life/f.max,t=1-life,x=f.x-G.cam.x,y=f.y-G.cam.y,a=f.a||f.a0||0;
 ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.globalAlpha=life;ctx.strokeStyle='#daf3d9';ctx.lineWidth=2;
 ctx.beginPath();ctx.moveTo(-18-t*7,7);ctx.quadraticCurveTo(0,-11,21+t*7,-5);ctx.stroke();
 for(var i=0;i<4;i++){ctx.save();ctx.translate((i-1.5)*(7+t*9),(i%2?1:-1)*(4+t*12));ctx.rotate(i+t*2);ctx.fillStyle=i%2?'#f7e5ba':'#a2d4c1';ctx.fillRect(-3,-2,7,5);ctx.fillStyle='#638781';ctx.fillRect(-2,-1,4,1);ctx.restore();}
 ctx.restore();return true;
}
var timetableBaseSprite13=weaponSprite12;weaponSprite12=function(id){return id==='storm'?timetableSprite13():timetableBaseSprite13(id);};
var timetableBasePage13=paintPage12;paintPage12=function(w,a,x,y){if(w.id==='storm')paintTimetable13(w,a,x,y);else timetableBasePage13(w,a,x,y);};
var timetableBaseFx13=paintSkillFx12;paintSkillFx12=function(f){return paintStormHit13(f)||timetableBaseFx13(f);};
var timetableBaseForm13=castForm8;castForm8=function(w){var at=G.fx.length;var out=timetableBaseForm13.apply(this,arguments);if(w.id==='storm')tagWeaponFx12('storm',at);return out;};
WEAPON_ART12.storm=['#9bd5c1','#fff0c3',30,38];
