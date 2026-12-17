function updateHUD(){
  syncActionHud8();
  if(!G)return;var p=G.player;
  $('hpbar').style.width=Math.max(0,p.hp/p.maxHp*100)+'%';
  $('xpbar').style.width=Math.min(100,G.xp/G.xpNext*100)+'%';
  $('timer').textContent=G.endless?'∞ '+fmtTime(G.time):fmtTime(Math.max(0,Math.ceil((G.lesson9?G.lesson9.duration:180)-G.time)));
  label8('wave','第 '+G.wave+' 波');miniHud8();
  $('lv').textContent=G.level;label8('kills','击杀 '+G.kills);
  var ch=$('coinHud');if(ch&&ch.dataset.n!==String(G.coins)){ch.dataset.n=G.coins;ch.innerHTML='<i class="coin-ico"></i>'+G.coins;}
  if(G.boss&&G.boss.hp>0){
    $('bosswrap').classList.remove('hidden');
    $('bossbar').style.width=Math.max(0,G.boss.hp/G.boss.maxHp*100)+'%';
    var bt=TYPES[G.boss.kind];
    var bl=$('bossName');
    if(bl)bl.textContent=(bt&&bt.name?bt.name:'期末周')+(G.boss.bossPhase?(' · 阶段'+(G.boss.bossPhase+1)):'');
  }
  else $('bosswrap').classList.add('hidden');
laterHUD8();
}

