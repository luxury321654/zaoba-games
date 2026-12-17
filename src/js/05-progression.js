function isCharUnlocked(c){
  try{ if(typeof charUnlocked==='function')return charUnlocked(c); }catch(e){}
  return true;
}
function updateLobbyProgress(){
  var st=(typeof stats!=='undefined'&&stats)?stats:{};
  var kills=st.kills||0;
  var pct=Math.min(100,Math.round(kills/500*100));
  var sb=$('seasonBar');if(sb)sb.style.width=pct+'%';
  var sh=$('seasonHint');if(sh)sh.textContent='累计击杀 '+kills+' / 500 解锁赛季外观';
  var chars=Object.keys(ownedChars||{}).length+1;
  var mc=$('midChars');if(mc)mc.textContent=Math.min(12,chars)+'/12';
  var wcnt=0;for(var k in ownedSkills)if(ownedSkills[k])wcnt++;
  var mw=$('midWeapons');if(mw)mw.textContent=Math.min(24,wcnt+1)+'/24';
  var aown=ACH_DEFS.filter(function(a){return achUnlocked[a.id];}).length;
  var ma=$('midAch');if(ma)ma.textContent=aown+'/'+ACH_DEFS.length;
  var tips=['早八铃声响起时，怪物会成倍涌出','图书馆的远程怪会躲在书架后放书页','食堂的炸餐盘会自爆，先手清掉更安全','元素相撞会触发反应：火+冰、雷+水都有额外收益','超武需要武器满级 + 对应天赋，别忘了进化'];
  var ti=$('midTip');if(ti)ti.textContent=tips[Math.floor(Date.now()/9000)%tips.length];
  var tv=$('midTipIco');if(tv)tv.innerHTML=IC('help');
}
function paintLobbyIcons(){
  var nodes=document.querySelectorAll('.navbtn .ni[data-ico]');
  for(var i=0;i<nodes.length;i++){
    var k=nodes[i].getAttribute('data-ico');
    nodes[i].innerHTML='<img class="pico" src="'+iconURL(k)+'" alt="">';
  }
  var h=$('helpIco');if(h)h.innerHTML=IC('help');
  var sv=$('saveIco');if(sv)sv.innerHTML=IC('save');
  var hn=$('heroName');if(hn){var cc=CHARS.filter(function(q){return q.id===charId;})[0];if(cc)hn.textContent=cc.name;}
}
function toggleSound(){
  muted=!muted;saveMuted();renderSoundBtn();
  if(!muted)beep(880,.08,'triangle',.05);
}
/* ============ 全局轻提示 + 礼花（canvas-confetti MIT） ============ */
function toast(msg,ico){
  try{
    var t=document.createElement('div');t.className='global-toast';
    t.innerHTML=(ico?IC(ico)+' ':'')+msg;
    document.body.appendChild(t);
    requestAnimationFrame(function(){t.classList.add('show');});
    setTimeout(function(){t.classList.remove('show');setTimeout(function(){if(t.parentNode)t.parentNode.removeChild(t);},320);},2600);
  }catch(e){}
}
function fireConfetti(big){
  try{
    if(typeof confetti!=='function')return;
    var colors=['#ffd84d','#ff8fa3','#7cfc9a','#8fd0ff','#c77dff','#ffffff'];
    var base={zIndex:9,colors:colors,disableForReducedMotion:true};
    if(big){
      confetti(Object.assign({},base,{particleCount:130,spread:80,startVelocity:48,origin:{y:.6}}));
      setTimeout(function(){confetti(Object.assign({},base,{particleCount:70,angle:60,spread:60,origin:{x:0,y:.7}}));},180);
      setTimeout(function(){confetti(Object.assign({},base,{particleCount:70,angle:120,spread:60,origin:{x:1,y:.7}}));},340);
    }else{
      confetti(Object.assign({},base,{particleCount:55,spread:62,startVelocity:38,origin:{y:.65}}));
    }
  }catch(e){}
}

/* ============ 每日任务 ============ */
var QUEST_KEY='zaoba_cheat_quest_v1';
var QUEST_DEFS=[
 {id:'kill',ico:'⚔️',name:'割草达人',desc:'今日累计击杀 200 个敌人',target:200,coin:120,credit:10},
 {id:'lv',ico:'📈',name:'升级不停',desc:'今日累计升级 15 次',target:15,coin:100,credit:10},
 {id:'coin',ico:'💰',name:'早八致富',desc:'今日结算获得 150 金币',target:150,coin:150,credit:15}
];
var questData={date:'',prog:{},claimed:{}};
try{var _qd=JSON.parse(localStorage.getItem(QUEST_KEY)||'null');if(_qd&&_qd.date)questData=_qd;}catch(e){}
var questsDirty10=false;
function saveQuests(){try{localStorage.setItem(QUEST_KEY,JSON.stringify(questData));questsDirty10=false;}catch(e){}}
function flushQuests10(){if(questsDirty10)saveQuests();}
window.addEventListener('pagehide',flushQuests10);
document.addEventListener('visibilitychange',function(){if(document.hidden)flushQuests10();});
function questResetIfNew(){var t=todayStr();if(questData.date!==t){questData={date:t,prog:{},claimed:{}};saveQuests();}}
function questAdd(id,n){
  questResetIfNew();
  var def=QUEST_DEFS.filter(function(q){return q.id===id;})[0];if(!def)return;
  if(questData.claimed[id])return;
  var old=questData.prog[id]||0,next=Math.min(def.target,old+Math.max(0,n));
  if(next===old)return;
  questData.prog[id]=next;questsDirty10=true;updateQuestSummary();
}
function questClaimableCount(){var n=0;QUEST_DEFS.forEach(function(q){if(!questData.claimed[q.id]&&(questData.prog[q.id]||0)>=q.target)n++;});return n;}
function updateQuestSummary(){
  var el=$('questSummary');if(!el)return;
  questResetIfNew();
  var done=0;QUEST_DEFS.forEach(function(q){if(questData.claimed[q.id])done++;});
  var can=questClaimableCount();
  el.textContent=can?('可领 '+can):(done+'/'+QUEST_DEFS.length);
  el.classList.toggle('badge',can>0);
}
function renderQuests(){
  questResetIfNew();
  var box=$('questList');if(!box)return;box.innerHTML='';
  QUEST_DEFS.forEach(function(q){
    var cur=Math.min(q.target,questData.prog[q.id]||0),claimed=!!questData.claimed[q.id],ready=!claimed&&cur>=q.target;
    var row=document.createElement('div');row.className='qrow'+(claimed?' done':'');
    var pct=Math.round(cur/q.target*100);
    row.innerHTML='<div class="qico">'+IC(q.ico)+'</div>'+
      '<div class="qinfo"><div class="qnm">'+q.name+'</div>'+
      '<div class="qds">'+q.desc+'</div>'+
      '<div class="qbar"><div class="qfill" style="width:'+pct+'%"></div></div>'+
      '<div class="qprog">'+cur+'/'+q.target+' · 奖励 <i class="coin-ico"></i>'+q.coin+' + '+q.credit+' 学分</div></div>';
    var btn=document.createElement('button');btn.className='qbtn'+(ready?' ready':'');
    btn.textContent=claimed?'已领取':(ready?'领取':'进行中');
    btn.disabled=!ready;
    btn.addEventListener('click',function(){
      if(!ready)return;
      questData.claimed[q.id]=true;saveQuests();
      coins+=q.coin;meta.credit+=q.credit;saveCoins();saveMeta();updateCoinMenu();
      beep(990,.12,'triangle',.06);setTimeout(function(){beep(1320,.14,'triangle',.05);},90);
      fireConfetti(false);toast('任务奖励：+'+q.coin+' 金币 +'+q.credit+' 学分','🎁');
      renderQuests();updateQuestSummary();
    });
    row.appendChild(btn);box.appendChild(row);
  });
}

