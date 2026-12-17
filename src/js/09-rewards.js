function damageEnemy(e,dmg,crit,kx,ky,col,elem){
  if(e.dead)return;
  dmg*=actionMul8('dmg');
  var mult=1;
  if(e.charge>0)mult*=1.18;
  if(e.marked>0)mult*=1.12;
  dmg*=mult;if(crit&&hasStyle8("precision"))dmg*=1.22;
  if(!e.boss){
    if(G.comboMul>0)dmg*=1+Math.min(100,G.combo||0)*G.comboMul;
    if(G.execPct&&e.hp<e.maxHp*G.execPct){killEnemy(e);return;}
  }
  if(hasStyle8("pressure")&&G.player.hp<G.player.maxHp*.35)dmg*=1.18;
  if(G.rageMul>0&&G.player.hp<G.player.maxHp*.35)dmg*=1+G.rageMul;
  if(G.bossMul>0&&e.boss)dmg*=1+G.bossMul;
  if(G.elemMul>1&&elem)dmg*=G.elemMul;
  e.hp-=dmg;e.hit=.08;
  if(kx){e.kx+=kx;e.ky+=ky;}
  addText(e.x+(Math.random()-.5)*6,e.y-e.r-3,Math.round(dmg)+(crit?'!':''),crit?'#ffd84d':'#fff',crit?10:7);
  hitFx(e.x,e.y,col||(crit?'#ffd84d':TYPES[e.kind].color),crit);
  if(crit)G.shake=Math.max(G.shake,1.8);
  applyElement(e,elem,dmg);
  if(e.hp<=0)killEnemy(e);
}
function killEnemy(e){
  if(e.dead)return;
  actionKill8(e);e.dead=true;G.kills++;laterEliteDrop8(e);deadArt8(e);
  if(hasStyle8('pressure')&&G.player.hp<G.player.maxHp*.35&&G.kills%4===0)G.player.hp=Math.min(G.player.maxHp,G.player.hp+2);
  if(e.boss)record9('boss_kill',{kind:e.kind,time:G.time});
  if(e.boss)G.campusBosses=(G.campusBosses||0)+1;
  var tallies8=G.report8Tallies||(G.report8Tallies={});
  if(e.boss)tallies8.bosses=(tallies8.bosses||0)+1;
  else if(e.elite)tallies8.elites=(tallies8.elites||0)+1;
  questAdd('kill',1);
  G.combo=(G.combo||0)+1;G.comboT=2.2;
  G.bestCombo=Math.max(G.bestCombo||0,G.combo);
  stats.maxCombo=Math.max(stats.maxCombo||0,G.combo);
  if(e.boss)stats.bosses=(stats.bosses||0)+1;
  if(G.combo%15===0){
    var cp=G.player;cp.hp=Math.min(cp.maxHp,cp.hp+2);G.coins+=1;
    banner('连杀 x'+G.combo+'　+2HP',"#ffd84d");beep(880,.09,'square',.05);
  }
  burst(e.x,e.y,e.elite?'#ffd84d':TYPES[e.kind].color,e.elite?22:7,e.elite?90:55);
  G.fx.push({kind:'ring',x:e.x,y:e.y,r:e.r*.6,maxR:e.r*(e.elite?4.2:3),life:.3,max:.3,
    color:e.elite?'#ffd84d':TYPES[e.kind].color,w:e.elite?3:2});
  if(e.elite||e.boss)requestImpact9(e.boss?.075:.045);
  for(var i=0;i<e.xp;i++)G.gems.push({x:e.x+(Math.random()-.5)*8,y:e.y+(Math.random()-.5)*8,v:1,age:0});
  var coinBase=e.boss?15:(e.elite?3:(Math.random()<.1?1:0));
  var coinN=Math.round(coinBase*(G.coinMul||1));
  for(var ci=0;ci<coinN;ci++)G.coinDrops.push({x:e.x+(Math.random()-.5)*10,y:e.y+(Math.random()-.5)*10,age:0});
  var chestChance=.015+G.luck+(e.elite?.5:0);
  if(Math.random()<chestChance)G.drops.push({x:e.x,y:e.y,type:'chest',age:0});
  else if(Math.random()<.05)G.drops.push({x:e.x,y:e.y,type:'heal',age:0});
  if(G.lifesteal>0){var p=G.player;p.hp=Math.min(p.maxHp,p.hp+G.lifesteal);}
  if(e.boss){
    G.boss=null;G.player.hp=Math.min(G.player.maxHp,G.player.hp+30);
    banner('击败 '+TYPES[e.kind].name+' · 回复 30','#7cfc9a');
    beep(990,.25,'triangle',.06);
  }
}

