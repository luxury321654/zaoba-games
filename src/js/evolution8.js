/* Classroom forms. Specials run from the simulation clock; no timers, invented
   cooldowns in the HUD or camera-dependent hit tests. */
var FORMS8={
  pen:{names:['学霸激光','万笔归宗'],pass:'dmg',descs:['长束穿透一列目标','两侧齐射汇流穿透'],period:[3.8,4.7],ico:'evo_pen',col:'#7ee5ff'},
  orbit:{names:['旋风铅笔阵','天罡文具阵'],pass:'speed',descs:['内外双环扫过近敌','文具沿六向旋出收回'],period:[3.8,4.7],ico:'evo_orbit',col:'#8bf4cc'},
  bolt:{names:['雷霆万钧','高数天罚'],pass:'rate',descs:['主电弧分叉袭扰两翼','三处落雷后向外跳跃'],period:[4.2,5.0],ico:'evo_bolt',col:'#b7b7ff'},
  ink:{names:['墨海翻涌','无尽题海'],pass:'xp',descs:['墨瓶分撒留下双池','三连墨池互相引爆'],period:[4.8,5.8],ico:'evo_ink',col:'#a2c5ff'},
  frost:{names:['冰霜课堂','永冻期末周'],pass:'hp',descs:['扇形冰晶持续减速','地面冻区后放射冰针'],period:[3.8,5.1],ico:'frost',col:'#b1f8ff',stats:{dmg:1.43,count:1,cd:.92}},
  turret:{names:['自律学习机','全自动刷题工厂'],pass:'area',descs:['炮台两侧同时出火','沿火力阵线多点齐射'],period:[4.2,5.2],ico:'evo_turret',col:'#ffe491'},
  drone:{names:['蜂群协议','校园天网'],pass:'rate',descs:['两翼发射弧线追踪弹','无人机组成三角光网'],period:[3.8,5.2],ico:'evo_drone',col:'#71e6e1'},
  nova:{names:['知识爆炸','真理降临'],pass:'hp',descs:['外环二次震退','远方节点三连震荡'],period:[4.2,5.2],ico:'evo_nova',col:'#e2b2ff'},
  projector:{names:['全息课堂','知识降维打击'],pass:'proj',descs:['两侧射束汇聚夹击','扫出三路横向交叉束'],period:[4.2,5.2],ico:'projector',col:'#edc1ff',stats:{dmg:1.48,count:1,cd:.91}},
  printer:{names:['试卷风暴','全国联考'],pass:'pierce',descs:['两列试卷平行齐发','前后共四道试卷走廊'],period:[4.5,5.5],ico:'printer',col:'#fff2b2',stats:{dmg:1.40,count:2,pierce:1,cd:.92}},
  ruler:{names:['空间切割','几何审判'],pass:'dmg',descs:['双尺在侧翼同步折返','四角回旋织成交叉线'],period:[4.2,5.1],ico:'ruler',col:'#76f0d4',stats:{dmg:1.48,count:1,cd:.93}},
  bell:{names:['音波震荡','无限早八'],pass:'hp',descs:['定向回声击退','三次钟鸣交错推开'],period:[4.2,5.2],ico:'bell',col:'#ffe69c',stats:{dmg:1.45,radius:1.13,cd:.93}},
  storm:{names:['课表绞肉机','全校课表飓风'],pass:'crit',descs:['向相反方向旋转切割','双旋节点飞散护场'],period:[4.0,5.1],ico:'evo_storm',col:'#c9b8ff'}
};
var evoValid8=Object.keys(FORMS8);
function evoPhase8(w){return w&&w.awakened?2:w&&w.evolved?1:0;}
function evoReach8(w,run){var q=FORMS8[w.id],phase=evoPhase8(w);return !!q&&phase<2&&w.lv>=(phase?10:5)&&((run.pass||{})[q.pass]||0)>=(phase?5:3);}
function evoIcon8(w){var q=FORMS8[w.id],phase=evoPhase8(w);return phase===2?'awake8_'+w.id:phase===1&&q?'evo_'+w.id:(w.id==='gold'?'coin':w.id);}
function evoTitle8(w){var q=FORMS8[w.id],phase=evoPhase8(w);return phase&&q?q.names[phase-1]:WEAPONS[w.id].name;}
function installForms8(){
  evoValid8.forEach(function(id){
    var q=FORMS8[id];
    if(!EVO[id])EVO[id]=Object.assign({name:q.names[0],ico:q.ico},q.stats);
    EVO_REQ[id]=q.pass;
    defIcon('awake8_'+id,function(p){
      // Authored 16px seal around each weapon's original pixel motif.
      var core=iconCanvas(q.ico);
      var g=p.g;g.drawImage(core,2,2,12,12);
      p.L(0,4,0,1,q.col).L(0,1,3,1,q.col).L(11,1,15,1,q.col).L(15,1,15,4,q.col)
        .L(0,11,0,14,q.col).L(0,14,3,14,q.col).L(11,14,15,14,q.col).L(15,14,15,11,q.col);
      p.D(7,0,'#fff7db').D(8,0,q.col).D(7,15,q.col).D(8,15,'#fff7db');
    });
    if(!ICONS['evo_'+id])defIcon('evo_'+id,function(p){p.g.drawImage(iconCanvas(q.ico),1,1,14,14);p.D(0,0,q.col).D(15,0,q.col).D(0,15,q.col).D(15,15,q.col);});
  });
}
function evoCondition8(w,next){
  var q=FORMS8[w.id],p=q&&ecPassive(q.pass);
  if(!q||!p)return '';
  return (next===2?'觉醒 ':'进化 ')+'Lv.'+(next===2?10:5)+' + '+p.name+' '+(next===2?5:3)+'级';
}
function evoNumbers8(before,after,id,mul){
  function metric(label,key,round,unit){
    var n=after[key],b=before&&before[key];
    if(n==null||!isFinite(n))return null;
    return label+' '+(b!=null&&round(b)!==round(n)?round(b)+'→':'')+round(n)+(unit||'');
  }
  return [
    metric('伤','dmg',function(x){return prettyNum(x*mul);}),
    metric(id==='ruler'?'总程':'射程','range',Math.round),
    metric('数量','count',Math.round)||metric('连锁','chains',Math.round)||metric('半径','radius',Math.round),
    metric('间隔','cd',ecRound,'s')
  ].filter(Boolean).join(' · ');
}
function applyAwakeStats8(w,s){
  if(w.awakened){s.dmg*=1.16;if(s.cd)s.cd*=.95;}
}
var FORM_LINK8={pen:'precision',laser:'precision',orbit:'orbit',shield:'orbit',frost:'frost',ink:'fire',fire:'fire',beaker:'fire',
  bolt:'storm',turret:'automation',drone:'automation',projector:'precision'};
