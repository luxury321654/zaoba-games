var TYPES={
 alarm:{name:'迟到闹钟',hp:20,speed:30,dmg:7,xp:2,r:7,color:'#ffd84d',dark:'#c99a1e',shape:'clock'},
 paper:{name:'催交作业纸',hp:13,speed:54,dmg:8,xp:3,r:6,color:'#ff6b6b',dark:'#b03030',shape:'paper'},
 teacher:{name:'点名叫兽',hp:42,speed:24,dmg:10,xp:3,r:8,color:'#c77dff',dark:'#7b3fb0',shape:'teacher'},
 counselor:{name:'辅导员',hp:120,speed:19,dmg:12,xp:8,r:10,color:'#6ea8fe',dark:'#34508f',shape:'human'},
 guard:{name:'铁面保安',hp:170,speed:15,dmg:13,xp:9,r:11,color:'#7fe0c8',dark:'#2f7f74',shape:'human',armored:true},
 bug:{name:'代码虫',hp:8,speed:82,dmg:5,xp:2,r:5,color:'#a6ff8f',dark:'#3d8a35',shape:'bug'},
 book:{name:'飞书',hp:26,speed:70,dmg:9,xp:4,r:7,color:'#9fd8ff',dark:'#3a6b8f',shape:'book',dash:true},
 lamp:{name:'吊灯怪',hp:38,speed:16,dmg:10,xp:5,r:8,color:'#ffe9a8',dark:'#a8873a',shape:'lamp',ranged:true},
 tray:{name:'炸餐盘',hp:22,speed:60,dmg:14,xp:4,r:7,color:'#ffa94d',dark:'#a85a14',shape:'tray',suicide:true},
 mop:{name:'拖把精',hp:210,speed:13,dmg:12,xp:10,r:12,color:'#b7aede',dark:'#5a4d8f',shape:'mop',armored:true},
 coffee:{name:'咖啡怪',hp:16,speed:74,dmg:9,xp:3,r:6,color:'#f2ead0',dark:'#8a5a2b',shape:'coffee'},
 exam:{name:'补考卷',hp:34,speed:34,dmg:11,xp:5,r:7,color:'#ffe3e3',dark:'#b03030',shape:'exam',ranged:true},
 /* 精英怪：独立造型 + 独立技能 */
 e_monitor:{name:'纪检委员',hp:150,speed:30,dmg:14,xp:16,r:11,color:'#c77dff',dark:'#7b3fb0',shape:'elite',eliteKind:true,skill:'summon'},
 e_librarian:{name:'图书管理员',hp:210,speed:22,dmg:15,xp:18,r:11,color:'#9fd8ff',dark:'#3a6b8f',shape:'elite',eliteKind:true,skill:'bookrain',ranged:true},
 e_cook:{name:'食堂大妈',hp:260,speed:26,dmg:16,xp:19,r:12,color:'#ffd9b3',dark:'#b03030',shape:'elite',eliteKind:true,skill:'charge'},
 e_coach:{name:'体育老师',hp:230,speed:44,dmg:17,xp:20,r:11,color:'#ff6b6b',dark:'#8f1d33',shape:'elite',eliteKind:true,skill:'whistle'},
 boss:{name:'期末周 · 监考主宰',hp:1900,speed:24,dmg:19,xp:80,r:20,color:'#ff4d6d',dark:'#8f1d33',shape:'boss',boss:true},
 boss2:{name:'禁书管理员',hp:2300,speed:20,dmg:21,xp:95,r:21,color:'#7ad1ff',dark:'#2a5c8f',shape:'boss',boss:true},
 boss3:{name:'终极打饭阿姨',hp:2600,speed:28,dmg:23,xp:110,r:22,color:'#ffb347',dark:'#8f5a1d',shape:'boss',boss:true}
};
/* ============ 地图（世界观的校园异变区域） ============ */
var MAPS=[
 {id:'teach',name:'第一教学楼',ico:'🏫',desc:'早八铃声最先异变的地方，走廊里全是迟到的闹钟。',
   bg:'#221d38',grid:'rgba(255,255,255,.045)',deco:'#2c2647',deco2:'#3a3360',accent:'#ffd84d',decoStyle:'window',
   glow:'rgba(140,110,255,.12)',
   pool:{alarm:30,paper:22,teacher:20,counselor:10,guard:6,bug:4,coffee:8,exam:6},elites:['e_monitor','e_coach'],
   boss:'boss',mods:{},unlock:function(){return true;},unlockText:'默认开放',
   perk:'标准难度 · 全类型敌人'},
 {id:'lib',name:'图书馆',ico:'📚',desc:'书架在夜里自己换位置，安静得能听见粉笔在空气里写字。',
   bg:'#141a2e',grid:'rgba(140,180,255,.05)',deco:'#1f2a45',deco2:'#2d3d63',accent:'#7ad1ff',decoStyle:'shelf',
   glow:'rgba(80,150,255,.14)',
   pool:{paper:26,teacher:20,counselor:18,book:16,bug:8,lamp:6,exam:6,coffee:4},elites:['e_librarian','e_monitor'],
   boss:'boss2',mods:{xp:1.18,hp:1.08,ranged:1.25},unlock:function(){return (stats.wins||0)>=1;},unlockText:'通关 1 次解锁',
   perk:'远程怪更多 · 经验 +18%'},
 {id:'canteen',name:'学生食堂',ico:'🍜',desc:'打饭窗口后面传来咀嚼声，餐盘自己长了腿。',
   bg:'#2a1b18',grid:'rgba(255,190,120,.05)',deco:'#3a2620',deco2:'#57372a',accent:'#ffa94d',decoStyle:'tile',
   glow:'rgba(255,150,80,.13)',
   pool:{tray:26,mop:14,paper:18,alarm:14,bug:8,guard:8,coffee:12,exam:4},elites:['e_cook','e_coach'],
   boss:'boss3',mods:{coin:1.25,hp:1.15,density:1.3,heal:1.6},unlock:function(){return (stats.kills||0)>=600;},unlockText:'累计击杀 600 解锁',
   perk:'怪更多更肉 · 金币 +25% · 回血掉落更多'}
];
var MAP_EXTRA=[ /* 后续地图的数据规划，暂未开放 */
 {id:'lab',name:'实验中心',hint:'元素反应伤害 +30%'},
 {id:'gym',name:'体育场',hint:'移速上限提升，冲刺怪增多'},
 {id:'dorm',name:'学生宿舍',hint:'夜间视野受限，回血更强'},
 {id:'plaza',name:'校园广场',hint:'BOSS 双形态'},
 {id:'exam',name:'考试中心',hint:'限时生存，超时即失败'},
 {id:'under',name:'地下实验室',hint:'变异精英，掉落特殊收集品'},
 {id:'core',name:'终极异变区域',hint:'最终 BOSS，多阶段剧情战'}
];
var MAP_KEY='zaoba_cheat_map_v1';
var mapId='teach';
try{mapId=localStorage.getItem(MAP_KEY)||'teach';}catch(e){}
function curMap(){for(var i=0;i<MAPS.length;i++)if(MAPS[i].id===mapId)return MAPS[i];return MAPS[0];}
function pickMapKind(){
  var M=(G&&G.map)||MAPS[0],pool=M.pool||{alarm:1};
  var UNLOCK={alarm:0,bug:22,paper:8,teacher:16,counselor:38,guard:52,book:44,lamp:58,tray:72,mop:86};
  var list=[],total=0;
  for(var k in pool){
    if(!TYPES[k])continue;
    if(!G.endless&&G.time<(UNLOCK[k]===undefined?20:UNLOCK[k]))continue;
    list.push({k:k,w:pool[k]});total+=pool[k];
  }
  if(!list.length)return 'alarm';
  var roll=Math.random()*total;
  for(var i=0;i<list.length;i++){roll-=list[i].w;if(roll<=0)return list[i].k;}
  return list[list.length-1].k;
}
function isMapUnlocked(m){try{return !!m.unlock();}catch(e){return m.id==='teach';}}
function saveMap(){try{localStorage.setItem(MAP_KEY,mapId);}catch(e){}}
var COMPLAINTS=['我没玩手机！','老师我错了！','这题我会！','别点名我！','早八人不骗早八人'];

