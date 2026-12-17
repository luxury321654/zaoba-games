var WEAPONS={
 pen:{name:'知识笔',ico:'🖊️',max:WEAPON_MAX,price:0,color:'#ffe9a8',
   stats:function(L){return{dmg:11*Math.pow(1.28,L-1),cd:.78*Math.pow(.93,L-1),count:L,speed:300,pierce:L>=8?2:(L>=5?1:0),spread:.16,r:3,range:175+Math.min(L,16)*2};},
   desc:function(L){var s=this.stats(L);return'追踪最近敌人，伤害'+Math.round(s.dmg)+'，弹道'+s.count+(s.pierce?'，穿透'+s.pierce:'');}},
 orbit:{name:'回旋铅笔',ico:'✏️',max:WEAPON_MAX,price:0,color:'#7cfc9a',
   stats:function(L){
     // Keep the first clear power ramp. From Lv.9 on, attack coverage is also
     // growing; don't multiply per-contact damage at the old 34% as well.
     var orbitBaseDmg8=20*Math.pow(1.34,Math.min(7,L-1))*Math.pow(1.14,Math.max(0,L-8));
     return{dmg:orbitBaseDmg8,count:2+Math.floor(L*.7),radius:44+Math.min(L,12)*2.6,spin:3.8,len:1.15+L*.22};},
   desc:function(L){var s=this.stats(L);return'旋转铅笔环绕护身，伤害'+Math.round(s.dmg)+'，数量'+s.count+'，铅笔更长更粗，命中可击退';}},
 bolt:{name:'粉笔闪电',ico:'⚡',max:WEAPON_MAX,price:0,color:'#8fd0ff',
   stats:function(L){return{dmg:15*Math.pow(1.29,L-1),cd:1.5*Math.pow(.94,L-1),chains:1+L};},
   desc:function(L){var s=this.stats(L);return'连锁闪电，伤害'+Math.round(s.dmg)+'，跳跃'+s.chains+'次';}},
 nova:{name:'书本冲击',ico:'📖',max:WEAPON_MAX,price:1200,color:'#c77dff',
   stats:function(L){return{dmg:17*Math.pow(1.29,L-1),cd:2.6*Math.pow(.94,L-1),radius:68+L*10};},
   desc:function(L){var s=this.stats(L);return'范围冲击波，伤害'+Math.round(s.dmg)+'，半径'+Math.round(s.radius);}},
 ink:{name:'墨水瓶',ico:'🖋️',max:WEAPON_MAX,price:1500,color:'#7a8cff',
   stats:function(L){return{range:400+(L-1)*5,dmg:14*Math.pow(1.31,L-1),cd:2.1*Math.pow(.94,L-1),radius:48+L*10,duration:2.2+L*.25,tick:.35,speed:350};},
   desc:function(L){var s=this.stats(L);return'扔出墨瓶追踪爆炸，范围伤害'+Math.round(s.dmg)+'，墨池更大更久，持续灼烧';}},
 dart:{name:'刺客飞镖',ico:'🗡️',max:WEAPON_MAX,price:1800,color:'#ff9bb0',
   stats:function(L){return{range:260+(L-1)*6,dmg:10*Math.pow(1.29,L-1),cd:.55*Math.pow(.94,L-1),count:2+Math.floor(L/2),speed:390,pierce:L>=8?2:(L>=4?1:0),spread:.1,r:2.5};},
   desc:function(L){var s=this.stats(L);return'高速飞镖，伤害'+Math.round(s.dmg)+'，弹道'+s.count+(s.pierce?'，可穿透':'');}},
 gold:{name:'招财弹幕',ico:'💰',max:WEAPON_MAX,price:2000,color:'#ffd84d',
   stats:function(L){return{range:210+(L-1)*5,dmg:9*Math.pow(1.28,L-1),cd:1.05*Math.pow(.93,L-1),count:3+L,speed:250,pierce:0,spread:.5,r:3};},
   desc:function(L){var s=this.stats(L);return'扇形金币弹幕，伤害'+Math.round(s.dmg)+'，一次发射'+s.count+'枚';}},
 shield:{name:'铁壁冲击',ico:'🛡️',max:WEAPON_MAX,price:2200,color:'#9fd0ff',
   stats:function(L){return{dmg:20*Math.pow(1.29,L-1),cd:2.2*Math.pow(.94,L-1),radius:60+L*9};},
   desc:function(L){var s=this.stats(L);return'近身护盾爆发，伤害'+Math.round(s.dmg)+'，半径'+Math.round(s.radius)+'，轻微击退';}},
 ruler:{name:'回旋直尺',ico:'📏',max:WEAPON_MAX,price:1000,color:'#7fe0c8',
   stats:function(L){return{dmg:13*Math.pow(1.30,L-1),cd:1.25*Math.pow(.94,L-1),count:1+Math.floor((L-1)/3),speed:320,range:250+L*9,r:5};},
   desc:function(L){var s=this.stats(L);return'直尺飞出后回旋，来回切割，伤害'+Math.round(s.dmg)+'，数量'+s.count;}},
 laser:{name:'红外激光',ico:'🔴',max:WEAPON_MAX,price:1700,color:'#ff6b6b',
   stats:function(L){return{dmg:26*Math.pow(1.31,L-1),cd:1.65*Math.pow(.94,L-1),count:1+(L>=5?1:0)+(L>=10?1:0)+(L>=15?1:0)};},
   desc:function(L){var s=this.stats(L);return'锁定最强目标的穿透激光，伤害'+Math.round(s.dmg)+'，光束'+s.count+'道';}},
 frost:{name:'冰冻粉笔',ico:'❄️',max:WEAPON_MAX,price:1900,color:'#9fd8ff',
   stats:function(L){return{range:245+(L-1)*6,dmg:9*Math.pow(1.28,L-1),cd:.62*Math.pow(.94,L-1),count:1+Math.floor(L/2),speed:340,pierce:L>=5?2:1,slow:1.6,r:3};},
   desc:function(L){var s=this.stats(L);return'寒冰粉笔，伤害'+Math.round(s.dmg)+'，弹道'+s.count+'，命中减速';}},
 fire:{name:'爆裂火球',ico:'🔥',max:WEAPON_MAX,price:1300,color:'#ff9a3d',
   stats:function(L){return{range:400+(L-1)*5,dmg:28*Math.pow(1.31,L-1),cd:2.0*Math.pow(.94,L-1),radius:56+L*8,speed:310};},
   desc:function(L){var s=this.stats(L);return'抛出火球猛烈爆炸，范围伤害'+Math.round(s.dmg)+'，半径'+Math.round(s.radius)+'，强击退';}},
 turret:{name:'自动炮台',ico:'🔧',max:WEAPON_MAX,price:1400,color:'#ffd84d',
   stats:function(L){return{range:230+(L-1)*6,dmg:8*Math.pow(1.27,L-1),cd:2.4*Math.pow(.93,L-1),count:1+(L>=4?1:0)+(L>=9?1:0),
     life:7+L*.7,fireCd:Math.max(.16,.42-L*.02),speed:330,pierce:L>=7?1:0};},
   desc:function(L){var s=this.stats(L);return'放下'+s.count+'座自动炮台（存活'+Math.round(s.life)+'秒），自动索敌射击，单发'+Math.round(s.dmg);}},
 drone:{name:'无人机',ico:'🛸',max:WEAPON_MAX,price:1600,color:'#8fd0ff',
   stats:function(L){return{range:300+(L-1)*7,dmg:7*Math.pow(1.28,L-1),cd:1.5*Math.pow(.94,L-1),count:1+Math.floor(L/3),
     rate:Math.max(.2,.75-L*.03),speed:300};},
   desc:function(L){var s=this.stats(L);return'放出'+s.count+'架无人机环绕，持续发射追踪弹，单发'+Math.round(s.dmg);}},
 storm:{name:'课程表风暴',ico:'📅',max:WEAPON_MAX,price:1650,color:'#c77dff',
   stats:function(L){return{dmg:12*Math.pow(1.29,L-1),cd:1.35*Math.pow(.94,L-1),radius:52+L*6,
     count:2+Math.floor(L/2),spin:5};},
   desc:function(L){var s=this.stats(L);return'课表持续旋转，无释放间隔；命中伤害 '+Math.round(s.dmg)+'，纸页 '+s.count+' 张，同目标命中冷却 0.18 秒';}},
 alarm:{name:'闹钟冲击波',ico:'⏰',max:WEAPON_MAX,price:1850,color:'#ffe27a',
   stats:function(L){return{dmg:19*Math.pow(1.30,L-1),cd:2.3*Math.pow(.94,L-1),radius:70+L*11};},
   desc:function(L){var s=this.stats(L);return'震耳铃声扩散成环，环内敌人受'+Math.round(s.dmg)+'伤害并被强力击退';}},
 emp:{name:'电磁脉冲',ico:'📡',max:WEAPON_MAX,price:2050,color:'#9fd0ff',
   stats:function(L){return{dmg:15*Math.pow(1.30,L-1),cd:3.0*Math.pow(.94,L-1),radius:80+L*12,slow:2.0+L*.12};},
   desc:function(L){var s=this.stats(L);return'全屏范围脉冲，伤害'+Math.round(s.dmg)+'，命中者减速'+s.slow.toFixed(1)+'秒';}},
 halo:{name:'学分光环',ico:'💠',max:WEAPON_MAX,price:2400,color:'#7cfc9a',
   stats:function(L){return{dmg:5*Math.pow(1.26,L-1),radius:46+L*4.2,tick:Math.max(.18,.42-L*.015)};},
   desc:function(L){var s=this.stats(L);return'身周常驻光环，每秒持续灼烧'+Math.round(s.dmg*3)+'，半径'+Math.round(s.radius);}},
 staple:{name:'订书机连发',ico:'📎',max:WEAPON_MAX,price:2600,color:'#c9d2e8',
   stats:function(L){return{dmg:7*Math.pow(1.26,L-1),cd:.5*Math.pow(.95,L-1),count:2+Math.floor(L/3),speed:420,pierce:L>=6?2:1,spread:.26,r:2.2,range:170+L*4};},
   desc:function(L){var s=this.stats(L);return'近距离高速订书钉，伤害'+Math.round(s.dmg)+'，一次'+s.count+'发，穿透'+s.pierce;}},
 beaker:{name:'烧杯酸液',ico:'🧪',max:WEAPON_MAX,price:2750,color:'#9dff8a',
   stats:function(L){return{range:400+(L-1)*5,dmg:16*Math.pow(1.29,L-1),cd:2.2*Math.pow(.94,L-1),radius:44+L*9,duration:2.6+L*.3,tick:.4,speed:330};},
   desc:function(L){var s=this.stats(L);return'抛出腐蚀酸液，爆炸'+Math.round(s.dmg)+'，留下'+s.duration.toFixed(1)+'秒酸池';}},
 projector:{name:'投影光束',ico:'📽️',max:WEAPON_MAX,price:2900,color:'#8fd0ff',
   stats:function(L){return{dmg:22*Math.pow(1.30,L-1),cd:1.9*Math.pow(.94,L-1),count:1+(L>=6?1:0)+(L>=12?1:0)};},
   desc:function(L){var s=this.stats(L);return'投影仪锁定穿透光束，伤害'+Math.round(s.dmg)+'，光束'+s.count+'道';}},
 bell:{name:'上课铃',ico:'🔔',max:WEAPON_MAX,price:3050,color:'#ffe27a',
   stats:function(L){return{dmg:17*Math.pow(1.30,L-1),cd:2.6*Math.pow(.94,L-1),radius:76+L*10};},
   desc:function(L){var s=this.stats(L);return'铃声环扩散，伤害'+Math.round(s.dmg)+'，半径'+Math.round(s.radius)+'，强力击退';}},
 mopspin:{name:'拖把旋风',ico:'🧹',max:WEAPON_MAX,price:3200,color:'#b7aede',
   stats:function(L){return{dmg:14*Math.pow(1.28,L-1),cd:1.4*Math.pow(.94,L-1),radius:54+L*7,count:2+Math.floor(L/2),spin:6};},
   desc:function(L){var s=this.stats(L);return'拖把水花环绕切割，伤害'+Math.round(s.dmg)+'，水花'+s.count+'团';}},
 printer:{name:'打印机风暴',ico:'🖨️',max:WEAPON_MAX,price:3400,color:'#f2ead0',
   stats:function(L){return{range:190+(L-1)*5,dmg:8*Math.pow(1.27,L-1),cd:.9*Math.pow(.94,L-1),count:4+L,speed:280,pierce:0,spread:.7,r:2.6};},
   desc:function(L){var s=this.stats(L);return'疯狂吐出试卷，伤害'+Math.round(s.dmg)+'，一次'+s.count+'张扇形覆盖';}}
};
// Five meaningful tiers, reusing calibrated material curves at 1/3/5/7/9.
Object.keys(WEAPONS).forEach(function(id){var raw=WEAPONS[id].stats;WEAPONS[id].stats=function(level){var tier=Math.max(1,Math.min(5,Math.floor(level)||1));return raw.call(this,[1,3,5,7,9][tier-1]);};});
/* 超武进化：武器达到3级 + 对应被动达到3级 */
var EVO_REQ={pen:'dmg',orbit:'speed',bolt:'rate',nova:'hp',ink:'xp',turret:'area',drone:'rate',storm:'crit'};
var EVO={
 pen:{name:'学霸激光',ico:'🌟',dmg:1.9,cd:.82,count:1,pierce:1},
 orbit:{name:'旋风铅笔阵',ico:'🌀',dmg:1.8,count:2,radius:1.3,spin:1.25},
 bolt:{name:'雷霆万钧',ico:'🌩️',dmg:1.8,chains:2,cd:.85},
 nova:{name:'知识爆炸',ico:'💥',dmg:1.8,radius:1.28},
 ink:{name:'墨海翻涌',ico:'🌊',dmg:1.8,radius:1.25,duration:1.4,tick:.8},
 turret:{name:'自律学习机',ico:'🤖',dmg:1.7,count:2,life:1.6,fireCd:.75},
 drone:{name:'蜂群协议',ico:'🐝',dmg:1.7,count:2,rate:.7},
 storm:{name:'课表绞肉机',ico:'🌪️',dmg:1.8,count:3,radius:1.2}
};
installForms8();
function weaponStats(w,context){
  var run=context||G;
  var capL=Math.min(w.lv,WEAPON_MAX);
  var s=WEAPONS[w.id].stats(capL);
  if(w.evolved&&EVO[w.id]){
    var e=EVO[w.id];
    for(var k in e){
      if(k==='name'||k==='ico')continue;
      if(k==='count'||k==='chains'||k==='pierce')s[k]=(s[k]||0)+e[k];
      else if(k==='radius'||k==='duration'||k==='tick')s[k]=s[k]*e[k];
      else s[k]=s[k]*e[k];
    }
  }
  if(typeof run!=='undefined'&&run){
    if(run.areaMul&&s.radius)s.radius*=run.areaMul;
    if(run.projMul&&s.speed)s.speed*=run.projMul;
    if(run.pierceBonus)s.pierce=(s.pierce||0)+run.pierceBonus;
    if(s.cd){
      var rm=(run.rateMul||1)*actionMul8('rate',run);
      if(run.furyMul&&run.combo>=10)rm*=1+Math.min(.3,Math.floor(run.combo/10)*run.furyMul);
      s.cd=Math.max(.06,s.cd/rm);
    }
  }
  applyAwakeStats8(w,s);
  if(s.range){
    s.range=Math.round(s.range*((run&&run.areaMul)||1)*((run&&run.rangeMul)||1));
    if(w.id==='ruler'){s.turn=s.range;s.range*=2;}
  }
  if(run&&run.styles8){
    if(w.id==='bolt'&&run.styles8.storm)s.chains=(s.chains||2)+1;
    if(w.id==='turret'&&run.styles8.automation)s.fireCd*=.85;
    if(w.id==='drone'&&run.styles8.automation)s.rate*=.87;
    if(w.id==='frost'&&run.styles8.frost)s.slow*=1.35;
  }
  if(!['turret','drone','laser','emp','projector'].includes(w.id))s.dmg*=actionMul8('traditional',run);
  if(G&&G.lateRate8>1&&s.cd&&(!context||context===G))s.cd/=G.lateRate8;
  // Late knowledge-pen upgrades become a focused volley, not a full-screen hose.
  // Apply after every speed/range modifier, so builds cannot bypass these limits.
  if(w.id==='pen'&&w.lv>=3){
    var focus10=Math.min(1,(w.lv-3)/2);
    s.cd=Math.max(s.cd,.18+focus10*.14);
    s.range=Math.min(s.range,210);
    s.count=Math.min(s.count,Math.round(12-focus10*4));
    s.spread=Math.min(s.spread,.44/Math.max(1,s.count-1));
  }
  if(w.id==='pen')s.range=Math.min(s.range,210);
  if(w.id==='storm'){delete s.cd;s.hitCd=.18;}
  if(w.id==='mopspin'){s.hitCd=s.cd;delete s.cd;}
  return s;
}
/* ============ 元素与元素反应 ============ */
var ELEMENTS={
 fire:{name:'火焰',ico:'🔥',color:'#ff8a3d'},
 ice:{name:'冰霜',ico:'❄️',color:'#9fd8ff'},
 thunder:{name:'雷电',ico:'⚡',color:'#8fd0ff'},
 energy:{name:'能量',ico:'🔆',color:'#ffd84d'},
 knowledge:{name:'知识',ico:'📘',color:'#c77dff'},
 chaos:{name:'混沌',ico:'🌀',color:'#ff6b9d'}
};
/* 武器 -> 元素（决定命中附着什么元素） */
var WEP_ELEM={pen:'knowledge',ruler:'knowledge',nova:'knowledge',storm:'knowledge',mopspin:'knowledge',printer:'knowledge',
 bolt:'thunder',drone:'thunder',projector:'thunder',
 frost:'ice',
 gold:'energy',shield:'energy',laser:'energy',turret:'energy',emp:'energy',halo:'energy',staple:'energy',
 fire:'fire',beaker:'fire',bell:'fire',
 orbit:'chaos',ink:'chaos',dart:'chaos',alarm:'chaos'};
