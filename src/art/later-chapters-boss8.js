/* The late-campus set has a unique bounding silhouette, front and weak point
   for every boss. Attack-family payloads are handled by the common wind-up. */
function laterBossArt8(id,st,f,ph){
  var d=LATE8[id],p=arcArt(80),R=p.R,P=p.P,L=p.L,E=p.E,D=p.D,C=p.C,
    c=d.theme,bg=c[0],shadow=c[1],base=c[3],edge=c[4],light=c[5],shine=c[6],trace=c[7],danger=c[8];
  var atk=st==='atk',dy=(st==='walk'?[1,0,-1,-1,0,1][f%6]:0);
  p.g.translate(0,dy);
  if(st==='die'){p.g.translate(f*1.3,f*2);p.g.scale(1-f*.038,1-f*.045);}
  function eye(x,y,r){
    E(x,y,r+3,r,bg).E(x,y,r,r-2,atk?danger:light).E(x,y,r-3,r-3,shadow).D(x-1,y-2,shine);
  }
  function strips(x,y,n){
    for(var i=0;i<n;i++)R(x,y+i*4,8+i%3*2,1,i%2?light:trace);
  }
  switch(id){
   case 'lab':
     P([5,64,14,47,17,26,29,15,29,8,47,8,47,15,59,24,62,48,74,62,69,72,53,73,48,65,31,65,26,74,11,73],bg)
     .P([8,63,17,47,20,27,31,17,31,10,45,10,45,18,56,26,59,50,71,62,67,69,55,71,49,62,28,63,25,71,13,71],base)
     .E(39,40,19,23,edge).R(22,29,34,22,trace).E(39,28,16,6,light).E(39,53,19,6,shadow)
     .R(23,27,3,23,shine).R(52,27,3,24,edge).R(33,9,12,7,light).R(36,2,5,6,danger)
     .P([12,61,22,48,24,58,20,67],light).P([56,54,66,60,68,66,60,67],light);
     eye(39,39,9);strips(5,29,4);strips(63,24,5);break;
   case 'gym':
     P([7,22,18,15,26,14,29,7,43,6,56,13,69,19,76,28,73,42,64,46,61,54,69,66,68,74,51,74,43,61,35,61,29,75,10,73,13,63,22,53,19,46,10,44,4,35],bg)
     .P([10,25,23,18,32,17,31,10,43,9,54,15,67,21,73,29,70,40,60,43,57,55,67,68,64,72,53,71,44,58,32,59,27,72,13,70,17,63,25,53,21,43,12,41,7,34],base)
     .P([21,29,31,22,47,22,59,29,55,51,42,56,29,53],danger)
     .L(27,31,48,51,shine).L(41,26,57,37,light).R(29,16,26,5,shine)
     .R(14,59,12,5,trace).R(57,65,12,5,trace).R(26,10,30,4,light);
     eye(41,24,6);p.R(6,29-f%4,5,8,light).R(69,30+f%4,5,9,light);
     P([35,35,42,34,39,40,45,41,35,49,38,42,32,41],shine);break;
   case 'dorm':
     P([17,11,29,10,35,5,45,5,50,12,62,14,70,28,71,54,63,67,51,71,23,70,10,61,5,50,6,29],bg)
     .P([19,14,28,13,36,8,44,8,48,15,60,17,67,29,68,53,61,64,49,68,24,67,12,59,8,48,9,30],base)
     .E(39,36,24,19,edge).E(39,36,20,16,trace).E(39,36,13,11,shadow)
     .R(13,52,55,6,darkOr8(c)).R(17,55,46,3,light).R(32,55,16,6,bg).D(50,59,shine);
     E(39,32,9,6,light).E(39,32,4,6,bg).D(39,31,shine)
     .L(15,40,24,44,shine).L(64,40,55,44,shine);
     var dx=atk?4:0;
     P([67,23-dx,72,18-dx,76,25-dx,74,34-dx,69,36-dx],light).R(69,26-dx,5,3,shine)
      .L(12,22,3,19,edge).R(3,15,7,8,trace).R(5,17,3,4,shine);break;
   case 'plaza':
     P([5,18,12,10,30,8,36,13,45,13,50,7,68,11,76,18,77,51,70,62,55,63,48,70,33,70,24,64,10,61,3,53],bg)
     .P([7,20,13,12,29,10,36,16,46,16,51,10,66,13,73,19,74,50,69,59,53,60,46,67,35,67,24,61,11,58,6,51],base)
     .E(21,34,13,19,edge).E(61,34,12,18,edge).E(21,34,10,15,shadow).E(61,34,9,14,shadow)
     .E(21,34,5,9,atk?danger:light).E(61,34,5,8,atk?danger:light).E(21,34,3,4,trace).E(61,34,3,4,trace)
     .P([30,47,39,42,49,47,48,58,41,63,33,58],trace).R(33,53,14,3,shine)
     .L(16,12,30,17,shine).L(53,13,67,17,shine).D(11,11,danger).D(72,13,danger);
     if(ph){R(19,29,4,7,danger).R(59,29,4,7,danger);}
     break;
   case 'exam':
     P([18,13,36,8,62,11,71,20,67,44,62,57,58,71,44,73,37,65,21,72,10,68,8,50,12,38,9,26],bg)
      .P([20,15,37,10,61,13,68,22,64,43,60,56,56,69,45,70,37,63,22,69,13,66,11,50,15,39,12,26],edge)
      .P([18,21,37,16,60,18,62,37,56,53,42,59,26,53,15,39],shine)
      .P([52,18,60,19,61,30,49,26],light).L(21,27,44,25,base).L(19,31,51,28,trace).L(21,37,49,35,base)
      .R(16,50,45,6,shadow).R(19,52,40,2,light).P([50,47,65,38,75,27,78,30,72,44,56,53],danger);
     eye(38,42,7);R(35,7,4,5,trace).R(41,3,4,7,light);break;
   case 'under':
     P([12,24,23,15,27,7,47,7,59,14,69,23,72,43,66,60,73,68,69,73,53,67,50,75,35,72,29,65,19,73,9,73,9,66,16,54,5,46,6,33],bg)
      .P([14,26,25,17,30,10,46,10,57,16,66,25,69,43,63,60,70,68,67,70,52,64,48,71,37,69,29,62,18,70,13,70,12,66,19,54,8,45,9,34],base)
      .E(39,39,24,23,trace).E(40,38,20,18,edge).P([24,31,32,22,49,23,57,33,58,46,50,54,25,48],light)
      .E(42,39,13,11,shadow).E(41,38,10,8,danger).E(40,37,7,6,base).D(35,32,shine)
      .L(17,56,10,61,trace).L(56,52,64,66,light).L(35,55,39,67,trace);
     for(var j=0;j<4;j++){var x=15+j*14,y=25+(j%2)*22;E(x,y,3,4,shine);D(x+1,y-1,light);}
     break;
   case 'core':
     P([9,38,4,25,8,12,23,9,32,14,39,6,47,3,56,9,63,8,72,14,76,26,72,39,65,44,61,57,66,66,58,74,34,74,21,67,23,59,14,51],bg)
      .P([12,36,7,25,11,14,22,12,32,17,41,8,47,6,55,12,63,11,70,16,73,27,69,37,63,43,58,57,63,66,56,71,34,71,24,66,26,58,16,49],base)
      .P([25,28,46,16,65,29,60,51,45,63,28,53],edge)
      .P([29,31,47,19,60,31,54,49,44,57,30,49],trace)
      .L(31,32,47,22,shine).L(54,47,45,55,light)
      .E(15,27,7,9,shadow).E(66,27,7,9,shadow).R(13,25,4,4,light).R(64,25,4,4,light)
      .P([25,62,45,66,62,62,60,68,46,72,27,67],light);
     eye(45,38,10);if(ph===2){L(30,30,55,46,shine).L(56,29,32,47,shine);}break;
  }
  if(atk){
    var pos=id==='core'?[45,38]:id==='gym'?[41,27]:id==='plaza'?[39,49]:[40,37];
    flash8(p,pos[0],pos[1],4+f%4,light,shine);
  }
  if(ph){ring8(p,39,64,26+ph*4,7+ph,ph===2?danger:light);D(75,39,shine);}
  if(st==='hit'){p.g.globalCompositeOperation='source-atop';p.g.globalAlpha=.28;p.R(0,-2,80,82,shine);p.g.globalAlpha=1;p.g.globalCompositeOperation='source-over';}
  if(st==='die'&&f>1){flash8(p,18+f*3,20+f*4,4,trace,shine);flash8(p,68-f*4,56-f*3,6,light,shine);}
  return pxOutline(p.c,bg);
}
function darkOr8(c){return c[0];}
var lateMoteCache8=Object.create(null);
function laterFoeArt8(id,st,f){
  var k=id+st+f,z=lateMoteCache8[k];if(z)return z;
  var d=LATE8[id],p=arcArt(40),c=d.theme,ink=c[0],mid=c[4],lit=c[5],white=c[6],link=c[7],hit=c[8];
  p.g.translate(0,[0,-1,-3,-2,0,1][f%6]);if(st==='die'){p.g.translate(0,f*2);p.g.scale(1-f*.036,1-f*.06);}
  var a=p.P,e=p.E,r=p.R,l=p.L;
  switch(id){
  case 'lab':a([10,11,17,11,17,5,23,5,23,11,29,15,32,28,25,33,13,33,7,29],ink)
    .P([12,13,18,13,18,6,22,6,22,13,27,16,30,27,25,31,14,31,9,28],link)
    .R(10,23,20,4,lit).R(18,7,4,1,white).D(14,25,white).D(26,24,white);break;
  case 'gym':a([4,19,14,16,16,8,20,7,23,16,28,20,34,23,36,30,31,34,12,32,5,27],ink)
    .P([6,21,15,18,17,10,20,9,22,17,27,22,33,24,34,29,30,32,13,30,7,26],hit)
    .L(12,21,24,24,white).L(17,19,23,21,lit).L(9,28,30,30,link);break;
  case 'dorm':a([8,12,16,10,23,12,32,13,35,25,31,31,23,30,15,32,9,29,5,21],ink)
    .P([9,14,16,12,24,14,30,14,33,25,29,29,22,28,15,30,10,28,7,21],link)
    .L(10,16,17,14,white).L(26,15,30,18,white).L(13,22,17,23,ink).L(22,23,28,21,ink)
    .R(16,27,9,1,lit);break;
  case 'plaza':a([10,17,29,8,35,9,34,30,13,26,7,24,7,21],ink)
    .P([12,18,29,10,33,11,32,28,14,24,9,23,9,21],lit)
    .E(31,19,5,8,hit).E(31,19,3,5,mid).R(9,20,5,3,traceColor8(c)).R(15,25,6,4,white);break;
  case 'exam':p.R(7,22,26,9,ink).R(9,23,22,6,mid).P([13,22,15,15,17,14,17,8,24,8,25,14,27,15,29,22],hit)
    .R(17,9,7,2,white).R(11,25,18,2,lit);break;
  case 'under':e(20,23,13,9,ink).E(20,22,11,8,link).E(20,21,7,5,lit).R(13,27,15,3,mid)
    .R(15,20,3,3,ink).R(22,20,3,3,ink).D(13,18,white).D(26,26,white);break;
  case 'core':a([7,25,15,12,25,9,35,23,27,32,13,31],ink).P([9,25,16,14,24,11,33,23,26,30,14,29],link)
    .P([19,17,25,21,24,25,16,23],white).L(26,24,31,21,lit).D(17,24,ink).D(23,24,ink);break;
  }
  if(st==='atk')flash8(p,28,12+(f%3),3,lit,white);
  if(st==='hit'){p.g.globalCompositeOperation='source-atop';p.g.globalAlpha=.34;r(0,0,40,40,white);p.g.globalAlpha=1;p.g.globalCompositeOperation='source-over';}
  return lateMoteCache8[k]=pxOutline(p.c,ink);
}
function traceColor8(c){return c[7];}