function evoLinkedBuild8(id){
  var k=FORM_LINK8[id];
  if(!k||typeof BUILDS8==='undefined')return '';
  var b=BUILDS8.find(function(row){return row.id===k;});
  return b?(G&&G.styles8&&G.styles8[k]?'已联动 ':'流派 ')+b.name:'';
}
function commitEvo8(w,phase){
  if(!evoReach8(w,G)||phase!==evoPhase8(w)+1)return false;
  var q=FORMS8[w.id],p=G.player;
  w.evolved=true;if(phase===2){w.awakened=true;p.awakeT=.73;}
  var name=q.names[phase-1];
  w.specialNext8=G.time+.35;
  stats.evos=(stats.evos||0)+1;saveStats();
  G.fx.push({kind:'ring',x:p.x,y:p.y,r:10,maxR:phase===2?150:107,life:.65,max:.65,color:q.col,w:phase===2?5:3});
  burst(p.x,p.y,q.col,phase===2?36:22,117);
  banner((phase===2?'最终觉醒 · ':'超武进化 · ')+name,q.col);
  beep(phase===2?1400:1100,.19,'triangle',.05);
  renderWeapons();
  return true;
}

function ringForm8(x,y,r,c,life,w){
  var t=life||.28;G.fx.push({kind:'ring',x:x,y:y,r:5,maxR:r,life:t,max:t,color:c,w:w||2});
}
var penMandala8=null;
function penCycleArt8(){
  if(penMandala8)return penMandala8;
  var c=mkCanvas(512,512),g=c.getContext('2d');
  // A thousand decorative pen nibs, cached once in a texture. Twenty-one
  // actual rounds still use the game's swept, range-capped bullet simulation.
  for(var i=0;i<1024;i++){
    var lane=Math.floor(i/128),a=(i%128)/128*6.283185+lane*.031,
        r=30+lane*29+(i%3===0?3:0),x=Math.round(256+Math.cos(a)*r),y=Math.round(256+Math.sin(a)*r);
    g.fillStyle=i%5===0?'#fffce1':lane%2===0?'#a9f1ec':'#75bad2';
    g.fillRect(x,y,2+(i%3===0?1:0),2);
    g.fillStyle=i%6===0?'#fcd18e':'#447da9';
    g.fillRect(x-Math.round(Math.cos(a)*3),y-Math.round(Math.sin(a)*3),2,2);
  }
  return penMandala8=c;
}
function paintForms8(){
  if(!G||!G.formsArt8||!G.formsArt8.length)return;
  var list=G.formsArt8;
  for(var i=list.length-1;i>=0;i--){
    var f=list[i],age=G.time-f.start;
    if(age>=f.duration){list.splice(i,1);continue;}
    var x=f.x-G.cam.x,y=f.y-G.cam.y,e=1-age/f.duration;
    if(x+f.r<0||x-f.r>W||y+f.r<0||y-f.r>H)continue;
    ctx.save();ctx.translate(x,y);ctx.rotate(f.ang+age*1.18);
    ctx.globalAlpha=Math.max(0,.56*e*Math.min(1,age*12));
    var radius=Math.round(f.r*(.74+.28*(1-e)));
    ctx.drawImage(penCycleArt8(),-radius,-radius,2*radius,2*radius);
    ctx.restore();
  }
}
function lineForm8(x,y,tx,ty,c){
  G.fx.push({kind:'beam',x1:x,y1:y-3,x2:tx,y2:ty-3,color:c,life:.20,max:.20});
}
function rangeForm8(w,s,otherwise){
  return s.range||Math.round((otherwise||170)*((G&&G.areaMul)||1)*((G&&G.rangeMul)||1));
}
function targetsForm8(x,y,r,exclude){
  var rr=r*r;
  return G.enemies.filter(function(e){return !e.dead&&e!==exclude&&dist2(x,y,e.x,e.y)<=rr;})
    .sort(function(a,b){return dist2(x,y,a.x,a.y)-dist2(x,y,b.x,b.y);});
}
function projectileForm8(w,s,x,y,a,dmg,opt){
  opt=opt||{};if(G.bullets.length>=570)return;
  var phase=evoPhase8(w),c=FORMS8[w.id].col,
      v=opt.speed||s.speed||245,range=opt.range||rangeForm8(w,s,175),r=opt.r||3,
      b={x:x,y:y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,dmg:dmg,crit:false,r:r,range:range,traveled:0,
          pierce:opt.pierce!=null?opt.pierce:Math.max(0,s.pierce||0),hits:[],color:c,wid:w.id,form8:phase};
  if(opt.home)b.home=true;
  if(opt.slow)b.slow=opt.slow;
  if(opt.returning){
    b.boom=true;b.phase='out';b.turn=opt.turn||s.turn||Math.floor(range*.5);b.speed=v;b.spin=0;
  }
  G.bullets.push(b);
}
function fanForm8(w,s,x,y,ang,count,width,dmg,opt){
  for(var i=0;i<count;i++) projectileForm8(w,s,x,y,ang+(i-(count-1)*.5)*width,dmg,opt);
}
function coneForm8(w,p,ang,r,width,dmg,n,col){
  var n0=0,list=targetsForm8(p.x,p.y,r),elem=WEP_ELEM[w.id]||'knowledge';
  for(var i=0;i<list.length&&n0<n;i++){
    var e=list[i],a=Math.atan2(e.y-p.y,e.x-p.x),delta=Math.atan2(Math.sin(a-ang),Math.cos(a-ang));
    if(Math.abs(delta)>width*.5)continue;
    damageEnemy(e,dmg,false,Math.cos(a)*36,Math.sin(a)*36,col,elem);n0++;
  }
  G.fx.push({kind:'slash',x:p.x,y:p.y,r:r,a0:ang-width*.5,a1:ang+width*.5,life:.25,max:.25,color:col,w:4});
}
function radialForm8(w,x,y,r,dmg,n,col,props){
  var list=targetsForm8(x,y,r).slice(0,n),elem=WEP_ELEM[w.id]||'knowledge';
  for(var i=0;i<list.length;i++){
    var e=list[i],a=Math.atan2(e.y-y,e.x-x);
    damageEnemy(e,dmg,false,Math.cos(a)*25,Math.sin(a)*25,col,elem);
    if(props&&props.slow)e.slow=Math.max(e.slow||0,props.slow);
  }
  ringForm8(x,y,r,col,.32,3);
}
function lineStrike8(w,x,y,ang,r,dmg,maxN,col){
  var ux=Math.cos(ang),uy=Math.sin(ang),m=[];
  for(var i=0;i<G.enemies.length;i++){
    var e=G.enemies[i];if(e.dead)continue;
    var d=entryDistance(x,y,ux,uy,r,e,e.r+5);
    if(isFinite(d))m.push([d,e]);
  }
  m.sort(function(a,b){return a[0]-b[0];});
  for(var i=0;i<Math.min(maxN,m.length);i++)
    damageEnemy(m[i][1],dmg,false,ux*12,uy*12,col,WEP_ELEM[w.id]||'energy');
  lineForm8(x,y,x+ux*r,y+uy*r,col);
}
function chainForm8(w,target,hops,dmg,col,reach){
  var p=G.player,e=target,hit=new Set(),pts=[{x:p.x,y:p.y}];
  for(var j=0;e&&j<hops;j++){
    pts.push({x:e.x,y:e.y});hit.add(e);
    damageEnemy(e,dmg*Math.pow(.87,j),false,0,0,col,'thunder');
    e=targetsForm8(e.x,e.y,reach,e).find(function(a){return !hit.has(a);});
  }
  if(pts.length>1)G.fx.push({kind:'bolt',pts:pts,life:.28,max:.28});
}
function bottleForm8(w,s,x,y,tx,ty,d){
  if(G.inkshots.length>=45)return;
  G.inkshots.push({x:x,y:y,tx:tx,ty:ty,speed:s.speed||240,dmg:d,
    radius:Math.max(26,(s.radius||54)*.63),duration:1.9,tick:.42,range:rangeForm8(w,s,185),
    traveled:0,spin:0,color:FORMS8[w.id].col,knock:21,fire:false,form8:evoPhase8(w)});
}
/* Delayed secondary pulses are game-time entries, not setTimeout; pausing
   freezes them and a new run allocates a fresh queue. */
