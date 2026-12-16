function continueEndless(){
  G.endless=true;G.state='playing';G.nextBoss=G.time+45;
  $('over').classList.add('hidden');$('hud').classList.remove('hidden');
  banner('无尽模式：难度继续攀升！','#ffd84d');
}

/* ============ 武器开火 ============ */
function nearestEnemy(x,y,maxD,preferBoss){
  var bestE=null,bd=(maxD?maxD*maxD:1e36),bossE=null,bdBoss=(maxD?Math.min(380,maxD):380)*(maxD?Math.min(380,maxD):380);
  for(var i=0;i<G.enemies.length;i++){var e=G.enemies[i];if(e.dead)continue;
    var d=dist2(x,y,e.x,e.y);
    if(d<bd){bd=d;bestE=e;}
    if(preferBoss&&e.boss&&d<bdBoss){bdBoss=d;bossE=e;}
  }
  return bossE||bestE;
}
function bossShoot(e){
  var p=G.player,base=Math.atan2(p.y-e.y,p.x-e.x);
  for(var i=-2;i<=2;i++){
    var a=base+i*.22;
    G.ebullets.push({x:e.x,y:e.y,vx:Math.cos(a)*96,vy:Math.sin(a)*96,r:4.5,life:4,dmg:e.dmg||18,color:'#ff5d6c'});
  }
  G.fx.push({kind:'ring',x:e.x,y:e.y,r:3,maxR:18,life:.22,max:.22,color:'#ff6b6b',w:2});
  beep(200,.14,'sawtooth',.03);
}
// 普通怪远程投掷：辅导员为瞄准射击，无尽模式小怪也会扔东西
function enemyShoot(e,opt){
  opt=opt||{};
  var p=G.player,base=Math.atan2(p.y-e.y,p.x-e.x);
  var n=opt.n||1,spread=opt.spread||0;
  for(var i=0;i<n;i++){
    var a=base+(i-(n-1)/2)*spread;
    G.ebullets.push({x:e.x,y:e.y,vx:Math.cos(a)*(opt.speed||100),vy:Math.sin(a)*(opt.speed||100),
      r:4.5,life:3.4,dmg:opt.dmg||(e.dmg*.7),color:opt.color||'#ff5d6c'});
  }
  G.fx.push({kind:'ring',x:e.x,y:e.y,r:2,maxR:13,life:.18,max:.18,color:'#ff8a5c',w:2});
  beep(230,.07,'square',.018);
}
function firePen(w,s){
  var p=G.player,t=nearestEnemy(p.x,p.y,s.range||240,true);
  if(!t){w.cd=.1;return;}
  var base=Math.atan2(t.y-p.y,t.x-p.x),spread=s.spread||.16;
  var col=(WEAPONS[w.id]&&WEAPONS[w.id].color)||'#ffe9a8';
  for(var i=0;i<s.count;i++){
    var ang=base+(i-(s.count-1)/2)*spread,crit=Math.random()<p.crit;
    G.bullets.push({x:p.x,y:p.y-3,vx:Math.cos(ang)*s.speed,vy:Math.sin(ang)*s.speed,
      dmg:s.dmg*G.dmgMul*(crit?p.critMul:1),crit:crit,r:s.r||3,life:.82,pierce:s.pierce,hits:[],color:col,
      slow:s.slow||0,wid:w.id});
  }
  muzzle(p.x,p.y-3,base,col);
  beep(620+Math.random()*80,.04,'square',.012);
}
// 回旋直尺：飞到最大距离后折返，来回都有伤害（同一把尺对同一只怪每趟只命中一次）
function fireRuler(w,s){
  var p=G.player,t=nearestEnemy(p.x,p.y,s.range||250,true);
  if(!t){w.cd=.12;return;}
  var base=Math.atan2(t.y-p.y,t.x-p.x),col=WEAPONS.ruler.color;
  for(var i=0;i<s.count;i++){
    var ang=base+(i-(s.count-1)/2)*.22,crit=Math.random()<p.crit;
    G.bullets.push({x:p.x,y:p.y-3,vx:Math.cos(ang)*s.speed,vy:Math.sin(ang)*s.speed,
      dmg:s.dmg*G.dmgMul*(crit?p.critMul:1),crit:crit,r:5,life:3.2,pierce:99,hits:[],color:col,
      boom:true,phase:'out',range:s.range,speed:s.speed,spin:0});
  }
  beep(520,.06,'triangle',.02);
}
// 红外激光：瞬间锁定多道光束，单体高伤
function fireLaser(w,s){
  var p=G.player,n=s.count||1;
  var cands=G.enemies.filter(function(e){return !e.dead;});
  cands.sort(function(a,b){return dist2(p.x,p.y,a.x,a.y)-dist2(p.x,p.y,b.x,b.y);});
  if(!cands.length){w.cd=.12;return;}
  for(var i=0;i<n&&i<cands.length;i++){
    var e=cands[i],crit=Math.random()<p.crit;
    damageEnemy(e,s.dmg*G.dmgMul*(crit?p.critMul:1),crit,Math.cos(Math.atan2(e.y-p.y,e.x-p.x))*8,Math.sin(Math.atan2(e.y-p.y,e.x-p.x))*8,'#ff6b7a','energy');
    G.fx.push({kind:'beam',x1:p.x,y1:p.y-6,x2:e.x,y2:e.y,life:.16,max:.16,color:i?'#ff9a9a':'#ff4d5e'});
    spark(e.x,e.y,'#ff8fa3',5,90);
  }
  G.shake=Math.max(G.shake,2.5);
  beep(1320,.07,'sawtooth',.025);
}
function fireBolt(w,s){
  var p=G.player,first=nearestEnemy(p.x,p.y,1e18,true);
  if(!first){w.cd=.15;return;}
  var hit={},cur=first,pts=[{x:p.x,y:p.y}],dmg=s.dmg*G.dmgMul;
  for(var i=0;i<s.chains&&cur;i++){
    hit[cur.id]=1;pts.push({x:cur.x,y:cur.y});
    var crit=Math.random()<p.crit;
    damageEnemy(cur,dmg*(i===0?1:.8)*(crit?p.critMul:1),crit,0,0,'#bfe6ff','thunder');
    spark(cur.x,cur.y,'#9fd0ff',4,80);
    var nx=null,bd=150*150;
    for(var j=0;j<G.enemies.length;j++){var e=G.enemies[j];if(e.dead||hit[e.id])continue;
      var d=dist2(cur.x,cur.y,e.x,e.y);if(d<bd){bd=d;nx=e;}}
    cur=nx;
  }
  G.fx.push({kind:'bolt',pts:pts,life:.18,max:.18});
  beep(1100,.08,'sawtooth',.02);
}
function fireNova(w,s){
  var p=G.player,isShield=w.id==='shield';
  var main=isShield?'#7fe0c8':'#c77dff',sub=isShield?'#d6fff4':'#e6c6ff';
  G.fx.push({kind:'ring',x:p.x,y:p.y,r:12,maxR:s.radius,life:.35,max:.35,color:main,w:4});
  G.fx.push({kind:'ring',x:p.x,y:p.y,r:6,maxR:s.radius*.7,life:.28,max:.28,color:sub,w:2});
  spark(p.x,p.y,main,18,170);
  for(var i=G.enemies.length-1;i>=0;i--){var e=G.enemies[i];if(e.dead)continue;
    if(dist2(p.x,p.y,e.x,e.y)<(s.radius+e.r)*(s.radius+e.r)){
      var a=Math.atan2(e.y-p.y,e.x-p.x),crit=Math.random()<p.crit;
      damageEnemy(e,s.dmg*G.dmgMul*(crit?p.critMul:1),crit,Math.cos(a)*34,Math.sin(a)*34,main,isShield?'energy':'knowledge');
    }
  }
  G.shake=Math.max(G.shake,3);
  beep(isShield?420:300,.15,'triangle',.03);
}
function fireLob(w,s){
  var p=G.player,t=nearestEnemy(p.x,p.y,400,true);
  if(!t){w.cd=.2;return;}
  var isFire=w.id==='fire';
  G.inkshots.push({x:p.x,y:p.y-4,tx:t.x,ty:t.y,target:t.id,speed:s.speed,
    dmg:s.dmg,radius:s.radius,duration:isFire?0:s.duration,tick:s.tick||.35,life:2.2,spin:0,
    color:isFire?'#ff9a3d':'#9fb0ff',knock:isFire?44:24,fire:isFire});
  muzzle(p.x,p.y-4,Math.atan2(t.y-p.y,t.x-p.x),isFire?'#ffb066':'#aebcff');
  beep(isFire?240:300,.1,'sine',.025);
}
function explodeInk(sh){
  var p=G.player;
  for(var i=G.enemies.length-1;i>=0;i--){
    var e=G.enemies[i];if(e.dead)continue;
    if(dist2(sh.x,sh.y,e.x,e.y)<(sh.radius+e.r)*(sh.radius+e.r)){
      var a=Math.atan2(e.y-sh.y,e.x-sh.x),crit=Math.random()<p.crit;
      damageEnemy(e,sh.dmg*G.dmgMul*(crit?p.critMul:1),crit,Math.cos(a)*(sh.knock||24),Math.sin(a)*(sh.knock||24),sh.color,sh.fire?'fire':'chaos');
    }
  }
  if(sh.duration>0){
    G.zones.push({x:sh.x,y:sh.y,r:sh.radius,life:sh.duration,max:sh.duration,
      tick:sh.tick,interval:sh.tick,tickDmg:sh.dmg*.45*G.dmgMul});
  }
  var col=sh.color||'#9fb0ff';
  G.fx.push({kind:'ring',x:sh.x,y:sh.y,r:8,maxR:sh.radius*1.2,life:.32,max:.32,color:col,w:4});
  G.fx.push({kind:'flash',x:sh.x,y:sh.y,r:sh.radius,life:.2,max:.2,color:sh.fire?'#ffd0a0':'#c6ceff'});
  burst(sh.x,sh.y,sh.fire?'#ff8a3d':'#5a6bff',sh.fire?26:18,sh.fire?130:100);
  burst(sh.x,sh.y,sh.fire?'#ffe3b0':'#c6ceff',8,64);
  G.shake=Math.max(G.shake,sh.fire?7:5);G.hitstop=Math.max(G.hitstop,.04);
  beep(sh.fire?130:170,.18,'sawtooth',.04);
}
function fireTurret(w,s){
  var p=G.player;
  var alive=0;
  for(var i=0;i<G.turrets.length;i++)if(G.turrets[i].wid===w.id)alive++;
  if(alive>=s.count*2){
    for(var j=0;j<G.turrets.length;j++)if(G.turrets[j].wid===w.id)G.turrets[j].life=Math.max(G.turrets[j].life,s.life);
    return;
  }
  for(var k=0;k<s.count;k++){
    var a=Math.random()*6.28,rr=26+Math.random()*20;
    G.turrets.push({wid:w.id,x:p.x+Math.cos(a)*rr,y:p.y+Math.sin(a)*rr,life:s.life,max:s.life,
      cd:0,fireCd:s.fireCd,dmg:s.dmg,speed:s.speed,pierce:s.pierce||0,r:7,lv:w.lv});
    G.fx.push({kind:'ring',x:p.x,y:p.y,r:2,maxR:18,life:.2,max:.2,color:'#ffd84d',w:2});
  }
  beep(620,.08,'square',.02);
}
function fireDrone(w,s){
  var total=0;
  for(var i=0;i<G.drones.length;i++)if(G.drones[i].wid===w.id)total++;
  while(total<s.count){G.drones.push({wid:w.id,ang:Math.random()*6.28,rad:34+Math.random()*16,cd:0,dmg:s.dmg,rate:s.rate,speed:s.speed,lv:w.lv});total++;}
  for(var j=0;j<G.drones.length;j++){
    if(G.drones[j].wid===w.id){G.drones[j].dmg=Math.max(G.drones[j].dmg,s.dmg);G.drones[j].rate=s.rate;}
  }
  beep(760,.06,'sine',.02);
}
function fireStorm(w,s){
  var p=G.player;
  w.angle=(w.angle||0)+0;
  for(var i=0;i<s.count;i++){
    var a=(w.angle||0)+i*6.28/s.count;
    var ox=p.x+Math.cos(a)*s.radius,oy=p.y+Math.sin(a)*s.radius;
    for(var j=0;j<G.enemies.length;j++){
      var e=G.enemies[j];if(e.dead||e.orbCd>0)continue;
      if(dist2(ox,oy,e.x,e.y)<(e.r+14)*(e.r+14)){
        e.orbCd=.18;
        var crit=Math.random()<p.crit;
        damageEnemy(e,s.dmg*G.dmgMul*(crit?p.critMul:1),crit,Math.cos(a)*20,Math.sin(a)*20,'#c77dff','knowledge');
        G.fx.push({kind:'slash',x:ox,y:oy,r:14,a0:a-1.1,a1:a+1.1,life:.14,max:.14,color:'#c77dff',w:3});
      }
    }
  }
  w.angle=(w.angle||0)+s.spin*.18;
}
function fireAlarm(w,s){
  var p=G.player;
  G.fx.push({kind:'ring',x:p.x,y:p.y,r:10,maxR:s.radius,life:.45,max:.45,color:'#ffe27a',w:5});
  G.fx.push({kind:'ring',x:p.x,y:p.y,r:6,maxR:s.radius*.7,life:.32,max:.32,color:'#fff6c8',w:2});
  spark(p.x,p.y,'#ffe27a',22,210);
  for(var i=G.enemies.length-1;i>=0;i--){
    var e=G.enemies[i];if(e.dead)continue;
    if(dist2(p.x,p.y,e.x,e.y)<(s.radius+e.r)*(s.radius+e.r)){
      var a=Math.atan2(e.y-p.y,e.x-p.x),crit=Math.random()<p.crit;
      damageEnemy(e,s.dmg*G.dmgMul*(crit?p.critMul:1),crit,Math.cos(a)*70,Math.sin(a)*70,'#ffe27a','chaos');
    }
  }
  G.shake=Math.max(G.shake,5);
  beep(880,.14,'triangle',.04);beep(440,.18,'sine',.03);
}
function fireEmp(w,s){
  var p=G.player;
  G.fx.push({kind:'flash',x:p.x,y:p.y,r:s.radius,life:.26,max:.26,color:'#9fd0ff'});
  G.fx.push({kind:'ring',x:p.x,y:p.y,r:8,maxR:s.radius,life:.4,max:.4,color:'#9fd0ff',w:4});
  var pts=[];
  for(var i=G.enemies.length-1;i>=0;i--){
    var e=G.enemies[i];if(e.dead)continue;
    if(dist2(p.x,p.y,e.x,e.y)<(s.radius+e.r)*(s.radius+e.r)){
      var crit=Math.random()<p.crit;
      damageEnemy(e,s.dmg*G.dmgMul*(crit?p.critMul:1),crit,0,0,'#9fd0ff','energy');
      e.slow=Math.max(e.slow||0,s.slow);
      if(pts.length<10)pts.push({x:p.x,y:p.y},{x:e.x,y:e.y});
    }
  }
  for(var q=0;q<pts.length;q+=2)G.fx.push({kind:'bolt',pts:[pts[q],pts[q+1]],life:.16,max:.16});
  G.shake=Math.max(G.shake,4);
  beep(300,.22,'sawtooth',.04);
}
function fireHalo(w,s,dt){
  var p=G.player;
  w.tick=(w.tick||0)-dt;
  G.haloT=1;
  if(w.tick>0)return;
  w.tick=s.tick;
  for(var i=G.enemies.length-1;i>=0;i--){
    var e=G.enemies[i];if(e.dead)continue;
    if(dist2(p.x,p.y,e.x,e.y)<(s.radius+e.r)*(s.radius+e.r)){
      var crit=Math.random()<p.crit;
      damageEnemy(e,s.dmg*G.dmgMul*(crit?p.critMul:1),crit,0,0,'#7cfc9a','energy');
    }
  }
  if(Math.random()<.5)G.fx.push({kind:'ring',x:p.x,y:p.y,r:s.radius*.9,maxR:s.radius,life:.3,max:.3,color:'#7cfc9a',w:1.5});
}
function updateTurrets(dt){
  var p=G.player;
  for(var i=G.turrets.length-1;i>=0;i--){
    var t=G.turrets[i];
    t.life-=dt;t.cd-=dt;
    if(t.life<=0){G.turrets.splice(i,1);continue;}
    if(t.cd>0)continue;
    var best=null,bd=230*230;
    for(var j=0;j<G.enemies.length;j++){
      var e=G.enemies[j];if(e.dead)continue;
      var d=dist2(t.x,t.y,e.x,e.y);if(d<bd){bd=d;best=e;}
    }
    if(!best){t.cd=.15;continue;}
    t.cd=t.fireCd;
    var a=Math.atan2(best.y-t.y,best.x-t.x);
    G.bullets.push({x:t.x,y:t.y,vx:Math.cos(a)*t.speed,vy:Math.sin(a)*t.speed,dmg:t.dmg*G.dmgMul,
      crit:Math.random()<p.crit,r:3,life:2,pierce:t.pierce,hits:[],color:'#ffd84d',wid:'turret'});
    muzzle(t.x,t.y,a,'#ffd84d');
    beep(520,.04,'square',.014);
  }
}
function updateDrones(dt){
  var p=G.player;
  for(var i=0;i<G.drones.length;i++){
    var d=G.drones[i];
    d.ang+=dt*.9;
    var ox=p.x+Math.cos(d.ang)*d.rad,oy=p.y+Math.sin(d.ang)*d.rad;
    d.x=ox;d.y=oy;d.cd-=dt;
    if(d.cd>0)continue;
    var best=null,bd=300*300;
    for(var j=0;j<G.enemies.length;j++){
      var e=G.enemies[j];if(e.dead)continue;
      var dd=dist2(ox,oy,e.x,e.y);if(dd<bd){bd=dd;best=e;}
    }
    if(!best){d.cd=.2;continue;}
    d.cd=d.rate;
    var a=Math.atan2(best.y-oy,best.x-ox);
    G.bullets.push({x:ox,y:oy,vx:Math.cos(a)*d.speed,vy:Math.sin(a)*d.speed,dmg:d.dmg*G.dmgMul,
      crit:Math.random()<p.crit,r:2.6,life:2.4,pierce:0,hits:[],color:'#8fd0ff',wid:'drone',home:true});
    muzzle(ox,oy,a,'#8fd0ff');
  }
}
function updateOrbit(w,s,dt){
  w.angle+=s.spin*dt;
  var p=G.player;
  for(var i=0;i<s.count;i++){
    var a=w.angle+i*6.28/s.count;
    var ox=p.x+Math.cos(a)*s.radius,oy=p.y+Math.sin(a)*s.radius;
    for(var j=0;j<G.enemies.length;j++){var e=G.enemies[j];if(e.dead||e.orbCd>0)continue;
      var hitR=e.r+13*(s.len||1);
      if(dist2(ox,oy,e.x,e.y)<hitR*hitR){
        e.orbCd=.2;var crit=Math.random()<p.crit;
        var kb=w.evolved?38:24;
        var oc=w.evolved?'#7cfc9a':'#ffe9a8';
        damageEnemy(e,s.dmg*G.dmgMul*(crit?p.critMul:1),crit,Math.cos(a)*kb,Math.sin(a)*kb,oc,'chaos');
        G.fx.push({kind:'slash',x:ox,y:oy,r:11,a0:a-1.2,a1:a+1.2,life:.14,max:.14,color:oc,w:3});
        burst(ox,oy,oc,3,58);
      }
    }
  }
}