/* ============ 选择一门课：EARLY CLASS 核心差异化系统 ============ */
var COURSE_KEY='zaoba_cheat_course_v1';
var COURSES=[
 {id:'math',name:'高等数学',en:'ADVANCED MATH',sig:'∑',tone:'gold',desc:'精确计算，放大关键一击。',effect:'暴击率 +8% · 暴击伤害 +25% · 移速 -4%',apply:function(g){g.player.crit+=.08;g.player.critMul+=.25;g.speedMul*=.96;}},
 {id:'sport',name:'体育课',en:'PHYSICAL ED.',sig:'跑',tone:'green',desc:'保持移动，用速度掌控战场。',effect:'移动速度 +14% · 最大生命 -5%',apply:function(g){g.speedMul*=1.14;g.player.maxHp*=.95;g.player.hp*=.95;}},
 {id:'chem',name:'化学实验',en:'CHEMISTRY LAB',sig:'⚗',tone:'orange',desc:'扩大实验反应，让范围技能更危险。',effect:'半径和射程 +14% · 伤害 -3%',apply:function(g){g.areaMul*=1.14;g.dmgMul*=.97;}},
 {id:'cs',name:'计算机课',en:'COMPUTER SCIENCE',sig:'01',tone:'cyan',desc:'优化自动武器，让攻击节奏更密集。',effect:'攻击速度 +11% · 最大生命 -4%',apply:function(g){g.rateMul*=1.11;g.player.maxHp*=.96;g.player.hp*=.96;}},
 {id:'english',name:'英语课',en:'ENGLISH',sig:'A+',tone:'pink',desc:'强化远程弹道与追踪效率。',effect:'弹道速度 +16% · 经验获取 -5%',apply:function(g){g.projMul*=1.16;g.xpMul*=.95;}},
 {id:'library',name:'图书馆自习',en:'LIBRARY STUDY',sig:'书',tone:'blue',desc:'沉下心积累知识，更快完成构筑。',effect:'经验获取 +18% · 伤害 -4%',apply:function(g){g.xpMul*=1.18;g.dmgMul*=.96;}}
];
var NO_COURSE={id:'none',name:'课程未选',effect:'不带课程加成或减益',apply:function(){}};
var courseId='none';
try{courseId=localStorage.getItem(COURSE_KEY)||'none';}catch(e){}
if(!COURSES.some(function(c){return c.id===courseId;}))courseId='none';
function currentCourse(){return COURSES.filter(function(c){return c.id===courseId;})[0]||NO_COURSE;}
function renderCourseDeck(){
 var box=$('courseDeck');if(!box)return;ecKit();
 box.innerHTML='';
 COURSES.forEach(function(c){
  var b=document.createElement('button');b.type='button';
  b.className='course-card tone-'+c.tone+(c.id===courseId?' selected':'');
  b.setAttribute('aria-pressed',c.id===courseId?'true':'false');
  b.innerHTML='<span class="course-sigil">'+ecPic(({math:'critdmg',sport:'speed',chem:'beaker',cs:'rate',english:'proj',library:'nova'})[c.id])+'</span><span class="course-meta"><b>'+c.name+'</b><small>'+c.en+'</small><i>'+c.desc+'</i><em>'+c.effect+'</em></span><span class="course-check">'+(c.id===courseId?'已选':'选择')+'</span>';
  b.addEventListener('click',function(){courseId=c.id;try{localStorage.setItem(COURSE_KEY,courseId);}catch(e){}renderCourseDeck();beep(640,.07,'triangle',.025);});
  box.appendChild(b);
 });
}