/* 反应表：a+b 无序匹配 */
var REACTIONS=[
 {a:'fire',b:'thunder',id:'overload',name:'超载',color:'#ffd84d',
  desc:'火焰+雷电：在目标处引爆范围伤害'},
 {a:'ice',b:'energy',id:'freeze',name:'冰封领域',color:'#9fd8ff',
  desc:'冰霜+能量：生成冻结领域，持续伤害并减速'},
 {a:'knowledge',b:'energy',id:'homing',range:260,name:'追踪飞弹',color:'#c77dff',
  desc:'知识+能量：发射自动追踪的学分飞弹'},
 {a:'chaos',b:'fire',id:'chain',name:'混沌连锁',color:'#ff6b9d',
  desc:'混沌+火焰：随机连锁爆炸，波及周围敌人'}
];
function reactionFor(x,y){
  for(var i=0;i<REACTIONS.length;i++){
    var r=REACTIONS[i];
    if((r.a===x&&r.b===y)||(r.a===y&&r.b===x))return r;
  }
  return null;
}
function elemColor(id){return (ELEMENTS[id]&&ELEMENTS[id].color)||'#fff';}
var PASSIVES=[
 {id:'dmg',ico:'📝',name:'学霸笔记',desc:'伤害 +12%',max:14,price:0,apply:function(g){g.dmgMul*=1.12;}},
 {id:'rate',ico:'⚡',name:'摸鱼攻速',desc:'攻击速度 +10%',max:10,price:0,apply:function(g){g.rateMul*=1.1;}},
 {id:'speed',ico:'👟',name:'夺命跑鞋',desc:'移动速度 +8%',max:8,price:0,apply:function(g){g.speedMul*=1.08;}},
 {id:'hp',ico:'🧋',name:'奶茶续命',desc:'最大生命 +16 · 回复 22',max:10,price:0,apply:function(g){g.player.maxHp+=16;g.player.hp=Math.min(g.player.maxHp,g.player.hp+22);}},
 {id:'regen',ico:'🍵',name:'养生枸杞',desc:'每秒回复 +0.7',max:8,price:0,apply:function(g){g.player.regen+=.7;}},
 {id:'magnet',ico:'🔋',name:'充电宝',desc:'拾取范围 +30%',max:8,price:0,apply:function(g){g.player.magnet*=1.3;}},
 {id:'crit',ico:'☕',name:'咖啡暴击',desc:'暴击率 +8%',max:8,price:0,apply:function(g){g.player.crit+=.08;}},
 {id:'xp',ico:'📚',name:'学霸光环',desc:'经验获取 +12%',max:8,price:0,apply:function(g){g.xpMul*=1.12;}},
 {id:'armor',ico:'🛡️',name:'厚脸皮',desc:'受伤减免 +6%（上限50%）',max:8,price:0,apply:function(g){g.armor=Math.min(.5,g.armor+.06);}},
 {id:'critdmg',ico:'💥',name:'暴击精通',desc:'暴击伤害 +40%',max:8,price:1000,apply:function(g){g.player.critMul+=.4;}},
 {id:'lifesteal',ico:'🩸',name:'吸血课本',desc:'击杀回复 1 点生命',max:8,price:1200,apply:function(g){g.lifesteal=(g.lifesteal||0)+1;}},
 {id:'coin',ico:'💰',name:'招财进宝',desc:'金币掉落 +25%',max:8,price:900,apply:function(g){g.coinMul*=1.25;}},
 {id:'area',ico:'🌀',name:'范围扩张',desc:'所有武器范围 +10%',max:8,price:1000,apply:function(g){g.areaMul*=1.1;}},
 {id:'pierce',ico:'🎯',name:'穿透强化',desc:'弹道额外穿透 1 个敌人',max:5,price:1500,apply:function(g){g.pierceBonus+=1;}},
 {id:'proj',ico:'💨',name:'弹道加速',desc:'弹道速度 +15%',max:8,price:800,apply:function(g){g.projMul*=1.15;}},
 {id:'luck',ico:'🍀',name:'欧皇附体',desc:'宝箱掉落概率 +8%',max:8,price:900,apply:function(g){g.luck+=.08;}},
 {id:'bigdmg',ico:'🧠',name:'大题精讲',desc:'伤害 +22%（进阶）',max:6,price:2200,apply:function(g){g.dmgMul*=1.22;}},
 {id:'bigxp',ico:'🗂️',name:'过目不忘',desc:'经验获取 +20%（进阶）',max:6,price:1800,apply:function(g){g.xpMul*=1.2;}},
 /* ---- V4 新增 12 条：全部接入真实战斗结算 ---- */
 {id:'thorn',ico:'thorn',name:'刺猬书包',desc:'受击反弹 6 点伤害给附近敌人',max:6,price:1100,apply:function(g){g.thorn=(g.thorn||0)+6;}},
 {id:'dodge',ico:'dodge',name:'翘课身法',desc:'闪避率 +7%（上限 42%）',max:6,price:1300,apply:function(g){g.dodge=Math.min(.42,(g.dodge||0)+.07);}},
 {id:'ward',ico:'ward',name:'奖学金护盾',desc:'获得 30 点护盾，优先吸收伤害',max:6,price:1500,apply:function(g){g.ward=(g.ward||0)+30;}},
 {id:'revive',ico:'revive',name:'补考机会',desc:'本局可复活 1 次（半血）',max:2,price:2600,apply:function(g){g.revive=(g.revive||0)+1;}},
 {id:'combo',ico:'combo',name:'连杀气势',desc:'每层连杀 +0.4% 伤害（最高 +40%）',max:5,price:1600,apply:function(g){g.comboMul=(g.comboMul||0)+.004;}},
 {id:'lowhp',ico:'lowhp',name:'挂科焦虑',desc:'生命低于 35% 时伤害 +30%',max:4,price:1400,apply:function(g){g.rageMul=(g.rageMul||0)+.3;}},
 {id:'bossdmg',ico:'bossdmg',name:'对线考官',desc:'对 BOSS 伤害 +25%',max:4,price:1700,apply:function(g){g.bossMul=(g.bossMul||0)+.25;}},
 {id:'elem',ico:'elem',name:'元素实验室',desc:'元素武器伤害 +18%',max:5,price:1800,apply:function(g){g.elemMul=(g.elemMul||1)*1.18;}},
 {id:'exec',ico:'skull',name:'划重点',desc:'敌人血量低于 18% 时直接处决（BOSS 除外）',max:3,price:2400,apply:function(g){g.execPct=Math.min(.34,(g.execPct||0)+.18);}},
 {id:'greed',ico:'coin',name:'奖学金到手',desc:'金币掉落 +20%',max:6,price:1200,apply:function(g){g.coinMul*=1.2;}},
 {id:'haste',ico:'rate',name:'提前交卷',desc:'攻击速度 +9%',max:8,price:1500,apply:function(g){g.rateMul*=1.09;}},
 {id:'fury',ico:'storm',name:'越写越猛',desc:'连杀每 10 层攻速 +2%（上限 30%）',max:5,price:1900,apply:function(g){g.furyMul=(g.furyMul||0)+.02;}}
];
var HEAL={id:'heal',ico:'🍱',name:'干饭回血',desc:'回复 32 点生命',max:99,apply:function(g){g.player.hp=Math.min(g.player.maxHp,g.player.hp+32);}};