/* ============ 成就殿堂（达成自动发奖） ============ */
var ACH_KEY='zaoba_cheat_ach_v1';
var achUnlocked={};
try{var _ac=JSON.parse(localStorage.getItem(ACH_KEY)||'null');if(_ac)achUnlocked=_ac;}catch(e){}
function saveAch(){try{localStorage.setItem(ACH_KEY,JSON.stringify(achUnlocked));}catch(e){}}
function achOwnedChars(){return CHARS.filter(function(c){return isCharOwned(c.id);}).length;}
function achOwnedWeapons(){return Object.keys(WEAPONS).filter(function(id){return isSkillOwned(id);}).length;}
function achOwnedSkins(){
  if(typeof ownedSkins==='undefined'||!ownedSkins)return 0;
  var n=0;for(var cid in ownedSkins){for(var sid in ownedSkins[cid])if(ownedSkins[cid][sid])n++;}
  return n;
}
var ACH_DEFS=[
 {id:'k100',ico:'🗡️',name:'初出茅庐',desc:'累计击杀 100 个敌人',coin:100,credit:5,prog:function(){return [stats.kills,100];},ok:function(){return stats.kills>=100;}},
 {id:'k2000',ico:'⚔️',name:'割草能手',desc:'累计击杀 2000 个敌人',coin:400,credit:20,prog:function(){return [stats.kills,2000];},ok:function(){return stats.kills>=2000;}},
 {id:'k20000',ico:'💀',name:'早八死神',desc:'累计击杀 20000 个敌人',coin:2000,credit:100,prog:function(){return [stats.kills,20000];},ok:function(){return stats.kills>=20000;}},
 {id:'r10',ico:'🎒',name:'全勤学生',desc:'累计开局 10 局',coin:200,credit:10,prog:function(){return [stats.runs,10];},ok:function(){return stats.runs>=10;}},
 {id:'w1',ico:'🏅',name:'第一次通关',desc:'通关 1 次（撑过 3 分钟）',coin:300,credit:15,prog:function(){return [stats.wins,1];},ok:function(){return stats.wins>=1;}},
 {id:'w10',ico:'👑',name:'下课自由',desc:'累计通关 10 次',coin:1500,credit:80,prog:function(){return [stats.wins,10];},ok:function(){return stats.wins>=10;}},
 {id:'lv20',ico:'📈',name:'学霸养成',desc:'单局达到 20 级',coin:300,credit:15,prog:function(){return [stats.maxLevel||0,20];},ok:function(){return (stats.maxLevel||0)>=20;}},
 {id:'combo50',ico:'🔥',name:'连杀狂人',desc:'单局最高连杀 50',coin:300,credit:15,prog:function(){return [stats.maxCombo||0,50];},ok:function(){return (stats.maxCombo||0)>=50;}},
 {id:'boss5',ico:'👹',name:'期末杀手',desc:'累计击败 5 个期末周 Boss',coin:500,credit:25,prog:function(){return [stats.bosses||0,5];},ok:function(){return (stats.bosses||0)>=5;}},
 {id:'evo1',ico:'🌟',name:'超武初成',desc:'进化 1 把超武',coin:400,credit:20,prog:function(){return [stats.evos||0,1];},ok:function(){return (stats.evos||0)>=1;}},
 {id:'char6',ico:'🧑‍🎓',name:'同学录',desc:'拥有 6 个身份',coin:500,credit:25,prog:function(){return [achOwnedChars(),6];},ok:function(){return achOwnedChars()>=6;}},
 {id:'char12',ico:'🎓',name:'全员到齐',desc:'集齐全部 12 个身份',coin:2000,credit:100,prog:function(){return [achOwnedChars(),12];},ok:function(){return achOwnedChars()>=12;}},
 {id:'weap12',ico:'🔫',name:'武器大师',desc:'解锁 12 把武器',coin:600,credit:30,prog:function(){return [achOwnedWeapons(),12];},ok:function(){return achOwnedWeapons()>=12;}},
 {id:'rich10k',ico:'💰',name:'万元户',desc:'累计获得 10000 金币',coin:800,credit:40,prog:function(){return [stats.earned||0,10000];},ok:function(){return (stats.earned||0)>=10000;}},
 {id:'k5000',ico:'🪓',name:'割草熟练工',desc:'累计击杀 5000 个敌人',coin:600,credit:30,prog:function(){return [stats.kills,5000];},ok:function(){return stats.kills>=5000;}},
 {id:'k50000',ico:'☠️',name:'校园清道夫',desc:'累计击杀 50000 个敌人',coin:5000,credit:200,prog:function(){return [stats.kills,50000];},ok:function(){return stats.kills>=50000;}},
 {id:'r50',ico:'📅',name:'早八常客',desc:'累计开局 50 局',coin:800,credit:40,prog:function(){return [stats.runs,50];},ok:function(){return stats.runs>=50;}},
 {id:'r150',ico:'🕰️',name:'风雨无阻',desc:'累计开局 150 局',coin:2500,credit:120,prog:function(){return [stats.runs,150];},ok:function(){return stats.runs>=150;}},
 {id:'w30',ico:'🏆',name:'毕业答辩',desc:'累计通关 30 次',coin:3000,credit:150,prog:function(){return [stats.wins,30];},ok:function(){return stats.wins>=30;}},
 {id:'lv30',ico:'🧠',name:'学神附体',desc:'单局达到 30 级',coin:800,credit:40,prog:function(){return [stats.maxLevel||0,30];},ok:function(){return (stats.maxLevel||0)>=30;}},
 {id:'combo100',ico:'🌪️',name:'连杀风暴',desc:'单局最高连杀 100',coin:800,credit:40,prog:function(){return [stats.maxCombo||0,100];},ok:function(){return (stats.maxCombo||0)>=100;}},
 {id:'combo200',ico:'💥',name:'人形割草机',desc:'单局最高连杀 200',coin:1600,credit:80,prog:function(){return [stats.maxCombo||0,200];},ok:function(){return (stats.maxCombo||0)>=200;}},
 {id:'boss20',ico:'👺',name:'期末周噩梦',desc:'累计击败 20 个 Boss',coin:2000,credit:100,prog:function(){return [stats.bosses||0,20];},ok:function(){return (stats.bosses||0)>=20;}},
 {id:'evo6',ico:'✨',name:'超武收藏家',desc:'累计进化 6 把超武',coin:1200,credit:60,prog:function(){return [stats.evos||0,6];},ok:function(){return (stats.evos||0)>=6;}},
 {id:'weap18',ico:'🧰',name:'军火库',desc:'解锁 18 把武器',coin:1500,credit:75,prog:function(){return [achOwnedWeapons(),18];},ok:function(){return achOwnedWeapons()>=18;}},
 {id:'skin10',ico:'👕',name:'衣柜爆炸',desc:'拥有 10 款皮肤',coin:1000,credit:50,prog:function(){return [achOwnedSkins(),10];},ok:function(){return achOwnedSkins()>=10;}},
 {id:'check7',ico:'📆',name:'七日全勤',desc:'连续签到 7 天',coin:700,credit:35,prog:function(){return [checkin.streak||0,7];},ok:function(){return (checkin.streak||0)>=7;}},
 {id:'chest20',ico:'🎁',name:'开箱达人',desc:'累计开启 20 次幸运宝箱',coin:900,credit:45,prog:function(){return [chestData.draws||0,20];},ok:function(){return (chestData.draws||0)>=20;}},
 {id:'rich50k',ico:'🏦',name:'校园首富',desc:'累计获得 50000 金币',coin:5000,credit:200,prog:function(){return [stats.earned||0,50000];},ok:function(){return (stats.earned||0)>=50000;}},
 {id:'daily1',ico:'📌',name:'挑战自我',desc:'完成 1 次每日挑战',coin:400,credit:20,prog:function(){return [(dailyData.best||0)>0?1:0,1];},ok:function(){return (dailyData.best||0)>0;}}
];
function checkAchievements(silent){
  var newly=[];
  ACH_DEFS.forEach(function(a){
    if(!achUnlocked[a.id]&&a.ok()){
      achUnlocked[a.id]=true;
      coins+=a.coin;meta.credit+=a.credit;
      newly.push(a);
    }
  });
  if(newly.length){
    saveAch();saveCoins();saveMeta();updateCoinMenu();updateAchSummary();
    if(!silent){
      newly.forEach(function(a,i){setTimeout(function(){toast('成就解锁：'+a.name+'  +'+a.coin+' 金币','🏆');fireConfetti(true);},i*700);});
    }
  }
  return newly;
}
function updateAchSummary(){
  var el=$('achSummary');if(!el)return;
  var n=ACH_DEFS.filter(function(a){return achUnlocked[a.id];}).length;
  el.textContent=n+'/'+ACH_DEFS.length;
}
function renderAch(){
  var box=$('achList');if(!box)return;box.innerHTML='';
  ACH_DEFS.forEach(function(a){
    var got=!!achUnlocked[a.id];
    var pr=a.prog?a.prog():[0,1];
    var row=document.createElement('div');row.className='arow '+(got?'unlocked':'locked');
    row.innerHTML='<div class="aico">'+(got?IC(a.ico):IC('lock'))+'</div>'+
      '<div class="ainfo"><div class="anm">'+a.name+'</div><div class="ads">'+a.desc+'</div>'+
      '<div class="qprog">'+Math.min(pr[0],pr[1])+'/'+pr[1]+'</div></div>'+
      '<div class="astatus">'+(got?'已达成<br>+'+a.coin+' 金 +'+a.credit+' 学分':'未达成')+'</div>';
    box.appendChild(row);
  });
}