/* ============ 流程 ============ */
function startGame(){
  if(G&&G.state==='playing')return;
  document.querySelectorAll('.global-toast').forEach(function(el){el.remove();});
  draftKeySelect=null;lastDraftAt=-Infinity;charIdleStop();joyEnd();keys.clear();$('ecPicked').classList.remove('on');closePanels();
  newGame();
  blessPick=null;blessDraft=null;saveBlessPick();
  mapCanvas(G.map);
  G.cam.x=clamp(G.player.x-W/2,0,Math.max(0,WORLD_W-W));
  G.cam.y=clamp(G.player.y-H/2,0,Math.max(0,WORLD_H-H));
  for(var intro=0;intro<4;intro++)spawnEnemy(pickMapKind(),false,{a:[-.59,1.73,3.27,4.62][intro],d:[79,109,115,138][intro]});
  lobbyBgStop();
  if(G.course)banner(G.course.name+'  /  坚持 03:00','#ffdc41');
  if(G.daily)banner('每日挑战 · '+G.daily.name,'#ffd84d');
  if(G.weekly)banner('周考 · '+G.weekly.name,'#ffd84d');pendingWeekly8=false;
  pendingDaily=false;
  $('menu').classList.add('hidden');$('over').classList.add('hidden');
  $('pauseMenu').classList.add('hidden');$('levelup').classList.add('hidden');
  $('hud').classList.remove('hidden');
  try{if(AC&&AC.state==='suspended')AC.resume().catch(function(){});}catch(ignore){}
  if(G.pending>0)openLevelUp();
}
function renderPause(){
  if(!G)return;
  var ps=$('pauseStats');
  if(ps){
    var bt=G.blessing?(' · '+G.blessing.name):'';
    ps.textContent='存活 '+fmtTime(G.time)+' · 击杀 '+G.kills+' · 等级 '+G.level+bt;
  }
  var box=$('pauseSkills');if(!box)return;box.innerHTML='';
  var wg=document.createElement('div');wg.className='ps-group';wg.textContent='武器 / 技能';box.appendChild(wg);
  G.weapons.forEach(function(w){
    var evo=w.evolved&&EVO[w.id],def=WEAPONS[w.id],shotStats=weaponStats(w);
    var row=document.createElement('div');row.className='ps-chip'+(evo?' evo':'');
    row.innerHTML='<span class="ico">'+ecPic(evoIcon8(w))+'</span>'+
      '<span>'+evoTitle8(w)+'</span>'+
      '<span class="lv">等级 '+w.lv+(w.awakened?' · 觉醒':evo?' · 超武':'')+(shotStats.range?' · '+(w.id==='ruler'?'折返'+shotStats.turn+' / 总程':'射程')+shotStats.range:'')+'</span>';
    box.appendChild(row);
  });
  var pg=document.createElement('div');pg.className='ps-group';pg.textContent='被动天赋';box.appendChild(pg);
  var any=false;
  PASSIVES.forEach(function(p){
    var lv=G.pass[p.id]||0;if(lv<=0)return;any=true;
    var row=document.createElement('div');row.className='ps-chip ps-pass';
    row.innerHTML='<span class="ico">'+(ICONS[p.id]?ecPic(p.id):IC(p.ico))+'</span><span>'+p.name+'</span><span class="lv">等级 '+lv+(lv>p.max?' · 超限':'')+'</span>';
    box.appendChild(row);
  });
  if(!any){var empty=document.createElement('div');empty.className='ps-empty';
    empty.textContent='还没有被动天赋，升级时选择即可';box.appendChild(empty);}
}
function togglePause(){flushQuests10();joyEnd();keys.clear();
  if(G.state==='playing'){$('ecPicked').classList.remove('on');G.state='paused';renderPause();$('pauseMenu').classList.remove('hidden');}
  else if(G.state==='paused'){G.state='playing';$('pauseMenu').classList.add('hidden');}
}
$('startBtn').addEventListener('click',function(e){e.currentTarget.blur();startGame();});
$('rerollBless').addEventListener('click',function(e){e.currentTarget.blur();rollBlessings();});
var SUB_PANELS=['registrarArchive8','growth8','semester8','bonusPanel','ecSheet','savePanel','blessPickPanel','skinPanel','codexPanel','helpPanel','skillPanel','talent','questPanel','achPanel','chestPanel','rankPanel','lorePanel'];
function closePanels(){if(typeof CHARS!=='undefined'&&CHARS&&typeof MAPS!=='undefined'&&MAPS)ecSync();SUB_PANELS.forEach(function(id){var el=$(id);if(el)el.classList.add('hidden');});}
function openPanel(id){
  closePanels();
  if(id==='blessPickPanel'){if(!blessChoices.length)rollBlessings();else renderBlessings();}
  if(id==='skinPanel')renderSkins();
  if(id==='codexPanel')renderBlessShop();
  if(id==='skillPanel'){previewLevel=1;skillTab='weapon';skillNeedTop=true;renderSkillShop();}
  if(id==='questPanel'){questResetIfNew();renderQuests();updateQuestSummary();}
  if(id==='achPanel'){checkAchievements(true);renderAch();updateAchSummary();}
  if(id==='chestPanel'){updateChestSummary();}
  if(id==='rankPanel'){switchRankTab(rankTab);}
  if(id==='lorePanel'){renderChronicle();}
  $(id).classList.remove('hidden');$(id).scrollTop=0;
}
function openCharView(){
  $('ecCharPlay').textContent=pendingWeekly8?'开始周考':pendingDaily?'开始挑战':'开始上课';
  $('dailyRules').hidden=!pendingDaily&&!pendingWeekly8;
  if(pendingWeekly8)$('dailyRules').textContent=weeklySpec8().name+' · '+weeklySpec8().detail;
  if(pendingDaily)$('dailyRules').textContent=dailyMod().name+' · '+dailyMod().desc+' / 首通 +300 金币、30 学分';
  closePanels();
  $('titleView').classList.add('hidden');
  var mv=$('mapView'); if(mv) mv.classList.add('hidden');
  $('charView').classList.remove('hidden');
  updateCoinMenu();
  renderChars();
  renderMaps();
  charIdleStart();
  var cvv=$('charView'); if(cvv) cvv.scrollTop=0;
}
function openMapView(){
  closePanels();
  $('titleView').classList.add('hidden');
  $('charView').classList.add('hidden');
  var mv=$('mapView'); if(mv){ mv.classList.remove('hidden'); mv.scrollTop=0; }
  charIdleStop();
  updateCoinMenu();
  renderMaps();
  renderCourseDeck();
}
function openTitleView(){
  pendingWeekly8=false;
  pendingDaily=false;
  closePanels();
  charIdleStop();
  $('charView').classList.add('hidden');
  var mv=$('mapView'); if(mv) mv.classList.add('hidden');
  $('titleView').classList.remove('hidden');ecSync();
  updateCoinMenu();updateLifeStats();renderCheckin();
  renderSkins();renderBlessShop();renderBlessings();
  questResetIfNew();updateQuestSummary();updateAchSummary();updateChestSummary();
  updateDailySummary();updateRankSummary();
  updateLobbyProgress();paintLobbyIcons();renderCharStrip();
  checkAchievements(false);
}
$('toCharBtn').addEventListener('click',function(e){e.currentTarget.blur();pendingDaily=false;openCharView();});

