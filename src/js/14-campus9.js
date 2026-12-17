/* v9: local campaign, checkpoints and interactive campus. No remote services. */
var LESSONS9=[];
var lessonNames9=[['早八危机','迟到大逃亡','正确座位','点名突围','期末点名'],['借书风波','安静自习','归还禁书','管理员巡查','禁书之夜'],['抢饭行动','限量套餐','餐盘回收','后厨突围','打饭决战']];
var lessonKinds9=[['collect','patrol','hold','elite','boss'],['hold','quiet','collect','elite','boss'],['collect','delivery','patrol','elite','boss']];
for(var ch9=0;ch9<3;ch9++)for(var st9=0;st9<5;st9++)LESSONS9.push({id:ch9*5+st9,map:['teach','lib','canteen'][ch9],name:lessonNames9[ch9][st9],code:(ch9+1)+'-'+(st9+1),kind:lessonKinds9[ch9][st9],duration:[180,240,240,300,360][st9],goal:[5,4,3,3,1][st9]});
var SAVE9='zaoba_cheat_checkpoint_v9',PROGRESS9='zaoba_cheat_lessons_v9',OPTIONS9='zaoba_cheat_options_v9',pendingLesson9=null;
function read9(key,fallback){try{return JSON.parse(localStorage.getItem(key))||fallback;}catch(e){return fallback;}}
var progress9=read9(PROGRESS9,{}),options9=Object.assign({numbers:true,shake:true,effects:true},read9(OPTIONS9,{}));
var randomOriginal9=Math.random;
Math.random=function(){if(!G||!G.rng9)return randomOriginal9();G.rng9=(Math.imul(G.rng9,1664525)+1013904223)>>>0;return G.rng9/4294967296;};
var telemetry10=read9('zaoba_cheat_analytics_v9',[]).slice(-500),telemetryJob10=false;
var analyticsTransport10=null;
function flushTelemetry10(){try{localStorage.setItem('zaoba_cheat_analytics_v9',JSON.stringify(telemetry10));}catch(e){}telemetryJob10=false;}
function record9(type,data){
 var row={at:Date.now(),type:type,data:data||{}};telemetry10.push(row);if(telemetry10.length>500)telemetry10.shift();
 if(analyticsTransport10)try{analyticsTransport10(row);}catch(e){}
 if(!telemetryJob10){telemetryJob10=true;setTimeout(flushTelemetry10,1000);}
}
window.addEventListener('pagehide',flushTelemetry10);
record9('session_start');
function lessonUnlocked9(i){return i===0||!!progress9[i-1];}
function nextLesson9(){for(var i=0;i<15;i++)if(!progress9[i])return i;return 14;}
function safeSpot9(x,y){var pt={x:x,y:y};resolveSolids(pt,12);return pt;}
function setupLesson9(){
 if(pendingLesson9===null)return;
 var def=LESSONS9[pendingLesson9];G.lesson9=Object.assign({},def,{done:0,work:0,next:10,points:[],eliteKills:0,bossKills:0});
 var s=G.lesson9,p=G.player;
 for(var i=0;i<def.goal;i++){var a=i*6.283/def.goal;s.points.push(Object.assign(safeSpot9(clamp(p.x+Math.cos(a)*135,40,WORLD_W-40),clamp(p.y+Math.sin(a)*135,40,WORLD_H-40)),{done:false}));}
 banner(def.code+' '+def.name+' · '+lessonGoalText9(), '#ffe2a0');
}
function lessonGoalText9(){
 var s=G&&G.lesson9;if(!s)return '';
 var names={collect:'收集散落物',patrol:'抵达路线点',hold:'守住自习位',quiet:'静止自习（移动会中断）',delivery:'取餐后送至下一站',elite:'击败精英',boss:'击败章节首领'};
 return names[s.kind]+' '+s.done+' / '+s.goal;
}
function tickLesson9(dt){
 var s=G.lesson9;if(!s||G.endless)return;
 if(s.kind==='elite')s.done=Math.min(s.goal,s.eliteKills);
 else if(s.kind==='boss')s.done=Math.min(s.goal,s.bossKills);
 else{
  var point=s.points[s.done];
  if(point){var near=dist2(G.player.x,G.player.y,point.x,point.y)<(s.kind==='hold'||s.kind==='quiet'?48:24)**2;
   var dwell=s.kind==='quiet'?12:s.kind==='hold'?8:s.kind==='delivery'?2:0;
   if(near&&!(s.kind==='quiet'&&G.player.moving)){s.work+=dt;if(s.work>=dwell){point.done=true;s.done++;s.work=0;actionEnergy8(8);gainXp(3);beep(880,.07,'triangle',.025);}}
   else if(s.kind==='quiet')s.work=0;
  }
 }
 if(s.kind==='elite'&&G.time>=s.next&&s.done<s.goal){
  var alive=G.enemies.filter(function(e){return !e.dead&&e.elite&&!e.boss;}).length;
  if(alive<2)spawnEnemy(G.map.elites[0],true);s.next=G.time+38;
 }
 var el=$('lessonGoal9');if(el)el.textContent=s.code+' '+lessonGoalText9()+(s.work>0?' · '+Math.floor(s.work)+'s':'');
}
function lessonVerdict9(){var s=G.lesson9;return [s.done>=s.goal,s.done>=s.goal?'课程通过！':'课程未通过 · '+lessonGoalText9()];}
var killBase9=killEnemy;
killEnemy=function(e){var alive=!e.dead;killBase9(e);if(alive&&[50,100,200,500,1000].includes(G.combo)){var n=[50,100,200,500,1000].indexOf(G.combo);G.comboHonors9=G.comboHonors9||{};if(!G.comboHonors9[G.combo]){G.comboHonors9[G.combo]=true;actionBuff8('combo-burst9',6,{rate:1.15});banner(['状态不错','全班震惊','卷王降临','校长来了也没用','申请提前毕业'][n]+' · 6 秒攻速爆发','#ffe0a0');}}if(alive&&G.lesson9){if(e.boss)G.lesson9.bossKills++;else if(e.elite)G.lesson9.eliteKills++;}};
var runSeed10=Number(new URLSearchParams(location.search).get('seed'))>>>0;
var startBase9=startGame;
startGame=function(){if(pendingDaily||pendingWeekly8||(pendingLesson9!==null&&LESSONS9[pendingLesson9].map!==mapId))pendingLesson9=null;if(runSeed10&&G)G.rng9=runSeed10;startBase9();if(G.state!=='playing'&&G.state!=='levelup')return;G.seed10=runSeed10||G.rng9;G.weaponSchema22=1;G.runId9=Date.now().toString(36)+'-'+randomOriginal9().toString(36).slice(2);setupLesson9();record9('lesson_start',{lesson:pendingLesson9,seed:G.seed10,char:charId});$('lessonGoal9').textContent=lessonGoalText9();record9('start',{lesson:pendingLesson9,char:charId});saveCheckpoint9();};
var mapUnlockBase9=isMapUnlocked;
isMapUnlocked=function(m){return (pendingLesson9!==null&&m.id===LESSONS9[pendingLesson9].map)||mapUnlockBase9(m);};
function beginLesson9(id){pendingLesson9=id;mapId=LESSONS9[id].map;pendingDaily=false;pendingWeekly8=false;startGame();$('lessons9').classList.add('hidden');}
function serialize9(k,v){if(k==='cloudSubmitPromise23'||k==='cloudContinuePromise23')return undefined;if(v instanceof Set)return {__set9:Array.from(v)};if(k==='map'&&v&&v.id)return {id:v.id};if(k==='ev'&&v&&v.id)return {id:v.id};return v;}
function saveCheckpoint9(){
 flushQuests10();
 if(!G||!['playing','paused','levelup','campus8'].includes(G.state))return false;
 try{localStorage.setItem(SAVE9,JSON.stringify({version:1,charId:charId,courseId:courseId,enemySeq:enemySeq,state:G},serialize9));return true;}catch(e){return false;}
}
function restoreCheckpoint9(){
 var snap=read9(SAVE9,null);if(!snap||snap.version!==1||!snap.state||!snap.state.player||!snap.state.map||!Array.isArray(snap.state.enemies)||!Array.isArray(snap.state.weapons)||!Number.isFinite(snap.state.time)){toast('存档不可用，原有养成仍保留','save');return;}
 var g=JSON.parse(JSON.stringify(snap.state),function(k,v){return v&&v.__set9?new Set(v.__set9):v;});
 var m=MAPS.find(function(m){return m.id===g.map.id;});if(!m)return;
 charId=snap.charId;courseId=snap.courseId;mapId=m.id;G=g;G.map=m;enemySeq=snap.enemySeq;
 if(G.weaponSchema22!==1){G.weapons.forEach(function(w){w.lv=Math.min(5,1+Math.ceil((Math.max(1,w.lv)-1)/4));w.capped9=w.lv===5;});G.weaponSchema22=1;G.draftChoices9=null;}
 pendingLesson9=g.lesson9?g.lesson9.id:null;
 var resume=g.state;draftKeySelect=null;lastDraftAt=-Infinity;joyEnd();keys.clear();
 var savedRng9=G.rng9;mapCanvas(m);G.rng9=savedRng9;G.boss=G.boss?G.enemies.find(function(e){return e.id===G.boss.id;})||null:null;
 var events=G.campusEvents8;
 if(events&&events.live){events.live.ev=CAMPUS_EVENTS_V8.find(function(e){return e.id===events.live.ev.id;});events.current=events.history[events.history.length-1];}
 ['over','pauseMenu','levelup','campusChoice8','menu','lessons9','ecSheet'].forEach(function(id){$(id).classList.add('hidden');});$('hud').classList.remove('hidden');lobbyBgStop();renderWeapons();G.state='playing';
 if(resume==='levelup')openLevelUp();
 else if(resume==='campus8'&&events.live&&events.live.ev)events.live.ev.run();
 updateHUD();record9('resume',{run:G.runId9});
}
// Invalidate a combat snapshot before any settlement writes: no replayed rewards.
var settleBase9=settleCredit;
settleCredit=function(){flushQuests10();try{localStorage.removeItem(SAVE9);}catch(e){}settleBase9();};
var finishBase9=finishGame;
finishGame=function(win,title){
 if(G.resultWritten9)return;G.resultWritten9=true;finishBase9(win,title);
 record9('run_end',{win:win,duration:G.time,lesson:G.lesson9?G.lesson9.id:null,grade:G.share&&G.share.grade,seed:G.seed10});
 var s=G.lesson9,stars=win?1+(G.player.hp>=G.player.maxHp*.4?1:0)+(s&&s.done>=s.goal&&G.player.hp>=G.player.maxHp*.7?1:0):0;
 if(s&&win){var first=!progress9[s.id];progress9[s.id]=Math.max(progress9[s.id]||0,stars);try{localStorage.setItem(PROGRESS9,JSON.stringify(progress9));}catch(e){}
  if(first){coins+=70+s.id*10;meta.credit+=5;saveCoins();saveMeta();}}
 $('nextLesson9').classList.toggle('hidden',!win||!s||s.id>=14);
 $('nextLesson9').onclick=function(){beginLesson9(s.id+1);};
 $('resultGuide9').textContent=(s?s.code+' '+s.name+' · ':'')+(win?(s?'课程通过 '+ '★'.repeat(stars)+' · 首通奖励与进度已保存':'快速割草通关 · 可开启无尽模式'):'距下课还差 '+fmtTime(Math.max(0,(s?s.duration:180)-G.time))+' · 建议搭配控制技能、用冲刺避开预警');
 $('restartBtn2').textContent=win?'重玩本关':'重新挑战';$('endlessBtn').textContent='开启无尽模式 →';
 record9('finish',{win:win,time:G.time,lesson:s?s.id:null,weapons:G.weapons.map(function(w){return w.id;})});
};
var endlessBase9=continueEndless;
continueEndless=function(){endlessBase9();G.resultWritten9=false;saveCheckpoint9();};
function showLessons9(){
 closePanels();var wrap=$('lessons9');wrap.classList.remove('hidden');
 $('lessonList9').innerHTML=LESSONS9.map(function(d){return '<button type="button" data-lesson="'+d.id+'" '+(lessonUnlocked9(d.id)?'':'disabled')+'><span>'+d.code+' · '+(progress9[d.id]?'★'.repeat(progress9[d.id]):lessonUnlocked9(d.id)?'可挑战':'待解锁')+'</span><b>'+d.name+'</b><small>'+fmtTime(d.duration)+' · '+({collect:'收集探索',patrol:'路线突围',hold:'区域防守',quiet:'静止自习',delivery:'取餐配送',elite:'精英讨伐',boss:'首领决战'}[d.kind])+'</small></button>';}).join('');
 wrap.querySelectorAll('[data-lesson]').forEach(function(b){b.onclick=function(){beginLesson9(+b.dataset.lesson);};});
}
function syncCampus9(){
 var snap=read9(SAVE9,null),card=$('resumeCard9');if(!card)return;
 card.hidden=!snap||snap.version!==1;
 if(snap&&snap.state){var g=snap.state;$('resumeInfo9').textContent=(g.lesson9?g.lesson9.code+' '+g.lesson9.name:'快速割草')+' · '+fmtTime(g.time)+' · Lv.'+g.level+' · 生命 '+Math.ceil(g.player.hp/g.player.maxHp*100)+'%';}
 $('ecMore').classList.toggle('hasCourse10',true);$('ecMore').dataset.notice=snap?'可继续':'主线课';
}
function installCampus9(){
 var resumeNodes10=document.createElement('div');resumeNodes10.innerHTML='<div id="resumeCard9" hidden><b>上次未完成的课程</b><small id="resumeInfo9"></small><button id="resumeRun9">继续上次战斗</button><button id="discardRun9">放弃本局</button></div><button id="campaignStart9" type="button">主线课程表</button>';
 $('ecMoreSet').appendChild(resumeNodes10);
 var panel=document.createElement('div');panel.id='lessons9';panel.className='overlay hidden';panel.innerHTML='<article class="lessonsShell9"><header><div><small>COURSE SELECTION</small><h2>校园课程表</h2></div><button id="closeLessons9">返回校园</button></header><p>依次完成前三章课程；完成目标并坚持到下课。</p><div id="lessonList9"></div></article>'; $('stage').appendChild(panel);SUB_PANELS.push('lessons9','settings9');
 var settings=document.createElement('div');settings.id='settings9';settings.className='overlay hidden';settings.innerHTML='<article class="settingsShell9"><h2>战斗显示设置</h2><label><input type="checkbox" id="numbers9"> 显示伤害数字</label><label><input type="checkbox" id="shake9"> 屏幕震动</label><label><input type="checkbox" id="effects9"> 完整命中特效</label><button id="closeSettings9">返回</button></article>';$('stage').appendChild(settings);
 ['numbers','shake','effects'].forEach(function(k){$(k+'9').checked=options9[k];$(k+'9').onchange=function(){options9[k]=this.checked;try{localStorage.setItem(OPTIONS9,JSON.stringify(options9));}catch(e){}};});
 var goal=document.createElement('div');goal.id='lessonGoal9';$('hud').appendChild(goal);
 var next=document.createElement('button');next.id='nextLesson9';next.className='btn hidden';next.textContent='进入下一关 →';document.querySelector('.report-actions8').prepend(next);
 var guide=document.createElement('p');guide.id='resultGuide9';document.querySelector('.report-actions8').before(guide);
 var pauseSave=document.createElement('button');pauseSave.className='btn';pauseSave.id='saveExit9';pauseSave.textContent='保存并退出';pauseSave.onclick=function(){if(saveCheckpoint9()){goLobby();syncCampus9();}else toast('保存失败，请检查浏览器存储空间','save');};document.querySelector('.pause-actions').appendChild(pauseSave);
 var pauseSet=document.createElement('button');pauseSet.className='btn ghost';pauseSet.id='pauseSettings9';pauseSet.textContent='显示设置';pauseSet.onclick=function(){$('settings9').classList.remove('hidden');};document.querySelector('.pause-actions').appendChild(pauseSet);
 $('lobbyPauseBtn').classList.add('hidden');
 $('closeSettings9').onclick=function(){$('settings9').classList.add('hidden');};
 $('campaignStart9').onclick=showLessons9;
 $('closeLessons9').onclick=function(){panel.classList.add('hidden');};$('resumeRun9').onclick=restoreCheckpoint9;
 $('discardRun9').onclick=function(){localStorage.removeItem(SAVE9);syncCampus9();};
 document.addEventListener('click',function(e){var b=e.target.closest('button');if(b){record9('button',{id:b.id});if(b.id==='shareCardBtn')record9('share_open',{seed:G&&G.seed10});if(b.id==='restartBtn1'||b.id==='restartBtn2')record9('retry',{seed:G&&G.seed10});}});
 var checkpointPending10=false;
 setInterval(function(){if(G&&G.state==='menu'){syncCampus9();flushQuests10();return;}if(checkpointPending10)return;
  checkpointPending10=true;var run=G;
  var job=function(){checkpointPending10=false;if(G===run)saveCheckpoint9();};
  if(window.requestIdleCallback)requestIdleCallback(job,{timeout:1500});else setTimeout(job,0);
 },5000);
 window.addEventListener('pagehide',saveCheckpoint9);document.addEventListener('visibilitychange',function(){if(document.hidden)saveCheckpoint9();});

 // New course/checkpoint tools live in More; the original home remains unchanged.
 var moreGrid=document.querySelector('#ecMoreSet .ec-dirgrid');
 var courseEntry=$('campaignStart9');courseEntry.innerHTML='<i>'+ecPic('map_teach')+'</i><b>主线课程表</b><small>前三章 · 15 堂课</small>';moreGrid.prepend(courseEntry);
 var resume=$('resumeCard9');resume.classList.add('legacyResume9');$('ecMoreSet').prepend(resume);
 $('quickStart').onclick=function(){this.blur();pendingLesson9=null;pendingDaily=false;startGame();};
 var pausePaper11=document.createElement('article');pausePaper11.className='pausePaper11';var pauseMenu11=$('pauseMenu');while(pauseMenu11.firstChild)pausePaper11.appendChild(pauseMenu11.firstChild);pauseMenu11.appendChild(pausePaper11);
 record9('visit');syncCampus9();
}
var hudBase9=updateHUD;updateHUD=function(){hudBase9();if(!options9.shake)G.shake=0;if($('lessonGoal9')){$('lessonGoal9').hidden=!G.lesson9||G.endless;}};
var textBase9=addText;addText=function(x,y,txt,col,size){if(!options9.numbers&&/^\d+[!]?$/.test(String(txt)))return;textBase9(x,y,txt,col,size);};
var hitBase9=hitFx;hitFx=function(x,y,col,crit){if(options9.effects)hitBase9(x,y,col,crit);else if(crit)spark(x,y,col,2,60);};
var renderBase9=render;
render=function(){if(G&&!options9.shake)G.shake=0;renderBase9();if(!G||!G.lesson9||G.endless||G.state==='menu')return;
 var s=G.lesson9,q=s.points[s.done];if(!q)return;
 var x=q.x-G.cam.x,y=q.y-G.cam.y;ctx.save();ctx.strokeStyle='#b6f4d6';ctx.lineWidth=2;ctx.setLineDash([5,4]);ctx.beginPath();ctx.ellipse(x,y,24,12,0,0,6.283);ctx.stroke();ctx.setLineDash([]);ctx.drawImage(iconCanvas(s.kind==='delivery'?'hp':'quest'),x-10,y-29,20,20);ctx.fillStyle='#fff0c2';ctx.font='11px sans-serif';ctx.textAlign='center';ctx.fillText('目标 '+(s.done+1),x,y-35);ctx.restore();};