/* ============ 幸运宝箱（每日免费 + 金币抽奖 + 保底） ============ */
var CHEST_KEY='zaoba_cheat_chest_v1';
var chestData={free:'',draws:0,pity:0};
try{var _ch=JSON.parse(localStorage.getItem(CHEST_KEY)||'null');if(_ch)chestData=_ch;}catch(e){}
function saveChest(){try{localStorage.setItem(CHEST_KEY,JSON.stringify(chestData));}catch(e){}}
function chestFreeAvailable(){return chestData.free!==todayStr();}
function updateChestSummary(){
  var el=$('chestSummary');if(!el)return;
  el.textContent=chestFreeAvailable()?'免费1次':('保底还差 '+(8-(chestData.pity||0))+' 次');
}
function randomUnownedSkin(){
  var pool=[];
  Object.keys(SKINS).forEach(function(cid){
    (SKINS[cid]||[]).forEach(function(s){
      if(!isSkinOwned(cid,s.id))pool.push({cid:cid,s:s});
    });
  });
  if(!pool.length)return null;
  return pool[Math.floor(Math.random()*pool.length)];
}
function randomUnownedWeapon(){
  var ids=Object.keys(WEAPONS).filter(function(id){return !isSkillOwned(id);});
  if(!ids.length)return null;
  return ids[Math.floor(Math.random()*ids.length)];
}
function grantRareReward(){
  var sk=randomUnownedSkin();
  if(sk){
    if(!ownedSkins[sk.cid])ownedSkins[sk.cid]={};
    ownedSkins[sk.cid][sk.s.id]=true;saveOwnedSkins();
    var cn=CHARS.filter(function(c){return c.id===sk.cid;})[0];
    return {label:'稀有皮肤：'+sk.s.name+'（'+(cn?cn.name:'')+'）',big:true};
  }
  var wid=randomUnownedWeapon();
  if(wid){ownedSkills[wid]=true;saveOwnedSkills();return {label:'解锁武器：'+WEAPONS[wid].name,big:true};}
  var bonus=800;coins+=bonus;saveCoins();
  return {label:'全部收集完毕，折成 '+bonus+' 金币',big:true};
}
function rollChestReward(rare){
  if(rare||Math.random()<.05)return grantRareReward();
  var r=Math.random();
  if(r<.25){var c1=500;coins+=c1;saveCoins();return {label:'金币 +'+c1,big:false};}
  if(r<.55){var c2=200;coins+=c2;saveCoins();return {label:'金币 +'+c2,big:false};}
  if(r<.80){var c3=80;coins+=c3;saveCoins();return {label:'金币 +'+c3,big:false};}
  var cr=30+Math.floor(Math.random()*3)*10;meta.credit+=cr;saveMeta();
  return {label:'学分 +'+cr,big:false};
}
var chestBusy=false;
function openChest(free){
  if(chestBusy)return;
  if(free){
    if(!chestFreeAvailable()){toast('今天的免费宝箱已经开过啦','🎁');return;}
  }else{
    if(coins<500){toast('金币不足，去割草赚点吧','💰');return;}
  }
  chestBusy=true;
  var box=$('chestBox'),res=$('chestResult');
  box.classList.add('opening');box.innerHTML=ecPic('chest');
  res.className='chest-result';res.textContent='宝箱开启中…';
  beep(300,.1,'square',.04);
  setTimeout(function(){
    if(free){chestData.free=todayStr();}else{coins-=500;saveCoins();}
    chestData.draws=(chestData.draws||0)+1;chestData.pity=(chestData.pity||0)+1;
    var rare=chestData.pity>=8;
    var reward=rollChestReward(rare);
    if(rare)chestData.pity=0;
    saveChest();updateCoinMenu();updateChestSummary();
    box.classList.remove('opening');box.innerHTML=ecPic(reward.big?'trophy':'chest');
    res.className='chest-result'+(reward.big?' big':'');
    res.innerHTML=reward.label;
    fireConfetti(reward.big);
    beep(reward.big?1200:880,.18,'triangle',.06);
    if(reward.big)setTimeout(function(){beep(1560,.2,'triangle',.05);},160);
    chestBusy=false;
    try{renderSkins();renderSkillShop();}catch(e){}
  },950);
}

/* ============ 每日挑战（按日期固定 modifier） ============ */
var DAILY_KEY='zaoba_cheat_daily_v1';
var DAILY_MODS=[
 {id:'xp',ico:'📚',name:'学霸日',desc:'经验获取 +100%',xp:2},
 {id:'coin',ico:'💰',name:'财神日',desc:'金币掉落 +100%',coin:2},
 {id:'frenzy',ico:'🔥',name:'狂暴日',desc:'敌人血量+25%、移速+20%，金币+50%',hp:1.25,spd:1.2,coin:1.5},
 {id:'glass',ico:'💔',name:'玻璃大炮',desc:'受伤+50%，伤害+40%',glass:1.5,dmg:1.4},
 {id:'swarm',ico:'🐛',name:'怪潮日',desc:'刷怪更快更密，经验+30%',swarm:1,xp:1.3}
];
var dailyData={date:'',best:0,claimed:false};
try{var _dd=JSON.parse(localStorage.getItem(DAILY_KEY)||'null');if(_dd)dailyData=_dd;}catch(e){}
function saveDaily(){try{localStorage.setItem(DAILY_KEY,JSON.stringify(dailyData));}catch(e){}}
function dailyMod(){
  var s=todayStr(),h=0;
  for(var i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))%997;
  return DAILY_MODS[h%DAILY_MODS.length];
}
function updateDailySummary(){
  var el=$('dailySummary');if(!el)return;
  var m=dailyMod();
  var done=dailyData.date===todayStr()&&dailyData.claimed;
  el.textContent=m.name+(done?' · 已完成':'');
}
var pendingDaily=false;

/* ============ 本地排行榜 + 战绩 ============ */
var RANK_KEY='zaoba_cheat_rank_v1';
var ranks=[];
try{var _rk=JSON.parse(localStorage.getItem(RANK_KEY)||'null');if(Array.isArray(_rk))ranks=_rk;}catch(e){}
function saveRanks(){try{localStorage.setItem(RANK_KEY,JSON.stringify(ranks));}catch(e){}}
function addRank(rec){
  if(rec.runId)ranks=ranks.filter(function(r){return r.runId!==rec.runId;});
  ranks.push(rec);
  ranks.sort(function(a,b){return b.t-a.t;});
  ranks=ranks.slice(0,10);
  saveRanks();updateRankSummary();
}
function updateRankSummary(){
  var el=$('rankSummary');if(!el)return;
  el.textContent=ranks.length?('最佳 '+fmtTime(ranks[0].t)):'暂无记录';
  var se=$('statsSummary');if(se)se.textContent=stats.runs+' 局';
}
var rankTab='rank';
function charName(id){var c=CHARS.filter(function(x){return x.id===id;})[0];return c?c.name:'卷王';}
function renderRank(){
  var box=$('rankList');if(!box)return;box.innerHTML='';
  if(!ranks.length){
    box.innerHTML='<div class="qrow" style="justify-content:center;color:#8f86c4;font-size:11px">还没有记录，去开一局吧</div>';
    return;
  }
  ranks.forEach(function(r,i){
    var row=document.createElement('div');
    row.className='rrow'+(i<3?' top'+(i+1):'');
    row.innerHTML='<div class="rrank">'+(i+1)+'</div>'+
      '<div class="rinfo"><div class="rname">'+(r.daily?'📅 ':'')+charName(r.char)+' · LV.'+r.lv+'</div>'+
      '<div class="rmeta">击杀 '+r.kills+' · '+r.date+'</div></div>'+
      '<div class="rtime">'+fmtTime(r.t)+'</div>';
    box.appendChild(row);
  });
}
function renderStats(){
  var grid=$('statGrid');if(!grid)return;
  var achN=ACH_DEFS.filter(function(a){return achUnlocked[a.id];}).length;
  var cells=[
    ['累计击杀',stats.kills],['通关次数',stats.wins],['开局局数',stats.runs],
    ['累计金币',stats.earned||0],['累计学分',stats.credits],['最高连杀',stats.maxCombo||0],
    ['击败Boss',stats.bosses||0],['超武进化',stats.evos||0],
    ['成就',achN+'/'+ACH_DEFS.length],['每日最佳',dailyData.best?fmtTime(dailyData.best):'--']
  ];
  grid.innerHTML=cells.map(function(c){return '<div class="stat-cell"><div class="sv">'+c[1]+'</div><div class="sl">'+c[0]+'</div></div>';}).join('');
}
function switchRankTab(tab){
  rankTab=tab;
  document.querySelectorAll('[data-rtab]').forEach(function(b){b.classList.toggle('active',b.getAttribute('data-rtab')===tab);});
  var rl=$('rankList'),sg=$('statGrid');
  if(tab==='rank'){rl.classList.remove('hidden');sg.classList.add('hidden');renderRank();}
  else{rl.classList.add('hidden');sg.classList.remove('hidden');renderStats();}
}

