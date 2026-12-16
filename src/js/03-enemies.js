var MON_ART={
 alarm:function(p,f,st){
   var ink='#211733',gold='#ffc126',red='#f52632',cream='#fff0c1',orange='#ec741b';
   p.R(6,1,4,1,ink).R(5,2,1,2,ink).R(10,2,1,2,ink)
    .R(2,2+f,4,3,orange).R(3,1+f,2,2,gold).R(2,2+f,3,1,gold).D(3,2+f,cream)
    .R(10,3-f,4,3,orange).R(11,2-f,2,2,gold).R(11,3-f,3,1,gold).D(12,3-f,cream)
    .R(3+f,13,3,2,ink).R(10-f,13,3,2,ink).C(8,9,5,'#8c1833').C(8,8,5,red).C(8,8,4,cream)
    .R(5,6,2,1,ink).R(6,7,1,2,ink).R(10,6,2,1,ink).R(10,7,1,2,ink).D(8,4,orange)
    .D(5,9,orange).D(11,9,orange).R(7,10,3,1,ink).D(7,11,red).D(9,11,red)
    .R(1,8+f,2,2,cream).R(13,8-f,2,2,cream);
   if(st==='atk')p.R(7,9,3,3,ink).R(7,11,3,1,red);
 },
 paper:function(p,f,st){ // 催交作业纸：折角纸张 + 红叉 + 飘动下摆
   p.R(3,2,10,11,PAL.white).R(11,2,2,2,PAL.steel).R(11,2,2,1,PAL.dark);
   p.R(5,5,6,1,PAL.dark).R(5,7,5,1,PAL.dark);
   p.R(5,9,2,1,PAL.red).R(6,10,1,1,PAL.red).R(6,9,1,1,PAL.red).R(5,10,1,1,PAL.red);
   p.R(5,11,2,2,PAL.dark).R(9,11,2,2,PAL.dark);
   if(st==='atk'){p.R(9,5,3,3,PAL.red);}
   var w=f?1:0;
   p.R(3,13,2,1,PAL.white).R(6+w,13,3,1,PAL.white).R(10,13,3,1,PAL.white);
 },
 teacher:function(p,f,st){ // 点名叫兽：瘦高 + 眼镜 + 教鞭
   p.R(5,1,6,5,'#ffd9b3').R(5,0,6,2,PAL.dark);
   p.R(5,3,2,2,PAL.cyan).R(9,3,2,2,PAL.cyan).R(7,3,2,1,PAL.dark);
   p.R(4,6,8,7,PAL.purple).R(7,7,2,4,PAL.red);
   p.R(5,13,2,2,PAL.dark).R(9,13,2,2,PAL.dark);
   if(st==='atk'){p.R(13,2,1,7,PAL.brown).R(13,1,2,2,PAL.red);}
   else{p.R(13,5,1,6,PAL.brown).R(13,4,2,2,PAL.red);}
 },
 counselor:function(p,f,st){ // 辅导员：西装领带 + 夹板
   p.R(5,2,6,5,'#ffd9b3').R(5,1,6,2,'#3a4a7a');
   p.R(5,4,2,1,PAL.dark).R(9,4,2,1,PAL.dark);
   p.R(3,7,10,6,PAL.blue).R(7,8,2,3,PAL.gold);
   p.R(4,13,3,2,PAL.dark).R(9,13,3,2,PAL.dark);
   if(st==='atk'){p.R(12,6,3,4,PAL.white).R(12,6,3,1,PAL.steel).R(13,8,2,1,PAL.red);}
   else{p.R(12,8,3,4,PAL.white).R(12,8,3,1,PAL.steel);}
 },
 guard:function(p,f,st){ // 铁面保安：大檐帽 + 宽肩 + 警棍
   p.R(3,1,10,3,PAL.dark).R(2,4,12,1,PAL.dark).R(7,2,2,1,PAL.gold);
   p.R(2,5,12,8,'#7fe0c8').R(2,11,12,1,PAL.dark).R(6,7,4,3,PAL.steel);
   p.R(4,13,3,2,PAL.dark).R(9,13,3,2,PAL.dark);
   if(st==='atk'){p.R(13,2,2,7,PAL.dark).R(13,1,2,2,PAL.red);}
   else{p.R(13,5,2,6,PAL.dark);}
 },
 bug:function(p,f,st){ // 代码虫：甲壳 + 触角 + 六足
   p.R(4,6,8,6,'#a6ff8f').R(8,6,1,6,'#3d8a35');
   p.R(5,3,6,3,'#a6ff8f').R(5,1,1,2,PAL.dark).R(10,1,1,2,PAL.dark);
   p.R(6,4,1,1,PAL.dark).R(9,4,1,1,PAL.dark);
   var o=f?1:0;
   p.R(2,8+o,2,1,PAL.dark).R(12,8-o,2,1,PAL.dark).R(2,11-o,2,1,PAL.dark).R(12,11+o,2,1,PAL.dark);
   if(st==='atk'){p.R(6,5,4,1,PAL.red);}
 },
 book:function(p,f,st){ // 飞书：张开的书 + 纸页翅膀
   p.R(2,4,12,9,'#9fd8ff').R(3,5,10,7,'#f2ead0').R(7,4,2,9,PAL.gold);
   var w=f?0:1;
   p.R(0,5+w,2,4,'#f2ead0').R(14,5+w,2,4,'#f2ead0');
   p.R(4,8,2,2,PAL.dark).R(10,8,2,2,PAL.dark);
   if(st==='atk'){p.R(4,11,8,1,PAL.red);}
 },
 lamp:function(p,f,st){ // 吊灯怪：链条 + 灯罩 + 光束
   p.R(7,0,2,3,PAL.steel).R(4,3,8,3,'#a8873a').R(5,3,6,1,'#ffe9a8');
   p.R(6,6,4,3,'#ffe9a8');
   p.R(4,9,8,4,'#ffe9a8').R(5,10,2,2,PAL.dark).R(9,10,2,2,PAL.dark);
   var o=f?1:0;
   p.R(3-o,13,10,1,PAL.gold).R(5,14,6,1,PAL.gold);
   if(st==='atk'){p.R(2,13,12,2,PAL.white);}
 },
 tray:function(p,f,st){ // 炸餐盘：餐盘 + 食物堆 + 四条腿
   p.R(1,8,14,3,PAL.steel).R(1,7,14,1,PAL.white).R(2,10,12,1,'#8fa0bb');
   p.R(4,4,4,4,PAL.red).R(9,5,3,3,PAL.amber).R(5,5,2,1,PAL.white);
   p.R(5,6,1,1,PAL.dark).R(10,6,1,1,PAL.dark);
   var o=f?1:0;
   p.R(3,11,2,3-o,PAL.dark).R(11,11,2,3-o,PAL.dark);
   if(st==='atk'){p.R(6,3,4,1,PAL.white).R(7,2,2,1,PAL.white);}
 },
 mop:function(p,f,st){ // 拖把精：拖把头 + 长柄 + 水桶底
   p.R(7,0,2,8,PAL.brown).R(3,8,10,4,PAL.steel).R(4,12,8,3,PAL.blue).R(4,14,8,1,PAL.white);
   p.R(5,9,2,2,PAL.dark).R(9,9,2,2,PAL.dark);
   var o=f?1:0;
   p.R(3,12,1,2-o,PAL.white).R(12,12,1,2-o,PAL.white);
   if(st==='atk'){p.R(6,5,4,2,PAL.cyan);}
 },
 coffee:function(p,f,st){ // 咖啡怪：咖啡杯 + 蒸汽 + 小腿
   p.R(3,5,9,8,PAL.white).R(4,6,7,2,PAL.brown).R(12,7,2,3,PAL.white);
   p.R(5,9,2,2,PAL.dark).R(9,9,2,2,PAL.dark);
   var o=f?1:0;
   p.R(5,2-o,1,2,PAL.steel).R(8,1+o,1,3,PAL.steel);
   p.R(5,13,2,2,PAL.dark).R(9,13,2,2,PAL.dark);
   if(st==='atk'){p.R(6,11,4,1,PAL.red);}
 },
 exam:function(p,f,st){ // 补考卷：卷轴 + 红叉 + 悬空
   p.R(3,2,10,11,PAL.white).R(2,2,12,2,PAL.steel).R(2,12,12,2,PAL.steel);
   p.R(5,5,2,1,PAL.red).R(6,6,1,1,PAL.red).R(7,5,1,1,PAL.red).R(5,6,1,1,PAL.red);
   p.R(9,6,3,1,PAL.dark);
   p.R(5,8,2,2,PAL.dark).R(9,8,2,2,PAL.dark);
   var o=f?1:0;
   p.R(4,14,8,1,PAL.gold).R(5+o,15,6,1,PAL.gold);
   if(st==='atk'){p.R(9,4,3,3,PAL.red);}
 },
 e_monitor:function(p,f,st){ // 精英·纪检委员：红袖章 + 记录板 + 高帽
   p.R(4,0,8,2,PAL.dark).R(5,2,6,4,'#ffd9b3').R(5,2,2,1,PAL.dark).R(9,2,2,1,PAL.dark);
   p.R(5,4,2,1,PAL.dark).R(9,4,2,1,PAL.dark);
   p.R(3,6,10,8,PAL.purple).R(3,8,10,1,PAL.red).R(7,9,2,3,PAL.gold);
   p.R(4,14,3,2,PAL.dark).R(9,14,3,2,PAL.dark);
   if(st==='atk'){p.R(12,4,3,5,PAL.white).R(13,6,2,1,PAL.red);}
   else{p.R(12,7,3,4,PAL.white).R(12,7,3,1,PAL.steel);}
 },
 e_librarian:function(p,f,st){ // 精英·图书管理员：书堆头 + 长裙 + 钥匙
   p.R(3,0,10,2,PAL.blue).R(4,2,8,2,PAL.red).R(3,4,10,2,PAL.green);
   p.R(5,6,6,4,'#ffd9b3').R(5,7,2,2,PAL.dark).R(9,7,2,2,PAL.dark);
   p.R(4,10,8,5,PAL.purple).R(7,10,2,5,PAL.stripe).R(4,15,8,1,PAL.dark);
   var o=f?1:0;
   p.R(13,8+o,2,4,PAL.gold).R(13,12+o,2,2,PAL.gold);
   if(st==='atk'){p.R(1,8,3,5,PAL.white).R(1,8,3,1,PAL.steel);}
 },
 e_cook:function(p,f,st){ // 精英·食堂大妈：白帽 + 围裙 + 大勺
   p.R(5,0,6,3,PAL.white).R(4,2,8,2,PAL.white);
   p.R(5,4,6,4,'#ffd9b3').R(5,5,2,2,PAL.dark).R(9,5,2,2,PAL.dark);
   p.R(3,8,10,7,PAL.white).R(5,10,6,4,PAL.red).R(3,15,10,1,PAL.steel);
   if(st==='atk'){p.R(13,2,2,8,PAL.steel).R(12,1,4,3,PAL.steel);}
   else{p.R(13,5,2,7,PAL.steel).R(12,4,4,3,PAL.steel);}
 },
 e_coach:function(p,f,st){ // 精英·体育老师：哨子 + 喇叭 + 运动服
   p.R(5,0,6,2,PAL.dark).R(4,2,8,1,PAL.red);
   p.R(5,3,6,4,'#ffd9b3').R(5,4,2,2,PAL.dark).R(9,4,2,2,PAL.dark);
   p.R(7,6,2,2,PAL.gold);
   p.R(3,7,10,7,PAL.red).R(3,10,10,1,PAL.white).R(7,8,2,2,PAL.white);
   p.R(4,14,3,2,PAL.dark).R(9,14,3,2,PAL.dark);
   if(st==='atk'){p.R(12,3,4,5,PAL.gold).R(15,2,1,7,PAL.amber);}
   else{p.R(12,6,3,3,PAL.gold);}
 }
};
var BOSS_ART={
 boss:function(p,f,st,ph){ // 期末周·主考官：巨型试卷 + 学士帽 + 红笔
   var body=ph>=2?'#ffe3e3':PAL.white;
   p.R(4,6,16,14,body).R(4,6,16,1,PAL.steel);
   p.R(6,2,12,3,PAL.dark).R(5,4,14,1,PAL.dark).R(16,3,1,5,PAL.gold);
   p.R(7,9,4,1,PAL.dark).R(13,9,4,1,PAL.dark);
   p.R(8,10,3,3,ph>=1?PAL.red:PAL.dark).R(13,10,3,3,ph>=1?PAL.red:PAL.dark);
   p.R(9,15,6,2,PAL.dark).R(10,15,1,1,PAL.white).R(12,15,1,1,PAL.white).R(14,15,1,1,PAL.white);
   p.R(6,12,2,1,PAL.dark).R(16,12,2,1,PAL.dark);
   var o=f?1:0;
   p.R(19,7+o,3,10,PAL.red).R(20,17+o,1,3,PAL.dark).R(19,6+o,3,2,PAL.steel);
   p.R(7,20,3,3,PAL.dark).R(14,20,3,3,PAL.dark);
   if(ph>=1){p.R(5,18,3,1,PAL.red).R(15,13,3,1,PAL.red);}
   if(ph>=2){p.R(4,4,2,3,PAL.amber).R(18,4,2,3,PAL.amber).R(11,1,2,3,PAL.amber);}
   if(st==='atk'){p.R(9,16,6,3,PAL.red);}
 },
 boss2:function(p,f,st,ph){ // 静默管理员：悬浮巨书 + 独眼 + 锁链
   var cover=ph>=2?'#3a4a8a':'#2a3f78';
   p.R(3,8,18,12,cover).R(5,10,14,8,'#f2ead0').R(11,8,2,12,PAL.gold);
   var ec=ph>=2?PAL.red:(ph>=1?PAL.amber:PAL.cyan);
   p.C(12,14,4,ec).C(12,14,2,PAL.ink).D(11,13,PAL.white);
   var o=f?1:0;
   p.R(2,3+o,2,5,PAL.steel).R(20,3-o,2,5,PAL.steel).R(2,8+o,2,1,PAL.steel).R(20,8-o,2,1,PAL.steel);
   p.R(11,20,2,3,PAL.white).R(10,21,4,1,PAL.white);
   if(ph>=1){p.R(5,11,2,1,PAL.dark).R(17,11,2,1,PAL.dark).R(5,17,2,1,PAL.dark).R(17,17,2,1,PAL.dark);}
   if(ph>=2){p.R(4,4,2,3,PAL.cyan).R(18,4,2,3,PAL.cyan).R(11,2,2,4,PAL.cyan);}
   if(st==='atk'){p.R(9,18,6,2,PAL.red);}
 },
 boss3:function(p,f,st,ph){ // 暴走厨师长：厨师帽 + 围裙 + 菜刀 + 铁锅
   p.R(7,1,10,5,PAL.white).R(6,3,12,3,PAL.white).R(7,6,10,1,PAL.steel);
   p.R(7,7,10,6,'#ffd9b3').R(8,8,3,1,PAL.dark).R(13,8,3,1,PAL.dark);
   p.R(9,9,2,2,ph>=1?PAL.red:PAL.dark).R(13,9,2,2,ph>=1?PAL.red:PAL.dark);
   p.R(10,11,4,1,PAL.dark);
   p.R(5,13,14,9,PAL.white).R(8,16,2,2,PAL.red).R(13,18,2,2,PAL.red).R(5,22,14,1,PAL.steel);
   var o=f?1:0;
   p.R(18,9-o,5,6,PAL.steel).R(22,15-o,1,5,PAL.brown).R(18,9-o,5,1,PAL.white);
   p.R(2,14,4,5,PAL.dark).R(3,13,2,1,PAL.steel);
   if(ph>=1){p.R(6,14,2,2,PAL.amber).R(15,15,2,2,PAL.amber);}
   if(ph>=2){p.R(5,1,2,3,PAL.red).R(17,1,2,3,PAL.red).R(11,0,2,2,PAL.amber);}
   if(st==='atk'){p.R(10,12,4,2,PAL.red);}
 }
};
var _monSpr={};
function monSprite(kind,st,f,ph){
  var key=kind+'|'+st+'|'+f+'|'+(ph||0);
  if(_monSpr[key])return _monSpr[key];
  var big=!!BOSS_ART[kind],p=Pix(big?24:16,big?24:16);
  if(big)BOSS_ART[kind](p,f,st,ph||0);else if(MON_ART[kind])MON_ART[kind](p,f,st);
  var c=pxOutline(p.c,PAL.ink);
  _monSpr[key]=c;return c;
}
function drawMon(c,kind,sx,sy,st,f,ph,scale){
  var spr=monSprite(kind,st,f,ph),w=spr.width*scale,h=spr.height*scale;
  c.drawImage(spr,Math.round(sx-w/2),Math.round(sy-h+Math.round(4*scale)),w,h);
}
/* 受击白闪：把精灵整体填充为白色（缓存） */
function whiteOf(src){
  var c=document.createElement('canvas');c.width=src.width;c.height=src.height;
  var x=c.getContext('2d');x.drawImage(src,0,0);
  x.globalCompositeOperation='source-in';x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);
  return c;
}
var _monWhite={},_heroWhite={};
function monSpriteWhite(kind,st,f,ph){
  var key=kind+'|'+st+'|'+f+'|'+(ph||0);
  if(!_monWhite[key])_monWhite[key]=whiteOf(monSprite(kind,st,f,ph));
  return _monWhite[key];
}
function heroSpriteWhite(cid,pal,st,f){
  var key=cid+'|'+pal.body+'|'+st+'|'+f;
  if(!_heroWhite[key])_heroWhite[key]=whiteOf(heroSprite(cid,pal,st,f));
  return _heroWhite[key];
}
defIcon('skull',function(p){p.C(8,7,5,PAL.white).R(5,10,6,4,PAL.white).R(6,6,2,2,PAL.dark).R(9,6,2,2,PAL.dark).R(6,12,1,2,PAL.dark).R(9,12,1,2,PAL.dark).R(7,9,2,1,PAL.dark);});
defIcon('crown',function(p){p.R(2,6,12,6,PAL.gold).R(2,3,2,4,PAL.gold).R(7,2,2,5,PAL.gold).R(12,3,2,4,PAL.gold).R(2,11,12,2,PAL.amber).R(4,8,2,2,PAL.red).R(10,8,2,2,PAL.blue).R(7,8,2,2,PAL.white);});
defIcon('bank',function(p){p.R(2,4,12,2,PAL.gold).R(7,1,2,3,PAL.gold).R(3,6,2,7,PAL.white).R(7,6,2,7,PAL.white).R(11,6,2,7,PAL.white).R(2,13,12,2,PAL.steel);});
defIcon('bag',function(p){p.R(4,2,8,3,PAL.red).R(2,5,12,9,PAL.red).R(5,7,6,5,PAL.white).R(6,9,4,1,PAL.dark);});
defIcon('clock',function(p){p.C(8,8,6,PAL.steel).C(8,8,4,PAL.white).R(7,5,1,4,PAL.dark).R(8,8,3,1,PAL.dark).R(7,1,2,2,PAL.gold);});
defIcon('mask',function(p){p.R(3,4,10,8,PAL.red).R(4,3,8,1,PAL.red).R(5,6,2,2,PAL.white).R(9,6,2,2,PAL.white).R(5,10,6,1,PAL.dark).R(6,4,4,1,PAL.gold);});
defIcon('axe',function(p){p.R(7,2,2,12,PAL.brown).R(9,3,4,5,PAL.steel).R(3,3,4,5,PAL.steel).R(10,4,2,3,PAL.white);});
defIcon('box',function(p){p.R(2,4,12,10,PAL.amber).R(2,4,12,3,PAL.brown).R(7,4,2,10,PAL.brown).R(4,8,2,2,PAL.gold).R(10,8,2,2,PAL.gold);});
defIcon('battery',function(p){p.R(2,5,11,6,PAL.steel).R(13,7,1,2,PAL.steel).R(3,6,4,4,PAL.green).R(8,6,2,4,PAL.green).R(11,6,1,4,PAL.green);});
defIcon('glasses',function(p){p.R(2,6,5,4,PAL.dark).R(9,6,5,4,PAL.dark).R(3,7,3,2,PAL.cyan).R(10,7,3,2,PAL.cyan).R(7,7,2,1,PAL.dark);});
defIcon('scarf',function(p){p.R(3,3,10,4,PAL.red).R(4,7,3,6,PAL.red).R(9,7,3,4,PAL.red).R(4,3,10,1,PAL.white).R(5,9,1,3,PAL.white);});
defIcon('bowl',function(p){p.R(2,7,12,4,PAL.white).R(3,11,10,2,PAL.steel).R(4,8,8,2,PAL.amber).R(5,4,1,3,PAL.steel).R(8,3,1,4,PAL.steel).R(11,4,1,3,PAL.steel);});
defIcon('sword',function(p){p.R(7,1,2,9,PAL.steel).R(6,2,1,7,PAL.white).R(4,10,8,2,PAL.gold).R(7,12,2,3,PAL.brown);});
defIcon('rocket',function(p){p.R(6,2,4,8,PAL.steel).R(7,1,2,1,PAL.red).R(4,8,8,3,PAL.steel).R(6,11,4,2,PAL.amber).R(7,13,2,2,PAL.red).R(5,10,2,2,PAL.red).R(9,10,2,2,PAL.red);});
defIcon('star',function(p){p.R(7,1,2,14,PAL.gold).R(1,7,14,2,PAL.gold).R(4,4,8,8,PAL.gold).R(6,6,4,4,PAL.white);});
defIcon('spark',function(p){p.R(7,2,2,12,PAL.white).R(2,7,12,2,PAL.white).R(4,4,2,2,PAL.cyan).R(10,4,2,2,PAL.cyan).R(4,10,2,2,PAL.cyan).R(10,10,2,2,PAL.cyan).C(8,8,2,PAL.gold);});
defIcon('chart',function(p){p.R(2,12,3,2,PAL.blue).R(6,8,3,6,PAL.purple).R(10,4,3,10,PAL.gold).R(2,3,2,2,PAL.green).R(4,5,2,1,PAL.green).R(6,6,2,1,PAL.green);});
defIcon('people',function(p){p.C(5,5,3,PAL.blue).R(2,9,7,5,PAL.blue).C(11,6,2,PAL.cyan).R(9,9,5,5,PAL.cyan).R(4,10,3,1,PAL.white);});
defIcon('pin',function(p){p.C(8,6,4,PAL.red).R(6,9,4,2,PAL.red).R(7,11,2,3,PAL.steel).C(8,6,1,PAL.white);});
/* 其余 Emoji 统一映射到已绘制的像素图标，避免任何 Emoji 出现在正式界面 */
Object.assign(EMOJI_ICON,{
 '\u2694':'sword','\u{1F480}':'skull','\u2620':'skull','\u{1F392}':'bag','\u{1F451}':'crown',
 '\u{1F4C8}':'chart','\u{1F47A}':'mask','\u{1F47B}':'mask','\u{1FA93}':'axe','\u{1F9F0}':'box',
 '\u{1F50B}':'battery','\u{1F453}':'glasses','\u{1F9E3}':'scarf','\u{1F35C}':'bowl','\u{1F371}':'bowl',
 '\u{1F3E6}':'bank','\u{1F4CC}':'pin','\u{1F3A1}':'rocket','\u{1F31F}':'star','\u2728':'spark',
 '\u{1F4C8}':'chart','\u{1F9D1}':'people','\u{1F392}':'bag','\u{1F4A2}':'stats','\u{1F4A1}':'elem',
 '\u{1F504}':'area','\u{1F4D8}':'elem','\u{1F506}':'elem','\u{1F9EA}':'beaker','\u{1F6A7}':'warn',
 '\u{1F4E6}':'box','\u{1F5C2}':'bigxp','\u{1F3F2}':'map_teach','\u{1F4D7}':'nova','\u{1F58B}':'ink',
 '\u{1F5A8}':'printer','\u{1F9F9}':'mopspin','\u{1F4CE}':'staple','\u{1F4CF}':'ruler','\u{1F4A0}':'halo',
 '\u{1F4E1}':'emp','\u{1F514}':'bell','\u{1F527}':'turret','\u{1F6F8}':'drone','\u{1F4C5}':'storm',
 '\u{1F4B0}':'coin','\u{1F4B5}':'coin','\u{1F4B8}':'coin','\u{1F381}':'gift','\u{1F380}':'gift',
 '\u{1F4CB}':'quest','\u{1F4C6}':'calendar','\u{1F4C5}':'calendar','\u{1F3B0}':'chest','\u{1F3C6}':'trophy',
 '\u{1F3C5}':'rank','\u{1F4CA}':'stats','\u{1F455}':'skin','\u{1F393}':'credit','\u{1F3E0}':'home',
 '\u{1F4BE}':'save','\u{1F50A}':'sound','\u{1F507}':'mute','\u{1F4D6}':'help','\u{1F3B2}':'dice',
 '\u{1F9E9}':'codex','\u{1F512}':'lock','\u2713':'check','\u2705':'check','\u2B06':'up','\u26A0':'warn',
 '\u{1F3EB}':'map_teach','\u{1F4DA}':'map_lib','\u{1F4D6}':'nova','\u{1F4DD}':'dmg','\u{1F4B0}':'coin',
 '\u{1F45F}':'speed','\u{1F9CB}':'hp','\u{1F375}':'regen','\u{1F9E0}':'bigdmg','\u{1F340}':'luck',
 '\u{1FA78}':'lifesteal','\u{1F300}':'area','\u{1F3AF}':'pierce','\u{1F4A8}':'proj','\u{1F6E1}':'armor',
 '\u{1F4A5}':'critdmg','\u{1F525}':'fire','\u2744':'frost','\u26A1':'bolt','\u{1F4A0}':'halo','\u{1F4D8}':'elem',
 '\u{1F4A1}':'elem','\u{1F9EA}':'beaker','\u{1F9F9}':'mopspin','\u{1F4CE}':'staple','\u{1F4CF}':'ruler',
 '\u{1F4FD}':'projector','\u{1F514}':'bell','\u{1F5A8}':'printer','\u{1F527}':'turret','\u{1F6F8}':'drone',
 '\u{1F4E1}':'emp','\u{1F4C5}':'storm','\u23F0':'alarm','\u{1F58A}':'pen','\u270F':'orbit','\u{1F58B}':'ink',
 '\u{1F5E1}':'dart','\u{1F534}':'laser','\u{1F4AA}':'dmg','\u2764':'pickup','\u2615':'crit','\u{1F9CB}':'hp',
 '\u{1F375}':'regen','\u{1F4DA}':'xp','\u{1F4C8}':'chart','\u{1F4BE}':'save','\u{1F50A}':'sound',
 '\u{1F3EB}':'map_teach','\u{1F35C}':'map_canteen','\u{1F4DA}':'map_lib','\u{1F3C6}':'trophy',
 '\u{1F3C5}':'rank','\u{1F4CA}':'stats','\u{1F455}':'skin','\u{1F393}':'credit','\u{1F3E0}':'home',
 '\u{1F4CB}':'quest','\u{1F381}':'gift','\u{1F3B0}':'chest','\u{1F3B2}':'dice','\u{1F9E9}':'codex',
 '\u{1F4D6}':'help','\u{1F9E0}':'bigdmg','\u{1F5C2}':'bigxp','\u{1F340}':'luck','\u{1F4A8}':'proj',
 '\u{1F3AF}':'pierce','\u{1F300}':'area','\u{1FA78}':'lifesteal','\u{1F4A5}':'critdmg','\u{1F6E1}':'armor',
 '\u{1F4B0}':'coin','\u{1F45F}':'speed','\u{1F4DD}':'dmg','\u26A1':'rate','\u{1F9CB}':'hp'
});

