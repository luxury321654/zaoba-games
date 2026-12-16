/* Only this module joins the late chapters to the already-playable core. */
lateChapterInstall8();
var lateCoreMap8=mapCanvas,lateCoreAmbient8=ambientFx,lateFore8=drawForeground,
  lateGrade8=drawColorGrade,lateBossArt0=bossSprite8,lateMonArt0=monSprite,
  latePlan0=planExam8,lateReact0=triggerReaction,lateThumb0=mapThumb,latePick0=pickMapKind,
  lateSync0=ecSync,lateMaps0=renderMaps,lateReward0=rewardsCampus8;
var lateMapLRU8=[];
mapCanvas=function(M){
  if(!LATE8[M.id])return lateCoreMap8(M);
  if(_mapCv[M.id])return _mapCv[M.id];
  lateMapLRU8.push(M.id);
  if(lateMapLRU8.length>2){var old=lateMapLRU8.shift();delete _mapCv[old];delete _mapMeta[old];}
  return laterMap8(M);
};
bossSprite8=function(kind,b,st,f,ph){return b.late?laterBossArt8(b.late,st,f,ph):lateBossArt0(kind,b,st,f,ph);};
monSprite=function(kind,st,f,ph){var id=kind.slice(0,2)==='e8'?kind.slice(2):null;return id&&LATE8[id]?laterFoeArt8(id,st,f):lateMonArt0(kind,st,f,ph);};
planExam8=function(e,n){
  var a=BOSS8_ART[e.kind];
  return a&&a.late?laterExamPlan8(e,n):latePlan0(e,n);
};
triggerReaction=function(e,r,dmg){
  return lateReact0(e,r,G&&G.map.id==='lab'?dmg*1.30:dmg);
};
pickMapKind=function(){
  if(G&&LATE8[G.map.id]&&G.time<20&&((G.lateIntroSpawn8=(G.lateIntroSpawn8||0)+1)%2))return 'e8'+G.map.id;
  return latePick0();
};
function lateRun8(){
  var d=LATE8[G.map.id];if(!d)return null;
  return G.late8||(G.late8={next:18,seen:0,zone:null,answers:0,work:0,fragments:[],picked:0});
}
function lateGoal8(){
  var d=LATE8[G.map.id],st=G.late8;
  if(!d)return '';
  if(G.map.id==='exam')return '答卷 '+(st?st.answers:0)+' / 3';
  if(G.map.id==='under')return '许可碎片 '+(st?st.picked:0)+' / 2';
  if(G.map.id==='core')return (G.campusBosses||0)>0?'已完成答辩':'击败学分核心';
  return d.mechanic;
}
function lateOutcome8(){
  var id=G.map.id,s=G.late8||{};
  if(id==='exam'&&(s.answers||0)<3)return [false,'缺少答卷 · 可重考'];
  if(id==='under'&&(s.picked||0)<2)return [false,'缺少许可 · 可再探索'];
  if(id==='core'&&!(G.campusBosses>0))return [false,'答辩未通过 · 可重试'];
  return [true,id==='core'?'答辩通过 · 毕业铃响！':'撑到下课铃！'];
}
function laterEliteDrop8(e){
  if(G.map.id!=='under'||!e.elite||e.boss)return;
  var s=lateRun8();
  if(s.picked+s.fragments.length>=3)return;
  var x=clamp(e.x,19,WORLD_W-19),y=clamp(e.y,19,WORLD_H-19);
  for(var i=0;i<12&&insideSolid(x,y);i++){
    var d=(i+1)*13,theta=i*2.4;
    x=clamp(e.x+Math.cos(theta)*d,19,WORLD_W-19);
    y=clamp(e.y+Math.sin(theta)*d,19,WORLD_H-19);
  }
  if(insideSolid(x,y)){x=G.player.x;y=G.player.y;}
  s.fragments.push({x:x,y:y});toast('变异精英掉落了许可碎片','gift');
}
function lateSpot8(m,p,s,id){
  var zone=null,best=1e9;
  for(var i=0;i<m.spots.length;i++){
    var z=m.spots[i],ds=dist2(p.x,p.y,z.x,z.y);
    if(id==='exam'&&i!==s.answers)continue;
    if(ds<=z.r*z.r&&ds<best){zone=z;best=ds;}
  }
  return zone;
}
function laterAmbient8(dt){
  var p=G.player,id=G.map.id,d=LATE8[id],m=_mapMeta[id],s=lateRun8();
  if(!m||!s)return;
  var old=s.zone,z=lateSpot8(m,p,s,id);s.zone=z;
  G.roomSpeed=z&&id==='gym'?1.22:1;
  G.roomXP=1;G.roomMagnet=z&&id==='plaza'?1.32:1;
  if(id==='dorm'&&z)p.hp=Math.min(p.maxHp,p.hp+dt*2);
  if(id==='exam'&&z&&s.answers<3){
    s.work+=dt;
    if(s.work>=1.12){s.answers++;s.work=0;p.hp=Math.min(p.maxHp,p.hp+8);banner('答卷已交：'+s.answers+' / 3',d.theme[5]);}
  }else if(id==='exam')s.work=0;
  if(id==='under'){
    if(z)p.hp=Math.min(p.maxHp,p.hp+dt*.85);
    for(var i=s.fragments.length-1;i>=0;i--){
      var f=s.fragments[i],dd=dist2(f.x,f.y,p.x,p.y);
      if(dd<22*22){s.fragments.splice(i,1);s.picked++;banner(lateGoal8(),d.theme[5]);}
      else if(dd<104*104){var amt=dt*2.3;f.x+=(p.x-f.x)*amt;f.y+=(p.y-f.y)*amt;}
    }
  }
  if(id==='core'&&z)G.lateRate8=1.14;else G.lateRate8=1;
  if(id==='lab'&&z&&old!==z&&G.time>=(s.lastCondense||0)) {
    s.lastCondense=G.time+24;G.ward=Math.min(28,(G.ward||0)+4);
    banner('冷凝台 · 获得 4 护盾',d.theme[5]);
  }
  if(G.time>=s.next){
    s.seen++;
    s.next=G.time+({lab:30,gym:39,dorm:31,plaza:30,exam:35,under:42,core:34}[id]);
    function add(n,kind,dist){for(var i=0;i<n&&G.enemies.length<(G.cap||130)-4;i++)
      spawnEnemy(kind,false,{d:dist+i%2*24,a:i/n*6.283+s.seen*.81});}
    if(id==='lab'){
      // Volatile reactions telegraph before the burst. Moving to the pad is optional.
      addHazard(p.x,p.y,31,1.17,12,d.theme[8]);addHazard(p.x+56,p.y+30,26,1.24,10,d.theme[8]);
      banner('试剂过压 · 离开预警圈',d.theme[5]);
    }else if(id==='gym'){
      add(4+s.seen,'e8gym',186);banner('追逐组入场 · 跑道加速',d.theme[5]);
      for(var j=G.enemies.length-1,k=0;j>=0&&k<3;j--)if(G.enemies[j].kind==='e8gym'){G.enemies[j].dashCd=.6+k*.1;k++;}
    }else if(id==='dorm'){
      add(4,'e8dorm',170);banner('查寝经过 · 自习灯可回血',d.theme[5]);
    }else if(id==='plaza'){
      add(8+Math.min(8,s.seen*2),'e8plaza',182);banner('迎新广播 · 广场怪潮',d.theme[5]);
    }else if(id==='exam'){
      add(4,'e8exam',194);banner(lateGoal8()+(s.answers<3?' · 停在亮起的答题位':' · 等待交卷'),d.theme[5]);
    }else if(id==='under'){
      if(s.picked+s.fragments.length<2&&G.enemies.length<(G.cap||130)-2){
        spawnEnemy(d.foe[5],true,{a:s.seen*2.33,d:114});banner('变异精英入场 · 掉落许可',d.theme[5]);
      }
    }else if(id==='core'){
      add(5,'e8core',186);banner('聚光席 · 站位提高攻速',d.theme[5]);
    }
  }
  if(p.moving&&Math.random()<dt*8&&G.parts.length<200)
    G.parts.push({x:p.x-7*p.face,y:p.y+6,vx:-p.face*15,vy:2,life:.26,max:.26,color:d.theme[5],size:1});
}
ambientFx=function(dt){return LATE8[G.map.id]?laterAmbient8(dt):lateCoreAmbient8(dt);};
drawForeground=function(){
  lateFore8();
  var id=G.map.id,d=LATE8[id],m=_mapMeta[id],s=G.late8;if(!d||!m||!s)return;
  var ctx0=ctx,px=G.cam.x,py=G.cam.y;
  m.spots.forEach(function(a,i){
    if(id==='exam'&&i!==s.answers)return;
    var x=a.x-px,y=a.y-py;
    if(x<-a.r-10||x>W+a.r+10||y<-a.r-10||y>H+a.r+10)return;
    var blink=.60+.18*Math.sin(G.time*3+i),col=d.theme[5];
    ctx0.globalAlpha=blink;ctx0.lineWidth=1.2;ctx0.strokeStyle=col;ctx0.setLineDash([3,5]);ctx0.beginPath();ctx0.arc(x,y,a.r,0,Math.PI*2);ctx0.stroke();
    ctx0.setLineDash([]);ctx0.globalAlpha=1;
    if(id==='dorm'){
      ctx0.save();ctx0.translate(x,y);ctx0.fillStyle=d.theme[3];ctx0.fillRect(-8,-9,16,12);
      ctx0.fillStyle=col;ctx0.fillRect(-5,-8,10,3);ctx0.fillStyle=d.theme[6];ctx0.fillRect(-2,-5,4,5);ctx0.restore();
    }else{
      var l=id==='exam'?String(i+1):d.tag;
      ctx0.fillStyle=d.theme[0];ctx0.fillRect(x-9,y-9,18,16);
      roomText8(ctx0,l,x,y+3,12,col);
      if(id==='exam'&&s.zone===a){ctx0.fillStyle=col;ctx0.fillRect(x-14,y+9,28*clamp(s.work/1.12,0,1),2);}
    }
  });
  s.fragments.forEach(function(z){
    var x=z.x-px,y=z.y-py,dy=Math.round(Math.sin(G.time*4)*2);
    ctx0.fillStyle='#0a1421';ctx0.fillRect(x-5,y+dy-7,10,13);ctx0.fillStyle=d.theme[5];ctx0.fillRect(x-4,y+dy-6,8,10);
    ctx0.fillStyle='#fff7d9';ctx0.fillRect(x-3,y+dy-5,5,1);ctx0.fillRect(x-2,y+dy-2,4,1);
  });
};
drawColorGrade=function(){
  lateGrade8();
  if(G.map.id!=='dorm')return;
  var m=_mapMeta.dorm,p=G.player,cam=G.cam,r=(G.late8&&G.late8.zone)?143:111;
  var g=ctx.createRadialGradient(p.x-cam.x,p.y-cam.y,r*.44,p.x-cam.x,p.y-cam.y,r+90);
  g.addColorStop(0,'rgba(8,12,32,0)');g.addColorStop(.58,'rgba(8,12,32,.23)');g.addColorStop(1,'rgba(8,12,32,.59)');
  ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
};
ecSync=function(){
  lateSync0();
  var m=curMap(),ta=$('metaMap8');
  if(ta&&LATE8[m.id])ta.textContent='第 '+m.chapter+' 章 · '+(chapterData8(m.id).clears?'已通关':'未通关');
};
mapThumb=function(cv,M){
  if(!LATE8[M.id])return lateThumb0(cv,M);
  // Small portrait: independent first-layer pixels. Full-sized arena is built only on play.
  var x=cv.getContext('2d'),d=LATE8[M.id],w=cv.width,h=cv.height,t=d.theme;
  x.imageSmoothingEnabled=false;
  x.fillStyle=t[0];x.fillRect(0,0,w,h);
  x.fillStyle=t[2];x.fillRect(0,h*.44,w,h*.56);
  x.fillStyle=t[3];x.fillRect(4,h*.63,w-8,h*.3);
  x.fillStyle=t[4];x.fillRect(4,h*.63,w-8,2);
  var p1=lateProp8(d,d.keys[0],0),p2=lateProp8(d,d.keys[1],1),side=Math.round(h*.76);
  x.drawImage(p1.art,Math.round(w*.05),Math.round(h*.38),side,side);
  x.drawImage(p2.art,Math.round(w*.60),Math.round(h*.43),side,side);
  roomText8(x,d.room,w*.5,h*.32,Math.floor(h*.16),t[5]);roomText8(x,d.en,w*.5,h*.12,Math.floor(h*.10),t[6]);
};
renderMaps=function(){
  lateMaps0();
  var nodes=$('mapThumbs'),items=nodes&&nodes.querySelectorAll('.mthumb');
  if(!items)return;
  for(var i=0;i<items.length;i++){
    var m=MAPS[i];if(!m)continue;
    items[i].dataset.mapId=m.id;
    if(!LATE8[m.id])continue;
    items[i].classList.add('lateChapter8');
    var text=items[i].querySelector('.mtxt .t1 b');
    if(text)text.textContent='第 '+m.chapter+' 章 · '+m.name;
    var c=chapterData8(m.id),s=items[i].querySelector('.mtxt .pk');
    if(s&&c.clears)s.textContent='通关 '+c.clears+' 次 · 首领 '+c.bosses+' 次';
  }
  var act=curMap();
  if(LATE8[act.id]){
    var diff=$('mapHeroDiff'),cv=$('mapHero'),d=LATE8[act.id];
    if(diff)diff.textContent=act.chapter+' / 10 · '+(chapterData8(act.id).clears?'已通关':'待挑战');
    if(cv){
      mapThumb(cv,act);
      var ctx0=cv.getContext('2d'),c=CHARS.find(function(r){return r.id===charId;})||CHARS[0];
      drawMon(ctx0,'e8'+act.id,cv.width*.24,cv.height*.81,'walk',0,0,1.4);
      drawHero(ctx0,c.id,charPal(c),cv.width*.53,cv.height*.88,'idle',0,1,2.3);
      ctx0.fillStyle=d.theme[0]+'ee';ctx0.fillRect(0,cv.height-17,cv.width,17);
      roomText8(ctx0,act.perk,cv.width*.5,cv.height-5,10,d.theme[6]);
    }
  }
};
rewardsCampus8=function(win){
  var m=G.map,d=LATE8[m.id],first=d&&win&&!G.campusPaid&&!chapterData8(m.id).clears;
  lateReward0(win);
  if(!first||!G.campusPaid||!G.campusEarned)return;
  var n=40+d.i*9;
  coins+=n;saveCoins();
  G.campusEarned.bonus+=n;
  var g=grantLoot8(m.id,d.i>=9?3:2);
  if(g)G.campusEarned.gear.push(g);
  saveCampus8();
};
function laterHUD8(){
  var el=$('lateGoal8'),s=G&&LATE8[G.map.id]?lateGoal8():'';
  if(!el)return;
  if(el.textContent!==s){el.textContent=s;el.hidden=!s;}
}