/* 技能库解锁：免费三角色的初始武器 + 免费被动默认拥有；其余金币购买 */
var SKILL_OWN_KEY='zaoba_cheat_owned_skills_v1';
var ownedSkills=null;
try{ownedSkills=JSON.parse(localStorage.getItem(SKILL_OWN_KEY)||'null');}catch(e){ownedSkills=null;}
if(!ownedSkills||typeof ownedSkills!=='object'){ownedSkills={};}
// 默认武器/被动：新号直接拥有；老存档每次启动补齐新增的免费内容，避免首局升级池只有一支笔
['pen','orbit','bolt'].forEach(function(id){if(!ownedSkills[id])ownedSkills[id]=true;});
PASSIVES.forEach(function(p){if(!p.price&&!ownedSkills[p.id])ownedSkills[p.id]=true;});
// 技能存档版本：v2 起爆裂火球改为金币购买，回收上一版误自动发放的火球
try{
  var SKILL_VER=2,sv=parseInt(localStorage.getItem('zaoba_cheat_skill_ver')||'1',10)||1;
  if(sv<SKILL_VER){delete ownedSkills.fire;localStorage.setItem('zaoba_cheat_skill_ver',String(SKILL_VER));}
}catch(e){}
try{localStorage.setItem(SKILL_OWN_KEY,JSON.stringify(ownedSkills));}catch(e){}
function isSkillOwned(id){return !!(ownedSkills&&ownedSkills[id]);}
function saveOwnedSkills(){try{localStorage.setItem(SKILL_OWN_KEY,JSON.stringify(ownedSkills));}catch(e){}}
var skillTab='weapon',skillNeedTop=false;
function scrollSkillTop(){var sp=$('skillPanel');if(sp)sp.scrollTop=0;}
var previewLevel=1;
function renderSkillShop(){
  var box=$('skillShop');if(!box)return;box.innerHTML='';
  var wList=Object.keys(WEAPONS).map(function(k){return Object.assign({id:k},WEAPONS[k]);});
  wList.sort(function(a,b){return (a.price||0)-(b.price||0);});
  var wOwned=wList.filter(function(x){return isSkillOwned(x.id);}).length;
  var pOwned=PASSIVES.filter(function(p){return isSkillOwned(p.id);}).length;
  var total=wList.length+PASSIVES.length,ownedN=wOwned+pOwned;
  var ss=$('skillSummary');if(ss)ss.textContent='已解锁 '+ownedN+'/'+total;
  var wc=$('wTabCount'),pc=$('pTabCount');
  if(wc)wc.textContent=wOwned+'/'+wList.length;
  if(pc)pc.textContent=pOwned+'/'+PASSIVES.length;
  var tabs=document.querySelectorAll('#skillPanel .stab');
  tabs.forEach(function(t){t.classList.toggle('active',t.getAttribute('data-tab')===skillTab);});
  var list=skillTab==='weapon'?wList:PASSIVES.slice().sort(function(a,b){return (a.price||0)-(b.price||0);});
  var hint=document.createElement('div');
  hint.className='skill-group-title';
  hint.textContent=skillTab==='weapon'?'武器（解锁后进入局内升级池，付费角色需先解锁专属武器）':'✨ 被动技能（解锁后进入局内升级池，可无限叠加）';
  if(skillTab==='weapon'){
    hint.className+=' previewLevel';
    hint.innerHTML='<button type="button" aria-label="降低预览等级">−</button><span>开局属性 · Lv.'+previewLevel+' → '+Math.min(WEAPON_MAX,previewLevel+1)+'</span><button type="button" aria-label="提高预览等级">+</button>';
    hint.firstChild.disabled=previewLevel===1;
    hint.firstChild.onclick=function(){previewLevel--;renderSkillShop();};
    hint.lastChild.disabled=previewLevel>=WEAPON_MAX;hint.lastChild.onclick=function(){previewLevel=Math.min(WEAPON_MAX,previewLevel+1);renderSkillShop();};
  }
  box.appendChild(hint);
  var grid=document.createElement('div');grid.className='skill-grid';
  var preview=openingStats();
  list.forEach(function(item){
    var owned=isSkillOwned(item.id),price=item.price||0;
    var descText=skillPreview(item,preview);
    var d=document.createElement('button');d.type='button';d.setAttribute('aria-disabled',owned?'true':'false');
    d.className='skill-card'+(owned?' owned':'');
    d.innerHTML='<div class="si">'+(ICONS[item.id]?ecPic(item.id):IC(item.ico,'lg'))+'</div><div class="sn">'+item.name+'</div>'+
      '<div class="sd">'+descText+'</div>'+
      '<div class="sp">'+(owned?'✓ 已解锁':(price>0?('<i class="coin-ico"></i> '+price):'免费'))+'</div>';
    if(!owned)d.addEventListener('click',function(){
      if(coins<price){toast('金币不足，还差 '+(price-coins),'coin');beep(140,.12,'sawtooth',.04);return;}
      if(!confirm('花费 '+price+' 金币永久解锁「'+item.name+'」？'))return;
      coins-=price;saveCoins();updateCoinMenu();toast('已解锁 · '+item.name,'check');
      ownedSkills[item.id]=true;saveOwnedSkills();
      beep(990,.12,'triangle',.06);
      renderSkillShop();renderChars();
    });
    grid.appendChild(d);
  });
  box.appendChild(grid);
  if(skillNeedTop){skillNeedTop=false;requestAnimationFrame(scrollSkillTop);}
}
document.querySelectorAll('#skillPanel .stab').forEach(function(t){
  t.addEventListener('click',function(){
    skillTab=t.getAttribute('data-tab');
    beep(660,.05,'triangle',.03);
    skillNeedTop=true;
    renderSkillShop();
  });
});
// Preview is built on panel open, after maps and courses initialize.
renderChars();
renderCheckin();
renderSoundBtn();