/* ============ 局外天赋 ============ */
var META_KEY='zaoba_meta_v3';
var meta={credit:0,dmg:0,hp:0,speed:0,xp:0,rate:0,crit:0,armor:0,magnet:0,coin:0,luck:0,startLv:0};
try{var sv=JSON.parse(localStorage.getItem(META_KEY)||'null');if(sv)for(var k in meta)if(typeof sv[k]==='number'&&isFinite(sv[k]))meta[k]=sv[k];}catch(e){}
function saveMeta(){try{localStorage.setItem(META_KEY,JSON.stringify(meta));}catch(e){}}

/* ============ 累计战绩（皮肤解锁用） ============ */
var STATS_KEY='zaoba_stats_v1';
var stats={kills:0,wins:0,runs:0,credits:0,earned:0,evos:0,bosses:0,maxCombo:0,maxLevel:0};
try{var sv2=JSON.parse(localStorage.getItem(STATS_KEY)||'null');if(sv2)for(var sk in stats)if(typeof sv2[sk]==='number'&&isFinite(sv2[sk]))stats[sk]=sv2[sk];}catch(e){}
function saveStats(){try{localStorage.setItem(STATS_KEY,JSON.stringify(stats));}catch(e){}}
function updateLifeStats(){
  var el=$('lifeStats');if(el)el.textContent='累计击杀 '+stats.kills+' · 通关 '+stats.wins+' 次 · 开局 '+stats.runs+' 局';
}

