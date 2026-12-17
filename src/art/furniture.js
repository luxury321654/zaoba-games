/* Hand-plotted campus props at game-pixel scale. Style variants are deterministic
   and cached; only declared footprints collide. Top art extends behind feet. */
var CAMPUS_PROPS8={
  desk8:[54,46,6,24,43,16],seat8:[23,29,4,14,15,11],blackboard8:[148,58,5,44,138,10],
  notice8:[58,46,4,36,48,7],dais8:[118,58,5,42,109,11],locker8:[53,73,4,48,45,20],
  water8:[34,55,3,36,28,13],plant8:[39,66,8,52,22,10],waste8:[26,31,5,19,16,10],
  stacks8:[87,75,4,41,78,27],table8:[100,55,7,28,85,22],
  deskLib8:[124,66,5,39,113,20],press8:[47,43,4,26,37,12],
  diner8:[107,65,5,25,97,29],counter8:[147,76,5,50,137,19],
  vend8:[48,74,6,43,36,24],pots8:[49,44,6,23,36,15],
  queue8:[83,29,5,20,72,6],stair8:[110,68,9,42,89,17],timetable8:[109,49,5,35,99,11]
};
var campusPropCache8={};
function prop8(name,variant){
  var id=name+'!'+variant,old=campusPropCache8[id];
  if(old)return old;
  var gkey=CAMPUS_PROPS8[name],sw=gkey[0],sh=gkey[1],p=arcArt(Math.max(sw,sh)),x=p.g,
  R=p.R,P=p.P,D=p.D,L=p.L,C=p.C,E=p.E,ink='#191b2c',paper='#efdcad',wood='#8f623f',edge='#50394a',metal='#53617a',steel='#99a6af',cream='#ffe6a3',A=ARC_NAVY;
  var seed=name.split('').reduce(function(s,c){return s*31+c.charCodeAt(0);},variant+11);
  var rnd=mkRnd(seed);
  function shadow(ax,yy,ww,h){R(ax,yy,ww,h,'#18202f').R(ax+4,yy+3,ww-6,h,'#222638');}
  function grains(ax,y,w,h,tones){
    for(var k=0;k<24;k++){var px=ax+Math.floor(rnd()*(w-9)),py=y+Math.floor(rnd()*h);R(px,py,3+Math.floor(rnd()*6),1,tones[k%tones.length]);}
  }
  function paper8(cx,cy,k,col){
    R(cx+2,cy+2,10+k,7+k,'#715559').R(cx,cy,10+k,7+k,col)
      .R(cx+1,cy+1,8+k,1,'#ffefc5').R(cx+2,cy+3,5+k,1,'#b89185').R(cx+2,cy+5,4+k,1,'#be9f98');
    if(k>1)R(cx+6,cy+6,2,1,'#cd5960');
  }
  function plaque(cx,cy,w,h,text,fg,bg){
    R(cx-1,cy-1,w+2,h+2,ink).R(cx,cy,w,h,bg);x.fillStyle=fg;x.font=Math.min(11,h-4)+'px "FusionPixel","Noto Sans CJK SC",sans-serif';
    x.textAlign='center';x.fillText(text,cx+w/2,cy+h-3,w-3);
  }
  function frame8(ax,ay,w,h,f,bg,top){
    R(ax,ay,w,h,ink).R(ax+1,ay+1,w-2,h-2,f).R(ax+3,ay+3,w-6,h-6,bg)
     .R(ax+2,ay+2,w-4,1,top).R(ax+3,ay+h-3,w-6,1,'#b57850');
  }
  function bookrow(ax,ay,n,w,k){
    for(var z=0;z<n;z++){
      var cl=['#b68059','#865773','#547a87','#a88e57','#627d64','#b99d89','#707495'][(z+k*2)%7],hh=8+Math.floor(rnd()*5);
      R(ax+z*w,ay-hh,w-1,hh,cl).R(ax+z*w,ay-hh,w-1,1,shade8(cl,40)).R(ax+z*w+1,ay-hh+2,1,hh-3,'#e3bf89').D(ax+z*w+2,ay-3,shade8(cl,-26));
    }
  }
  switch(name){
    case 'desk8': {
      shadow(5,34,46,7);
      // Draw both leg braces separately; a teal-blue metal chassis reads
      // against the desks' orange lacquer under the window beam.
      var warm=['#bd7a48','#bc7e52','#a66b55'][variant%3];
      var gold=['#e5a45f','#d99a62','#d28a64'][variant%3];
      var rail='#4c4c69',light='#8b92a1';
      R(7,22,6,20,ink).R(9,22,3,18,rail).R(10,24,1,12,'#a2a3ac')
       .R(40,22,7,20,ink).R(42,23,3,17,rail).D(43,39,'#979ca5')
       .R(12,33,29,3,'#373850').R(13,33,27,1,'#667188')
       .R(8,40,8,2,'#293144').R(39,40,8,2,'#293144')
       .P([0,17,7,7,48,7,53,12,53,23,50,29,2,29,0,25],'#181e33')
       .P([2,17,8,9,47,9,51,13,51,19,49,24,4,25,2,23],warm)
       .P([3,17,8,9,47,9,51,13,50,17,46,20,4,20],gold)
       .P([4,22,50,21,48,26,5,27], '#89564a')
       .R(6,23,38,1,'#a86b4f').R(6,26,34,1,'#62394b')
       .L(5,17,10,10,'#f5c481').L(10,10,45,10,'#efb575')
       .L(6,20,48,20,'#e2a772').L(5,21,49,21,'#794a47')
       .D(10,26,light).D(43,25,light);
      grains(9,12,36,6,['#edaa6b','#a46e55','#ce925d']);
      R(11,13,11,1,'#eab581').R(31,16,9,1,'#8e5a52');
      if(variant%3===0){
        P([14,11,28,10,33,16,29,19,14,19,12,17],'#97605b').P([14,11,28,10,31,16,29,17,14,18,13,16],'#ead7ae');
        R(16,12,10,1,'#fff0c7').R(16,14,11,1,'#b79686').R(17,16,6,1,'#ac8888');R(37,15,8,1,'#e96667').D(37,15,'#fff4bd');
      }else if(variant%3===1){
        P([28,10,39,9,46,14,42,18,27,19,24,17],'#395476').P([28,10,39,10,43,14,40,16,28,18,25,16],'#8198ad')
         .L(28,10,39,10,'#bed3cf').L(28,17,41,15,'#e9e4c1');
        paper8(10,11,0,'#e4d3a9');
      }else{
        R(30,10,11,8,'#764f68').R(31,11,9,5,'#db9087').R(32,12,5,1,'#e8c8ac');
        R(15,13,10,1,'#99654b').R(13,12,2,1,'#ffd592');
      }
      break;
    }
    case 'seat8':
      shadow(4,23,17,4);R(4,16,3,11,ink).R(5,17,1,8,metal).R(17,16,3,11,ink).R(18,18,1,7,metal).R(5,20,14,2,edge);
      frame8(3,5,17,13,wood,'#ad7953','#cf9985');R(5,14,13,3,edge);P([2,17,6,14,18,14,21,17,19,22,3,22],ink)
      .R(4,17,15,3,'#b48153').R(4,17,14,1,'#dbab77');break;
    case 'blackboard8':
      shadow(9,46,133,8);frame8(1,5,145,45,'#8c685a','#284852','#d29d76');
      R(6,9,136,35,'#31555a').R(7,10,135,2,'#466967').R(8,42,131,2,'#214148').R(8,44,131,2,'#3f7871');
      plaque(12,14,60,17,'早八点名',cream,'#31565d');
      x.fillStyle='#9cb9a6';x.font='10px "FusionPixel",monospace';x.textAlign='left';x.fillText('f(x) = x² + 1',84,27);x.fillText('迟到名单：',13,39);
      R(68,35,32,1,'#649182').R(70,37,28,1,'#859b82').R(107,34,27,1,'#90a983').R(106,38,23,1,'#729382');
      R(10,48,134,3,'#c79778').R(103,46,12,2,'#eee2c4').R(37,46,8,3,'#87666c');break;
    case 'notice8':
      shadow(4,36,47,7);frame8(2,3,51,34,'#624756','#9e8266','#dcaa7c');
      paper8(8,9,5,paper);paper8(26,15,3,'#e2bd96');paper8(34,7,4,'#cf9f99');
      plaque(6,24,43,10,'值日 / 07:58',cream,'#6c5774');break;
    case 'dais8':
      shadow(4,48,110,6);frame8(3,10,112,40,wood,'#714c40','#c0986e');
      R(6,17,106,10,'#ae7e5a').R(7,18,103,2,'#c69664').R(10,30,96,13,'#895940').R(22,33,18,7,edge).R(47,33,18,7,edge).R(73,33,18,7,edge);
      paper8(65,12,3,paper);R(12,9,10,10,ink).R(13,10,8,7,'#ac885d').R(14,11,7,1,'#e4ad6d').R(11,45,95,2,'#bd8457');break;
    case 'locker8':
      shadow(4,63,45,7);frame8(2,6,49,61,'#637d87','#384b61','#afd0ca');
      for(var a=0;a<3;a++){
        var h=6+a*14;R(h,10,12,52,a%2?'#65818b':'#728b93').R(h,11,1,50,'#a0aca6').R(h+2,15,7,1,metal).R(h+2,18,7,1,metal).R(h+2,21,7,1,metal);
        R(h+8,36,2,7,ink).R(h+8,36,1,6,steel).R(h+3,30,5,3,'#c49878');D(h+4,31,cream);
      }break;
    case 'water8':
      shadow(6,46,24,6);frame8(4,17,25,34,'#879fa9','#b7bfc0','#e0dad0');R(8,24,16,12,'#4b5d73').R(9,26,14,7,'#6f8297')
      .R(11,24,2,5,'#ce7775').R(18,24,2,5,'#87ceda').R(10,32,12,2,ink).R(10,45,12,2,'#94a5a4');
      P([7,16,7,6,10,3,23,3,26,6,26,16,22,19,11,19],ink)
       .P([8,15,8,6,11,4,22,4,25,6,25,15,22,17,12,17],'#668fa7')
       .L(10,7,13,5,'#c1e3e9').R(10,11,14,3,'#88b4c1').R(12,5,4,7,'#a4d0db');break;
    case 'plant8':
      shadow(9,56,22,5);P([6,48,32,48,28,62,12,62],ink).P([8,49,30,49,26,60,13,60],'#a36c61')
       .R(7,48,24,4,'#e2a37f').R(12,53,5,6,'#bf8f6f').R(22,52,5,7,'#805663').R(10,49,19,1,'#674e4b');
      for(var v=0;v<10;v++){
        var h=11+Math.floor(rnd()*34),dx=5+Math.floor(rnd()*30),shy=v%3===0?'#688c72':'#446e70';
        P([19,50,dx-5,h+6,dx-4,h,dx+3,h+2,dx+6,h+9,21,50],ink)
        .P([19,48,dx-4,h+7,dx-3,h+2,dx+3,h+4,dx+4,h+8,21,48],shy).L(dx,h+6,20,46,'#86a87b');
      }break;
    case 'waste8':
      E(13,26,10,4,ink).P([3,9,22,9,19,28,6,28],ink).P([5,10,20,10,18,26,7,26],metal).E(13,10,9,3,steel).E(13,9,7,2,ink).R(7,14,2,11,'#8e9da9').R(16,14,2,11,'#606173')
      .D(11,10,paper).R(9,8,4,3,paper).D(12,7,paper);break;
    case 'stacks8':
      shadow(5,61,78,9);frame8(1,4,84,65,'#624c43','#3d3a46','#b69571');
      for(var r=0;r<4;r++){var gy=18+r*14;R(5,gy+2,76,3,'#987852').R(6,gy+2,74,1,'#c19a72');bookrow(7,gy+2,18,4,r+variant);}
      R(41,7,3,58,'#986a55').R(42,8,1,56,'#c09b79').R(4,6,78,4,'#7a614c').R(36,57,12,4,'#af9776');break;
    case 'table8':case 'diner8':
      shadow(5,49,93,9);R(8,30,5,23,ink).R(10,32,2,19,steel).R(sw-15,31,6,21,ink).R(sw-13,31,2,20,steel)
      .P([2,20,11,12,sw-8,12,sw-3,21,sw-6,35,4,35],ink)
      .P([4,21,12,14,sw-9,14,sw-5,22,sw-8,33,6,33],name==='table8'?'#83604d':'#687d8b')
      .P([5,21,12,14,sw-9,14,sw-5,21,sw-14,26,12,26],name==='table8'?'#ac8963':'#a5afb1')
      .L(13,15,sw-10,15,'#d0b895').R(12,27,sw-25,2,name==='table8'?'#c79a74':'#bdc2b8');
      grains(14,17,sw-29,7,name==='table8'?['#c59c75','#957966']:['#bac8c3','#95a5a7']);
      if(name==='table8'){
        R(17,11,7,4,'#ac784f').R(20,3,1,10,ink).P([15,5,18,0,23,0,27,6],ink).P([16,5,18,1,22,1,25,5],'#b8945b')
        .R(17,5,7,1,cream);paper8(36,16,3,paper);paper8(57,15,2,'#d0c1a4');R(75,16,9,8,'#8c626c').R(76,17,6,5,'#bb8491');
      } else {
        E(27,19,10,4,metal).E(27,18,8,3,paper).R(24,16,4,2,'#cc775f').D(29,17,'#809577');
        E(66,21,11,4,'#cc987a').E(66,20,8,3,warmRice8()).R(63,18,4,2,'#729575').R(73,20,8,1,'#6b5b6e');
        R(18,42,71,7,'#714e58').R(19,41,69,4,'#b77863').R(20,41,66,1,'#dfaa89');
      }break;
    case 'deskLib8':
      shadow(5,56,112,7);frame8(3,14,118,43,'#916f4e','#5e574a','#caab79');
      R(7,17,110,13,'#a48258').R(6,30,111,3,'#d1ac7d').R(9,41,106,8,'#745949');
      plaque(26,36,71,12,'借阅服务台',paper,'#485260');paper8(14,19,3,paper);
      R(85,13,18,13,ink).R(87,15,14,8,'#567f80').R(88,16,12,1,'#a7a892').R(92,23,3,4,metal);
      R(58,19,19,5,'#9d5872').R(59,18,15,3,'#cab092');break;
    case 'press8':
      shadow(4,33,39,8);frame8(3,12,41,26,'#778b95','#46596f','#a8b6b4');
      R(7,10,31,10,metal).R(8,10,29,4,'#9eaeb5').R(11,14,10,3,'#dbe0d6').R(25,12,10,1,'#494751')
      .R(11,24,26,6,'#2b3e55');paper8(16,26,3,paper);R(33,23,4,2,'#a7bc80');break;
    case 'counter8':
      shadow(3,62,140,9);frame8(2,14,143,53,'#7a8e99','#505e71','#c4c4b1');
      R(5,43,137,9,'#909faa').R(4,52,138,2,'#d1c8b5');
      R(9,56,129,7,'#80596a').R(12,57,123,1,'#b77f73');
      R(8,19,133,22,'#68818b').R(9,20,130,1,'#bac8c0');
      for(var d=0;d<6;d++){
        var px=12+d*21;frame8(px,22,19,15,metal,['#b77f61','#a4a27a','#b7956e','#94535f','#759883','#c08e6c'][d],'#bfbbaa');
        for(var e=0;e<7;e++)D(px+3+Math.floor(rnd()*13),25+Math.floor(rnd()*8),e%2?'#e5bf8b':'#b9906a');
        L(px+12,23,px+17,16,'#d9d9cb');
      }
      plaque(52,4,44,13,'窗口 03',cream,'#8c4656');R(1,14,4,31,'#ccd1ca').R(141,15,4,29,'#ccd1ca');break;
    case 'vend8':
      shadow(5,64,37,7);frame8(3,3,43,63,'#98566a','#51394a','#cb8e83');
      frame8(8,9,22,35,'#9fa6a3','#3d5263','#c9cbb5');
      for(var d=0;d<12;d++){
        var px=11+(d%4)*4,yy=14+Math.floor(d/4)*9;
        R(px,yy,3,5,['#d78a6f','#a1b07d','#d9b783','#798ba8'][d%4]).D(px,yy,'#f2d397');
      }
      R(8,21,21,1,'#9ca9a9').R(8,30,21,1,'#9ca9a9').R(8,39,20,1,'#9ca9a9').R(33,16,9,10,'#a7b583').R(34,17,7,3,'#d6dca5')
      .R(31,31,10,10,'#595263').R(33,33,8,1,'#d2ae83').D(34,36,'#ee9170').R(9,48,28,9,ink).R(11,49,24,3,'#7e6d70');break;
    case 'pots8':
      E(22,37,21,5,ink).P([3,15,43,15,40,34,33,39,13,39,6,34],ink).E(23,18,21,8,metal)
      .E(23,17,19,6,'#a5ada9').P([5,18,16,23,31,22,41,18,38,32,32,36,13,36,8,32],'#7e9097')
      .L(7,23,12,32,'#d2c9b4').L(12,32,25,34,'#b5bdb5').E(23,16,14,4,'#946147').E(23,15,11,3,'#d19a64').D(18,15,'#d5b97a');
      R(1,20,6,3,'#b9b7ac').R(40,18,8,4,'#b9b7ac');break;
    case 'queue8':
      E(8,24,7,3,ink).E(75,24,7,3,ink).R(8,7,2,17,steel).R(74,7,2,17,steel)
      .C(9,8,2,cream).C(75,8,2,cream).P([9,10,27,14,54,14,75,10,75,15,55,18,27,18,9,15],'#9c6370')
      .L(11,10,29,15,'#d69282').L(29,15,54,15,'#e0aa95').L(55,15,73,11,'#d69282');break;
    case 'stair8':
      shadow(7,52,96,10);
      P([4,18,104,18,102,53,8,53],ink).P([8,20,101,20,99,51,11,51],'#525772');
      for(var d=0;d<6;d++){R(10+d,22+d*5,91-d*2,3,d%2?'#728389':'#7e8c98').R(10+d,23+d*5,91-d*2,1,'#acae9e');}
      L(8,21,17,53,'#c7ba92').L(100,21,94,53,'#cca883').R(12,51,84,4,edge);break;
    case 'timetable8':
      frame8(3,5,103,38,'#726179','#3b425d','#bba383');
      plaque(9,8,91,16,'校园异常放送',cream,'#333d56');
      for(var q=0;q<12;q++)R(10+q*7,29,5,4,q%3===0?'#c88b72':'#778a89');
      R(13,34,21,2,'#a0a783').R(55,34,42,2,'#869393');break;
  }
  var out=mkCanvas(sw,sh);out.getContext('2d').drawImage(p.c,0,0);
  return campusPropCache8[id]=out;
}
function warmRice8(){return '#eee0bd';}
