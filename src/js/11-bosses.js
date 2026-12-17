/* Chapter bosses own their attack previews and timelines. Every damage source is
   the same object position that was warned. All rounds travel under flight.js. */
var EXAMS8={
 boss:['点名锁定','试卷风暴','迟到惩罚','全场考试'],
 boss2:['书页龙卷','知识禁锢','移动书墙','禁声领域'],
 boss3:['巨型饭勺','热汤喷射','餐盘弹幕','食物召唤']
};
function bossIntro8(e){
 record9('boss_spawn',{kind:e.kind,time:G.time});
  var k=BOSS8_ART[e.kind];
  e.intro8=1.75;e.turn8=0;e.shootCd=1.1;
  G.bossNotice={title:k.name,kicker:k.label,t:2.6,max:2.6,kind:e.kind};
  $('bossSeal8').textContent=k.tag;
  G.fx.push({kind:'ring',x:e.x,y:e.y,r:10,maxR:148,color:k.trim,life:.85,max:.85,w:3});
  beep(121,.28,'triangle',.04);
}
function volley8(points,startX,startY,base,n,spread,speed,r,damage,kind){
  for(var j=0;j<n;j++){
    var a=base+(j-(n-1)*.5)*spread;
    points.push({x:startX,y:startY,a:a,v:speed,r:r,dmg:damage,kind:kind});
  }
}
function dzone8(points,x,y,r,dmg,type){
  points.push({x:clamp(x,20,WORLD_W-20),y:clamp(y,20,WORLD_H-20),r:r,dmg:dmg,kind:type||'circle'});
}
function planExam8(e,n){
  var p=G.player,a=Math.atan2(p.y-e.y,p.x-e.x),q=e.bossPhase,dmg=e.dmg,cap=G.ebullets.length,
    z=[],shot=[],mob=[],delay=[.88,.74,.66][q],kind=e.kind;
  if(kind==='boss'){
    if(n===0){
      dzone8(z,p.x,p.y,32+q*5,dmg*1.18,'seal');
      if(q>0){dzone8(z,p.x+Math.cos(a+1.3)*66,p.y+Math.sin(a+1.3)*66,24,dmg,'seal');}
      if(q>1){dzone8(z,p.x+Math.cos(a-1.3)*66,p.y+Math.sin(a-1.3)*66,24,dmg,'seal');}delay+=.2;
    }else if(n===1){
      volley8(shot,e.x,e.y,a,7+q*2,.17,111+q*8,4.2,dmg*.75,'page');
      if(q>0)volley8(shot,e.x,e.y,a+Math.PI,5+q*2,.22,87+q*9,3.9,dmg*.7,'page');
    }else if(n===2){
      var line=Math.floor(a/(Math.PI*.5)+.5)*Math.PI*.5,ccx=Math.cos(line),ccy=Math.sin(line);
      for(var i=-2;i<=2;i++)if(i!==0||q===2)
        dzone8(z,e.x+ccx*(124+i*44),e.y+ccy*(124+i*44),19+q*3,dmg*.92,'mark');
      delay+=.22;
    }else{
      // Three outer groups with a central cross-shaped safe corridor.
      for(var i=0;i<4;i++){
        var base=a+i*Math.PI*.5+.39;
        for(var j=0;j<2+q;j++)dzone8(z,p.x+Math.cos(base)*(51+j*48),p.y+Math.sin(base)*(51+j*48),22,dmg*.74,'paper');
      }
      volley8(shot,e.x,e.y,a+.6,6+q,Math.PI*2/(6+q),86+q*7,4.2,dmg*.84,'page');delay+=.15;
    }
  }else if(kind==='boss2'){
    if(n===0){
      var tile=a+.34+q*.25,nn=10+q*2;
      volley8(shot,e.x,e.y,tile,nn,Math.PI*2/nn,107+q*9,4.0,dmg*.70,'page');
      if(q>0)volley8(shot,e.x,e.y,tile+.25,nn-2,Math.PI*2/(nn-2),72+q*4,3.7,dmg*.62,'page');
    }else if(n===1){
      for(var j=0;j<3+q;j++){
        var theta=a+j*(Math.PI*2/(3+q));
        dzone8(z,p.x+Math.cos(theta)*54,p.y+Math.sin(theta)*54,29+q*2,dmg*.92,'seal');
      }delay+=.18;
    }else if(n===2){
      var x0=clamp(p.x+(e.x>p.x?138:-138),0,WORLD_W),facing=x0>p.x?Math.PI:0;
      for(var v=-3;v<=3;v++){
        if(v===(q%3)-1)continue;
        volley8(shot,x0,clamp(p.y+v*27,4,WORLD_H-4),facing,1,0,96+q*11,5.2,dmg*.72,'page');
      }delay+=.18;
    }else{
      dzone8(z,e.x,e.y,87+q*14,dmg*1.20,'silence');
      if(q>0)dzone8(z,p.x,p.y,31,dmg*.86,'seal');
      if(q>1){mob.push({x:clamp(e.x-50,17,WORLD_W-17),y:e.y+26,kind:'book'});}
      delay+=.27;
    }
  }else{
    if(n===0){
      var n0=5+q;
      volley8(shot,e.x,e.y,a,n0,.24,140+q*7,5.3,dmg*.86,'soup');
      dzone8(z,e.x+Math.cos(a)*48,e.y+Math.sin(a)*48,35+q*4,dmg*1.09,'circle');
    }else if(n===1){
      for(var j=0;j<3+q;j++){
        var th=a-.57+j*.27;
        dzone8(z,e.x+Math.cos(th)*112,e.y+Math.sin(th)*112,28+q*3,dmg*.91,'soup');
      }
      delay+=.27;
    }else if(n===2){
      var odd=e.turn8%2,ang=odd?0:Math.PI/2,ax=odd?e.x-14:p.x-80,ay=odd?p.y-90:e.y-14;
      for(var j=0;j<7+q;j++){
        if(j===2||j===5)continue;
        volley8(shot,clamp(ax+(odd?0:j*22),3,WORLD_W-3),clamp(ay+(odd?j*25:0),3,WORLD_H-3),ang,1,0,115+q*11,5,dmg*.79,'tray');
      }delay+=.12;
    }else{
      for(var j=0;j<3+q;j++){
        var th=j*Math.PI*2/(3+q)+a,xx=clamp(e.x+Math.cos(th)*(61+q*5),20,WORLD_W-20),yy=clamp(e.y+Math.sin(th)*(61+q*5),20,WORLD_H-20);
        dzone8(z,xx,yy,23,dmg*.66,'circle');mob.push({x:xx,y:yy,kind:j%2?'coffee':'tray'});
      }
    }
  }
  // On busy Endless runs defer new boss volleys instead of removing live bullets.
  if(cap>460&&shot.length)return null;
  return {n:n,name:EXAMS8[kind][n],t:delay,max:delay,z:z,shot:shot,mob:mob,x:e.x,y:e.y,phase:q,color:BOSS8_ART[e.kind].glow};
}
function examsTick8(e,dt){
  if(e.intro8==null)bossIntro8(e);
  if(e.intro8>0){e.intro8-=dt;return;}
  var hp=e.hp/e.maxHp,phase=hp<.35?2:hp<.70?1:0;
  if(phase!==e.bossPhase){
    e.bossPhase=phase;e.wind=null;e.shootCd=.31;
    e.intro8=.78;G.shake=Math.max(G.shake,5);
    G.bossNotice={title:['','第二阶段 · 校规升级','最终阶段 · 异变失控'][phase],kicker:BOSS8_ART[e.kind].label,kind:e.kind,t:1.62,max:1.62};
    G.fx.push({kind:'ring',x:e.x,y:e.y,r:15,maxR:150,life:.64,max:.64,color:BOSS8_ART[e.kind].glow,w:5});
    fxBurst8(e.x,e.y,20,BOSS8_ART[e.kind].trim,null,26,144);
    return;
  }
  if(e.wind){
    var q=e.wind;q.t-=dt;if(q.t>0)return;
    e.wind=null;e.atkT=.37;e.shootCd=[1.7,1.32,1.02][e.bossPhase];
    for(var i=0;i<q.shot.length;i++){
      var sh=q.shot[i];G.ebullets.push({x:sh.x,y:sh.y,vx:Math.cos(sh.a)*sh.v,vy:Math.sin(sh.a)*sh.v,r:sh.r,dmg:sh.dmg,boss:true,color:q.color,kind:sh.kind});
    }
    for(var i=0;i<q.z.length;i++){
      var z=q.z[i],p=G.player;
      G.fx.push({kind:'ring',x:z.x,y:z.y,r:2,maxR:z.r,life:.27,max:.27,color:q.color,w:3});
      fxBurst8(z.x,z.y,8,q.color,null,7,115);
      if(dist2(p.x,p.y,z.x,z.y)<(z.r+p.r)*(z.r+p.r)){
        G.lastEx=z.x;G.lastEy=z.y;hurtPlayer(z.dmg);
        if(G.state!=='playing')return;
        if(z.kind==='silence'||z.kind==='soup')G.examSlow8=.85;
      }
    }
    for(var i=0;i<q.mob.length&&G.enemies.length<G.cap;i++){
      var mb=q.mob[i],pt={x:mb.x,y:mb.y};resolveSolids(pt,8);
      G.enemies.push(makeMinion(pt.x,pt.y,mb.kind));
    }
    if(G.ebullets.length<230)beep(225,.1,'triangle',.035);
  }else{
    e.shootCd-=dt;
    if(e.shootCd>0)return;
    var n=e.turn8++%4;
    var pattern=planExam8(e,n);
    if(pattern){e.wind=pattern;G.bossPatternCount8=(G.bossPatternCount8||0)+1;}
    else e.shootCd=.6;
  }
}
function drawBossWarnings8(){
  var e=G.boss,w=e&&e.wind;if(!w)return;
  var g=ctx,c=G.cam,fi=1-w.t/w.max,col='#ff9584';
  g.lineWidth=1.15;
  w.z.forEach(function(z){
    var x=z.x-c.x,y=z.y-c.y;if(!visible8(x,y,z.r+6))return;
    g.fillStyle='rgba(198,65,101,'+(.11+fi*.15)+')';g.strokeStyle=col;
    g.setLineDash([4,4]);g.beginPath();g.arc(x,y,z.r,0,6.283);g.fill();g.stroke();
    g.setLineDash([]);g.lineWidth=1;g.beginPath();g.arc(x,y,z.r*Math.max(.12,fi),0,6.283);g.stroke();
    g.fillStyle='#ffe2be';g.fillRect(x-4,y-.5,8,1);g.fillRect(x-.5,y-4,1,8);
    if(z.kind==='seal'){g.strokeRect(x-6,y-5,12,10);}
  });
  w.shot.forEach(function(p){
    var x=p.x-c.x,y=p.y-c.y,a=Math.cos(p.a),b=Math.sin(p.a),l=p.v*.65;
    if(!visible8(x,y,l+10))return;
    g.strokeStyle='rgba(255,153,124,'+(.30+fi*.48)+')';g.lineWidth=p.kind==='tray'?2:1;
    g.setLineDash([4,7]);g.beginPath();g.moveTo(x,y);g.lineTo(x+a*l,y+b*l);g.stroke();g.setLineDash([]);
    g.fillStyle=col;g.fillRect(x-2,y-2,4,4);
  });
  var x=e.x-c.x,y=e.y-c.y;
  if(visible8(x,y,80)){
    g.fillStyle='#2b213d';g.fillRect(x-42,y-66,84,15);g.fillStyle=col;g.fillRect(x-42,y-66,84*fi,2);
    roomText8(g,w.name,x,y-55,10,'#fff1da');
  }
}