function laterExamPlan8(e,n){
  var id=BOSS8_ART[e.kind].late,d=LATE8[id],p=G.player,q=e.bossPhase,ang=Math.atan2(p.y-e.y,p.x-e.x),
    z=[],sh=[],mob=[],t=[.98,.85,.79][q],dmg=e.dmg,a=Math.cos(ang),b=Math.sin(ang),c=31+3*q;
  function line(x,y,direction,count,step,kind){
    for(var i=0;i<count;i++){if(i===(e.turn8%3)+1)continue;var offset=(i-(count-1)/2)*step;
      var xx=clamp(x-Math.sin(direction)*offset,4,WORLD_W-4),yy=clamp(y+Math.cos(direction)*offset,4,WORLD_H-4);
      volley8(sh,xx,yy,direction,1,0,104+q*10,4.3,dmg*.67,kind||'page');
    }
  }
  function burst(x,y,bias,count,kind,speed){volley8(sh,x,y,bias,count,Math.PI*2/count,speed||86+q*14,4.2,dmg*.71,kind||'soup');}
  function seal(x,y,r,k){dzone8(z,x,y,r,dmg*.89,k||'seal');}
  function fan(x,y,a,size,k){volley8(sh,x,y,a,size,.19,113+q*8,4.8,dmg*.72,k||'page');}
  function ring(x,y,count,dist,rr,k){for(var i=0;i<count;i++){var a=ang+i*Math.PI*2/count;seal(x+Math.cos(a)*dist,y+Math.sin(a)*dist,rr,k);}}
  function summon(x,y,k){mob.push({x:clamp(x,17,WORLD_W-17),y:clamp(y,17,WORLD_H-17),kind:k||'e8'+id});}
  switch(id){
  case 'lab':
    if(n===0){line(e.x+a*32,e.y+b*32,ang,5+q,23,'page');line(p.x-a*126,p.y-b*126,ang+1.57,3+q,24,'page');}
    if(n===1){seal(p.x,p.y,c,'seal');ring(e.x,e.y,3+q,61,20,'paper');}
    if(n===2){line(p.x-a*113,p.y-b*113,ang,7+q,24,'tray');if(q)fan(e.x,e.y,ang+.27,4,'page');}
    if(n===3){burst(e.x,e.y,ang+.4,9+2*q,'soup');if(q===2)summon(e.x+30,e.y-37);t+=.14;}break;
  case 'gym':
    if(n===0){fan(e.x,e.y,ang,5+q,'tray');seal(p.x+b*27,p.y-a*27,c);}
    if(n===1){line(p.x+135,p.y,Math.PI,5+q,24,'tray');if(q)line(p.x-126,p.y,0,4+q,28,'tray');}
    if(n===2){for(var i=0;i<4+q;i++)seal(e.x+a*(55+i*37),e.y+b*(55+i*37),c-7,'mark');}
    if(n===3){ring(p.x,p.y,4+q,67,c-9,'paper');for(var k=0;k<2+q;k++)summon(e.x+35*Math.cos(k*2.1),e.y+38*Math.sin(k*2.1));}break;
  case 'dorm':
    if(n===0){ring(p.x,p.y,3+q,62,c-4,'silence');t+=.14;}
    if(n===1){seal(p.x,p.y,c+2,'silence');line(e.x,e.y,ang,5+q,19,'page');}
    if(n===2){fan(e.x,e.y,ang+.18,6+q,'soup');fan(e.x,e.y,ang+Math.PI,3+q,'soup');}
    if(n===3){line(p.x-138,p.y,0,4+q,24);line(p.x,p.y-138,Math.PI/2,4+q,26);seal(e.x,e.y,c+11,'silence');t+=.17;}break;
  case 'plaza':
    if(n===0){burst(e.x,e.y,ang,8+2*q,'soup');burst(e.x,e.y,ang+.25,5+q,'page',65+q*7);}
    if(n===1){fan(e.x,e.y,ang,7+q,'page');ring(p.x,p.y,3,59,19,'paper');}
    if(n===2){line(p.x-143,p.y,0,6+q,25,'tray');line(p.x+143,p.y,Math.PI,6+q,25,'tray');t+=.13;}
    if(n===3){seal(e.x,e.y,64+q*9,'soup');for(var j=0;j<3+q;j++)summon(e.x+Math.cos(j*2.3)*82,e.y+Math.sin(j*2.3)*82);if(q===2)burst(e.x,e.y,ang+.3,10,'tray');}break;
  case 'exam':
    if(n===0){seal(p.x,p.y,c+7,'mark');ring(e.x,e.y,3,83,23,'seal');}
    if(n===1){line(p.x-a*120,p.y-b*120,ang,8+q,23);if(q)line(p.x+b*120,p.y-a*120,ang+1.57,5+q,23);}
    if(n===2){seal(p.x-50,p.y+18,c,'paper');seal(p.x+50,p.y-18,c,'paper');if(q)seal(p.x,p.y+68,23,'mark');}
    if(n===3){ring(p.x,p.y,5+q,61,c-7,'seal');burst(e.x,e.y,ang+.23,8+2*q,'page');t+=.2;}break;
  case 'under':
    if(n===0){fan(e.x,e.y,ang,7+q*2,'soup');if(q)fan(e.x,e.y,ang+1.45,5+q,'tray');}
    if(n===1){ring(e.x,e.y,4+q,97,c-5,'soup');seal(p.x,p.y,19,'seal');t+=.2;}
    if(n===2){line(p.x-109,p.y,0,5+q,28);line(p.x+109,p.y,Math.PI,5+q,26);seal(p.x,p.y,c-9,'mark');}
    if(n===3){for(var o=0;o<2+q;o++){var xx=e.x+82*Math.cos(o*2.3),yy=e.y+82*Math.sin(o*2.3);seal(xx,yy,24,'soup');summon(xx,yy);}burst(e.x,e.y,ang,7+q,'soup');}break;
  case 'core':
    if(n===0){ring(p.x,p.y,5+q,72,25,'seal');if(q)fan(e.x,e.y,ang,5+q,'page');}
    if(n===1){var x1=p.x-a*139,y1=p.y-b*139;line(x1,y1,ang,7+q,24,'tray');line(p.x+b*140,p.y-a*140,ang+1.57,5+q,32);}
    if(n===2){seal(p.x,p.y,c+5,'mark');ring(e.x,e.y,4+q,104,28,'paper');t+=.22;}
    if(n===3){burst(e.x,e.y,ang+.13,10+q*3,'soup',100+q*12);burst(e.x,e.y,ang+.37,7+q,'page',62+q*9);if(q)seal(p.x+b*40,p.y-a*40,c-3,'mark');t+=.2;}break;
  }
  if(G.ebullets.length>460&&sh.length)return null;
  return {n:n,name:d.pattern[n],t:t,max:t,z:z,shot:sh,mob:mob,x:e.x,y:e.y,phase:q,color:d.theme[8]};
}
