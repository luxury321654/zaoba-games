/* Paint-only rendering. No camera culling mutates combat state. */
var ROOM_DEPTH8=[],INK8='#11192d',shotFxPool8=[],heroRims8=new WeakMap();
function litHero8(sp){var hit=heroRims8.get(sp);if(hit)return hit;var a=mkCanvas(66,66),x=a.getContext('2d');x.drawImage(sp,1,0);x.drawImage(sp,0,1);x.globalCompositeOperation='source-in';x.fillStyle='#c9b28f';x.fillRect(0,0,66,66);x.globalCompositeOperation='source-over';x.drawImage(sp,1,1);heroRims8.set(sp,a);return a;}
function visible8(x,y,pad){return x>=-pad&&x<=W+pad&&y>=-pad&&y<=H+pad;}
function drawDepth8(){
  var m=_mapMeta[G.map.id],a=ROOM_DEPTH8;a.length=0;
  if(m)for(var i=0;i<m.props.length;i++){
    var p=m.props[i];
    if(visible8(p.px-G.cam.x,p.py-G.cam.y,155))a.push(p);
  }
  for(var j=0;j<G.enemies.length;j++){
    var e=G.enemies[j];if(!e.dead&&visible8(e.x-G.cam.x,e.y-G.cam.y,e.boss?90:44))a.push(e);
  }
  a.push(G.player);a.sort(function(a,b){return (a.base||a.y)-(b.base||b.y);});
  for(var n=0;n<a.length;n++){
    var o=a[n];
    if(o===G.player)drawPlayer();
    else if(o.art){
      var hero=G.player,occluded=hero.x>o.px-12&&hero.x<o.px+o.art.width+12&&hero.y>o.py&&hero.y<o.py+o.art.height&&hero.y<(o.base||o.y);
      ctx.globalAlpha=occluded?.35:1;ctx.drawImage(o.art,Math.round(o.px-G.cam.x),Math.round(o.py-G.cam.y));ctx.globalAlpha=1;
    }
    else drawEnemy(o);
  }
}
function drawPlayer(){
  var p=G.player,x=Math.round(p.x-G.cam.x),y=Math.round(p.y-G.cam.y);
  var dt=G.time,scene=(G.state==='ending')?G.endT:-1;
  var st='idle',f=(dt*5|0)%6;
  if(p.hp<=0){st='dead';f=clamp((1.4-scene)*9|0,0,7);}
  else if(scene>=0&&G.endWin){st='win';f=(Math.max(0,1.7-scene)*9|0)%8;}
  else if(p.awakeT>0&&G.state!=='levelup'){st='awake';f=clamp((.73-p.awakeT)*17|0,0,11);}
  else if(G.state==='levelup'||p.levelT>0){st='level';f=(G.state==='levelup'?6:clamp((.49-p.levelT)*17|0,0,7));}
  else if(p.hurtT>0){st='hurt';f=clamp((.32-p.hurtT)*17|0,0,3);}
  else if(p.castT>0){st='cast';f=clamp((.33-p.castT)*25|0,0,7);}
  else if(p.atkT>0){st='attack';f=clamp((.2-p.atkT)*32|0,0,5);}
  else if(p.moving){st='walk';f=(p.walk*1.48|0)%8;}
  var size=st==='dead'?61:59,sp=litHero8(heroSprite(charId,currentSkin(),st,f)),ss=st==='walk'?f%2:0;
  ctx.globalAlpha=.60;ctx.fillStyle='#151c34';ctx.beginPath();ctx.ellipse(x,y+5,17+ss,5.5,0,0,6.283);ctx.fill();ctx.globalAlpha=1;
  // Ground-contact mark remains small; no 200px ring obscures furnishings.
  ctx.strokeStyle=p.invuln>0?'#aef4ff':'#9cdbdb';ctx.lineWidth=1;
  ctx.beginPath();ctx.ellipse(x,y+6,15.5,4.7,0,.24,2.91);ctx.stroke();
  ctx.fillStyle='#fff0c7';ctx.fillRect(x-1,y+11,3,1);
  if(p.ward>0||G.ward>0){
    ctx.strokeStyle='rgba(131,228,246,.64)';ctx.beginPath();ctx.ellipse(x,y-10,16,19,0,.2,5.9);ctx.stroke();
  }
  var role=G.campus||null;
  if(role&&role.lv>=30){
    ctx.strokeStyle=CAST8[charId].bright;ctx.beginPath();ctx.ellipse(x,y+4,19,8,0,dt*2,dt*2+4.4);ctx.stroke();
  }
  ctx.strokeStyle='#d6fff0';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(x,y-16,15,23,0,0,6.283);ctx.stroke();
  ctx.save();ctx.translate(x,y);if(p.face<0)ctx.scale(-1,1);
  if(p.invuln>0&&p.hp>0&&((dt*17|0)%2))ctx.globalAlpha=.72;
  ctx.drawImage(sp,-size/2,-Math.round(size*.84)+(st==='dead'?2:0),size,size);
  ctx.restore();
}
function drawEnemy(e){
  var t=TYPES[e.kind]||TYPES.alarm,x=Math.round(e.x-G.cam.x),y=Math.round(e.y-G.cam.y),big=e.boss,r=e.r;
  if(!visible8(x,y,big?90:43))return;
  var dt=G.time,near=(e.wind||e.tele||e.atkT>0),st=e.hit>0?'hit':near?'atk':'walk',
    f=st==='hit'?clamp((.10-(e.hit||0))*30|0,0,2):st==='atk'?(dt*13|0)%4:(dt*8+e.phase*3|0)%6;
  var size=Math.round(big?105:r*1.48+(e.elite?25:23));
  var spr=monSprite(e.kind,st,f,e.bossPhase);
  ctx.fillStyle=big?'rgba(9,11,29,.60)':'rgba(16,19,35,.50)';
  ctx.beginPath();ctx.ellipse(x,y+r*.62,(size*.34),big?12:3+r*.12,0,0,6.283);ctx.fill();
  if(!big){ctx.strokeStyle=e.elite?'#ffad9999':'#f4908585';ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(x,y+r*.63,size*.26,2.5,0,.13,3.01);ctx.stroke();}
  if(e.elite){
    ctx.strokeStyle=big?'#ffc775':'#da9fe0';ctx.lineWidth=1;
    ctx.setLineDash(big?[9,6]:[3,3]);ctx.beginPath();ctx.ellipse(x,y+r*.48,size*.43,size*.18,0,dt,dt+6.283);ctx.stroke();ctx.setLineDash([]);
  }
  if(e.tele>0&&!e.boss){
    var a=Math.atan2(G.player.y-e.y,G.player.x-e.x);ctx.strokeStyle='#ff786a';ctx.lineWidth=1;ctx.setLineDash([4,6]);
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+Math.cos(a)*96,y+Math.sin(a)*96);ctx.stroke();ctx.setLineDash([]);
  }
  ctx.drawImage(spr,Math.round(x-size/2),Math.round(y-size*.72),size,size);
  if(e.slow>0){
    ctx.fillStyle='#b4e6ff';ctx.fillRect(x-4,y+r*.69,9,2);ctx.fillRect(x-r-2,y-5,3,3);ctx.fillRect(x+r,y+3,2,2);
  }
  if(e.burn>0){
    var fl=(dt*8+e.phase)|0;
    ctx.fillStyle='#ffb862';ctx.fillRect(x-3,y+r*.5,3,3);ctx.fillRect(x+5,y+r*.2-(fl%3),2,4);
  }
  if(e.hp<e.maxHp&&!big){
    var u=(e.elite?23:15),left=x-u*.5,yy=Math.round(y-size*.64);
    ctx.fillStyle='#222137';ctx.fillRect(left-1,yy-1,u+2,4);ctx.fillStyle=e.elite?'#ffba75':'#df7777';ctx.fillRect(left,yy,u*clamp(e.hp/e.maxHp,0,1),2);
  }
  if(e.elite){
    ctx.fillStyle='#fce1a1';var yy=Math.round(y-size*.70)-3;ctx.fillRect(x-1,yy-3,3,6);ctx.fillRect(x-4,yy-1,9,2);
  }
}
function deadArt8(e){
  var span=e.boss?.91:e.elite?.52:.31;
  G.fx.push({kind:'unravel8',type:e.kind,x:e.x,y:e.y,r:e.r,phase:e.bossPhase,life:span,max:span,tone:TYPES[e.kind].color,elite:e.elite,large:e.boss});
  if(e.boss){G.shake=Math.max(G.shake,8);fxBurst8(e.x,e.y,e.r,'#f4cf87',1,37,150);}
}
function drawDeaths8(){
  for(var i=0;i<G.fx.length;i++){
    var f=G.fx[i];if(f.kind!=='unravel8')continue;
    var x=f.x-G.cam.x,y=f.y-G.cam.y,t=1-f.life/f.max;if(!visible8(x,y,100))continue;
    var w=f.large?105:Math.round(f.r*1.48+(f.elite?25:23));
    ctx.globalAlpha=Math.max(0,.94-t);
    ctx.drawImage(monSprite(f.type,'die',Math.min(5,Math.floor(t*6)),f.phase),Math.round(x-w/2),Math.round(y-w*.72),w,w);
    ctx.globalAlpha=1;
    if(f.large){ctx.lineWidth=3-t*2;ctx.strokeStyle='#ffd9a0';ctx.beginPath();ctx.ellipse(x,y,w*(.26+t),w*(.06+t*.35),0,0,6.283);ctx.stroke();}
  }
}
function fxBurst8(x,y,r,col,dir,count,vel){
  if(perf8.visual===1)count=Math.max(3,Math.ceil(count*.55));
  // Strip particles share a bounded pool. Never use the visual budget to cull a shot.
  for(var i=0;i<count&&G.parts.length<390;i++){
    var z=shotFxPool8.pop()||{};
    var a=dir+(Math.random()-.49)*(dir===null?6.283:1.66),v=vel*(.26+Math.random()*.74);
    z.x=x+(Math.random()-.5)*r;z.y=y+(Math.random()-.5)*r;
    z.vx=Math.cos(a)*v;z.vy=Math.sin(a)*v;z.life=.15+Math.random()*.15;z.max=z.life;
    z.color=i%4===0?'#fff0c8':col;z.size=i%5===0?3:2;z.glow=false;z.shard8=true;
    G.parts.push(z);
  }
}
function retireFx8(a,at){
  var q=a[at];if(q&&q.shard8&&shotFxPool8.length<520)shotFxPool8.push(q);a.splice(at,1);
}
function directHit8(b,x,y,a,elem){
  var tone=b.crit?'#ffd265':elem==='ice'?'#bdedff':elem==='fire'?'#ffa368':'#85d6ef';
  fxBurst8(x,y,4,tone,a,b.crit?15:b.pierce>0?7:4,b.crit?155:108);
  if(elem==='ice'||b.pierce>0||b.crit)G.fx.push({kind:'ring',x:x,y:y,r:3,maxR:b.crit?22:13,life:.19,max:.19,color:tone,w:b.crit?2.5:1.4});
}
var SHOTS8={
 pen:[15,9,'#ffda8b','#dc824c','pen'],dart:[10,11,'#c4a9ff','#a276df','dart'],
 gold:[10,10,'#ffd564','#d1874b','coin'],frost:[13,11,'#bbf4ff','#7ab5de','crystal'],
 staple:[11,12,'#d3f0fa','#879ab7','staple'],printer:[13,9,'#fff5db','#d9acb9','paper'],
 ruler:[17,10,'#b0eadf','#4c9c9b','ruler'],turret:[10,8,'#f7d16f','#ba874d','cog'],
 drone:[12,8,'#a9e5ff','#548db9','ray'],bolt:[12,8,'#b6d9ff','#6d9fdd','ray'],
 default:[10,8,'#8ce4ff','#517fae','ray']
};
var _shots8={};
function playerRound8(id,crit){
  var key=id+(crit?'!':'');if(_shots8[key])return _shots8[key];
  var q=SHOTS8[id]||SHOTS8.default,p=arcArt(20),R=p.R,P=p.P,D=p.D,C=p.C,L=p.L,
    hi=crit?'#ffe97f':q[2],sh=crit?'#d89443':q[3],w='#fff5dc',a='#243050';var h=q[4];
  if(h==='pen')P([3,7,13,7,18,10,13,13,3,13,2,11,2,8],a).R(4,8,9,4,hi).R(5,8,8,1,w).R(5,11,9,1,sh).P([13,8,17,10,13,12],'#eedab2').D(17,10,a).R(3,8,2,4,'#e58088').R(5,8,2,4,'#bdd9d9');
  else if(h==='dart')P([1,7,7,9,15,6,18,10,15,13,7,11,1,13,4,10],a).P([5,10,14,7,17,10,14,12],hi).L(7,10,15,9,w);
  else if(h==='coin')C(10,10,5,a).C(10,10,4,sh).C(10,9,3,hi).R(9,8,2,3,w).D(10,12,hi);
  else if(h==='crystal')P([2,11,7,6,13,5,18,10,13,14,7,15],a).P([4,11,8,7,13,6,16,10,13,13,8,14],hi).P([5,11,12,7,11,11,16,10,12,13,8,13],sh).L(8,8,14,8,w);
  else if(h==='staple')R(5,5,10,10,a).R(6,6,8,8,sh).R(6,6,8,2,hi).R(6,12,8,2,hi).R(9,8,7,4,a).R(7,7,6,1,w);
  else if(h==='paper')P([3,6,14,5,17,10,14,14,3,13],a).P([4,7,13,6,16,10,13,13,4,12],w).L(6,8,13,8,sh).L(6,10,11,10,sh).D(14,11,'#f6919c');
  else if(h==='ruler'){
    R(1,6,18,8,a).R(2,7,16,6,hi).R(3,7,14,1,w);
    for(var i=4;i<17;i+=3)R(i,9,1,i%2?3:2,sh);
  } else if(h==='cog'){C(10,10,5,a).R(8,5,4,10,sh).R(5,8,10,4,hi).C(10,10,3,hi).D(10,9,w); }
  else P([2,10,8,7,17,7,19,10,17,13,8,13],a).P([4,10,9,8,17,8,17,11,9,12],hi).R(9,9,9,1,w);
  return _shots8[key]=p.c;
}
function paintRounds8(){
  if(!G)return;
  for(var i=0;i<G.bullets.length;i++){
    var b=G.bullets[i],x=b.x-G.cam.x,y=b.y-G.cam.y;if(!visible8(x,y,23))continue;
    var angle=Math.atan2(b.vy,b.vx),w=SHOTS8[b.wid]||SHOTS8.default,col=b.crit?'#ffd98a':w[2],s=w[0]*1.13;
    if(paintProjectile12(b,x,y,angle))continue;
    var cap9=options9.effects&&G.weapons.some(function(q){return q.id===b.wid&&(q.capped9||q.lv>WEAPONS[q.id].max);});
    projectileAccent10(b,x,y,angle,col,cap9,i);
    if(cap9){
      ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.globalAlpha=.55;ctx.strokeStyle=col;ctx.lineWidth=4;
      ctx.beginPath();ctx.moveTo(-34,-4);ctx.lineTo(-8,-4);ctx.moveTo(-27,4);ctx.lineTo(-4,4);ctx.stroke();ctx.globalAlpha=.9;ctx.fillStyle='#fff5cc';ctx.fillRect(-8,-2,16,4);ctx.restore();
    }
    ctx.strokeStyle=col+'66';ctx.lineWidth=b.boom?3:2;
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x- Math.cos(angle)*14,y-Math.sin(angle)*14);ctx.stroke();
    ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.rotate(angle+(b.spin||0));
    ctx.drawImage(playerRound8(b.wid,b.crit),-s/2,-s/2,s,s);ctx.restore();
    if(i%2===0){ctx.fillStyle=col;ctx.fillRect(Math.round(x-b.vx*.065),Math.round(y-b.vy*.065),1,2);}
  }
}
function paintEnemyShots8(){
  // Enemy shots get a dark outline and pink-red core over all world grading.
  for(var i=0;i<G.ebullets.length;i++){
    var q=G.ebullets[i],x=q.x-G.cam.x,y=q.y-G.cam.y,r=q.r||4,angle=Math.atan2(q.vy,q.vx),cx=Math.cos(angle),cy=Math.sin(angle);
    if(!visible8(x,y,10)){
      var nx=x+q.vx*.52,ny=y+q.vy*.52;if(!visible8(nx,ny,2))continue;
      ctx.save();ctx.translate(clamp(x,10,W-10),clamp(y,12,H-12));ctx.rotate(angle);
      ctx.fillStyle='#48243f';ctx.fillRect(-6,-5,12,10);ctx.fillStyle='#ff947f';ctx.beginPath();
      ctx.moveTo(-3,-4);ctx.lineTo(6,0);ctx.lineTo(-3,4);ctx.lineTo(-1,0);ctx.fill();ctx.restore();continue;
    }
    if(perf8.visual>=2&&G.ebullets.length<250){ctx.lineCap='round';ctx.strokeStyle=q.boss?'#f080778c':'#da557881';ctx.lineWidth=2.6;
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-cx*(q.boss?14:8),y-cy*(q.boss?14:8));ctx.stroke();
    }
    ctx.globalAlpha=G.ebullets.length>250?.72:1;
    if(perf8.visual>=2){ctx.fillStyle='#361d36';ctx.beginPath();ctx.arc(x,y,r+1.5,0,6.283);ctx.fill();}
    ctx.fillStyle=q.kind==='soup'?'#ff9977':'#ff7796';
    if(q.kind==='page'||q.kind==='tray'){
      ctx.save();ctx.translate(x,y);ctx.rotate(angle+G.time*3);ctx.fillRect(-r*.87,-r*.69,r*1.73,r*1.38);ctx.fillStyle='#fff2d7';ctx.fillRect(-2,-2,4,3);ctx.restore();
    }else{ctx.beginPath();ctx.arc(x,y,r,0,6.283);ctx.fill();ctx.fillStyle='#ffecd6';ctx.fillRect(x-1,y-1,3,2);}
  }
  ctx.globalAlpha=1;
}
function dangerEdges8(){ctx.globalAlpha=1;
  var c=G.cam;
  function dot(x,y,col,big){
    var ax=x-c.x,ay=y-c.y;if(visible8(ax,ay,2))return;
    if(dist2(x,y,G.player.x,G.player.y)>620*620)return;
    var sx=clamp(ax,13,W-13),sy=clamp(ay,17,H-17),a=Math.atan2(ay-H/2,ax-W/2);
    ctx.save();ctx.translate(sx,sy);ctx.rotate(a);ctx.fillStyle='#19203a';ctx.fillRect(-5,-4,10,8);
    ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(5,0);ctx.lineTo(-3,-3);ctx.lineTo(-3,3);ctx.fill();
    if(big)ctx.fillRect(-5,-1,3,2);ctx.restore();
  }
  for(var i=0;i<G.enemies.length;i++){var e=G.enemies[i];if(e.elite||e.boss)dot(e.x,e.y,e.boss?'#ff8a79':'#ffd087',e.boss);}
  for(var j=0;j<G.drops.length;j++)if(G.drops[j].type==='chest')dot(G.drops[j].x,G.drops[j].y,'#8ef7d6',false);
}
/* Paint-only attack accents. No simulation objects or random state are changed. */
var attackGlowCache10=Object.create(null);
function attackGlow10(x,y,r,color,alpha){
 var key=/^#[0-9a-f]{6}$/i.test(color)?color:'#9de5ff',sprite=attackGlowCache10[key];
 if(!sprite){sprite=mkCanvas(64,64);var c=sprite.getContext('2d'),g=c.createRadialGradient(32,32,0,32,32,31);g.addColorStop(0,'#fff8df');g.addColorStop(.13,key+'d0');g.addColorStop(.42,key+'50');g.addColorStop(1,key+'00');c.fillStyle=g;c.fillRect(0,0,64,64);attackGlowCache10[key]=sprite;}
 ctx.globalAlpha=alpha;ctx.drawImage(sprite,x-r,y-r,r*2,r*2);
}
function attackAccent10(fx,index){
 if(!options9.effects||perf8.visual<2||index>70)return;
 var life=fx.life/fx.max,t=1-life,x=(fx.x||0)-G.cam.x,y=(fx.y||0)-G.cam.y,c=fx.color||'#9bdcff';
 ctx.save();ctx.globalCompositeOperation='lighter';
 if(fx.kind==='impact9'){
  if(!visible8(x,y,50)){ctx.restore();return;}
  attackGlow10(x,y,fx.crit?29:17,c,life*.58);
  ctx.translate(x,y);ctx.rotate(fx.a||0);
  ctx.globalAlpha=life;ctx.fillStyle=fx.crit?'#fff0ad':'#e9ffff';
  var rays=fx.crit?7:4;
  for(var i=0;i<rays;i++){var a=i*6.283/rays+.35,r=5+t*(fx.crit?30:18),cs=Math.cos(a),sn=Math.sin(a);ctx.beginPath();ctx.moveTo(cs*r,sn*r);ctx.lineTo(cs*(r+7)-sn*1.8,sn*(r+7)+cs*1.8);ctx.lineTo(cs*(r+13),sn*(r+13));ctx.lineTo(cs*(r+7)+sn*1.8,sn*(r+7)-cs*1.8);ctx.closePath();ctx.fill();}
  if(fx.crit){ctx.globalAlpha=life*.8;ctx.strokeStyle='#ffe6a3';ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(0,0,28+t*18,7+t*5,-.3,0,6.283);ctx.stroke();}
 }else if(fx.kind==='ring'&&fx.maxR>35){
  var r=fx.r+(fx.maxR-fx.r)*t;if(!visible8(x,y,r+8)){ctx.restore();return;}
  ctx.translate(x,y);ctx.globalAlpha=life*.58;ctx.strokeStyle=c;ctx.lineWidth=5*life+1;
  for(var i=0;i<4;i++){var a=i*1.5708+t*.7;ctx.beginPath();ctx.arc(0,0,r,a,a+.64);ctx.stroke();}
  ctx.globalAlpha=life*.8;ctx.strokeStyle='#fff3d2';ctx.lineWidth=1;ctx.beginPath();ctx.arc(0,0,r*.91,0,6.283);ctx.stroke();
  for(var i=0;i<8;i++){var a=i*.7854,rr=r+5;ctx.save();ctx.rotate(a);ctx.fillStyle=c;ctx.fillRect(rr,-1,4+life*4,2);ctx.restore();}
 }else if(fx.kind==='beam'){
  var x1=fx.x1-G.cam.x,y1=fx.y1-G.cam.y,x2=fx.x2-G.cam.x,y2=fx.y2-G.cam.y,a=Math.atan2(y2-y1,x2-x1),len=Math.hypot(x2-x1,y2-y1);
  attackGlow10(x1,y1,22,c,life*.7);attackGlow10(x2,y2,30,c,life*.7);
  ctx.translate(x1,y1);ctx.rotate(a);ctx.globalAlpha=life*.5;ctx.strokeStyle=c;ctx.lineWidth=1;
  ctx.beginPath();ctx.moveTo(0,-6*life);ctx.lineTo(len,-3);ctx.moveTo(0,6*life);ctx.lineTo(len,3);ctx.stroke();
  ctx.fillStyle='#efffff';ctx.globalAlpha=life*.8;
  for(var i=1;i<6;i++){var d=(i/6+t*.15)%1*len;ctx.fillRect(d,-1,9,2);}
 }else if(fx.kind==='bolt'&&fx.pts){
  ctx.globalAlpha=life*.75;ctx.strokeStyle='#9fe9ff';ctx.lineWidth=1;
  for(var i=1;i<fx.pts.length&&i<12;i++){var p=fx.pts[i],q=fx.pts[i-1],bx=p.x-G.cam.x,by=p.y-G.cam.y,a=Math.atan2(p.y-q.y,p.x-q.x)+1.1;
   ctx.beginPath();ctx.moveTo(bx,by);ctx.lineTo(bx+Math.cos(a)*12,by+Math.sin(a)*12);ctx.lineTo(bx+Math.cos(a+.5)*22,by+Math.sin(a+.5)*22);ctx.stroke();attackGlow10(bx,by,17,'#90d7ff',life*.4);}
 }else if(fx.kind==='muzzle'){
  attackGlow10(x,y,21,c,life*.65);ctx.translate(x,y);ctx.rotate(fx.a||0);ctx.globalAlpha=life;ctx.fillStyle='#fff6d6';ctx.beginPath();ctx.moveTo(-3,0);ctx.lineTo(9,-3);ctx.lineTo(19*life+3,0);ctx.lineTo(9,3);ctx.closePath();ctx.fill();
 }else if(fx.kind==='flash'){
  ctx.translate(x,y);ctx.globalAlpha=life*.7;ctx.strokeStyle=c;ctx.lineWidth=2;
  for(var i=0;i<10;i++){var a=i*.6283+.2,r=fx.r*(.3+t*.55);ctx.beginPath();ctx.moveTo(Math.cos(a)*r,Math.sin(a)*r);ctx.lineTo(Math.cos(a)*(r+10*life),Math.sin(a)*(r+10*life));ctx.stroke();}
 }
 ctx.restore();
}
function projectileAccent10(b,x,y,angle,col,cap,index){
 if(!options9.effects||perf8.visual<2||index>200)return;
 ctx.save();ctx.globalCompositeOperation='lighter';
 var power=cap?1.45:b.form8?1.2:1;
 attackGlow10(x,y,10*power,col,.42);
 ctx.translate(x,y);ctx.rotate(angle);ctx.globalAlpha=cap?.7:.45;ctx.fillStyle=col;
 var len=(cap?36:23)*power;
 ctx.beginPath();ctx.moveTo(3,0);ctx.lineTo(-8,-2.6*power);ctx.lineTo(-len,0);ctx.lineTo(-8,2.6*power);ctx.closePath();ctx.fill();
 ctx.globalAlpha=.85;ctx.fillStyle='#f4ffff';ctx.fillRect(-12,-.7,17,1.4);
 if(cap){ctx.strokeStyle=col;ctx.lineWidth=1.1;ctx.globalAlpha=.65;
  for(var side=-1;side<=1;side+=2){ctx.beginPath();ctx.moveTo(-4,side*4);ctx.quadraticCurveTo(-19,side*9,-42,side*2);ctx.stroke();}
  ctx.fillStyle='#ffe9b2';ctx.fillRect(-23,-1,3,2);
 }
 ctx.restore();
}
