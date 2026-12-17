/* Late-campus chapters. All maps, room geometry, actors and combat patterns are
   original game-pixel drawings. Save IDs retain the v7.1 MAP_EXTRA spelling. */
var LATE8={
 lab:{i:4,name:'实验楼',tag:'化',en:'REACTION LAB',desc:'夜间有机实验正在自动进行。反应越多，整个楼层越亮。',unlock:'任意章节通关 3 次且累计击杀 600',perk:'所有元素反应伤害 +30% · 冷凝台提供护盾',mechanic:'冷凝台',boss:'b8lab',bName:'有机体零号',bTag:'ZERO-POINT REACTOR',
   theme:['#101629','#172a3e','#1b3446','#25465c','#316173','#80d8ca','#acd8da','#4b9282','#f4b776'],layout:'pods',keys:['coil','rack','gas','terminal'],pattern:['氧化栅栏','冷凝泄压','元素扫描','催化裂变'],range:76,hp:2180,r:23,speed:22,spawn:109,mods:{xp:1.10,hp:1.06},foe:['试剂涡团','vial',26,62,'#72dbd5','e_librarian'],room:'有机实验室'},
 gym:{i:5,name:'体育场',tag:'竞',en:'MIDNIGHT TRACK',desc:'末班校运会仍在计时。看准弯道，别被教练追上。',unlock:'通关实验楼解锁',perk:'跑道移速 +22% · 第 2 / 4 / 6 波有追逐组',mechanic:'疾跑道',boss:'b8gym',bName:'田径督导·红线',bTag:'FINISH LINE WARDEN',
   theme:['#172034','#29364a','#3d5958','#8b4d5b','#b56b72','#ffae8c','#ffd1a6','#72ad93','#fb6b70'],layout:'oval',keys:['bleachers','hoop','vault','timer'],pattern:['鸣枪计时','弯道并线','终点抢位','接力围堵'],range:58,hp:2290,r:24,speed:38,spawn:106,mods:{hp:1.07,density:1.13},foe:['发条短跑鞋','shoe',27,91,'#ffab90','e_coach'],room:'田径夜训'},
 dorm:{i:6,name:'学生宿舍',tag:'宿',en:'LIGHTS OUT',desc:'走廊停电。自习灯是安全灯，远处请先看清粉色警示。',unlock:'通关体育场解锁',perk:'可借助自习灯照明 · 灯下每秒恢复 2 生命',mechanic:'自习灯',boss:'b8dorm',bName:'查寝机器人·静音',bTag:'QUIET HOURS ROBOT',
   theme:['#101326','#242138','#302946','#4c3b55','#6b5977','#f6bd79','#c2a5ca','#735e94','#ab8cd6'],layout:'rooms',keys:['bunk','locker','laundry','lampdesk'],pattern:['走廊点灯','查寝点名','门缝声波','熄灯交叉'],range:51,hp:2350,r:24,speed:25,spawn:108,mods:{coin:1.15,hp:1.1},foe:['梦游枕怪','pillow',32,51,'#bfabef','e_monitor'],room:'熄灯宿舍区'},
 plaza:{i:7,name:'校园广场',tag:'潮',en:'CAMPUS SQUARE',desc:'喷泉被社团彩旗围住。整点广播会催来一波怪潮。',unlock:'通关学生宿舍解锁',perk:'每 30 秒广播引来怪潮 · 广场补给使拾取范围 +32%',mechanic:'喷泉补给点',boss:'b8plaza',bName:'迎新喇叭·双频',bTag:'ORIENTATION BROADCAST',
   theme:['#15212c','#28303a','#36434a','#44534e','#687767','#e5c889','#c4c4a2','#63a6aa','#ff907a'],layout:'cross',keys:['fountain','kiosk','arch','bench'],pattern:['声浪涟漪','海报飞旋','两翼合围','广播过载'],range:72,hp:2460,r:25,speed:30,spawn:110,mods:{coin:1.20,density:1.20},foe:['跑调社团喇叭','horn',32,46,'#fbcd88','e_coach'],room:'社团招新区'},
 exam:{i:8,name:'考试中心',tag:'答',en:'EXAM CENTER',desc:'在候场发亮的答题位停留片刻，集齐三份卷后撑到交卷。',unlock:'通关校园广场解锁',perk:'180 秒内集齐 3 份答卷并存活 · 每份恢复 8 生命',mechanic:'答题位',boss:'b8exam',bName:'总监考官·阅卷灯',bTag:'CHIEF PROCTOR',
   theme:['#16232c','#26323b','#39464c','#4a5a5d','#697b76','#f7dda0','#dbe1cf','#7ca5a6','#ddae71'],layout:'rows',keys:['examdesk','clock','stamp','lectern'],pattern:['考号封锁','卷宗弹列','两道必答','满卷封场'],range:40,hp:2580,r:26,speed:27,spawn:101,mods:{xp:1.17,hp:1.08},foe:['评分章怪','stamp',33,55,'#ffc494','e_monitor'],room:'标准化考场'},
 under:{i:9,name:'地下实验室',tag:'变',en:'RESTRICTED BELOW',desc:'旧设备还在呼吸。变异精英携带毕业答辩的许可碎片。',unlock:'通关考试中心解锁',perk:'精英可能变异 · 收集 2 枚许可碎片后存活通关',mechanic:'净化气闸',boss:'b8under',bName:'融合标本·失效',bTag:'CONTAINMENT FAILURE',
   theme:['#121a28','#23263b','#34324b','#484367','#5c527f','#a5f5b5','#aeb1da','#73b195','#ce95d8'],layout:'cells',keys:['tank','vent','clamp','cooler'],pattern:['融合聚束','冷却井喷','许可抹除','培养舱唤醒'],range:59,hp:2810,r:27,speed:27,spawn:101,mods:{hp:1.13,coin:1.25},foe:['凝胶许可体','gel',34,56,'#a6f1c0','e_librarian'],room:'许可隔离层'},
 core:{i:10,name:'毕业答辩',tag:'毕',en:'FINAL DEFENSE',desc:'答辩厅开始自审。击败学分核心，并在下课铃前保住成绩。',unlock:'通关地下实验室解锁',perk:'击溃首领并撑到下课 · 投影区提升攻速',mechanic:'聚光席',boss:'b8core',bName:'学分核心·全席评议',bTag:'THE LAST DEFENSE',
   theme:['#17182e','#2b2642','#42334f','#5a4264','#876383','#ffd8a7','#e8cfdd','#8d86bd','#f5a0b2'],layout:'stage',keys:['podium','screen','audience','certificate'],pattern:['评议席合围','课题折射','终稿审查','不予毕业'],range:61,hp:3350,r:30,speed:25,spawn:89,mods:{xp:1.15,coin:1.36,hp:1.12},foe:['开题投影虫','prism',40,52,'#f4aed8','e_monitor'],room:'最终答辩会场'}
};
var LATE_IDS8=Object.keys(LATE8),latePropCache8=Object.create(null);
function lateUnlocked8(id){
  var i=LATE_IDS8.indexOf(id),prior=LATE_IDS8[i-1];
  return i===0?stats.wins>=3&&stats.kills>=600:!!(prof8.maps[prior]&&prof8.maps[prior].clears>0);
}
function chapterData8(id){
  return prof8.maps[id]||(prof8.maps[id]={clears:0,bosses:0,best:0});
}
function lateChapterInstall8(){
  var saved={};
  try{saved=JSON.parse(localStorage.getItem(PROFILE8_KEY)||'{}').maps||{};}catch(ignored){}
  LATE_IDS8.forEach(function(id){
    var d=LATE8[id],s=saved[id]||{},c=d.theme;
    var ck=chapterData8(id);
    ['clears','bosses','best'].forEach(function(key){ck[key]=int8(s[key],0,999999);});
    var mob='e8'+id,elite=d.foe[5];
    TYPES[mob]={name:d.foe[0],hp:d.foe[2],speed:d.foe[3],dmg:8+d.i*.7,xp:3+d.i*.36,r:7+(d.i%3),color:d.foe[4],dark:c[2],shape:d.foe[1],dash:id==='gym'||id==='plaza',ranged:id==='lab'||id==='exam'||id==='core',armored:id==='under'};
    TYPES[d.boss]={name:d.bName,hp:d.hp,speed:d.speed,dmg:16+d.i*.93,xp:90+d.i*5,r:d.r,color:c[8],dark:c[3],boss:true,shape:'boss'};
    BOSS8_ART[d.boss]={name:d.bName,label:d.bTag,tag:d.tag,shade:c[3],mid:c[4],trim:c[5],pale:c[6],cloth:c[7],glow:c[8],late:id};
    EXAMS8[d.boss]=d.pattern;
    ROOM8[id]={night:c[0],floor:c.slice(1,6),hall:c[2],trim:c[5],wall:c[3],shade:c[1],sun:'rgba(255,207,163,.16)',light:'rgba(255,206,155,.18)',area:d.en,cn:d.name,rooms:[d.room],feature:c[5]};
    MAP_DIFF[id]=d.i<=6?'进阶':d.i<=8?'困难':'终局';
    defIcon('map_'+id,function(p){
      var r=p.R,dot=p.D,line=p.L,circ=p.C;
      r(2,2,12,12,c[0]).R(3,3,10,10,c[3]);
      if(id==='lab')r(7,4,2,4,c[6]).R(5,8,6,4,c[5]).R(6,8,4,2,c[7]).D(10,9,c[6]);
      else if(id==='gym')circ(8,8,4,c[5]).C(8,8,3,c[8]).L(5,7,11,9,c[6]).L(8,5,8,11,c[4]);
      else if(id==='dorm')circ(8,8,4,c[5]).C(10,7,4,c[3]).D(11,10,c[6]).D(5,5,c[6]);
      else if(id==='plaza')r(4,10,8,2,c[7]).R(6,8,4,2,c[5]).R(7,4,2,5,c[6]).L(7,5,4,8,c[5]).L(8,5,12,8,c[5]);
      else if(id==='exam')r(5,4,6,8,c[6]).R(6,6,4,1,c[4]).R(6,8,3,1,c[4]).D(8,10,c[8]);
      else if(id==='under')r(5,4,6,8,c[7]).R(6,3,4,2,c[6]).R(6,10,4,2,c[6]).C(8,8,2,c[5]).D(8,7,c[6]);
      else r(4,10,8,2,c[8]).L(4,8,8,5,c[5]).L(8,5,12,8,c[5]).R(7,7,2,3,c[6]).D(8,4,c[6]);
    });
    var pool={alarm:8,paper:8};
    pool[mob]=48; pool[({lab:'bug',gym:'guard',dorm:'lamp',plaza:'book',exam:'exam',under:'mop',core:'counselor'})[id]]=16;
    if(id==='plaza')pool.tray=8;
    MAPS.push({id:id,chapter:d.i,badge:d.tag,name:d.name,ico:'map_'+id,desc:d.desc,bg:c[0],accent:c[5],deco:c[2],deco2:c[3],decoStyle:d.layout,mods:d.mods,pool:pool,elites:[elite],boss:d.boss,unlockText:d.unlock,perk:d.perk,unlock:function(){return lateUnlocked8(id);},challenge:d.mechanic});
  });
  for(var h=MAP_EXTRA.length-1;h>=0;h--)if(LATE8[MAP_EXTRA[h].id])MAP_EXTRA.splice(h,1);
  MEDALS8.forEach(function(m){if(m[0]==='triad'||m[0]==='bosses'){
    m[5]=function(){var key=m[0]==='triad'?'clears':'bosses';return ['teach','lib','canteen'].every(function(id){return chapterData8(id)[key]>0;});};
  }});
}
function lShade8(x,y,w,h,g,c,k){
  g.fillStyle=c;g.fillRect(x,y,w,h);g.fillStyle=k;g.fillRect(x+2,y+2,w-4,h-4);
}
function lateEllipse8(g,x,y,rx,ry,col){
  g.fillStyle=col;
  for(var dy=-ry;dy<=ry;dy++){
    var dx=Math.floor(rx*Math.sqrt(Math.max(0,1-dy*dy/ry/ry)));
    g.fillRect(x-dx,y+dy,2*dx+1,1);
  }
}
function lateProp8(d,key,v){
  var id=d.en+':'+key+':'+v;
  if(latePropCache8[id])return latePropCache8[id];
  var p=arcArt(88),R=p.R,P=p.P,E=p.E,L=p.L,D=p.D,g=p.g,c=d.theme,
    dark=c[0],deep=c[1],mid=c[3],edge=c[4],lit=c[5],white=c[6],green=c[7],red=c[8];
  var i=v%3,obj={x:7,y:50,w:72,h:17,sy:88};
  function cabinet(x,y,w,h,a,b){
    R(x,y,w,h,dark).R(x+2,y+2,w-4,h-4,a).R(x+4,y+3,w-8,2,b)
     .R(x+w-7,y+6,4,h-10,mid).R(x+2,y+h-6,w-4,4,deep);
  }
  function bolts(x,y,n,col){for(var j=0;j<n;j++)D(x+j*7,y,col);}
  function screen(x,y,w,h,a){
    cabinet(x,y,w,h,deep,green);R(x+5,y+5,w-11,h-12,a).R(x+6,y+6,w-13,1,white);
    for(var j=0;j<4;j++)R(x+8,y+9+j*3,w-17-j%2*5,1,dark);
  }
  function panel(x,y,w,h,n,a){
    cabinet(x,y,w,h,mid,edge);
    for(var j=0;j<n;j++){ R(x+5+j*10,y+7,7,h-15,a).R(x+5+j*10,y+8,1,h-18,white).R(x+9+j*10,y+11,2,3,deep); }
  }
  E(44,62,38,7,deep);
  switch(key){
   case 'coil':
     cabinet(7,44,73,22,mid,edge);
     for(var k=0;k<3;k++){var x=21+k*21;P([x-8,52,x-5,44,x-4,22,x+5,22,x+6,43,x+8,52],dark)
         .R(x-4,23,9,22,green).R(x-2,27,4,12,lit).E(x,22,6,4,white);
       for(var j=0;j<4;j++)R(x-7,29+j*4,15,2,j%2?edge:green);}
     L(19,23,40,12,lit).L(40,12,61,23,lit).D(40,12,white);break;
   case 'rack':
     cabinet(6,20,76,46,mid,green);R(10,26,67,22,dark);
     for(var t=0;t<8;t++){var x=11+t*8,y=28+(t+i)%4;R(x+2,y-3,4,3,white).P([x+1,y,x+6,y,x+6,y+6,x+7,y+12,x,y+12,x+1,y+6],t%3===0?red:t%3===1?green:lit).D(x+2,y+4,white);}
     cabinet(9,47,32,15,deep,edge);screen(46,42,32,22,green);break;
   case 'gas':
     for(var j=0;j<3;j++){var x=10+j*25;E(x+10,27+j*4,9,10,deep).R(x+1,29+j*4,18,29-j*3,dark).R(x+3,31+j*4,14,26-j*3,j%2?green:mid).R(x+5,32+j*4,3,23-j*3,white).R(x+4,52,13,2,red).R(x+8,18+j*4,5,5,lit).L(x+10,19+j*4,x+20,22+j*4,white);}
     cabinet(8,57,71,10,edge,white);break;
   case 'terminal':
     P([8,49,16,38,72,38,79,49,79,64,8,64],dark)
      .P([11,49,18,40,70,40,77,50,77,63,11,63],mid).R(15,48,59,3,white).R(22,54,38,7,deep);
     screen(18,22,51,28,green);R(57,53,14,6,edge);bolts(21,55,6,lit);break;
   case 'bleachers':
     for(var a=0;a<4;a++){var y=24+a*10;R(6+a*3,y,73-a*6,12,dark).R(9+a*3,y,66-a*6,4,a%2?mid:red).R(10+a*3,y,64-a*6,1,white);}
     R(10,38,4,26,deep).R(74,37,4,28,deep).R(10,38,1,24,green).R(74,38,1,23,green);break;
   case 'hoop':
     cabinet(13,54,60,9,dark,edge);R(39,23,8,35,deep).R(41,23,2,34,white)
      .R(21,13,45,23,dark).R(23,15,41,18,white).R(26,17,35,13,edge)
      .R(35,24,17,5,deep).R(34,28,22,3,red).L(34,30,39,37,white).L(55,30,50,37,white)
      .L(38,33,52,35,white).L(42,30,46,37,white);break;
   case 'vault':
     cabinet(8,48,72,15,deep,red);cabinet(14,39,61,12,mid,lit);cabinet(20,29,49,14,mid,white);
     P([20,30,27,23,65,23,70,33,24,35],red).P([23,29,29,24,65,24,67,29,24,32],white);
     R(8,59,19,3,edge).R(60,59,18,3,edge);break;
   case 'timer':
     R(16,29,6,33,edge).R(66,29,6,33,edge);cabinet(9,20,72,24,mid,white);
     R(14,24,63,15,dark);
     for(var j=0;j<5;j++){var x=20+j*11;R(x,26,6,1,lit).R(x,28,1,7,lit).R(x+5,28,1,7,lit).R(x,36,6,1,lit);}R(42,29,2,2,red);break;
   case 'bunk':
     R(9,12,6,52,dark).R(74,12,6,52,dark).R(11,12,2,47,white).R(76,12,2,47,white)
      .R(14,15,61,17,mid).R(16,16,56,3,edge).R(17,20,21,8,white).R(41,18,28,13,green)
      .R(14,40,61,17,mid).R(16,41,56,4,edge).R(17,45,21,7,white).R(41,44,28,13,green);
     for(var j=0;j<4;j++)R(63,25+j*9,12,2,lit);
     R(63,24,2,33,deep).R(73,24,2,34,deep);break;
   case 'locker':
     panel(9,19,70,47,6,edge);R(12,26,60,1,green);for(var j=0;j<6;j++)D(17+j*10,40,lit);break;
   case 'laundry':
     cabinet(11,22,65,44,mid,white);E(42,46,19,16,dark).E(42,45,16,14,edge).E(42,45,12,10,green).E(40,43,7,6,lit)
      .R(19,26,24,4,deep).R(20,27,17,2,lit).D(65,29,white).D(68,29,red);break;
   case 'lampdesk':
     cabinet(8,40,71,23,mid,edge);R(15,45,22,10,white).R(17,47,15,1,edge).R(17,50,13,1,edge)
      .P([45,40,58,38,67,24,64,21,59,22,53,36,45,37],deep)
      .P([56,23,64,15,73,20,70,29,60,31],lit).L(58,26,70,20,white);
     E(37,37,8,5,red);break;
   case 'fountain':
     obj.x=1;obj.y=40;obj.w=84;obj.h=26;
     E(43,46,41,20,dark).E(43,45,38,18,edge).E(43,43,31,13,green).E(43,43,26,10,deep)
      .R(38,25,10,20,edge).E(43,28,18,6,white).E(43,26,13,4,green)
      .L(41,24,34,17,white).L(44,22,49,11,white).L(44,20,53,16,lit)
      .D(52,24,white).D(34,32,lit).D(59,33,white).L(21,45,28,49,lit);break;
   case 'kiosk':
     cabinet(8,30,73,35,mid,white);R(14,34,62,14,deep).R(14,43,62,4,white)
      .P([3,31,12,15,73,15,85,31],dark).P([6,30,14,17,71,17,83,30],red);
     for(var i0=12;i0<76;i0+=12)P([i0,18,i0+4,18,i0+9,29,i0+4,29],lit);
     R(16,49,57,13,edge);R(41,49,2,13,dark);break;
   case 'arch':
     R(9,25,12,37,deep).R(67,25,12,37,deep).R(10,27,4,33,edge).R(68,27,4,33,edge)
      .P([7,29,17,20,32,14,54,14,71,20,81,29,70,32,56,24,33,24,19,32],dark)
      .P([10,29,19,21,33,16,54,16,70,22,78,29,71,30,55,22,32,22,18,30],red)
      .R(29,17,29,3,lit).D(25,22,white).D(61,23,white);break;
   case 'bench':
     cabinet(8,33,71,18,mid,edge);L(16,38,69,38,white).L(16,44,69,44,white)
      .R(12,51,7,13,dark).R(70,51,7,13,dark).R(15,51,59,4,edge).D(19,52,lit);break;
   case 'examdesk':
     R(11,38,5,26,deep).R(70,38,5,26,deep).R(12,40,2,24,white).R(71,40,2,23,white)
      .P([6,44,13,31,76,31,84,44,80,53,9,53],dark)
      .P([8,44,14,33,75,33,82,44,79,51,10,51],edge)
      .P([13,41,17,34,73,34,78,41],lit).R(35,33,18,11,white).R(38,35,11,1,mid)
      .R(38,38,12,1,mid).R(57,38,13,1,red).R(16,45,62,2,white);break;
   case 'clock':
     R(13,46,9,18,deep).R(64,46,10,18,deep).E(44,28,28,25,dark).E(44,27,25,22,edge).E(44,27,21,19,white)
      .L(44,27,44,13,deep).L(44,27,56,29,red).D(44,27,green).D(64,27,mid).D(24,27,mid).D(44,44,mid);break;
   case 'stamp':
     cabinet(7,49,72,14,mid,edge);P([25,48,27,34,31,31,33,21,55,21,58,32,62,34,64,48],dark)
      .P([28,47,29,35,35,32,35,23,54,23,56,33,59,36,62,47],red).R(32,39,26,3,white).R(35,25,20,2,lit);break;
   case 'lectern':
     P([21,26,56,22,74,34,72,62,20,62],dark).P([23,27,56,24,72,35,70,60,22,60],mid)
      .P([25,27,56,24,70,34,37,38],edge).R(24,57,46,2,white).R(48,27,12,5,white).R(30,42,33,9,deep).R(38,45,18,1,lit);break;
   case 'tank':
     cabinet(10,46,68,20,mid,edge);E(44,17,21,7,white).R(23,17,42,31,green).E(44,47,21,7,green)
      .R(25,19,38,25,deep).R(26,28,36,17,green).E(44,26,17,5,lit).R(27,21,2,22,white).R(59,20,2,20,edge)
      .E(44,35,10,7,dark).D(40,33,white).D(48,34,white).R(25,16,38,2,red).D(55,25,white);break;
   case 'vent':
     cabinet(7,29,74,34,mid,edge);
     for(var o=0;o<6;o++){R(15,34+o*4,59,2,deep).R(17,34+o*4,53,1,white);}R(11,44,3,14,green).R(74,35,3,22,green);break;
   case 'clamp':
     cabinet(8,51,70,13,mid,edge);R(16,29,10,23,red).R(66,28,10,24,red)
      .P([25,31,31,20,37,20,36,44,30,47,25,42],green).P([56,22,65,29,65,41,60,47,55,41],green)
      .R(38,39,17,8,lit).E(47,34,8,5,green).D(45,33,white);break;
   case 'cooler':
     cabinet(13,14,58,48,mid,white);
     for(var j=0;j<5;j++){R(17,20+j*7,47,4,deep).R(19,21+j*7,44,1,green);}
     R(16,38,45,2,white).R(60,27,3,9,lit).D(57,27,red);break;
   case 'podium':
     P([18,24,43,19,72,28,71,62,18,62],dark).P([21,25,43,21,70,29,68,60,21,60],mid)
      .P([22,26,43,21,68,29,49,33],edge).R(27,44,37,12,deep).R(29,55,33,1,white)
      .R(38,34,8,5,lit).L(39,28,34,14,green).R(32,12,5,3,white).D(65,56,lit);break;
   case 'screen':
     cabinet(4,17,79,42,mid,white);R(9,22,69,28,white).R(11,24,65,4,green)
      .R(15,32,19,3,mid).R(15,38,31,2,edge).R(15,43,24,1,edge).R(52,42,16,1,edge)
      .R(52,34,5,7,green).R(58,30,4,11,red).R(64,32,4,9,lit).R(39,59,8,5,deep);break;
   case 'audience':
     for(var j=0;j<3;j++){var x=7+j*25;cabinet(x,35,24,28,mid,edge);R(x+3,41,17,9,red).R(x+1,52,20,4,white);}
     break;
   case 'certificate':
     cabinet(8,39,72,24,mid,edge);
     P([17,40,27,25,66,25,74,41],deep).P([20,38,29,27,64,27,72,39],white)
      .L(29,29,58,29,mid).L(27,33,55,33,edge).E(62,34,5,3,red).D(62,33,lit);break;
  }
  obj.art=p.c;latePropCache8[id]=obj;return obj;
}
function laterMap8(M){
  if(_mapCv[M.id])return _mapCv[M.id];
  var d=LATE8[M.id],c=d.theme,rng=mkRnd(hashStr(M.id+'_8')),p=mkCanvas(WORLD_W,WORLD_H),g=p.getContext('2d'),
   m={props:[],solids:[],grid:{},lamps:[],spots:[],fixtures:[],routes:[],floor:p,late:M.id},w=WORLD_W,h=WORLD_H;
  _mapMeta[M.id]=m;
  function R(x,y,a,b,t){g.fillStyle=t;g.fillRect(x,y,a,b);}
  function P(points,c){g.fillStyle=c;g.beginPath();g.moveTo(points[0],points[1]);for(var i=2;i<points.length;i+=2)g.lineTo(points[i],points[i+1]);g.closePath();g.fill();}
  function box(x,y,bw,bh,col){R(x,y,bw,bh,c[0]);R(x+3,y+3,bw-6,bh-6,col);R(x+4,y+4,bw-8,2,c[4]);}
  function ellipse(x,y,a,b,t){lateEllipse8(g,x,y,a,b,t);}
  function solid(x,y,bw,bh,prop){var s={x:x,y:y,w:bw,h:bh,prop:prop};m.solids.push(s);gridPut8(m.grid,s);}
  function prop(key,x,y,v){
    v=v%3;
    var p=lateProp8(d,key,v),sx=x+p.x,sy=y+p.y,sw=p.w,sh=p.h;
    if(sx<8||sy<8||sx+sw>w-8||sy+sh>h-8||Math.abs(sx+sw/2-w/2)<105&&Math.abs(sy+sh/2-h/2)<90)return;
    if(m.solids.some(function(s){return sx<s.x+s.w+13&&sx+sw+13>s.x&&sy<s.y+s.h+13&&sy+sh+13>s.y;}))return;
    var o={k:key,px:x,py:y,base:sy+sh,v:v,art:p.art};
    m.props.push(o);solid(sx,sy,sw,sh,o);
  }
  function lamp(x,y,z){m.lamps.push({x:x,y:y,r:z,ph:rng()*6,col:'gold'});}
  function pad(x,y,t){m.spots.push({x:x,y:y,r:d.range,kind:t});lamp(x,y,d.range);ellipse(x,y,d.range,Math.round(d.range*.57),c[3]);ellipse(x,y,d.range-3,Math.round(d.range*.53),c[2]);g.strokeStyle=c[5];g.setLineDash([4,7]);g.beginPath();g.ellipse(x,y,d.range-7,d.range*.48,0,0,6.283);g.stroke();g.setLineDash([]);}
  R(0,0,w,h,c[0]);R(15,23,w-30,h-46,c[1]);
  for(var yy=24;yy<h-24;yy+=24){
    var ofs=(yy%48?0:32);
    for(var xx=16-ofs;xx<w-15;xx+=64){
      var a=Math.max(15,xx),b=Math.min(w-15,xx+63)-a;
      if(b>0)R(a,yy,b,23,rng()<.23?c[2]:c[1]);
      if(rng()<.18)R(a+4,yy+9,Math.floor(rng()*33)+4,1,c[2]);
    }
  }
  switch(d.layout){
  case 'pods':
    for(var a=1;a<=4;a++){var y=a*282+2;R(16,y,w-32,28,c[2]);R(28,y+13,w-56,2,c[7]);for(var x=31;x<w-35;x+=45)R(x,y+9,9,1,c[4]);}
    for(var a=0;a<8;a++)for(var b=0;b<4;b++){
      var x=96+a*244,y=138+b*286;if((a===3||a===4)&&b===2)continue;
      box(x-15,y+6,161,99,c[2]);prop(d.keys[(a+b)%4],x,y,a+b);prop(d.keys[(a+b+1)%4],x+85,y+26,a+b);
    }
    [[850,672],[1148,710],[574,421],[1419,941]].forEach(function(x){pad(x[0],x[1],'cool');});
    break;
  case 'oval':
    ellipse(w*.5,h*.5,864,574,c[3]);ellipse(w*.5,h*.5,769,476,c[1]);
    for(var r0=0;r0<5;r0++){
      g.strokeStyle=r0===0?c[5]:c[4];g.lineWidth=r0===0?3:1;
      g.beginPath();g.ellipse(w*.5,h*.5,769+r0*23,476+r0*23,0,0,6.283);g.stroke();
    }
    box(494,351,1012,698,c[2]);R(518,375,964,648,'#527c70');
    for(var s=0;s<12;s++)R(519+s*80,378,38,642,'#4a7067');
    for(var gt=0;gt<720;gt++){
      var ux=522+Math.floor(rng()*954),uy=380+Math.floor(rng()*637),u=2+Math.floor(rng()*6);
      R(ux,uy,u,1,gt%3===0?'#5b8474':'#496f67');
      if(gt%9===0)R(ux,uy+1,1,2,'#759781');
    }
    for(var lane=0;lane<4;lane++)for(var j0=0;j0<3;j0++){
      var ax=550+lane*285,ay=458+j0*238;
      P([ax,ay,ax+13,ay+5,ax+4,ay+12,ax+4,ay+8,ax-7,ay+9,ax-7,ay+5,ax+4,ay+4], '#92ae90');
    }
    g.strokeStyle=c[6];g.lineWidth=2;g.strokeRect(558,427,888,544);
    R(998,428,2,543,c[6]);g.beginPath();g.ellipse(w*.5,h*.5,105,83,0,0,6.283);g.stroke();
    for(var a=0;a<7;a++){prop('bleachers',249+a*232,225,a);prop('vault',249+a*232,1153,a);}
    prop('timer',851,492,1);prop('vault',1124,485,0);prop('hoop',846,852,2);prop('timer',1123,851,1);
    [[675,520],[1240,518],[675,842],[1240,847],[1000,1035]].forEach(function(x,i){prop(i%2?'timer':'hoop',x[0]-42,x[1]-75,i);pad(x[0],x[1],'sprint');});
    break;
  case 'rooms':
    R(0,607,w,214,c[2]);R(18,643,w-36,4,c[4]);R(18,793,w-36,4,c[4]);
    for(var a=0;a<9;a++)for(var b=0;b<4;b++){
      var x=53+a*215,y=78+b*350;
      box(x,y,186,133,c[2]);R(x+10,y+9,72,3,c[7]);R(x+107,y+120,52,4,c[4]);
      prop(d.keys[(a+b)%4],x+9,y+4,b);prop(d.keys[(a+b+1)%4],x+96,y+18,a);
      if(a%2===0&&b%2===0){pad(x+140,y+166,'rest');}
    }
    [[896,758],[1105,670],[574,690],[1459,721]].forEach(function(x){pad(x[0],x[1],'rest');});
    break;
  case 'cross':
    ellipse(w/2,h/2,755,531,c[2]);ellipse(w/2,h/2,736,513,c[3]);
    R(20,h/2-29,w-40,58,c[2]);R(w/2-38,22,76,h-44,c[2]);
    for(var a=0;a<7;a++)for(var b=0;b<4;b++){
      var x=173+a*270,y=170+b*360;
      if(Math.abs(y-h/2)<170&&Math.abs(x-w/2)<370)continue;
      R(x-15,y+47,145,28,c[2]);prop(d.keys[(a+b*3)%4],x,y,a+b);
    }
    prop('fountain',833,650,0);prop('arch',1100,644,2);
    [[860,761],[1140,737],[697,610],[1290,610]].forEach(function(x){pad(x[0],x[1],'supply');});
    break;
  case 'rows':
    R(22,643,w-44,126,c[2]);R(929,23,140,h-46,c[2]);
    for(var x=38;x<w;x+=83){R(x,651,46,1,c[5]);R(x,756,46,1,c[5]);}
    for(var a=0;a<11;a++)for(var b=0;b<6;b++){
      var x=72+a*172,y=142+b*206;
      if(Math.abs(y+50-h/2)<104||Math.abs(x+36-w/2)<92)continue;
      prop(b===0?d.keys[(a%3)+1]:'examdesk',x,y,a);
    }
    [[851,693],[1137,693],[1001,564]].forEach(function(x){pad(x[0],x[1],'answer');});
    break;
  case 'cells':
    R(4,584,w-8,276,c[2]);R(959,26,73,h-52,c[2]);
    for(var a=0;a<7;a++)for(var b=0;b<4;b++){
      var x=124+a*272,y=113+b*347;
      if(Math.abs(x-w/2)<180&&Math.abs(y-h/2)<170)continue;
      box(x-30,y+1,172,145,c[3]);R(x-12,y+128,126,2,c[7]);prop(d.keys[(a+b)%4],x,y,a);
      if(a%2===0)prop('vent',x+64,y+48,b);
    }
    [[891,766],[1113,838],[998,574],[603,708]].forEach(function(x){pad(x[0],x[1],'clean');});
    break;
  case 'stage':
    box(492,243,1016,900,c[3]);box(526,279,948,831,c[1]);ellipse(w/2,h/2,347,302,c[3]);ellipse(w/2,h/2,331,285,c[2]);
    box(714,379,556,144,c[4]);
    for(var a=0;a<4;a++)for(var b=0;b<4;b++){
      var x=238+a*489,y=148+b*317;
      if(Math.abs(x-w/2)<180&&Math.abs(y-h/2)<220)continue;
      prop(d.keys[(a+b)%4],x,y,a+b);
    }
    for(var a=0;a<5;a++){prop(a%2?'certificate':'podium',729+a*112,391,a);prop('audience',721+a*115,892,a);}
    prop('screen',848,513,0);prop('certificate',1094,514,1);
    for(var row=0;row<28;row++){
      var rY=474+row*17;
      for(var col=0;col<39;col++){
        var rX=691+col*16+(row%2?8:0);
        if((rX-w/2)*(rX-w/2)/104000+(rY-h/2)*(rY-h/2)/80000<1){
          P([rX,rY-2,rX+3,rY,rX,rY+2,rX-3,rY],row%4===0?'#735670':'#594461');
        }
      }
    }
    [[861,667],[1120,699],[1000,859]].forEach(function(x){pad(x[0],x[1],'focus');});
    break;
  }
  for(var i=0;i<302;i++){
    var x=21+Math.floor(rng()*(w-43)),y=35+Math.floor(rng()*(h-73)),l=2+Math.floor(rng()*5);
    R(x,y,l,1,i%3?c[3]:c[4]);if(i%7===0)R(x+2,y+1,2,2,c[4]);
  }
  [[w/2-80,h/2-117],[w/2-80,h/2+189],[262,106],[w-411,h-187]].forEach(function(s){
    box(s[0],s[1],160,29,c[0]);roomText8(g,d.room,s[0]+80,s[1]+12,12,c[6]);roomText8(g,d.en,s[0]+80,s[1]+24,8,c[5]);
  });
  for(var n=0;n<m.lamps.length;n++){
    var a=m.lamps[n],grad=g.createRadialGradient(a.x,a.y,5,a.x,a.y,a.r);
    grad.addColorStop(0,M.id==='dorm'?'rgba(255,197,131,.21)':'rgba(216,227,207,.15)');grad.addColorStop(1,'rgba(216,227,207,0)');
    R(a.x-a.r,a.y-a.r,a.r*2,a.r*2,grad);
  }
  m.props.sort(function(a,b){return a.base-b.base;});
  _mapCv[M.id]=p;return p;
}
