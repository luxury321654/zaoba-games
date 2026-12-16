/* Campus after hours. The furniture sits in room plans, not a random array of crates.
   Collision footprints share the actual cached art placement, in 128px spatial buckets. */
var ROOM8={
 teach:{night:'#292b42',floor:['#504456','#514655','#544757','#584958','#524553'],hall:'#3b485c',trim:'#a18b83',wall:'#5d5b72',shade:'#35445b',sun:'rgba(255,182,106,.22)',light:'rgba(255,211,143,.20)',area:'TEACHING BUILDING',cn:'第一教学楼',
        rooms:['早八 A101','自习 A102','考场 A103','教研 A104','西楼梯','东走廊'],feature:'#d29d74'},
 lib:{night:'#202d42',floor:['#38464c','#39484e','#3d4951','#3a4850','#3e4950'],hall:'#344659',trim:'#879e89',wall:'#3e6570',shade:'#283f4c',sun:'rgba(144,209,208,.16)',light:'rgba(230,206,136,.21)',area:'UNIVERSITY LIBRARY',cn:'校图书馆',
        rooms:['图书借阅','自习区','禁书室','开放书库','归还台','阅览厅'],feature:'#abc3a3'},
 canteen:{night:'#382e3c',floor:['#644b47','#5f4946','#654c49','#68514c','#614b4b'],hall:'#534958',trim:'#ac947b',wall:'#826055',shade:'#4e3a49',sun:'rgba(255,170,110,.24)',light:'rgba(255,208,135,.24)',area:'STUDENT CANTEEN',cn:'学生食堂',
        rooms:['风味窗口','校园快餐','汤饮档口','西翼餐厅','中庭餐区','自助供餐'],feature:'#d0956a'}
};
function gridPut8(grid,o){
  var n=128;
  for(var y=Math.floor(o.y/n);y<=Math.floor((o.y+o.h)/n);y++)for(var x=Math.floor(o.x/n);x<=Math.floor((o.x+o.w)/n);x++){
    var k=y*128+x;(grid[k]||(grid[k]=[])).push(o);
  }
}
var solidScratch8=[],solidSeen8=new Set();
function nearSolids8(x,y,r,meta){
  if(!meta||!meta.grid)return meta&&meta.solids||[];
  var a=solidScratch8;a.length=0;solidSeen8.clear();
  for(var cy=Math.floor((y-r)/128);cy<=Math.floor((y+r)/128);cy++)for(var cx=Math.floor((x-r)/128);cx<=Math.floor((x+r)/128);cx++){
    var z=meta.grid[cy*128+cx];if(!z)continue;
    for(var i=0;i<z.length;i++)if(!solidSeen8.has(z[i])){solidSeen8.add(z[i]);a.push(z[i]);}
  }
  return a;
}
function roomText8(x,s,cx,y,font,color,align){
  x.font=font+'px "FusionPixel","Noto Sans CJK SC",sans-serif';x.fillStyle=color;x.textAlign=align||'center';x.fillText(s,cx,y);
}
function mapCanvas(M){
  if(_mapCv[M.id])return _mapCv[M.id];
  useMap8(M.id);
  var c=mkCanvas(WORLD_W,WORLD_H),x=c.getContext('2d'),r=ROOM8[M.id]||ROOM8.teach,R=mkRnd(hashStr(M.id)+4327),is=M.id;
  var m={props:[],solids:[],grid:{},lamps:[],spots:[],fixtures:[],routes:[],floor:c},p=c;_mapMeta[M.id]=m;
  function rect(x1,y,w,h,fill){x.fillStyle=fill;x.fillRect(x1,y,w,h);}
  function path(pts,color){
    x.fillStyle=color;x.beginPath();x.moveTo(pts[0],pts[1]);
    for(var i=2;i<pts.length;i+=2)x.lineTo(pts[i],pts[i+1]);x.closePath();x.fill();
  }
  function sign(px,py,w,cn,en){
    rect(px-2,py-2,w+4,28,'#232639');rect(px,py,w,24,r.wall);rect(px,py,w,1,r.trim);
    roomText8(x,cn,px+w/2,py+12,10,'#e9dac1');roomText8(x,en,px+w/2,py+20,7,'#adadac');
  }
  function put(name,xx,yy,v,collide){
    var g=CAMPUS_PROPS8[name],sx=xx+g[2],sy=yy+g[3],sw=g[4],sh=g[5];
    var obj={k:name,px:xx,py:yy,base:sy+sh,v:v||0,art:prop8(name,v||0)};
    if(sx+sw>WORLD_W-7||sy+sh>WORLD_H-7||sx<6||sy<6)return;
    if(collide!==false&&m.solids.some(function(s){return sx<s.x+s.w+6&&sx+sw+6>s.x&&sy<s.y+s.h+6&&sy+sh+6>s.y;}))return;
    m.props.push(obj);
    if(collide!==false){var solid={x:sx,y:sy,w:sw,h:sh,prop:obj};m.solids.push(solid);gridPut8(m.grid,solid);}
    if(name==='pots8')m.fixtures.push({type:'steam',x:xx+24,y:yy+15});
    if(name==='table8')m.lamps.push({x:xx+17,y:yy+11,r:52,ph:m.props.length*.7,col:'gold'});
  }
  function wall(xx,yy,w,d){
    rect(xx+4,yy+d,w,14,'rgba(14,22,40,.22)');
    rect(xx,yy,w,d,'#282a43');rect(xx+1,yy+2,w-2,d-4,r.wall);
    rect(xx+1,yy+2,w-2,2,r.trim);rect(xx+3,yy+d-6,w-6,4,r.shade);
    for(var l=xx+38;l<xx+w-8;l+=56)rect(l,yy+7,1,d-16,'rgba(20,29,37,.22)');
    var solid={x:xx,y:yy+d-8,w:w,h:8};m.solids.push(solid);gridPut8(m.grid,solid);
  }
  function pane(xx,y,w,h,late){
    rect(xx-3,y-3,w+6,h+6,'#272945');rect(xx,y,w,h,late?'#576f82':'#9c7175');
    rect(xx+2,y+2,w-4,Math.floor(h*.45),late?'#7196a9':'#e29e73');
    rect(xx+2,y+h*.45,w-4,h*.29,late?'#698695':'#e3ae83');
    path([xx+2,y+h-4,xx+2,y+h*.73,xx+w*.23,y+h*.65,xx+w*.31,y+h*.78,xx+w*.47,y+h*.54,xx+w*.7,y+h*.79,xx+w*.91,y+h*.65,xx+w-2,y+h*.72,xx+w-2,y+h-4],late?'#465f70':'#605774');
    rect(xx,y+h-4,w,5,r.shade);
    rect(xx+w*.49,y,3,h,r.shade);rect(xx,y+h*.50,w,3,r.shade);rect(xx,y+h*.50,w,1,r.trim);
    path([xx+2,y+h+2,xx+w-2,y+h+2,xx+w+58,y+h+105,xx-34,y+h+105],r.sun);
    for(var i=0;i<2;i++){var dx=xx+w*.49+i*2;path([dx,y+h,dx+1,y+h,dx+i*3+28,y+h+108,dx+i*3+24,y+h+108],'rgba(40,40,67,.20)');}
  }
  function corridor(y,h){
    rect(20,y,WORLD_W-40,h,r.hall);
    rect(20,y+2,WORLD_W-40,2,r.trim);rect(20,y+h-4,WORLD_W-40,2,r.trim);
    for(var x0=45;x0<WORLD_W-30;x0+=110){
      rect(x0,y+9,66,1,'rgba(255,244,209,.12)');
      if(x0%3!==0)rect(x0+42,y+h-12,18,2,'rgba(25,30,47,.32)');
    }
  }
  function floorRoom(ax,ay,bw,bh,idx){
    var tones=r.floor;
    rect(ax,ay,bw,bh,tones[idx%tones.length]);
    if(is==='teach'){
      for(var tile=0;tile<bh;tile+=9){var drift=(tile*7)%53;
        for(var xx=-drift;xx<bw;xx+=53){
          var a=Math.max(ax,ax+xx),ww=Math.min(ax+bw,ax+xx+53)-a,yy=ay+tile;
          var v=(idx+tile+xx+drift+106)%5;
          rect(a,yy,ww,Math.min(8,bh-tile),tones[v]);
          rect(a+1,yy+1,Math.max(0,ww-4),1,'rgba(202,156,125,.06)');
          if(ww>20&&R()>.65){rect(a+4,yy+4,Math.floor(8+R()*12),1,'rgba(20,21,39,.15)');rect(a+20,yy+5,3,1,'rgba(211,170,128,.12)');}
        }
      }
    }else if(is==='lib'){
      for(var y0=0;y0<bh;y0+=34)for(var x0=0;x0<bw;x0+=45){
        rect(ax+x0,ay+y0,Math.min(44,bw-x0),Math.min(33,bh-y0),tones[(y0+x0+idx)%5]);
        if((x0+y0)%3===0)rect(ax+x0+4,ay+y0+3,Math.min(29,bw-x0-4),1,'rgba(164,185,152,.12)');
      }
    }else{
      for(var y0=0;y0<bh;y0+=20)for(var x0=0;x0<bw;x0+=40){
        rect(ax+x0,ay+y0,Math.min(39,bw-x0),Math.min(19,bh-y0),tones[(Math.floor(y0/20)+Math.floor(x0/40)+idx)%5]);
        if((x0+y0)%3===0){rect(ax+x0+3,ay+y0+4,7,1,'rgba(248,232,204,.10)');rect(ax+x0+7,ay+y0+6,15,1,'rgba(100,58,57,.15)');}
      }
    }
  }
  function rug(ax,ay,w,h,cl,ed){
    rect(ax+4,ay+5,w,h,'rgba(28,29,45,.30)');rect(ax,ay,w,h,ed);rect(ax+4,ay+4,w-8,h-8,cl);
    rect(ax+8,ay+8,w-16,2,'rgba(227,198,171,.21)');rect(ax+8,ay+h-10,w-16,2,'rgba(227,198,171,.21)');
    for(var i=ax+12;i<ax+w-9;i+=8){rect(i,ay+13,1,h-26,'rgba(20,25,44,.11)');}
  }
  function lamp(px,py,radius,style){m.lamps.push({x:px,y:py,r:radius,ph:R()*6.28,col:style||'white'});}
  rect(0,0,WORLD_W,WORLD_H,r.night);
  var q=0;
  for(var ry=0;ry<3;ry++)for(var rx=0;rx<4;rx++)floorRoom(18+rx*492,74+ry*430,488,425,q++);
  corridor(386,94);corridor(858,94);
  rect(729,72,104,WORLD_H-88,'rgba(121,127,132,.13)');
  rect(735,79,1,WORLD_H-108,'rgba(232,207,172,.26)');rect(828,79,1,WORLD_H-108,'rgba(232,207,172,.18)');
  rect(1405,72,92,WORLD_H-88,'rgba(121,127,132,.14)');
  rect(1412,78,1,WORLD_H-108,'rgba(226,207,172,.29)');rect(1489,78,1,WORLD_H-108,'rgba(226,207,172,.22)');
  for(var bx=12;bx<WORLD_W;bx+=120){rect(bx,0,106,18,r.shade);rect(bx,17,106,4,r.wall);}
  rect(0,0,12,WORLD_H,'#272a3d');rect(WORLD_W-12,0,12,WORLD_H,'#282c40');
  rect(12,WORLD_H-13,WORLD_W-25,4,r.trim);
  // Fixtures along classroom boundaries. The open lanes (codes 01, 02, 03) are navigable.
  for(var wx=140;wx<WORLD_W-140;wx+=370)pane(wx,35,94,33,is==='lib');
  for(var pc=0;pc<12;pc++){
    if(pc%4===1){rect(36+pc*160,81,68,3,'#a89585');rect(36+pc*160,85,52,2,r.wall);}
    if(pc%3===0)sign(53+pc*154,52,105,r.rooms[pc%r.rooms.length],'ZONE '+String(pc+1).padStart(2,'0'));
  }
  // Path markings and architectural silhouettes, free gaps between partitions.
  for(var l=0;l<3;l++){
    var yy=[349,817,1266][l];
    [102,500,1130,1640].forEach(function(k,i){wall(k,yy+(i%2)*9,122+(i%3)*20,24);});
    for(var v=0;v<7;v++){var cx=48+v*294;
      if(v%2===l%2)put('plant8',cx,yy+65,v);
      else if(is==='teach')put('water8',cx+41,yy+68,v);
      else if(is==='lib')put('notice8',cx+30,yy+60,v);
      else put('waste8',cx+8,yy+92,v);
    }
  }
  for(var s=0;s<8;s++){
    var lp=126+s*234;lamp(lp,432,88,'white');lamp(lp+18,912,84,'white');
    m.fixtures.push({type:is==='teach'?'fan':is==='lib'?'page':'steam',x:lp+91,y:570+(s%3)*149});
  }
  if(is==='teach'){
    [128,393,915,1212,1561,1800].forEach(function(a,k){
      [108,523,984].forEach(function(y,rr){
        var v=(k+rr)%3;
        put('blackboard8',a-45,y-24,v);put('dais8',a-26,y+32,v);
        for(var v0=0;v0<2;v0++)for(var h=0;h<3;h++){
          var xx=a+(h-1)*63+(rr%2)*8,yy=y+108+v0*63+((k%2)*4);
          if((xx>935&&xx<1085&&yy>625&&yy<785)||(h===1&&v0===0&&k%2===1))continue;
          put('desk8',xx,yy,(h+v0+k)%3);
          put('seat8',xx+15,yy+33,1);
        }
        pane(a+35,y+51,61,28,rr===2);lamp(a+40,y+135,104,'gold');
        if(k%2===0)put('notice8',a+105,y+62,1);
      });
    });
    put('stair8',59,718,1);put('stair8',1782,1179,0);
    put('notice8',842,590,0);put('timetable8',1090,596,0);
    put('desk8',1100,646,0);put('seat8',1113,675,0);put('desk8',863,733,1);
    put('locker8',1125,718,2);put('waste8',905,822,0);put('water8',847,685,0);
    rug(915,667,172,107,'#62556b','#706177');sign(949,639,107,'教室 · A108','NIGHT STUDY');
    m.spots.push({x:1007,y:724,r:66,label:'复习区',effect:'focus'});
    m.fixtures.push({x:1000,y:620,type:'fan'});m.fixtures.push({x:1075,y:744,type:'flash'});
  }else if(is==='lib'){
    for(var u=0;u<6;u++){
      var ax=85+u*325,y1=145;
      put('deskLib8',ax,y1-45,u);
      [249,524,647,1002,1122].forEach(function(yy,k){
        if(ax>920&&ax<1100&&yy===647)return;
        put('stacks8',ax,yy,k+u);put('stacks8',ax+100,yy+12,k+u+1);
        if((k+u)%2===0)put('press8',ax+195,yy+25,u);
      });
      [216,712,1040].forEach(function(yy,k){
        var vx=ax+95;if(vx>920&&vx<1120&&yy===712)return;
        rug(vx-20,yy-29,137,80,'#4a646c','#577b80');put('table8',vx,yy,k);
      });
      if(u%2===0)put('plant8',ax+162,820,u);
    }
    rug(888,632,220,164,'#4a6670','#698583');
    put('table8',850,653,0);put('table8',1057,668,1);put('stacks8',1069,593,4);
    sign(944,602,112,'禁书自习角','SECRET STUDY');
    m.spots.push({x:987,y:724,r:60,label:'静读台',effect:'read'});
    lamp(992,675,124,'gold');m.fixtures.push({type:'page',x:969,y:696});
  }else{
    for(var r0=0;r0<9;r0++){
      var x0=57+r0*215;
      put('counter8',x0,110,r0);put('pots8',x0+113,196,r0);put('queue8',x0+40,286,r0);
      if(r0%2===0)put('vend8',x0+156,248,r0);
      for(var h=0;h<3;h++){
        var yy=509+h*115+(r0%3)*12;
        if(x0>930&&x0<1055&&h>0)continue;
        put('diner8',x0+48,yy,r0+h);
        if(h===1&&r0%2===0)m.fixtures.push({type:'steam',x:x0+117,y:yy+22});
      }
      put('diner8',x0+20,1017,r0+4);put('diner8',x0+96,1118,r0);
      if(r0%3===0)put('pots8',x0+144,991,r0);
      lamp(x0+92,190,102,'gold');
    }
    put('counter8',912,540,0);put('vend8',861,568,0);put('diner8',839,727,0);put('diner8',1080,647,2);put('pots8',1113,754,1);
    sign(950,634,104,'小心地滑','WATCH YOUR STEP');
    m.spots.push({x:997,y:739,r:54,label:'餐厅湿区',effect:'slide'});
    E8floor(x,997,739,56,25,'#767177');E8floor(x,1003,737,34,14,'#838289');
    R8shine(x,987,733,29,r.feature);lamp(1004,678,119,'gold');
  }
  for(var doc=0;doc<190;doc++){
    var x1=30+Math.floor(R()*(WORLD_W-52)),y1=100+Math.floor(R()*(WORLD_H-131));
    if(doc%4===0){path([x1,y1,x1+7,y1-2,x1+9,y1+5,x1+1,y1+6],'rgba(202,177,157,.47)');rect(x1+2,y1+1,5,1,'rgba(240,210,179,.34)');}
    else {rect(x1,y1,4+Math.floor(R()*6),1,'rgba(19,25,39,.21)');rect(x1+2,y1+1,4,1,'rgba(220,184,165,.11)');}
  }
  for(var i=0;i<m.lamps.length;i++){
    var L=m.lamps[i],s0=Math.floor(L.r*.8),grad=x.createRadialGradient(L.x,L.y+20,1,L.x,L.y+20,s0);
    grad.addColorStop(0,r.light);grad.addColorStop(1,'rgba(0,0,0,0)');rect(L.x-s0,L.y+20-s0,s0*2,s0*2,grad);
  }
  for(var k=0;k<m.spots.length;k++){
    var spot=m.spots[k];x.beginPath();x.ellipse(spot.x,spot.y,spot.r,spot.r*.5,0,0,Math.PI*2);
    x.setLineDash([4,5]);x.strokeStyle=r.feature;x.globalAlpha=.55;x.stroke();x.globalAlpha=1;x.setLineDash([]);
  }
  m.props.sort(function(a,b){return a.base-b.base;});
  _mapCv[M.id]=c;return c;
}
function E8floor(x,cx,cy,rx,ry,color){
  x.fillStyle=color;for(var y=-ry;y<=ry;y++){var d=Math.round(rx*Math.sqrt(Math.max(0,1-y*y/(ry*ry))));x.fillRect(cx-d,cy+y,d*2,1);}
}
function R8shine(x,a,b,w,c){x.fillStyle=c;x.fillRect(a,b,w,1);x.fillRect(a+3,b+4,Math.round(w*.48),1);}
function drawBackground(){
  var m=mapCanvas(G.map);ctx.drawImage(m,Math.round(G.cam.x),Math.round(G.cam.y),W,H,0,0,W,H);
  var info=_mapMeta[G.map.id];var x=ctx,r=ROOM8[G.map.id];
  for(var i=0;i<info.lamps.length;i++){
    var l=info.lamps[i],ax=l.x-G.cam.x,ay=l.y-G.cam.y;
    if(ax<-l.r||ax>W+l.r||ay<-100||ay>H+100)continue;
    var q=(Math.sin(G.time*2.4+l.ph)+1)*.035;
    x.fillStyle=l.col==='gold'?'rgba(252,216,126,'+q+')':'rgba(165,204,242,'+q+')';
    x.beginPath();x.ellipse(ax,ay+18,l.r*.65,l.r*.38,0,0,6.283);x.fill();
  }
}
function drawForeground(){
  var info=_mapMeta[G.map.id];if(!info)return;
  for(var i=0;i<info.fixtures.length;i++){
    if(perf8.visual===1&&i%2===1)continue;
    var e=info.fixtures[i],x=e.x-G.cam.x,y=e.y-G.cam.y,t=G.time*2.1+i;
    if(x< -38||x>W+38||y< -50||y>H+50)continue;
    if(e.type==='fan'){
      var ax=Math.cos(t*1.8)*16,ay=Math.sin(t*1.8)*4;
      ctx.fillStyle='#383548';ctx.fillRect(x-1,y-13,2,12);
      ctx.lineWidth=3;ctx.strokeStyle='#a2a0a6';ctx.beginPath();
      ctx.moveTo(x-ax,y-ay);ctx.lineTo(x+ax,y+ay);
      ctx.moveTo(x-ax*.62,y+5+ay);ctx.lineTo(x+ax*.62,y-ay-5);ctx.stroke();
      ctx.fillStyle='#d8bfa8';ctx.fillRect(x-2,y-2,4,4);
    }else if(e.type==='steam'){
      for(var d=0;d<4;d++){var f=(t*.37+d*.22)%1;
        ctx.fillStyle='rgba(240,220,203,'+((1-f)*.22)+')';ctx.fillRect(x-6+Math.sin(t+d)*8,y-f*33,4+f*5,1+Math.round(f*3));}
    }else if(e.type==='page'){
      var off=Math.round(Math.sin(t*.55)*11);ctx.fillStyle='rgba(211,218,194,.6)';ctx.fillRect(x+off,y+off/3,5,3);
    }else{
      ctx.fillStyle=Math.sin(t)>.72?'#ece2bbaa':'#c9c6a888';ctx.fillRect(x-15,y-10,31,3);
      ctx.fillStyle='#514c62';ctx.fillRect(x-18,y-13,36,3);
    }
  }
}
function drawColorGrade(){
  if(!(G.darkT>0))return;
  var p=G.player,g=ctx.createRadialGradient(p.x-G.cam.x,p.y-G.cam.y,36,p.x-G.cam.x,p.y-G.cam.y,Math.min(W,H)*.72);
  g.addColorStop(0,'rgba(12,17,35,0)');g.addColorStop(1,'rgba(12,17,35,.82)');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
}
function ambientFx(dt){
  var m=_mapMeta[G.map.id],p=G.player;if(!m)return;
  // Location mechanics: always display the actual buff. No health damage from décor.
  var spot=null,was=G.roomEffect;
  for(var i=0;i<m.spots.length;i++){
    var b=m.spots[i];if(dist2(p.x,p.y,b.x,b.y)<b.r*b.r){spot=b;break;}
  }
  G.roomEffect=spot?spot.effect:null;
  G.roomSpeed=spot&&spot.effect==='slide'?1.16:1;
  G.roomXP=spot&&spot.effect==='read'?1.18:1;
  G.roomMagnet=spot&&spot.effect==='focus'?1.20:1;
  if(spot&&was!==spot.effect&&!(G.time<(G.lastRoomTip||0))){
    var so={slide:'餐厅湿区 · 移速 +16%',read:'静读台 · 拾取经验 +18%',focus:'复习区 · 拾取范围 +20%'}[spot.effect];
    G.lastRoomTip=G.time+10;if(!G.banner||G.banner.life<.25)banner(so,'#f4cf8e');
  }
  if(p.moving&&Math.random()<dt*11&&G.parts.length<220){
    G.parts.push({x:p.x-6*p.face,y:p.y+8,vx:-p.face*18,vy:3,life:.28,max:.28,color:'#baaf9a',size:1});
  }
}
