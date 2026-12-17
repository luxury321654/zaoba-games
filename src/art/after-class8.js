/* Art pass: sunset / early morning light, baked murals, structural focal points.
   Lighting stays beneath combat. Windows and boards are decorative and never
   create an invisible collider; main furniture uses its measured footprints. */
var CLASS_PALETTE8={
  ink:'#1a223b',indigo:'#252e49',mid:'#343650',slate:'#47405a',pink:'#74607a',
  oak:'#674b50',oakLight:'#885e58',brass:'#bd8066',honey:'#feb870',glow:'#ffda95',
  aqua:'#23666a',sage:'#33827f',bright:'#5b9c8e',ivy:'#194650'
};
var paintedClass8={};
var artWindow8=new Image();
artWindow8.onload=function(){
  // If a fast click has already visited the stage, swap only its static cache.
  // Every geometric anchor is rebuilt identically; combat state is untouched.
  var menuDoc=document.getElementById('menu');if(menuDoc)menuDoc.dataset.windowArt8='decoded';
  Object.keys(paintedClass8).filter(function(k){return k.indexOf('pane-')===0;}).forEach(function(k){delete paintedClass8[k];});
  if(typeof _mapCv!=='undefined')delete _mapCv.teach;
};
artWindow8.src='data:image/png;base64,{{asset:media/after-class-window.png}}';
function drawAtlasClass8(g,id,x,y,w,h){
  if(id!==0||w<200||!artWindow8.complete||!artWindow8.naturalWidth)return;
  g.imageSmoothingEnabled=false;
  g.drawImage(artWindow8,x+2,y+2,w-4,h-2);
}
function classFill8(x,X,Y,w,h,f){x.fillStyle=f;x.fillRect(X,Y,w,h);}
function classPoly8(x,p,f){
  x.beginPath();x.moveTo(p[0],p[1]);for(var i=2;i<p.length;i+=2)x.lineTo(p[i],p[i+1]);x.closePath();x.fillStyle=f;x.fill();
}
function classFloor8(x,X,Y,w,h,i){
  var random=mkRnd(123455+i*3031),row=0,tones=['#3f3a51','#403b54','#443d55','#453f57','#473e54','#413b50'];
  classFill8(x,X,Y,w,h,'#363449');
  for(var yy=Y;yy<Y+h;yy+=12,row++){
    var sx=X-((row*37+i*19)%72);
    for(var xx=sx;xx<X+w;xx+=72){
      var left=Math.max(X,xx),right=Math.min(X+w,xx+71),ww=right-left;
      if(ww<1)continue;
      classFill8(x,left,yy,ww,Math.min(11,Y+h-yy),tones[Math.floor(random()*tones.length)]);
      if(ww>14&&yy+8<Y+h){
        classFill8(x,left+2,yy+1,ww-4,1,'#ad788c22');
        if(random()<.69)classFill8(x,left+5,yy+5,5+Math.floor(random()*13),1,'#7a5a6c55');
        if(random()<.38)classFill8(x,right-12,yy+8,8,1,'#26283c96');
        if(random()<.15){classFill8(x,left+6,yy+8,1,2,'#b4837850');classFill8(x,left+9,yy+8,1,1,'#d69d8750');}
      }
    }
  }
}
function classHall8(x,y,h){
  var X=20,W=WORLD_W-40;
  classFill8(x,X,y,W,h,'#242843');
  for(var py=0;py<h-4;py+=18)for(var px=0;px<W;px+=46){
    var tone=(Math.floor(px/46)+Math.floor(py/18)+(y>500?2:0))%5;
    classFill8(x,X+px,y+py+2,Math.min(W-px,45),Math.min(h-py-3,16),['#2a3454','#2b3555','#303a59','#2c3555','#343a59'][tone]);
    if(tone===2)classFill8(x,X+px+3,y+py+5,Math.min(W-px-3,17),1,'#879abc23');
  }
  classFill8(x,X,y,W,4,'#1a2137');classFill8(x,X,y+5,W,1,'#667186');classFill8(x,X,y+h-5,W,1,'#65758c');
  for(var j=61;j<WORLD_W-38;j+=163){
    classFill8(x,j,y+12,32,1,'#5e6f88');classFill8(x,j,y+h-13,20,1,'#525e77');
    if(j%3===1){classFill8(x,j-6,y+9,2,5,'#94a5a1');classFill8(x,j-10,y+10,3,2,'#94a5a1');}
  }
}
function classWindow8(x,X,Y,w,h,night){
  var v=CLASS_PALETTE8,key='pane-'+w+'x'+h+'-'+!!night,cache=paintedClass8[key];
  if(!cache){
    var c=mkCanvas(w+12,h+13),g=c.getContext('2d');g.imageSmoothingEnabled=false;
    var a=5,b=4,sky=night?['#392f55','#64516e','#a15c70','#fda67d']:['#51466b','#a15f79','#ef8a73','#ffc17d','#ffdc85'];
    classFill8(g,1,5,w+10,h+8,'#171e37');classFill8(g,3,3,w+6,h+7,'#714b51');
    classFill8(g,a,b,w,h,v.ink);
    for(var i=0;i<sky.length;i++){
      var d=Math.floor((h-7)*i/sky.length),D=Math.floor((h-7)*(i+1)/sky.length);
      classFill8(g,a+2,b+3+d,w-4,D-d+1,sky[i]);
    }
    var sunX=Math.floor(w*.65)+a,sunY=b+Math.round(h*.49),rr=Math.max(6,Math.floor(h*.24));
    for(var k=-rr;k<=rr;k++){var q=Math.floor(Math.sqrt(rr*rr-k*k));classFill8(g,sunX-q,sunY+k,q*2+1,1,k>rr*.38?'#ffe39a':'#fff0a9');}
    classPoly8(g,[a+1,b+h-4,a+1,b+h*.63,a+w*.12,b+h*.52,a+w*.18,b+h*.77,a+w*.25,b+h*.66,a+w*.34,b+h*.77,a+w*.42,b+h*.62,a+w*.49,b+h*.68,a+w*.56,b+h*.82,a+w*.67,b+h*.75,a+w*.76,b+h*.78,a+w*.9,b+h*.63,a+w*.985,b+h*.52,a+w-2,b+h-4],'#704e69');
    classPoly8(g,[a+1,b+h-3,a+1,b+h*.78,a+w*.09,b+h*.71,a+w*.10,b+h*.52,a+w*.16,b+h*.62,a+w*.20,b+h*.53,a+w*.25,b+h*.83,a+w*.32,b+h*.7,a+w*.39,b+h*.82,a+w*.47,b+h*.75,a+w*.59,b+h*.91,a+w*.68,b+h*.82,a+w*.77,b+h*.79,a+w*.84,b+h*.71,a+w*.87,b+h*.58,a+w*.95,b+h*.66,a+w-2,b+h*.70,a+w-2,b+h-3],'#344057');
    classFill8(g,a+w*.108,b+h*.63,1,h*.34,'#2c354e');classFill8(g,a+w*.855,b+h*.56,1,h*.44,'#212d4b');
    for(var j=1;j<=3;j++){classFill8(g,Math.floor(a+w*j/4)-1,b+1,4,h-2,v.ink);classFill8(g,Math.floor(a+w*j/4)-1,b+3,1,h-5,'#dea175');}
    classFill8(g,a+1,Math.floor(b+h*.48),w-2,2,v.ink);classFill8(g,a+2,Math.floor(b+h*.48),w-3,1,'#b4776b');
    classFill8(g,a-3,b+h-1,w+6,3,'#b98068');classFill8(g,a-1,b+h+2,w+2,2,'#2a293f');
    classFill8(g,a-2,b-1,w+4,2,v.brass);
    if(typeof drawAtlasClass8==='function')drawAtlasClass8(g,0,0,0,c.width,c.height);
    cache=paintedClass8[key]=c;
  }
  x.drawImage(cache,X-5,Y-3);
}
function classShaft8(x,X,Y,w,reach,dir){
  var a=X,b=Y,d=dir||1;
  var light=x.createLinearGradient(0,b,0,b+reach);
  light.addColorStop(0,'#ffd19b65');light.addColorStop(.34,'#fca36946');light.addColorStop(1,'#f3935b00');
  classPoly8(x,[a,b,a+w,b,a+w+d*reach*.67+35,b+reach,a+d*reach*.67-46,b+reach],light);
  for(var i=0;i<4;i++){
    var X0=a+w*(i+.14)/4,W0=w*.167;
    var wash=x.createLinearGradient(0,b+4,0,b+reach);
    wash.addColorStop(0,'#ffdc9e45');wash.addColorStop(.54,'#ffc18b25');wash.addColorStop(1,'#ffbe7800');
    classPoly8(x,[X0,b,X0+W0,b,X0+W0+d*reach*.76+8,b+reach-6,X0+d*reach*.76-12,b+reach-6],wash);
  }
}
function classPanel8(x,a,b,w,h,p){
  var col=CLASS_PALETTE8;classFill8(x,a+5,b+5,w,h,'#171d35ac');
  classFill8(x,a,b,w,h,col.ink);classFill8(x,a+2,b+2,w-4,h-4,p||col.indigo);
  classFill8(x,a+3,b+3,w-6,1,col.brass);classFill8(x,a+3,b+h-4,w-6,1,'#302946');
  classFill8(x,a+3,b+4,1,h-8,'#a8817e');
}
function classElevate8(x,m,put){
  var v=CLASS_PALETTE8;
  // The signature A108 frame runs over an already-open classroom. Its floor
  // artwork doesn't block the room or add a false border to the control area.
  var a=818,b=439,w=370,h=78;
  classFill8(x,a-5,b-13,w+25,h+36,'#1e2846');classFill8(x,a+2,b-11,w+9,1,'#6e7089');
  classFill8(x,a-2,b+h-5,w+18,10,'#282940');
  classFill8(x,a+4,b+h+4,w+3,2,'#9d6565');
  classFill8(x,a+5,b+26,12,h-14,'#504659');
  classFill8(x,a+w-9,b+26,12,h-14,'#50485e');
  classWindow8(x,a+22,b-6,332,69,false);
  var windowWall={x:a+14,y:b-5,w:w-21,h:78};m.solids.push(windowWall);gridPut8(m.grid,windowWall);
  classPanel8(x,1116,530,45,31,'#804d5b');
  roomText8(x,'07:59',1138,547,11,'#ffe0a4');
  roomText8(x,'早八倒计时',1138,557,6,'#f9cbac');
  classShaft8(x,a+33,b+65,110,245,1);
  classShaft8(x,a+244,b+65,99,180,1);
  classFill8(x,823,532,6,270,'#272b42');
  classFill8(x,830,554,1,230,'#88616b');
  classFill8(x,1175,532,6,278,'#272b42');
  classFill8(x,1171,539,1,257,'#9c6c75');
  for(var i=0;i<9;i++){
    var xx=866+i*31,yy=630+(i%3)*43;classFill8(x,xx,yy,5,1,'#c095855a');
    if(i===3||i===6)classFill8(x,xx+2,yy+2,2,1,'#d8aa9396');
  }
  classPanel8(x,958,624,95,23,'#253b4f');
  roomText8(x,'夜读教室 · A108',1005,636,10,'#ffe4b3');roomText8(x,'NIGHT STUDY',1005,643,5,'#afbac7');
  classFill8(x,971,671,58,1,'#c2866b');
  classFill8(x,993,669,13,2,'#ac7471');
  classFill8(x,928,820,156,3,'#362f47');
  classFill8(x,932,818,148,1,'#6b5370');
  for(var j=0;j<6;j++){classFill8(x,944+j*20,826,12,2,(j%2)?'#64475e':'#a16a69');}
  m.fixtures.push({x:931,y:518,type:'class-motes'},{x:1094,y:565,type:'class-motes'});
  m.fixtures.push({x:1008,y:612,type:'class-fan'});
}
function classDust8(ctx,e,x,y,t){
  for(var i=0;i<5;i++){var ph=(t*.18+i*.19)%1,qx=Math.round(x+18+i*14+Math.sin(ph*4+i)*11+ph*39),qy=Math.round(y+ph*139+i*13);
    ctx.fillStyle=i%2?'#ffe0a978':'#fff0cdb5';ctx.fillRect(qx,qy,i===3?2:1,1);}
}
function classLayer8(x,px,py,w,h,cc){
  x.fillStyle=cc;x.fillRect(px,py,w,h);
}
