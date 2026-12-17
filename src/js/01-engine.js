
(function(){
'use strict';
var $=function(id){return document.getElementById(id);};
var W=480,H=270,WORLD_W=2000,WORLD_H=1400;
var cv=$('game'),ctx=cv.getContext('2d');
ctx.imageSmoothingEnabled=false;
// 根据舞台实际宽高比设置逻辑分辨率：竖屏手机显示更多纵向视野，横屏保持 16:9 风格
function applyViewport(){
  var pw=cv.parentElement.clientWidth, ph=cv.parentElement.clientHeight;
  var ar=(pw&&ph)?pw/ph:16/9;
  if(ar>=1){ H=Math.max(270,Math.round(420/ar)); W=Math.round(H*ar); }
  else { W=300; H=Math.round(W/ar); }
  cv.width=W; cv.height=H;
  ctx.imageSmoothingEnabled=false;
  if(G&&G.cam){G.cam.x=clamp(G.player.x-W/2,0,Math.max(0,WORLD_W-W));G.cam.y=clamp(G.player.y-H/2,0,Math.max(0,WORLD_H-H));}
}
var __vpT=null;
window.addEventListener('resize',function(){clearTimeout(__vpT);__vpT=setTimeout(applyViewport,120);});
window.addEventListener('orientationchange',function(){setTimeout(applyViewport,250);});
applyViewport();

/* ============ 音效 ============ */
var AC=null,muted=false;
try{muted=localStorage.getItem('zaoba_cheat_muted_v1')==='1';}catch(e){}
function saveMuted(){try{localStorage.setItem('zaoba_cheat_muted_v1',muted?'1':'0');}catch(e){}}
function beep(f,d,t,v){
  if(muted)return;
  try{
    if(!AC)AC=new (window.AudioContext||window.webkitAudioContext)();
    if(AC.state==='suspended')AC.resume();
    var o=AC.createOscillator(),g=AC.createGain();
    o.type=t||'square';o.frequency.value=f;g.gain.value=v||0.03;
    o.connect(g);g.connect(AC.destination);o.start();
    g.gain.exponentialRampToValueAtTime(0.0001,AC.currentTime+d);
    o.stop(AC.currentTime+d);
  }catch(e){}
}
function clamp(v,a,b){return v<a?a:(v>b?b:v);}
function dist2(ax,ay,bx,by){var dx=ax-bx,dy=ay-by;return dx*dx+dy*dy;}
function shuffle(a){for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t;}return a;}
function fmtTime(s){s=Math.max(0,Math.floor(s));var m=Math.floor(s/60),ss=s%60;return (m<10?'0':'')+m+':'+(ss<10?'0':'')+ss;}
function pick(a){return a[Math.floor(Math.random()*a.length)];}

/* =====================================================================
 * V4 像素美术引擎：图标 / 角色 / 怪物 / 场景共用一套绘制与描边规范
 * 规范：逻辑网格 16x16（角色 16x20，BOSS 32x32），自动 1px 深色描边，
 *       统一品牌色板，缩放使用最近邻，保证轮廓清晰、风格一致。
 * ===================================================================== */
var PAL={gold:'#ffd84d',amber:'#ff9a3d',red:'#ff5d6c',pink:'#ff8fb3',cyan:'#6ee7f0',blue:'#6ea8fe',
  purple:'#c77dff',green:'#5ee08a',white:'#f4f1ff',steel:'#c9d2e8',dark:'#3a3360',brown:'#8a5a2b',
  ink:'#141026',deep:'#2a2350',navy:'#1b1830'};
function mkCanvas(w,h){var c=document.createElement('canvas');c.width=w;c.height=h;var g=c.getContext('2d');g.imageSmoothingEnabled=false;return c;}
function hexRgb(h){return [parseInt(h.substr(1,2),16),parseInt(h.substr(3,2),16),parseInt(h.substr(5,2),16)];}
/* 自动描边：透明像素只要四邻有内容就填描边色，保证每个素材轮廓清晰统一 */
function pxOutline(src,col){
  var w=src.width,h=src.height,sd=src.getContext('2d').getImageData(0,0,w,h).data;
  var out=mkCanvas(w,h),og=out.getContext('2d'),od=og.createImageData(w,h),o=od.data,rgb=hexRgb(col||PAL.ink);
  function op(x,y){return x>=0&&y>=0&&x<w&&y<h&&sd[(y*w+x)*4+3]>0;}
  for(var y=0;y<h;y++)for(var x=0;x<w;x++){
    var i=(y*w+x)*4;
    if(sd[i+3]>0){o[i]=sd[i];o[i+1]=sd[i+1];o[i+2]=sd[i+2];o[i+3]=255;}
    else if(op(x-1,y)||op(x+1,y)||op(x,y-1)||op(x,y+1)){o[i]=rgb[0];o[i+1]=rgb[1];o[i+2]=rgb[2];o[i+3]=255;}
  }
  og.putImageData(od,0,0);return out;
}
/* 像素绘制助手：R 矩形 / D 单点 / C 实心圆 / O 圆环 / L 直线 / X 擦除 */
function Pix(w,h){
  var c=mkCanvas(w,h),g=c.getContext('2d'),api={c:c,g:g,w:w,h:h};
  api.R=function(x,y,ww,hh,col){g.fillStyle=col;g.fillRect(x,y,ww,hh);return api;};
  api.D=function(x,y,col){g.fillStyle=col;g.fillRect(x,y,1,1);return api;};
  api.X=function(x,y,ww,hh){g.clearRect(x,y,ww,hh);return api;};
  api.C=function(cx,cy,r,col){g.fillStyle=col;for(var y=-r;y<=r;y++)for(var x=-r;x<=r;x++)if(x*x+y*y<=r*r+r*.4)g.fillRect(cx+x,cy+y,1,1);return api;};
  api.O=function(cx,cy,r,col){api.C(cx,cy,r,col);g.globalCompositeOperation='destination-out';api.C(cx,cy,r-1,'#000');g.globalCompositeOperation='source-over';return api;};
  api.L=function(x0,y0,x1,y1,col){g.fillStyle=col;var dx=Math.abs(x1-x0),dy=Math.abs(y1-y0),sx=x0<x1?1:-1,sy=y0<y1?1:-1,err=dx-dy;
    for(var n=0;n<64;n++){g.fillRect(x0,y0,1,1);if(x0===x1&&y0===y1)break;var e2=2*err;if(e2>-dy){err-=dy;x0+=sx;}if(e2<dx){err+=dx;y0+=sy;}}return api;};
  return api;
}

/* ============ 图标库：24 武器 + 8 超武 + 30 技能 + 祝福 + UI ============ */
var ICONS={};
function defIcon(key,fn){ICONS[key]=fn;}
var _iconURL={};
function iconCanvas(key){
  var fn=ICONS[key]||ICONS._dot,p=Pix(16,16);
  fn(p);
  return pxOutline(p.c,PAL.ink);
}
function iconURL(key){
  if(_iconURL[key])return _iconURL[key];
  var u=iconCanvas(key).toDataURL('image/png');
  _iconURL[key]=u;return u;
}
/* Compatibility map: legacy glyph IDs use local pixel icons. */
var EMOJI_ICON={
 '\u{1F58A}':'pen','\u270F':'orbit','\u26A1':'bolt','\u{1F4D6}':'nova','\u{1F58B}':'ink','\u{1F5E1}':'dart',
 '\u{1F4B0}':'coin','\u{1F6E1}':'shield','\u{1F4CF}':'ruler','\u{1F534}':'laser','\u2744':'frost','\u{1F525}':'fire',
 '\u{1F527}':'turret','\u{1F6F8}':'drone','\u{1F4C5}':'storm','\u23F0':'alarm','\u{1F4E1}':'emp','\u{1F4A0}':'halo',
 '\u{1F4CE}':'staple','\u{1F9EA}':'beaker','\u{1F4FD}':'projector','\u{1F514}':'bell','\u{1F9F9}':'mopspin','\u{1F5A8}':'printer',
 '\u{1F31F}':'evo_pen','\u{1F300}':'evo_orbit','\u{1F329}':'evo_bolt','\u{1F4A5}':'evo_nova','\u{1F30A}':'evo_ink',
 '\u{1F916}':'evo_turret','\u{1F41D}':'evo_drone','\u{1F32A}':'evo_storm',
 '\u{1F4DD}':'dmg','\u{1F45F}':'speed','\u{1F9CB}':'hp','\u{1F375}':'regen','\u{1F50B}':'magnet','\u2615':'crit',
 '\u{1F4DA}':'xp','\u{1F4A5}':'critdmg','\u{1FA78}':'lifesteal','\u{1F300}':'area','\u{1F3AF}':'pierce',
 '\u{1F4A8}':'proj','\u{1F340}':'luck','\u{1F9E0}':'bigdmg','\u{1F5C2}':'bigxp','\u{1F4B0}':'coin',
 '\u{1F4AA}':'dmg','\u2764':'pickup','\u{1F4B0}':'coin','\u{1F6E1}':'armor',
 '\u{1F4CB}':'quest','\u{1F4C6}':'calendar','\u{1F381}':'gift','\u{1F3B0}':'chest','\u{1F3C6}':'trophy',
 '\u{1F3C5}':'rank','\u{1F4CA}':'stats','\u{1F455}':'skin','\u{1F393}':'credit','\u{1F3E0}':'home',
 '\u{1F4BE}':'save','\u{1F50A}':'sound','\u{1F507}':'mute','\u{1F4D6}':'help','\u{1F3B2}':'dice',
 '\u{1F9E9}':'codex','\u{1F512}':'lock','\u2713':'check','\u2705':'check','\u2B06':'up','\u{1F4E6}':'chest',
 '\u{1F3EB}':'map_teach','\u{1F4DA}':'map_lib','\u{1F35C}':'map_canteen','\u{1F3F2}':'map_teach',
 '\u{1F4A1}':'elem','\u{1F300}':'area','\u{1F4D8}':'elem','\u{1F506}':'elem','\u{1F9EA}':'beaker',
 '\u{1F392}':'chest','\u{1F4B0}':'coin','\u{1F4DD}':'dmg','\u{1F4C8}':'stats','\u26A0':'warn',
 '\u{1F5E1}':'dart','\u{1F6E1}':'armor','\u{1F4E1}':'emp','\u{1F514}':'bell','\u{1F4A0}':'halo',
 '\u{1F5A8}':'printer','\u{1F58B}':'ink','\u{1F58A}':'pen','\u{1F9F9}':'mopspin','\u{1F9EA}':'beaker'
};
/* 输出图标 HTML：优先像素图标，其次回退原字符 */
function IC(v,cls){
  var k=EMOJI_ICON[String(v).replace(/\ufe0f/g,'')];
  if(k&&ICONS[k])return '<img class="pico'+(cls?' '+cls:'')+'" src="'+iconURL(k)+'" alt="">';
  if(ICONS[v])return '<img class="pico'+(cls?' '+cls:'')+'" src="'+iconURL(v)+'" alt="">';
  return ecPic('spark');
}
defIcon('_dot',function(p){p.C(8,8,4,PAL.gold);p.C(8,8,2,PAL.white);});
/* --- 武器图标 --- */
defIcon('pen',function(p){p.R(5,2,6,2,PAL.pink).R(5,4,6,1,PAL.steel).R(5,5,6,6,PAL.gold).R(9,5,2,6,'#e0a92e').R(5,11,6,1,PAL.dark).R(6,12,4,1,PAL.white).R(7,13,2,1,PAL.white);});
defIcon('orbit',function(p){p.O(8,8,6,PAL.green).R(11,1,2,6,PAL.gold).R(11,1,2,1,PAL.pink).R(11,7,2,1,PAL.white).R(6,7,2,2,PAL.white);});
defIcon('bolt',function(p){p.R(8,1,4,3,PAL.cyan).R(6,4,4,2,PAL.cyan).R(5,6,6,2,PAL.white).R(7,8,4,2,PAL.cyan).R(6,10,3,2,PAL.cyan).R(5,12,2,2,PAL.cyan);});
defIcon('nova',function(p){p.R(2,4,6,8,PAL.white).R(8,4,6,8,PAL.white).R(7,3,2,10,PAL.purple).R(3,6,3,1,PAL.dark).R(3,8,3,1,PAL.dark).R(10,6,3,1,PAL.dark).R(10,8,3,1,PAL.dark);});
defIcon('ink',function(p){p.R(6,1,4,2,PAL.steel).R(5,3,6,2,PAL.steel).R(3,5,10,9,PAL.blue).R(4,6,8,7,'#3a46c8').R(5,7,2,2,PAL.white).R(4,12,8,1,'#2a2f8f');});
defIcon('dart',function(p){p.R(7,1,2,14,PAL.steel).R(1,7,14,2,PAL.steel).R(5,5,6,6,PAL.pink).R(6,6,4,4,PAL.white).R(7,7,2,2,PAL.dark);});
defIcon('coin',function(p){p.C(8,8,6,PAL.gold).C(8,8,4,'#e0a92e').R(7,5,2,6,PAL.white).R(5,7,6,2,PAL.white).R(6,6,4,1,'#e0a92e');});
defIcon('shield',function(p){p.R(3,2,10,7,PAL.blue).R(4,9,8,2,PAL.blue).R(6,11,4,2,PAL.blue).R(7,13,2,1,PAL.blue).R(7,4,2,6,PAL.white).R(5,6,6,2,PAL.white);});
defIcon('ruler',function(p){p.R(1,6,14,4,PAL.cyan).R(3,6,1,2,PAL.dark).R(6,6,1,3,PAL.dark).R(9,6,1,2,PAL.dark).R(12,6,1,3,PAL.dark).R(1,9,14,1,'#3fb6c4');});
defIcon('laser',function(p){p.R(7,1,2,14,PAL.red).R(1,7,14,2,PAL.red).C(8,8,3,PAL.red).C(8,8,1,PAL.white).R(2,2,3,1,'#ff9aa6').R(11,13,3,1,'#ff9aa6');});
defIcon('frost',function(p){p.R(7,1,2,14,PAL.cyan).R(1,7,14,2,PAL.cyan).R(4,4,2,2,PAL.white).R(10,4,2,2,PAL.white).R(4,10,2,2,PAL.white).R(10,10,2,2,PAL.white).C(8,8,2,PAL.white);});
defIcon('fire',function(p){p.R(6,2,4,3,PAL.amber).R(5,5,6,4,PAL.amber).R(3,9,10,4,PAL.red).R(4,12,8,2,PAL.red).R(6,8,4,4,PAL.gold).R(7,10,2,3,PAL.white);});
defIcon('turret',function(p){p.R(5,9,6,5,PAL.dark).R(4,7,8,2,PAL.steel).R(7,3,2,4,PAL.steel).R(9,2,4,2,PAL.gold).R(6,11,4,2,PAL.gold).R(5,14,2,1,PAL.steel).R(9,14,2,1,PAL.steel);});
defIcon('drone',function(p){p.R(2,5,12,2,PAL.steel).R(5,7,6,4,PAL.blue).R(6,8,4,2,PAL.cyan).R(1,3,4,2,PAL.white).R(11,3,4,2,PAL.white).R(7,11,2,2,PAL.dark).R(4,13,8,1,PAL.steel);});
defIcon('storm',function(p){p.R(2,3,12,11,PAL.white).R(2,3,12,3,PAL.purple).R(4,1,2,3,PAL.dark).R(10,1,2,3,PAL.dark).R(4,8,3,2,PAL.dark).R(9,8,3,2,PAL.dark).R(4,11,3,2,PAL.dark).R(9,11,3,2,PAL.red);});
defIcon('alarm',function(p){p.C(8,9,5,PAL.gold).C(8,9,3,PAL.white).R(7,6,1,4,PAL.dark).R(8,9,3,1,PAL.dark).R(3,2,3,3,PAL.amber).R(10,2,3,3,PAL.amber).R(5,14,2,1,PAL.dark).R(9,14,2,1,PAL.dark);});
defIcon('emp',function(p){p.R(7,9,2,5,PAL.steel).R(4,13,8,2,PAL.steel).R(5,6,6,3,PAL.blue).R(6,4,4,2,PAL.cyan).R(7,2,2,2,PAL.white).R(2,4,2,2,PAL.cyan).R(12,4,2,2,PAL.cyan).R(1,8,2,1,PAL.cyan).R(13,8,2,1,PAL.cyan);});
defIcon('halo',function(p){p.O(8,8,6,PAL.green).O(8,8,4,PAL.gold).C(8,8,1,PAL.white).R(7,0,2,2,PAL.gold).R(7,14,2,2,PAL.gold).R(0,7,2,2,PAL.gold).R(14,7,2,2,PAL.gold);});
defIcon('staple',function(p){p.R(2,5,12,3,PAL.steel).R(2,8,12,2,PAL.dark).R(3,10,10,3,PAL.blue).R(11,4,3,2,PAL.red).R(4,11,8,1,PAL.white);});
defIcon('beaker',function(p){p.R(6,1,4,3,PAL.steel).R(5,4,6,1,PAL.steel).R(4,5,8,6,PAL.white).R(3,11,10,3,PAL.white).R(4,8,8,5,PAL.green).R(5,7,2,1,PAL.white).R(9,9,1,1,PAL.white);});
defIcon('projector',function(p){p.R(2,5,12,6,PAL.dark).R(3,6,4,4,PAL.blue).C(11,8,2,PAL.cyan).R(4,11,8,2,PAL.steel).R(5,2,6,3,PAL.steel).R(6,3,4,1,PAL.gold);});
defIcon('bell',function(p){p.R(6,2,4,2,PAL.gold).R(4,4,8,5,PAL.gold).R(3,9,10,2,PAL.gold).R(2,11,12,1,PAL.amber).R(7,12,2,2,PAL.amber).R(5,5,2,3,PAL.white);});
defIcon('mopspin',function(p){p.R(7,1,2,8,PAL.brown).R(4,9,8,4,PAL.steel).R(3,13,10,2,PAL.white).R(5,10,1,3,PAL.blue).R(8,10,1,3,PAL.blue).R(11,10,1,3,PAL.blue);});
defIcon('printer',function(p){p.R(2,6,12,6,PAL.steel).R(4,1,8,5,PAL.white).R(4,10,8,5,PAL.white).R(5,11,6,1,PAL.dark).R(5,13,6,1,PAL.dark).R(11,7,2,2,PAL.green).R(3,8,2,1,PAL.dark);});
/* --- 超武图标 --- */
defIcon('evo_pen',function(p){p.R(7,1,2,14,PAL.gold).R(1,7,14,2,PAL.gold).R(4,4,8,8,PAL.gold).R(6,6,4,4,PAL.white).R(2,2,2,2,PAL.cyan).R(12,12,2,2,PAL.cyan);});
defIcon('evo_orbit',function(p){p.O(8,8,6,PAL.green).O(8,8,3,PAL.gold).C(8,8,1,PAL.white).R(7,0,2,2,PAL.green).R(7,14,2,2,PAL.green).R(0,7,2,2,PAL.gold).R(14,7,2,2,PAL.gold);});
defIcon('evo_bolt',function(p){p.R(3,2,10,5,PAL.steel).R(2,4,12,3,PAL.steel).R(7,7,3,3,PAL.gold).R(6,10,3,2,PAL.gold).R(5,12,2,2,PAL.gold).R(5,3,3,1,PAL.white);});
defIcon('evo_nova',function(p){p.C(8,8,6,PAL.amber).C(8,8,4,PAL.gold).C(8,8,2,PAL.white).R(7,0,2,3,PAL.red).R(7,13,2,3,PAL.red).R(0,7,3,2,PAL.red).R(13,7,3,2,PAL.red);});
defIcon('evo_ink',function(p){p.R(1,9,14,5,PAL.blue).R(2,7,4,2,PAL.blue).R(8,6,5,3,PAL.blue).R(3,11,3,1,PAL.white).R(9,10,3,1,PAL.white).R(5,3,6,2,PAL.cyan).R(3,5,3,1,PAL.cyan);});
defIcon('evo_turret',function(p){p.R(3,4,10,8,PAL.steel).R(5,6,2,2,PAL.cyan).R(9,6,2,2,PAL.cyan).R(6,10,4,1,PAL.dark).R(7,1,2,3,PAL.gold).R(4,12,8,3,PAL.dark).R(6,13,4,1,PAL.gold);});
defIcon('evo_drone',function(p){p.C(8,9,4,PAL.gold).R(5,8,6,1,PAL.dark).R(5,10,6,1,PAL.dark).R(2,4,5,3,PAL.white).R(9,4,5,3,PAL.white).R(7,2,2,3,PAL.dark).R(7,13,2,2,PAL.dark);});
defIcon('evo_storm',function(p){p.R(2,2,12,2,PAL.purple).R(4,5,9,2,PAL.purple).R(5,8,7,2,PAL.pink).R(7,11,5,2,PAL.purple).R(8,13,3,2,PAL.pink).R(4,3,4,1,PAL.white);});
/* --- 技能图标（30） --- */
defIcon('dmg',function(p){p.R(3,2,10,12,PAL.white).R(3,2,2,12,PAL.red).R(6,5,5,1,PAL.dark).R(6,8,5,1,PAL.dark).R(6,11,4,1,PAL.dark);});
defIcon('rate',function(p){p.R(2,3,4,2,PAL.cyan).R(4,5,4,2,PAL.cyan).R(6,7,4,2,PAL.white).R(8,9,4,2,PAL.cyan).R(10,11,4,2,PAL.cyan).R(2,9,4,2,PAL.gold).R(4,11,4,2,PAL.gold);});
defIcon('speed',function(p){p.R(3,9,9,4,PAL.red).R(3,6,4,3,PAL.red).R(2,13,11,1,PAL.white).R(8,10,3,1,PAL.white).R(5,7,2,1,PAL.white);});
defIcon('hp',function(p){p.R(4,4,8,10,PAL.white).R(4,9,8,5,'#f2c9a0').R(5,5,1,8,PAL.pink).R(10,1,2,4,PAL.pink).R(3,3,10,1,PAL.steel).R(4,14,8,1,PAL.steel);});
defIcon('regen',function(p){p.R(7,3,2,10,PAL.green).R(4,5,6,3,PAL.green).R(6,8,6,3,PAL.green).R(3,2,2,2,PAL.red).R(11,11,2,2,PAL.red).R(5,6,2,1,PAL.white);});
defIcon('magnet',function(p){p.R(3,3,3,8,PAL.red).R(10,3,3,8,PAL.blue).R(3,11,10,3,PAL.red).R(3,3,3,2,PAL.white).R(10,3,3,2,PAL.white);});
defIcon('crit',function(p){p.R(3,7,9,6,PAL.white).R(12,8,2,3,PAL.white).R(4,8,7,1,PAL.brown).R(5,2,1,3,PAL.steel).R(8,1,1,4,PAL.steel).R(3,13,10,1,PAL.steel);});
defIcon('xp',function(p){p.R(2,9,12,4,PAL.blue).R(3,5,10,4,PAL.red).R(4,1,8,4,PAL.green).R(2,11,12,1,PAL.white).R(3,7,10,1,PAL.white).R(4,3,8,1,PAL.white);});
defIcon('armor',function(p){p.R(3,2,10,7,PAL.steel).R(4,9,8,2,PAL.steel).R(6,11,4,2,PAL.steel).R(7,13,2,1,PAL.steel).R(5,4,6,5,PAL.blue).R(7,5,2,3,PAL.white);});
defIcon('critdmg',function(p){p.C(8,8,3,PAL.gold).R(7,1,2,4,PAL.amber).R(7,11,2,4,PAL.amber).R(1,7,4,2,PAL.amber).R(11,7,4,2,PAL.amber).R(3,3,2,2,PAL.red).R(11,3,2,2,PAL.red).R(3,11,2,2,PAL.red).R(11,11,2,2,PAL.red);});
defIcon('lifesteal',function(p){p.R(7,2,2,3,PAL.red).R(5,5,6,4,PAL.red).R(4,9,8,3,PAL.red).R(5,12,6,2,PAL.red).R(6,13,4,1,PAL.red).R(6,7,1,2,PAL.white);});
defIcon('area',function(p){p.O(8,8,6,PAL.purple).O(8,8,3,PAL.pink).R(7,1,2,3,PAL.purple).R(12,7,3,2,PAL.pink).D(8,8,PAL.white);});
defIcon('pierce',function(p){p.C(8,8,6,PAL.red).C(8,8,4,PAL.white).C(8,8,2,PAL.red).D(8,8,PAL.dark).R(7,0,2,3,PAL.steel).R(7,13,2,3,PAL.steel);});
defIcon('proj',function(p){p.R(2,4,9,2,PAL.steel).R(5,7,9,2,PAL.white).R(2,10,8,2,PAL.steel).R(11,2,2,2,PAL.steel).R(12,12,2,2,PAL.steel).R(13,6,2,1,PAL.cyan);});
defIcon('luck',function(p){p.C(5,5,3,PAL.green).C(11,5,3,PAL.green).C(5,11,3,PAL.green).C(11,11,3,PAL.green).R(7,7,2,6,PAL.green).R(6,6,4,4,PAL.green).D(4,4,PAL.white);});
defIcon('bigdmg',function(p){p.C(6,7,4,PAL.pink).C(10,7,4,PAL.pink).R(6,9,5,4,PAL.pink).R(7,5,1,6,PAL.purple).R(9,6,1,4,PAL.purple).R(6,13,5,1,PAL.purple);});
defIcon('bigxp',function(p){p.R(1,4,6,2,PAL.amber).R(1,5,14,9,PAL.amber).R(3,7,10,5,PAL.white).R(4,9,6,1,PAL.dark).R(4,11,4,1,PAL.dark);});
defIcon('thorn',function(p){p.R(7,2,2,12,PAL.green).R(4,5,3,2,PAL.green).R(9,7,3,2,PAL.green).R(4,10,3,2,PAL.green).D(4,5,PAL.red).D(12,7,PAL.red).D(4,10,PAL.red);});
defIcon('dodge',function(p){p.R(3,4,8,6,PAL.white).R(4,10,2,2,PAL.white).R(8,10,2,2,PAL.white).R(5,6,2,2,PAL.dark).R(9,6,2,2,PAL.dark).R(12,5,2,1,PAL.cyan).R(12,8,2,1,PAL.cyan).R(13,11,2,1,PAL.cyan);});
defIcon('summon',function(p){p.R(4,3,8,6,PAL.blue).R(5,5,2,2,PAL.white).R(9,5,2,2,PAL.white).R(6,9,4,2,PAL.dark).R(3,12,10,2,PAL.steel).R(7,11,2,1,PAL.gold).R(7,1,2,2,PAL.gold);});
defIcon('elem',function(p){p.R(7,1,2,5,PAL.amber).R(4,6,8,3,PAL.cyan).R(4,9,8,2,PAL.purple).R(7,11,2,4,PAL.green).D(8,7,PAL.white).D(7,12,PAL.white);});
defIcon('combo',function(p){p.R(2,10,3,4,PAL.gold).R(6,7,3,7,PAL.amber).R(10,3,3,11,PAL.red).R(2,14,12,1,PAL.steel);});
defIcon('lowhp',function(p){p.C(5,6,3,PAL.red).C(11,6,3,PAL.red).R(3,7,10,4,PAL.red).R(5,11,6,2,PAL.red).R(7,13,2,1,PAL.red).R(7,4,2,4,PAL.ink).R(8,8,1,3,PAL.ink);});
defIcon('bossdmg',function(p){p.C(8,7,5,PAL.white).R(5,10,6,4,PAL.white).R(6,6,2,2,PAL.dark).R(9,6,2,2,PAL.dark).R(6,12,1,2,PAL.dark).R(9,12,1,2,PAL.dark).R(7,9,2,1,PAL.dark);});
defIcon('cd',function(p){p.R(3,2,10,2,PAL.gold).R(3,12,10,2,PAL.gold).R(4,4,8,3,PAL.white).R(5,7,6,2,PAL.cyan).R(4,9,8,3,PAL.white).R(6,10,4,2,PAL.amber);});
defIcon('pickup',function(p){p.C(5,6,3,PAL.pink).C(11,6,3,PAL.pink).R(3,7,10,4,PAL.pink).R(5,11,6,2,PAL.pink).R(7,13,2,1,PAL.pink).R(7,5,2,5,PAL.white).R(5,7,6,2,PAL.white);});
defIcon('goldkill',function(p){p.C(8,9,4,PAL.gold).R(7,2,2,4,PAL.gold).R(5,1,2,2,PAL.gold).R(9,1,2,2,PAL.gold).D(7,9,PAL.white).R(7,7,2,4,PAL.white);});
defIcon('ward',function(p){p.R(3,2,10,7,PAL.cyan).R(4,9,8,2,PAL.cyan).R(6,11,4,2,PAL.cyan).R(7,13,2,1,PAL.cyan).R(5,4,6,4,PAL.white).R(7,5,2,2,PAL.blue);});
defIcon('revive',function(p){p.R(4,1,8,12,PAL.white).R(4,11,8,2,PAL.steel).R(7,3,2,6,PAL.green).R(5,5,6,2,PAL.green).R(4,13,8,1,PAL.dark);});
defIcon('shield',function(p){p.R(3,2,10,7,PAL.blue).R(4,9,8,2,PAL.blue).R(6,11,4,2,PAL.blue).R(7,13,2,1,PAL.blue).R(7,4,2,6,PAL.white).R(5,6,6,2,PAL.white);});
/* --- UI / 系统图标 --- */
defIcon('quest',function(p){p.R(3,2,10,12,PAL.white).R(5,1,6,3,PAL.steel).R(5,6,6,1,PAL.dark).R(5,9,6,1,PAL.dark).R(5,12,4,1,PAL.dark);});
defIcon('calendar',function(p){p.R(2,3,12,11,PAL.white).R(2,3,12,3,PAL.red).R(4,1,2,3,PAL.dark).R(10,1,2,3,PAL.dark).R(4,8,3,2,PAL.dark).R(9,8,3,2,PAL.dark).R(4,11,3,2,PAL.blue);});
defIcon('gift',function(p){p.R(2,6,12,8,PAL.red).R(1,4,14,3,PAL.pink).R(7,4,2,10,PAL.gold).R(5,1,3,3,PAL.gold).R(8,1,3,3,PAL.gold);});
defIcon('chest',function(p){p.R(2,6,12,8,PAL.brown).R(2,4,12,3,PAL.amber).R(2,7,12,1,PAL.gold).R(7,6,2,4,PAL.gold).R(3,10,3,2,PAL.gold).R(10,10,3,2,PAL.gold);});
defIcon('trophy',function(p){p.R(4,2,8,6,PAL.gold).R(2,3,2,3,PAL.gold).R(12,3,2,3,PAL.gold).R(7,8,2,2,PAL.gold).R(5,10,6,2,PAL.gold).R(4,12,8,2,PAL.amber).R(6,3,2,2,PAL.white);});
defIcon('rank',function(p){p.R(7,1,2,14,PAL.gold).R(3,3,10,5,PAL.gold).R(3,8,10,1,PAL.amber).R(1,3,2,6,PAL.steel).R(13,3,2,6,PAL.steel).R(5,4,6,1,PAL.white);});
defIcon('stats',function(p){p.R(2,9,3,5,PAL.blue).R(6,5,3,9,PAL.purple).R(10,2,3,12,PAL.gold).R(1,14,14,1,PAL.steel);});
defIcon('skin',function(p){p.R(4,2,8,3,PAL.blue).R(2,5,12,3,PAL.blue).R(4,8,8,6,PAL.blue).R(7,8,2,6,PAL.white).R(4,13,8,1,PAL.dark);});
defIcon('credit',function(p){p.R(2,5,12,2,PAL.dark).R(4,3,8,2,PAL.dark).R(5,7,6,3,PAL.dark).R(10,7,1,5,PAL.gold).R(9,12,3,2,PAL.gold);});
defIcon('home',function(p){p.R(7,1,2,2,PAL.red).R(5,3,6,2,PAL.red).R(3,5,10,2,PAL.red).R(4,7,8,7,PAL.white).R(7,9,2,5,PAL.brown).R(5,8,2,2,PAL.blue).R(9,8,2,2,PAL.blue);});
defIcon('save',function(p){p.R(2,2,12,12,PAL.blue).R(4,2,8,4,PAL.steel).R(9,3,2,2,PAL.dark).R(4,8,8,6,PAL.white).R(5,10,6,1,PAL.dark).R(5,12,6,1,PAL.dark);});
defIcon('sound',function(p){p.R(2,6,3,4,PAL.steel).R(5,4,2,8,PAL.steel).R(7,2,2,12,PAL.steel).R(11,5,2,2,PAL.cyan).R(12,7,2,2,PAL.cyan).R(11,9,2,2,PAL.cyan);});
defIcon('mute',function(p){p.R(2,6,3,4,PAL.steel).R(5,4,2,8,PAL.steel).R(7,2,2,12,PAL.steel).R(11,5,3,2,PAL.red).R(12,7,1,2,PAL.red).R(11,9,3,2,PAL.red);});
defIcon('help',function(p){p.C(8,8,6,PAL.blue).R(6,4,4,2,PAL.white).R(9,6,2,3,PAL.white).R(7,9,2,2,PAL.white).R(7,11,2,2,PAL.white);});
defIcon('dice',function(p){p.R(2,2,12,12,PAL.white).D(5,5,PAL.dark).D(10,5,PAL.dark).D(8,8,PAL.red).D(5,11,PAL.dark).D(10,11,PAL.dark);});
defIcon('codex',function(p){p.R(2,3,5,10,PAL.purple).R(9,3,5,10,PAL.purple).R(7,2,2,12,PAL.gold).R(3,5,3,1,PAL.white).R(10,5,3,1,PAL.white).R(3,8,3,1,PAL.white).R(10,8,3,1,PAL.white);});
defIcon('lock',function(p){p.R(4,2,8,5,PAL.steel).R(5,3,6,4,PAL.ink).R(3,7,10,7,PAL.gold).R(7,9,2,3,PAL.dark);});
defIcon('check',function(p){p.R(2,8,2,2,PAL.green).R(4,10,2,2,PAL.green).R(6,12,2,2,PAL.green).R(8,10,2,2,PAL.green).R(10,8,2,2,PAL.green).R(12,6,2,2,PAL.green);});
defIcon('up',function(p){p.R(7,2,2,2,PAL.gold).R(5,4,6,2,PAL.gold).R(3,6,10,2,PAL.gold).R(6,8,4,6,PAL.gold);});
defIcon('warn',function(p){p.R(7,1,2,3,PAL.amber).R(5,4,6,3,PAL.amber).R(3,7,10,3,PAL.amber).R(2,10,12,4,PAL.amber).R(7,6,2,4,PAL.ink).R(7,11,2,2,PAL.ink);});
defIcon('map_teach',function(p){p.R(2,7,12,7,PAL.white).R(1,5,14,2,PAL.red).R(7,1,2,4,PAL.gold).R(4,9,2,3,PAL.blue).R(10,9,2,3,PAL.blue).R(7,10,2,4,PAL.brown);});
defIcon('map_lib',function(p){p.R(2,2,3,12,PAL.blue).R(5,3,3,11,PAL.red).R(8,2,3,12,PAL.green).R(11,3,3,11,PAL.amber).R(2,14,14,1,PAL.brown);});
defIcon('map_canteen',function(p){p.R(2,6,12,3,PAL.steel).R(3,9,10,5,PAL.steel).R(4,10,8,3,PAL.amber).R(5,3,6,3,PAL.red).R(6,4,4,1,PAL.white);});
/* =====================================================================
 * 角色精灵系统：12 名角色各自独立轮廓（发型 / 头饰 / 体型 / 道具 / 服装）
 * 逻辑尺寸 16x20，状态：idle / walk / attack / hurt / dead / win，各 2 帧
 * ===================================================================== */