var TALENTS=[
 {id:'dmg',ico:'📝',branch:'攻击',name:'学霸底子',desc:'初始伤害 +10%/级',max:5,base:40},
 {id:'rate',ico:'⚡',branch:'攻击',name:'手速训练',desc:'攻速 +5%/级',max:5,base:45},
 {id:'crit',ico:'🎯',branch:'攻击',name:'押题准头',desc:'暴击率 +3%/级',max:5,base:55},
 {id:'hp',ico:'🧋',branch:'防御',name:'铁胃奶茶',desc:'初始生命 +15/级',max:5,base:40},
 {id:'armor',ico:'🛡️',branch:'防御',name:'厚脸皮',desc:'受伤减免 +2%/级',max:5,base:60},
 {id:'speed',ico:'👟',branch:'移动',name:'跑鞋强化',desc:'移速 +5%/级',max:5,base:35},
 {id:'magnet',ico:'🧲',branch:'移动',name:'磁力书包',desc:'拾取范围 +10%/级',max:4,base:30},
 {id:'xp',ico:'📚',branch:'资源',name:'学习效率',desc:'经验获取 +10%/级',max:5,base:35},
 {id:'coin',ico:'💰',branch:'资源',name:'兼职收入',desc:'金币获取 +8%/级',max:5,base:50},
 {id:'luck',ico:'🍀',branch:'幸运',name:'欧气护体',desc:'宝箱掉落 +3%/级',max:5,base:65},
 {id:'startLv',ico:'⏰',branch:'特殊',name:'提前预习',desc:'开局直接 +1 级/级',max:3,base:120}
];
var TALENT_BRANCHES=['攻击','防御','移动','资源','幸运','特殊'];
function talentCost(t){return t.base*(meta[t.id]+1);}
function renderTalents(){
  $('creditMenu').textContent=meta.credit;
  var box=$('talentList');box.innerHTML='';
  var totalLv=0;TALENTS.forEach(function(t){totalLv+=meta[t.id]||0;});
  var head=document.createElement('div');
  head.className='talent-head';
  head.innerHTML='<span>已投入 '+totalLv+' 点 · 共 '+TALENTS.reduce(function(n,t){return n+t.max;},0)+' 点</span><span>学分余额 '+meta.credit+'</span>';
  box.appendChild(head);
  TALENT_BRANCHES.forEach(function(branch){
    var list=TALENTS.filter(function(t){return t.branch===branch;});
    if(!list.length)return;
    var bh=document.createElement('div');bh.className='talent-branch';bh.textContent='◆ '+branch;box.appendChild(bh);
    list.forEach(function(t){
      var lv=meta[t.id]||0,maxed=lv>=t.max,cost=t.base*(lv+1),pips='';
      for(var i=0;i<t.max;i++)pips+='<span class="pip'+(i<lv?' on':'')+'"></span>';
      var row=document.createElement('div');row.className='trow';
      row.innerHTML='<div class="tico">'+IC(t.ico)+'</div><div class="tinfo"><div class="tnm">'+t.name+'</div><div class="tds">'+t.desc+'</div><div class="pips">'+pips+'</div></div>';
      var btn=document.createElement('button');btn.className='buy';
      btn.textContent=maxed?'已满级':cost+' 学分';btn.disabled=maxed||meta.credit<cost;
      btn.addEventListener('click',function(){
        if(maxed||meta.credit<cost)return;
        meta.credit-=cost;meta[t.id]=(meta[t.id]||0)+1;saveMeta();beep(880,.1,'triangle',.05);renderTalents();
      });
      row.appendChild(btn);box.appendChild(row);
    });
  });
  var reset=document.createElement('button');
  reset.className='btn ghost talent-reset';reset.textContent='重置天赋（返还 70% 学分）';
  reset.addEventListener('click',function(){
    var refund=0;
    TALENTS.forEach(function(t){var lv=meta[t.id]||0;for(var i=0;i<lv;i++)refund+=t.base*(i+1);meta[t.id]=0;});
    meta.credit+=Math.floor(refund*.7);saveMeta();beep(420,.14,'triangle',.04);renderTalents();
  });
  box.appendChild(reset);
}
$('talentBtn').addEventListener('click',function(e){e.currentTarget.blur();closePanels();renderTalents();$('talent').classList.remove('hidden');});
$('talentClose').addEventListener('click',function(e){e.currentTarget.blur();$('talent').classList.add('hidden');});

/* ============ 角色（部分金币购买） ============ */
var CHARS=[
 {id:'juan',name:'卷王',ico:'📝',price:0,req:null,desc:'伤害+10%<br>知识笔',dmg:1.1,hp:1,speed:1,xp:1,luck:0,start:'pen'},
 {id:'sport',name:'体育生',ico:'👟',price:0,req:null,desc:'移速+15%<br>生命-10%·回旋铅笔',dmg:1,hp:.9,speed:1.15,xp:1,luck:0,start:'orbit'},
 {id:'rich',name:'富二代',ico:'💰',price:0,req:null,desc:'经验+25%<br>幸运+12%·粉笔闪电',dmg:1,hp:1,speed:1,xp:1.25,luck:.12,start:'bolt'},
 {id:'xueba',name:'考神',ico:'🎓',price:800,req:'nova',desc:'伤害+12% 攻速+5%<br>生命-15%·书本冲击',dmg:1.12,rate:1.05,hp:.85,speed:1,xp:1,luck:0,start:'nova'},
 {id:'cike',name:'夜猫刺客',ico:'🗡️',price:1200,req:'dart',desc:'移速+20% 暴击+13%<br>生命-15%·刺客飞镖',dmg:1,hp:.85,speed:1.2,xp:1,luck:0,crit:.18,start:'dart'},
 {id:'yangsheng',name:'养生达人',ico:'🍵',price:1500,req:'ink',desc:'生命+30% 持续回血<br>伤害-10%·墨水瓶',dmg:.9,hp:1.3,speed:1,xp:1,luck:0,regen:1.2,start:'ink'},
 {id:'caishen',name:'锦鲤财神',ico:'🧧',price:2000,req:'gold',desc:'金币+60% 幸运+15%<br>经验+10%·招财弹幕',dmg:1,hp:.95,speed:1,xp:1.1,luck:.15,coinMul:1.6,start:'gold'},
 {id:'tiebi',name:'铁壁保安',ico:'🛡️',price:2500,req:'shield',desc:'生命+35% 减伤10%<br>移速-8%·铁壁冲击',dmg:1,hp:1.35,speed:.92,xp:1,luck:0,armor:.1,start:'shield'},
 {id:'banzhang',name:'班长',ico:'🫡',price:1000,req:'ruler',desc:'伤害+8% 移速+5%<br>回旋直尺',dmg:1.08,hp:1,speed:1.05,xp:1,luck:0,start:'ruler'},
 {id:'xuejie',name:'学姐',ico:'👓',price:1700,req:'laser',desc:'伤害+10% 暴击+10%<br>红外激光',dmg:1.1,hp:.95,speed:1,xp:1,luck:0,crit:.1,start:'laser'},
 {id:'dongmian',name:'冬眠选手',ico:'🧣',price:1900,req:'frost',desc:'生命+25% 减伤5%<br>冰冻粉笔',dmg:.95,hp:1.25,speed:.95,xp:1,luck:0,armor:.05,start:'frost'},
 {id:'liandan',name:'炼丹学长',ico:'⚗️',price:2100,req:'fire',desc:'伤害+15% 攻速+5% 暴击+8%<br>生命-10%·爆裂火球',dmg:1.15,rate:1.05,hp:.9,speed:1,xp:1,luck:0,crit:.08,start:'fire'}
];
CHARS.push({id:'archivist',name:'毕业守门人',price:1,req:'projector',start:'projector',desc:'拾取范围 +18%<br>投影仪',dmg:1.1,hp:1.04,speed:1.03,xp:1,luck:.15,magnet:1.18});
var OWN_CHAR_KEY='zaoba_cheat_owned_chars_v1';
var ownedChars=null;
try{ownedChars=JSON.parse(localStorage.getItem(OWN_CHAR_KEY)||'null');}catch(e){ownedChars=null;}
if(!ownedChars||typeof ownedChars!=='object'){ownedChars={juan:true,sport:true,rich:true};try{localStorage.setItem(OWN_CHAR_KEY,JSON.stringify(ownedChars));}catch(e){}}
['juan','sport','rich'].forEach(function(k){ownedChars[k]=true;});
function saveOwnedChars(){try{localStorage.setItem(OWN_CHAR_KEY,JSON.stringify(ownedChars));}catch(e){}}
function isCharOwned(id){return !!ownedChars[id];}
var charId='juan';
try{charId=localStorage.getItem('zaoba_cheat_char')||'juan';}catch(e){}
if(!isCharOwned(charId)||!CHARS.some(function(c){return c.id===charId;}))charId='juan';