function queueForm8(w,data){
  var a=G.formQueue8||(G.formQueue8=[]);if(a.length>=42)return;
  data.weapon=w.id;data.when=G.time+(data.delay||.4);a.push(data);
}
function stepForms8(){
  var q=G.formQueue8||[];
  for(var i=q.length-1;i>=0;i--){
    var v=q[i];if(v.when>G.time)continue;
    q.splice(i,1);
    var w=G.weapons.find(function(o){return o.id===v.weapon;});if(!w)continue;
    if(v.cone)coneForm8(w,{x:v.x,y:v.y},v.angle,v.r,v.width,v.dmg,v.n,v.col);
    else radialForm8(w,v.x,v.y,v.r,v.dmg,v.n,v.col,{slow:v.slow||0});
  }
  for(var i=0;i<G.weapons.length;i++){
    var w=G.weapons[i],phase=evoPhase8(w),spec=FORMS8[w.id];
    if(!spec||!phase||G.time<(w.specialNext8||0))continue;
    if(typeof blockedBySignal8==='function'&&blockedBySignal8(w.id))continue;
    var p=G.player,s=weaponStats(w),range=rangeForm8(w,s,160),near=targetsForm8(p.x,p.y,Math.max(125,Math.min(range,290)))[0];
    if(!near){w.specialNext8=G.time+.45;continue;}
    w.specialNext8=G.time+spec.period[phase-1];w.formCasts8=(w.formCasts8||0)+1;
    castForm8(w,s,near,phase);
  }
}
function castForm8(w,s,e,phase){
  var p=G.player,x=p.x,y=p.y,col=FORMS8[w.id].col,ang=Math.atan2(e.y-y,e.x-x),r=rangeForm8(w,s,178),
      damage=s.dmg*G.dmgMul*(phase===2?.75:.58),ux=Math.cos(ang),uy=Math.sin(ang),far=phase===2,a,b;
  switch(w.id){
    case 'pen':
      if(!far)lineStrike8(w,x,y,ang+.002,Math.min(320,r),damage,6,col);
      else {
        var stamps=G.formsArt8||(G.formsArt8=[]);
        if(stamps.length<3)stamps.push({x:x,y:y,r:Math.min(179,r),ang:ang,start:G.time,duration:1.18});
        for(var i=-2;i<=2;i++){
          a=x-uy*i*8;b=y+ux*i*8;
          fanForm8(w,s,a,b,ang-i*.045,2,.07,damage,{pierce:Math.max(s.pierce,2)});
        }
        ringForm8(x,y,Math.min(124,r),col,.36,4);
      }break;
    case 'orbit':
      if(!far){
        // Alternate eight exclusion arcs on outer and six on inner ring.
        for(var j=0;j<4;j++)coneForm8(w,p,ang+j*Math.PI*.5,s.radius*(j%2?1.34:.74),1.16,damage,3,col);
      }else{
        for(var j=0;j<6;j++)projectileForm8(w,s,x,y,ang+j*Math.PI/3,damage,{returning:true,turn:s.radius,range:s.radius*2,speed:156,r:4,pierce:99});
      }break;
    case 'bolt':
      if(!far){
        chainForm8(w,e,3,damage,col,85);
        var branch=targetsForm8(e.x,e.y,94,e)[0];if(branch)chainForm8(w,branch,2,damage*.52,col,78);
      }else {
        var pool=targetsForm8(p.x,p.y,200).slice(0,3);
        pool.forEach(function(f,j){chainForm8(w,f,3,damage*.72,col,100);ringForm8(f.x,f.y,42,col,.37+j*.045,2);});
      }break;
    case 'nova':
      if(!far){
        var r0=s.radius||100;
        coneForm8(w,p,ang+1,r0*1.36,1.45,damage,5,col);
        coneForm8(w,p,ang-1,r0*1.36,1.45,damage,5,col);
      }else{
        for(var j=0;j<3;j++)queueForm8(w,{x:x+ux*(38+j*54),y:y+uy*(38+j*54),r:(s.radius||84)*.66,delay:.15+j*.33,n:8,dmg:damage,col:col});
        lineForm8(x,y,x+ux*146,y+uy*146,col);
      }break;
    case 'ink':
      for(var j=0;j<(far?3:2);j++){
        var d0=(j-(far?1:.5))*48;
        bottleForm8(w,s,x,y,e.x-uy*d0,e.y+ux*d0,damage/(G.dmgMul||1));
        if(far)queueForm8(w,{x:e.x-uy*d0,y:e.y+ux*d0,r:(s.radius||61)*.67,n:6,delay:.8+j*.22,dmg:damage*.64,col:col});
      }break;
    case 'frost':
      if(!far)fanForm8(w,s,x,y,ang,7,.18,damage,{slow:1.27,pierce:2});
      else {
        radialForm8(w,x,y,96,damage*.74,8,col,{slow:1.6});
        fanForm8(w,s,x,y,ang,12,Math.PI/6,damage,{slow:1.9,pierce:3,r:3.5});
      }break;
    case 'turret':
      if(!far){
        for(var k=-1;k<=1;k+=2){
          a=x-uy*k*26;b=y+ux*k*26;
          fanForm8(w,s,a,b,ang+k*.18,3,.17,damage,{pierce:1});
        }
      }else{
        var built=G.turrets.filter(function(t){return t.wid==='turret';}).slice(0,4);
        if(!built.length)built.push(p);
        built.forEach(function(t,j){
          fanForm8(w,s,t.x,t.y,Math.atan2(e.y-t.y,e.x-t.x),4,.21,damage*.75,{pierce:2});
          ringForm8(t.x,t.y,38,col,.33+j*.035,2);
        });
      }break;
    case 'drone':
      if(!far){
        for(var k=-1;k<=1;k+=2)fanForm8(w,s,x-uy*k*37,y+ux*k*37,ang+k*.37,3,.18,damage,{home:true,pierce:1});
      }else{
        var point=[p,e,{x:x+ux*72-uy*54,y:y+uy*72+ux*54}];
        for(var j=0;j<3;j++){
          var a0=point[j],b0=point[(j+1)%3],d=Math.hypot(b0.x-a0.x,b0.y-a0.y);
          lineStrike8(w,a0.x,a0.y,Math.atan2(b0.y-a0.y,b0.x-a0.x),Math.min(d,r),damage*.72,4,col);
        }
      }break;
    case 'projector':
      for(var j=0;j<(far?3:2);j++){
        var d=(j-(far?1:.5))*(far?62:58);
        a=x-uy*d;b=y+ux*d;
        lineStrike8(w,a,b,Math.atan2(e.y-b,e.x-a)+(far?j*.14:0),Math.min(305,r),damage,far?5:3,col);
      }break;
    case 'printer':
      for(var j=0;j<(far?4:2);j++){
        var d=(j-(far?1.5:.5))*25;
        fanForm8(w,s,x-uy*d,y+ux*d,ang+(far&&j>=2?Math.PI:0),far?4:3,.13,damage,{pierce:far?3:2});
      }break;
    case 'ruler':
      for(var j=0;j<(far?4:2);j++){
        var d=(j-(far?1.5:.5))*14;
        projectileForm8(w,s,x-uy*d,y+ux*d,ang+(far?d*.035:d*.028),damage,{returning:true,range:s.range,turn:s.turn,r:4,pierce:99});
      }break;
    case 'bell':
      if(!far)coneForm8(w,p,ang,s.radius*1.33,Math.PI*.61,damage,8,col);
      else{
        for(var j=-1;j<=1;j++)queueForm8(w,{x:x,y:y,angle:ang+j*1.45,r:s.radius*(j===0?1.42:1.15),delay:.47+.30*j,cone:true,width:1.84,dmg:damage,n:9,col:col});
      }break;
    case 'storm':
      if(!far){
        for(var j=0;j<4;j++)coneForm8(w,p,ang-Math.PI*.5*j,s.radius*1.18,1.72,damage,3,col);
      }else{
        for(var j=0;j<7;j++){
          var a1=ang+(j+.5)*Math.PI*2/7;
          projectileForm8(w,s,x+Math.cos(a1)*22,y+Math.sin(a1)*22,ang+j*.70,damage,{range:s.radius*2.1,speed:178,home:j%2===0,pierce:2});
        }
      }break;
  }
}