/* ============ 金币钱包（局内掉落，结算入账） ============ */
var COIN_KEY='zaoba_coins_v1';
var coins=0;
try{coins=parseInt(localStorage.getItem(COIN_KEY)||'0',10)||0;}catch(e){}
function saveCoins(){try{localStorage.setItem(COIN_KEY,String(coins));}catch(e){}}
function updateCoinMenu(){var el=$('coinMenu');if(el)el.textContent=coins;
  var html='<i class="coin-ico"></i>'+coins;
  document.querySelectorAll('[data-coin]').forEach(function(n){n.innerHTML=html;});
}

/* ============ 每日签到（连续签到递增金币） ============ */
var CHECKIN_KEY='zaoba_checkin_v1';
var checkin={date:'',streak:0};
try{checkin=JSON.parse(localStorage.getItem(CHECKIN_KEY)||'{"date":"","streak":0}')||checkin;}catch(e){}
function todayStr(){var d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
function yesterdayStr(){var d=new Date();d.setDate(d.getDate()-1);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
function saveCheckin(){try{localStorage.setItem(CHECKIN_KEY,JSON.stringify(checkin));}catch(e){}}
function checkinReward(streak){return Math.min(300,80+streak*20);}
function renderCheckin(){
  var el=$('checkinSummary'),btn=$('checkinBtn');if(!el)return;
  var done=checkin.date===todayStr();
  if(done){el.textContent='已签到 · 连'+checkin.streak+'天';if(btn)btn.classList.add('done');}
  else{var next=checkin.date===yesterdayStr()?checkin.streak+1:1;el.innerHTML='今日 +'+checkinReward(next)+'<i class="coin-ico"></i>';if(btn)btn.classList.remove('done');}
}
function claimCheckin(){
  if(checkin.date===todayStr()){toast('今天已经签过到了','check');return;}
  var streak=checkin.date===yesterdayStr()?checkin.streak+1:1;
  var reward=checkinReward(streak);
  checkin.date=todayStr();checkin.streak=streak;saveCheckin();
  coins+=reward;saveCoins();updateCoinMenu();renderCheckin();ecSync();toast('签到成功 · 金币 +'+reward,'coin');
  beep(990,.12,'triangle',.06);setTimeout(function(){beep(1320,.14,'triangle',.05);},90);
}
function renderSoundBtn(){
  var el=$('soundSummary');if(el)el.textContent=muted?'已关闭':'开启';
  var b=$('soundBtn');if(b){b.classList.toggle('done',muted);b.setAttribute('aria-pressed',muted?'false':'true');b.setAttribute('aria-label',muted?'开启音效':'关闭音效');}
  var si=$('soundIco');if(si)si.innerHTML=IC(muted?'mute':'sound');
  var pb=$('pauseSoundBtn');if(pb)pb.innerHTML=IC(muted?'mute':'sound')+' 音效'+(muted?'关':'开');
}
/* ============ 品牌标识（Logo 图形 + 大厅主角展示） ============ */
function drawLogoMark(){}
function lobbyBgStart(){bellWake();}
function lobbyBgStop(){bellRest();}
function animateHeroShow(){}
function renderCharStrip(){}