/* ============ 皮肤（金币购买，永久拥有） ============ */
var SKIN_KEY='zaoba_cheat_skin_v1';
var OWN_SKIN_KEY='zaoba_cheat_owned_skins_v1';
var skinSel={},ownedSkins={};
try{skinSel=JSON.parse(localStorage.getItem(SKIN_KEY)||'{}')||{};}catch(e){skinSel={};}
try{ownedSkins=JSON.parse(localStorage.getItem(OWN_SKIN_KEY)||'{}')||{};}catch(e){ownedSkins={};}
function saveSkinSel(){try{localStorage.setItem(SKIN_KEY,JSON.stringify(skinSel));}catch(e){}}
function saveOwnedSkins(){try{localStorage.setItem(OWN_SKIN_KEY,JSON.stringify(ownedSkins));}catch(e){}}
var SKINS={
 juan:[
  {id:'j1',name:'早八蓝',price:0,body:'#4d7cff',stripe:'#e8e4ff',hair:'#3a2a1a',legs:'#3a3360',skin:'#ffd9b3'},
  {id:'j2',name:'通宵绿',price:600,body:'#2fbf71',stripe:'#d8ffe6',hair:'#241a12',legs:'#1f5c3d',skin:'#ffd9b3'},
  {id:'j3',name:'满分金',price:1500,body:'#f5c542',stripe:'#fff3c4',hair:'#5a3a12',legs:'#8a6a1f',skin:'#ffe0bd'},
  {id:'j4',name:'樱花粉',price:900,body:'#ff8fb3',stripe:'#ffe3ee',hair:'#5a2a3a',legs:'#8a4a63',skin:'#ffd9b3'},
  {id:'j5',name:'暗夜紫',price:2200,body:'#7c5cff',stripe:'#d9ccff',hair:'#1c1430',legs:'#3a2a66',skin:'#ffe0bd'}
 ],
 sport:[
  {id:'s1',name:'竞速红',price:0,body:'#ff6b4a',stripe:'#ffe2d6',hair:'#2a1a12',legs:'#8a3320',skin:'#ffd9b3'},
  {id:'s2',name:'闪电黑',price:600,body:'#33384f',stripe:'#7cfc9a',hair:'#14141c',legs:'#20243a',skin:'#ffd9b3'},
  {id:'s3',name:'冠军金',price:1500,body:'#ffd84d',stripe:'#fff7d6',hair:'#6b4a12',legs:'#a87f1c',skin:'#ffe0bd'},
  {id:'s4',name:'荧光绿',price:900,body:'#9dff3d',stripe:'#f0ffd0',hair:'#203010',legs:'#4a6b1f',skin:'#ffd9b3'},
  {id:'s5',name:'赛博青',price:2200,body:'#22d3ee',stripe:'#d6fbff',hair:'#0e2a33',legs:'#155e6b',skin:'#ffe0bd'}
 ],
 rich:[
  {id:'r1',name:'富贵紫',price:0,body:'#a06bff',stripe:'#f0e6ff',hair:'#2a1a3a',legs:'#4a3570',skin:'#ffd9b3'},
  {id:'r2',name:'钞票绿',price:600,body:'#34d399',stripe:'#e6fff4',hair:'#14352a',legs:'#1f6b52',skin:'#ffd9b3'},
  {id:'r3',name:'钻石白',price:1500,body:'#e8f4ff',stripe:'#bfe3ff',hair:'#9fb6d8',legs:'#7d93b8',skin:'#ffe0bd'},
  {id:'r4',name:'黑金',price:900,body:'#2b2b33',stripe:'#ffd84d',hair:'#111111',legs:'#1a1a22',skin:'#ffd9b3'},
  {id:'r5',name:'翡翠',price:2200,body:'#10b981',stripe:'#d1fae5',hair:'#06302a',legs:'#065f46',skin:'#ffe0bd'}
 ],
 xueba:[
  {id:'x1',name:'学士蓝',price:0,body:'#3b5bdb',stripe:'#dbe4ff',hair:'#241a12',legs:'#2b3a8f',skin:'#ffd9b3'},
  {id:'x2',name:'状元红',price:1200,body:'#e03131',stripe:'#ffe0e0',hair:'#3a1212',legs:'#8f1d1d',skin:'#ffd9b3'},
  {id:'x3',name:'金榜金',price:2600,body:'#f5c542',stripe:'#fff3c4',hair:'#5a3a12',legs:'#8a6a1f',skin:'#ffe0bd'}
 ],
 cike:[
  {id:'k1',name:'夜行黑',price:0,body:'#343a40',stripe:'#adb5bd',hair:'#111111',legs:'#212529',skin:'#ffd9b3'},
  {id:'k2',name:'影刃紫',price:1200,body:'#7048e8',stripe:'#e5dbff',hair:'#1a1030',legs:'#3b2a70',skin:'#ffd9b3'},
  {id:'k3',name:'绯红',price:2600,body:'#e64980',stripe:'#ffd6e7',hair:'#3a0f24',legs:'#8f1d4d',skin:'#ffe0bd'}
 ],
 yangsheng:[
  {id:'y1',name:'养生绿',price:0,body:'#51cf66',stripe:'#d3f9d8',hair:'#2b2a1a',legs:'#2b8a3e',skin:'#ffd9b3'},
  {id:'y2',name:'枸杞红',price:1200,body:'#ff6b6b',stripe:'#ffe3e3',hair:'#3a1a1a',legs:'#a63030',skin:'#ffd9b3'},
  {id:'y3',name:'仙鹤白',price:2600,body:'#f1f3f5',stripe:'#ffffff',hair:'#868e96',legs:'#adb5bd',skin:'#ffe0bd'}
 ],
 caishen:[
  {id:'m1',name:'财神红',price:0,body:'#e03131',stripe:'#ffd84d',hair:'#3a1212',legs:'#8f1d1d',skin:'#ffd9b3'},
  {id:'m2',name:'金玉满堂',price:1200,body:'#f59f00',stripe:'#fff3bf',hair:'#5a3a12',legs:'#996b00',skin:'#ffd9b3'},
  {id:'m3',name:'翡翠玉',price:2600,body:'#12b886',stripe:'#d3f9d8',hair:'#06302a',legs:'#087f5b',skin:'#ffe0bd'}
 ],
 tiebi:[
  {id:'t1',name:'铁灰',price:0,body:'#868e96',stripe:'#dee2e6',hair:'#212529',legs:'#495057',skin:'#ffd9b3'},
  {id:'t2',name:'蓝钢',price:1200,body:'#1c7ed6',stripe:'#d0ebff',hair:'#0b2a4a',legs:'#1864ab',skin:'#ffd9b3'},
  {id:'t3',name:'熔岩',price:2600,body:'#ff6b35',stripe:'#ffe8cc',hair:'#3a1505',legs:'#9c3a12',skin:'#ffe0bd'}
 ],
 banzhang:[
  {id:'bz1',name:'制服蓝',price:0,body:'#364fc7',stripe:'#ffd84d',hair:'#1c1410',legs:'#24306b',skin:'#ffd9b3'},
  {id:'bz2',name:'红袖章',price:1200,body:'#e03131',stripe:'#fff3bf',hair:'#2a1208',legs:'#7a1818',skin:'#ffd9b3'},
  {id:'bz3',name:'金色优秀',price:2600,body:'#f08c00',stripe:'#fff9db',hair:'#3a2408',legs:'#8a5200',skin:'#ffe0bd'}
 ],
 xuejie:[
  {id:'xj1',name:'知性紫',price:0,body:'#7048e8',stripe:'#e5dbff',hair:'#241033',legs:'#3b2a70',skin:'#ffe0bd'},
  {id:'xj2',name:'白月光',price:1200,body:'#e9ecef',stripe:'#b197fc',hair:'#343a40',legs:'#868e96',skin:'#ffe0bd'},
  {id:'xj3',name:'蜜桃粉',price:2600,body:'#f783ac',stripe:'#fff0f6',hair:'#4a1930',legs:'#a63d6b',skin:'#ffe0bd'}
 ],
 dongmian:[
  {id:'dm1',name:'棉被绿',price:0,body:'#2f9e44',stripe:'#d3f9d8',hair:'#3a2a1a',legs:'#1b5e20',skin:'#ffd9b3'},
  {id:'dm2',name:'睡衣蓝',price:1200,body:'#4dabf7',stripe:'#e7f5ff',hair:'#2a2a3a',legs:'#1864ab',skin:'#ffd9b3'},
  {id:'dm3',name:'暖炉橙',price:2600,body:'#ff922b',stripe:'#fff4e6',hair:'#4a2410',legs:'#a6531b',skin:'#ffe0bd'}
 ],
 liandan:[
  {id:'ld1',name:'丹炉橙',price:0,body:'#e8590c',stripe:'#ffe8cc',hair:'#3a1a08',legs:'#8a3410',skin:'#ffd9b3'},
  {id:'ld2',name:'烈焰红',price:1200,body:'#e03131',stripe:'#ffd8a8',hair:'#2a0a0a',legs:'#8f1d1d',skin:'#ffd9b3'},
  {id:'ld3',name:'金丹金',price:2600,body:'#f59f00',stripe:'#fff3bf',hair:'#5a3a08',legs:'#996b00',skin:'#ffe0bd'}
 ]
};
SKINS.archivist=[
 {id:'ar1',name:'答辩礼服',price:0,body:'#475f86',stripe:'#fff0ca',hair:'#251c3e',legs:'#293554',skin:'#efd2ac'},
 {id:'ar2',name:'青铜档案',price:1950,body:'#4f7377',stripe:'#c2e5cf',hair:'#35535b',legs:'#33445c',skin:'#efd2ac'}
];
function isSkinOwned(cid,sid){
  var arr=SKINS[cid]||SKINS.juan;
  if(sid===arr[0].id)return true;
  return !!(ownedSkins[cid]&&ownedSkins[cid][sid]);
}
function currentSkin(){
  var arr=SKINS[charId]||SKINS.juan,id=skinSel[charId];
  for(var i=0;i<arr.length;i++)if(arr[i].id===id&&isSkinOwned(charId,id))return arr[i];
  return arr[0];
}
function paintHero(c,pal,sx,sy,walk,face,st,cid){
  var id=cid||charId,s=st||'idle';
  var t=G?G.time:0;
  var f=s==='walk'?Math.floor(walk*1.7)%2:(s==='idle'?Math.floor(t*2.2)%2:(s==='win'?Math.floor(t*4)%2:0));
  c.fillStyle='rgba(0,0,0,.3)';
  c.beginPath();c.ellipse(sx,sy+9,6.5,2.4,0,0,6.28);c.fill();
  drawHero(c,id,pal,sx,sy+10,s,f,face||1,1);
}
function paintSkinPreview(cv,s,cid){
  var c=cv.getContext('2d');c.imageSmoothingEnabled=false;c.clearRect(0,0,cv.width,cv.height);
  var k=Math.min(cv.width/18,cv.height/22);
  c.save();c.translate(cv.width/2,cv.height-2*k);
  drawHero(c,cid||charId,s,0,0,'idle',0,1,k*0.9);
  c.restore();
}
function renderSkins(){
  var row=$('skinRow');if(!row)return;row.innerHTML='';
  var cc=CHARS.filter(function(x){return x.id===charId;})[0];
  var cl=$('skinCharLabel');
  if(cl){cl.textContent='当前身份：'+(cc?cc.name:'卷王')+' · 点击已拥有的装扮即可穿戴';}
  var arr=(SKINS[charId]||SKINS.juan).slice().sort(function(a,b){return (a.price||0)-(b.price||0);}),sel=skinSel[charId]||arr[0].id;
  var ss=$('skinSummary');
  if(ss){var sc=arr.filter(function(x){return x.id===sel;})[0];ss.textContent=(cc?cc.name:'卷王')+' · '+(sc?sc.name:'默认');}
  arr.forEach(function(s){
    var owned=isSkinOwned(charId,s.id),isSel=s.id===sel;
    var d=document.createElement('button');d.type='button';
    d.className='skin'+(isSel?' sel':'')+(owned?'':' locked');
    var cv=document.createElement('canvas');cv.width=40;cv.height=40;d.appendChild(cv);
    var nm=document.createElement('div');nm.className='sn';nm.textContent=s.name;d.appendChild(nm);
    var st=document.createElement('div');
    st.className='sl '+(isSel?'use':(owned?'use':'buy'));
    st.innerHTML=isSel?'使用中':(owned?'点击装备':'<i class="coin-ico"></i> '+s.price);
    d.appendChild(st);
    if(!owned){var li=document.createElement('div');li.className='lockico';li.innerHTML=ecPic('lock');d.appendChild(li);}
    d.addEventListener('click',function(){
      if(isSel)return;
      if(owned){
        skinSel[charId]=s.id;saveSkinSel();beep(720,.07,'triangle',.04);renderSkins();
      }else{
        if(coins<s.price){toast('金币不足，还差 '+(s.price-coins),'coin');beep(140,.12,'sawtooth',.04);return;}
        if(!confirm('花费 '+s.price+' 金币解锁「'+s.name+'」？'))return;
        coins-=s.price;saveCoins();updateCoinMenu();
        if(!ownedSkins[charId])ownedSkins[charId]={};
        ownedSkins[charId][s.id]=true;saveOwnedSkins();
        skinSel[charId]=s.id;saveSkinSel();
        beep(990,.12,'triangle',.06);renderSkins();
      }
    });
    row.appendChild(d);
    paintSkinPreview(cv,s);
  });
}
var CHAR_META={
  archivist:{role:'巡守',tag:'AFTER GRADUATION',lore:'答辩厅的最后一页是空白的。他把失踪学生的名字一个个写回了校园档案。'},
  juan:{role:'输出',tag:'STUDY HARD',lore:'自习室最后一盏灯归他管，笔尖比闹钟响得更早。'},
  sport:{role:'机动',tag:'RUN FAST',lore:'六点晨跑七点五十还在操场，八点整冲进教室。'},
  rich:{role:'成长',tag:'PAY TO WIN',lore:'书包里没有课本，只有一沓没捂热的补习班收据。'},
  xueba:{role:'输出',tag:'TOP SCORE',lore:'考卷发下来的那一刻，他的名字已经写进年级榜第一行。'},
  cike:{role:'暴击',tag:'NIGHT OWL',lore:'白天睡觉，夜里在走廊尽头练飞镖，没人见过他摘口罩。'},
  yangsheng:{role:'续航',tag:'KEEP CALM',lore:'保温杯里泡着枸杞，最后一排的加湿器是他的。'},
  caishen:{role:'收益',tag:'LUCKY',lore:'押题从不落空，食堂阿姨都愿意多给他一勺。'},
  tiebi:{role:'坦克',tag:'HOLD LINE',lore:'校门第一道防线，想混进来的人先过他这一关。'},
  banzhang:{role:'均衡',tag:'CLASS LEADER',lore:'点名册上永远没有他的名字——他在替老师点名。'},
  xuejie:{role:'输出',tag:'SENIOR',lore:'保研名单上的传奇，实验室的激光器只听她的话。'},
  dongmian:{role:'控制',tag:'HIBERNATE',lore:'冬天能睡过三节课，醒来时走廊已经结霜。'},
  liandan:{role:'爆发',tag:'ALCHEMY',lore:'坩埚里煮着不该出现在课表上的东西。'}
};
function charRarity(c){ return c.price<=0?'N':(c.price<=1500?'R':(c.price<=2000?'SR':'SSR')); }
function charPal(c){ var arr=SKINS[c.id]||SKINS.juan; var si=skinSel[c.id]; return arr.find(function(q){return q.id===si&&isSkinOwned(c.id,si);})||arr[0]; }