/* All slots can drop in each family; effects are applied to openingStats so
   loadout preview and gameplay always use the same stacked modifiers. */
var GEARSETS8=[
 {id:'theory',name:'高数竞赛',ico:'dmg',desc2:'伤害 +4%',desc4:'暴击率 +6%，范围 +6%',two:{dmg:.04},four:{crit:.06,area:.06}},
 {id:'runner',name:'操场夺冠',ico:'speed',desc2:'移速 +5%',desc4:'闪避率 +5%，射程 +5%',two:{speed:.05},four:{dodge:.05,range:.05}},
 {id:'librarian',name:'图书馆夜读',ico:'xp',desc2:'经验 +6%',desc4:'拾取范围 +15%，攻速 +4%',two:{xp:.06},four:{magnet:.15,rate:.04}},
 {id:'canteen',name:'饭点保卫',ico:'hp',desc2:'最大生命 +7',desc4:'每秒回复 +0.45，开局护盾 +8',two:{hp:7},four:{regen:.45,ward:8}},
 {id:'electronics',name:'实验室联动',ico:'rate',desc2:'攻速 +6%',desc4:'弹道射程 +8%，伤害 +3%',two:{rate:.06},four:{range:.08,dmg:.03}},
 {id:'valedictorian',name:'奖学金得主',ico:'coin',desc2:'金币收入 +8%',desc4:'宝箱掉率 +6%，拾取范围 +8%',two:{coin:.08},four:{luck:.06,magnet:.08}}
];
function dropFamily8(hint,g){
  // A cycling Latin square yields every combination of slot and set; no slot is set-locked.
  var serial=parseInt(g.id.slice(1),10)-1,cycle=Math.floor(serial/6),slot=serial%6;
  return GEARSETS8[(cycle+slot+6)%6].id;
}
function gearSet8(g){return g?GEARSETS8.find(function(s){return s.id===g.family;})||null:null;}
function gearSetStatus8(items){
  var equipped=items||ownedGear8(),totals=Object.create(null);
  equipped.forEach(function(i){var k=gearSet8(i);if(k)totals[k.id]=(totals[k.id]||0)+1;});
  return GEARSETS8.map(function(s){
    var n=totals[s.id]||0;return {id:s.id,name:s.name,ico:s.ico,count:n,desc2:s.desc2,desc4:s.desc4,active2:n>=2,active4:n>=4};
  });
}
function applyGearSets8(g,mods){
  var equipped=ownedGear8(),status=gearSetStatus8(equipped);
  status.forEach(function(row,i){
    var def=GEARSETS8[i];
    function add(part){Object.keys(part).forEach(function(k){mods[k]=(mods[k]||0)+part[k];});}
    if(row.active2)add(def.two);
    if(row.active4)add(def.four);
  });
  if(g.campus)g.campus.gearSets=status.filter(function(s){return s.active2;});
}
function toggleGearLock8(item){
  if(!item||gear8(item.id)!==item)return false;
  item.locked=!item.locked;saveCampus8();
  return item.locked;
}
function recommendGear8(slotId){
  var now=ownedGear8().filter(function(g){return g.slot!==slotId;});
  var choices=prof8.bag.filter(function(g){return !slotId||g.slot===slotId;});
  function score(g){
    var inv=slotId?now:now.filter(function(o){return o.slot!==g.slot;}),current=gearSetStatus8(inv.concat(g));
    var sets=current.reduce(function(n,r){return n+(r.active2?17:0)+(r.active4?29:0);},0);
    return gearScore8(g)+sets;
  }
  return choices.sort(function(a,b){return score(b)-score(a)||a.id.localeCompare(b.id);})[0]||null;
}
