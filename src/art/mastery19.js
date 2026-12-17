/* Max-level celebration is cosmetic; no damage/coverage is added. */
function masteryFx19(w,over){
 if(!G)return;var p=G.player,color=WEAPONS[w.id].color||'#ffdd91';
 G.fx.push({kind:'mastery19',wid12:w.id,x:p.x,y:p.y,life:1.15,max:1.15,over:!!over,color:color});
 if(G.fx.length>160)G.fx.splice(0,G.fx.length-160);
 banner(WEAPONS[w.id].name+(over?' · 极限解放':' · 满级精通'),over?'#ffda88':color);beep(over?1320:1080,.18,'triangle',.04);
}
var masteryOverBase19=overlimitFx9;overlimitFx9=function(w){masteryOverBase19(w);masteryFx19(w,true);};
var masteryEffectBase19=paintSkillFx12;
paintSkillFx12=function(f){
 if(f.kind!=='mastery19')return masteryEffectBase19(f);
 var life=f.life/f.max,t=1-life,x=f.x-G.cam.x,y=f.y-G.cam.y;
 ctx.save();ctx.translate(x,y);ctx.globalAlpha=life;ctx.strokeStyle=f.color;ctx.lineWidth=3;
 var n=f.over?8:6,r=24+t*(f.over?86:65);
 for(var i=0;i<n;i++){var a=i*6.283/n+t*.8;ctx.beginPath();ctx.arc(0,0,r,a,a+.4);ctx.stroke();
  ctx.save();ctx.rotate(a);ctx.fillStyle=i%2?'#fff4d4':f.color;ctx.beginPath();ctx.moveTo(r+5,0);ctx.lineTo(r+13,-4);ctx.lineTo(r+22,0);ctx.lineTo(r+13,4);ctx.closePath();ctx.fill();ctx.restore();}
 ctx.strokeStyle='#ffdf99';ctx.lineWidth=1.3;ctx.beginPath();ctx.ellipse(0,5,r*.8,r*.33,0,0,6.283);ctx.stroke();
 if(options9.effects){ctx.globalAlpha=life*.9;ctx.drawImage(iconCanvas(ICONS[f.wid12]?f.wid12:'pen'),-14,-40-t*20,28,28);}
 ctx.restore();return true;
};
var masteryProjectileBase19=paintProjectile12;
paintProjectile12=function(b,x,y,a){
 var result=masteryProjectileBase19(b,x,y,a);if(!result||!options9.effects)return result;
 var w=G.weapons.find(function(w){return w.id===b.wid;});if(!w||w.lv<WEAPONS[w.id].max)return result;
 ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.globalAlpha=.85;ctx.fillStyle='#ffe4a0';
 for(var i=-1;i<=1;i+=2){ctx.beginPath();ctx.moveTo(-16,i*6);ctx.lineTo(-12,i*6-2);ctx.lineTo(-8,i*6);ctx.lineTo(-12,i*6+2);ctx.closePath();ctx.fill();}ctx.restore();return result;
};
var masteryRenderBase19=render;
render=function(){
 masteryRenderBase19();if(!G||G.state==='menu'||!options9.effects)return;
 var maxed=G.weapons.filter(function(w){return w.lv>=WEAPONS[w.id].max;});if(!maxed.length)return;
 ctx.save();var x=G.player.x-G.cam.x,y=G.player.y-G.cam.y+6;
 maxed.forEach(function(w,i){var a=G.time*(w.capped9?-1.25:1)+i*6.283/maxed.length,r=23+i*2;
  ctx.strokeStyle=w.capped9?'#ffe099':WEAPONS[w.id].color;ctx.globalAlpha=.75;ctx.lineWidth=w.capped9?2.5:1.5;
  ctx.beginPath();ctx.ellipse(x,y,r,r*.5,0,a,a+.95);ctx.stroke();ctx.fillStyle='#fff0bc';ctx.fillRect(x+Math.cos(a)*r-1,y+Math.sin(a)*r*.5-1,3,3);
 });ctx.restore();
};
