// Sweep a finite segment against a circle. Return entry distance, including grazing contacts.
function entryDistance(x,y,ux,uy,len,target,r){
  var dx=target.x-x,dy=target.y-y,along=dx*ux+dy*uy;
  if(along< -r||along>len+r)return Infinity;
  var cross=dx*uy-dy*ux,disc=r*r-cross*cross;
  if(disc<0)return Infinity;
  var half=Math.sqrt(disc);
  return along+half<0||along-half>len?Infinity:Math.max(0,along-half);
}
function fadeShot(b){
  G.fx.push({kind:'ring',x:b.x,y:b.y,r:1,maxR:7,life:.12,max:.12,color:'#8ceeff',w:1});fxBurst8(b.x,b.y,2,'#9fdef8',null,3,45);
}
function clearShots(){
  G.bullets.length=G.ebullets.length=G.inkshots.length=0;
}
function advanceShot(b,dt){
  if(b.home){
    var target=nearestEnemy(b.x,b.y,260,true);
    if(target){
      var aim=Math.atan2(target.y-b.y,target.x-b.x),cur=Math.atan2(b.vy,b.vx);
      var delta=Math.atan2(Math.sin(aim-cur),Math.cos(aim-cur));
      var speed=Math.hypot(b.vx,b.vy);
      cur+=clamp(delta,-6*dt,6*dt);
      b.vx=Math.cos(cur)*speed;b.vy=Math.sin(cur)*speed;
    }
  }
  if(b.boom)b.spin+=dt*14;
  // A return can start partway through a frame. Neither leg borrows distance from the next.
  while(dt>0){
    var back=b.phase==='back',catchAt=Infinity;
    if(back){
      var dx=G.player.x-b.x,dy=G.player.y-b.y,dist=Math.hypot(dx,dy);
      if(dist<=12)return true;
      catchAt=dist-12;
      b.vx=dx/dist*b.speed*1.15;b.vy=dy/dist*b.speed*1.15;
    }
    var v=Math.hypot(b.vx,b.vy),ux=b.vx/v,uy=b.vy/v;
    var limit=b.phase==='out'?b.turn:b.range;
    var len=Math.min(dt*v,limit-b.traveled,catchAt);
    var contacts=[];
    var list=bulletCandidates8(b.x,b.y,ux,uy,len,b.r);
    for(var j=0;j<list.length;j++){
      var e=list[j];
      if(e.dead||b.hits.includes(e.id))continue;
      var at=entryDistance(b.x,b.y,ux,uy,len,e,b.r+e.r);
      if(at!==Infinity)contacts.push({at:at,e:e});
    }
    contacts.sort(function(a,b){return a.at-b.at||(a.e.renderOrder8||0)-(b.e.renderOrder8||0);});
    for(var i=0;i<contacts.length;i++){
      var hit=contacts[i],enemy=hit.e;
      if(enemy.dead)continue;
      var x=b.x+ux*hit.at,y=b.y+uy*hit.at;
      damageEnemy(enemy,b.dmg,b.crit,ux*10,uy*10,b.color,WEP_ELEM[b.wid]||null);
      b.hits.push(enemy.id);
      if(b.slow)enemy.slow=Math.max(enemy.slow||0,b.slow);
      var angle=Math.atan2(uy,ux);directHit8(b,x,y,angle,WEP_ELEM[b.wid]);
      G.fx.push({kind:'slash',x:x,y:y,r:b.crit?13:7,a0:angle-1.2,a1:angle+1.2,life:.11,max:.11,color:b.crit?'#ffdc57':'#9efaff',w:2});
      if(!b.boom&&b.pierce--<=0)return true;
    }
    b.x+=ux*len;b.y+=uy*len;b.traveled+=len;
    if(b.traveled>=b.range-1e-7||len>=catchAt){fadeShot(b);return true;}
    if(b.phase!=='out'||b.traveled<b.turn-1e-7)return false;
    b.phase='back';b.hits=[];dt-=len/v;
  }
  return false;
}
function advanceEnemyShots(dt){
  var p=G.player;
  for(var i=G.ebullets.length-1;i>=0;i--){
    var b=G.ebullets[i],v=Math.hypot(b.vx,b.vy)||1;
    if(p.invuln<=0&&entryDistance(b.x,b.y,b.vx/v,b.vy/v,v*dt,p,p.r+b.r)!==Infinity){
      G.ebullets.splice(i,1);
      G.lastEx=b.x;G.lastEy=b.y;hurtPlayer(b.dmg||18);
      if(G.state!=='playing')return;
      continue;
    }
    b.x+=b.vx*dt;b.y+=b.vy*dt;
    // Enemy shots are linear. Retain offscreen and inward-moving shots.
    if((b.x< -b.r&&b.vx<=0)||(b.x>WORLD_W+b.r&&b.vx>=0)||
       (b.y< -b.r&&b.vy<=0)||(b.y>WORLD_H+b.r&&b.vy>=0))G.ebullets.splice(i,1);
  }
}