var _cvT=0,_cvRAF=0;
function paintCharPortrait(){
  var cv=$('charPortrait'); if(!cv) return;
  var c=null; CHARS.forEach(function(k){ if(k.id===charId) c=k; });
  if(!c) c=CHARS[0];
  var x=cv.getContext('2d'); x.imageSmoothingEnabled=false;
  x.clearRect(0,0,cv.width,cv.height);
  var owned=isCharOwned(c.id), pal=charPal(c);
  var bob=Math.sin(_cvT*2.2)*1.5;
  var base=cv.height-14+bob;
  x.fillStyle='rgba(10,6,22,.55)'; x.beginPath(); x.ellipse(cv.width/2, cv.height-9, 34, 8, 0, 0, 6.283); x.fill();
  drawHero(x, c.id, pal, cv.width/2, base, 'idle', Math.floor(_cvT*1.2)%4, 1, 6.25);
  if(!owned){
    x.globalCompositeOperation='source-atop';
    x.fillStyle='rgba(12,8,24,.82)'; x.fillRect(0,0,cv.width,cv.height);
    x.globalCompositeOperation='source-over';
    x.fillStyle='#6e6596'; x.font='34px "FusionPixel",monospace'; x.textAlign='center';
    x.fillText('?', cv.width/2, cv.height/2+12);
  }
}
function charIdleStart(){
  if(_cvRAF) return;
  function tick(ts){
    _cvT+=0.06; paintCharPortrait();
    _cvRAF=requestAnimationFrame(tick);
  }
  _cvRAF=requestAnimationFrame(tick);
}
function charIdleStop(){ if(_cvRAF){ cancelAnimationFrame(_cvRAF); _cvRAF=0; } }

