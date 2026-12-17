/* Pair fusions: keep both ingredients; unlock a real additional attack at Lv3+Lv3. */
var FUSIONS22=[
 {id:'thunderpen',name:'雷霆笔阵',a:'pen',b:'bolt',kind:'beam',color:'#9edcff',period:6},
 {id:'geometry',name:'几何飞刃',a:'ruler',b:'dart',kind:'fan',color:'#c1afff',period:6.4},
 {id:'infernoink',name:'爆燃墨海',a:'ink',b:'fire',kind:'pool',color:'#ffb170',period:7.5},
 {id:'paperstorm',name:'全校作业风暴',a:'storm',b:'printer',kind:'radial',color:'#e8d7ac',period:7},
 {id:'iceclean',name:'极地清扫',a:'mopspin',b:'frost',kind:'ice',color:'#a4f3ed',period:7},
 {id:'skyfactory',name:'蜂群火力网',a:'turret',b:'drone',kind:'cross',color:'#a0e2f4',period:8},
 {id:'textwall',name:'知识壁垒',a:'nova',b:'shield',kind:'ward',color:'#b2efd1',period:8},
 {id:'schoolbell',name:'全校下课铃',a:'alarm',b:'bell',kind:'echo',color:'#ffe095',period:7.5},
 {id:'overload',name:'超载脉冲',a:'emp',b:'laser',kind:'beam',color:'#efb6ed',period:7},
 {id:'acidhalo',name:'炼金领域',a:'beaker',b:'halo',kind:'pool',color:'#b3e8a3',period:8}
];
function tickFusions22(dt){
 var run=G.fusions22||(G.fusions22={});
 FUSIONS22.forEach(function(f){
  var a=G.weapons.find(function(w){return w.id===f.a;}),b=G.weapons.find(function(w){return w.id===f.b;});
  if(!a||!b||a.lv<3||b.lv<3)return;
  var state=run[f.id];if(!state){state=run[f.id]={next:G.time+.45,casts:0};banner('合体解锁 · '+f.name,f.color);record9('fusion_unlock',{id:f.id,time:G.time});}
  if(G.time<state.next)return;
  var p=G.player,target=nearestEnemy(p.x,p.y,220,true);if(!target){state.next=G.time+.3;return;}
  state.next=G.time+f.period;state.casts++;castFusion22(f,a,b,target);
 });
}
function castFusion22(f,a,b,target){
 var p=G.player,s=weaponStats(a),other=weaponStats(b),dmg=(s.dmg+other.dmg)*G.dmgMul*.55,x=p.x,y=p.y,angle=Math.atan2(target.y-y,target.x-x),limit=175;
 G.fx.push({kind:'fusion22',x:x,y:y,life:.55,max:.55,color:f.color,mode:f.kind,a:angle});
 if(f.kind==='fan'||f.kind==='radial'){
  var n=f.kind==='fan'?7:10;
  for(var i=0;i<n;i++){var an=f.kind==='fan'?angle+(i-(n-1)/2)*.12:i*6.283/n;
   G.bullets.push({x:x,y:y,vx:Math.cos(an)*245,vy:Math.sin(an)*245,r:3,range:200,traveled:0,hits:[],pierce:1,dmg:dmg*.55,crit:false,wid:f.kind==='fan'?'ruler':'storm',color:f.color});}
 }else if(f.kind==='beam'||f.kind==='cross'){
  var targets=targetsForm8(x,y,210).slice(0,f.kind==='cross'?4:3);
  targets.forEach(function(e){
   var dx=e.x-x,dy=e.y-y,len=Math.hypot(dx,dy)||1;
   // Fusions still respect furniture for direct line attacks.
   var wall=obstacleEntry11(x,y,dx/len,dy/len,len,2);if(wall!==Infinity)return;
   damageEnemy(e,dmg,false,dx/len*12,dy/len*12,f.color,'energy');
   G.fx.push({kind:'beam',wid12:f.kind==='cross'?'drone':'laser',x1:x,y1:y,x2:e.x,y2:e.y,life:.26,max:.26,color:f.color});
  });
 }else{
  var cx=f.kind==='pool'?target.x:x,cy=f.kind==='pool'?target.y:y,r=f.kind==='pool'?62:95;
  if(f.kind==='pool')G.zones.push({x:cx,y:cy,r:r,life:2.5,max:2.5,tick:.1,interval:.45,tickDmg:dmg*.22,color:f.color,wid12:f.id==='acidhalo'?'beaker':'ink'});
  else G.enemies.forEach(function(e){if(e.dead||dist2(cx,cy,e.x,e.y)>(r+e.r)*(r+e.r))return;var an=Math.atan2(e.y-cy,e.x-cx);damageEnemy(e,dmg*.65,false,Math.cos(an)*25,Math.sin(an)*25,f.color,f.kind==='ice'?'ice':'knowledge');if(f.kind==='ice')e.slow=Math.max(e.slow||0,1.6);});
  if(f.kind==='ward'&&(G.ward||0)<40)G.ward=Math.min(40,(G.ward||0)+10);
  G.fx.push({kind:'ring',wid12:f.kind==='ice'?'mopspin':'nova',x:cx,y:cy,r:5,maxR:r,life:.5,max:.5,w:4,color:f.color});
 }
}
function installFusionUI22(){
 var b=document.createElement('button');b.type='button';b.id='fusionGuide22';b.innerHTML='<i>'+ecPic('nova')+'</i><b>武器合体图鉴</b><small>10 组双武器配方</small>';
 document.querySelector('#ecMoreSet .ec-dirgrid').prepend(b);
 b.onclick=function(){closePanels();$('semesterTitle8').textContent='双武器合体 · 各升至3级';$('semesterBody8').innerHTML='<p>两把指定武器都达到3级，战斗中自动释放合体技。原武器保留，最高仍为5级。</p>'+FUSIONS22.map(function(f){return '<section class="growBox8"><h3>'+f.name+'</h3><p>'+WEAPONS[f.a].name+' Lv.3 + '+WEAPONS[f.b].name+' Lv.3</p><small>每 '+f.period+' 秒触发 · 保留原武器</small></section>';}).join('');$('semester8').classList.remove('hidden');};
}
var fusionDraftBase22=draftInfo;draftInfo=function(o){var d=fusionDraftBase22(o);if(WEAPONS[o.id]){var f=FUSIONS22.find(function(f){var partner=f.a===o.id?f.b:f.b===o.id?f.a:null;return partner&&G.weapons.some(function(w){return w.id===partner;});});if(f){var partner=f.a===o.id?f.b:f.a;d.note=(d.note?d.note+' · ':'')+'合体：'+WEAPONS[partner].name+'，双方3级 → '+f.name;}}return d;};
var fusionPauseBase22=renderPause;renderPause=function(){fusionPauseBase22();var box=$('pauseSkills'),active=FUSIONS22.filter(function(f){return G.fusions22&&G.fusions22[f.id];});if(!active.length)return;var h=document.createElement('div');h.className='ps-group';h.textContent='已激活合体技';box.appendChild(h);active.forEach(function(f){var row=document.createElement('div');row.className='ps-chip';row.textContent=f.name+' · '+WEAPONS[f.a].name+' + '+WEAPONS[f.b].name;box.appendChild(row);});};
