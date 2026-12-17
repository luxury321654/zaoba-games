/* Campus file schema. Uses existing coins & credits; Practice is earned progress,
   not a spendable currency. Codex v7.1 save keys remain untouched. */
var PROFILE8_KEY='zaoba_cheat_campus_v8';
var SLOT8=[
 {id:'bag',name:'书包',ico:'bag',stats:['magnet','ward'],items:['晨读双肩包','铁皮书箱','星轨书包','深海书匣','天穹行囊','校史档案箱']},
 {id:'pen',name:'文具',ico:'pen',stats:['dmg','range'],items:['珐琅水笔','特别加长尺','极光签字笔','量子圆规','流星钢笔','真理刻度尺']},
 {id:'shoe',name:'鞋子',ico:'speed',stats:['speed','dodge'],items:['楼梯跑鞋','巡楼板鞋','逐风球鞋','幻影步靴','追光跑鞋','星际漫游靴']},
 {id:'uniform',name:'校服',ico:'skin',stats:['hp','armor'],items:['联赛校服','防风外套','黎明战袍','夜巡披风','荣誉毕业袍','天穹制服']},
 {id:'trinket',name:'饰品',ico:'crit',stats:['crit','rate'],items:['考场钥匙扣','风铃手链','星辰胸针','时序怀表','太阳徽章','永昼手环']},
 {id:'pass',name:'学生证',ico:'codex',stats:['xp','regen'],items:['阅览室证件','全勤学生卡','天才通行证','永续借阅卡','校长特批证','创始人学籍卡']}
];
var QUALITY8=[
 {name:'白色',color:'#b6c7e2',factor:1},
 {name:'绿色',color:'#86dfbb',factor:1.6},
 {name:'蓝色',color:'#8dc8fe',factor:2.4},
 {name:'紫色',color:'#d9afff',factor:3.5},
 {name:'金色',color:'#ffda78',factor:5},
 {name:'彩虹',color:'#ff8fda',factor:7}
];
var ATTRIBUTE8={
  dmg:['伤害',.014],range:['弹道射程',.026],hp:['最大生命',2],speed:['移速',.016],armor:['减伤',.011],
  ward:['开局护盾',3],crit:['暴击率',.009],rate:['攻速',.014],xp:['经验',.018],magnet:['拾取范围',.032],
  regen:['每秒回复',.19],dodge:['闪避率',.01],area:['范围伤害半径',.014],luck:['宝箱掉落率',.012],coin:['金币收入',.016]
};
var ROLE8={
 juan:{att:'dmg',gift:'卷面验算',what:'开局额外 +6% 伤害',extra:{dmg:.06},mode:'红笔订正',type:'ink',elem:'knowledge',badge:'考'},
 sport:{att:'speed',gift:'冲刺训练',what:'开局额外 +6% 移速',extra:{speed:.06},mode:'运动场回弹',type:'dash',elem:'chaos',badge:'跑'},
 rich:{att:'xp',gift:'私人补课',what:'开局额外 +7% 经验',extra:{xp:.07},mode:'金色派发',type:'gold',elem:'energy',badge:'财'},
 xueba:{att:'rate',gift:'提早交卷',what:'开局额外 +6% 攻速',extra:{rate:.06},mode:'试卷归档',type:'ink',elem:'knowledge',badge:'满'},
 cike:{att:'crit',gift:'熄灯潜行',what:'开局额外 +5% 闪避率',extra:{dodge:.05},mode:'夜猫飞影',type:'dash',elem:'chaos',badge:'夜'},
 yangsheng:{att:'hp',gift:'后排茶歇',what:'每秒额外回复 0.5 生命',extra:{regen:.5},mode:'枸杞补给',type:'heal',elem:'energy',badge:'茶'},
 caishen:{att:'coin',gift:'开门见喜',what:'开局额外 +8% 金币收入',extra:{coin:.08},mode:'福袋连锁',type:'gold',elem:'energy',badge:'福'},
 tiebi:{att:'armor',gift:'值班防线',what:'开局额外获得 12 点护盾',extra:{ward:12},mode:'盾墙反震',type:'heal',elem:'energy',badge:'守'},
 banzhang:{att:'area',gift:'点到为止',what:'开局额外 +5% 范围伤害半径',extra:{area:.05},mode:'班级点名',type:'ink',elem:'knowledge',badge:'班'},
 xuejie:{att:'crit',gift:'实验校准',what:'开局额外 +4% 暴击率',extra:{crit:.04},mode:'棱镜齐射',type:'beam',elem:'energy',badge:'光'},
 dongmian:{att:'armor',gift:'绒衣保暖',what:'开局额外 +4% 减伤',extra:{armor:.04},mode:'起床霜暴',type:'frost',elem:'ice',badge:'眠'},
 liandan:{att:'dmg',gift:'有机配方',what:'开局额外 +5% 范围伤害半径',extra:{area:.05},mode:'炼金返流',type:'burn',elem:'fire',badge:'炼'},
 archivist:{att:'area',gift:'整理档案',what:'开局额外 +6% 范围伤害半径、+5% 射程',extra:{area:.06,range:.05},mode:'归档脉冲',type:'beam',elem:'knowledge',badge:'档'}
};
function int8(n,min,max,other){
  return Number.isFinite(+n)?clamp(Math.floor(+n),min,max):(other==null?min:other);
}
function readCampus8(){
  var d={p:Object.create(null),bag:[],wear:Object.create(null),maps:Object.create(null),medals:Object.create(null),serial:0},old={};
  try{old=JSON.parse(localStorage.getItem(PROFILE8_KEY)||'{}')||{};}catch(ignore){}
  Object.keys(ROLE8).forEach(function(id){
    var p0=(old.p||{})[id];if(p0)d.p[id]={lv:int8(p0.lv,1,30),runs:int8(p0.runs,0,999999),study:int8(p0.study,0,999999)};
  });
  if(Array.isArray(old.bag)){
    var already=new Set();
    d.bag=old.bag.slice(0,180).filter(function(g){
      if(!g||!/^g[0-9]{1,12}$/.test(g.id)||already.has(g.id)||!SLOT8.some(function(s){return s.id===g.slot;}))return false;
      already.add(g.id);return true;
    }).map(function(g){
      return {id:g.id,slot:g.slot,quality:int8(g.quality,0,5),alt:int8(g.alt,0,5),lv:int8(g.lv,0,10),family:gearSet8(g)?g.family:dropFamily8('',g),locked:g.locked===true};
    });
  }
  SLOT8.forEach(function(slot){
    var id=(old.wear||{})[slot.id];if(id&&d.bag.some(function(g){return g.id===id&&g.slot===slot.id;}))d.wear[slot.id]=id;
  });
  ['teach','lib','canteen'].forEach(function(k){
    var n=(old.maps||{})[k]||{};d.maps[k]={clears:int8(n.clears,0,999999),bosses:int8(n.bosses,0,999999),best:int8(n.best,0,999999)};
  });
  ['train','equip','sharpen','graduate','triad','bosses','build','treasure','daily','practice'].forEach(function(k){d.medals[k]=(old.medals||{})[k]===true;});
  d.serial=Math.max(int8(old.serial,0,999999999999),...d.bag.map(function(g){return Number(g.id.slice(1));}),0);
  if(/^\d{4}-\d{2}-\d{2}$/.test(String(old.purchaseDay||'')))d.purchaseDay=old.purchaseDay;
  if(old.supply23&&['war','guardian','scholar'].includes(old.supply23.id))d.supply23={id:old.supply23.id};
  if(/^\d{4}-\d{2}-\d{2}$/.test(String(old.supplyPurchase23||'')))d.supplyPurchase23=old.supplyPurchase23;
  return d;
}
var prof8=readCampus8();
function saveCampus8(){try{localStorage.setItem(PROFILE8_KEY,JSON.stringify(prof8));}catch(ignore){}}
function student8(id){if(!ROLE8[id])id='juan';return prof8.p[id]||(prof8.p[id]={lv:1,runs:0,study:0});}
function gear8(id){return prof8.bag.find(function(i){return i.id===id;});}
function slot8(id){return SLOT8.find(function(s){return s.id===id;});}
function itemLabel8(g){return slot8(g.slot).items[g.alt];}
function num8(n){return Math.round(n*100)/100;}
function gearValue8(g){
  var att=slot8(g.slot).stats[g.alt%2],a=ATTRIBUTE8[att],q=QUALITY8[g.quality];
  return [att,num8(a[1]*q.factor*(1+g.lv*.16)*100)/100];
}
function valueText8(att,n){
  var a=ATTRIBUTE8[att],raw=att==='hp'||att==='ward'||att==='regen';
  return a[0]+' +'+num8(raw?n:n*100)+(raw?'':'%');
}
function gearScore8(g){return (g.quality+1)*12+g.lv*3;}
function ownedGear8(){return SLOT8.map(function(s){return gear8(prof8.wear[s.id]);}).filter(Boolean);}
function trainNeed8(lv){return lv*28+Math.floor(lv*lv*.46);}
function trainCost8(lv){return 9+lv*4+Math.floor(lv/5)*3;}
function canTrain8(id){var p=student8(id);return p.lv<30&&p.study>=trainNeed8(p.lv)&&meta.credit>=trainCost8(p.lv);}
function improveCost8(g){return 55+g.quality*65+g.lv*55+g.lv*g.lv*8;}
function breakValue8(g){return 35+g.quality*70+g.lv*33;}
function equip8(g){
  var old=prof8.wear[g.slot];if(old===g.id)delete prof8.wear[g.slot];else prof8.wear[g.slot]=g.id;
  saveCampus8();
}
function roleMods8(id,level){
  var p=level==null?student8(id).lv:level,info=ROLE8[id],a=info.att,d=Object.create(null),base=ATTRIBUTE8[a][1];
  d[a]=Math.round(base*(Math.floor(p/5)*.72+Math.sqrt(Math.max(0,p-1))*.58)*10000)/10000;
  if(p>=10)Object.keys(info.extra).forEach(function(k){d[k]=(d[k]||0)+info.extra[k];});
  if(p>=30){d.hp=(d.hp||0)+7;d.dmg=(d.dmg||0)+.045;d.ward=(d.ward||0)+7;}
  return d;
}
function applyModifiers8(g,m){
  function n(k){return m[k]||0;}
  var p=g.player;p.maxHp+=n('hp');p.hp+=n('hp');p.crit=Math.min(1,p.crit+n('crit'));
  p.regen+=n('regen');p.magnet*=1+n('magnet');
  g.ward=(g.ward||0)+n('ward');g.dodge=Math.min(.42,(g.dodge||0)+n('dodge'));
  g.dmgMul*=1+n('dmg');g.speedMul*=1+n('speed');g.rateMul*=1+n('rate');g.xpMul*=1+n('xp');g.coinMul*=1+n('coin');
  g.armor=Math.min(.5,g.armor+n('armor'));g.luck+=n('luck');g.areaMul*=1+n('area');
  g.rangeMul=(g.rangeMul||1)*(1+n('range'));
}
function applyCampus8(g,id){
  var inf=ROLE8[id],p=student8(id);
  g.campus={id:id,lv:p.lv,name:inf.mode,timer:5,medal:false,items:ownedGear8().map(function(i){return i.id;})};
  applyModifiers8(g,roleMods8(id));
  var bond=activeBond8(id);if(bond&&bond.active)applyModifiers8(g,bond.row[4]);
  var d=Object.create(null);
  ownedGear8().forEach(function(i){var a=gearValue8(i);d[a[0]]=(d[a[0]]||0)+a[1];});
  applyGearSets8(g,d);
  applyModifiers8(g,d);
}
function grantLoot8(hint,quality,source){
  if(source!=='mob23'||prof8.bag.length>=180)return null;
  var slot=SLOT8[prof8.serial%6],g={id:'g'+(++prof8.serial),slot:slot.id,quality:quality,alt:Math.floor(Math.random()*6),lv:0};
  if(!Number.isInteger(g.quality))g.quality=0;
  g.family=dropFamily8(hint,g);g.locked=false;
  prof8.bag.push(g);return g;
}
function rewardsCampus8(win){
  if(G.campusPaid)return;
  if(G.time<18){G.campusPaid=true;G.campusEarned={study:0,gear:G.gearLoot23||[],bonus:0,full:!!G.gearFull23};saveCampus8();return;}
  G.campusPaid=true;
  var id=G.campus?G.campus.id:charId,ps=student8(id),m=prof8.maps[G.map.id]||prof8.maps.teach;
  var study=Math.floor(G.time*.3+Math.min(G.kills,250)*.19+G.level*2+(win?35:0));
  ps.runs++;ps.study=Math.min(999999,ps.study+study);
  m.best=Math.max(m.best,Math.floor(G.time));
  if(win)m.clears++;
  m.bosses+=G.campusBosses||0;
  var lst=G.gearLoot23||[],bonus=85*(G.campusBosses||0);
  if(bonus){coins+=bonus;saveCoins();}
  saveCampus8();G.campusEarned={study:study,gear:lst,bonus:bonus,full:!!G.gearFull23};
}
function specialCampus8(dt){
  var q=G.campus;if(!q||q.lv<20)return;
  var role=ROLE8[q.id],p=G.player;q.timer-=dt;
  if(q.timer>0)return;
  if(!G.enemies.length){q.timer=.7;return;}
  q.timer=q.lv===30?6.6:8.4;p.castT=.33;if(q.lv===30)p.awakeT=.73;
  var tint=CAST8[q.id].bright,col=role.elem,damage=(11+q.lv*.42)*G.dmgMul,range=role.type==='beam'?215:106;
  var list=G.enemies.filter(function(e){return !e.dead&&dist2(p.x,p.y,e.x,e.y)<(range+e.r)*(range+e.r);});
  list.sort(function(a,b){return dist2(p.x,p.y,a.x,a.y)-dist2(p.x,p.y,b.x,b.y);});
  if(!list.length){q.timer=1.1;return;}
  var n=role.type==='beam'?3:6,who=list[0],x=p.x,y=p.y;
  if(role.type==='beam'){
    for(var h=0;h<Math.min(n,list.length);h++){
      var e=list[h];G.fx.push({kind:'beam',x1:x,y1:y,x2:e.x,y2:e.y,color:tint,life:.23,max:.23});
      damageEnemy(e,damage*1.5,false,0,0,tint,col);
    }
  }else{
    if(role.type==='ink'||role.type==='burn'){x=who.x;y=who.y;range=62;}
    for(var h=0;h<list.length&&n>0;h++){
      var e=list[h];if(dist2(x,y,e.x,e.y)>(range+e.r)*(range+e.r))continue;
      var a=Math.atan2(e.y-y,e.x-x);
      damageEnemy(e,damage,false,Math.cos(a)*31,Math.sin(a)*31,tint,col);n--;
      if(role.type==='frost')e.slow=Math.max(.85,e.slow||0);
    }
    if(role.type==='gold')G.coinDrops.push({x:who.x,y:who.y,age:0});
    if(role.type==='heal'){p.hp=Math.min(p.maxHp,p.hp+3);G.ward=Math.min(30,(G.ward||0)+4);}
    if(role.type==='dash'){p.invuln=Math.max(p.invuln,.38);}
    G.fx.push({kind:'ring',x:x,y:y,r:4,maxR:range,life:.42,max:.42,color:tint,w:4});
  }
  fxBurst8(x,y,6,tint,null,20,130);banner(role.mode,tint);
}
var MEDALS8=[
 ['train','早八生进阶','任一角色达到 5 级',100,8,function(){return Object.keys(prof8.p).some(function(k){return prof8.p[k].lv>=5;});}],
 ['equip','备齐开学用品','同时装备任意三件装备',130,12,function(){return ownedGear8().length>=3;}],
 ['sharpen','文具精修','任一装备强化至 +3',220,12,function(){return prof8.bag.some(function(x){return x.lv>=3;});}],
 ['graduate','校园觉醒','任一角色达到 30 级',600,35,function(){return Object.keys(prof8.p).some(function(k){return prof8.p[k].lv>=30;});}],
 ['triad','走遍校园','三个章节各通关一次',320,25,function(){return ['teach','lib','canteen'].every(function(k){return prof8.maps[k].clears>0;});}],
 ['bosses','校规重新编写','击败三种章节首领',480,30,function(){return ['teach','lib','canteen'].every(function(k){return prof8.maps[k].bosses>0;});}],
 ['build','开卷研究','累计完成 5 次超武进化',200,14,function(){return stats.evos>=5;}],
 ['treasure','校园收藏家','拥有金色及以上装备',350,22,function(){return prof8.bag.some(function(x){return x.quality>=4;});}],
 ['daily','今日优等生','完成今日挑战',140,10,function(){return dailyData.date===todayStr()&&dailyData.claimed;}],
 ['practice','多学科挑战','使用 3 名不同角色完成计分对局',220,18,function(){return Object.values(prof8.p).filter(function(p){return p.runs>0;}).length>=3;}]
];
function medalCount8(){return MEDALS8.filter(function(m){return !prof8.medals[m[0]]&&m[5]();}).length;}
function claimMedal8(id){
  var m=MEDALS8.find(function(m){return m[0]===id;});if(!m||prof8.medals[id]||!m[5]())return false;
  prof8.medals[id]=true;coins+=m[3];meta.credit+=m[4];saveCoins();saveMeta();saveCampus8();return true;
}
function readyQuests8(){
  var n=QUEST_DEFS.filter(function(q){return (questData.prog[q.id]||0)>=q.target&&!questData.claimed[q.id];}).length;
  return n+(checkin.date!==todayStr()?1:0);
}

/* EVO8_WIRED */