/* ============ 更新 ============ */
function hurtPlayer(raw){
  var p=G.player;
  if(p.invuln>0)return;
  /* 闪避 */
  if(G.dodge>0&&Math.random()<G.dodge){
    p.invuln=.55;addText(p.x,p.y-16,'闪避','#7cfc9a',9);
    burst(p.x,p.y,'#7cfc9a',5);beep(880,.06,'triangle',.03);return;
  }
  var dmg=raw*(1-G.armor)*(G.daily&&G.daily.glass?1.5:1);
  /* 护盾优先吸收 */
  if(G.ward>0){
    var absorb=Math.min(G.ward,dmg);G.ward-=absorb;dmg-=absorb;
    addText(p.x,p.y-18,'护盾 -'+Math.round(absorb),'#7ad1ff',9);
    G.fx.push({kind:'ring',x:p.x,y:p.y,r:6,maxR:22,life:.28,max:.28,color:'#7ad1ff',w:2});
    if(G.ward<=0){G.ward=0;beep(300,.1,'square',.04);}
  }
  /* 反伤 */
  if(G.thorn>0){
    var best=null,bd=1e9;
    for(var ti=0;ti<G.enemies.length;ti++){var te=G.enemies[ti];if(te.dead)continue;
      var td=(te.x-p.x)*(te.x-p.x)+(te.y-p.y)*(te.y-p.y);
      if(td<bd){bd=td;best=te;}}
    if(best&&bd<70*70){damageEnemy(best,G.thorn,false,0,0,'#8dffb0');addText(best.x,best.y-best.r-8,'反弹','#8dffb0',8);}
  }
  if(dmg<=0){p.invuln=.5;return;}
  p.hp-=dmg;p.invuln=.9;G.shake=7;G.hurt=.35;G.hitstop=.06;p.hurtT=.32;
  var ang=Math.atan2(p.y-(G.lastEx||p.y-1),p.x-(G.lastEy||p.x));
  p.x+=Math.cos(ang)*14;p.y+=Math.sin(ang)*14;
  burst(p.x,p.y,'#ff5d6c',8);
  if(Math.random()<.4)addText(p.x,p.y-14,pick(COMPLAINTS),'#ff9f9f',8);
  beep(150,.18,'sawtooth',.05);
  if(p.hp<=0){
    if(G.revive>0){
      G.revive--;p.hp=Math.round(p.maxHp*.5);p.invuln=2.2;
      banner('补考通过！复活 +'+Math.round(p.maxHp*.5)+' HP','#ffd84d');
      burst(p.x,p.y,'#ffd84d',26,120);G.shake=10;beep(660,.3,'triangle',.06);
      addText(p.x,p.y-24,'复活','#ffd84d',14);
      return;
    }
    p.hp=0;endGame(false,'挂科了…');
  }
}
function updateEnemy(e,dt){
  var p=G.player;
  var dx=p.x-e.x,dy=p.y-e.y,dd=Math.sqrt(dx*dx+dy*dy)||1;
  var nx=dx/dd,ny=dy/dd;
  if(e.el){for(var k in e.el){if(e.el[k]>0)e.el[k]-=dt;}}
  if(e.burn>0){
    e.burn-=dt;e.burnTick=(e.burnTick||0)+dt;
    if(e.burnTick>=.35){
      e.burnTick=0;e.hp-=e.burnDmg;
      addText(e.x+(Math.random()-.5)*8,e.y-e.r-6,Math.round(e.burnDmg),'#ff9a4d',7);
      G.fx.push({kind:'spark',x:e.x,y:e.y,life:.2,max:.2,color:'#ff8a3d'});
      if(e.hp<=0){killEnemy(e);return;}
    }
  }
  if(e.slow>0)e.slow-=dt;
  if(e.charge>0)e.charge-=dt;
  if(e.marked>0)e.marked-=dt;
  if(e.invuln>0)e.invuln-=dt;
  var sp=e.speed*(e.slow>0?.5:1);
  if(e.haste>0){e.haste-=dt;sp*=1.45;}
  var charging=false;
  if(e.chargeT>0){
    e.chargeT-=dt;charging=true;
    e.x+=Math.cos(e.chargeAng)*265*dt;e.y+=Math.sin(e.chargeAng)*265*dt;
    if(Math.random()<.5)G.parts.push({x:e.x,y:e.y,vx:(Math.random()-.5)*30,vy:(Math.random()-.5)*30,life:.3,max:.3,color:'#ff8a3d',size:2});
  }
  if(charging){/* 冲撞中不追击 */}
  else if(e.kind==='counselor'){
    var ang0=Math.atan2(dy,dx);
    var moveAng=dd<150?ang0+Math.PI:(dd<250?ang0+Math.PI/2*(e.strafe||1):ang0);
    e.x+=Math.cos(moveAng)*sp*dt;e.y+=Math.sin(moveAng)*sp*dt;
  }else if(e.ranged){
    var want=155,mv=dd>want+16?1:(dd<want-26?-1:0);
    e.x+=nx*sp*mv*dt;e.y+=ny*sp*mv*dt;
    e.x+=(-ny)*sp*.4*(e.strafe||1)*dt;e.y+=(nx)*sp*.4*(e.strafe||1)*dt;
  }else if(e.dash){
    e.dashCd-=dt;
    if(e.tele){
      e.tele-=dt;
      if(e.tele<=0){e.tele=null;e.dashT=.26;e.dashVx=nx*400;e.dashVy=ny*400;
        G.fx.push({kind:'ring',x:e.x,y:e.y,r:2,maxR:26,life:.2,max:.2,color:'#ff6b9d',w:2});}
    }else if(e.dashT>0){
      e.dashT-=dt;e.x+=e.dashVx*dt;e.y+=e.dashVy*dt;
    }else{
      if(dd<210&&e.dashCd<=0){e.tele=.42;e.dashCd=2.4;}
      e.x+=nx*sp*.4*dt;e.y+=ny*sp*.4*dt;
    }
  }else{
    e.x+=nx*sp*dt;e.y+=ny*sp*dt;
  }
  e.x+=e.kx*dt;e.y+=e.ky*dt;e.kx*=.88;e.ky*=.88;e.orbCd-=dt;
  e.x=clamp(e.x,8,WORLD_W-8);e.y=clamp(e.y,8,WORLD_H-8);
  if(!e.boss&&!e.elite)resolveSolids(e,Math.max(6,e.r*.7));
  if(e.hit>0)e.hit-=dt;
  if(e.atkT>0)e.atkT-=dt;
  // 精英怪专属技能（带预警）
  var et=TYPES[e.kind];
  if(et&&et.skill){
    e.skillCd=(e.skillCd===undefined?4:e.skillCd)-dt;
    if(e.skillCd<=0&&dd<300){e.skillCd=5.5+Math.random()*2.5;eliteSkill(e,et.skill,dd,nx,ny);}
  }
  // 远程 / BOSS 射击
  if(e.boss){
    var phB=e.hp/e.maxHp,npB=phB<.35?2:(phB<.7?1:0);
    if(npB!==e.bossPhase){
      e.bossPhase=npB;
      if(npB>0){
        banner('BOSS 进入第 '+(npB+1)+' 阶段！','#ff6b7a');G.shake=8;
        G.fx.push({kind:'ring',x:e.x,y:e.y,r:6,maxR:120,life:.5,max:.5,color:'#ff6b7a',w:4});
        beep(160,.3,'sawtooth',.05);
      }
    }
    e.shootCd-=dt;
    if(e.shootCd<=0){updateBoss(e,dt,dd,nx,ny);}
  }else if(e.ranged||e.kind==='counselor'||(G.endless&&!e.suicide)){
    e.shootCd-=dt;
    var range=e.kind==='counselor'?320:(e.ranged?300:250);
    if(e.shootCd<=0&&dd<range&&dd>34){
      enemyShoot(e,{speed:e.ranged?112:96,dmg:e.dmg*(e.ranged?.8:.65),color:TYPES[e.kind].color});
      e.atkT=.3;
      e.shootCd=Math.max(1.4,2.8-G.time/520)*(0.85+Math.random()*.3);
    }
  }
  // 自爆怪
  if(e.suicide&&dd<e.r+p.r+12){explodeSuicide(e);return;}
  // 精英/召唤
  if((e.elite||e.boss)&&G.enemies.length<G.cap){
    if(!e.summonCd)e.summonCd=6+Math.random()*3;
    e.summonCd-=dt;
    if(e.summonCd<=0){
      e.summonCd=7+Math.random()*3;
      var n=e.boss?3:2;
      for(var i=0;i<n;i++){
        var a2=Math.random()*6.28;
        G.enemies.push(makeMinion(e.x+Math.cos(a2)*30,e.y+Math.sin(a2)*30,pickMapKind()));
      }
      G.fx.push({kind:'ring',x:e.x,y:e.y,r:4,maxR:34,life:.28,max:.28,color:'#b28cff',w:2});
    }
  }
  if(dd<e.r+p.r&&p.invuln<=0){G.lastEx=e.x;G.lastEy=e.y;e.atkT=.3;hurtPlayer(e.dmg);}
}
/* 精英技能：全部先预警、后结算，给玩家反应窗口 */
function addHazard(x,y,r,delay,dmg,color){
  if(!G.hazards)G.hazards=[];
  G.hazards.push({x:x,y:y,r:r,t:delay,max:delay,dmg:dmg,color:color||'#ff5d6c'});
  G.fx.push({kind:'tele',x:x,y:y,r:r,life:delay,max:delay,color:color||'#ff5d6c'});
}
function eliteSkill(e,skill,dd,nx,ny){
  var p=G.player;
  e.atkT=.5;
  if(skill==='summon'){ // 纪检委员：点名圈 + 召唤
    addHazard(p.x,p.y,34,.95,e.dmg*1.2,'#c77dff');
    G.fx.push({kind:'ring',x:e.x,y:e.y,r:4,maxR:36,life:.3,max:.3,color:'#c77dff',w:2});
    beep(300,.12,'square',.04);
  }else if(skill==='bookrain'){ // 图书管理员：扇形书页弹幕
    var base=Math.atan2(p.y-e.y,p.x-e.x);
    for(var i=0;i<7;i++){var a=base+(i-3)*.26;
      G.ebullets.push({x:e.x,y:e.y,vx:Math.cos(a)*104,vy:Math.sin(a)*104,r:4.2,dmg:e.dmg*.75,life:4.5,color:'#9fd8ff',book:true});}
    for(var k=0;k<4;k++)G.fx.push({kind:'page',x:e.x+(Math.random()-.5)*14,y:e.y-8,life:.6,max:.6,a:Math.random()*6});
    beep(520,.1,'triangle',.04);
  }else if(skill==='charge'){ // 食堂大妈：直线冲撞
    var ang=Math.atan2(p.y-e.y,p.x-e.x);
    e.chargeAng=ang;e.chargeT=.55;e.chargeDmg=e.dmg*1.5;
    G.fx.push({kind:'teleLine',x1:e.x,y1:e.y,x2:e.x+Math.cos(ang)*190,y2:e.y+Math.sin(ang)*190,
      life:.55,max:.55,color:'#ff8a3d',w:22});
    beep(200,.2,'sawtooth',.05);
  }else if(skill==='whistle'){ // 体育老师：哨声加速周围怪物
    for(var j=0;j<G.enemies.length;j++){var o=G.enemies[j];
      if(o!==e&&dist2(o.x,o.y,e.x,e.y)<170*170){o.haste=3.2;}}
    G.fx.push({kind:'ring',x:e.x,y:e.y,r:8,maxR:170,life:.45,max:.45,color:'#ffd84d',w:2.5});
    for(var m=0;m<2;m++){var a2=Math.random()*6.28;
      G.enemies.push(makeMinion(e.x+Math.cos(a2)*26,e.y+Math.sin(a2)*26,'bug'));}
    beep(880,.18,'square',.05);
  }
}
function makeMinion(x,y,kind){
  var t=TYPES[kind]||TYPES.bug;
  var hp=t.hp*(1+G.time/90);
  return {id:enemySeq++,kind:kind,elite:false,x:clamp(x,14,WORLD_W-14),y:clamp(y,14,WORLD_H-14),r:t.r,
    hp:hp,maxHp:hp,speed:t.speed*1.05,dmg:t.dmg*.8,xp:t.xp*.6,hit:0,phase:Math.random()*6.28,
    kx:0,ky:0,orbCd:0,shootCd:1.4,strafe:Math.random()<.5?1:-1,el:{},burn:0,charge:0,marked:0,
    armored:!!t.armored,ranged:!!t.ranged,suicide:!!t.suicide,dash:!!t.dash,bossPhase:0,invuln:0};
}
function explodeSuicide(e){
  e.dead=true;
  G.fx.push({kind:'flash',x:e.x,y:e.y,r:44,life:.24,max:.24,color:'#ff8a3d'});
  G.fx.push({kind:'ring',x:e.x,y:e.y,r:4,maxR:50,life:.3,max:.3,color:'#ff8a3d',w:3});
  spark(e.x,e.y,'#ff8a3d',16,190);
  G.shake=Math.max(G.shake,3);
  if(dist2(e.x,e.y,G.player.x,G.player.y)<58*58){G.lastEx=e.x;G.lastEy=e.y;hurtPlayer(e.dmg*1.3);}
}
function updateBoss(e,dt,dd,nx,ny){
  var p=G.player;
  var n=e.bossPhase===2?12:(e.bossPhase===1?9:7);
  var base=Math.atan2(p.y-e.y,p.x-e.x),spread=e.bossPhase===2?.28:.2;
  for(var i=0;i<n;i++){
    var a=base+(i-(n-1)/2)*spread;
    G.ebullets.push({x:e.x,y:e.y,vx:Math.cos(a)*96,vy:Math.sin(a)*96,r:4.6,dmg:e.dmg*.8,life:5,color:'#ff6b7a',boss:true});
  }
  if(e.bossPhase===2){
    e.spiral=(e.spiral||0)+.5;
    for(var j=0;j<5;j++){
      var aa=e.spiral+j*1.256;
      G.ebullets.push({x:e.x,y:e.y,vx:Math.cos(aa)*72,vy:Math.sin(aa)*72,r:3.6,dmg:e.dmg*.5,life:6,color:'#c77dff',boss:true});
    }
  }
  e.shootCd=e.bossPhase===2?1.0:(e.bossPhase===1?1.4:1.9);
  G.fx.push({kind:'ring',x:e.x,y:e.y,r:6,maxR:24,life:.2,max:.2,color:'#ff6b7a',w:2});
}
function update(dt){
  var p=G.player;
  if(G.hitStop>0){ G.hitStop-=dt; dt*=0.18; }
  G.time+=dt;
  if(G.hintT>0){G.hintT-=dt;if(G.hintT<=0)$('hint').style.opacity='0';}
  if(G.hurt>0)G.hurt-=dt;
  if(G.banner){G.banner.life-=dt;if(G.banner.life<=0)G.banner=null;}
  if(G.evB){G.evB.life-=dt;if(G.evB.life<=0)G.evB=null;}
  if(G.comboT>0){G.comboT-=dt;if(G.comboT<=0)G.combo=0;}

  if(G.buffT>0){G.buffT-=dt;if(G.buffT<=0)G.magnetBoost=1;}
  if(G.darkT>0){G.darkT-=dt;if(G.darkT<=0)G.coinBoost=1;}
  maybeCampusEvent(dt);

  var wave=Math.floor(G.time/30)+1;
  if(wave!==G.wave){G.wave=wave;banner('第 '+wave+' 波','#ffd84d');beep(520,.12,'triangle',.04);}

  var mx=0,my=0;
  if(keys.has('arrowleft')||keys.has('a'))mx-=1;
  if(keys.has('arrowright')||keys.has('d'))mx+=1;
  if(keys.has('arrowup')||keys.has('w'))my-=1;
  if(keys.has('arrowdown')||keys.has('s'))my+=1;
  if(joy){mx+=joy.dx;my+=joy.dy;}
  var ml=Math.hypot(mx,my);if(ml>1){mx/=ml;my/=ml;}
  var spd=p.speed*G.speedMul;
  p.x=clamp(p.x+mx*spd*dt,10,WORLD_W-10);
  p.y=clamp(p.y+my*spd*dt,10,WORLD_H-10);
  resolveSolids(p,7);
  p.x=clamp(p.x,12,WORLD_W-12);p.y=clamp(p.y,12,WORLD_H-12);
  if(mx>.1)p.face=1;else if(mx<-.1)p.face=-1;
  if(ml>.1)p.walk+=dt*11;
  p.moving=ml>.1;
  if(p.regen>0)p.hp=Math.min(p.maxHp,p.hp+p.regen*dt);
  ambientFx(dt);
  if(p.invuln>0)p.invuln-=dt;
  if(p.hurtT>0)p.hurtT-=dt;
  if(p.atkT>0)p.atkT-=dt;
  if(p.orbCd>0)p.orbCd-=dt;

  // 刷怪
  G.spawnT-=dt;
  var swarmCap=(G.daily&&G.daily.swarm)?170:130;G.cap=swarmCap;
  if(G.spawnT<=0&&G.enemies.length<swarmCap){
    var interval=Math.max(.28,1-G.wave*.05);
    if(G.daily&&G.daily.swarm)interval*=.62;
    if(G.map&&G.map.mods&&G.map.mods.density)interval/=G.map.mods.density;
    G.spawnT=interval*(.7+Math.random()*.6);
    var kind=pickMapKind();
    var n=1+Math.floor(Math.random()*(G.wave>=8?5:(G.wave>=5?4:(G.wave>=3?3:2))));
    for(var i=0;i<n;i++){
      var elite=G.wave>=2&&Math.random()<Math.min(.26,.05+G.wave*.013);
      var ek=null;
      if(elite&&G.map&&G.map.elites&&G.enemies.length<G.cap-8){
        var live=0;for(var ei=0;ei<G.enemies.length;ei++)if(G.enemies[ei].elite)live++;
        if(live<3)ek=G.map.elites[Math.floor(Math.random()*G.map.elites.length)];
      }
      if(ek)spawnEnemy(ek,false);
      else spawnEnemy(kind,elite);
    }
  }
  if(!G.bossSpawned&&G.time>=150){
    G.bossSpawned=true;spawnEnemy(G.bossKind||'boss',false);
    G.boss=G.enemies[G.enemies.length-1];
    banner('期末周来了！','#ff8fa3');beep(120,.5,'sawtooth',.06);
  }
  if(G.endless&&!G.boss&&G.time>=G.nextBoss){
    spawnEnemy('boss',false);G.boss=G.enemies[G.enemies.length-1];G.nextBoss=G.time+55;
    banner('期末周又双叒来了！','#ff8fa3');
  }

  // 武器
  for(var wi=0;wi<G.weapons.length;wi++){
    var w=G.weapons[wi],s=weaponStats(w);
    if(w.id==='orbit'){updateOrbit(w,s,dt);continue;}
    if(w.id==='halo'){G.haloT=1;fireHalo(w,s,dt);continue;}
    w.cd-=dt;
    if(w.cd<=0){
      p.atkT=.2;
      if(w.id==='pen'||w.id==='dart'||w.id==='gold'||w.id==='frost'||w.id==='staple'||w.id==='printer')firePen(w,s);
      else if(w.id==='ruler')fireRuler(w,s);
      else if(w.id==='laser'||w.id==='projector')fireLaser(w,s);
      else if(w.id==='bolt')fireBolt(w,s);
      else if(w.id==='nova'||w.id==='shield')fireNova(w,s);
      else if(w.id==='ink'||w.id==='fire'||w.id==='beaker')fireLob(w,s);
      else if(w.id==='turret')fireTurret(w,s);
      else if(w.id==='drone')fireDrone(w,s);
      else if(w.id==='storm'||w.id==='mopspin')fireStorm(w,s);
      else if(w.id==='alarm'||w.id==='bell')fireAlarm(w,s);
      else if(w.id==='emp')fireEmp(w,s);
      if(w.cd<=0)w.cd=s.cd;
    }
  }

  updateTurrets(dt);
  updateDrones(dt);

  // 子弹
  for(var bi=G.bullets.length-1;bi>=0;bi--){
    var bu=G.bullets[bi];
    if(bu.boom){
      // 回旋类：外飞达到射程后折返，回到玩家身边消失
      bu.spin=(bu.spin||0)+dt*14;
      var bdx,bdy,bd;
      if(bu.phase==='out'){
        bu.traveled=(bu.traveled||0)+Math.hypot(bu.vx,bu.vy)*dt;
        bu.x+=bu.vx*dt;bu.y+=bu.vy*dt;
        if(bu.traveled>=bu.range){bu.phase='back';bu.hits=[];}
      }else{
        bdx=p.x-bu.x;bdy=p.y-bu.y;bd=Math.hypot(bdx,bdy)||1;
        if(bd<16){bu.life=0;}
        else{var bsp=bu.speed*1.15;bu.vx=bdx/bd*bsp;bu.vy=bdy/bd*bsp;bu.x+=bu.vx*dt;bu.y+=bu.vy*dt;}
      }
    }else{
      if(bu.home){
        var hb=null,hd=260*260;
        for(var hj=0;hj<G.enemies.length;hj++){
          var he=G.enemies[hj];if(he.dead)continue;
          var hdist=dist2(bu.x,bu.y,he.x,he.y);
          if(hdist<hd){hd=hdist;hb=he;}
        }
        if(hb){
          var ha=Math.atan2(hb.y-bu.y,hb.x-bu.x);
          var hcur=Math.atan2(bu.vy,bu.vx);
          var hdiff=Math.atan2(Math.sin(ha-hcur),Math.cos(ha-hcur));
          var hsp=Math.hypot(bu.vx,bu.vy);
          hcur+=clamp(hdiff,-6*dt,6*dt);
          bu.vx=Math.cos(hcur)*hsp;bu.vy=Math.sin(hcur)*hsp;
        }
      }
      bu.x+=bu.vx*dt;bu.y+=bu.vy*dt;
    }
    var dead=false;
    if(bu.boom){
      // 回旋类保留寿命，折返到玩家身边才消失
      bu.life-=dt;
      if(bu.life<=0)dead=true;
    }else{
      // 普通弹道不再因飞行时间消失：命中敌人后才销毁，飞出世界边界外才清理
      if(bu.x<-260||bu.x>WORLD_W+260||bu.y<-260||bu.y>WORLD_H+260)dead=true;
    }
    if(!dead){
      for(var ei=G.enemies.length-1;ei>=0;ei--){
        var en=G.enemies[ei];if(en.dead||bu.hits.indexOf(en.id)>=0)continue;
        if(dist2(bu.x,bu.y,en.x,en.y)<(en.r+bu.r)*(en.r+bu.r)){
          var ka=Math.atan2(bu.vy,bu.vx);
          damageEnemy(en,bu.dmg,bu.crit,Math.cos(ka)*10,Math.sin(ka)*10,bu.color,WEP_ELEM[bu.wid]||null);
          if(bu.slow){en.slow=Math.max(en.slow||0,bu.slow);spark(bu.x,bu.y,'#bfe6ff',4,70);}
          bu.hits.push(en.id);
          if(bu.boom){
            G.fx.push({kind:'slash',x:bu.x,y:bu.y,r:11,a0:ka-1.15,a1:ka+1.15,life:.15,max:.15,color:bu.color,w:3});
          }else{
            burst(bu.x,bu.y,bu.slow?'#bfe6ff':'#ffe9a8',3);
            if(bu.pierce>0)bu.pierce--;else dead=true;
          }
          break;
        }
      }
    }
    if(dead)G.bullets.splice(bi,1);
  }

  // 墨瓶投掷
  for(var isi=G.inkshots.length-1;isi>=0;isi--){
    var sh=G.inkshots[isi];sh.life-=dt;sh.spin+=dt*14;
    var tg=null;
    if(sh.target){for(var te=0;te<G.enemies.length;te++){var en0=G.enemies[te];if(!en0.dead&&en0.id===sh.target){tg=en0;break;}}}
    if(tg){sh.tx=tg.x;sh.ty=tg.y;}
    var sdx=sh.tx-sh.x,sdy=sh.ty-sh.y,sd=Math.hypot(sdx,sdy);
    if(sd>1){var step=Math.min(sd,sh.speed*dt);sh.x+=sdx/sd*step;sh.y+=sdy/sd*step;}
    if(sd<12||sh.life<=0){explodeInk(sh);G.inkshots.splice(isi,1);}
  }

  // 墨池
  for(var zi=G.zones.length-1;zi>=0;zi--){
    var z=G.zones[zi];z.life-=dt;z.tick-=dt;
    if(z.tick<=0){
      z.tick=z.interval;
      for(var ze=G.enemies.length-1;ze>=0;ze--){var e2=G.enemies[ze];if(e2.dead)continue;
        if(dist2(z.x,z.y,e2.x,e2.y)<(z.r+e2.r)*(z.r+e2.r)){
          var cr=Math.random()<p.crit;
          damageEnemy(e2,z.tickDmg*(cr?p.critMul:1),cr,0,0,z.color||'#9fb0ff',z.elem||null);
        }
      }
    }
    if(z.life<=0)G.zones.splice(zi,1);
  }
  // 敌方预警区域：倒计时结束后结算伤害
  if(G.hazards&&G.hazards.length){
    for(var hi=G.hazards.length-1;hi>=0;hi--){
      var hz=G.hazards[hi];hz.t-=dt;
      if(hz.t<=0){
        G.fx.push({kind:'flash',x:hz.x,y:hz.y,r:hz.r*1.2,life:.26,max:.26});
        G.fx.push({kind:'ring',x:hz.x,y:hz.y,r:6,maxR:hz.r*1.25,life:.3,max:.3,color:hz.color,w:3});
        spark(hz.x,hz.y,hz.color,14,170);G.shake=Math.max(G.shake,4);
        beep(140,.25,'sawtooth',.06);
        if(dist2(hz.x,hz.y,G.player.x,G.player.y)<(hz.r+G.player.r)*(hz.r+G.player.r)){
          G.lastEx=hz.x;G.lastEy=hz.y;hurtPlayer(hz.dmg);
        }
        G.hazards.splice(hi,1);
      }
    }
  }

  // 敌人
  for(var mi=G.enemies.length-1;mi>=0;mi--){
    var e=G.enemies[mi];
    if(e.dead){G.enemies.splice(mi,1);continue;}
    updateEnemy(e,dt);
    if(G.state!=='playing')return;
  }

  // Boss 弹幕
  for(var eb=G.ebullets.length-1;eb>=0;eb--){
    var b=G.ebullets[eb];
    b.x+=b.vx*dt;b.y+=b.vy*dt;b.life-=dt;
    var bdead=b.life<=0||b.x<0||b.y<0||b.x>WORLD_W||b.y>WORLD_H;
    if(!bdead&&p.invuln<=0&&dist2(p.x,p.y,b.x,b.y)<(p.r+b.r)*(p.r+b.r)){
      bdead=true;
      p.hp-=(b.dmg||18)*(1-G.armor)*(G.daily&&G.daily.glass?1.5:1);p.invuln=.9;G.shake=7;G.hurt=.35;G.hitstop=.06;
      burst(p.x,p.y,'#ff5d6c',8);beep(150,.18,'sawtooth',.05);
      if(p.hp<=0){p.hp=0;endGame(false,'挂科了…');return;}
    }
    if(bdead)G.ebullets.splice(eb,1);
  }

  // 经验：仅在磁吸范围内吸附，越近越快；出生极短延迟避免刚掉落就瞬移
  for(var gi=G.gems.length-1;gi>=0;gi--){
    var gm=G.gems[gi];gm.age+=dt;
    var d2=dist2(p.x,p.y,gm.x,gm.y);
    var _mg=p.magnet*(G.magnetBoost||1);
    if(gm.age>.15&&d2<_mg*_mg){
      var gd=Math.sqrt(d2)||1,ga=Math.atan2(p.y-gm.y,p.x-gm.x);
      var pull=150+280*(1-gd/_mg);
      gm.x+=Math.cos(ga)*pull*dt;gm.y+=Math.sin(ga)*pull*dt;
      d2=dist2(p.x,p.y,gm.x,gm.y);
    }
    if(d2<14*14){
      var got=gm.v*G.xpMul;G.gems.splice(gi,1);
      beep(980,.04,'triangle',.012);
      if(gainXp(got))return;
    }
  }
  if(G.gems.length>260)G.gems.splice(0,G.gems.length-260);

  // 金币
  for(var cdi=G.coinDrops.length-1;cdi>=0;cdi--){
    var co=G.coinDrops[cdi];co.age+=dt;
    var cd2=dist2(p.x,p.y,co.x,co.y);
    var _cm=p.magnet*(G.magnetBoost||1);
    if(co.age>.15&&cd2<_cm*_cm){
      var cd=Math.sqrt(cd2)||1,ca=Math.atan2(p.y-co.y,p.x-co.x);
      var cpull=150+260*(1-cd/_cm);
      co.x+=Math.cos(ca)*cpull*dt;co.y+=Math.sin(ca)*cpull*dt;
      cd2=dist2(p.x,p.y,co.x,co.y);
    }
    if(cd2<14*14){
      G.coinDrops.splice(cdi,1);
      var _cv=Math.round(G.coinBoost||1);G.coins+=_cv;
      addText(p.x,p.y-14,'+'+_cv+'金','#ffd84d',8);
      beep(1180,.04,'square',.012);
    }
  }

  // 掉落
  for(var di=G.drops.length-1;di>=0;di--){
    var dp=G.drops[di];dp.age+=dt;
    var dd=dist2(p.x,p.y,dp.x,dp.y);
    if(dp.age>.2&&dd<p.magnet*p.magnet){
      var dd2=Math.sqrt(dd)||1,da=Math.atan2(p.y-dp.y,p.x-dp.x);
      var dpull=140+240*(1-dd2/p.magnet);
      dp.x+=Math.cos(da)*dpull*dt;dp.y+=Math.sin(da)*dpull*dt;
      dd=dist2(p.x,p.y,dp.x,dp.y);
    }
    if(dd<15*15){
      if(dp.type==='heal'){p.hp=Math.min(p.maxHp,p.hp+15);addText(p.x,p.y-14,'+15 HP','#7cfc9a',9);}
      else{
        var gain=Math.min(42,14+G.level*1.6);
        p.hp=Math.min(p.maxHp,p.hp+25);
        addText(p.x,p.y-16,'宝箱！+'+gain+'经验 +25HP','#ffd84d',10);
        burst(dp.x,dp.y,'#ffd84d',16,80);beep(1040,.15,'triangle',.05);
        if(gainXp(gain))return;
      }
      G.drops.splice(di,1);
    }
  }

  // 特效
  for(var fi=G.fx.length-1;fi>=0;fi--){var f=G.fx[fi];f.life-=dt;if(f.life<=0)G.fx.splice(fi,1);}
  for(var pi=G.parts.length-1;pi>=0;pi--){var pt=G.parts[pi];
    pt.x+=pt.vx*dt;pt.y+=pt.vy*dt;pt.vx*=.92;pt.vy*=.92;pt.life-=dt;
    if(pt.life<=0)G.parts.splice(pi,1);}
  for(var ti=G.texts.length-1;ti>=0;ti--){var tx=G.texts[ti];
    tx.x+=(tx.vx||0)*dt;tx.vx*=.9;tx.pop=(tx.pop||0)+dt;
    tx.y-=22*dt;tx.life-=dt;
    if(tx.life<=0)G.texts.splice(ti,1);}

  G.cam.x=clamp(p.x-W/2,0,WORLD_W-W);
  G.cam.y=clamp(p.y-H/2,0,WORLD_H-H);
  if(G.shake>0)G.shake-=dt*20;

  if(!G.endless&&G.time>=180&&!G.winShown){G.winShown=true;endGame(true,'撑到下课铃！');return;}
  updateHUD();
}

