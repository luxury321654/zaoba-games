/* Lv5 final forms: stronger silhouettes and distinct masterwork ornaments. */
function maxWeapon22(id){return G&&G.weapons.find(function(w){return w.id===id&&w.lv>=5;});}
var finalProjectileBase22=paintProjectile12;
paintProjectile12=function(b,x,y,a){
 var w=maxWeapon22(b.wid);if(!w)return finalProjectileBase22(b,x,y,a);
 if(b.wid==='pen'){
  ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.globalAlpha=.45;ctx.fillStyle='#ffda85';ctx.beginPath();ctx.moveTo(10,0);ctx.lineTo(-29,-5);ctx.lineTo(-47,0);ctx.lineTo(-29,5);ctx.closePath();ctx.fill();
  ctx.globalAlpha=1;ctx.fillStyle='#20394f';ctx.fillRect(-11,-4,25,8);ctx.fillStyle='#fff2c9';ctx.fillRect(-9,-3,19,5);ctx.fillStyle='#d9a65a';ctx.fillRect(-9,1,19,2);ctx.fillStyle='#9de5e3';ctx.fillRect(-6,-3,3,5);ctx.fillRect(1,-3,2,5);ctx.fillStyle='#fffdf1';ctx.beginPath();ctx.moveTo(10,-3);ctx.lineTo(19,0);ctx.lineTo(10,3);ctx.closePath();ctx.fill();ctx.restore();return true;
 }
 ctx.save();ctx.translate(x,y);ctx.scale(1.16,1.16);ctx.translate(-x,-y);var out=finalProjectileBase22(b,x,y,a);ctx.restore();
 if(out&&options9.effects){ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.strokeStyle='#ffdf9a';ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(-25,-8);ctx.lineTo(-12,-8);ctx.moveTo(-25,8);ctx.lineTo(-12,8);ctx.stroke();ctx.restore();}return out;
};
var finalOrbitBase22=drawOrbits;drawOrbits=function(){finalOrbitBase22();var w=maxWeapon22('orbit');if(!w||!options9.effects)return;var s=weaponStats(w),x=G.player.x-G.cam.x,y=G.player.y-G.cam.y;ctx.save();ctx.strokeStyle='#dcffe5';ctx.lineWidth=2;for(var i=0;i<s.count;i++){var a=w.angle+i*6.283/s.count;ctx.globalAlpha=.65;ctx.beginPath();ctx.arc(x,y,s.radius,a-.23,a-.03);ctx.stroke();ctx.fillStyle='#fff2b5';ctx.fillRect(x+Math.cos(a)*s.radius-2,y+Math.sin(a)*s.radius-2,4,4);}ctx.restore();};
var finalMasteryBase22=masteryFx19;masteryFx19=function(w,over){finalMasteryBase22(w,true);G.fx.push({kind:'ascension22',wid12:w.id,x:G.player.x,y:G.player.y,life:1.2,max:1.2,color:WEAPONS[w.id].color});};
var finalEffectBase22=paintSkillFx12;paintSkillFx12=function(f){
 if(f.kind!=='fusion22'&&f.kind!=='ascension22')return finalEffectBase22(f);
 var life=f.life/f.max,t=1-life,r=f.kind==='fusion22'?40+t*50:24+t*90,x=f.x-G.cam.x,y=f.y-G.cam.y;
 ctx.save();ctx.translate(x,y);ctx.lineWidth=2.5;ctx.globalAlpha=life;ctx.strokeStyle=f.color||'#ffe2a0';
 for(var ring=0;ring<2;ring++){ctx.save();ctx.rotate((ring?-1:1)*t*1.6);ctx.beginPath();for(var i=0;i<=6;i++){var a=i*1.0472,rr=r*(ring?.73:1);i?ctx.lineTo(Math.cos(a)*rr,Math.sin(a)*rr):ctx.moveTo(rr,0);}ctx.stroke();ctx.restore();}
 if(f.kind==='ascension22'){
  ctx.strokeStyle='#ffe7b3';ctx.lineWidth=1;for(var i=0;i<8;i++){var a=i*.7854+t;ctx.beginPath();ctx.moveTo(Math.cos(a)*r,Math.sin(a)*r);ctx.lineTo(Math.cos(a)*(r+14),Math.sin(a)*(r+14));ctx.stroke();}
  ctx.drawImage(iconCanvas(ICONS[f.wid12]?f.wid12:'pen'),-18,-43-t*30,36,36);
 }else{ctx.strokeStyle='#fff4d4';ctx.beginPath();ctx.ellipse(0,0,r,r*.4,.45,0,6.283);ctx.stroke();ctx.beginPath();ctx.ellipse(0,0,r,r*.4,-.45,0,6.283);ctx.stroke();}
 ctx.restore();return true;
};