/* ============ 校园章节档案：由真实游戏进度解锁 ============ */
var CHRONICLES=[
 {id:1,title:'第一章 · 早八危机',tag:'THE FIRST BELL',need:function(){return true;},body:'清晨的校园本该只有脚步声。直到那只停摆多年的钟突然敲响，教学楼的门牌开始改变，走廊尽头涌出一群不肯下课的闹钟。你必须先活下来。'},
 {id:2,title:'第二章 · 图书馆禁区',tag:'THE SILENT STACKS',need:function(){return (stats.kills||0)>=100;},body:'图书馆的借阅记录出现了不存在的读者。管理员把最后一把钥匙交给你，只留下一句提醒：不要回应书架深处传来的点名声。'},
 {id:3,title:'第三章 · 食堂异变',tag:'THE LAST LUNCH',need:function(){return (stats.kills||0)>=300;},body:'午餐窗口准时开门，但菜单上出现了第十三道菜。餐盘开始移动，蒸汽里传出低语。所有食堂广播都在重复同一个编号。'},
 {id:4,title:'第四章 · 实验楼秘密',tag:'THE UNFINISHED EXPERIMENT',need:function(){return (stats.wins||0)>=1;},body:'一份被涂改的实验报告指向校园地下。实验并没有失败，它只是找到了新的宿主。有人一直在用课程表记录异变发生的时间。'},
 {id:5,title:'第五章 · 校园真相',tag:'THE HIDDEN TIMETABLE',need:function(){return (stats.wins||0)>=3;},body:'六门课程并非随机排列。每一门课都对应一种异常规律，而早八铃声只是启动程序。真正的课程表，藏在所有地图重叠的地方。'},
 {id:6,title:'第六章 · 最终考试',tag:'THE FINAL EXAM',need:function(){return (stats.wins||0)>=5;},body:'最后一间教室没有门，也没有窗。黑板上写着所有幸存者的名字。主考官终于现身，而这一次，试卷上的题目只有一个：你是否准备好结束这场循环？'}
];
function renderChronicle(){
 var box=$('loreList');if(!box)return;box.innerHTML='';
 var unlocked=0;
 CHRONICLES.forEach(function(ch){
  var ok=!!ch.need();if(ok)unlocked++;
  var el=document.createElement('article');el.className='lore-card'+(ok?' unlocked':' locked');
  el.innerHTML='<div class="lore-number">'+String(ch.id).padStart(2,'0')+'</div><div class="lore-copy"><small>'+ch.tag+'</small><b>'+ch.title+'</b><p>'+(ok?ch.body:'档案尚未解密。继续探索校园、积累击杀并完成生存挑战。')+'</p></div><span class="lore-state">'+(ok?'已解密':'未解锁')+'</span>';
  box.appendChild(el);
 });
 var sum=$('chronicleSummary');if(sum)sum.textContent='已解密 '+unlocked+' / '+CHRONICLES.length+' 章';
}