$('backTitleBtn').addEventListener('click',function(e){e.currentTarget.blur();pendingDaily=false;openTitleView();});
$('toMapBtn').addEventListener('click',function(e){e.currentTarget.blur();fromActor=true;openMapView();});
$('mapBackBtn').addEventListener('click',function(e){e.currentTarget.blur();if(fromActor)openCharView();else openTitleView();});
var sb=$('shareCardBtn');if(sb)sb.addEventListener('click',function(e){e.currentTarget.blur();openShareCard();});
$('openDaily').addEventListener('click',function(e){e.currentTarget.blur();pendingDaily=true;openCharView();});
$('openChronicle').addEventListener('click',function(e){e.currentTarget.blur();openPanel('lorePanel');});
$('loreBack').addEventListener('click',function(e){e.currentTarget.blur();$('lorePanel').classList.add('hidden');});
$('openRank').addEventListener('click',function(e){e.currentTarget.blur();rankTab='rank';openPanel('rankPanel');});
$('openStats').addEventListener('click',function(e){e.currentTarget.blur();rankTab='stats';openPanel('rankPanel');});
$('rankBack').addEventListener('click',function(e){e.currentTarget.blur();closePanels();});
document.querySelectorAll('[data-rtab]').forEach(function(b){
  b.addEventListener('click',function(){switchRankTab(b.getAttribute('data-rtab'));});
});
$('openBlessPick').addEventListener('click',function(e){e.currentTarget.blur();openPanel('blessPickPanel');});
$('openSkin').addEventListener('click',function(e){e.currentTarget.blur();openPanel('skinPanel');});
$('openCodex').addEventListener('click',function(e){e.currentTarget.blur();openPanel('codexPanel');});
$('openHelp').addEventListener('click',function(e){e.currentTarget.blur();openPanel('helpPanel');});
$('openSave').addEventListener('click',function(e){
  e.currentTarget.blur();
  $('saveCoins').textContent=coins;
  $('saveCredit').textContent=meta.credit;
  $('saveChars').textContent=achOwnedChars();
  $('saveAch').textContent=ACH_DEFS.filter(function(a){return achUnlocked[a.id];}).length+'/'+ACH_DEFS.length;
  openPanel('savePanel');
});
$('saveBack').addEventListener('click',function(e){e.currentTarget.blur();closePanels();});
$('saveExport').addEventListener('click',function(e){
  e.currentTarget.blur();
  var data={v:'7.1.0',at:new Date().toISOString(),store:{}};
  try{
    for(var i=0;i<localStorage.length;i++){
      var k=localStorage.key(i);
      if(k&&k.indexOf('zaoba_cheat_')===0&&k!=='zaoba_cheat_muted_v1')data.store[k]=localStorage.getItem(k);
    }
    var blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});
    var a=document.createElement('a');
    a.href=URL.createObjectURL(blob);
    a.download='zaoba-save-'+todayStr()+'.json';
    document.body.appendChild(a);a.click();
    setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},800);
    toast('存档已导出','💾');beep(900,.1,'triangle',.04);
  }catch(err){toast('导出失败，请检查浏览器权限','⚠️');}
});
$('saveImport').addEventListener('click',function(e){e.currentTarget.blur();$('saveFile').click();});
$('saveFile').addEventListener('change',function(ev){
  var f=ev.target.files&&ev.target.files[0];if(!f)return;
  var rd=new FileReader();
  rd.onload=function(){
    try{
      var obj=JSON.parse(String(rd.result));
      var store=obj&&obj.store?obj.store:obj;
      if(!store||typeof store!=='object')throw new Error('bad');
      var keys=Object.keys(store).filter(function(k){return /^zaoba_cheat_[a-z0-9_]+$/.test(k);});
      if(!keys.length||keys.length>80)throw new Error('missing save');
      var n=keys.length,old=Object.create(null),vals=Object.create(null);
      keys.forEach(function(k){
        var s=store[k];
        if(typeof s!=='string'&&typeof s!=='number')throw new Error('invalid record');
        s=String(s);
        if(/^\s*[\[{]/.test(s))JSON.parse(s);
        if(k==='zaoba_cheat_meta_v3'){var value=JSON.parse(s);if(!value||typeof value!=='object'||(value.startLv||0)>100||(value.startLv||0)<0)throw new Error('invalid progress');}
        vals[k]=s;old[k]=localStorage.getItem(k);
      });
      if(!confirm('导入存档会替换其中 '+n+' 项本机进度。建议先导出当前存档，确定继续？'))return;
      try{keys.forEach(function(k){localStorage.setItem(k,vals[k]);});}
      catch(err){keys.forEach(function(k){if(old[k]===null)localStorage.removeItem(k);else localStorage.setItem(k,old[k]);});throw err;}
      toast('已导入 '+n+' 项，正在重载…','✅');
      setTimeout(function(){location.reload();},700);
    }catch(err){toast('存档文件无法识别','⚠️');}
  };
  rd.readAsText(f);ev.target.value='';
});
$('saveReset').addEventListener('click',function(e){
  e.currentTarget.blur();
  if(!confirm('确定清空全部本地进度？此操作不可恢复，建议先导出存档。'))return;
  try{
    var del=[];
    for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(k&&k.indexOf('zaoba_cheat_')===0)del.push(k);}
    del.forEach(function(k){localStorage.removeItem(k);});
  }catch(err){}
  toast('已重置，正在重载…','🧹');
  setTimeout(function(){location.reload();},600);
});
$('openSkills').addEventListener('click',function(e){e.currentTarget.blur();openPanel('skillPanel');});
$('checkinBtn').addEventListener('click',function(e){e.currentTarget.blur();claimCheckin();});
$('soundBtn').addEventListener('click',function(e){e.currentTarget.blur();toggleSound();});
$('openQuests').addEventListener('click',function(e){e.currentTarget.blur();openPanel('questPanel');});
$('openAch').addEventListener('click',function(e){e.currentTarget.blur();openPanel('achPanel');});
$('openChest').addEventListener('click',function(e){e.currentTarget.blur();openPanel('chestPanel');});
$('questBack').addEventListener('click',function(e){e.currentTarget.blur();closePanels();});
$('achBack').addEventListener('click',function(e){e.currentTarget.blur();closePanels();});
$('chestBack').addEventListener('click',function(e){e.currentTarget.blur();closePanels();});
$('chestFreeBtn').addEventListener('click',function(e){e.currentTarget.blur();openChest(true);});
$('chestPayBtn').addEventListener('click',function(e){e.currentTarget.blur();openChest(false);});
var pauseSoundBtn=$('pauseSoundBtn');
if(pauseSoundBtn)pauseSoundBtn.addEventListener('click',function(e){e.currentTarget.blur();toggleSound();});

/* 添加到桌面入口已按需求移除 */
$('blessPickBack').addEventListener('click',function(e){e.currentTarget.blur();closePanels();});
$('blessBuyBtn').addEventListener('click',function(e){e.currentTarget.blur();confirmBlessPurchase();});
$('blessCancelBtn').addEventListener('click',function(e){e.currentTarget.blur();cancelBlessPurchase();});
$('skinBack').addEventListener('click',function(e){e.currentTarget.blur();closePanels();});
$('codexBack').addEventListener('click',function(e){e.currentTarget.blur();closePanels();});
$('helpBack').addEventListener('click',function(e){e.currentTarget.blur();closePanels();});
$('skillBack').addEventListener('click',function(e){e.currentTarget.blur();closePanels();});
function goLobby(){
  clearShots();
  $('over').classList.add('hidden');
  $('pauseMenu').classList.add('hidden');
  $('levelup').classList.add('hidden');
  $('hud').classList.add('hidden');
  $('menu').classList.remove('hidden');pendingDaily=false;
  openTitleView();
  lobbyBgStart();
  G.state='menu';
}
function quitToLobby(){
  if(G&&G.state==='paused')settleCredit();
  blessPick=null;blessDraft=null;saveBlessPick();
  goLobby();
}
$('lobbyBtn').addEventListener('click',function(e){e.currentTarget.blur();goLobby();});
$('lobbyPauseBtn').addEventListener('click',function(e){e.currentTarget.blur();quitToLobby();});
$('restartBtn2').addEventListener('click',function(e){e.currentTarget.blur();startGame();});
$('restartBtn1').addEventListener('click',function(e){e.currentTarget.blur();startGame();});
$('resumeBtn').addEventListener('click',function(e){e.currentTarget.blur();togglePause();});
$('pauseBtn').addEventListener('click',function(e){e.currentTarget.blur();togglePause();});
$('endlessBtn').addEventListener('click',function(e){e.currentTarget.blur();continueEndless();});

window.addEventListener('keydown',function(e){
  var k=e.key.toLowerCase();
  if(actionKey8(e,k)){e.preventDefault();return;}
  if($('shareWrap'))return;
  if(G&&G.state==='levelup'){
    if(k==='tab'){
      e.preventDefault();
      var slots=Array.from($('cards').children),at=slots.indexOf(document.activeElement);
      var ix=at<0?(e.shiftKey?slots.length-1:0):(at+(e.shiftKey?-1:1)+slots.length)%slots.length;
      if(slots[ix])slots[ix].focus({preventScroll:true});
      return;
    }
    if(/^[12345]$/.test(k)&&!e.repeat&&draftKeySelect){e.preventDefault();draftKeySelect(+k-1);}
    if(e.repeat&&['enter',' '].indexOf(k)>=0)e.preventDefault();
    return;
  }
  if(G&&G.state==='menu'){
    var open=SUB_PANELS.find(function(id){return $(id)&&!$(id).classList.contains('hidden');});
    if(k==='escape'){
      if(open)closePanels();else if(!$('mapView').classList.contains('hidden'))$('mapBackBtn').click();else openTitleView();
      return;
    }
    if(open||e.repeat||document.activeElement&&document.activeElement.closest('button,a,input'))return;
    if(k==='enter'||k===' '){e.preventDefault();if(!$('titleView').classList.contains('hidden'))$('quickStart').click();else startGame();}
    return;
  }
  if(e.repeat&&['p','escape','enter',' '].indexOf(k)>=0)return;
  if((k==='enter'||k===' ')&&document.activeElement&&document.activeElement.closest('button,a'))return;
  if(['arrowup','arrowdown','arrowleft','arrowright',' '].indexOf(k)>=0)e.preventDefault();
  keys.add(k);
  if(k==='p'||k==='escape'){if(G&&(G.state==='playing'||G.state==='paused'))togglePause();}
  if((k==='enter'||k===' ')&&G&&(G.state==='menu'||G.state==='over'||G.state==='win')){
    if(document.activeElement&&document.activeElement.tagName==='BUTTON')return;
    startGame();
  }
});
window.addEventListener('keyup',function(e){keys.delete(e.key.toLowerCase());});

function toGame(e){var r=cv.getBoundingClientRect();return{x:(e.clientX-r.left)/r.width*W,y:(e.clientY-r.top)/r.height*H};}
var joyEl=$('joy'),knob=$('joyKnob');
function joyStart(cx,cy,id){
  if(!G||G.state!=='playing')return false;
  var p=toGame({clientX:cx,clientY:cy});
  joy={id:id,ox:p.x,oy:p.y,dx:0,dy:0};
  joyEl.style.left=(p.x/W*100)+'%';joyEl.style.top=(p.y/H*100)+'%';joyEl.style.display='block';
  knob.style.transform='translate(0,0)';
  return true;
}
function joyMove(cx,cy){
  if(!joy)return;
  var p=toGame({clientX:cx,clientY:cy}),dx=p.x-joy.ox,dy=p.y-joy.oy,len=Math.hypot(dx,dy),max=34;
  if(len>max){dx=dx/len*max;dy=dy/len*max;}
  joy.dx=dx/max;joy.dy=dy/max;knob.style.transform='translate('+dx+'px,'+dy+'px)';
}
function joyEnd(id){if(!joy||(id!=null&&joy.id!==id))return;joy=null;joyEl.style.display='none';}
// 鼠标/手写笔走 Pointer Events；触摸走原生 touch，规避部分内嵌浏览器 Pointer 兼容问题
cv.addEventListener('pointerdown',function(e){
  if(e.pointerType==='touch')return;
  if(joyStart(e.clientX,e.clientY,e.pointerId)){try{cv.setPointerCapture(e.pointerId);}catch(err){}}
});
cv.addEventListener('pointermove',function(e){if(e.pointerType==='touch')return;joyMove(e.clientX,e.clientY);});
cv.addEventListener('pointerup',function(e){if(e.pointerType==='touch')return;joyEnd(e.pointerId);});
cv.addEventListener('pointercancel',function(e){if(e.pointerType==='touch')return;joyEnd(e.pointerId);});
// 原生触摸兜底：阻止页面滚动/下拉刷新，保证摇杆连续
cv.addEventListener('touchstart',function(e){
  if(!joy&&e.changedTouches&&e.changedTouches.length){var t=e.changedTouches[0];joyStart(t.clientX,t.clientY,'t'+t.identifier);}
},{passive:false});
cv.addEventListener('touchmove',function(e){
  if(!joy)return;
  e.preventDefault();
  var t=Array.from(e.touches||[]).find(function(x){return 't'+x.identifier===joy.id;});if(t)joyMove(t.clientX,t.clientY);
},{passive:false});
function touchEnd(e){if(!joy)return;if(!Array.from(e.touches||[]).some(function(x){return 't'+x.identifier===joy.id;}))joyEnd();}
cv.addEventListener('touchend',touchEnd);
cv.addEventListener('touchcancel',touchEnd);
cv.addEventListener('contextmenu',function(e){e.preventDefault();});
document.addEventListener('visibilitychange',function(){if(document.hidden&&G&&G.state==='playing')togglePause();});

{{part:js/14-campus9.js}}{{part:js/15-course-centre14.js}}{{part:js/16-store14.js}}{{part:js/18-fusions22.js}}{{part:js/platform-config23.js}}{{part:js/19-economy23.js}}{{part:js/20-platform23.js}}{{part:js/21-onboarding23.js}}{{part:js/22-cloud23.js}}{{part:js/17-cheat14.js}}
ecInit();installCampus9();installUnified14();installFusionUI22();installCommerce23();installTutorial23();installCloud23();installCheat14();setupActionControls8();newGame();G.state='menu';renderTalents();updateCoinMenu();renderCourseDeck();renderChronicle();
drawLogoMark();paintLobbyIcons();renderSoundBtn();renderCharStrip();updateLobbyProgress();animateHeroShow();questResetIfNew();updateQuestSummary();updateAchSummary();updateChestSummary();lobbyBgStart();
updateDailySummary();updateRankSummary();
checkAchievements(true);
var last=performance.now();
var accumulator10=0,step10=1/60;
function simulateFrame10(elapsed){
  if(document.hidden){accumulator10=0;return;}
  if(G.state!=='playing'&&G.state!=='ending'){accumulator10=0;return;}
  accumulator10+=Math.max(0,Math.min(.25,elapsed));
  var steps=0;
  while(accumulator10+1e-9>=step10&&steps++<15){
    accumulator10-=step10;
    if(G.state==='playing'){
      if(G.hitstop>0)G.hitstop=Math.max(0,G.hitstop-step10);
      else update(step10);
    }else if(G.state==='ending'){
      G.endT-=step10;tickFxOnly(step10);
      if(G.endT<=0)finishGame(G.endWin,G.endTitle);
    }else{accumulator10=0;break;}
  }
}
document.addEventListener('visibilitychange',function(){last=performance.now();accumulator10=0;});
function frame(now){
  observeFrame8(now);var elapsed=(now-last)/1000;last=now;
  try{simulateFrame10(elapsed);}catch(err){console.error('update error:',err);accumulator10=0;G.hitstop=0;}
  try{render();}catch(err){console.error('render error:',err);}
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
/* 调试 / 素材导出接口：供美术验收、截图与后续素材替换使用 */
$('archiveOpen8').addEventListener('click',function(){openArchive8();});
$('archiveBack8').addEventListener('click',function(){closePanels();$('ecMore').focus({preventScroll:true});});
window.__EC={late:{data:LATE8,outcome:lateOutcome8,plan:laterExamPlan8,goal:lateGoal8,meta:function(){return _mapMeta[G.map.id];},tick:laterAmbient8},mapCanvas:mapCanvas,advanceShot:advanceShot,advanceEnemyShots:advanceEnemyShots,exportProp:prop8,campus:()=>prof8,builds:BUILDS8,frames:HERO_CADENCE,planBoss:planExam8,version:'10.0.0',COURSES:COURSES,courseId:function(){return courseId;},PAL:PAL,CHARS:CHARS,SKINS:SKINS,TYPES:TYPES,MAPS:MAPS,WEAPONS:WEAPONS,PASSIVES:PASSIVES,
  heroSprite:heroSprite,monSprite:monSprite,drawHero:drawHero,drawMon:drawMon,iconURL:iconURL,iconCanvas:iconCanvas,ICONS:ICONS,
  state:function(){return G;},spawn:spawnEnemy,gainXp:gainXp,openLevelUp:openLevelUp,hurtPlayer:hurtPlayer,meta:function(){return _mapMeta;}};
window.__EC.weaponArt12={ids:Object.keys(WEAPON_ART12),sprite:weaponSprite12};
window.__EC.commerce23={drop:rollGear23,gearTable:GEAR_TABLE23,supplies:SUPPLIES23,buySupply:buySupply23,sell:sellGear23,secondary:gearExtra23,gearValue:gearValue8,gearName:itemLabel8,platform:Platform23,finishDeath:function(){endGame(false,'挂科了…');},tutorial:function(){return tutorial23;}};
window.__EC.fusion22={recipes:FUSIONS22,tick:tickFusions22};
window.__EC.analytics10={export:function(){return telemetry10.slice();},setTransport:function(fn){analyticsTransport10=typeof fn==='function'?fn:null;},flush:flushTelemetry10};
window.__EC.performance10={advance:simulateFrame10,questAdd:questAdd,flush:flushQuests10};
window.__EC.campus9={lessons:LESSONS9,begin:beginLesson9,tick:tickLesson9,verdict:lessonVerdict9,choices:buildChoices,choose:choose,checkpoint:saveCheckpoint9,restore:restoreCheckpoint9,finish:finishGame,kill:killEnemy,capFx:overlimitFx9,weaponStats:weaponStats,launchEvent:launchCampusEvent8,options:options9};
window.__EC.actionTest8={dash:dashAction8,ultimate:ultimateAction8,registry:CAMPUS_EVENTS_V8.map(function(e){return e.id;}),trigger:function(id){return launchCampusEvent8(CAMPUS_EVENTS_V8.find(function(i){return i.id===id;}));}};
})();

/* EVO8_WIRED */