function barSegs(n,max){ var h=''; for(var i=0;i<max;i++) h+='<i class="'+(i<n?'on':'')+'"></i>'; return h; }
function renderCharDetail(){
  var c=null; CHARS.forEach(function(k){ if(k.id===charId) c=k; });
  if(!c) c=CHARS[0];
  var meta=CHAR_META[c.id]||{role:'输出',tag:'SURVIVOR',lore:''};
  var rar=charRarity(c), owned=isCharOwned(c.id);
  var r=$('charRar'); if(r){ r.textContent=owned?rar:'???'; r.className='cv-rar '+(owned?rar:'N'); }
  var ro=$('charRole'); if(ro) ro.textContent=meta.role;
  var nm=$('charNameBig'); if(nm) nm.textContent=owned?c.name:'未解锁身份';
  var tg=$('charTag'); if(tg) tg.textContent=meta.tag;
  var lo=$('charLore'); if(lo) lo.textContent=owned?meta.lore:('解锁条件：'+(c.req&&typeof WEAPONS!=='undefined'&&WEAPONS[c.req]?'先解锁 '+WEAPONS[c.req].name:'金币 '+c.price));
  var bars=$('charBars');
  if(bars){
    function seg(v,base,step){ return Math.max(1,Math.min(5,Math.round((v-base)/step)+1)); }
    var rows=[
      ['生命',seg(c.hp||1,.8,.13),'hp'],
      ['伤害',seg(c.dmg||1,.85,.12),'dmg'],
      ['移速',seg(c.speed||1,.85,.1),'spd'],
      ['经验',seg(c.xp||1,1,.12),'xp'],
      ['暴击',Math.max(1,Math.min(5,1+Math.round((c.crit||0)/.045))),'crit']
    ];
    bars.innerHTML=rows.map(function(r0){
      return '<div class="cv-bar '+r0[2]+'"><em>'+r0[0]+'</em><span class="seg">'+barSegs(r0[1],5)+'</span></div>';
    }).join('');
  }
  var w=$('charWeapon');
  if(w){ var wk=c.start||c.req; var wn=(wk&&typeof WEAPONS!=='undefined'&&WEAPONS[wk])?WEAPONS[wk].name:'——'; w.textContent=owned?wn:'未解锁'; }
  var pa=$('charPassive');
  if(pa){ pa.textContent=owned?String(c.desc||'').split('<br>')[0].replace(/<[^>]+>/g,''):'购买后解锁'; }
  paintCharPortrait();
}

function renderChars(){
  var row=$('charRow'); if(!row) return; row.innerHTML='';
  CHARS.forEach(function(c){
    if(c.id==='archivist'&&!isCharOwned(c.id))return;
    var owned=isCharOwned(c.id), isSel=c.id===charId;
    var d=document.createElement('button');
    d.type='button';
    d.className='rchip'+(isSel?' sel':'')+(owned?'':' locked');
    var cv=document.createElement('canvas'); cv.width=32; cv.height=40;
    var x=cv.getContext('2d'); x.imageSmoothingEnabled=false;
    drawHero(x,c.id,charPal(c),16,38,'idle',0,1,1.55);
    if(!owned){ x.globalCompositeOperation='source-atop'; x.fillStyle='rgba(12,8,24,.46)'; x.fillRect(0,0,32,40); x.globalCompositeOperation='source-over'; }
    d.appendChild(cv);
    var b=document.createElement('b'); b.textContent=c.name;d.title=owned?c.name:'解锁需要 '+c.price+' 金币';d.setAttribute('aria-label',c.name+(owned?'':'，需 '+c.price+' 金币')); d.appendChild(b);
    d.addEventListener('click',function(){
      if(isCharOwned(c.id)){
        charId=c.id; try{ localStorage.setItem('zaoba_cheat_char',charId); }catch(e){}
        beep(660,.07,'triangle',.04);
        renderChars(); renderCharDetail(); renderCharStrip();
        var hn=$('heroName'); if(hn) hn.textContent=c.name;
        return;
      }
      if(c.req&&!isSkillOwned(c.req)){ toast('先解锁'+WEAPONS[c.req].name+'，再招募'+c.name,'lock');openPanel('skillPanel'); return; }
      if(coins<c.price){toast('解锁'+c.name+'需要 '+c.price+' 金币','coin');beep(140,.12,'sawtooth',.04);return;}
      if(!confirm('花费 '+c.price+' 金币解锁'+c.name+'？'))return;
      coins-=c.price; saveCoins(); updateCoinMenu();
      ownedChars[c.id]=true; saveOwnedChars();
      charId=c.id; try{ localStorage.setItem('zaoba_cheat_char',charId); }catch(e){}
      beep(990,.12,'triangle',.06);
      renderChars(); renderCharDetail(); renderCharStrip();
    });
    row.appendChild(d);
  });
  renderCharDetail();
}