/* ============ 状态 ============ */
var G=null,keys=new Set(),joy=null,enemySeq=1;
var best=0;
try{best=parseInt(localStorage.getItem('zaoba_cheat_best')||'0',10)||0;}catch(e){}
$('bestMenu').textContent=best;

function openingStats(){
  var G;
  var c=CHARS.filter(function(x){return x.id===charId&&isCharOwned(x.id);})[0]||CHARS[0];
  var hp0=76*c.hp+meta.hp*15;
  var M=curMap();
  G={
    rng9:(typeof runSeed10!=='undefined'&&runSeed10)||((Date.now()>>>0)||1),state:'playing',time:0,kills:0,coins:0,level:1,xp:0,xpNext:xpNeed(1),pending:0,wave:1,
    map:M,bossKind:M.boss||'boss',
    player:{x:WORLD_W/2,y:WORLD_H/2,r:6,hp:hp0,maxHp:hp0,speed:84,dmg:10,
      crit:(c.crit||.05)+meta.crit*.03,critMul:2,magnet:92*(1+meta.magnet*.1)*(c.magnet||1),regen:c.regen||0,invuln:0,face:1,walk:0,orbCd:0},
    dmgMul:c.dmg*(1+.1*meta.dmg)*.85,rateMul:(c.rate||1)*(1+.05*meta.rate),speedMul:(isFinite(c.speed)&&c.speed>0?c.speed:1)*(1+.05*meta.speed),
    xpMul:c.xp*(1+.1*meta.xp),armor:(c.armor||0)+meta.armor*.02,luck:(c.luck||0)+meta.luck*.03,
    coinMul:(c.coinMul||1)*(1+meta.coin*.08),areaMul:1,projMul:1,pierceBonus:0,lifesteal:0,
    weapons:[],pass:{},turrets:[],drones:[],haloT:0,
    enemies:[],bullets:[],ebullets:[],inkshots:[],gems:[],coinDrops:[],drops:[],zones:[],fx:[],parts:[],texts:[],
    spawnT:.8,bossSpawned:false,boss:null,nextBoss:0,
    cam:{x:0,y:0},shake:0,hurt:0,hitstop:0,
    up:{},choices:[],endless:false,winShown:false,winCounted:false,creditAdded:false,creditGain:0,
    blessing:null,
    hintT:10,banner:null
  };
  if(M.mods){
    if(M.mods.xp)G.xpMul*=M.mods.xp;
    if(M.mods.coin)G.coinMul*=M.mods.coin;
    if(M.mods.dmg)G.dmgMul*=M.mods.dmg;
  }
  if(pendingDaily){
    var dm=dailyMod();
    G.daily=Object.assign({},dm);
    G.xpMul*=dm.xp||1;G.coinMul*=dm.coin||1;G.dmgMul*=dm.dmg||1;
  }
  if(blessPick){
    for(var bi=0;bi<BLESSINGS.length;bi++)if(BLESSINGS[bi].id===blessPick){
      G.blessing={id:BLESSINGS[bi].id,name:BLESSINGS[bi].name,ico:BLESSINGS[bi].ico};
      BLESSINGS[bi].apply(G);break;
    }
  }
  G.course=courseId==='none'?null:{id:currentCourse().id,name:currentCourse().name};
  currentCourse().apply(G);
  applyCampus8(G,c.id);
  weekOpening8(G);
  G.startWeapon=c.start;
  return G;
}
function newGame(){
  G=openingStats();
  initAction8(G);
  addWeapon(G.startWeapon,true);syncBuilds8(false);
  if(meta.startLv){
    meta.startLv=clamp(Math.floor(meta.startLv),0,100);
    for(var sl=0;sl<meta.startLv;sl++){G.level++;G.xpNext=xpNeed(G.level);}
    G.pending=meta.startLv;
    banner('提前预习：开局 +'+meta.startLv+' 级','#7cfc9a');
  }
  joy=null;$('joy').style.display='none';$('hint').style.opacity='1';
  renderWeapons();updateHUD();
}

