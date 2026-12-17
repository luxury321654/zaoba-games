/* The Registrar • Immutable per-settlement report, offline print art & export.
   The following accreditation titles are derived from play, not lottery text. */
var MAJORS8={
  juan:'学习机器工程',sport:'操场加速度学',rich:'校园财务管理',xueba:'试卷量子力学',cike:'晚自习隐身术',
  yangsheng:'枸杞养生学',caishen:'校园好运经济学',tiebi:'门岗防御工学',banzhang:'班级秩序管理',
  xuejie:'棱镜光学',dongmian:'宿舍睡眠科学',liandan:'校园有机炼金'
};
var TITLES8=[
 ['早八永动机',function(d){return d.combo>=1000;}],
 ['五百连击的传说',function(d){return d.combo>=500;}],
 ['人类学习机器',function(d){return d.win&&d.lv>=32;}],
 ['导师最害怕的学生',function(d){return d.bosses>=3;}],
 ['早八战神',function(d){return d.win&&d.kills>=900;}],
 ['控分型满绩天才',function(d){return d.win&&d.gpa==='4.00'&&d.hp===1;}],
 ['补考奇迹',function(d){return d.win&&d.revives>0;}],
 ['肝到图书馆闭门',function(d){return d.endless&&d.sec>=360;}],
 ['图书馆终身借阅者',function(d){return d.mapId==='lib'&&d.bosses>0;}],
 ['食堂统治者',function(d){return d.mapId==='canteen'&&d.bosses>0;}],
 ['期末周终结者',function(d){return d.bosses>0;}],
 ['百连自习生',function(d){return d.combo>=100;}],
 ['点名系统的漏洞',function(d){return d.rollcalls>=3;}],
 ['早八新任助教',function(d){return d.elites>=15;}],
 ['今日卷王认证',function(d){return d.win&&d.daily;}],
 ['成绩单全优生',function(d){return d.win&&d.gpa==='4.00';}],
 ['宿舍最后的希望',function(d){return d.win&&d.hp>0&&d.hp<=6;}],
 ['全自动刷题机',function(d){return d.styles.indexOf('automation')>=0;}],
 ['高数幸存者',function(d){return d.courseId==='math'&&d.win;}],
 ['雷电实验值班员',function(d){return d.styles.indexOf('storm')>=0;}],
 ['零度自习室管理员',function(d){return d.styles.indexOf('frost')>=0;}],
 ['课代表亲选护盾',function(d){return d.styles.indexOf('orbit')>=0;}],
 ['考场三分钟烟花',function(d){return d.styles.indexOf('fire')>=0;}],
 ['题库精准清空员',function(d){return d.styles.indexOf('precision')>=0;}],
 ['挂科边缘艺术家',function(d){return d.styles.indexOf('pressure')>=0;}],
 ['楼道经验收割机',function(d){return d.styles.indexOf('collect')>=0;}],
 ['背包联合会会长',function(d){return d.gear.length>=6;}],
 ['旧书市场淘金客',function(d){return d.loot>=2;}],
 ['竞赛加分选手',function(d){return d.credit>=65;}],
 ['横穿整个教学楼',function(d){return d.kills>=270;}],
 ['期末学分储蓄罐',function(d){return d.credit>=45;}],
 ['学渣逆袭实录',function(d){return d.lv>=22;}],
 ['早八午餐赞助商',function(d){return d.coins>=100;}],
 ['响铃前一分钟狂奔',function(d){return d.endless;}],
 ['拿下一个自习室',function(d){return d.kills>=180;}],
 ['食堂排队耐力冠军',function(d){return d.mapId==='canteen'&&d.sec>=100;}],
 ['阅览室熄灯前幸存者',function(d){return d.mapId==='lib'&&d.sec>=100;}],
 ['文具店集邮达人',function(d){return d.weaponCount>=6;}],
 ['笔袋技术总监',function(d){return d.evolved>=2;}],
 ['学会了一招就跑',function(d){return d.evolved===1;}],
 ['满勤小能手',function(d){return d.win;}],
 ['楼梯拐角留声机',function(d){return d.combo>=40;}],
 ['练习册拆迁大队',function(d){return d.kills>=90;}],
 ['课堂边缘观察员',function(d){return d.sec>=140;}],
 ['没有白跑一趟',function(d){return d.elites>=3;}],
 ['在走廊等过铃的人',function(d){return d.sec>=100;}],
 ['点名没答到',function(d){return d.rollcalls>0;}],
 ['晚睡早起实验体',function(d){return d.sec>=65;}],
 ['作业堆里的幸存者',function(d){return d.kills>=28;}],
 ['书包还没拉上',function(d){return d.lv>=4;}],
 ['差点就坐到第一排',function(d){return d.sec>=24;}],
 ['试卷还没翻面',function(d){return d.sec>=10;}],
 ['刚进校门的新同学',function(){return true;}]
];
var ARCHIVE8_KEY='zaoba_cheat_report_titles_v8';
function loadArchive8(){
  var clean=Object.create(null),saved;
  try{saved=JSON.parse(localStorage.getItem(ARCHIVE8_KEY)||'{}');}catch(ignore){}
  if(saved&&typeof saved==='object')TITLES8.forEach(function(t){
    if(typeof saved[t[0]]==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(saved[t[0]]))clean[t[0]]=saved[t[0]];
  });
  return clean;
}
function recordTitle8(d){
  var saved=loadArchive8();
  if(saved[d.title])return;
  saved[d.title]=d.date;
  try{localStorage.setItem(ARCHIVE8_KEY,JSON.stringify(saved));}catch(ignore){}
}
function openArchive8(){
  closePanels();
  var chart=$('registrarArchive8'),list=$('archiveTitles8'),summary=$('archiveCount8'),known=loadArchive8();
  summary.textContent=Object.keys(known).length+' / '+TITLES8.length+' 个称号已收录';
  list.replaceChildren();
  TITLES8.slice().sort(function(a,b){return Number(!!known[b[0]])-Number(!!known[a[0]]);}).forEach(function(t){
    var have=known[t[0]],item=reportEl8(list,'article',have?'stamped8':'');
    reportEl8(item,'strong','',t[0]);reportEl8(item,'span','',have?'首次获得 '+have:'未取得');
  });
  chart.classList.remove('hidden');list.scrollTop=0;
  $('archiveBack8').focus({preventScroll:true});
}
function statReport8(win,sec,grade){
  var g=G,c=CHARS.find(function(c){return c.id===(g.campus?g.campus.id:charId);})||CHARS[0];
  var tally=g.report8Tallies||{},r={
    name:c.name,actor:c.id,major:MAJORS8[c.id]||'校园生存学',map:g.map.name,mapId:g.map.id,course:g.course?g.course.name:'未选课程',
    courseId:g.course?g.course.id:'none',win:!!win,daily:!!g.daily,endless:!!g.endless,sec:sec,grade:grade,
    kills:g.kills,combo:g.bestCombo||0,lv:g.level,credit:g.creditGain||0,coins:g.coins||0,
    hp:Math.max(0,Math.ceil(g.player.hp)),elites:tally.elites||0,bosses:tally.bosses||g.campusBosses||0,revives:tally.revives||0,
    rollcalls:tally.rollcalls||0,weaponCount:g.weapons.length,loot:g.campusEarned&&g.campusEarned.gear?g.campusEarned.gear.length:0,
    styles:Object.keys(g.styles8||{}),weapons:g.weapons.map(function(w){return {id:w.id,lv:w.lv,evolved:!!w.evolved};}),
    evolved:g.weapons.filter(function(w){return w.evolved;}).length,
    gear:g.campus&&Array.isArray(g.campus.items)&&typeof gear8==='function'?g.campus.items.map(gear8).filter(Boolean).map(function(k){return {name:itemLabel8(k),lv:k.lv,slot:k.slot,quality:k.quality};}):[],
    study:g.campusEarned?g.campusEarned.study||0:0,date:todayStr()
  };
  var pts=(r.win?2.08:0)+Math.min(1.05,r.sec/180*1.05)+Math.min(.48,r.kills/580)+Math.min(.42,r.lv/45)+Math.min(.32,r.bosses*.18);
  r.gpa=Math.min(4,Math.round(pts*100)/100).toFixed(2);
  r.title=TITLES8.find(function(t){return t[1](r);})[0];
  var seed=((r.sec+1)*1033+(r.kills+1)*317+r.combo*13+r.lv*71).toString(36).toUpperCase();
  r.ticket='EC-'+r.date.replace(/-/g,'').slice(2)+'-'+seed.padStart(5,'0');
  return r;
}
function reportStats8(d){
  return [['生存时间',fmtTime(d.sec)],['击杀',d.kills],['最高连杀',d.combo],['击败精英',d.elites],['击败首领',d.bosses],['逃过点名',d.rollcalls],['本局等级','等级 '+d.lv],['结算学分','+'+d.credit]];
}
function reportEl8(node,tag,cls,txt){
  var e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;node.appendChild(e);return e;
}
function writeReport8(){
  if(!G.share)return;
  var d=statReport8(G.share.win,G.share.sec,G.share.grade);
  G.report8=d;
  recordTitle8(d);
  var grid=$('overStats');grid.replaceChildren();
  var rows=reportStats8(d);rows.forEach(function(a){
    var row=reportEl8(grid,'div','score-row8');
    reportEl8(row,'span','',a[0]);reportEl8(row,'strong','',String(a[1]));
  });
  var h=$('overTitle'),s=$('overSub'),r=$('overRank'),t=$('reportHonor8'),gpa=$('gpa8'),serial=$('reportSerial8');
  h.textContent=d.name;
  s.textContent=d.major+' / '+d.map;
  r.textContent=d.grade; r.className='res-rank grade8-'+d.grade;
  t.textContent=d.title;gpa.textContent=d.gpa;serial.textContent=d.ticket;
  $('reportOutcome8').textContent=d.win?'本学期通过':d.endless?'无尽研修结束':'本学期未通过';
  var extra=$('campusResult8');
  if(extra){
    var line=[];
    if(d.study>0)line.push('熟练 +' + d.study);
    if(d.loot>0)line.push('取得装备 ×'+d.loot);
    if(d.coins>0)line.push('金币 +'+d.coins);
    extra.replaceChildren();(line.length?line:['下次早八再见。']).forEach(function(text){var span=document.createElement('span');span.className='rewardToken10';span.textContent=text;extra.appendChild(span);});
  }
  if(G.epilogue8){var ending=document.createElement('div');ending.className='gradeAsset8 epilogue8';ending.textContent='档案写入完成 · 隐藏角色已解锁';$('campusResult8').appendChild(ending);}
  var cv=$('reportAvatar8');
  if(cv){var x=cv.getContext('2d'),c=CHARS.find(function(q){return q.id===d.actor;})||CHARS[0];x.clearRect(0,0,cv.width,cv.height);x.imageSmoothingEnabled=false;drawHero(x,c.id,charPal(c),32,60,d.win?'win':'idle',0,1,2.45);}
}
function drawShareCard(){
  var d=G.report8||statReport8(!!(G.share&&G.share.win),Math.floor(G.time),G.share?G.share.grade:'C');
  var cv=mkCanvas(1200,1800),x=cv.getContext('2d');
  x.scale(4,4);
  var ink='#111f3a',base='#f8ebd1',sheet='#fff5dc',nav='#182747',gold='#f7bf55',faded='#8c6f55',muted='#66574b',line='#d9c6a4',rose='#a33e3e',blue='#405d79';
  function r(ax,y,w,h,fill){x.fillStyle=fill;x.fillRect(ax,y,w,h);}
  function txt(s,ax,y,size,color,align,max,bold){
    x.fillStyle=color;x.font=(bold?'bold ':'')+size+'px "FusionPixel","Microsoft YaHei","PingFang SC","Noto Sans CJK SC",sans-serif';
    x.textAlign=align||'left';x.fillText(String(s),ax,y,max||272);
  }
  function rule(y,xa,xb,c){r(xa||17,y,(xb||283)-(xa||17),1,c||line);}
  function strokePixel(ax,y,w,h,col){
    r(ax,y,w,1,col);r(ax,y+h-1,w,1,col);r(ax,y,1,h,col);r(ax+w-1,y,1,h,col);
  }
  r(0,0,300,450,ink);
  r(7,7,286,436,base);
  r(9,9,282,432,sheet);
  // Carbon paper grain, serial perforation, and two-colour print registration.
  for(var i=0;i<1450;i++)r(11+(i*139)%278,10+(i*233)%428,i%7===0?2:1,1,i%9===0?'#674b3614':'#a68a4916');
  r(9,9,282,44,nav);r(9,50,282,3,gold);r(22,20,25,22,'#304263');
  strokePixel(22,20,25,22,'#cca45a');r(27,24,15,4,gold);r(27,30,5,7,gold);r(34,30,8,7,'#90a2bc');
  txt('早八大学教务处',55,32,21,'#fff2d5','left',167,true);
  txt('早八大学 · 校园教务系统',55,44,8,'#b0c4df');
  txt('第 08 学期',275,26,9,'#f7dba7','right');txt('EARLY CLASS',275,41,9,gold,'right');
  txt('本学期成绩报告',18,78,24,ink,'left',228,true);
  txt(d.win?'准时下课':d.endless?'无尽研修':'申请补考',277,77,13,rose,'right');
  txt(d.ticket,19,93,9,faded);
  rule(98);
  r(18,108,63,61,nav);r(18,165,63,4,gold);
  var actor=CHARS.find(function(c){return c.id===d.actor;})||CHARS[0];
  x.imageSmoothingEnabled=false;
  drawHero(x,d.actor,charPal(actor),49,164,d.win?'win':'idle',0,1,2.6);
  txt(d.name,89,130,21,ink,'left',120,true);txt(d.major,89,145,11,muted,'left',121);
  txt(d.map+' / '+d.course,89,160,10,blue,'left',129);
  x.save();x.translate(250,136);x.rotate(-.09);
  strokePixel(-29,-27,58,55,rose);strokePixel(-26,-24,52,49,rose);
  txt(d.grade,0,14,37,rose,'center',44,true);txt('绩点 '+d.gpa,0,25,9,rose,'center',45);x.restore();
  rule(180);
  var rows=reportStats8(d);
  rows.forEach(function(a,i){
    var column=i%2,yy=186+Math.floor(i/2)*24,xx=18+column*136;
    r(xx,yy,128,22,i%4<2?'#f3e4c9':'#f9ecd4');
    txt(a[0],xx+5,yy+14,10,muted,'left',59);
    txt(a[1],xx+123,yy+15,13,ink,'right',53,true);
  });
  txt('本局档案 / LOADOUT',18,301,11,nav,'left',167,true);
  var bx=18;
  d.weapons.forEach(function(w){
    var k=w.evolved?'evo_'+w.id:w.id==='gold'?'coin':w.id;
    r(bx,308,26,24,nav);r(bx,331,26,1,w.evolved?gold:'#94adc6');
    x.drawImage(iconCanvas(k),bx+1,310,19,19);txt(w.lv,bx+25,328,7,'#f5e3ba','right',9);
    bx+=31;
  });
  txt('+'+d.coins+' 金币',282,325,10,faded,'right');
  var styles=(typeof BUILDS8!=='undefined'?BUILDS8:[]).filter(function(b){return d.styles.indexOf(b.id)>=0;}).map(function(b){return b.name;});
  txt('流派',18,347,10,muted);txt(styles.length?styles.join(' / '):'未形成联动',49,347,10,blue,'left',228);
  txt('装备',18,363,10,muted);
  if(d.gear.length){
    d.gear.forEach(function(it,j){var q=j%3,yy=363+Math.floor(j/3)*11;txt(it.name+'+'+it.lv,49+q*79,yy,9,nav,'left',76);});
  }else txt('未装备',49,363,10,blue);
  rule(382);
  r(9,388,282,53,rose);r(9,388,282,2,'#dc944f');
  txt('本局授予称号',150,404,10,'#ffd99b','center');
  txt(d.title,150,425,22,'#fff0d2','center',260,true);
  txt(d.date+'  •  非学校证明  •  早八割草 v10',150,437,7,'#f8c8ae','center');
  return cv;
}
function openShareCard(){
  var old=$('shareWrap');if(old)old.remove();
  var wrap=document.createElement('div');wrap.id='shareWrap';wrap.className='shareSheet8';wrap.setAttribute('role','dialog');wrap.setAttribute('aria-modal','true');wrap.setAttribute('aria-label','保存本局成绩单');
  var card=drawShareCard(),url=card.toDataURL('image/png'),preview=reportEl8(wrap,'div','sheetPreview8');
  var img=reportEl8(preview,'img');img.src=url;img.alt='早八大学教务处，本局成绩单';
  var controls=reportEl8(wrap,'div','sheetTools8');
  reportEl8(controls,'h2','','带走这张成绩单');reportEl8(controls,'p','tip','长按保存，或下载 1200 × 1800 PNG。');
  var d=G.report8,filename='EARLY-CLASS-'+(d?d.ticket:todayStr())+'.png';
  var a=reportEl8(controls,'a','reportSave8','下载成绩单');a.download=filename;a.href=url;
  var canShare=typeof navigator.share==='function'&&typeof navigator.canShare==='function'&&typeof File==='function';
  if(canShare){
    try{
      var data=atob(url.split(',')[1]),bytes=Uint8Array.from(data,function(c){return c.charCodeAt(0);}),file=new File([bytes],filename,{type:'image/png'});
      if(navigator.canShare({files:[file]})){
        reportEl8(controls,'button','reportNative8','分享图片').onclick=function(){
          navigator.share({files:[file],title:'早八大学 · 本局成绩单'}).catch(function(e){if(e.name!=='AbortError')controls.querySelector('.tip').textContent='分享未完成。可下载后再分享。';});
        };
      }
    }catch(ignore){}
  }
  var close=reportEl8(controls,'button','reportClose8','返回成绩单');
  controls.querySelectorAll('button').forEach(function(b){b.type='button';});
  close.onclick=function(){wrap.remove();document.body.classList.remove('report-share-open8');$('shareCardBtn').focus({preventScroll:true});};
  wrap.addEventListener('keydown',function(e){
    e.stopPropagation();
    if(e.key==='Escape'){e.preventDefault();close.click();}
    if(e.key==='Tab'){
      var f=Array.from(wrap.querySelectorAll('a,button')),at=f.indexOf(document.activeElement);
      if(at<0||(e.shiftKey&&at===0)||(!e.shiftKey&&at===f.length-1)){e.preventDefault();(e.shiftKey?f[f.length-1]:f[0]).focus();}
    }
  });
  document.body.appendChild(wrap);document.body.classList.add('report-share-open8');close.focus({preventScroll:true});
}
