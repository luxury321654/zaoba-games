/* Eight discoverable synergies. Counters derive from real weapons/passives;
   in-run effects tick on simulation time only and reset between rounds. */
var BUILDS8=[
 {id:'precision',name:'暴击秒杀',n:'考场静默',ico:'crit',t:'#ffd783',req:'知识笔 / 红外激光 + 咖啡暴击 2 级',desc:'暴击额外造成 22% 伤害，并产生一次金色碎裂。',when:function(g,w){return (w.pen||w.laser||w.projector)&&(g.pass.crit||0)>=2;}},
 {id:'orbit',name:'环绕防御',n:'铁壁轨道',ico:'orbit',t:'#78e4ce',req:'回旋铅笔 + 夺命跑鞋 2 级，或铁壁冲击',desc:'每 8 秒遇敌时获得 5 点临时护盾，最多 18 点。',when:function(g,w){return w.orbit&&((g.pass.speed||0)>=2||w.shield);}},
 {id:'frost',name:'冰冻控制',n:'霜停',ico:'frost',t:'#9bdef6',req:'冰冻粉笔 + 范围扩张或奶茶续命 2 级',desc:'冰冻持续更久；每 9 秒对附近敌人施加一次寒潮。',when:function(g,w){return w.frost&&((g.pass.area||0)+(g.pass.hp||0)>=2);}},
 {id:'fire',name:'火焰持续',n:'酸碱焰',ico:'fire',t:'#ffad80',req:'爆裂火球 / 墨水瓶 / 酸液烧杯 + 攻速 2 级',desc:'灼烧有小范围余烬；每 8 秒引燃最近敌人周围。',when:function(g,w){return (w.fire||w.beaker||w.ink)&&((g.pass.rate||0)+(g.pass.elem||0)>=2);}},
 {id:'storm',name:'雷电连锁',n:'放电接力',ico:'bolt',t:'#b6c8ff',req:'粉笔闪电 + 摸鱼攻速 2 级',desc:'粉笔闪电增加 1 次跳跃；每 8 秒向最多 3 个附近目标放电。',when:function(g,w){return w.bolt&&(g.pass.rate||0)>=2;}},
 {id:'automation',name:'召唤自动化',n:'自律小队',ico:'drone',t:'#afdfeb',req:'自动炮台 / 无人机 + 范围扩张或暴击 2 级',desc:'自动装置射击加快；每 8 秒短暂部署一台增强学习机。',when:function(g,w){return (w.turret||w.drone)&&((g.pass.area||0)+(g.pass.crit||0)>=2);}},
 {id:'pressure',name:'低血爆发',n:'补考逆转',ico:'lowhp',t:'#f3a8b2',req:'挂科焦虑 + 铁壁冲击或学霸笔记 2 级',desc:'低于 35% 生命追加 18% 伤害，每 4 次击杀回复 2 点。',when:function(g,w){return (g.pass.lowhp||0)>=1&&(w.shield||(g.pass.dmg||0)>=2);}},
 {id:'collect',name:'拾取成长',n:'全勤磁场',ico:'magnet',t:'#cbe69f',req:'充电宝 + 学霸光环 + 夺命跑鞋',desc:'拾取范围 +25%，拾取经验额外 +12%。',when:function(g,w){return (g.pass.magnet||0)>=1&&(g.pass.xp||0)>=1&&(g.pass.speed||0)>=1;}}
];
function syncBuilds8(notify){
  var prev=G.styles8||{},now=Object.create(null),w=Object.create(null),newb=[];
  G.weapons.forEach(function(i){w[i.id]=i.lv;});
  BUILDS8.forEach(function(b){if(b.when(G,w)){now[b.id]=prev[b.id]||{n:0,next:G.time+3};if(!prev[b.id])newb.push(b);}});
  G.styles8=now;
  if(notify&&newb.length){var b=newb[0];if(G.state==='playing')banner('流派成型 · '+b.n,b.t);else G.nextStyleTip=b;}
}
function hasStyle8(id){return !!(G&&G.styles8&&G.styles8[id]);}
function stepBuilds8(dt){
  if(!G.styles8)return;
  if(G.nextStyleTip){var tip=G.nextStyleTip;G.nextStyleTip=null;banner('流派成型 · '+tip.n,tip.t);}
  var p=G.player,near=null;
  BUILDS8.forEach(function(b){
    var s=G.styles8[b.id];if(!s||s.next>G.time)return;
    s.next=G.time+(b.id==='frost'?9:8);
    if(!['orbit','frost','fire','storm','automation'].includes(b.id))return;
    if(!near)near=nearestEnemy(p.x,p.y,148,false);
    if(!near){s.next=G.time+1;return;}
    if(b.id==='orbit'){
      G.ward=Math.max(G.ward||0,Math.min(18,(G.ward||0)+5));G.fx.push({kind:'ring',x:p.x,y:p.y,r:4,maxR:36,life:.33,max:.33,color:b.t,w:3});return;
    }
    if(b.id==='automation'){
      var w=G.weapons.find(function(w){return w.id==='turret';});
      if(w){var st=weaponStats(w);fireTurret(w,Object.assign({},st,{dmg:st.dmg*1.25,count:1,life:4.8,fireCd:.39}));}
      else{var wd=G.weapons.find(function(w){return w.id==='drone';});if(wd){var ds=weaponStats({id:'turret',lv:wd.lv});fireTurret({id:'turret',lv:wd.lv},Object.assign({},ds,{dmg:ds.dmg*1.18,count:1,life:4.8,fireCd:.47}));}}
      fxBurst8(p.x,p.y,8,b.t,null,14,108);return;
    }
    var center=b.id==='fire'?near:p,rad=b.id==='fire'?56:b.id==='storm'?149:78,rr=rad*rad,shots=b.id==='storm'?3:5;
    var pts=[{x:p.x,y:p.y}];
    for(var j=0;j<G.enemies.length&&shots>0;j++){
      var e=G.enemies[j];if(e.dead||dist2(e.x,e.y,center.x,center.y)>rr)continue;
      if(b.id==='frost')e.slow=Math.max(e.slow||0,1.18);
      if(b.id==='storm')pts.push({x:e.x,y:e.y});
      damageEnemy(e,G.dmgMul*(b.id==='fire'?20:17),false,0,0,b.t,b.id==='storm'?'thunder':b.id==='fire'?'fire':'ice');
      shots--;
    }
    if(b.id==='storm')G.fx.push({kind:'bolt',pts:pts,life:.27,max:.27});
    else G.fx.push({kind:'ring',x:center.x,y:center.y,r:10,maxR:rad,life:.42,max:.42,color:b.t,w:3});
  });
}
