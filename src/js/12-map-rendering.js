var _mapCv={},_mapMeta={};
/* 道具统一走“先画到独立画布再描边”的流程：全场景 1px 深色描边 + 一致光源，避免风格割裂 */
var _propCache={};
var PROP_DEF={
  desk:{fn:propDesk,ox:2,oy:2,w:48,h:40,sx:0,sy:0,sw:44,sh:34},
  chair:{fn:propChair,ox:2,oy:2,w:24,h:30,sx:0,sy:0,sw:18,sh:22},
  shelf:{fn:propShelf,ox:2,oy:2,w:70,h:58,sx:0,sy:0,sw:64,sh:48},
  table:{fn:propTable,ox:2,oy:2,w:78,h:44,sx:2,sy:0,sw:68,sh:30},
  canteen:{fn:propCanteenTable,ox:3,oy:12,w:102,h:56,sx:0,sy:-8,sw:96,sh:36},
  pot:{fn:propPot,ox:4,oy:2,w:40,h:36,sx:1,sy:0,sw:30,sh:26}
};
function propSprite(k,flip,R,v){
  var key=k+'_'+(v||0)+(flip?'_f':'');
  if(_propCache[key])return _propCache[key];
  var d=PROP_DEF[k],c=mkCanvas(d.w,d.h),g=c.getContext('2d');
  g.imageSmoothingEnabled=false;
  d.fn(g,d.ox,d.oy,R||Math.random);
  var out=pxOutline(c,'#150f26');
  if(flip){
    var f=mkCanvas(d.w,d.h),fg=f.getContext('2d');
    fg.translate(d.w,0);fg.scale(-1,1);fg.drawImage(out,0,0);out=f;
  }
  _propCache[key]=out;return out;
}
/* 圆 vs 矩形推出：让人物和怪物真正被桌椅挡住，而不是从桌面穿过去 */
function resolveSolids(e,rad){
  var M=(G&&G.map)||MAPS[0],meta=_mapMeta[M.id];
  if(!meta||!meta.solids)return;
  var sol=meta.solids;
  for(var i=0;i<sol.length;i++){
    var s=sol[i];
    if(e.x+rad<s.x||e.x-rad>s.x+s.w||e.y+rad<s.y||e.y-rad>s.y+s.h)continue;
    var cx=Math.max(s.x,Math.min(e.x,s.x+s.w)),cy=Math.max(s.y,Math.min(e.y,s.y+s.h));
    var dx=e.x-cx,dy=e.y-cy,d2=dx*dx+dy*dy;
    if(d2>=rad*rad)continue;
    if(d2>0.01){
      var d=Math.sqrt(d2);
      e.x+=dx/d*(rad-d)+ (dx>0?0.01:-0.01);
      e.y+=dy/d*(rad-d)+ (dy>0?0.01:-0.01);
    }else{
      var l=e.x-s.x,r=s.x+s.w-e.x,t=e.y-s.y,b=s.y+s.h-e.y;
      var m=Math.min(l,r,t,b);
      if(m===l)e.x=s.x-rad;else if(m===r)e.x=s.x+s.w+rad;
      else if(m===t)e.y=s.y-rad;else e.y=s.y+s.h+rad;
    }
  }
}
/* 家具按脚底 y 排序：玩家站在桌前就画在家具后面，绕到桌后就挡住家具 */
function drawProps(yRef,mode){
  var M=(G&&G.map)||MAPS[0],meta=_mapMeta[M.id];
  if(!meta||!meta.props)return;
  var cam=G.cam,arr=meta.props;
  for(var i=0;i<arr.length;i++){
    var o=arr[i],d=PROP_DEF[o.k];
    var sx=o.px-cam.x,sy=o.py-cam.y;
    if(sx<-140||sx>W+60||sy<-120||sy>H+80)continue;
    var behind=o.base<=yRef;
    if((mode==='back')!==behind)continue;
    ctx.drawImage(propSprite(o.k,o.flip,Math.random,o.v),Math.round(sx-d.ox),Math.round(sy-d.oy));
  }
}
function insideSolid(x,y){
  var M=(G&&G.map)||MAPS[0],meta=_mapMeta[M.id];
  if(!meta||!meta.solids)return false;
  var sol=meta.solids;
  for(var i=0;i<sol.length;i++){var s=sol[i];
    if(x>s.x-4&&x<s.x+s.w+4&&y>s.y-4&&y<s.y+s.h+4)return true;}
  return false;
}
function mapCanvas(M){
  if(_mapCv[M.id])return _mapCv[M.id];
  var c=document.createElement('canvas');c.width=WORLD_W;c.height=WORLD_H;
  var x=c.getContext('2d');x.imageSmoothingEnabled=false;
  var R=mkRnd(hashStr(M.id)),id=M.id;
  var solids=[];
  /* 1) 地表：16px 像素地砖，三种明度做抖动，不用粗黑网格线（那是网页表格感，不是像素画） */
  var tone=id==='teach'?['#363058','#332d54','#3a345e']:(id==='lib'?['#242b44','#212840','#272f49']:['#402b23','#3b261f','#452f26']);
  var ts=16;
  x.fillStyle=tone[1];x.fillRect(0,0,WORLD_W,WORLD_H);
  for(var ty=0;ty<WORLD_H;ty+=ts)for(var tx=0;tx<WORLD_W;tx+=ts){
    var hsh=((tx*7+ty*13)^(tx*ty))%100;
    var idx=hsh<62?0:(hsh<93?1:2);
    x.fillStyle=tone[idx];x.fillRect(tx,ty,ts,ts);
    if(hsh%41===0){x.fillStyle='rgba(255,255,255,.035)';x.fillRect(tx+3,ty+5,2,1);x.fillRect(tx+9,ty+11,3,1);}
    if(hsh%29===0){x.fillStyle='rgba(0,0,0,.10)';x.fillRect(tx+5,ty+8,6,2);}
  }
  /* 地砖缝：只在大格（64px）处压一条极淡暗线，形成整体块面 */
  x.fillStyle='rgba(0,0,0,.16)';
  for(var gy2=0;gy2<WORLD_H;gy2+=64)x.fillRect(0,gy2,WORLD_W,1);
  for(var gx2=0;gx2<WORLD_W;gx2+=64)x.fillRect(gx2,0,1,WORLD_H);
  /* 2) 地面细节：划痕 / 纸屑 / 粉笔灰 */
  for(var i=0;i<760;i++){
    var dx=Math.floor(R()*WORLD_W),dy=Math.floor(R()*WORLD_H),k=R();
    if(k<.45){x.fillStyle='rgba(255,255,255,.05)';x.fillRect(dx,dy,6+Math.floor(R()*14),1);}
    else if(k<.75){x.fillStyle='rgba(242,234,208,.6)';x.fillRect(dx,dy,3,4);x.fillStyle='rgba(0,0,0,.25)';x.fillRect(dx,dy+4,3,1);}
    else{x.fillStyle='rgba(0,0,0,.16)';x.fillRect(dx,dy,10,10);}
  }
  /* 2.5) 承重柱：让空旷的教室有纵深参照 */
  for(var py2=wallH+120;py2<WORLD_H-160;py2+=430)for(var px2=200;px2<WORLD_W-160;px2+=430){
    if(Math.abs(px2-WORLD_W/2)<170&&Math.abs(py2-WORLD_H/2)<170)continue;
    x.fillStyle='rgba(0,0,0,.38)';x.fillRect(px2+8,py2+54,34,12);
    x.fillStyle='#241f3c';x.fillRect(px2,py2,44,60);
    x.fillStyle=id==='canteen'?'#5c3a2a':(id==='lib'?'#2e3856':'#484174');x.fillRect(px2+2,py2+2,40,54);
    x.fillStyle='rgba(255,255,255,.12)';x.fillRect(px2+4,py2+4,6,50);
    x.fillStyle='rgba(0,0,0,.25)';x.fillRect(px2+30,py2+4,10,50);
    x.fillStyle='#1a1630';x.fillRect(px2-3,py2-6,50,8);
    solids.push({x:px2-3,y:py2-6,w:50,h:66});
  }
  /* 3) 墙体：四周一圈，顶部带主题装饰 */
  var wallH=96,wc=id==='teach'?'#282147':(id==='lib'?'#1b2236':'#37221b');
  x.fillStyle=wc;x.fillRect(0,0,WORLD_W,wallH);x.fillRect(0,WORLD_H-40,WORLD_W,40);
  x.fillRect(0,0,40,WORLD_H);x.fillRect(WORLD_W-40,0,40,WORLD_H);
  x.fillStyle='rgba(0,0,0,.35)';x.fillRect(0,wallH-6,WORLD_W,6);x.fillRect(0,WORLD_H-44,WORLD_W,4);
  x.fillStyle='rgba(255,255,255,.06)';x.fillRect(0,wallH-8,WORLD_W,2);
  for(var wy3=0;wy3<WORLD_H;wy3+=40){solids.push({x:0,y:wy3,w:40,h:40});solids.push({x:WORLD_W-40,y:wy3,w:40,h:40});}
  for(var wx3=40;wx3<WORLD_W-40;wx3+=40){
    solids.push({x:wx3,y:0,w:40,h:wallH});solids.push({x:wx3,y:WORLD_H-40,w:40,h:40});
  }
  if(id==='teach'){
    for(var wx=90;wx<WORLD_W-160;wx+=220){
      if((wx/220)%3===1){ // 黑板
        x.fillStyle='#1f3a2e';x.fillRect(wx,14,150,62);
        x.fillStyle='#7a5230';x.fillRect(wx-4,10,158,4);x.fillRect(wx-4,76,158,4);
        x.fillStyle='rgba(255,255,255,.55)';
        for(var cl=0;cl<4;cl++)x.fillRect(wx+10,24+cl*13,60+Math.floor(R()*60),2);
        x.fillStyle='#ff6b6b';x.fillRect(wx+110,26,26,2);x.fillRect(wx+110,26,2,20);
      }else{ // 窗户
        x.fillStyle='#8fd0ff';x.fillRect(wx,16,120,56);
        x.fillStyle='#c8ecff';x.fillRect(wx+4,20,52,48);x.fillRect(wx+64,20,52,48);
        x.fillStyle='#5a4a8a';x.fillRect(wx+58,16,4,56);x.fillRect(wx,42,120,3);
        x.fillStyle='rgba(255,255,255,.25)';x.fillRect(wx+10,26,16,40);x.fillRect(wx+72,26,16,40);
      }
    }
  }else if(id==='lib'){
    for(var sx=60;sx<WORLD_W-120;sx+=150){
      if((sx/150)%4===2){x.fillStyle='#7ad1ff';x.fillRect(sx,10,80,70);x.fillStyle='#c8ecff';x.fillRect(sx+6,16,68,58);x.fillStyle='#232c48';x.fillRect(sx+38,10,4,70);}
      else{propShelf(x,sx,14,R);}
    }
  }else{
    for(var cx2=80;cx2<WORLD_W-200;cx2+=260){ // 打饭窗口
      x.fillStyle='#2a1c17';x.fillRect(cx2,12,170,64);
      x.fillStyle='#ffd9a8';x.fillRect(cx2+6,18,158,40);
      x.fillStyle='#ff8a3d';x.fillRect(cx2+6,52,158,6);
      x.fillStyle='#f2ead0';x.fillRect(cx2+20,26,40,20);x.fillStyle='#ff6b6b';x.fillRect(cx2+24,30,32,4);
      x.fillStyle='#7cfc9a';x.fillRect(cx2+80,26,40,20);x.fillStyle='#2f7f4a';x.fillRect(cx2+84,30,32,4);
      x.fillStyle='#6ea8fe';x.fillRect(cx2+130,30,26,16);
      x.fillStyle='#8a5a34';x.fillRect(cx2-4,74,178,6);
    }
  }
  /* 4) 中景道具：统一精灵 + 统一描边，同时登记碰撞体 */
  var cell=128,props=[];
  function put(k,px,py,flip){
    var d=PROP_DEF[k],v=((px/7+py/13)|0)%3;
    solids.push({x:px+d.sx,y:py+d.sy,w:d.sw,h:d.sh});
    props.push({k:k,px:px,py:py,flip:flip,v:v,base:py+d.h-3});
  }
  for(var gy=wallH+26;gy<WORLD_H-120;gy+=cell)for(var gx=48;gx<WORLD_W-140;gx+=cell){
    var px=gx+Math.floor(R()*52),py=gy+Math.floor(R()*52);
    if(Math.abs(px-WORLD_W/2)<150&&Math.abs(py-WORLD_H/2)<150)continue;
    var t=R(),fl=R()<.5;
    if(id==='teach'){
      if(t<.52){put('desk',px,py,fl);if(R()<.72)put('chair',px+(fl?-16:46),py+8,fl);}
      else if(t<.74){put('chair',px,py,fl);put('chair',px+24,py+4,!fl);}
      else if(t<.9){x.fillStyle='#f2ead0';x.fillRect(px,py,16,12);x.fillStyle='#8a7a55';x.fillRect(px+3,py+4,10,1);x.fillRect(px+3,py+7,8,1);}
      else{x.fillStyle='#c77dff';x.fillRect(px,py,20,14);x.fillStyle='#7b3fb0';x.fillRect(px,py+11,20,3);x.fillStyle='#f2ead0';x.fillRect(px+4,py+4,12,2);}
    }else if(id==='lib'){
      if(t<.42)put('shelf',px,py,fl);
      else if(t<.76)put('table',px,py,fl);
      else if(t<.9){x.fillStyle='#7b3fb0';x.fillRect(px,py,60,40);x.fillStyle='#c77dff';x.fillRect(px+4,py+4,52,32);x.fillStyle='#ffd84d';x.fillRect(px+8,py+8,44,2);x.fillRect(px+8,py+30,44,2);}
      else{x.fillStyle='#f2ead0';x.fillRect(px,py,14,18);x.fillStyle='#ff6b6b';x.fillRect(px,py,14,3);x.fillStyle='#6ea8fe';x.fillRect(px+16,py+4,14,18);x.fillStyle='#7cfc9a';x.fillRect(px+16,py+4,14,3);}
    }else{
      if(t<.58)put('canteen',px,py,fl);
      else if(t<.78)put('pot',px,py,fl);
      else if(t<.9){x.fillStyle='#c9d2e8';x.fillRect(px,py,22,16);x.fillStyle='#ff6b6b';x.fillRect(px+3,py+3,8,6);x.fillStyle='#ffd84d';x.fillRect(px+13,py+5,6,6);}
      else{x.fillStyle='#6e4526';x.fillRect(px,py,18,14);x.fillStyle='#8a5a34';x.fillRect(px+2,py+2,14,10);}
    }
  }
  /* 5) 环境光斑位置（逐帧绘制，带闪烁） */
  var lamps=[];
  for(var lx=140;lx<WORLD_W-100;lx+=260)for(var ly=180;ly<WORLD_H-120;ly+=260){
    lamps.push({x:lx+Math.floor(R()*60),y:ly+Math.floor(R()*60),r:90+Math.floor(R()*40),ph:R()*6.28});
  }
  _mapMeta[M.id]={lamps:lamps,props:props,solids:solids};
  _mapCv[M.id]=c;return c;
}
function drawBackground(){
  var M=(G&&G.map)||MAPS[0],cam=G.cam;
  var mc=mapCanvas(M);
  ctx.drawImage(mc,Math.round(cam.x),Math.round(cam.y),W,H,0,0,W,H);
  var meta=_mapMeta[M.id]||{lamps:[]};
  // 地面光斑（加色，带轻微闪烁）
  ctx.globalCompositeOperation='lighter';
  for(var i=0;i<meta.lamps.length;i++){
    var L=meta.lamps[i],lx=L.x-cam.x,ly=L.y-cam.y;
    if(lx<-L.r||lx>W+L.r||ly<-L.r||ly>H+L.r)continue;
    var fl=.75+.25*Math.sin(G.time*1.7+L.ph);
    var g=ctx.createRadialGradient(lx,ly,4,lx,ly,L.r);
    var col=M.id==='teach'?'255,220,150':(M.id==='lib'?'120,180,255':'255,170,110');
    g.addColorStop(0,'rgba('+col+','+(.13*fl)+')');
    g.addColorStop(.6,'rgba('+col+','+(.05*fl)+')');
    g.addColorStop(1,'rgba('+col+',0)');
    ctx.fillStyle=g;ctx.fillRect(lx-L.r,ly-L.r,L.r*2,L.r*2);
  }
  ctx.globalCompositeOperation='source-over';
}
/* 前景层：吊灯（视差）+ 浮尘 + 环境动态粒子 */
function drawForeground(){
  var M=(G&&G.map)||MAPS[0],meta=_mapMeta[M.id];
  if(!meta)return;
  var cam=G.cam,px=cam.x*1.14,py=cam.y*1.14;
  for(var i=0;i<meta.lamps.length;i++){
    var L=meta.lamps[i],lx=L.x-px,ly=L.y-py-30;
    if(lx<-40||lx>W+40||ly<-60||ly>H+40)continue;
    ctx.globalAlpha=1;
    /* 吊灯：金属吊杆 + 深色灯罩 + 暖光灯管（和场景统一的 1px 像素描边） */
    var shade=M.id==='canteen'?['#3a2a20','#ff8a3d','#ffc98a']:(M.id==='lib'?['#22303f','#7ad1ff','#cdeeff']:['#2f2a44','#ffd84d','#fff2bd']);
    ctx.fillStyle='#12101f';ctx.fillRect(lx-1,ly-40,2,32);
    ctx.fillStyle='#12101f';ctx.fillRect(lx-13,ly-11,26,10);
    ctx.fillStyle=shade[0];ctx.fillRect(lx-12,ly-10,24,8);
    ctx.fillStyle=shade[1];ctx.fillRect(lx-10,ly-4,20,3);
    ctx.fillStyle=shade[2];ctx.fillRect(lx-8,ly-4,16,1);
    ctx.fillStyle='rgba(255,255,255,.22)';ctx.fillRect(lx-12,ly-10,24,1);
    var lg=ctx.createRadialGradient(lx,ly+14,6,lx,ly+14,86);
    lg.addColorStop(0,'rgba(255,246,200,.20)');lg.addColorStop(.55,'rgba(255,246,200,.07)');lg.addColorStop(1,'rgba(255,246,200,0)');
    ctx.fillStyle=lg;
    ctx.beginPath();ctx.moveTo(lx-8,ly-2);ctx.lineTo(lx+8,ly-2);ctx.lineTo(lx+54,ly+98);ctx.lineTo(lx-54,ly+98);ctx.closePath();ctx.fill();
    ctx.fillStyle=lg;ctx.beginPath();ctx.ellipse(lx,ly+62,56,38,0,0,6.28);ctx.fill();
  }
  // 浮尘
  var dc=M.id==='teach'?'255,240,200':(M.id==='lib'?'170,210,255':'255,210,170');
  for(var d=0;d<18;d++){
    var sx=(d*97+G.time*(6+d%5*3))%W,sy=(d*61+Math.sin(G.time*.6+d)*14+G.time*4)%H;
    ctx.fillStyle='rgba('+dc+','+(.12+.12*Math.sin(G.time*2+d))+')';
    ctx.fillRect(sx,sy,1.5,1.5);
  }
}
/* 环境动态：每帧按概率生成地图专属粒子 */
function ambientFx(dt){
  if(Math.random()>dt*7)return;
  var M=(G&&G.map)||MAPS[0],p=G.player;
  var x=p.x+(Math.random()-.5)*W,y=p.y+(Math.random()-.5)*H;
  if(M.id==='teach'){
    G.fx.push({kind:'page',x:x,y:y,life:1.4,max:1.4,a:Math.random()*6});
  }else if(M.id==='lib'){
    G.fx.push({kind:'spark',x:x,y:y,life:.9,max:.9,color:'#9fd8ff'});
  }else{
    G.parts.push({x:x,y:y,vx:(Math.random()-.5)*8,vy:-14-Math.random()*10,life:1.1,max:1.1,color:'rgba(255,255,255,.35)',size:2+Math.random()*2});
  }
}
function drawPlayer(){
  var p=G.player,sx=Math.round(p.x-G.cam.x),sy=Math.round(p.y-G.cam.y);
  ctx.save();
  ctx.fillStyle='rgba(124,252,154,.045)';
  ctx.beginPath();ctx.arc(sx,sy,p.magnet,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle='rgba(124,252,154,.16)';ctx.lineWidth=1;ctx.setLineDash([4,8]);
  ctx.beginPath();ctx.arc(sx,sy,p.magnet,0,Math.PI*2);ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
  var blinking=p.invuln>0&&Math.floor(G.time*18)%2===0&&p.hp>0;
  var st='idle';
  if(p.hp<=0)st='dead';
  else if(p.hurtT>0)st='hurt';
  else if(G.winT>0)st='win';
  else if(p.atkT>0)st='attack';
  else if(p.moving)st='walk';
  var f=st==='walk'?Math.floor(p.walk*2.3)%4:(st==='idle'?Math.floor(G.time*2.2)%4:(st==='win'?Math.floor(G.time*4)%2:Math.floor(G.time*12)%2));
  var pal=currentSkin(),spr=(p.hurtT>0&&p.hurtT>.2)?heroSpriteWhite(charId,pal,st,f):heroSprite(charId,pal,st,f);
  var sc=1.35,w=32,h=32;
  ctx.save();
  ctx.translate(sx,sy);
  if(blinking)ctx.globalAlpha=.72;
  if(p.face<0)ctx.scale(-1,1);
  if(st==='dead'){ctx.translate(0,6);ctx.rotate(-1.2);}
  ctx.drawImage(spr,-Math.round(w/2),-h+Math.round(16*sc*.5),w,h);
  ctx.restore();
  if(G.weapons.some(function(w){return w.id==='shield';})){
    ctx.save();ctx.globalAlpha=.55;ctx.strokeStyle='#7fe0c8';ctx.lineWidth=1.5;
    var rr=15+Math.sin(G.time*4)*1.6;
    ctx.beginPath();
    for(var hi=0;hi<=6;hi++){var ha=hi/6*6.283+G.time*.9,hx=sx+Math.cos(ha)*rr,hy=sy+Math.sin(ha)*rr;
      if(hi===0)ctx.moveTo(hx,hy);else ctx.lineTo(hx,hy);}
    ctx.stroke();ctx.restore();
  }
}
function drawOrbits(){
  var p=G.player;
  for(var i=0;i<G.weapons.length;i++){
    var w=G.weapons[i];if(w.id!=='orbit')continue;
    var s=weaponStats(w);
    var pcx=Math.round(p.x-G.cam.x),pcy=Math.round(p.y-G.cam.y);
    // 轨道光圈
    ctx.globalCompositeOperation='lighter';
    ctx.globalAlpha=w.evolved?0.18:0.1;
    ctx.strokeStyle=w.evolved?'#7cfc9a':'#ffd84d';ctx.lineWidth=1;
    ctx.setLineDash([4,7]);
    ctx.beginPath();ctx.arc(pcx,pcy,s.radius,0,6.28);ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha=1;
    ctx.globalCompositeOperation='source-over';
    for(var k=0;k<s.count;k++){
      var a=w.angle+k*6.28/s.count;
      // 旋转拖尾
      for(var tr=2;tr>=1;tr--){
        var ta=a-tr*.16;
        var tx=Math.round(p.x+Math.cos(ta)*s.radius-G.cam.x);
        var ty=Math.round(p.y+Math.sin(ta)*s.radius-G.cam.y);
        ctx.globalAlpha=.16/tr;ctx.fillStyle=w.evolved?'#7cfc9a':'#ffe9a8';
        ctx.fillRect(tx-1,ty-1,2,2);
      }
      ctx.globalAlpha=1;
      var ox=p.x+Math.cos(a)*s.radius,oy=p.y+Math.sin(a)*s.radius;
      var sx=Math.round(ox-G.cam.x),sy=Math.round(oy-G.cam.y);
      ctx.save();ctx.translate(sx,sy);ctx.rotate(a+Math.PI/2);
      ctx.scale(1+(s.len-1)*.55,s.len||1);
      if(w.evolved){ctx.shadowColor='#7cfc9a';ctx.shadowBlur=9;}
      // 黑色描边
      ctx.fillStyle='#1b1830';ctx.fillRect(-3,-9,6,17);
      // 笔尖与木杆
      ctx.fillStyle='#2b2b3a';ctx.fillRect(-1,-9,2,1);
      ctx.fillStyle='#e8c48a';ctx.fillRect(-1,-8,2,2);
      // 黄色笔身
      ctx.fillStyle='#ffd84d';ctx.fillRect(-2,-6,4,9);
      ctx.fillStyle='#fff0a8';ctx.fillRect(-2,-6,1,9);
      ctx.fillStyle='#d99a2b';ctx.fillRect(1,-6,1,9);
      // 金属箍与粉色橡皮
      ctx.fillStyle='#c9d2e8';ctx.fillRect(-2,3,4,2);
      ctx.fillStyle='#ff8fa3';ctx.fillRect(-2,5,4,2);
      ctx.restore();
    }
  }
}
function drawEnemy(e){
  var t=TYPES[e.kind]||TYPES.alarm,sx=Math.round(e.x-G.cam.x),sy=Math.round(e.y-G.cam.y);
  var r=e.r,big=!!t.boss,sc=big?r/10:(r/7);
  var fr=Math.floor(G.time*5+e.phase*3)%2,st=e.atkT>0?'atk':'walk';
  var spr=e.hit>0?monSpriteWhite(e.kind,st,fr,e.bossPhase):monSprite(e.kind,st,fr,e.bossPhase);
  var w=spr.width*sc,h=spr.height*sc;
  var bob=Math.sin(G.time*6+e.phase)*1.2;
  ctx.fillStyle='rgba(0,0,0,.3)';
  ctx.beginPath();ctx.ellipse(sx,sy+r-1,r*.92,Math.max(2,r*.3),0,0,6.28);ctx.fill();
  // 冲刺预警线
  if(e.tele>0){
    var p0=G.player,dx0=p0.x-e.x,dy0=p0.y-e.y,d0=Math.sqrt(dx0*dx0+dy0*dy0)||1;
    ctx.globalAlpha=.75;ctx.strokeStyle='#ff6b9d';ctx.lineWidth=2;ctx.setLineDash([4,4]);
    ctx.beginPath();ctx.moveTo(sx,sy);ctx.lineTo(sx+dx0/d0*90,sy+dy0/d0*90);ctx.stroke();
    ctx.setLineDash([]);ctx.globalAlpha=1;
  }
  ctx.drawImage(spr,Math.round(sx-w/2),Math.round(sy-h+r*.9+bob),w,h);
  if(e.elite&&!t.eliteKind){ // 精英皇冠
    ctx.fillStyle='#ffd84d';ctx.fillRect(sx-4,sy-h+r*.9-5,8,3);
    ctx.fillRect(sx-4,sy-h+r*.9-8,2,3);ctx.fillRect(sx-1,sy-h+r*.9-9,2,4);ctx.fillRect(sx+2,sy-h+r*.9-8,2,3);
    ctx.fillStyle='#ff4d6d';ctx.fillRect(sx-1,sy-h+r*.9-4,2,1);
  }
  if(e.elite&&t.eliteKind){ // 精英光环
    ctx.globalAlpha=.5+.3*Math.sin(G.time*5);ctx.strokeStyle=t.color;ctx.lineWidth=1.5;
    ctx.beginPath();ctx.arc(sx,sy,r+3,0,6.28);ctx.stroke();ctx.globalAlpha=1;
  }
  if(e.slow>0){
    ctx.globalAlpha=.45;ctx.fillStyle='#bfe6ff';
    ctx.fillRect(sx-w/2+2,sy-h+r*.9+2,w-4,h-4);
    ctx.globalAlpha=1;
    ctx.fillStyle='#e6f6ff';ctx.fillRect(sx-r-1,sy-r-1,2,2);ctx.fillRect(sx+r-1,sy+r-3,2,2);
  }
  if(e.hp<e.maxHp){
    var w2=e.boss?40:(e.elite?24:16);
    ctx.fillStyle='#000';ctx.fillRect(sx-w2/2-1,sy-h+r*.9-9,w2+2,4);
    ctx.fillStyle=e.elite?'#ffb347':'#ff5d6c';ctx.fillRect(sx-w2/2,sy-h+r*.9-8,w2*(e.hp/e.maxHp),2);
  }
  // 元素附着指示
  if(e.el){
    var pips=[],pi2=0;
    for(var ek in e.el)if(e.el[ek]>0)pips.push(ek);
    for(var pp=0;pp<pips.length&&pp<3;pp++){
      ctx.fillStyle=ELEMENTS[pips[pp]].color;
      ctx.beginPath();ctx.arc(sx-5+pp*5,sy+r+5,1.8,0,6.28);ctx.fill();
    }
  }
  if(e.armored){
    ctx.strokeStyle='rgba(200,220,255,.45)';ctx.lineWidth=1;
    ctx.beginPath();ctx.arc(sx,sy+bob,r+2,0,6.28);ctx.stroke();
  }
}
/* 每张地图的色调分级：统一光影方向 + 氛围色偏 + 暗角 */
function drawColorGrade(){
  var M=(G&&G.map)||MAPS[0];
  var tint=M.id==='lib'?'rgba(60,120,220,.10)':(M.id==='canteen'?'rgba(255,140,60,.09)':'rgba(120,90,255,.07)');
  ctx.save();
  ctx.globalCompositeOperation='overlay';
  ctx.fillStyle=tint;ctx.fillRect(0,0,W,H);
  ctx.globalCompositeOperation='source-over';
  var vg=ctx.createRadialGradient(W*.5,H*.48,H*.28,W*.5,H*.5,H*.86);
  vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(4,2,12,.52)');
  ctx.fillStyle=vg;ctx.fillRect(0,0,W,H);
  if(G.darkT>0){
    var dk=Math.min(1,G.darkT/2)*0.80;
    var pl=G.player,spx=pl?pl.x-G.cam.x:W*.5,spy=pl?pl.y-G.cam.y:H*.5;
    var dg=ctx.createRadialGradient(spx,spy,18,spx,spy,118);
    dg.addColorStop(0,'rgba(4,6,16,0)');
    dg.addColorStop(.55,'rgba(4,6,16,'+(dk*.55).toFixed(2)+')');
    dg.addColorStop(1,'rgba(4,6,16,'+dk.toFixed(2)+')');
    ctx.fillStyle=dg;ctx.fillRect(0,0,W,H);
  }
  /* 左上主光源方向：一层极淡的斜向高光，让场景有统一光向 */
  var lg=ctx.createLinearGradient(0,0,W*.7,H);
  lg.addColorStop(0,'rgba(255,226,170,.06)');lg.addColorStop(.45,'rgba(255,226,170,0)');
  ctx.fillStyle=lg;ctx.fillRect(0,0,W,H);
  ctx.restore();
}
function render(){
  if(!G||G.state==='menu')return;
  ctx.save();
  if(G.shake>0)ctx.translate((Math.random()-.5)*G.shake,(Math.random()-.5)*G.shake);
  drawBackground();

  // 墨池（发光蠕动墨团 + 气泡）
  ctx.globalCompositeOperation='lighter';
  for(var zi=0;zi<G.zones.length;zi++){var z=G.zones[zi];
    var zx=z.x-G.cam.x,zy=z.y-G.cam.y,fade=Math.min(1,z.life/z.max*1.6);
    var tt=G.time*3+z.x*.02;
    var zg=ctx.createRadialGradient(zx,zy,2,zx,zy,z.r);
    zg.addColorStop(0,'rgba(176,188,255,'+(0.6*fade)+')');
    zg.addColorStop(.5,'rgba(96,112,255,'+(0.42*fade)+')');
    zg.addColorStop(1,'rgba(50,60,180,'+(0.1*fade)+')');
    ctx.fillStyle=zg;
    ctx.beginPath();
    for(var aa=0;aa<=6.3;aa+=.5){var rr=z.r*(.86+.12*Math.sin(aa*3+tt));
      var px=zx+Math.cos(aa)*rr,py=zy+Math.sin(aa)*rr;
      if(aa===0)ctx.moveTo(px,py);else ctx.lineTo(px,py);}
    ctx.closePath();ctx.fill();
    ctx.globalAlpha=.5*fade;ctx.fillStyle='#c2cbff';
    ctx.beginPath();ctx.arc(zx,zy,z.r*.3,0,6.28);ctx.fill();
    ctx.globalAlpha=.9*fade;ctx.strokeStyle='#e2e7ff';ctx.lineWidth=2;
    ctx.beginPath();ctx.arc(zx,zy,z.r*.94,0,6.28);ctx.stroke();
    for(var bb=0;bb<5;bb++){
      var ph=(G.time*.9+bb*.21)%1;
      var bx=zx+Math.sin(bb*2.4+z.x)*z.r*.55;
      var by=zy+z.r*.5-ph*z.r*1.1;
      ctx.globalAlpha=(1-ph)*.55*fade;ctx.fillStyle='#dfe4ff';
      ctx.fillRect(bx-1,by-1,2,2);
    }
  }
  ctx.globalCompositeOperation='source-over';
  ctx.globalAlpha=1;
  // 飞行墨瓶
  for(var ii=0;ii<G.inkshots.length;ii++){var sh=G.inkshots[ii];
    var ix=sh.x-G.cam.x,iy=sh.y-G.cam.y;
    ctx.save();ctx.translate(ix,iy);ctx.rotate(sh.spin);
    ctx.globalCompositeOperation='lighter';
    ctx.fillStyle='rgba(120,140,255,.5)';ctx.fillRect(-5,-5,10,10);
    ctx.globalCompositeOperation='source-over';
    ctx.fillStyle='#3a46c8';ctx.fillRect(-3,-3,6,6);
    ctx.fillStyle='#ffd84d';ctx.fillRect(-2,-5,4,2);
    ctx.fillStyle='#dfe4ff';ctx.fillRect(-2,-2,1,3);
    ctx.restore();
  }
  // 经验
  for(var i=0;i<G.gems.length;i++){var g=G.gems[i],sx=g.x-G.cam.x,sy=g.y-G.cam.y,p=1+Math.sin(G.time*6+i)*.2;
    ctx.fillStyle='#7cfc9a';ctx.fillRect(sx-2*p,sy-2*p,4*p,4*p);
    ctx.fillStyle='#d6ffe2';ctx.fillRect(sx-1,sy-1,1,1);}
  // 金币
  for(var ci2=0;ci2<G.coinDrops.length;ci2++){var cn=G.coinDrops[ci2],cx=cn.x-G.cam.x,cy=cn.y-G.cam.y+Math.sin(G.time*5+ci2)*1.2;
    ctx.fillStyle='#a87f16';ctx.fillRect(cx-3,cy-3,6,6);
    ctx.fillStyle='#ffd84d';ctx.fillRect(cx-2,cy-2,4,4);
    ctx.fillStyle='#fff3b0';ctx.fillRect(cx-1,cy-2,1,2);}
  // 掉落
  for(var d=0;d<G.drops.length;d++){var dp=G.drops[d],dx=dp.x-G.cam.x,dy=dp.y-G.cam.y;
    if(dp.type==='heal'){ctx.fillStyle='#ff5d6c';ctx.fillRect(dx-3,dy-2,6,5);ctx.fillStyle='#fff';ctx.fillRect(dx-1,dy-1,2,3);ctx.fillRect(dx-2,dy,4,1);}
    else{ctx.fillStyle='#ffd84d';ctx.fillRect(dx-5,dy-4,10,8);ctx.fillStyle='#a87f16';ctx.fillRect(dx-5,dy-1,10,2);ctx.fillStyle='#fff';ctx.font='7px "FusionPixel",monospace';ctx.textAlign='center';ctx.fillText('箱',dx,dy+2);}
  }
  drawProps(G.player.y,'back');
  for(var j=0;j<G.enemies.length;j++)drawEnemy(G.enemies[j]);
  drawPlayer();
  drawProps(G.player.y,'front');

  // 屏外敌人边缘提示
  var rp=G.player;
  for(var oi=0;oi<G.enemies.length;oi++){var oe=G.enemies[oi];
    var osx=oe.x-G.cam.x,osy=oe.y-G.cam.y;
    if(osx>-8&&osx<W+8&&osy>-8&&osy<H+8)continue;
    if(dist2(oe.x,oe.y,rp.x,rp.y)>560*560)continue;
    var cx=clamp(osx,12,W-12),cy=clamp(osy,12,H-12);
    ctx.globalAlpha=.8;ctx.fillStyle=oe.elite?'#ffb347':'#ff5d6c';
    ctx.fillRect(cx-2,cy-2,4,4);ctx.globalAlpha=1;
  }
  // 敌方弹幕：拖尾 + 光晕 + 白热核心，保证一眼能看到、能躲开
  ctx.globalCompositeOperation='lighter';
  ctx.lineCap='round';
  for(var eb2=0;eb2<G.ebullets.length;eb2++){var bb=G.ebullets[eb2];
    var bbx=bb.x-G.cam.x,bby=bb.y-G.cam.y,bc='#ff365d';
    if(bbx<0||bbx>W||bby<0||bby>H){
      // Warn only for rounds projected to enter the view within 0.45 seconds.
      var px=bbx+bb.vx*.45,py=bby+bb.vy*.45;
      if(px>=0&&px<=W&&py>=0&&py<=H){
        ctx.save();ctx.globalCompositeOperation='source-over';
        ctx.translate(clamp(bbx,9,W-9),clamp(bby,9,H-9));
        ctx.rotate(Math.atan2(bb.vy,bb.vx));
        ctx.fillStyle='#490d34';ctx.fillRect(-5,-6,10,12);
        ctx.fillStyle='#ff5271';
        for(var n=0;n<5;n++)ctx.fillRect(1-n,n-4,3,9-2*n);
        ctx.restore();
      }
      if(bbx< -14||bbx>W+14||bby< -14||bby>H+14)continue;
    }
    ctx.globalCompositeOperation='source-over';
    ctx.fillStyle='#430d30';ctx.beginPath();ctx.arc(bbx,bby,6,0,6.29);ctx.fill();
    var pulse=1+0.18*Math.sin(G.time*12+bb.x*0.13);
    ctx.strokeStyle=bc+'99';ctx.lineWidth=3;
    ctx.beginPath();ctx.moveTo(bbx,bby);ctx.lineTo(bbx-bb.vx*.05,bby-bb.vy*.05);ctx.stroke();
    ctx.fillStyle=bc+'33';
    ctx.beginPath();ctx.arc(bbx,bby,7.5*pulse,0,Math.PI*2);ctx.fill();
    ctx.fillStyle=bc;
    ctx.beginPath();ctx.arc(bbx,bby,4.4*pulse,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#ffffff';
    ctx.beginPath();ctx.arc(bbx,bby,1.9,0,Math.PI*2);ctx.fill();
  }
  ctx.globalCompositeOperation='source-over';

  // 子弹（带拖尾+发光）
  ctx.globalCompositeOperation='lighter';
  for(var b=0;b<G.bullets.length;b++){var bu=G.bullets[b],bx=bu.x-G.cam.x,by=bu.y-G.cam.y;
    if(bx< -24||by< -24||bx>W+24||by>H+24)continue;
    if(bu.boom){
      ctx.save();ctx.translate(bx,by);ctx.rotate(Math.atan2(bu.vy,bu.vx)+(bu.spin||0));
      ctx.shadowColor=bu.color||'#7fe0c8';ctx.shadowBlur=7;
      ctx.fillStyle=bu.color||'#7fe0c8';ctx.fillRect(-6,-2,12,4);
      ctx.shadowBlur=0;
      ctx.fillStyle='#1f5c54';for(var rt=-4;rt<=4;rt+=3)ctx.fillRect(rt,-2,1,2);
      ctx.restore();
    }else{
      var bc=bu.crit?'#ffd84d':(bu.slow?'#bfe6ff':'#77e9ff');
      ctx.strokeStyle=bc+'55';ctx.lineWidth=2.5;ctx.lineCap='round';
      ctx.beginPath();ctx.moveTo(bx,by);ctx.lineTo(bx-bu.vx*.045,by-bu.vy*.045);ctx.stroke();
      if(bu.wid==='dart'){
        var da=Math.atan2(bu.vy,bu.vx);
        ctx.save();ctx.translate(bx,by);ctx.rotate(da);
        ctx.shadowColor=bc;ctx.shadowBlur=6;ctx.fillStyle=bc;
        ctx.beginPath();ctx.moveTo(5,0);ctx.lineTo(-3,-2.6);ctx.lineTo(-1,0);ctx.lineTo(-3,2.6);ctx.closePath();ctx.fill();
        ctx.shadowBlur=0;ctx.restore();
      }else if(bu.wid==='gold'){
        ctx.fillStyle='#a87f16';ctx.beginPath();ctx.arc(bx,by,3.4,0,6.28);ctx.fill();
        ctx.fillStyle='#ffd84d';ctx.beginPath();ctx.arc(bx,by,2.6,0,6.28);ctx.fill();
        ctx.fillStyle='#fff3b0';ctx.fillRect(bx-1,by-1,1,2);
      }else if(bu.wid==='frost'){
        ctx.save();ctx.translate(bx,by);ctx.rotate(G.time*6);
        ctx.fillStyle='#bfe6ff';ctx.fillRect(-1.6,-3.4,3.2,6.8);
        ctx.fillStyle='#ffffff';ctx.fillRect(-.6,-2,1.2,4);
        ctx.restore();
      }else{
        ctx.fillStyle=bc+'44';ctx.beginPath();ctx.arc(bx,by,4.2,0,6.28);ctx.fill();
        ctx.fillStyle=bc;ctx.fillRect(bx-2,by-1,4,2);
        ctx.fillStyle='#ffffff';ctx.fillRect(bx-1,by-1,2,1);
      }
    }
  }
  // 闪电
  for(var f=0;f<G.fx.length;f++){var fx=G.fx[f];
    if(fx.kind==='bolt'){
      var ba=fx.life/fx.max;
      ctx.beginPath();
      for(var k=0;k<fx.pts.length;k++){var px=fx.pts[k].x-G.cam.x,py=fx.pts[k].y-G.cam.y;
        if(k===0)ctx.moveTo(px,py);else{var mx=(fx.pts[k-1].x+fx.pts[k].x)/2-G.cam.x+(Math.random()-.5)*8;
          var my=(fx.pts[k-1].y+fx.pts[k].y)/2-G.cam.y+(Math.random()-.5)*8;
          ctx.lineTo(mx,my);ctx.lineTo(px,py);}}
      ctx.lineJoin='round';
      ctx.globalAlpha=ba*.4;ctx.strokeStyle='#6fb0ff';ctx.lineWidth=6;ctx.stroke();
      ctx.globalAlpha=ba;ctx.strokeStyle='#eaf6ff';ctx.lineWidth=2;ctx.stroke();
      ctx.globalAlpha=1;
    }else if(fx.kind==='beam'){
      var ba=fx.life/fx.max;
      ctx.lineCap='round';
      ctx.globalAlpha=ba*.38;ctx.strokeStyle=fx.color;ctx.lineWidth=8;
      ctx.beginPath();ctx.moveTo(fx.x1-G.cam.x,fx.y1-G.cam.y);ctx.lineTo(fx.x2-G.cam.x,fx.y2-G.cam.y);ctx.stroke();
      ctx.globalAlpha=ba;ctx.strokeStyle=fx.color;ctx.lineWidth=3.2;
      ctx.beginPath();ctx.moveTo(fx.x1-G.cam.x,fx.y1-G.cam.y);ctx.lineTo(fx.x2-G.cam.x,fx.y2-G.cam.y);ctx.stroke();
      ctx.strokeStyle='#ffffff';ctx.lineWidth=1.1;
      ctx.beginPath();ctx.moveTo(fx.x1-G.cam.x,fx.y1-G.cam.y);ctx.lineTo(fx.x2-G.cam.x,fx.y2-G.cam.y);ctx.stroke();
      ctx.globalAlpha=1;
    }else if(fx.kind==='ring'){
      var t=1-fx.life/fx.max,r=fx.r+(fx.maxR-fx.r)*t;
      ctx.globalAlpha=fx.life/fx.max;ctx.strokeStyle=fx.color;ctx.lineWidth=fx.w;
      ctx.beginPath();ctx.arc(fx.x-G.cam.x,fx.y-G.cam.y,r,0,6.28);ctx.stroke();ctx.globalAlpha=1;
    }else if(fx.kind==='flash'){
      var fa=fx.life/fx.max,fr=fx.r*(1.15-fa*.15),fcx=fx.x-G.cam.x,fcy=fx.y-G.cam.y;
      var fg=ctx.createRadialGradient(fcx,fcy,2,fcx,fcy,fr);
      fg.addColorStop(0,'rgba(224,230,255,'+(0.75*fa)+')');
      fg.addColorStop(.6,'rgba(120,140,255,'+(0.35*fa)+')');
      fg.addColorStop(1,'rgba(120,140,255,0)');
      ctx.fillStyle=fg;ctx.beginPath();ctx.arc(fcx,fcy,fr,0,6.28);ctx.fill();
    }else if(fx.kind==='tele'){ // 技能预警圈：外环 + 由内向外填充
      var tt=1-fx.life/fx.max,tx=fx.x-G.cam.x,ty=fx.y-G.cam.y;
      ctx.globalAlpha=.22+tt*.18;ctx.fillStyle=fx.color;
      ctx.beginPath();ctx.arc(tx,ty,fx.r,0,6.28);ctx.fill();
      ctx.globalAlpha=.9;ctx.strokeStyle=fx.color;ctx.lineWidth=1.6;ctx.setLineDash([5,4]);
      ctx.beginPath();ctx.arc(tx,ty,fx.r,0,6.28);ctx.stroke();ctx.setLineDash([]);
      ctx.globalAlpha=.55;ctx.fillStyle='#fff';
      ctx.beginPath();ctx.arc(tx,ty,fx.r*tt,0,6.28);ctx.fill();
      ctx.globalAlpha=1;
    }else if(fx.kind==='teleLine'){ // 冲撞预警线
      var tl=1-fx.life/fx.max;
      ctx.globalAlpha=.3+tl*.4;ctx.strokeStyle=fx.color;ctx.lineWidth=fx.w||10;ctx.lineCap='butt';
      ctx.beginPath();ctx.moveTo(fx.x1-G.cam.x,fx.y1-G.cam.y);ctx.lineTo(fx.x2-G.cam.x,fx.y2-G.cam.y);ctx.stroke();
      ctx.globalAlpha=.9;ctx.strokeStyle='#fff';ctx.lineWidth=1.2;ctx.setLineDash([6,5]);
      ctx.beginPath();ctx.moveTo(fx.x1-G.cam.x,fx.y1-G.cam.y);ctx.lineTo(fx.x2-G.cam.x,fx.y2-G.cam.y);ctx.stroke();
      ctx.setLineDash([]);ctx.globalAlpha=1;
    }else if(fx.kind==='shard'){ // 冰晶碎裂
      var sh=fx.life/fx.max;
      ctx.save();ctx.translate(fx.x-G.cam.x,fx.y-G.cam.y);ctx.rotate(fx.a||0);
      ctx.globalAlpha=sh;ctx.fillStyle=fx.color;
      ctx.beginPath();ctx.moveTo(0,-fx.s);ctx.lineTo(fx.s*.45,0);ctx.lineTo(0,fx.s);ctx.lineTo(-fx.s*.45,0);ctx.closePath();ctx.fill();
      ctx.fillStyle='#fff';ctx.fillRect(-.6,-fx.s*.5,1.2,fx.s*.5);
      ctx.restore();ctx.globalAlpha=1;
    }else if(fx.kind==='page'){ // 知识书页
      var pg=fx.life/fx.max;
      ctx.save();ctx.translate(fx.x-G.cam.x,fx.y-G.cam.y);ctx.rotate((fx.a||0)+pg*2.4);
      ctx.globalAlpha=Math.min(1,pg*1.6);
      ctx.fillStyle='#f2ead0';ctx.fillRect(-3,-4,6,8);
      ctx.fillStyle='#8a7a55';ctx.fillRect(-2,-2,4,1);ctx.fillRect(-2,0,4,1);ctx.fillRect(-2,2,3,1);
      ctx.restore();ctx.globalAlpha=1;
    }else if(fx.kind==='rift'){ // 混沌裂隙
      var rf=fx.life/fx.max,rr=fx.r*(.5+rf*.7),rx=fx.x-G.cam.x,ry=fx.y-G.cam.y;
      ctx.save();ctx.translate(rx,ry);ctx.rotate((fx.a||0)+rf*3);
      ctx.globalAlpha=rf;ctx.strokeStyle='#ff4fd8';ctx.lineWidth=2;
      ctx.beginPath();
      for(var q=0;q<7;q++){var qa=q/7*6.28,qr=rr*(.55+((q*37)%5)/9);var qx=Math.cos(qa)*qr,qy=Math.sin(qa)*qr;
        if(q===0)ctx.moveTo(qx,qy);else ctx.lineTo(qx,qy);}
      ctx.closePath();ctx.stroke();
      ctx.strokeStyle='#7af0ff';ctx.lineWidth=1;
      ctx.beginPath();ctx.arc(0,0,rr*.4,0,6.28);ctx.stroke();
      ctx.restore();ctx.globalAlpha=1;
    }else if(fx.kind==='ember'){ // 火焰余烬
      var em=fx.life/fx.max;
      ctx.globalAlpha=em;ctx.fillStyle=fx.color;
      ctx.fillRect(fx.x-G.cam.x-1,fx.y-G.cam.y-1,2.4,2.4);
      ctx.globalAlpha=em*.5;ctx.fillStyle='#fff6c8';
      ctx.fillRect(fx.x-G.cam.x-.5,fx.y-G.cam.y-.5,1,1);
      ctx.globalAlpha=1;
    }else if(fx.kind==='star'){
      var sa=fx.life/fx.max,sr=7*(1.25-sa*.25),ssx=fx.x-G.cam.x,ssy=fx.y-G.cam.y;
      ctx.globalAlpha=sa;ctx.strokeStyle=fx.color;ctx.lineWidth=1.8;ctx.lineCap='round';
      ctx.beginPath();
      ctx.moveTo(ssx-sr,ssy);ctx.lineTo(ssx+sr,ssy);
      ctx.moveTo(ssx,ssy-sr);ctx.lineTo(ssx,ssy+sr);
      ctx.stroke();ctx.globalAlpha=1;
    }else if(fx.kind==='muzzle'){
      var ma=fx.life/fx.max,mmx=fx.x-G.cam.x,mmy=fx.y-G.cam.y;
      ctx.globalAlpha=ma;ctx.fillStyle=fx.color;
      ctx.beginPath();ctx.arc(mmx,mmy,5*ma+1.5,0,6.28);ctx.fill();
      ctx.strokeStyle='#fff6c8';ctx.lineWidth=1.4;
      ctx.beginPath();ctx.moveTo(mmx,mmy);ctx.lineTo(mmx+Math.cos(fx.a)*11,mmy+Math.sin(fx.a)*11);ctx.stroke();
      ctx.globalAlpha=1;
    }else if(fx.kind==='slash'){
      var sl=fx.life/fx.max;
      ctx.globalAlpha=sl;ctx.strokeStyle=fx.color;ctx.lineWidth=fx.w||3;ctx.lineCap='round';
      ctx.beginPath();ctx.arc(fx.x-G.cam.x,fx.y-G.cam.y,fx.r,fx.a0,fx.a1);ctx.stroke();
      ctx.globalAlpha=1;
    }
  }
  ctx.globalCompositeOperation='source-over';

  // 光环 / 炮台 / 无人机 / 课表风暴
  var haloW=null;
  for(var hw=0;hw<G.weapons.length;hw++)if(G.weapons[hw].id==='halo')haloW=G.weapons[hw];
  if(haloW){
    var hs=weaponStats(haloW),hpx=G.player.x-G.cam.x,hpy=G.player.y-G.cam.y;
    ctx.globalCompositeOperation='lighter';
    var hg=ctx.createRadialGradient(hpx,hpy,hs.radius*.45,hpx,hpy,hs.radius);
    hg.addColorStop(0,'rgba(124,252,154,0)');
    hg.addColorStop(.7,'rgba(124,252,154,'+(.13+.05*Math.sin(G.time*4))+')');
    hg.addColorStop(1,'rgba(124,252,154,0)');
    ctx.fillStyle=hg;ctx.beginPath();ctx.arc(hpx,hpy,hs.radius,0,6.28);ctx.fill();
    ctx.strokeStyle='rgba(124,252,154,.5)';ctx.lineWidth=1.4;
    ctx.beginPath();ctx.arc(hpx,hpy,hs.radius,0,6.28);ctx.stroke();
    ctx.globalCompositeOperation='source-over';
  }
  for(var tw=0;tw<G.weapons.length;tw++){
    if(G.weapons[tw].id!=='storm')continue;
    var sw=weaponStats(G.weapons[tw]),ang0=G.weapons[tw].angle||0;
    for(var pi=0;pi<sw.count;pi++){
      var pa=ang0+pi*6.28/sw.count;
      var ppx=G.player.x+Math.cos(pa)*sw.radius-G.cam.x,ppy=G.player.y+Math.sin(pa)*sw.radius-G.cam.y;
      ctx.save();ctx.translate(ppx,ppy);ctx.rotate(pa+G.time*3);
      ctx.globalAlpha=.95;ctx.fillStyle='#e6d6ff';ctx.fillRect(-6,-8,12,16);
      ctx.fillStyle='#a77bff';ctx.fillRect(-6,-8,12,3);
      ctx.fillStyle='rgba(120,60,200,.35)';
      ctx.fillRect(-4,-4,8,1.4);ctx.fillRect(-4,-.6,8,1.4);ctx.fillRect(-4,2.8,8,1.4);
      ctx.restore();
    }
  }
  ctx.globalAlpha=1;
  for(var ti=0;ti<G.turrets.length;ti++){
    var tu=G.turrets[ti],tux=tu.x-G.cam.x,tuy=tu.y-G.cam.y;
    var fade=Math.min(1,tu.life/1.2);
    ctx.globalAlpha=fade;
    ctx.fillStyle='#5a4a1a';ctx.fillRect(tux-6,tuy-4,12,10);
    ctx.fillStyle='#ffd84d';ctx.fillRect(tux-5,tuy-3,10,8);
    ctx.fillStyle='#2a2410';ctx.fillRect(tux-2,tuy-1,4,4);
    ctx.fillStyle='#fff3b0';ctx.fillRect(tux-1,tuy-6,2,3);
    ctx.strokeStyle='rgba(255,216,77,'+(.5*fade)+')';ctx.lineWidth=1;
    ctx.beginPath();ctx.arc(tux,tuy,13,0,6.28);ctx.stroke();
    ctx.globalAlpha=1;
  }
  for(var di=0;di<G.drones.length;di++){
    var dr=G.drones[di],drx=(dr.x||0)-G.cam.x,dry=(dr.y||0)-G.cam.y;
    ctx.save();ctx.translate(drx,dry);
    ctx.fillStyle='rgba(143,208,255,.25)';ctx.beginPath();ctx.arc(0,0,11,0,6.28);ctx.fill();
    ctx.fillStyle='#8fd0ff';ctx.beginPath();ctx.moveTo(0,-4);ctx.lineTo(4,3);ctx.lineTo(-4,3);ctx.closePath();ctx.fill();
    ctx.strokeStyle='rgba(200,240,255,.8)';ctx.lineWidth=1;
    var rot=G.time*20;
    ctx.beginPath();ctx.moveTo(-8+Math.cos(rot)*2,-5);ctx.lineTo(8+Math.cos(rot)*2,-5);ctx.stroke();
    ctx.restore();
  }
  ctx.globalCompositeOperation='source-over';
  ctx.globalAlpha=1;

  drawOrbits();
  drawForeground();
  drawColorGrade();

  ctx.globalCompositeOperation='lighter';
  for(var p2=0;p2<G.parts.length;p2++){var pt=G.parts[p2];
    ctx.globalAlpha=Math.max(0,pt.life/pt.max);ctx.fillStyle=pt.color;
    if(pt.glow){ctx.beginPath();ctx.arc(pt.x-G.cam.x,pt.y-G.cam.y,pt.size,0,6.28);ctx.fill();}
    else ctx.fillRect(pt.x-G.cam.x,pt.y-G.cam.y,pt.size,pt.size);}
  ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;

  ctx.textAlign='center';
  for(var t2=0;t2<G.texts.length;t2++){var tx=G.texts[t2];
    ctx.globalAlpha=Math.max(0,tx.life/tx.max);ctx.font='bold '+tx.size+'px "FusionPixel",monospace';
    var tsc=tx.pop<.12?1+(.12-tx.pop)/.12*.55:1;
    ctx.save();ctx.translate(tx.x-G.cam.x,tx.y-G.cam.y);ctx.scale(tsc,tsc);
    ctx.fillStyle='#000';ctx.fillText(tx.txt,1,1);
    ctx.fillStyle=tx.color;ctx.fillText(tx.txt,0,0);
    ctx.restore();}
  ctx.globalAlpha=1;

  // 波次横幅
  if(G.banner){var ba=G.banner,al=Math.min(1,ba.life/.4,(ba.max-ba.life)/.3);
    ctx.globalAlpha=al;ctx.font='20px "FusionPixel",monospace';ctx.textAlign='center';
    ctx.fillStyle='#000';ctx.fillText(ba.txt,W/2+2,92+2);
    ctx.fillStyle=ba.color;ctx.fillText(ba.txt,W/2,92);ctx.globalAlpha=1;}

  // 校园事件横幅
  if(G.evB){var eb=G.evB,ea=Math.min(1,eb.life/.5,(eb.max-eb.life)/.35);
    ctx.globalAlpha=ea;
    var bw=Math.min(W-24,258),bh=38,bx=(W-bw)/2,by=108;
    ctx.fillStyle='#0d0818';ctx.fillRect(bx-3,by-3,bw+6,bh+6);
    ctx.fillStyle='#171129';ctx.fillRect(bx,by,bw,bh);
    ctx.fillStyle=eb.color;ctx.fillRect(bx,by,4,bh);
    ctx.fillStyle=eb.color;ctx.fillRect(bx+10,by+8,4,4);
    ctx.textAlign='left';
    ctx.font='12px "FusionPixel",monospace';ctx.fillStyle=eb.color;
    ctx.fillText(eb.name,bx+19,by+15);
    ctx.font='8px "FusionPixel",monospace';ctx.fillStyle='#b6a8dc';
    var line=eb.txt;while(line.length>1&&ctx.measureText(line).width>bw-22){line=line.slice(0,-1);}
    ctx.fillText(line,bx+10,by+30);
    ctx.globalAlpha=1;}

  // 受击红屏
  if(G.hurt>0){ctx.fillStyle='rgba(255,40,60,'+(G.hurt*.5)+')';ctx.fillRect(0,0,W,H);}
  ctx.restore();
  drawMinimap();
}

function drawMinimap(){
  var mc=$('minimap');if(!mc||!G)return;
  var m=mc.getContext('2d'),MW=mc.width,MH=mc.height;
  m.clearRect(0,0,MW,MH);
  m.fillStyle='rgba(12,10,28,.7)';m.fillRect(0,0,MW,MH);
  var sx=MW/WORLD_W,sy=MH/WORLD_H;
  // 当前视野框
  m.strokeStyle='rgba(255,255,255,.28)';m.lineWidth=1;
  m.strokeRect(G.cam.x*sx+.5,G.cam.y*sy+.5,W*sx,H*sy);
  // 宝箱
  m.fillStyle='#ffd84d';
  for(var i=0;i<G.drops.length;i++){var dp=G.drops[i];if(dp.type!=='chest')continue;
    m.fillRect(dp.x*sx-1.5,dp.y*sy-1.5,3,3);}
  // 敌人
  for(var j=0;j<G.enemies.length;j++){var e=G.enemies[j];if(e.dead)continue;
    if(e.boss){m.fillStyle='#ff4d6d';m.fillRect(e.x*sx-2.5,e.y*sy-2.5,5,5);}
    else if(e.elite){m.fillStyle='#ffb347';m.fillRect(e.x*sx-2,e.y*sy-2,4,4);}
    else{m.fillStyle='#ff7a88';m.fillRect(e.x*sx-1,e.y*sy-1,2,2);}
  }
  // 玩家
  var px=G.player.x*sx,py=G.player.y*sy;
  m.fillStyle='rgba(255,216,77,.4)';m.beginPath();m.arc(px,py,4.5,0,6.28);m.fill();
  m.fillStyle='#fff3b0';m.fillRect(px-2,py-2,4,4);
  // 边框
  m.strokeStyle='rgba(120,105,180,.75)';m.strokeRect(.5,.5,MW-1,MH-1);
}