/* ============ 开局祝福（每局三选一） ============ */
var BLESSINGS=[
 {id:'dmg',ico:'💪',name:'热血冲刺',price:0,desc:'本局伤害 +12%',apply:function(g){g.dmgMul*=1.12;}},
 {id:'speed',ico:'👟',name:'飞毛腿',price:0,desc:'本局移速 +12%',apply:function(g){g.speedMul*=1.12;}},
 {id:'xp',ico:'📚',name:'突然开窍',price:0,desc:'本局经验 +20%',apply:function(g){g.xpMul*=1.2;}},
 {id:'rate',ico:'⚡',name:'手速爆发',price:400,desc:'本局攻速 +10%',apply:function(g){g.rateMul*=1.1;}},
 {id:'hp',ico:'❤️',name:'满血开局',price:400,desc:'生命上限 +22 并回满',apply:function(g){g.player.maxHp+=22;g.player.hp=g.player.maxHp;}},
 {id:'crit',ico:'🎯',name:'暴击直觉',price:400,desc:'暴击率 +15%',apply:function(g){g.player.crit+=.15;}},
 {id:'magnet',ico:'🧲',name:'吸金体质',price:400,desc:'拾取范围 +40%',apply:function(g){g.player.magnet*=1.4;}},
 {id:'luck',ico:'🍀',name:'欧皇附体',price:400,desc:'宝箱掉落概率 +12%',apply:function(g){g.luck+=.12;}},
 {id:'regen',ico:'🍵',name:'养生局',price:400,desc:'每秒回复 +1.5',apply:function(g){g.player.regen+=1.5;}},
 {id:'critdmg',ico:'💥',name:'暴击精通',price:400,desc:'暴击伤害 +50%',apply:function(g){g.player.critMul+=.5;}},
 {id:'armor',ico:'🛡️',name:'厚脸皮',price:400,desc:'受伤减免 +10%（上限50%）',apply:function(g){g.armor=Math.min(.5,g.armor+.1);}},
 {id:'lifesteal',ico:'🩸',name:'吸血本能',price:500,desc:'击杀敌人回复 1 点生命',apply:function(g){g.lifesteal=(g.lifesteal||0)+1;}},
 {id:'coin',ico:'💰',name:'金币加成',price:400,desc:'金币掉落数量 +50%',apply:function(g){g.coinMul*=1.5;}},
 {id:'area',ico:'🌀',name:'范围扩张',price:500,desc:'所有武器范围 +15%',apply:function(g){g.areaMul*=1.15;}},
 {id:'pierce',ico:'🎯',name:'穿透强化',price:600,desc:'所有弹道额外穿透 1 个敌人',apply:function(g){g.pierceBonus+=1;}},
 {id:'proj',ico:'💨',name:'弹道加速',price:400,desc:'弹道速度 +20%',apply:function(g){g.projMul*=1.2;}}
];
var BLESS_OWN_KEY='zaoba_cheat_bless_owned_v1';
var blessOwned=null;
try{blessOwned=JSON.parse(localStorage.getItem(BLESS_OWN_KEY)||'null');}catch(e){blessOwned=null;}
if(!blessOwned){
  blessOwned={};
  ['dmg','speed','xp'].forEach(function(id){blessOwned[id]=true;});
  try{localStorage.setItem(BLESS_OWN_KEY,JSON.stringify(blessOwned));}catch(e){}
}
function saveBlessOwned(){try{localStorage.setItem(BLESS_OWN_KEY,JSON.stringify(blessOwned));}catch(e){}}
var BLESS_PICK_KEY='zaoba_cheat_bless_pick_v1';
var blessChoices=[],blessDraft=null,blessPick=null;
try{blessPick=localStorage.getItem(BLESS_PICK_KEY)||null;}catch(e){blessPick=null;}
if(blessPick&&!BLESSINGS.some(function(b){return b.id===blessPick;}))blessPick=null;
function saveBlessPick(){try{localStorage.setItem(BLESS_PICK_KEY,blessPick||'');}catch(e){}}
function blessById(id){for(var i=0;i<BLESSINGS.length;i++)if(BLESSINGS[i].id===id)return BLESSINGS[i];return null;}
/* 本局购买价：基础祝福60，其余按永久解锁价的30% */
function blessRunPrice(b){return b.price===0?60:Math.round(b.price*0.3);}
function rollBlessings(){
  var pool=BLESSINGS.filter(function(b){return blessOwned[b.id];});
  shuffle(pool);
  blessChoices=pool.slice(0,3);
  blessDraft=null;
  renderBlessings();
}
function renderBlessShop(){
  var box=$('blessShop');if(!box)return;box.innerHTML='';
  var ownedN=BLESSINGS.filter(function(b){return blessOwned[b.id];}).length;
  var cs=$('codexSummary');if(cs)cs.textContent='已解锁 '+ownedN+'/'+BLESSINGS.length;
  BLESSINGS.slice().sort(function(a,b){return (a.price||0)-(b.price||0);}).forEach(function(b){
    var owned=!!blessOwned[b.id];
    var d=document.createElement('button');d.type='button';
    d.className='bshop'+(owned?' owned':'');
    d.title=b.desc;d.setAttribute('aria-disabled',owned?'true':'false');
    d.innerHTML='<div class="bi">'+IC(b.ico,"lg")+'</div><div class="bn">'+b.name+'</div>'+
      '<div class="bd2">'+b.desc+'</div><div class="bp">'+(owned?'已解锁':'<i class="coin-ico"></i> '+b.price)+'</div>';
    if(!owned)d.addEventListener('click',function(){
      if(coins<b.price){toast('金币不足，还差 '+(b.price-coins),'coin');beep(140,.12,'sawtooth',.04);return;}
      if(!confirm('花费 '+b.price+' 金币永久解锁祝福「'+b.name+'」？'))return;
      coins-=b.price;saveCoins();updateCoinMenu();
      blessOwned[b.id]=true;saveBlessOwned();
      beep(990,.12,'triangle',.06);renderBlessShop();rollBlessings();
    });
    box.appendChild(d);
  });
}
function renderBlessings(){
  var row=$('blessRow');if(!row)return;row.innerHTML='';
  blessChoices.forEach(function(b){
    var bought=blessPick===b.id;
    var selected=blessDraft===b.id||(blessDraft===null&&bought);
    var d=document.createElement('button');d.type='button';
    d.className='bless'+(selected?' sel':'')+(bought?' bought':'');
    d.innerHTML='<div class="bi">'+IC(b.ico,"lg")+'</div><div class="bn">'+b.name+'</div><div class="bd">'+b.desc+'</div>'+
      '<div class="bc">'+(bought?'✓ 已购买':'<i class="coin-ico"></i> '+blessRunPrice(b))+'</div>';
    d.addEventListener('click',function(){
      blessDraft=(blessDraft===b.id?null:b.id);
      beep(760,.07,'triangle',.04);renderBlessings();
    });
    row.appendChild(d);
  });
  var sk=document.createElement('button');sk.type='button';
  var skipSel=blessDraft===null&&blessPick===null;
  sk.className='bless skip'+(skipSel?' sel':'');
  sk.innerHTML='<div class="bi">'+ecPic('bag')+'</div><div class="bn">不带祝福</div><div class="bd">纯靠实力</div><div class="bc">免费</div>';
  sk.addEventListener('click',function(){
    if(blessPick){
      var old=blessById(blessPick);
      if(old){coins+=blessRunPrice(old);saveCoins();updateCoinMenu();}
      blessPick=null;saveBlessPick();
    }
    blessDraft=null;beep(660,.07,'triangle',.04);renderBlessings();
  });
  row.appendChild(sk);

  var bs=$('blessSummary');
  if(bs){var bp=blessById(blessPick);bs.textContent=bp?('已购：'+bp.name):'未选择';}

  var ct=$('blessConfirmText'),buy=$('blessBuyBtn'),cancel=$('blessCancelBtn');
  if(!ct)return;
  var draft=blessDraft?blessById(blessDraft):null;
  if(draft){
    var cost=blessRunPrice(draft);
    var old=blessPick?blessById(blessPick):null;
    var net=cost-(old?blessRunPrice(old):0);
    if(blessPick===draft.id){
      ct.textContent='「'+draft.name+'」已购买，开局生效';
      buy.disabled=true;buy.textContent='已购买';
    }else if(coins<net){
      ct.innerHTML='购买「'+draft.name+'」需 <i class="coin-ico"></i>'+cost+(old?'（更换可退 '+blessRunPrice(old)+'）':'')+'，金币不足';
      buy.disabled=true;buy.textContent='金币不足';
    }else{
      ct.innerHTML='购买「'+draft.name+'」需 <i class="coin-ico"></i>'+cost+(old?'，更换将退还 '+blessRunPrice(old):'');
      buy.disabled=false;buy.textContent='确定购买';
    }
    cancel.style.display='';cancel.textContent='取消选择';
  }else if(blessPick){
    var bp2=blessById(blessPick);
    ct.textContent='已购买「'+(bp2?bp2.name:'')+'」，开局生效；不想要可取消并退款';
    buy.disabled=true;buy.textContent='已购买';
    cancel.style.display='';cancel.textContent='取消并退款';
  }else{
    ct.textContent='任选一张，或不带祝福出发';
    buy.disabled=true;buy.textContent='确定购买';
    cancel.style.display='none';
  }
}
function confirmBlessPurchase(){
  var id=blessDraft;if(!id)return;
  var b=blessById(id);if(!b||blessPick===id)return;
  var cost=blessRunPrice(b);
  var old=blessPick?blessById(blessPick):null;
  var net=cost-(old?blessRunPrice(old):0);
  if(coins<net){beep(140,.12,'sawtooth',.04);return;}
  coins-=net;saveCoins();updateCoinMenu();
  blessPick=id;saveBlessPick();blessDraft=null;
  beep(990,.12,'triangle',.06);renderBlessings();
}
function cancelBlessPurchase(){
  if(blessDraft){blessDraft=null;renderBlessings();return;}
  if(blessPick){
    var old=blessById(blessPick);
    if(old){coins+=blessRunPrice(old);saveCoins();updateCoinMenu();}
    blessPick=null;saveBlessPick();
    beep(520,.1,'triangle',.04);renderBlessings();
  }
}
renderBlessShop();rollBlessings();

/* ============ 敌人 ============ */

/* EVO8_WIRED */
