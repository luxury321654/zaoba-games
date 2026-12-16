/* v7 - Two optional configuration views, one primary action. */
var fromActor=false, bellFrame=0, ebTimer=0;
function ecPic(key){
  return '<img alt="" draggable="false" class="pico" src="'+iconURL(ICONS[key]?key:'_dot')+'">';
}
function ecSync(){
  if(!$('ecActor')||!CHARS||!MAPS)return;
  if(!isMapUnlocked(curMap())||!MAPS.some(function(m){return m.id===mapId;})){mapId='teach';saveMap();}
  var c=CHARS.find(function(x){return x.id===charId;})||CHARS[0], m=curMap(), co=currentCourse();
  syncBonus();
  $('heroName').textContent=c.name;
  $('ecStage').textContent=m.name;
  $('ecCourse').textContent=co.id==='none'?'选择地图':co.name;
  $('ecMapPix').innerHTML=ecPic('map_'+m.id);
  $('ecMap').setAttribute('aria-label',m.name+' · '+co.name+'，更改地图和课程');
  $('toCharBtn').setAttribute('aria-label',c.name+'，更改出战角色');
  $('bestMenu').textContent=best;
  $('ecTasks').classList.toggle('has-reward',checkin.date!==todayStr());
  $('ecPersonal').textContent='累计击杀 '+(stats.kills||0)+'   /   通关 '+(stats.wins||0)+'   /   出战 '+(stats.runs||0);
  ecActorPaint(c,0);launchStats8();
}
function ecActorPaint(c,f){
  var q=$('ecActor'),x=q.getContext('2d');x.clearRect(0,0,64,64);x.imageSmoothingEnabled=false;
  drawHero(x,c.id,charPal(c),31,57,'idle',f,1,2.75);
}
function bellWake(){
  clearInterval(ebTimer);ecSync();
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  ebTimer=setInterval(function(){
    if(document.hidden||$('titleView').classList.contains('hidden'))return;
    var c=CHARS.find(function(a){return a.id===charId;})||CHARS[0];
    ecActorPaint(c,(++bellFrame)%6);
  },360);
}
function bellRest(){clearInterval(ebTimer);ebTimer=0;}
function ecOpenNav(daily){
  closePanels(); ecSync();
  renderCheckin();updateDailySummary();updateRankSummary();renderChronicle();updateAchSummary();updateQuestSummary();updateChestSummary();
  $('ecSheetTitle').textContent=daily?'今日课表':'校园手册';
  $('ecTaskSet').classList.toggle('hidden',!daily);$('ecMoreSet').classList.toggle('hidden',daily);
  $('ecSheet').classList.remove('hidden');
  $('ecSheet').scrollTop=0;
}
function ecTouchButtons(root){
  var tap=null;
  root.addEventListener('touchstart',function(e){
    var b=e.target.closest('button'),t=e.changedTouches[0];
    tap=b&&t&&e.touches.length===1&&!b.disabled?{b:b,id:t.identifier,x:t.clientX,y:t.clientY}:null;
  },{passive:true});
  root.addEventListener('touchmove',function(e){
    if(!tap)return;
    var t=e.changedTouches[0];
    if(!t||e.touches.length!==1||Math.hypot(t.clientX-tap.x,t.clientY-tap.y)>11)tap=null;
  },{passive:true});
  root.addEventListener('touchcancel',function(){tap=null;},{passive:true});
  root.addEventListener('touchend',function(e){
    var a=tap,t=e.changedTouches[0];tap=null;
    if(!a||!t||e.touches.length||!e.cancelable||a.id!==t.identifier||!a.b.isConnected)return;
    if(Math.hypot(t.clientX-a.x,t.clientY-a.y)>11||!a.b.contains(document.elementFromPoint(t.clientX,t.clientY)))return;
    e.preventDefault();a.b.click();
  },{passive:false});
}
function ecInit(){
  ecTouchButtons($('titleView'));ecTouchButtons($('cards'));
  if(!/\/zaoba-survivors\.html$/i.test(location.pathname))$('hallLink').hidden=true;
  document.querySelectorAll('[data-pix]').forEach(function(el){el.innerHTML=ecPic(el.getAttribute('data-pix'));});
  document.querySelectorAll('.ec-mark h1 span').forEach(function(el){el.dataset.copy=el.textContent;});
  var particles=document.querySelector('.ec-embers');
  for(var i=0;i<13;i++){
    var e=document.createElement('i');
    e.style.cssText='--x:'+((i*37)%100)+'%;--s:'+(4+(i*13)%6)+'s;--d:-'+(i*.83)+'s';particles.appendChild(e);
  }
  $('bonusOpen').onclick=function(){openPanel('bonusPanel');showBonus('course');};
  $('bonusClose').onclick=function(){closePanels();};
  $('quickStart').onclick=function(){this.blur();pendingDaily=false;startGame();};
  $('ecTasks').onclick=function(){ecOpenNav(true);};
  $('ecMore').onclick=function(){ecOpenNav(false);};
  $('ecClose').onclick=function(){closePanels();ecSync();};
  $('ecSheet').onclick=function(e){if(e.target===this){closePanels();ecSync();}};
  $('ecMap').onclick=function(){this.blur();pendingDaily=false;fromActor=false;openMapView();};
  $('ecDone').onclick=function(){this.blur();pendingDaily=false;openTitleView();};
  $('ecCharPlay').onclick=function(){this.blur();startGame();};
  $('ecSheet').addEventListener('keydown',function(e){if(e.key==='Escape'){e.preventDefault();e.stopPropagation();closePanels();}});
  initCampusUI8();renderCheckin();ecSync();
}
function ecKit(){
  var c=currentCourse(),m=curMap(),h=$('ecSelected');if(h)h.innerHTML='<b>'+m.name+' · '+c.name+'</b><span>'+c.effect+'</span>';
  $('ecMode').textContent=pendingDaily?('挑战 · '+dailyMod().name):'地图与课程';
  $('startBtn').textContent=pendingDaily?'开始挑战':'开始上课';
}