function overlimitFx9(w){
 var p=G.player,col=WEAPONS[w.id].color||'#ffdc8d';
 for(var i=0;i<3;i++)G.fx.push({kind:'ring',x:p.x,y:p.y,r:8+i*12,maxR:72+i*28,life:.7+i*.1,max:.7+i*.1,color:i===1?'#fff1c4':col,w:3});
 for(var i=0;i<12;i++){var a=i*6.283/12;G.fx.push({kind:'impact9',x:p.x+Math.cos(a)*45,y:p.y+Math.sin(a)*45,a:a,life:.65,max:.65,color:col,crit:true});}
 burst(p.x,p.y,col,30,140);banner(WEAPONS[w.id].name+' · 极限解放 / 已达最终等级','#ffe1a0');beep(1320,.2,'triangle',.04);
}
var weaponsBase9=renderWeapons;renderWeapons=function(){weaponsBase9();if(!G)return;G.weapons.forEach(function(w,i){if(w.capped9||w.lv>WEAPONS[w.id].max){var el=$('weaponBar').children[i];if(el){el.classList.add('capped9');el.title+=' · 最终等级';}}});};
var renderMission9=render;
render=function(){renderMission9();if(!G||G.state==='menu'||!options9.effects)return;
 var capped=G.weapons.filter(function(w){return w.capped9||w.lv>WEAPONS[w.id].max;});
 if(!capped.length)return;ctx.save();var p=G.player,px=p.x-G.cam.x,py=p.y-G.cam.y;
 capped.forEach(function(w,i){var a=G.time*(1.1+i*.1)+i*6.283/capped.length,r=22+i*3;ctx.strokeStyle=WEAPONS[w.id].color;ctx.lineWidth=2;ctx.globalAlpha=.7;
 ctx.beginPath();ctx.ellipse(px,py+4,r,r*.45,a*.15,a,a+1.3);ctx.stroke();
 var x=px+Math.cos(a)*r,y=py+4+Math.sin(a)*r*.45;ctx.fillStyle='#fff2bc';ctx.fillRect(Math.round(x)-2,Math.round(y)-2,4,4);});ctx.restore();};