function settleCredit(){
  if(G.creditAdded)return;G.creditAdded=true;
  G.creditGain=Math.floor(G.kills/8+G.time/15);
  G.creditGain+=(G.eventBonusCredit8||0);
  meta.credit+=G.creditGain;saveMeta();
  coins+=G.coins;saveCoins();updateCoinMenu();
  stats.kills+=G.kills;stats.credits+=G.creditGain;stats.runs++;
  stats.earned=(stats.earned||0)+G.coins;saveStats();updateLifeStats();
  questAdd('coin',G.coins);
  checkAchievements(false);
}
function endGame(win,title){
  if(G.state==='ending'||G.state==='win'||G.state==='over')return;
  // 先播放胜利 / 倒地动画，再弹结算面板
  clearShots();if(G.boss)G.boss.wind=null;
  clearAction8();
  if(!win)record9('player_death',{time:G.time,level:G.level,kills:G.kills,enemies:G.enemies.length,weapons:G.weapons.map(function(w){return w.id;}),lastX:G.lastEx,lastY:G.lastEy});
  G.state='ending';G.endT=win?1.7:1.4;G.endWin=win;G.endTitle=title;
  if(win){G.winT=1;fireConfetti(true);beep(660,.4,'triangle',.06);}
  else{G.player.hp=0;G.shake=10;beep(160,.4,'sawtooth',.06);}
  banner(win?'通关！早八人永不认输':'挂科了…',win?'#ffd84d':'#ff6b7a');
}
/* 结算动画期间只推进特效，不推进战斗逻辑 */
function tickFxOnly(dt){
  var i,f,q,t;
  for(i=G.fx.length-1;i>=0;i--){f=G.fx[i];f.life-=dt;if(f.life<=0)G.fx.splice(i,1);}
  for(i=G.parts.length-1;i>=0;i--){q=G.parts[i];q.life-=dt;q.x+=(q.vx||0)*dt;q.y+=(q.vy||0)*dt;if(q.life<=0)retireFx8(G.parts,i);}
  for(i=G.texts.length-1;i>=0;i--){t=G.texts[i];t.life-=dt;t.y-=14*dt;if(t.life<=0)G.texts.splice(i,1);}
  if(G.shake>0)G.shake=Math.max(0,G.shake-dt*22);
  if(G.banner){G.banner.life-=dt;if(G.banner.life<=0)G.banner=null;}
  if(G.evB){G.evB.life-=dt;if(G.evB.life<=0)G.evB=null;}
}
function finishGame(win,title){  settleCredit();
  blessPick=null;blessDraft=null;saveBlessPick();
  G.state=win?'win':'over';
  if(win&&!G.winCounted){G.winCounted=true;stats.wins++;saveStats();updateLifeStats();}
  rewardsCampus8(win);semesterReward8(win);epilogue8(win);campusResult8();
  var sec=Math.max(0,Math.floor(G.time));
  if(sec>best){best=sec;try{localStorage.setItem('zaoba_cheat_best',String(best));}catch(e){}}
  addRank({runId:G.runId9,endless:!!G.endless,t:sec,lv:G.level,kills:G.kills,char:charId,date:todayStr(),daily:!!G.daily});
  if(G.daily){
    if(dailyData.date!==todayStr())dailyData={date:todayStr(),best:0,claimed:false};
    if(sec>(dailyData.best||0))dailyData.best=sec;
    if(win&&!dailyData.claimed){
      dailyData.claimed=true;
      coins+=300;meta.credit+=30;saveCoins();saveMeta();updateCoinMenu();
      toast('每日挑战首通：+300 金币 +30 学分','📅');fireConfetti(true);
    }
    saveDaily();updateDailySummary();
  }
  $('bestOver').textContent=best;
  $('overTitle').textContent=title;
  var score=sec+G.kills*0.6+G.level*8+(win?60:0);
  var grade=score>=260?'S':(score>=190?'A':(score>=130?'B':'C'));
  var rk=$('overRank'); if(rk){ rk.textContent=grade; rk.className='res-rank'+(grade==='B'?' gB':(grade==='C'?' gC':'')); }
  var sub=$('overSub'); if(sub){ sub.textContent=curMap().name+' · '+((CHARS.filter(function(c){return c.id===charId;})[0]||{}).name||'卷王'); }
  $('overStats').innerHTML=
    '<div class="res-cell"><em>存活</em><b>'+fmtTime(sec)+'</b></div>'+
    '<div class="res-cell"><em>击杀</em><b>'+G.kills+'</b></div>'+
    '<div class="res-cell"><em>等级</em><b>LV.'+G.level+'</b></div>'+
    '<div class="res-cell"><em>最高连杀</em><b>'+(G.bestCombo||0)+'</b></div>'+
    '<div class="res-cell"><em>学分</em><b>+'+G.creditGain+'</b></div>'+
    '<div class="res-cell"><em>金币</em><b style="color:#ffd84d">+'+G.coins+'</b></div>';
  $('endlessBtn').classList.toggle('hidden',!win);
  $('over').classList.remove('hidden');$('hud').classList.add('hidden');
  G.share={sec:sec,kills:G.kills,lv:G.level,grade:grade,map:curMap().name,char:((CHARS.filter(function(c){return c.id===charId;})[0]||{}).name||'卷王'),coins:G.coins,credit:G.creditGain,best:best,win:!!win};
  writeReport8();
  beep(win?660:160,.4,win?'triangle':'sawtooth',.06);
}
