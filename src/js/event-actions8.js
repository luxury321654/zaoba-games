/* Player actions and event modifiers. Update only on combat time. No weapon or enemy
   bullet lifetime is changed here. Controls never move the camera or skip solids. */
var ACTION_U8={
 juan:{name:'万笔齐发',tip:'三圈知识笔，穿透近处敌群',color:'#95e1ff',ico:'pen'},
 sport:{name:'直道超车',tip:'延长冲刺，撞击沿途敌人',color:'#f7bd80',ico:'speed'},
 rich:{name:'金币风暴',tip:'飞出多排金币，并掉落金币',color:'#ffd981',ico:'coin'},
 xueba:{name:'全科满分',tip:'知识冲击与 6 秒攻速强化',color:'#e6beff',ico:'nova'},
 cike:{name:'熄灯飞影',tip:'扔出穿透飞镖，短暂无敌',color:'#c597ef',ico:'dart'},
 yangsheng:{name:'枸杞有奇效',tip:'治疗、再生并震开周围敌人',color:'#b0dfa1',ico:'regen'},
 caishen:{name:'开门见喜',tip:'扇形金雨，金币收入翻倍',color:'#ffc765',ico:'coin'},
 tiebi:{name:'禁止通行',tip:'叠加护盾，防线反击',color:'#91e8dd',ico:'shield'},
 banzhang:{name:'全班点名',tip:'标记并定住周围的敌人',color:'#ffb18c',ico:'quest'},
 xuejie:{name:'棱镜齐射',tip:'锁定附近多目标并发射光束',color:'#f5b5e6',ico:'laser'},
 dongmian:{name:'永冻早八',tip:'冻结并削弱大片敌群',color:'#a8ddff',ico:'frost'},
 liandan:{name:'熬制大反应',tip:'制造三片持续灼烧的区域',color:'#ff9875',ico:'beaker'}
};
var ACTION_AUTO8='zaoba_cheat_auto_ultimate_v8', autoUltimate8=false;
try{autoUltimate8=localStorage.getItem(ACTION_AUTO8)==='1';}catch(ignore){}
function initAction8(g){
 g.action8={energy:15,perfect:0,ultUsed:0,dashUsed:0,dashCd:0,dashT:0,slow:0,charge:0,buffs:[],view:null,lx:0,ly:0,left:0,ghosts:[],hit:new Set(),ui:''};
 g.campusEvents8={seen:Object.create(null),groups:Object.create(null),history:[],escaped:0,complete:0,next:18+Math.random()*5,live:null,zone:null,credit:0};
}
function actionBuff8(id,t,m){
 var a=G.action8,b=a.buffs.find(function(v){return v.id===id;});
 if(b){b.t=t;b.m=m;}else a.buffs.push({id:id,t:t,m:m});
 var live=G.campusEvents8&&G.campusEvents8.live;
 if(live&&id.startsWith('ev-')&&t>live.t){live.t=t;live.max=t;}
}
function actionMul8(key,g){
 g=g||G;
 if(!g||!g.action8)return 1;
 var val=1,a=g.action8.buffs;
 for(var i=0;i<a.length;i++)if(a[i].m[key]!=null)val*=a[i].m[key];
 return val;
}
function actionEnergy8(n){
 if(G&&G.action8&&Number.isFinite(n))G.action8.energy=Math.min(100,G.action8.energy+Math.max(0,n)*(G.action8ChargeMul||1));
}
function actionXp8(n){
 var xp=n*actionMul8('xp');
 actionEnergy8(Math.min(12,xp*.28));
 return xp;
}
function actionKill8(e){
 actionEnergy8(e.boss?29:e.elite?10:1.58);
 var s=G.campusEvents8;
 if(s&&s.zone&&s.zone.kind==='defeat'&&!e.dead){
   var z=s.zone;if(dist2(z.x,z.y,e.x,e.y)<(z.r+12)*(z.r+12))z.kills++;
 }
}
function actionBolt8(x,y,a,speed,dmg,range,color,wid,pierce){
 var el=G.bullets;
 if(el.length>=1500)return;
 el.push({x:x,y:y,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed,range:range,traveled:0,dmg:dmg,crit:false,r:3.5,hits:[],pierce:pierce||0,color:color,wid:wid});
}
function actionRing8(x,y,r,c,t){
 G.fx.push({kind:'ring',x:x,y:y,r:4,maxR:r,life:t||.45,max:t||.45,color:c,w:2.5});
}
function actionFx8(x,y,r,c){
 actionRing8(x,y,r,c,.43);
 if(typeof fxBurst8==='function')fxBurst8(x,y,8,c,null,18,115);
 else burst(x,y,c,18,115);
}
function actionEnemies8(x,y,r){
 var out=[];for(var i=0;i<G.enemies.length;i++){
   var e=G.enemies[i];if(e.dead||dist2(x,y,e.x,e.y)>Math.pow(r+e.r,2))continue;out.push(e);
 }
 out.sort(function(a,b){return dist2(x,y,a.x,a.y)-dist2(x,y,b.x,b.y);});
 return out;
}
function actionDamage8(rad,dmg,elem,c,k,edit){
 var p=G.player,out=actionEnemies8(p.x,p.y,rad);
 out.slice(0,k||28).forEach(function(e){
   if(edit)edit(e);
   var t=Math.atan2(e.y-p.y,e.x-p.x);damageEnemy(e,dmg,false,Math.cos(t)*36,Math.sin(t)*36,c,elem);
 });
 return out.length;
}
function actionVector8(){
 var dx=(joy&&joy.dx)||0,dy=(joy&&joy.dy)||0;
 if(keys.has('arrowleft')||keys.has('a'))dx--;
 if(keys.has('arrowright')||keys.has('d'))dx++;
 if(keys.has('arrowup')||keys.has('w'))dy--;
 if(keys.has('arrowdown')||keys.has('s'))dy++;
 var d=Math.hypot(dx,dy);
 if(d<.10){dx=(G.player.face||1);dy=0;d=1;}
 return [dx/d,dy/d];
}
function actionDanger8(p){
 // Project enemy shots through the next 0.18 simulation sec against actual hit radii.
 for(var i=0;i<G.ebullets.length;i++){
   var b=G.ebullets[i],v=Math.hypot(b.vx,b.vy);
   if(v>0&&entryDistance(b.x,b.y,b.vx/v,b.vy/v,v*.18,p,(b.r||4)+p.r)!==Infinity)return true;
 }
 for(var j=0;j<G.enemies.length;j++){
   var e=G.enemies[j];if(e.dead)continue;
   if(dist2(p.x,p.y,e.x,e.y)<Math.pow(e.r+p.r+Math.min((e.speed||20)*.13,7),2))return true;
 }
 var z=G.boss&&G.boss.wind;
 if(z&&z.t<.18&&z.z.some(function(q){return dist2(q.x,q.y,p.x,p.y)<Math.pow(q.r+p.r,2);}))return true;
 return false;
}
function canStartAction8(){
 return !!(G&&G.state==='playing'&&G.action8&&G.player.hp>0);
}
function dashAction8(ultimate){
 if(!canStartAction8())return false;
 var a=G.action8,p=G.player;
 if(!ultimate&&(a.dashCd>0||a.dashT>0))return false;
 var v=actionVector8(),perfect=p.invuln<=0&&actionDanger8(p);
 a.dashT=ultimate?.38:.20;a.dashCd=ultimate?2.6:3.5/Math.max(.6,G.action8DashMul||1);
 a.dashUsed++;a.lx=v[0];a.ly=v[1];a.left=ultimate?127:68;
 a.hit.clear();a.sport=!!ultimate;a.ghostTick=0;
 p.invuln=Math.max(p.invuln,a.dashT+.05);p.moving=true;
 if(perfect){
   a.perfect++;a.slow=.30;actionEnergy8(17);
   actionFx8(p.x,p.y,37,'#bbf2d0');banner('极限闪避 · 能量 +17','#a5f3d4');beep(1320,.12,'triangle',.038);
 }else{actionRing8(p.x,p.y,19,'#90cce6',.26);beep(475,.09,'triangle',.021);}
 return true;
}
function candidateDash8(p,x,y){
 if(x<12||x>WORLD_W-12||y<12||y>WORLD_H-12||insideSolid(x,y))return false;
 var tmp={x:x,y:y};resolveSolids(tmp,p.r||7);
 return Math.abs(tmp.x-x)<.12&&Math.abs(tmp.y-y)<.12;
}
function stepDash8(dt){
 var a=G.action8,p=G.player;
 if(!a||a.dashT<=0)return false;
 var step=Math.min(dt,a.dashT),dist=step*(a.sport?338:344),whole=Math.max(1,Math.ceil(dist/3)),q=dist/whole,blocked=false;
 for(var i=0;i<whole;i++){
   var x=p.x+a.lx*q,y=p.y+a.ly*q;
   if(!candidateDash8(p,x,y)){blocked=true;break;}
   p.x=x;p.y=y;a.left-=q;
 }
 a.dashT-=step;
 if(a.left<=.12||blocked||a.dashT<=.0001)a.dashT=0;
 if(a.lx!==0)p.face=a.lx<0?-1:1;
 p.walk+=dt*20;p.moving=true;
 a.ghostTick-=dt;
 if(a.ghostTick<=0){a.ghostTick=.035;a.ghosts.push({x:p.x,y:p.y,t:.15,face:p.face,idx:(p.walk*2|0)%8});}
 if(a.sport){
   actionEnemies8(p.x,p.y,23).forEach(function(e){
    if(a.hit.has(e.id))return;
    a.hit.add(e.id);damageEnemy(e,74*G.dmgMul,false,a.lx*77,a.ly*77,'#ffd599','chaos');
   });
 }
 return true;
}
function actionTime8(dt){
 var a=G.action8;if(!a||a.slow<=0)return dt;
 a.slow-=dt;return dt*.45;
}
function ultimateAction8(){
 if(!canStartAction8())return false;
 var a=G.action8,p=G.player,role=G.campus&&G.campus.id||charId,inf=ACTION_U8[role]||ACTION_U8.juan;
 if(a.energy<100)return false;
 a.energy=0;a.ultUsed++;p.castT=.33;p.invuln=Math.max(p.invuln,.27);
 var x=p.x,y=p.y,ang=Math.atan2(a.ly||0,a.lx||p.face||1),m=G.dmgMul,c=inf.color;
 a.bloom={x:x,y:y,t:.51,max:.51,c:c,kind:role,a:ang};
 if(role==='sport')dashAction8(true);
 else if(role==='juan'||role==='rich'||role==='caishen'||role==='cike'){
   var n=role==='juan'?30:role==='rich'?21:role==='caishen'?24:16,c0=role==='juan'?3:role==='rich'?3:2;
   var wid=role==='rich'||role==='caishen'?'gold':inf.ico;
   for(var j=0;j<n;j++){
     var ring=j%c0,theta=role==='caishen'?ang-1.18+j/(n-1)*2.36+ring*.08:ang+Math.PI*2*j/n+ring*.09;
     actionBolt8(x,y,theta,151+ring*39,31*m*(1+.13*ring),228+ring*28,c,wid,role==='juan'?2:role==='cike'?3:1);
   }
   if(role==='cike'){p.invuln=Math.max(p.invuln,.85);actionBuff8('ult-shadow',4.8,{speed:1.18});}
   if(role==='rich'||role==='caishen'){
     for(var j=0;j<(role==='rich'?4:6);j++){
       var u=j*Math.PI*2/6;G.coinDrops.push({x:x+Math.cos(u)*29,y:y+Math.sin(u)*29,age:0});
     }
     if(role==='caishen')actionBuff8('ult-cash',7,{coin:2});
   }
 }else if(role==='xueba'){
   actionDamage8(118,74*m,'knowledge',c,30);actionBuff8('ult-study',6,{rate:1.38});actionRing8(x,y,118,c,.52);
 }else if(role==='yangsheng'){
   p.hp=Math.min(p.maxHp,p.hp+26);actionBuff8('ult-tea',8,{regen:3});
   actionDamage8(87,38*m,'energy',c,18);actionRing8(x,y,87,c,.50);
 }else if(role==='tiebi'){
   G.ward=Math.max(G.ward||0,Math.min((G.ward||0)+28,58));actionBuff8('ult-guard',5,{incoming:.7});
   actionDamage8(94,61*m,'energy',c,24);actionRing8(x,y,94,c,.53);
 }else if(role==='banzhang'){
   actionDamage8(138,42*m,'knowledge',c,26,function(e){e.marked=Math.max(e.marked||0,5);e.slow=Math.max(e.slow||0,3);});
   actionRing8(x,y,138,c,.54);
 }else if(role==='xuejie'){
   for(var j=0,out=actionEnemies8(x,y,290).slice(0,12);j<out.length;j++){
     var e=out[j],t=Math.atan2(e.y-y,e.x-x);
     G.fx.push({kind:'beam',x1:x,y1:y-5,x2:e.x,y2:e.y,color:c,life:.35,max:.35});
     damageEnemy(e,96*m,false,Math.cos(t)*14,Math.sin(t)*14,c,'energy');
   }
 }else if(role==='dongmian'){
   actionDamage8(146,56*m,'ice',c,35,function(e){e.slow=Math.max(e.slow||0,4.3);});
   actionRing8(x,y,146,c,.60);
 }else if(role==='archivist'){
   for(var j=0,tgt=actionEnemies8(x,y,170).slice(0,8);j<tgt.length;j++){
     var e=tgt[j];G.fx.push({kind:'beam',x1:x,y1:y,x2:e.x,y2:e.y,color:c,life:.27,max:.27});
     e.slow=Math.max(2.6,e.slow||0);damageEnemy(e,57*m,false,0,0,c,'knowledge');
   }
   actionBuff8('ult-archive',5,{pick:1.35});actionRing8(x,y,170,c,.33);
 }else if(role==='liandan'){
   for(var j=0;j<3;j++){
    var t=ang+j*6.283/3,xx=x+53*Math.cos(t),yy=y+53*Math.sin(t);
    G.zones.push({x:xx,y:yy,r:50,life:5,max:5,tick:0,interval:.34,tickDmg:19*m,color:c,elem:'fire'});
    actionRing8(xx,yy,50,c,.56);
   }
 }
 actionFx8(x,y,56,c);G.shake=Math.max(G.shake,4);banner(inf.name,c);beep(650,.22,'triangle',.046);
 syncActionHud8(true);return true;
}
function toggleAuto8(){
 autoUltimate8=!autoUltimate8;
 try{localStorage.setItem(ACTION_AUTO8,autoUltimate8?'1':'0');}catch(ignore){}
 syncActionHud8(true);
}
function blockedBySignal8(wid){
 return actionMul8('online')===0&&['turret','drone','laser','emp','projector'].includes(wid);
}
function actionTick8(dt){
 var a=G.action8,p=G.player;a.dashCd=Math.max(0,a.dashCd-dt);
 for(var i=a.buffs.length-1;i>=0;i--)if((a.buffs[i].t-=dt)<=0)a.buffs.splice(i,1);
 for(var i=a.ghosts.length-1;i>=0;i--)if((a.ghosts[i].t-=dt)<=0)a.ghosts.splice(i,1);
 if(a.bloom&&(a.bloom.t-=dt)<=0)a.bloom=null;
 var extra=actionMul8('regen');if(extra>1)p.hp=Math.min(p.maxHp,p.hp+(extra-1)*dt);
 if(autoUltimate8&&a.energy>=100&&actionEnemies8(p.x,p.y,150).length>0)ultimateAction8();
 tickEvent8(dt);
}
function clearAction8(){
 if(!G.action8)return;
 G.action8.dashT=0;G.action8.ghosts.length=0;
 G.action8.bloom=null;
 if(G.campusEvents8){G.campusEvents8.live=null;G.campusEvents8.zone=null;}
 var modal=$('campusChoice8');if(modal)modal.classList.add('hidden');
}
function drawGhosts8(){
 var a=G.action8;
 if(!a||!a.ghosts.length)return;
 ctx.save();ctx.imageSmoothingEnabled=false;
 for(var i=0;i<a.ghosts.length;i++){
   var e=a.ghosts[i],x=e.x-G.cam.x,y=e.y-G.cam.y;
   ctx.globalAlpha=e.t*.95;ctx.fillStyle='#bbf8de';
   ctx.fillRect(Math.round(x-11),Math.round(y+3),22,2);
   drawHero(ctx,charId,currentSkin(),x,y+3,'walk',e.idx,e.face,1.85);
 }
 ctx.restore();
}
function drawUltAura8(){
 var b=G.action8&&G.action8.bloom;
 if(!b)return;
 var x=b.x-G.cam.x,y=b.y-G.cam.y,n=1-b.t/b.max,r=10+n*43,c=b.c;
 if(b.kind==='sport'){x=G.player.x-G.cam.x;y=G.player.y-G.cam.y;r*=.68;}
 ctx.save();ctx.globalAlpha=Math.pow(1-n,1.75)*.58;ctx.strokeStyle=c;ctx.fillStyle=c;ctx.lineWidth=1.5;
 ctx.beginPath();ctx.ellipse(x,y+5,r,r*.57,0,0,6.283);ctx.stroke();
 for(var i=0;i<12;i++){
  var a=b.a+i*6.283/12+n*.17,r0=r*(i%3===0?1.12:.82),r1=r0+7*(1-n);
  ctx.beginPath();ctx.moveTo(x+Math.cos(a)*r0,y+Math.sin(a)*r0*.71);ctx.lineTo(x+Math.cos(a)*r1,y+Math.sin(a)*r1*.71);ctx.stroke();
  if(i%3===0)ctx.fillRect(Math.round(x+Math.cos(a)*r1),Math.round(y+Math.sin(a)*r1*.71),2,2);
 }
 ctx.restore();
}
function syncActionHud8(force){
 var g=G,a=g&&g.action8,e=$('actionsDock8');
 if(!e||!a)return;
 var enabled=g.state==='playing',en=Math.floor(a.energy),time=a.dashCd>0?Math.ceil(a.dashCd*10)/10:0,
 d=[en,time,g.state,autoUltimate8,charId,a.ultUsed].join(':');
 if(d!==a.ui||force){
  a.ui=d;
  var ult=ACTION_U8[charId]||ACTION_U8.juan,bt=$('actionUlt8'),dt=$('actionDash8'),au=$('actionAuto8');
  dt.disabled=!enabled||a.dashCd>0;bt.disabled=!enabled||en<100;au.setAttribute('aria-pressed',String(autoUltimate8));
  dt.title='Shift / Q · 冲刺';bt.title='E · '+ult.name+'：'+ult.tip;
  if($('ultIcon8').dataset.role!==charId){
    $('ultIcon8').dataset.role=charId;
    $('ultIcon8').innerHTML=ecPic(ult.ico);
    bt.setAttribute('aria-label','大招 E · '+ult.name);
  }
  $('actionsDock8').style.setProperty('--meter8',en+'%');
  $('dashLabel8').textContent=time>0?time.toFixed(1)+' 秒':'冲刺';
  $('ultLabel8').textContent=en>=100?'大招就绪':en+'%';
  $('ultBar8').style.width=en+'%';bt.style.setProperty('--ult8',ult.color);
  au.textContent=autoUltimate8?'大招：自动':'大招：手动';
  e.classList.toggle('active8',enabled);
 }
 syncEventHud8(force);
}
function setupActionControls8(){
 var a=$('actionDash8'),b=$('actionUlt8'),c=$('actionAuto8');
 if(!a||!b||!c)return;
 a.addEventListener('click',function(){a.blur();dashAction8(false);});
 b.addEventListener('click',function(){b.blur();ultimateAction8();});
 c.addEventListener('click',function(){c.blur();toggleAuto8();});
}
function actionKey8(e,k){
 if(!G)return false;
 if(G.state==='campus8'){
   if(e.repeat&&(/^[123]$/.test(k)||k==='enter'||k===' '))return true;
   if(/^[123]$/.test(k)){campusChoose8(Number(k)-1);return true;}
   if(k==='tab'||k==='arrowup'||k==='arrowdown'||k==='arrowleft'||k==='arrowright'){
     var all=Array.from($('campusChoiceList8').querySelectorAll('button')),i=all.indexOf(document.activeElement);
     var delta=e.shiftKey||k==='arrowup'||k==='arrowleft'?-1:1;
     if(all.length)all[(i+delta+all.length)%all.length].focus({preventScroll:true});
     return true;
   }
   return false;
 }
 if(e.repeat)return false;
 if(G.state!=='playing')return false;
 if(k==='q'||k==='shift'){dashAction8(false);return true;}
 if(k==='e'){ultimateAction8();return true;}
 if(k==='r'){toggleAuto8();return true;}return false;
}
