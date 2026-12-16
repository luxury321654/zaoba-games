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
  var sol=nearSolids8(e.x,e.y,rad,meta);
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
    var o=arr[i],d=PROP_DEF[o.k];if(o.art){if((mode==='back')===(o.base<=yRef)&&o.px>=cam.x-150&&o.px<=cam.x+W+10&&o.py>=cam.y-82&&o.py<=cam.y+H+10)ctx.drawImage(o.art,Math.round(o.px-cam.x),Math.round(o.py-cam.y));continue;}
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
  var sol=nearSolids8(x,y,4,meta);
  for(var i=0;i<sol.length;i++){var s=sol[i];
    if(x>s.x-4&&x<s.x+s.w+4&&y>s.y-4&&y<s.y+s.h+4)return true;}
  return false;
}
/* Stage painting and collision geometry are in art/campus.js. */
/* 前景层：吊灯（视差）+ 浮尘 + 环境动态粒子 */
/* Ambient light uses cached clusters. */
/* 环境动态：每帧按概率生成地图专属粒子 */
/* Room ambient tick belongs to the same scene as the assets. */
/* See the full-size student animation in art/effects.js. */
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
/* See monster sprites and warning overlays in art/effects.js. */
/* 每张地图的色调分级：统一光影方向 + 氛围色偏 + 暗角 */
/* Grade is baked into the static scene. */
function render(){
  if(!G||G.state==='menu')return;
  ctx.save();
  if(G.shake>0)ctx.translate((Math.random()-.5)*G.shake,(Math.random()-.5)*G.shake);
  drawBackground();
  paintForms8();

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
  drawDeaths8();
  drawGhosts8();
  drawDepth8();
  drawBossWarnings8();
  paintRounds8();
  dangerEdges8();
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
  drawColorGrade();drawEventFx8();drawFormula8();
  paintEnemyShots8();

  ctx.globalCompositeOperation='lighter';
  for(var p2=0;p2<G.parts.length;p2++){var pt=G.parts[p2];
    if(!visible8(pt.x-G.cam.x,pt.y-G.cam.y,10))continue;
    ctx.globalAlpha=Math.max(0,pt.life/pt.max);ctx.fillStyle=pt.color;
    if(pt.glow){ctx.beginPath();ctx.arc(pt.x-G.cam.x,pt.y-G.cam.y,pt.size,0,6.28);ctx.fill();}
    else if(pt.shard8){var ax=pt.x-G.cam.x,ay=pt.y-G.cam.y;ctx.strokeStyle=pt.color;ctx.lineWidth=pt.size;ctx.beginPath();ctx.moveTo(ax-pt.vx*.039,ay-pt.vy*.039);ctx.lineTo(ax,ay);ctx.stroke();}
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


/* EVO8_WIRED */