/* ============ 渲染 ============ */
/* =====================================================================
 * 场景美术：每个地图 = 预渲染地表/墙体/中景道具 + 逐帧光影/前景/环境动态
 * ===================================================================== */
function hashStr(s){var h=2166136261;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
function mkRnd(seed){var s=seed>>>0;return function(){s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};}
/* ---- 中景道具（全部代码绘制，像素化） ---- */
function propDesk(x,px,py,R){
  x.fillStyle='rgba(0,0,0,.20)';x.fillRect(px+2,py+33,46,4);
  x.fillStyle='#4a3524';x.fillRect(px+4,py+26,3,12);x.fillRect(px+37,py+26,3,12);
  x.fillStyle='#7a5230';x.fillRect(px,py,44,28);
  x.fillStyle='#a87446';x.fillRect(px+2,py+2,40,22);
  x.fillStyle='#c08a58';x.fillRect(px+2,py+2,40,2);
  x.fillStyle='#5a3a20';x.fillRect(px,py+26,44,3);
  if(R()<.65){x.fillStyle='#f2ead0';x.fillRect(px+6,py+6,13,10);x.fillStyle='#c77dff';x.fillRect(px+6,py+6,3,10);x.fillStyle='#8a7a55';x.fillRect(px+10,py+9,7,1);x.fillRect(px+10,py+12,6,1);}
  if(R()<.45){x.fillStyle='#ffd84d';x.fillRect(px+27,py+9,6,11);x.fillStyle='#d99a2b';x.fillRect(px+27,py+9,6,2);x.fillStyle='#2b2b3a';x.fillRect(px+29,py+7,2,2);}
  if(R()<.3){x.fillStyle='#ff8fa3';x.fillRect(px+18,py+14,8,5);}
}
function propChair(x,px,py){
  x.fillStyle='rgba(0,0,0,.18)';x.fillRect(px+1,py+19,19,3);
  x.fillStyle='#4a3524';x.fillRect(px+1,py+16,2,6);x.fillRect(px+15,py+16,2,6);
  x.fillStyle='#5a3d28';x.fillRect(px,py,18,17);
  x.fillStyle='#8a6038';x.fillRect(px+2,py+2,14,13);
  x.fillStyle='#a87446';x.fillRect(px+2,py+2,14,2);
}
function propShelf(x,px,py,R){
  x.fillStyle='rgba(0,0,0,.22)';x.fillRect(px+3,py+43,66,5);
  x.fillStyle='#4a3322';x.fillRect(px,py,64,48);
  x.fillStyle='#2a1c12';x.fillRect(px+3,py+4,58,18);x.fillRect(px+3,py+26,58,18);
  var cols=['#c77dff','#6ea8fe','#ff6b6b','#7cfc9a','#ffd84d','#f2ead0','#ff9bb0','#7ad1ff'];
  for(var row=0;row<2;row++){
    var bx=px+5;
    while(bx<px+57){var w=2+Math.floor(R()*3),hh=11+Math.floor(R()*6);
      x.fillStyle=cols[Math.floor(R()*cols.length)];x.fillRect(bx,py+4+row*22+(18-hh),w,hh);
      x.fillStyle='rgba(255,255,255,.25)';x.fillRect(bx,py+4+row*22+(18-hh),w,1);
      bx+=w+1;}
  }
  x.fillStyle='#6e4a2e';x.fillRect(px,py,64,3);x.fillRect(px,py+45,64,3);
}
function propTable(x,px,py,R){
  x.fillStyle='rgba(0,0,0,.20)';x.fillRect(px+3,py+29,74,4);
  x.fillStyle='#3a2a1e';x.fillRect(px+6,py+24,4,12);x.fillRect(px+62,py+24,4,12);
  x.fillStyle='#5a4030';x.fillRect(px,py,72,26);
  x.fillStyle='#7a5a40';x.fillRect(px+2,py+2,68,20);
  x.fillStyle='#8f6c4c';x.fillRect(px+2,py+2,68,2);
  // 台灯
  x.fillStyle='#2b2b3a';x.fillRect(px+32,py+8,8,3);
  x.fillStyle='#7cfc9a';x.fillRect(px+30,py+4,12,5);x.fillStyle='#d8ffe0';x.fillRect(px+32,py+5,8,2);
  x.fillStyle='rgba(124,252,154,.16)';x.fillRect(px+20,py+10,32,12);
  if(R()<.7){x.fillStyle='#f2ead0';x.fillRect(px+8,py+8,12,9);x.fillStyle='#ff6b6b';x.fillRect(px+8,py+8,3,9);}
  if(R()<.6){x.fillStyle='#6ea8fe';x.fillRect(px+50,py+9,11,8);x.fillStyle='#f2ead0';x.fillRect(px+52,py+10,7,6);}
}
function propCanteenTable(x,px,py,R){
  x.fillStyle='rgba(0,0,0,.22)';x.fillRect(px+3,py+33,98,5);
  x.fillStyle='#5a3a28';x.fillRect(px+8,py+26,4,14);x.fillRect(px+84,py+26,4,14);
  x.fillStyle='#8a5a34';x.fillRect(px,py,96,28);
  x.fillStyle='#c08a58';x.fillRect(px+2,py+2,92,22);
  x.fillStyle='#d9a878';x.fillRect(px+2,py+2,92,2);
  // 餐盘
  for(var i=0;i<3;i++){
    var tx2=px+8+i*28;
    x.fillStyle='#c9d2e8';x.fillRect(tx2,py+6,20,14);x.fillStyle='#8fa0bb';x.fillRect(tx2+1,py+18,18,2);
    x.fillStyle=['#ff6b6b','#ffd84d','#7cfc9a'][i%3];x.fillRect(tx2+3,py+8,7,6);
    x.fillStyle='#f2ead0';x.fillRect(tx2+12,py+9,5,5);
  }
  // 长凳
  x.fillStyle='#6e4526';x.fillRect(px+4,py-10,88,7);x.fillRect(px+4,py+32,88,7);
  x.fillStyle='#8a5a34';x.fillRect(px+6,py-8,84,3);x.fillRect(px+6,py+34,84,3);
}
function propPot(x,px,py){
  x.fillStyle='rgba(0,0,0,.22)';x.fillRect(px+2,py+21,32,4);
  x.fillStyle='#4a5568';x.fillRect(px,py,32,26);
  x.fillStyle='#7a869c';x.fillRect(px+2,py+2,28,6);
  x.fillStyle='#ff8a3d';x.fillRect(px+4,py+6,24,6);
  x.fillStyle='#ffd84d';x.fillRect(px+8,py+8,6,3);x.fillRect(px+18,py+9,5,2);
  x.fillStyle='#2b2b3a';x.fillRect(px-2,py+10,3,6);x.fillRect(px+31,py+10,3,6);
}