function addWeapon(id,silent){
  if(G.weapons.some(function(w){return w.id===id;}))return;
  G.weapons.push({id:id,lv:1,cd:0,angle:Math.random()*6.28});
  if(!silent)beep(920,.12,'triangle',.05);
}
function renderWeapons(){
  var bar=$('weaponBar');bar.innerHTML='';
  G.weapons.forEach(function(w){
    var def=WEAPONS[w.id],d=document.createElement('div');
    d.className='wicon'+(w.awakened?' evo awake8':w.evolved?' evo':'');
    var pips='';var pipN=8,filled=Math.round(Math.min(1,w.lv/def.max)*pipN);
    for(var i=0;i<pipN;i++)pips+='<i class="'+(i<filled?'on':'')+'"></i>';
    var ico=w.evolved?EVO[w.id].ico:def.ico;
    var nm=evoTitle8(w);
    d.innerHTML=ecPic(evoIcon8(w))+'<span class="pip">'+pips+'</span>'+(w.evolved?'':'<span class="lvnum">'+w.lv+'</span>');
    d.title=nm+' Lv.'+w.lv+(w.awakened?'（觉醒）':w.evolved?'（超武）':'');
    bar.appendChild(d);
  });
}

/* ============ 校园随机事件（真实影响战斗） ============ */
/* Ordinary foes gain durability as the round matures, not as the player upgrades.
   Keep soft pick-up fodder fragile. Heavier enemies serve as the durable contrast. */
