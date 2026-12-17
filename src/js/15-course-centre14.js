/* Both former entries now address the same course centre. */
var baseOpenMap14=openMapView,baseShowLessons14=showLessons9;
function setCourseTab14(tab){
 var view=$('mapView');view.dataset.courseTab=tab;
 $('lessons9').classList.toggle('hidden',tab!=='main');
 $('tabMain14').setAttribute('aria-selected',String(tab==='main'));$('tabFree14').setAttribute('aria-selected',String(tab==='free'));
 $('ecMode').textContent='课程中心';
 if(tab==='free')pendingLesson9=null;
 view.scrollTop=0;
}
openMapView=function(){baseOpenMap14();setCourseTab14('free');};
showLessons9=function(){baseOpenMap14();baseShowLessons14();decorateCourse17();setCourseTab14('main');};
function installUnified14(){
 var view=$('mapView');Array.from(view.children).forEach(function(el){if(!el.classList.contains('cv-head'))el.classList.add('freeMap14');});
 var nav=document.createElement('nav');nav.className='courseTabs14';nav.setAttribute('aria-label','选择课程模式');nav.innerHTML='<button type="button" id="tabMain14" role="tab">主线课程</button><button type="button" id="tabFree14" role="tab">自由选图</button>';
 view.querySelector('.cv-head').after(nav);var panel=$('lessons9');panel.classList.remove('overlay');panel.classList.add('inlineLessons14');view.appendChild(panel);
 $('tabMain14').onclick=showLessons9;$('tabFree14').onclick=function(){setCourseTab14('free');};
 $('closeLessons9').textContent='自由选图';$('closeLessons9').onclick=function(){setCourseTab14('free');};
 $('courseTitle').textContent='选择局前课程加成';view.querySelector('.course-head small').textContent='只影响本局属性，不是主线关卡';
 $('campaignStart9').querySelector('b').textContent='课程中心';$('campaignStart9').querySelector('small').textContent='主线闯关 / 自由选图';
 var note=panel.querySelector('.lessonsShell9>p');note.textContent='主线：按顺序完成关卡目标。自由选图：任意已解锁地图 + 一种局前课程加成。';
 setCourseTab14('free');
}

function decorateCourse17(){
 var list=$('lessonList9');
 ['早八教学楼','禁区图书馆','疯狂食堂'].forEach(function(name,i){
  var first=list.querySelector('[data-lesson="'+(i*5)+'"]');if(!first)return;
  var h=document.createElement('div');h.className='chapterHeading17';h.innerHTML=ecPic('map_'+['teach','lib','canteen'][i])+'<span>第 '+(i+1)+' 章 · '+name+'</span>';list.insertBefore(h,first);
 });
 list.querySelectorAll('[data-lesson]').forEach(function(card){
  var id=+card.dataset.lesson,d=LESSONS9[id];card.dataset.chapter=Math.floor(id/5);
  var art=document.createElement('i');art.className='lessonArt17';art.innerHTML=ecPic('map_'+d.map);card.prepend(art);
  if(progress9[id])card.classList.add('passed17');
 });
 var h=$('lessons9').querySelector('header small');if(h)h.textContent='校园闯关';
}
