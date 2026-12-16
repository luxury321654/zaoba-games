/* Rush-hour cast • authored in 32px. Rendering stays local and crisp even offline.
   Animations share a foot pivot; jackets, shoes and hair follow the equipped skin. */
var _heroSpr={};
function heroSprite(cid,pal,st,f){
  var key=cid+'|'+pal.id+'|'+st+'|'+f;
  if(_heroSpr[key])return _heroSpr[key];
  var p=Pix(32,32),R=p.R,D=p.D,L=p.L,C=p.C;
  var ink='#0d1028',white='#fff9e6',blue='#c6daf9',gold='#ffbf18',orange='#e66c11',red='#f32930',redD='#a1112d',
      face=pal.skin,shadow='#ed9268',cloth=pal.body,trim=pal.stripe,shade=pal.legs,hair=pal.hair,shine='#5b4565';
  var atk=st==='attack',walking=st==='walk',win=st==='win',sad=st==='hurt'||st==='dead',raised=win||atk;
  var pulse=(f===1||f===2)?1:0, bob=walking?(f%2):(-pulse), step=walking?[3,0,-3,0][f%4]:0;
  if(win)bob=-1; if(sad)bob=1;
  if(cid==='juan'&&pal.id==='j1'){hair='#191a49';shine='#4844a2';shade='#203681';cloth='#2d64ea';trim=white;}
  if(cid==='sport'||cid==='banzhang')shine='#773d41';
  if(cid==='xuejie'||cid==='liandan')shine='#70446b';
  function shoe(x,y){
    R(x,y-4,4,4,shade).R(x,y-4,1,3,trim).R(x,y-1,5,2,ink).R(x+1,y-2,4,2,white).R(x+4,y-1,2,1,white).D(x+1,y-1,cloth);
  }
  shoe(10-step,29-(step<0?2:0));
  shoe(17+step,29-(step>0?2:0));
  p.g.save();p.g.translate(atk?1:0,bob);
  // Signature silhouettes behind the head.
  if(cid==='juan'||cid==='banzhang'){
    R(4,15,8,10,ink).R(5,14,6,10,orange).R(5,15,5,7,gold).R(6,15,3,1,white)
    .R(3,17,3,5,ink).R(4,17,1,4,'#6ec9ff').R(3,17,3,1,white).R(5,21,4,1,orange);
  }
  if(cid==='xuejie'){
    C(8,8,4,hair).R(4,10,4,8,hair).R(3,16,4,4,hair).R(2,19,3,2,hair).R(5,11,1,6,shine).R(6,8,3,3,red);
  }
  if(cid==='cike'||cid==='dongmian'){
    R(5,17,11,5,shade).R(3,16+pulse,6,3,cloth).R(1,15+pulse,4,3,cloth).R(2,15+pulse,2,1,trim);
  }
  // Coat, pocket and sleeves.
  R(9,17,13,9,ink).R(10,18,11,7,shade).R(11,18,10,6,cloth)
  .R(14,18,5,6,trim).R(14,18,1,6,white).R(18,22,1,2,blue)
  .R(15,18,3,2,shadow).R(11,20,1,4,trim).R(20,20,1,3,trim);
  R(7,19,5,6,ink).R(8,19,4,5,cloth).R(8,19,3,1,trim).R(8,23,4,1,shade)
  .R(7,24,5,3,ink).R(8,24,3,2,shadow).R(9,24,2,1,face);
  if(cid==='juan')R(11,19,2,5,orange).R(11,19,1,4,gold).D(11,21,white);
  if(cid==='sport'){
    R(8,20,3,4,face).R(14,20,5,5,cloth).R(15,20,3,1,trim).R(17,21,1,3,trim);
  }
  if(cid==='banzhang')R(8,21,4,2,red).D(10,21,white);
  if(cid==='rich'||cid==='caishen'){
    L(11,19,16,23,gold).L(16,23,20,19,gold).C(16,23,1,gold).D(16,22,white);
  }
  // Wide fringed head, cheek contour and ears.
  R(8,6,17,10,hair).R(10,4,13,4,hair).R(7,8,3,6,hair);
  R(10,10,14,7,shadow).R(12,16,11,2,shadow).R(13,17,9,2,ink)
  .R(11,10,13,6,face).R(13,16,10,1,face).R(14,17,7,1,face)
  .R(8,13,3,3,shadow).R(8,13,2,2,face).R(10,10,2,4,hair).R(9,12,2,1,hair);
  if(sad){
    L(14,12,16,14,ink).L(16,14,14,15,ink).L(22,12,20,14,ink).L(20,14,22,15,ink);
  }else if(win||cid==='dongmian'||cid==='yangsheng'){
    R(13,13,4,1,ink).R(20,13,3,1,ink);
    if(win)R(14,12,2,1,ink).D(21,12,ink);
  }else{
    [14,21].forEach(function(x){
      R(x-1,12,3,3,white).R(x,12,2,3,ink).D(x,12,white).D(x+1,14,shade);
    });
    L(12,10,16,12,ink).L(20,12,23,10,ink);
  }
  R(12,15,2,1,'#fa785a').R(22,15,2,1,'#fa785a');
  if(atk||win||sad)R(16,16,4,2,ink).R(17,17,2,1,red);
  else R(16,16,3,1,'#a55440').D(19,15,shadow);
  // Headbands and wind-blown spikes.
  if(cid==='juan'||cid==='sport'){
    var band=cid==='juan'?red:white,dark=cid==='juan'?redD:blue;
    R(7,8,18,3,dark).R(9,8,16,2,band).R(17,8,6,1,white).R(6,8,3,3,band);
    if(cid==='juan'){
      R(3,6+pulse,5,2,dark).R(2,5+pulse,5,2,band).R(1,5+pulse,2,1,'#ff7656')
      .R(4,11-pulse,4,2,band).R(1,12-pulse,5,2,dark).R(2,12-pulse,3,1,band);
    }
  }
  R(7,5,17,3,hair).R(10,4,12,2,hair).R(8,7,4,2,hair).R(12,7,3,2,hair).D(13,9,hair)
  .R(17,7,2,3,hair).D(17,10,hair).R(23,7,2,2,hair);
  if(cid==='juan'||cid==='sport'||cid==='banzhang'||cid==='liandan'){
    R(6,4,5,3,hair).R(5,3,3,1,hair).R(11,3,4,3,hair).R(10,2,3,1,hair)
    .R(15,2,2,4,hair).D(16,1,hair).R(19,3,4,3,hair).R(22,2,2,2,hair).D(24,2,hair)
    .R(23,5,3,2,hair).R(25,4,2,1,hair).D(25,8,hair);
    L(8,5,12,6,shine).R(13,4,2,1,shine).L(17,5,20,4,shine).R(22,6,3,1,shine).D(15,6,shine);
  }else R(11,5,6,1,shine).R(20,6,3,1,shine);
  switch(cid){
    case 'rich':
      R(8,5,16,3,cloth).R(10,3,12,3,cloth).R(12,2,7,1,trim).R(21,6,7,2,shade).R(16,4,3,2,gold)
      .R(11,11,14,2,ink).R(12,13,5,2,ink).R(20,13,4,2,ink).L(13,13,14,12,'#5ecbff').D(21,13,'#5ecbff');
      break;
    case 'xueba':
      R(6,4,22,2,ink).R(9,3,16,4,shade).R(12,2,10,2,shade).R(15,1,4,2,shade)
      .R(10,6,14,2,ink).R(11,6,12,1,gold).R(25,5,1,6,gold).R(24,10,3,2,orange);break;
    case 'cike':
      R(7,5,18,3,shade).R(9,2,1,5,shade).R(10,3,2,4,shade).R(11,4,3,2,shade)
      .R(23,2,1,5,shade).R(21,3,2,4,shade).R(20,4,2,2,shade).R(10,5,2,2,trim).R(21,5,2,2,trim)
      .R(11,15,13,3,ink).R(13,17,10,3,shade).R(11,18,8,1,trim);break;
    case 'yangsheng':
      C(15,4,3,hair).C(15,3,1,shine).R(10,5,10,1,trim).R(9,6,3,1,gold).R(20,4,2,3,'#65da84').R(22,3,2,2,'#96ed81');break;
    case 'caishen':
      R(8,4,17,5,red).R(11,2,10,3,red).R(6,6,20,2,gold).R(3,4,5,3,redD).R(25,4,5,3,redD)
      .C(17,5,3,gold).C(17,5,1,red).D(16,4,white).R(13,16,4,1,ink).R(19,16,4,1,ink).R(16,18,4,3,hair);break;
    case 'tiebi':
      R(7,4,18,4,shade).R(9,3,14,3,cloth).R(8,7,17,1,trim).R(14,8,14,2,ink).C(17,5,2,gold).D(17,4,white);break;
    case 'liandan':case 'xuejie':
      R(11,11,7,5,ink).R(19,11,6,5,ink).R(12,12,5,3,cid==='liandan'?'#6eeeb8':'#c4f8ff')
      .R(20,12,4,3,cid==='liandan'?'#72fdd0':'#c4f8ff').R(14,12,2,3,ink).R(21,12,2,3,ink).D(18,12,ink).D(13,12,white).D(20,12,white);
      if(cid==='liandan')R(8,9,3,2,cloth).R(9,10,2,1,white);
      break;
    case 'dongmian':
      R(7,5,17,4,cloth).R(9,3,11,4,cloth).R(5,4,6,2,cloth).R(4,5,4,3,cloth)
      .R(7,8,19,2,trim).C(4,9+pulse,2,white).R(12,3,2,5,trim)
      .R(9,17,15,4,cloth).R(11,18,12,1,trim).R(12,20,3,5,trim);break;
  }
  // Gloves and unique held props.
  var a=raised?-2:(walking&&step<0?1:0);
  R(20,20+a,5,5,ink).R(21,20+a,4,4,cloth).R(21,20+a,4,1,trim).R(21,23+a,3,1,shade);
  p.g.translate(0,a);
  switch(cid){
    case 'juan':
      [0,1,2,3].forEach(function(i){L(16+i,26,27+i,15,[ink,orange,gold,ink][i]);});
      R(27,15,3,2,face).R(28,14,2,2,white).D(29,13,ink).R(15,26,3,2,'#ff697b').R(17,25,2,1,blue);break;
    case 'sport':C(25,21,4,ink).C(25,21,3,orange).L(22,21,28,21,shade).L(25,18,25,24,shade).D(24,19,white);break;
    case 'rich': case 'caishen':C(25,21,4,orange).C(25,20,3,gold).R(24,19,3,3,orange).D(25,20,white).R(23,18,3,1,white);break;
    case 'cike':R(23,19,5,1,blue).R(25,17,1,5,white).D(25,19,trim);break;
    case 'yangsheng': case 'dongmian':R(23,17,5,8,ink).R(24,18,3,6,trim).R(24,19,3,2,cloth).D(24,16,white);break;
    case 'liandan':R(24,16,3,5,blue).R(23,16,5,1,trim).C(25,22,3,white).R(23,21,5,3,'#18c997').R(24,20,2,1,'#a8ff3e');break;
    case 'tiebi':R(22,18,7,6,gold).R(23,21,5,4,orange).R(24,24,3,2,gold).R(23,19,5,4,shade).R(25,19,1,5,white);break;
    default:R(21,18,7,7,ink).R(22,18,5,6,cid==='xueba'?gold:'#d95c39').R(23,19,4,4,white).R(24,20,2,1,shade).D(25,22,shade);
  }
  R(21,21,4,3,shadow).R(22,21,3,2,face).R(21,21,1,2,white);
  p.g.restore();
  return _heroSpr[key]=pxOutline(p.c,ink);
}

/* 在任意 2D 上下文绘制角色：sx,sy 为脚底中心，face=朝向，scale=像素倍率 */
function drawHero(c,cid,pal,sx,sy,st,f,face,scale){
  var spr=heroSprite(cid,pal,st,f),w=Math.round(21*scale),h=Math.round(21*scale);
  c.save();
  c.translate(Math.round(sx),Math.round(sy));
  if(face<0)c.scale(-1,1);
  c.drawImage(spr,-Math.round(w/2),-h+Math.round(2*scale),w,h);
  c.restore();
}
/* =====================================================================
 * 怪物精灵系统：12 普通 + 4 精英 + 3 BOSS，全部独立轮廓
 * 普通/精英 16x16，BOSS 24x24；f=帧（0/1），st=atk 时为攻击姿态
 * ===================================================================== */
