/* Calendar activities, semesters and role bonds. This is all local earned
   progression; there are no servers, timers while the page is closed or payments. */
var TERM8_KEY='zaoba_cheat_term_v8',pendingWeekly8=false;
function weekStart8(){
  var d=new Date();d.setDate(d.getDate()-((d.getDay()+6)%7));
  return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
}
function loadTerm8(){
  var q={};try{q=JSON.parse(localStorage.getItem(TERM8_KEY)||'{}')||{};}catch(ignore){}
  return {day:/^\d{4}-\d{2}-\d{2}$/.test(String(q.day||''))?q.day:'',
    check:int8(q.check,0,7),week:String(q.week||'').slice(0,10),claimed:q.claimed===true,best:int8(q.best,0,180),passes:int8(q.passes,0,100000)};
}
var term8=loadTerm8();
var CHECK8=[[50,2],[65,3],[85,4],[100,6],[120,8],[150,10],[220,15]];
var EXAM_WEEK8=[
 {name:'文具突围周',detail:'敌人血量 +15%，当前课程照常生效。',hp:1.15,spd:1,xp:1.09},
 {name:'迟到竞速周',detail:'敌人移速 +16%，击杀经验 +15%。',hp:1,spd:1.16,xp:1.15},
 {name:'作业狂潮周',detail:'更密的怪潮，掉落金币 +25%。',hp:1,spd:1,xp:1,swarm:1,coin:1.25}
];
var BONDS8=[
 ['juan','xueba','答题搭档','伤害 +3%',{dmg:.03}],
 ['sport','tiebi','校队接力','移速 +3%',{speed:.03}],
 ['rich','caishen','社团赞助','金币 +5%',{coin:.05}],
 ['cike','dongmian','夜间值班','闪避率 +2%',{dodge:.02}],
 ['banzhang','xuejie','实验互助','弹道射程 +4%',{range:.04}],
 ['yangsheng','liandan','食补小组','每秒回复 +0.25',{regen:.25}]
];
function flushTerm8(){try{localStorage.setItem(TERM8_KEY,JSON.stringify(term8));}catch(ignore){}}
function weekRefresh8(){
  if(term8.week!==weekStart8()){term8.week=weekStart8();term8.claimed=false;term8.best=0;flushTerm8();}
}
function weeklySpec8(){return EXAM_WEEK8[hashStr(weekStart8())%EXAM_WEEK8.length];}
function checkCampusWeek8(){
  if(term8.check>=7||term8.day===todayStr())return;
  var a=CHECK8[term8.check];term8.day=todayStr();term8.check++;
  coins+=a[0];meta.credit+=a[1];flushTerm8();saveCoins();saveMeta();
  toast('入学 '+term8.check+'/7 · +'+a[0]+' 金币、+'+a[1]+' 学分','calendar');
}
function weekOpening8(g){
  if(!pendingWeekly8)return;
  weekRefresh8();var spec=weeklySpec8();g.weekly=Object.assign({week:term8.week},spec);
  g.xpMul*=spec.xp||1;g.coinMul*=spec.coin||1;
}
function semesterReward8(win){
  if(!G.weekly)return;
  weekRefresh8();
  if(G.weekly.week!==term8.week)return;
  term8.best=Math.max(term8.best,Math.floor(G.time));flushTerm8();
  if(!win||G.campusWeeklyPaid||term8.claimed)return;
  G.campusWeeklyPaid=true;term8.claimed=true;term8.passes++;
  coins+=280;meta.credit+=27;saveCoins();saveMeta();flushTerm8();
  if(G.campusEarned){G.campusEarned.bonus+=280;G.campusEarned.weekly=27;}
  toast('周考首通 · +280 金币、+27 学分','trophy');
}
function activeBond8(id){
  var q=BONDS8.find(function(b){return b[0]===id||b[1]===id;});if(!q)return null;
  var a=student8(q[0]),b=student8(q[1]);return {row:q,active:a.runs>=2&&b.runs>=2};
}
function roleTaskText8(id){
  var p=student8(id),b=activeBond8(id),n=p.runs,c=CHARS.find(function(c){return b&&c.id===(b.row[0]===id?b.row[1]:b.row[0]);});
  return '<p>角色实训：完成 '+Math.min(2,n)+' / 2 局计分对局。</p>'+(b?'<p>羁绊 · '+b.row[2]+'：'+(b.active?'已激活，'+b.row[3]:'与 '+c.name+' 两人各完成 2 局后激活（'+b.row[3]+'）')+'。</p>':'');
}
function syncTermUI8(){
  weekRefresh8();
  var v=$('weekSummary8');if(v)v.textContent=term8.claimed?'本周奖励已领':weeklySpec8().name;
  var u=$('freshSummary8');if(u)u.textContent=term8.check===7?'已完成 7 / 7':'已签到 '+term8.check+' / 7 天';
}
function showWeek8(){
  weekRefresh8();closePanels();
  var spec=weeklySpec8(),n=$('semesterBody8');
  $('semesterTitle8').textContent='每周校园考试';
  n.innerHTML='<section class="growBox8"><h3>'+spec.name+'</h3><p>'+spec.detail+'</p><p>撑过 3 分钟，首通加发 280 金币和 27 学分。周一更新。</p><p>本周最佳 '+term8.best+' 秒 · 累计通关 '+term8.passes+' 次</p><p class="growNote8">'+(term8.claimed?'本周奖励已领取，可以继续挑战。':'奖励未领取，首通自动到账。')+'</p><button type="button" class="btn" id="beginWeekly8">选择角色进入周考</button></section>';
  $('semester8').classList.remove('hidden');
  $('beginWeekly8').onclick=function(){pendingDaily=false;pendingWeekly8=true;openCharView();};
}
function showCheck8(){
  closePanels();$('semesterTitle8').textContent='七日入学打卡';
  var n=$('semesterBody8');
  n.innerHTML='<section class="growBox8"><h3>入学记录 '+term8.check+' / 7</h3><p>在「任务 → 每日签到」正常领取，当日同步盖一次入学章。不需要连续登录。</p><div class="growRows8">'+CHECK8.map(function(a,i){
    return '<div class="growItem8">'+ecPic(term8.check>i?'check':'calendar')+'<span><b>第 '+(i+1)+' 天</b><small>'+a[0]+' 金币 / '+a[1]+' 学分</small></span><em class="tag8">'+(term8.check>i?'已盖章':'未领取')+'</em></div>';
  }).join('')+'</div><button id="openDailies8" type="button" class="btn">返回任务</button></section>';
  $('semester8').classList.remove('hidden');$('openDailies8').onclick=function(){ecOpenNav(true);syncTermUI8();};
}
function bindTerm8(){
  $('weekExam8').onclick=showWeek8;$('freshman8').onclick=showCheck8;
  $('semesterBack8').onclick=function(){closePanels();ecOpenNav(true);};
}