function steadyHealth8(kind,t,elite,time){
  if(t.boss||elite)return 1;
  if(kind==='paper'||kind==='bug'||kind==='coffee'||kind==='tray')return 1;
  var main = clamp((time-14)/55,0,1)*.08+clamp((time-68)/68,0,1)*.04;
  var lesson = (kind==='alarm'?.075:0)*(1-clamp((time-12)/47,0,1));
  var steel = (kind==='guard'||kind==='mop'?.19:kind==='counselor'?.06:0)*clamp((time-36)/54,0,1);
  return 1+main+lesson+steel;
}
// Relative to the original health curve. Time-based, independent of player level.
var BALANCE_HEALTH9={normal:[1.6,2],elite:[2,2.5],boss:[3.5,4.5],summon:[1.5,1.9],rampSeconds:180};
function challengeHealth9(t,elite,time,summon){
  var band=BALANCE_HEALTH9[summon?'summon':t.boss?'boss':elite||t.eliteKind?'elite':'normal'];
  return band[0]+(band[1]-band[0])*clamp(time/BALANCE_HEALTH9.rampSeconds,0,1);
}
function spawnEnemy(kind,elite,entry){
  var p=G.player,a=entry?entry.a:Math.random()*Math.PI*2,d=entry?entry.d:235+Math.random()*55;
  var x=clamp(p.x+Math.cos(a)*d,12,WORLD_W-12),y=clamp(p.y+Math.sin(a)*d,12,WORLD_H-12);
  /* 出生点落在桌椅/柱子/墙里就往内挪，避免一出生就卡在家具中 */
  var guard=0;
  while(insideSolid(x,y)&&guard++<8){
    a+=0.9;x=clamp(p.x+Math.cos(a)*d,12,WORLD_W-12);y=clamp(p.y+Math.sin(a)*d,12,WORLD_H-12);
  }
  var t=TYPES[kind]||TYPES.alarm;
  if(insideSolid(x,y)||guard>=8){var xy={x:x,y:y};resolveSolids(xy,9);x=clamp(xy.x,12,WORLD_W-12);y=clamp(xy.y,12,WORLD_H-12);}
  if(t.eliteKind)elite=true;
  var M=G.map||MAPS[0];
  // 血量曲线：前期保持爽快，中后期指数抬升，避免被高等级武器一路秒穿
  var hpMul=(1+(G.wave-1)*.24+G.time/130)*Math.pow(1.045,G.wave-1);
  if(t.boss)hpMul=1+G.time/120;
  if(elite&&!t.eliteKind){hpMul*=4.6;}
  hpMul*=steadyHealth8(kind,t,elite,G.time);
  hpMul*=challengeHealth9(t,elite,G.time,false);
  if(M.mods&&M.mods.hp)hpMul*=M.mods.hp;
  if(G.daily&&G.daily.hp)hpMul*=G.daily.hp;
  G.enemies.push({id:enemySeq++,kind:kind,elite:!!elite,x:x,y:y,r:t.r*(elite&&!t.eliteKind?1.45:1),
    hp:t.hp*hpMul,maxHp:t.hp*hpMul,speed:t.speed*(elite&&!t.eliteKind?.82:1)*(.9+Math.random()*.25)*(G.daily&&G.daily.spd?G.daily.spd:1),
    dmg:t.dmg,xp:t.xp*(elite?5:1),hit:0,phase:Math.random()*6.28,kx:0,ky:0,orbCd:0,shootCd:1.6+Math.random()*1.4,
    strafe:Math.random()<.5?1:-1,el:{},burn:0,burnDmg:0,charge:0,marked:0,atkT:0,skillCd:3+Math.random()*2,
    armored:!!t.armored,dash:!!t.dash,suicide:!!t.suicide,ranged:!!t.ranged,boss:!!t.boss,
    bossPhase:0,dashCd:1.2+Math.random()*1.5,tele:null,invuln:0});
}
function addText(x,y,txt,color,size){
  if(!visible8(x-G.cam.x,y-G.cam.y,16))return;
  if(G.texts.length>90&&size<10)return;
  if(G.texts.length>=115)G.texts.splice(0,1);
  G.texts.push({x:x,y:y,txt:txt,color:color||'#fff',size:size||8,life:.9,max:.9,vx:(Math.random()-.5)*16,pop:0});}
function burst(x,y,color,n,spd){
  for(var i=0;i<(n||6);i++){var a=Math.random()*6.28,sp=(spd||55)*(0.4+Math.random());
    G.parts.push({x:x,y:y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,life:.35+Math.random()*.3,max:.65,color:color,size:1+Math.random()*2.2});}
  if(G.parts.length>460)G.parts.splice(0,G.parts.length-460);
}
// 命中火花：发光圆点，速度更快、寿命更短
function spark(x,y,color,n,spd){
  for(var i=0;i<(n||5);i++){var a=Math.random()*6.28,sp=(spd||85)*(0.35+Math.random()*.9);
    G.parts.push({x:x,y:y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,life:.2+Math.random()*.22,max:.42,
      color:color,size:1.1+Math.random()*1.7,glow:true});}
  if(G.parts.length>460)G.parts.splice(0,G.parts.length-460);
}
// 统一命中反馈：火花 + 冲击环，暴击额外星芒与震屏
function hitFx(x,y,color,crit){
  spark(x,y,color,crit?8:3,crit?150:100);
  if(G.fx.length<100)G.fx.push({kind:'impact9',x:x,y:y,a:Math.atan2(y-G.player.y,x-G.player.x),life:.14,max:.14,color:color,crit:crit});
  G.fx.push({kind:'ring',x:x,y:y,r:2,maxR:crit?23:13,life:crit?.26:.17,max:crit?.26:.17,
    color:crit?'#ffe27a':color,w:crit?2.6:1.7});
  if(crit){G.fx.push({kind:'star',x:x,y:y,life:.2,max:.2,color:'#fff6c8'});requestImpact9(.035);G.shake=Math.max(G.shake,2.6);}
  if(G.fx.length>150)G.fx.splice(0,G.fx.length-150);
}
function muzzle(x,y,ang,color){
  G.fx.push({kind:'muzzle',x:x,y:y,a:ang,life:.1,max:.1,color:color});
}
function banner(txt,color){G.banner={txt:txt,color:color||'#ffd84d',life:2,max:2};}
function eventBanner(name,txt,color){G.evB={name:name,txt:txt,color:color||'#ffd84d',life:3.6,max:3.6};}

