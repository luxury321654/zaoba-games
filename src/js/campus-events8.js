/* Campus incidents. Weighted by map, no repeat in a run, and family cooldown.
   Each incident either sets a real task/decision or changes combat immediately. */
var EVENT_P8={warm:'#ffd58d',risk:'#ff998f',cool:'#9fdcec',mint:'#a0efc6',violet:'#d6b8f6'};
function eventContext8(){return G.campusEvents8;}
function eventPulse8(c){var p=G.player;actionRing8(p.x,p.y,53,c,.58);}
function eventDone8(credits,charge,label){
 var s=eventContext8();s.complete++;
 if(s.current)s.current.result='完成';
 s.credit+=Math.max(0,credits);
 if(credits>0)G.eventBonusCredit8=(G.eventBonusCredit8||0)+credits;
 actionEnergy8(charge);
 if(label)banner(label+(credits?' · 学分 +'+credits:''),EVENT_P8.mint);
 eventPulse8(EVENT_P8.mint);
}
function eventFailed8(label){
 var s=eventContext8();if(s.current)s.current.result='失败';
 banner(label,EVENT_P8.risk);eventPulse8(EVENT_P8.risk);
}
function eventHeal8(n,max){
 var p=G.player;p.maxHp+=max||0;p.hp=Math.min(p.maxHp,p.hp+n);
 addText(p.x,p.y-17,'生命 +'+n,EVENT_P8.mint,10);eventPulse8(EVENT_P8.mint);
}
function eventSpawn8(id,n,r0,dist0,flag){
 var p=G.player,ang=Number.isFinite(r0)?r0:Math.random()*Math.PI*2,dist=dist0||140,joined=[];
 for(var i=0;i<n&&G.enemies.length<(G.cap||130);i++){
  spawnEnemy(id,false,{a:ang+i*(Math.PI*2/n),d:dist+Math.floor(i%3)*12});
  var e=G.enemies[G.enemies.length-1];if(!e)break;
  if(flag==='math'){e.formula8=true;e.ranged=true;e.hp*=.76;e.maxHp=e.hp;e.shootCd=1.5;e.speed*=1.12;}
  joined.push(e);
 }
 return joined;
}
function eventGems8(n,v,twist){
 var p=G.player,phi=twist||Math.random()*6;
 for(var i=0;i<n;i++){
  var a=phi+i*(Math.PI*2/n),d=24+i%4*8;
  G.gems.push({x:clamp(p.x+Math.cos(a)*d,20,WORLD_W-20),y:clamp(p.y+Math.sin(a)*d,20,WORLD_H-20),v:v,age:0});
 }
}
function eventCoins8(n){
 var p=G.player;
 for(var i=0;i<n;i++){
   var a=i*6.283/n,d=28+i%3*6;G.coinDrops.push({x:clamp(p.x+Math.cos(a)*d,16,WORLD_W-16),y:clamp(p.y+Math.sin(a)*d,16,WORLD_H-16),age:0});
 }
}
function eventPickSpot8(dist,minRadius){
 var p=G.player,origin=Math.random()*6.283,h=dist||70;
 for(var i=0;i<48;i++){
  var span=h*(1-Math.floor(i/16)*.21),a=origin+i*Math.PI*.125,
      x=clamp(p.x+span*Math.cos(a),32,WORLD_W-32),y=clamp(p.y+span*Math.sin(a),32,WORLD_H-32);
  if(!candidateDash8(p,x,y)||dist2(x,y,p.x,p.y)<=Math.pow(minRadius||38,2))continue;
  var clear=true;
  for(var f=.12;f<1;f+=.12)if(!candidateDash8(p,p.x+(x-p.x)*f,p.y+(y-p.y)*f)){clear=false;break;}
  if(clear)return {x:x,y:y};
 }
 return {x:p.x,y:p.y};
}
function eventTask8(kind,label,t,rad,dist,goal,ok,miss){
 var c=eventPickSpot8(dist,rad*.6);
 var z={kind:kind,x:c.x,y:c.y,t:t,max:t,r:rad,label:label,goal:goal,kills:0,stay:0,ok:ok,miss:miss};
 eventContext8().zone=z;return z;
}
function eventChoice8(opts){
 var s=eventContext8(),wrap=$('campusChoice8'),list=$('campusChoiceList8');if(!wrap||!list)return;
 s.live.opts=opts;
 $('campusChoiceTitle8').textContent=s.live.ev.name;$('campusChoiceDesc8').textContent=s.live.ev.desc;
 list.replaceChildren();
 opts.forEach(function(q,i){
   var b=document.createElement('button');b.type='button';b.dataset.eventOption=String(i);
   b.innerHTML='<span class="optIcon8">'+ecPic(q.icon||'quest')+'</span><span><strong></strong><small></small></span><kbd>'+String(i+1)+'</kbd>';
   b.querySelector('strong').textContent=q.name;b.querySelector('small').textContent=q.tip;
   b.addEventListener('click',function(){campusChoose8(i);});list.appendChild(b);
 });
 G.state='campus8';joyEnd();keys.clear();wrap.classList.remove('hidden');
 list.firstElementChild.focus({preventScroll:true});
}
function campusChoose8(i){
 if(!G||G.state!=='campus8')return;
 var s=eventContext8(),live=s.live,o=live&&live.opts&&live.opts[i];
 if(!o)return;
 live.opts=null;live.detail=o.name+' · '+o.tip;s.current.result='选择：'+o.name;G.state='playing';
 $('campusChoice8').classList.add('hidden');document.activeElement.blur();o.apply();
 // Every option's name remains recorded, even if the benefit completed immediately.
 s.current.result='选择：'+o.name;
 syncActionHud8(true);
}
var CAMPUS_EVENTS_V8=[
 {id:'rollcall',group:'teacher',name:'老师突然点名',desc:'5 秒内站进绿色座位区。到场加学分，缺席会被点名册追。',color:'mint',maps:['teach'],weight:9,run:function(){
   eventTask8('reach','赶到座位',5.4,24,76,1,function(){eventContext8().escaped++;eventDone8(8,14,'点名通过');},function(){
     var g=eventSpawn8('exam',3,null,73,'math');g.forEach(function(e){e.ranged=false;e.speed*=1.43;e.formula8='名';});eventFailed8('迟到！点名册来追你了');
   });
 }},
 {id:'noexam',group:'teacher',name:'明天取消考试',desc:'10 秒攻速 +50%、移速 +30%，但试卷群会插队。',color:'warm',weight:7,run:function(){
   actionBuff8('ev-noexam',10,{rate:1.5,speed:1.3});eventSpawn8('paper',9,null,133);eventPulse8(EVENT_P8.warm);eventDone8(0,10);
 }},
 {id:'dormcheck',group:'lights',name:'辅导员突然查寝',desc:'熄灯 9 秒。路灯扫过时别踩进红色搜查圈。',color:'risk',weight:7,run:function(){
   var p=G.player;
   G.darkT=Math.max(G.darkT||0,9);G.coinBoost=1;
   eventContext8().zone={kind:'search',x:p.x,y:p.y,t:9,max:9,r:35,label:'避开手电圈',hits:0,mark:0,
      ok:function(z){if(!z.hits){eventContext8().escaped++;eventDone8(7,18,'顺利躲过查寝');}else eventFailed8('查寝结束 · 被发现 '+z.hits+' 次');}};
 }},
 {id:'ladle',group:'choice',name:'食堂阿姨手抖了',desc:'多给两勺肉，还是靠一口气扛过去？',color:'warm',maps:['canteen'],weight:9,run:function(){
   eventChoice8([
    {name:'多给两勺肉',tip:'回复 25 点生命；最大生命 +6',icon:'hp',apply:function(){eventHeal8(25,6);eventDone8(0,7,'加餐成功');}},
    {name:'少给两勺肉',tip:'12 秒内伤害 +38%',icon:'dmg',apply:function(){actionBuff8('ev-grumpy',12,{dmg:1.38});eventDone8(0,15,'饿肚子有动力');}}
   ]);
 }},
 {id:'roommate',group:'choice',name:'室友邀请你通宵',desc:'不同选项会实际改变这局属性。',color:'violet',weight:6,run:function(){
   eventChoice8([
    {name:'通宵打游戏',tip:'损失 8 点最大生命；15 秒攻速 +45%',icon:'rate',apply:function(){
     var p=G.player;p.maxHp=Math.max(24,p.maxHp-8);p.hp=Math.min(p.hp,p.maxHp);actionBuff8('ev-gaming',15,{rate:1.45});eventDone8(0,20,'开黑有风险');
    }},
    {name:'拒绝邀请',tip:'12 秒内每秒额外回复 2 点生命',icon:'regen',apply:function(){actionBuff8('ev-rest',12,{regen:3});eventDone8(0,9,'早睡了');}},
    {name:'带室友一起卷',tip:'12 秒经验 +30%，附近掉落经验晶体',icon:'xp',apply:function(){actionBuff8('ev-study',12,{xp:1.3});eventGems8(6,1);eventDone8(0,12,'学习搭子到位');}}
   ]);
 }},
 {id:'overtime',group:'teacher',name:'高数老师拖堂',desc:'12 秒内在区域累计站住 5 秒，领取学分和临时伤害。',color:'violet',maps:['teach'],weight:8,run:function(){
   eventTask8('hold','坚守拖堂区',12,40,71,5,function(){actionBuff8('ev-grind',10,{dmg:1.20});eventDone8(9,20,'成功拖到下课');},function(){eventFailed8('拖堂挑战结束');});
 }},
 {id:'offline',group:'tech',name:'校园网突然断了',desc:'8 秒内电子武器停机，传统文具伤害 +25%。在飞的弹道不消失。',color:'cool',weight:6,run:function(){
   actionBuff8('ev-lan',8,{online:0,traditional:1.25});eventPulse8(EVENT_P8.cool);eventDone8(0,10);
 }},
 {id:'nope',group:'teacher',name:'体育老师有事',desc:'6 只会发射纸弹的数学符号怪上场；拾取经验 +25%，持续 8 秒。',color:'risk',maps:['teach'],weight:7,run:function(){
   eventSpawn8('exam',6,null,113,'math');actionBuff8('ev-symbols',8,{xp:1.25});eventDone8(0,10);
 }},
 {id:'chalkpop',group:'teacher',name:'粉笔仓库爆了',desc:'三处粉笔堆会爆裂，都有明显预警。踩准空地躲过去。',color:'cool',maps:['teach'],weight:5,run:function(){
   var p=G.player;for(var i=0;i<3;i++){var a=i*2.094;addHazard(p.x+36*Math.cos(a),p.y+36*Math.sin(a),22,1.2+i*.3,13,'#e9bed6');}
   actionBuff8('ev-chalk',8,{rate:1.16});eventDone8(0,11);
 }},
 {id:'latebell',group:'wave',name:'铃声提前三分钟',desc:'闹钟怪集体冲进教室，原地掉落一串经验晶体。',color:'warm',weight:5,run:function(){
   var e=eventSpawn8('alarm',8,null,127);e.forEach(function(x){x.haste=4;});eventGems8(8,1.1);eventDone8(0,7);
 }},
 {id:'shelfshuffle',group:'library',name:'书架开始换座',desc:'两侧依次出现书页弹幕，先看粉色轨迹再穿过。',color:'cool',maps:['lib'],weight:9,run:function(){
   var p=G.player,t=eventContext8();
   t.zone={kind:'shelves',x:p.x,y:p.y,t:7,max:7,r:62,label:'注意书页动线',fire:0,ok:function(){eventDone8(4,10,'书架归位');}};
 }},
 {id:'silence',group:'library',name:'图书馆禁声令',desc:'6 秒内保持移动；找到安静区即可解除并收获能量。',color:'cool',maps:['lib'],weight:9,run:function(){
   actionBuff8('ev-silence',6,{rate:.78});
   eventTask8('reach','寻找安静区',6,27,68,1,function(){actionBuff8('ev-silence',0,{rate:1});eventDone8(4,23,'安静阅读');},function(){eventFailed8('嘘——禁声令已解除');});
 }},
 {id:'lampstudy',group:'library',name:'台灯替你充电',desc:'在灯下累计阅读 2 秒，获得护盾与学分。',color:'mint',maps:['lib'],weight:8,run:function(){
   eventTask8('hold','台灯读书',8,28,53,2,function(){G.ward=(G.ward||0)+12;eventDone8(7,18,'读书护盾 +12');},function(){eventFailed8('台灯已关');});
 }},
 {id:'bookreturn',group:'library',name:'借书逾期三百年',desc:'返回书架的路上会遇见飞书；8 秒伤害 +27%。',color:'violet',maps:['lib'],weight:8,run:function(){
   eventSpawn8('book',8,null,117);actionBuff8('ev-bookfine',8,{dmg:1.27});eventDone8(0,15);
 }},
 {id:'steamline',group:'canteen',name:'汤锅蒸汽报警',desc:'热汤锅连续冒汽，红色圆圈是结算区域；保持移动。',color:'risk',maps:['canteen'],weight:8,run:function(){
   var pt=G.player;
   for(var i=0;i<5;i++){var a=6.283*i/5;addHazard(pt.x+47*Math.cos(a),pt.y+47*Math.sin(a),22,1.1+i*.38,12,'#ffb784');}
   eventSpawn8('mop',2,null,145);eventDone8(0,13);
 }},
 {id:'lunchrush',group:'wave',name:'抢饭倒计时',desc:'15 秒内移动更快、拾取范围更大，餐盘怪也跑得更快。',color:'warm',maps:['canteen'],weight:8,run:function(){
   actionBuff8('ev-rush',15,{speed:1.22,pick:1.35});eventSpawn8('tray',8,null,145).forEach(function(e){e.haste=4;});eventDone8(0,12);
 }},
 {id:'ricevoucher',group:'choice',name:'捡到半张饭票',desc:'拿饭换回血，还是把它换成兑换金币？',color:'warm',maps:['canteen'],weight:5,run:function(){
   eventChoice8([
    {name:'兑换盒饭',tip:'立即回复 20 点生命，并增加 3 点上限',icon:'hp',apply:function(){eventHeal8(20,3);eventDone8(0,9);}},
    {name:'交到失物台',tip:'本局增加 7 枚金币',icon:'coin',apply:function(){G.coins+=7;eventDone8(0,16,'拾金不昧');}}
   ]);
 }},
 {id:'lostcard',group:'errand',name:'同学丢了学生证',desc:'8 秒内把学生证送到示意区，领取 6 学分。',color:'mint',weight:5,run:function(){
   eventTask8('reach','送回学生证',8,23,98,1,function(){eventDone8(6,18,'物归原主');},function(){eventFailed8('同学离开了');});
 }},
 {id:'clockfast',group:'wave',name:'教室时钟走快了',desc:'12 秒移速 +20%，同时出现一阵纸卷追击。',color:'warm',weight:5,run:function(){
   actionBuff8('ev-clock',12,{speed:1.2});eventSpawn8('paper',6,null,97).forEach(function(e){e.speed*=1.24;});eventDone8(0,12);
 }},
 {id:'club',group:'choice',name:'社团招新围住你',desc:'报名体验校园乐队或志愿服务。',color:'violet',weight:5,run:function(){
   eventChoice8([
    {name:'去乐队敲铃',tip:'10 秒攻速 +26%；附近敌人被震开',icon:'bell',apply:function(){actionBuff8('ev-band',10,{rate:1.26});actionDamage8(88,29*G.dmgMul,'energy',EVENT_P8.violet,24);eventDone8(0,14,'乐队开演');}},
    {name:'参加志愿服务',tip:'本局奖励学分 +6；立即获得 8 点护盾',icon:'shield',apply:function(){G.ward=(G.ward||0)+8;eventDone8(6,8,'志愿打卡');}}
   ]);
 }},
 {id:'tournament',group:'challenge',name:'文具消灭赛',desc:'进入刻线区域并在里面击败 4 名敌人。',color:'risk',weight:5,run:function(){
   var z=eventTask8('defeat','圈内击败 4 只怪',15,49,55,4,function(){eventDone8(10,24,'文具比赛获胜');},function(){eventFailed8('文具比赛到点');});
   if(z){var group=eventSpawn8('paper',6,null,86);group.forEach(function(e){e.speed*=1.13;});}
 }},
 {id:'nightwater',group:'support',name:'水房还有热水',desc:'恢复 10 点生命，10 秒内每秒额外回复 1.3 点。',color:'mint',weight:5,run:function(){
   eventHeal8(10);actionBuff8('ev-water',10,{regen:2.3});eventDone8(0,13);
 }},
 {id:'campusmarket',group:'coins',name:'跳蚤市场清仓',desc:'附近掉落 8 枚金币，10 秒内金币收入 +50%。',color:'warm',weight:4,run:function(){
   eventCoins8(8);actionBuff8('ev-market',10,{coin:1.5});eventDone8(0,7);
 }},
 {id:'exchange',group:'choice',name:'舍友代取快递',desc:'快递柜有两份不同的免费物资。',color:'cool',weight:4,run:function(){
   eventChoice8([
    {name:'考前资料包',tip:'掉落 9 枚经验晶体',icon:'codex',apply:function(){eventGems8(9,1.1);eventDone8(0,13);}},
    {name:'冲刺鞋垫',tip:'缩短当前冲刺冷却，10 秒移速 +15%',icon:'speed',apply:function(){G.action8.dashCd=0;actionBuff8('ev-shoes',10,{speed:1.15});eventDone8(0,13);}}
   ]);
 }},
 {id:'printerjam',group:'tech',name:'打印机吞掉了考卷',desc:'考卷在你脚边落下，被划掉的试卷会提前炸开。',color:'risk',weight:4,run:function(){
   var p=G.player;for(var i=0;i<4;i++)addHazard(p.x+((i%2)*2-1)*54,p.y+((i>1?1:0)*2-1)*44,20,1.2+i*.38,11,'#ffc3ab');
   eventSpawn8('paper',5,null,132);eventDone8(0,9);
 }},
 {id:'lanreturns',group:'tech',name:'Wi-Fi 满格归来',desc:'10 秒内攻速 +20%，大招能量 +22。',color:'cool',weight:4,run:function(){
   actionBuff8('ev-wifi',10,{rate:1.2});eventDone8(0,22,'重新连上校园网');
 }},
 {id:'seminar',group:'challenge',name:'临时学术报告',desc:'在报告区停留 4 秒，获得经验与学分。',color:'violet',maps:['teach','lib'],weight:5,run:function(){
   eventTask8('hold','完成 4 秒报告',10,38,65,4,function(){eventGems8(10,1);eventDone8(6,17,'报告通过');},function(){eventFailed8('报告时段结束');});
 }},
 {id:'peclub',group:'challenge',name:'跑操打卡',desc:'7 秒内冲刺到绿色记号处，立即恢复冲刺冷却。',color:'mint',weight:4,run:function(){
   G.action8.dashCd=0;
   eventTask8('reach','到达跑操点',7,22,108,1,function(){G.action8.dashCd=0;eventDone8(6,14,'跑操达标');},function(){eventFailed8('错过打卡');});
 }},
 {id:'redpen',group:'wave',name:'红笔批改大会',desc:'8 秒内玩家伤害 +22%；监考员和作业纸同时增援。',color:'risk',weight:4,run:function(){
   actionBuff8('ev-redpen',8,{dmg:1.22});eventSpawn8('e_monitor',1,null,144);eventSpawn8('paper',5,null,115);eventDone8(0,14);
 }},
 {id:'briefbreak',group:'support',name:'课间休息十秒',desc:'6 秒内承伤减半，即刻获得 10 护盾。',color:'mint',weight:4,run:function(){
   G.ward=(G.ward||0)+10;actionBuff8('ev-recess',6,{incoming:.5});eventDone8(0,12,'课间补给');
 }}
];
function chooseCampusEvent8(){
 var s=eventContext8(),m=G.map&&G.map.id||'teach';
 var candidates=CAMPUS_EVENTS_V8.filter(function(e){return !s.seen[e.id]&&(s.groups[e.group]||0)<=G.time&&(!e.maps||e.maps.includes(m));});
 if(!candidates.length)return null;
 var weight=candidates.map(function(e){return e.weight*(e.maps?2.25:1);});
 var a=Math.random()*weight.reduce(function(x,y){return x+y;},0);
 for(var i=0;i<candidates.length;i++){a-=weight[i];if(a<=0)return candidates[i];}
 return candidates[candidates.length-1];
}
function launchCampusEvent8(ev){
 record9('event_show',{id:ev.id,time:G.time});
 if(!G||G.state!=='playing')return false;
 var s=eventContext8();if(!s||!ev||s.seen[ev.id]||s.zone||s.live&&s.live.opts)return false;
 s.seen[ev.id]=true;s.groups[ev.group]=G.time+47;
 var rec={id:ev.id,name:ev.name,at:G.time,result:'触发'};
 s.history.push(rec);s.current=rec;
 s.live={ev:ev,t:6,max:6,opts:null};s.next=G.time+31+Math.random()*5;
 if(typeof stats!=='undefined')stats.events=(stats.events||0)+1;
 eventPulse8(EVENT_P8[ev.color]);ev.run();
 syncActionHud8(true);return true;
}
function tickEvent8(dt){
 var s=eventContext8(),p=G.player,zz=s.zone;
 if(s.live&&!s.live.opts)s.live.t=Math.max(0,s.live.t-dt);
 if(zz){
   zz.t-=dt;
   var inside=dist2(zz.x,zz.y,p.x,p.y)<=zz.r*zz.r;
   if(zz.kind==='hold'&&inside)zz.stay+=dt;
   if(zz.kind==='search'){
     zz.mark-=dt;var l=0;
     for(var i=0;i<2;i++){
       var a=(9-zz.t)*.9+i*Math.PI,x=zz.x+Math.cos(a)*72,y=zz.y+Math.sin(a)*53;
       if(dist2(x,y,p.x,p.y)<zz.r*zz.r&&zz.mark<=0){
         zz.mark=1.1;zz.hits++;G.lastEx=x;G.lastEy=y;hurtPlayer(10);
       }
     }
   }
   if(zz.kind==='shelves'){
     zz.fire-=dt;
     if(zz.fire<=0){
       zz.fire=1.25;var left=((zz.t*2|0)%2)!==0;
       for(var i=-2;i<=2;i++){
         if(i===0)continue;
         G.ebullets.push({x:clamp(zz.x+(left?-1:1)*148,4,WORLD_W-4),y:clamp(zz.y+i*26,4,WORLD_H-4),vx:left?112:-112,vy:0,r:4.5,dmg:9,boss:false,color:'#ffb2c4',kind:'page'});
       }
     }
   }
   var win=(zz.kind==='reach'&&inside)||
     (zz.kind==='hold'&&zz.stay>=zz.goal)||
     (zz.kind==='defeat'&&zz.kills>=zz.goal)||
     ((zz.kind==='search'||zz.kind==='shelves')&&zz.t<=0);
   if(win||zz.t<=0){
     s.zone=null;if(win)zz.ok(zz);else if(zz.miss)zz.miss(zz);
   }
 }
 if(G.state==='playing'&&!s.zone&&G.time>=s.next&&(G.endless||G.time<160)){
   var h=chooseCampusEvent8();if(h)launchCampusEvent8(h);else s.next=G.time+7;
 }
}
function drawEventFx8(){
 if(!G||!G.campusEvents8)return;
 var s=G.campusEvents8,z=s.zone,cam=G.cam;
 drawUltAura8();
 if(!z)return;
 ctx.save();ctx.imageSmoothingEnabled=false;
 function objective(x,y,r,col,title,f){
   ctx.strokeStyle=col; ctx.fillStyle=col+'27';ctx.lineWidth=1.4;
   ctx.setLineDash([5,3]);ctx.beginPath();ctx.arc(x,y,r,0,6.283);ctx.fill();ctx.stroke();ctx.setLineDash([]);
   ctx.globalAlpha=.9;ctx.beginPath();ctx.arc(x,y,r+4,-Math.PI/2,Math.PI*2*f-Math.PI/2);ctx.stroke();ctx.globalAlpha=1;
   ctx.fillStyle='#19253b';ctx.fillRect(x-39,y-r-16,78,13);
   ctx.font='9px "FusionPixel",sans-serif';ctx.fillStyle=col;ctx.textAlign='center';ctx.fillText(title,x,y-r-6,73);
 }
 var p=G.player;
 if(z.kind==='search'){
  for(var i=0;i<2;i++){
   var t=(9-z.t)*.9+i*Math.PI;
   objective(z.x+Math.cos(t)*72-cam.x,z.y+Math.sin(t)*53-cam.y,z.r,'#ffc28e','手电搜查',z.t/z.max);
  }
 }else if(z.kind==='shelves'){
  var y=z.y-cam.y,x=z.x-cam.x;
  ctx.strokeStyle='#e9a9c1';ctx.setLineDash([5,6]);ctx.lineWidth=1.3;
  for(var j=-2;j<=2;j++){
   if(j===0)continue;ctx.beginPath();ctx.moveTo(x-148,y+j*26);ctx.lineTo(x+148,y+j*26);ctx.stroke();
  }ctx.setLineDash([]);
 }else{
  var x=z.x-cam.x,y=z.y-cam.y;
  objective(x,y,z.r,z.kind==='defeat'?'#ffc08e':'#a9f1cd',z.label,z.t/z.max);
  if(x<20||y<25||x>W-20||y>H-25){
    var a=Math.atan2(z.y-p.y,z.x-p.x);
    ctx.translate(clamp(x,16,W-16),clamp(y,24,H-32));ctx.rotate(a);ctx.fillStyle='#a9f1cd';
    ctx.beginPath();ctx.moveTo(8,0);ctx.lineTo(-4,-5);ctx.lineTo(-4,5);ctx.fill();
  }
 }
 ctx.restore();
}
function drawFormula8(){
 if(!G)return;var cam=G.cam,signs=['π','÷','∑','x','+','√'];
 ctx.save();ctx.font='bold 11px monospace';ctx.textAlign='center';
 for(var i=0;i<G.enemies.length;i++){
  var e=G.enemies[i],x=e.x-cam.x,y=e.y-cam.y;if(!e.formula8||e.dead||x<-15||x>W+15||y<-15||y>H+15)continue;
  ctx.fillStyle='#182838';ctx.fillRect(x-6,y-15,12,12);ctx.fillStyle='#f4dfb0';ctx.fillText(e.formula8==='名'?'名':signs[e.id%6],x,y-5);
 }
 ctx.restore();
}
function syncEventHud8(force){
 var s=G&&G.campusEvents8,m=$('eventToast8');if(!s||!m)return;
 var live=s.live,zone=s.zone,active=!!(live&&(live.t>0||zone)&&G.state==='playing');
 m.classList.toggle('shown8',active);
 if(!active||!live)return;
 var ev=live.ev,p=live.max>6?Math.max(0,Math.ceil(live.t))+' 秒':'',caption=live.detail||ev.desc;
 if(zone){
  p=Math.max(0,Math.ceil(zone.t))+' 秒';
  if(zone.kind==='hold')caption=zone.label+' · '+Math.floor(zone.stay)+'/'+zone.goal+' 秒';
  else if(zone.kind==='defeat')caption=zone.label+' · '+zone.kills+'/'+zone.goal;
  else caption=zone.label;
 }
 var str=[ev.id,p,caption].join(':');if(str===live.ui&&!force)return;
 live.ui=str;$('eventName8').textContent=ev.name;$('eventTimer8').textContent=p;$('eventDesc8').textContent=caption;
 m.style.setProperty('--event8',EVENT_P8[ev.color]);
}
