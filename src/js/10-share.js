/* No network or share SDK. Convert a full-resolution, local Canvas into a real
   PNG so mobile players can long-press the artwork or use the download button. */
function drawShareCard(){
  var d=G.share||{},cv=mkCanvas(900,1200),x=cv.getContext('2d');
  var ink='#090f27',night='#101c3e',card='#1b3159',paper='#fff7db',ice='#a8c5ec',gold='#ffdc41',mint='#60f1ce';
  x.scale(3,3);
  function box(x1,y,w,h,col){x.fillStyle=col;x.fillRect(x1,y,w,h);}
  function label(s,xx,yy,px,col,align,bold,max){
    x.fillStyle=col;x.textAlign=align||'left';x.font=(bold?'bold ':'')+px+'px "FusionPixel",sans-serif';
    x.fillText(String(s),xx,yy,max||260);
  }
  box(0,0,300,400,night);
  var art=$('keyArt');
  if(art.complete&&art.naturalWidth>1){
    x.save();x.imageSmoothingEnabled=true;
    x.drawImage(art,0,Math.round(art.naturalHeight*.20),art.naturalWidth,Math.round(art.naturalWidth*.54667),0,0,300,164);
    x.restore();
  }
  var dusk=x.createLinearGradient(0,70,0,164);
  dusk.addColorStop(0,'rgba(9,15,39,0)');dusk.addColorStop(1,'rgba(9,15,39,.95)');box(0,70,300,94,dusk);
  box(12,10,112,22,ink);box(12,10,3,22,gold);label('EARLY CLASS',22,26,14,gold,'left',true,99);
  box(235,11,53,53,ink);box(238,14,47,47,gold);box(238,57,47,4,'#ff8734');
  label(d.grade||'C',261,49,33,ink,'center',true);
  label('早八割草',13,149,26,paper,'left',true);
  label(d.win?'准时下课':G.endless?'无尽挑战':'挑战结束',285,148,16,gold,'right',true);
  box(0,162,300,3,gold);
  for(var i=0;i<9;i++){x.save();x.translate(10*i-5,162);x.transform(1,0,-.45,1,0,0);box(0,0,5,3,ink);x.restore();}
  var actor=CHARS.find(function(c){return c.id===charId;})||CHARS[0];
  drawHero(x,actor.id,charPal(actor),34,217,'win',0,1,2.1);
  label(d.char||actor.name,61,190,16,paper,'left',true,130);
  label((d.map||'')+' · '+(G.course?G.course.name:''),61,209,12,ice,'left',false,169);
  label('Lv.'+(d.lv||1),285,198,19,mint,'right',true,68);
  var rows=[['存活时间',fmtTime(d.sec||0)],['击杀数',d.kills||0],['最高连杀',G.bestCombo||0],['学分','+'+(d.credit||0)]];
  rows.forEach(function(row,n){
    var xx=13+(n%2)*140,yy=223+Math.floor(n/2)*50;
    box(xx,yy,134,45,card);box(xx,yy,134,1,'#426294');
    label(row[0],xx+8,yy+15,11,ice);label(row[1],xx+8,yy+37,19,n===0?gold:paper,'left',true,119);
  });
  var n=G.weapons.length,bx=13;
  G.weapons.forEach(function(w){
    var key=w.evolved?'evo_'+w.id:w.id==='gold'?'coin':w.id;
    box(bx,326,25,25,ink);x.drawImage(iconCanvas(key),bx+2,328,21,21);bx+=29;
  });
  label('+'+(d.coins||0)+' 金币',285,343,13,gold,'right',false,91);
  box(0,362,300,38,gold);box(0,395,300,5,'#ff8734');
  label(d.win?'我的早八满勤，你呢？':'下个早八，你能撑多久？',150,385,17,ink,'center',true);
  return cv;
}
function openShareCard(){
  var old=document.getElementById('shareWrap');if(old)old.remove();
  var wrap=document.createElement('div');wrap.id='shareWrap';wrap.setAttribute('role','dialog');wrap.setAttribute('aria-modal','true');wrap.setAttribute('aria-label','战绩卡');
  var cv=drawShareCard(),url=cv.toDataURL('image/png'),img=document.createElement('img');
  img.alt='早八割草 · 本局战绩';img.src=url;wrap.appendChild(img);
  var tip=document.createElement('div');tip.className='tip';tip.textContent='长按保存图片，或直接下载';wrap.appendChild(tip);
  var a=document.createElement('a');a.textContent='下载战绩卡';a.download='early-class-'+todayStr()+'.png';a.href=url;
  wrap.appendChild(a);
  var btn=document.createElement('button');btn.type='button';btn.textContent='关闭';
  btn.onclick=function(){wrap.remove();$('shareCardBtn').focus({preventScroll:true});};
  wrap.addEventListener('keydown',function(e){
    e.stopPropagation();
    if(e.key==='Escape'){e.preventDefault();btn.click();}
    if(e.key==='Tab'){e.preventDefault();(document.activeElement===a?btn:a).focus();}
  });
  wrap.appendChild(btn);
  document.body.appendChild(wrap);
  btn.focus({preventScroll:true});
}