/* ---- 地图场景预览（真实场景绘制，按比例适配任意尺寸） ---- */
function mapThumb(cv,M){
  var W=cv.width,H=cv.height,x=cv.getContext('2d');
  var s=W/96;                       /* 基准设计尺寸 96 宽 */
  function r(v){ return Math.round(v*s); }
  x.imageSmoothingEnabled=false;
  x.fillStyle=M.bg; x.fillRect(0,0,W,H);
  var wallH=Math.round(H*.54);
  x.fillStyle=M.deco; x.fillRect(0,0,W,wallH);
  x.fillStyle=M.deco2; x.fillRect(0,wallH-r(4),W,r(4));
  /* 地面砖 */
  var fl=H-wallH, rows=5;
  for(var r0=0;r0<rows;r0++){
    var y=wallH+r0*(fl/rows), hh=fl/rows;
    x.fillStyle='rgba(0,0,0,'+(0.10+r0*0.05).toFixed(2)+')'; x.fillRect(0,y,W,hh);
    for(var cx=0;cx<W;cx+=r(12)){ x.fillStyle=M.grid; x.fillRect(cx,y,1,hh); }
    x.fillStyle=M.grid; x.fillRect(0,y+hh-1,W,1);
  }
  if(M.decoStyle==='window'){
    /* 教室：后墙窗户 + 黑板 + 课桌 */
    for(var i=0;i<3;i++){
      var wx=r(6)+i*r(32);
      x.fillStyle='#0b1630'; x.fillRect(wx,r(8),r(22),r(20));
      x.fillStyle='#1b3563'; x.fillRect(wx+1,r(9),r(20),r(18));
      x.fillStyle='rgba(255,226,150,.8)'; x.fillRect(wx+r(4),r(12),r(2),r(2)); x.fillRect(wx+r(12),r(17),r(2),r(2));
      x.fillStyle=M.deco2; x.fillRect(wx+r(10),r(8),r(2),r(20));
    }
    x.fillStyle='#14301f'; x.fillRect(0,r(30),r(34),r(12));
    x.fillStyle='rgba(228,240,220,.30)'; x.fillRect(r(2),r(32),r(30),1);
    for(var d=0;d<3;d++){
      var dx=r(38)+d*r(22), dy=wallH+r(6)+d*r(4);
      x.fillStyle='#3a2a1e'; x.fillRect(dx,dy,r(16),r(6));
      x.fillStyle='#5a442e'; x.fillRect(dx,dy,r(16),r(2));
      x.fillStyle='#241a14'; x.fillRect(dx+r(2),dy+r(6),r(2),r(4)); x.fillRect(dx+r(12),dy+r(6),r(2),r(4));
    }
  } else if(M.decoStyle==='shelf'){
    /* 图书馆：书架 + 阅读桌 + 台灯 */
    for(var s0=0;s0<4;s0++){
      var sx=r(2)+s0*r(23.5);
      x.fillStyle='#0f1a30'; x.fillRect(sx,r(4),r(20),wallH-r(6));
      for(var b0=0;b0<3;b0++){
        var by=r(8)+b0*r(11);
        x.fillStyle='#22304f'; x.fillRect(sx+1,by,r(18),r(2));
        for(var k=0;k<4;k++){ x.fillStyle=['#c86a5a','#5a8ac8','#c8b45a','#6ac88a'][(s0+k)%4]; x.fillRect(sx+r(2)+k*r(4),by-r(6),r(3),r(6)); }
      }
    }
    x.fillStyle='#2a2038'; x.fillRect(r(30),wallH+r(10),r(36),r(6));
    x.fillStyle='#ffe9a8'; x.fillRect(r(46),wallH+r(4),r(4),r(6));
  } else {
    /* 食堂：窗口 + 餐盘 + 吊灯 */
    for(var t0=0;t0<4;t0++){
      x.fillStyle=M.deco2; x.fillRect(t0*r(24)+r(1),r(4),r(22),wallH-r(14));
      x.fillStyle='rgba(255,255,255,.05)'; x.fillRect(t0*r(24)+r(1),r(4),r(22),1);
    }
    x.fillStyle='#5a3324'; x.fillRect(0,wallH-r(16),W,r(10));
    x.fillStyle='#7f4a30'; x.fillRect(0,wallH-r(16),W,r(2));
    for(var p0=0;p0<4;p0++){ x.fillStyle='rgba(255,206,120,.85)'; x.fillRect(r(12)+p0*r(24),wallH-r(12),r(6),r(4)); }
    for(var t1=0;t1<3;t1++){
      var tx=r(16)+t1*r(30), ty=wallH+r(8)+t1*r(3);
      x.fillStyle='#3a3140'; x.fillRect(tx,ty,r(18),r(5));
      x.fillStyle='#6a5a70'; x.fillRect(tx,ty,r(18),r(1));
    }
  }
  /* 顶灯与光锥 */
  for(var L=0;L<2;L++){
    var lx=W*(L?.66:.32);
    x.fillStyle='#ffe9a8'; x.fillRect(lx-r(5),0,r(10),r(2));
    var gg=x.createLinearGradient(lx,0,lx,H);
    gg.addColorStop(0,'rgba(255,214,140,.14)'); gg.addColorStop(1,'rgba(255,214,140,0)');
    x.fillStyle=gg; x.beginPath(); x.moveTo(lx-r(4),0); x.lineTo(lx+r(4),0); x.lineTo(lx+r(16),H); x.lineTo(lx-r(16),H); x.closePath(); x.fill();
  }
  /* 怪物剪影（近景） */
  x.fillStyle='rgba(255,86,86,.5)'; x.fillRect(W*.5,H-r(14),r(6),r(7)); x.fillRect(W*.6,H-r(10),r(5),r(6));
  x.fillStyle='rgba(255,216,77,.35)'; x.fillRect(W*.72,H-r(16),r(4),r(4));
  /* 暗角 */
  var vg=x.createRadialGradient(W/2,H/2,Math.min(W,H)*.2,W/2,H/2,W*.7);
  vg.addColorStop(0,'rgba(0,0,0,0)'); vg.addColorStop(1,'rgba(0,0,0,.55)');
  x.fillStyle=vg; x.fillRect(0,0,W,H);
}
var MAP_DIFF={teach:'标准',lib:'进阶',canteen:'危险'};
function mapPreview(cv,M){
  var x=cv.getContext('2d'); x.imageSmoothingEnabled=false;
  var W=cv.width,H=cv.height;
  try{
    var full=(typeof mapCanvas==='function')?mapCanvas(M):null;
    if(full&&full.width>800){
      var sh=Math.round(W*H/ W *0 + 300*H/W);
      var sw=Math.round(300*W/H);
      var ox=Math.floor(full.width*0.30), oy=Math.floor(full.height*0.34);
      x.drawImage(full,ox,oy,sw,sh,0,0,W,H);
      var g=x.createRadialGradient(W/2,H*0.45,H*0.15,W/2,H*0.5,W*0.75);
      g.addColorStop(0,'rgba(255,214,140,.05)'); g.addColorStop(1,'rgba(6,4,14,.62)');
      x.fillStyle=g; x.fillRect(0,0,W,H);
      return;
    }
  }catch(e){}
  mapThumb(cv,M);
}
function renderMaps(){
  if(typeof MAPS==='undefined'||!MAPS||!MAPS.length) return;
  var box=$('mapThumbs');
  if(box){
    box.innerHTML='';
    MAPS.forEach(function(m){
      var unlocked=isMapUnlocked(m), sel=m.id===mapId;
      var d=document.createElement('button');
      d.type='button';
      d.className='mthumb'+(sel?' sel':'')+(unlocked?'':' locked');
      var cv=document.createElement('canvas'); cv.width=132; cv.height=92; mapThumb(cv,m);
      d.appendChild(cv);
      var tx=document.createElement('div'); tx.className='mtxt';
      tx.innerHTML='<div class="t1"><b>'+m.name+'</b><span class="df">'+(MAP_DIFF[m.id]||'标准')+'</span></div>'+
        '<div class="ds">'+m.desc+'</div>'+
        (unlocked?'<div class="pk">'+m.perk+'</div>':'<div class="lk">'+m.unlockText+'</div>');
      d.appendChild(tx);
      d.addEventListener('click',function(){
        if(!isMapUnlocked(m)){toast(m.unlockText,'lock');beep(160,.14,'sawtooth',.04);return;}
        mapId=m.id; saveMap(); beep(700,.07,'triangle',.04); renderMaps();
      });
      box.appendChild(d);
    });

  }
  ecKit();$('mapHeroTag').textContent=curMap().name;$('mapHeroDiff').textContent=MAP_DIFF[curMap().id]||'标准';
  var hero=$('mapHero');
  if(hero){
    hero.width=350;hero.height=152;var M=curMap(),x=hero.getContext('2d'),scene=mapCanvas(M),m=_mapMeta[M.id];
    x.imageSmoothingEnabled=false;var x0=WORLD_W/2-175,y0=WORLD_H/2-88;
    x.drawImage(scene,x0,y0,350,152,0,0,350,152);
    m.props.forEach(function(p){if(p.px<x0+350&&p.px+p.art.width>x0&&p.py<y0+152&&p.py+p.art.height>y0)x.drawImage(p.art,p.px-x0,p.py-y0);});
    drawHero(x,charId,currentSkin(),167,109,'walk',2,1,2.3);
    drawMon(x,M.id==='lib'?'book':M.id==='canteen'?'tray':'alarm',247,96,'atk',2,0,1.8);
    x.fillStyle='#0d1a32dc';x.fillRect(0,129,350,23);roomText8(x,M.perk,175,145,12,'#e8e4d6');
  }
}

/* ============ 武器 ============ */
var WEAPON_MAX=16;