/* ============ 元素附着 / 反应 ============ */
function applyElement(e,elem,dmg){
  if(!elem||!ELEMENTS[elem]||e.dead)return;
  if(!e.el)e.el={};
  for(var k in e.el){
    if(k!==elem&&e.el[k]>0){
      var r=reactionFor(elem,k);
      if(r){e.el[k]=0;e.el[elem]=0;triggerReaction(e,r,dmg);return;}
    }
  }
  e.el[elem]=3.2;
  if(elem==='fire'){e.burn=3.0;e.burnDmg=Math.max(1,dmg*.14);}
  else if(elem==='ice'){e.slow=Math.max(e.slow||0,1.4);}
  else if(elem==='energy'){e.charge=3.0;}
  else if(elem==='knowledge'){e.marked=3.0;}
}
function triggerReaction(e,r,dmg){
  var col=r.color;
  G.fx.push({kind:'ring',x:e.x,y:e.y,r:4,maxR:r.id==='freeze'?64:52,life:.3,max:.3,color:col,w:3});
  G.fx.push({kind:'flash',x:e.x,y:e.y,r:r.id==='overload'?48:38,life:.18,max:.18,color:col});
  addText(e.x,e.y-e.r-9,r.name,col,10);
  spark(e.x,e.y,col,14,150);
  G.shake=Math.max(G.shake,3.2);
  beep(r.id==='overload'?520:r.id==='freeze'?760:r.id==='homing'?980:420,.1,'square',.03);
  if(r.id==='overload'){
    damageArea(e.x,e.y,56,dmg*.9,'#ffd84d');
  }else if(r.id==='freeze'){
    G.zones.push({x:e.x,y:e.y,r:64,life:3,max:3,tick:.4,interval:.4,tickDmg:dmg*.32,slow:.5,color:'#9fd8ff'});
  }else if(r.id==='homing'){
    for(var i=0;i<3;i++){
      var t2=G.enemies[Math.floor(Math.random()*G.enemies.length)];
      if(!t2||t2.dead)continue;
      var a=Math.atan2(t2.y-e.y,t2.x-e.x);
      G.bullets.push({x:e.x,y:e.y,vx:Math.cos(a)*260,vy:Math.sin(a)*260,dmg:dmg*.6,crit:false,r:3,
        range:Math.round(r.range*G.areaMul),traveled:0,pierce:1,hits:[],color:'#c77dff',home:true,wid:'halo'});
    }
  }else if(r.id==='chain'){
    var hitN=0;
    for(var j=0;j<G.enemies.length&&hitN<4;j++){
      var o=G.enemies[j];
      if(o.dead||o===e)continue;
      if(dist2(e.x,e.y,o.x,o.y)<130*130){
        hitN++;
        damageEnemy(o,dmg*.5,false,0,0,'#ff6b9d');
        G.fx.push({kind:'bolt',pts:[{x:e.x,y:e.y},{x:o.x,y:o.y}],life:.14,max:.14});
      }
    }
  }
}
function damageArea(x,y,radius,dmg,color){
  for(var i=G.enemies.length-1;i>=0;i--){
    var e=G.enemies[i];
    if(e.dead)continue;
    if(dist2(x,y,e.x,e.y)<(radius+e.r)*(radius+e.r)){
      var a=Math.atan2(e.y-y,e.x-x);
      damageEnemy(e,dmg,false,Math.cos(a)*26,Math.sin(a)*26,color);
    }
  }
}

/* ============ 升级 ============ */

/* EVO8_WIRED */

function requestImpact9(duration){
  if((G.impactReady9||0)>G.time)return;
  G.hitstop=Math.max(G.hitstop||0,duration);G.impactReady9=G.time+.16;
}
