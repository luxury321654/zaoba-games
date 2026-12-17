/* Native-resolution, hand-authored pixel painter. Integer scanlines, no resampled outlines. */
var ARC_INK='#10172d', ARC_NAVY='#182648', ARC_WHITE='#fff5d9', ARC_GOLD='#ffcc4c';
function arcArt(size){
  var p=Pix(size,size),g=p.g;
  g.imageSmoothingEnabled=false;
  p.P=function(pts,fill){
    g.fillStyle=fill;
    var min=Infinity,max=-Infinity,n=pts.length/2;
    for(var i=0;i<n;i++){min=Math.min(min,pts[i*2+1]);max=Math.max(max,pts[i*2+1]);}
    for(var y=min;y<max;y++){
      var hit=[],t=y+.5;
      for(var a=0,b=n-1;a<n;b=a++){
        var ay=pts[a*2+1],by=pts[b*2+1],ax=pts[a*2],bx=pts[b*2];
        if((ay>t)!==(by>t))hit.push(ax+(t-ay)*(bx-ax)/(by-ay));
      }
      hit.sort(function(x,y){return x-y;});
      for(var k=0;k+1<hit.length;k+=2){
        var l=Math.ceil(hit[k]-.5),r=Math.ceil(hit[k+1]-.5);
        if(r>l)g.fillRect(l,y,r-l,1);
      }
    }
    return p;
  };
  p.E=function(cx,cy,rx,ry,color){
    for(var y=-ry;y<=ry;y++){var n=Math.round(rx*Math.sqrt(Math.max(0,1-y*y/(ry*ry))));p.R(cx-n,cy+y,2*n+1,1,color);}
    return p;
  };
  p.S=function(a,b,x,y,w,c){for(var i=0;i<w;i++)p.L(a+i,b,x+i,y,c);return p;};
  return p;
}
var arcColorCache={};
function shade8(hex,offset){
  var key=hex+':'+offset,a=arcColorCache[key];if(a)return a;
  var c=hexRgb(hex);return arcColorCache[key]='#'+c.map(function(v,i){return clamp(v+offset-(i===0?0:i===1?Math.round(offset*.1):Math.round(offset*.17)),0,255).toString(16).padStart(2,'0');}).join('');
}
function flash8(p,x,y,k,a,b){
  p.R(x-k,y,2*k+1,1,a).R(x,y-k,1,2*k+1,a).R(x-1,y-1,3,3,b)
   .D(x-k-2,y,a).D(x+k+2,y,a).D(x,y-k-2,a).D(x,y+k+2,a);
}
function ring8(p,x,y,rx,ry,color){
  for(var i=0;i<56;i++){var a=i/56*Math.PI*2;p.D(Math.round(x+Math.cos(a)*rx),Math.round(y+Math.sin(a)*ry),color);}
}
var HERO_CADENCE={idle:6,walk:8,attack:6,hurt:4,cast:8,level:8,dead:8,win:8,awake:12};
var CAST8={
  juan:     {shape:'sprinter', head:'band',    bag:'satchel', motto:'破题', key:'pen',   bright:'#ffe373', trim:'#f3f6f4', shift:0,w:1},
  sport:    {shape:'runner',   head:'buzz',    bag:'towel',   motto:'起跑', key:'ball',  bright:'#ff9f48', trim:'#ffebdd', shift:1,w:-1},
  rich:     {shape:'hood',     head:'visor',   bag:'square',  motto:'派发', key:'cash',  bright:'#ceafff', trim:'#fbddff', shift:1,w:1},
  xueba:    {shape:'robe',     head:'grad',    bag:'books',   motto:'满分', key:'scroll',bright:'#ffcb6b', trim:'#efdbb4', shift:0,w:1},
  cike:     {shape:'cloak',    head:'owl',     bag:'cape',    motto:'潜行', key:'blade', bright:'#ce93ff', trim:'#e4d6fc', shift:1,w:-2},
  yangsheng:{shape:'apron',    head:'bun',     bag:'flask',   motto:'养气', key:'tea',   bright:'#c3ef95', trim:'#f0f4c5', shift:-1,w:2},
  caishen:  {shape:'robe',     head:'opera',   bag:'knot',    motto:'好运', key:'ingot', bright:'#ffd54c', trim:'#ffe599', shift:2,w:4},
  tiebi:    {shape:'armor',    head:'cap',     bag:'radio',   motto:'护校', key:'shield',bright:'#abdcef', trim:'#d7e8e4', shift:0,w:5},
  banzhang: {shape:'jacket',   head:'sweep',   bag:'books',   motto:'点名', key:'board', bright:'#ffc778', trim:'#f8eadb', shift:0,w:0},
  xuejie:   {shape:'hood',     head:'pony',    bag:'case',    motto:'聚光', key:'prism', bright:'#ff99ca', trim:'#f8deeb', shift:0,w:-2},
  dongmian: {shape:'parka',    head:'nightcap',bag:'pillow',  motto:'冬眠', key:'ice',   bright:'#a6ecff', trim:'#ebf8fc', shift:1,w:3},
  liandan:  {shape:'lab',      head:'goggle',  bag:'vials',   motto:'炼金', key:'vial',  bright:'#76f3b1', trim:'#e2f7f3', shift:1,w:0}
};
function propHero8(p,tag,x,y,f,c){
  var s=ARC_INK,w=ARC_WHITE,g=ARC_GOLD,j='#e57337',a=c.bright;
  var P=p.P,R=p.R,C=p.C,D=p.D,L=p.L;
  if(tag==='pen'){
    P([x-10,y+9,x-6,y+12,x+12,y-12,x+15,y-20,x+7,y-17],s)
      .P([x-7,y+7,x-5,y+10,x+10,y-11,x+9,y-15],g)
      .L(x-5,y+7,x+8,y-13,w).L(x-4,y+7,x+11,y-13,j)
      .P([x+8,y-15,x+11,y-12,x+14,y-18],w).D(x+13,y-18,s)
      .R(x-9,y+8,4,3,'#f57f8e').L(x-7,y+7,x-4,y+9,'#d4eaf6');
  } else if(tag==='ball'){
    C(x,y,9,s).C(x,y,8,'#b75536').E(x-1,y-1,6,7,'#f98e48').P([x-6,y-4,x-2,y-6,x+1,y-4,x-3,y-2],g)
     .L(x-7,y+4,x+7,y-3,s).L(x-2,y-8,x+3,y+7,s).L(x-7,y-2,x+7,y+4,'#854140').D(x-4,y-5,w);
  } else if(tag==='cash'||tag==='ingot'){
    if(tag==='cash')P([x-9,y-5,x+5,y-9,x+11,y-2,x+8,y+5,x-7,y+7],s)
    .P([x-8,y-4,x+5,y-8,x+9,y-2,x+6,y+4,x-7,y+6],'#80dabb').R(x-6,y-2,14,3,'#e3f1c7').R(x-2,y-3,4,6,'#f3ba58').D(x+4,y,w);
    else P([x-11,y-5,x-6,y-6,x-2,y-1,x+4,y-1,x+8,y-6,x+12,y-5,x+10,y+3,x+4,y+7,x-5,y+7,x-10,y+3],s)
    .P([x-9,y-4,x-6,y-4,x-2,y+1,x+5,y+1,x+9,y-4,x+10,y-4,x+8,y+3,x+3,y+5,x-5,y+5],g)
    .L(x-8,y-3,x-4,y+1,w).L(x-4,y+3,x+7,y+3,j).D(x+2,y-1,w);
  } else if(tag==='scroll'||tag==='board'){
    P([x-8,y-9,x+7,y-10,x+9,y+9,x-7,y+11],s).R(x-6,y-7,13,15,tag==='board'?'#bd8053':g)
     .R(x-4,y-6,9,12,w).R(x-2,y-4,5,1,'#b88b73').R(x-2,y-2,6,1,'#8a7994')
     .R(x-1,y+2,5,1,'#b88b73').L(x+2,y+3,x+5,y,w);
    if(tag==='scroll')R(x-8,y-7,3,15,'#daa451').R(x+5,y-10,3,16,'#b6743c').R(x-2,y+2,4,4,'#ed5564');
    else R(x-1,y-9,5,3,'#ccc6b4').D(x+4,y+1,'#e6504c');
  } else if(tag==='blade'){
    P([x-11,y+3,x-2,y-3,x,y-12,x+12,y-3,x+2,y-1,x+2,y+10,x-3,y+4],s)
     .P([x-8,y+2,x-1,y-2,x,y-9,x+9,y-3,x+1,y-2,x+1,y+7,x-2,y+2],'#364c7e').L(x-7,y+2,x+6,y-4,a).D(x,y,w);
  } else if(tag==='tea'||tag==='ice'){
    if(tag==='tea')R(x-5,y-10,10,21,s).R(x-4,y-11,8,3,'#bfcfc3').R(x-4,y-7,8,15,'#b7ef98').R(x+1,y-6,3,13,'#599f90')
    .R(x-4,y-2,8,5,'#fbf3c3').D(x-2,y-6,w).D(x+2,y+4,'#eff5b2');
    else P([x-7,y+3,x-6,y-6,x,y-14,x+6,y-5,x+7,y+5,x,y+10],s)
    .P([x-5,y+3,x-5,y-6,x,y-11,x+5,y-4,x+5,y+4,x,y+8],'#5894c3').P([x-5,y+1,x-4,y-6,x,y-11,x+2,y+2,x,y+6],'#b7f9ff').D(x,y-7,w);
  } else if(tag==='shield'){
    P([x-11,y-11,x+11,y-11,x+12,y+1,x+8,y+7,x,y+12,x-7,y+7,x-11,y+2],s)
    .P([x-9,y-9,x+9,y-9,x+10,y+1,x+6,y+6,x,y+9,x-6,y+6,x-9,y+1],'#72a0bc')
    .P([x-7,y-7,x+7,y-7,x+7,y+2,x,y+7,x-7,y+2],'#2d547d').R(x-1,y-7,2,13,w).R(x-5,y-3,10,2,'#e1ab4e').D(x-8,y-8,w);
  } else if(tag==='prism'){
    P([x-11,y,x,y-10,x+11,y,x,y+10],s).P([x-8,y,x,y-8,x+8,y,x,y+8],'#e97cc9')
    .P([x-8,y,x,y-8,x+2,y,x,y+8],'#f5c7ef').L(x-7,y,x+7,y,'#ffe5fe').D(x,y,w);
  } else if(tag==='vial'){
    R(x-3,y-11,7,8,s).C(x,y+3,7,s).R(x-2,y-10,5,8,'#b7ddd9').C(x,y+2,6,'#8cccc3')
    .P([x-6,y+2,x-3,y,x+3,y+2,x+5,y+1,x+5,y+6,x,y+8,x-4,y+6],'#57d594')
    .R(x-4,y-12,8,3,'#ab8b83').D(x-3,y+3,w).D(x+2,y+5,'#82f3c8').D(x+3,y+2,w).D(x+2,y-5,w);
  }
}
