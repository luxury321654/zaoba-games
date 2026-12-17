function xpNeed(lv){return Math.round(7+(lv-1)*4.1+lv*lv*1.06);}
function gainXp(raw){
  raw=actionXp8(raw);
  G.xp+=raw;
  var n=0;
  while(G.xp>=G.xpNext){
    G.xp-=G.xpNext;G.level++;G.xpNext=xpNeed(G.level);n++;
  }
  if(n>0){
    record9('level_up',{level:G.level,time:G.time,count:n});
    if(G.firstUpgrade9===undefined){G.firstUpgrade9=G.time;record9('first_upgrade',{seconds:G.time});}
    questAdd('lv',n);
    stats.maxLevel=Math.max(stats.maxLevel||0,G.level);
    G.pending=(G.pending||0)+n;
    if(G.state==='playing'){openLevelUp();return true;}
  }
  return false;
}
function buildChoices(){
  var evos=[],ups=[],news=[],pas=[];
  G.weapons.forEach(function(w){
    var def=WEAPONS[w.id];
    if(w.lv<def.max)ups.push({kind:'wup',id:w.id,lv:w.lv+1});

    if(evoReach8(w,G))evos.push({kind:w.evolved?'awake':'evo',id:w.id});
  });
  if(G.weapons.length<Object.keys(WEAPONS).length){
    Object.keys(WEAPONS).forEach(function(id){
      if(!G.weapons.some(function(w){return w.id===id;}))news.push({kind:'new',id:id,trial:!isSkillOwned(id)});
    });
  }
  PASSIVES.forEach(function(p){if(isSkillOwned(p.id)&&!(p.id==='crit'&&G.player.crit>=1)&&!(p.id==='armor'&&G.armor>=.50)&&!(p.id==='dodge'&&G.dodge>=.42)&&!(p.id==='exec'&&G.execPct>=.34))pas.push({kind:'pas',id:p.id});});
  shuffle(evos);shuffle(ups);shuffle(news);shuffle(pas);
  var picks=[],seen=G.draftOffers11||(G.draftOffers11={}),avoid=G.draftAvoid11||[];
  G.draftAvoid11=null;
  function rank(list){list.sort(function(a,b){return ((seen[a.id]||0)+(avoid.includes(a.id)?10000:0))-((seen[b.id]||0)+(avoid.includes(b.id)?10000:0));});return list;}
  // Five parallel choices: acquisition + two distinct weapon paths + two passives.
  rank(evos);rank(ups);rank(pas);rank(news);
  function add(o){if(!o||picks.some(function(p){return p.id===o.id;}))return false;picks.push(o);return true;}
  if(news.length)add(news.shift());
  var weaponPool=evos.concat(ups),weaponCount=0;
  for(var i=0;i<weaponPool.length&&weaponCount<2;i++)if(add(weaponPool[i]))weaponCount++;
  var passiveCount=0;
  for(var i=0;i<pas.length&&passiveCount<2;i++)if(add(pas[i]))passiveCount++;
  // A new run only owns one weapon; a complete collection has no acquisition candidate.
  // Fill those shortages with valid, unique choices rather than fake upgrades.
  var rest=pas.concat(weaponPool,news);rank(rest);
  for(var i=0;i<rest.length&&picks.length<5;i++)add(rest[i]);
  while(picks.length<5)picks.push({kind:'heal'});
  picks.forEach(function(o){if(o.id)seen[o.id]=(seen[o.id]||0)+1;});
  return picks.slice(0,5);
}
/* 文案统一：数字与汉字之间留空格，顿号逗号统一成 · */
function tidyCopy(s){
  return String(s)
    .replace(/\s*<br\s*\/?>\s*/gi,'\u0001')
    .replace(/([0-9])([\u4e00-\u9fa5])/g,'$1 $2')
    .replace(/([\u4e00-\u9fa5])(?=[0-9])/g,'$1 ')
    .replace(/[，、]/g,' · ')
    .replace(/\u0001/g,'<br>')
    .replace(/[ \t]+/g,' ')
    .trim();
}
function splitDesc(s){
  var parts=String(s).replace(/<br\s*\/?>/gi,' · ').split(/\s*·\s*/).filter(function(x){return x;});
  var main=parts.shift()||'';
  return {main:main,stats:parts};
}
function dsHTML(main,stats){
  var h='<div class="ds">'+main+'</div>';
  if(stats&&stats.length)h+='<div class="st">'+stats.map(function(x){return '<span>'+x+'</span>';}).join('')+'</div>';
  return h;
}
/* Every in-run choice is derived from the current inventory, not the next
   tooltip level. All five paths share the same DOM and input handler. */
var draftSeq=0,lastDraftAt=-Infinity,draftKeySelect=null,hotTimer=0;
var weaponHints={
 pen:'朝最近目标直射',orbit:'环绕护身，命中击退',bolt:'闪电跳向附近的敌人',nova:'震退周围敌人',ink:'爆炸后留下灼烧墨池',dart:'向最近目标高速连发',
 gold:'扇形散射金币',shield:'近身爆发并击退',ruler:'飞出后回旋切割',laser:'穿透最强目标',frost:'穿透并减速敌人',fire:'爆炸并强力击退',turret:'放置自动索敌装置',
 drone:'跟随你持续攻击',storm:'课表持续环绕切割 · 无释放间隔',alarm:'扩散音波并强力击退',emp:'脉冲减速范围内的敌人',halo:'持续灼烧周围敌人',staple:'近距离连续穿透',beaker:'爆炸后留下持续酸池',projector:'锁定目标发射光束',bell:'扩散铃声震退敌人',mopspin:'环绕水花持续切割',printer:'扇形喷射试卷'
};
function ecPassive(id){return PASSIVES.find(function(k){return k.id===id;});}
function ecWpn(id){return G.weapons.find(function(k){return k.id===id;});}
function ecRound(v){return Math.round(v*100)/100;}
function prettyNum(n){return n>=1000000?(n/1000000).toFixed(1)+'M':n>=10000?ecRound(n/1000)+'k':String(Math.round(n));}
function draftInfo(o){
  var w=ecWpn(o.id),p,now,next,oldLv=0,newLv=1,d={type:'新武器',color:'mint',quality:'基础',key:o.id,desc:'',stats:''};
  if(o.kind==='heal'){
    d.type='补给';d.key='hp';d.title=HEAL.name;d.level='立即生效';d.desc='恢复生命';d.stats='生命 +'+Math.min(32,Math.ceil(G.player.maxHp-G.player.hp));d.quality='急救';return d;
  }
  if(o.kind==='pas'){
    p=ecPassive(o.id);oldLv=G.pass[p.id]||0;newLv=oldLv+1;
    d.title=p.name;d.key=ICONS[p.id]?p.id:(ICONS[p.ico]?p.ico:EMOJI_ICON[p.ico.replace(/\ufe0f/g,'')])||'up';
    d.color=oldLv>=p.max?'red':'purple';
    d.type=oldLv>=p.max?'被动超限':(oldLv?'被动升级':'新被动');
    d.quality=oldLv>=p.max?'超限':(p.price?'进阶':'基础');
    d.desc=p.desc;
    if(p.id==='combo')d.desc='每层连杀 +0.4% 伤害，最多计入 100 层';
    if(p.id==='fury')d.desc='每 10 层连杀攻速 +2%，最多 +30%';
    if(p.id==='crit')d.desc='暴击率 +'+Math.min(8,Math.max(0,ecRound(100-G.player.crit*100)))+'%';
    if(p.id==='armor')d.desc='受伤减免 +'+ecRound(Math.min(.06,.5-G.armor)*100)+'%，上限 50%';
    if(p.id==='exec')d.desc='生命低于 '+Math.round(100*Math.min(.34,(G.execPct||0)+.18))+'% 时处决（不含首领）';
    d.level=oldLv?'Lv.'+oldLv+' → '+newLv:'Lv.1';
    var linked=G.weapons.find(function(x){return !x.awakened&&EVO_REQ[x.id]===p.id;});
    d.stats=linked?(newLv<=3?'联动 '+WEAPONS[linked.id].name+' · '+newLv+'/3':'整局生效 · 可叠加'):'整局生效 · 可叠加';
    d.stats=passiveDelta(p,G);
    if(linked){var mark=linked.evolved?5:3;d.note='联动 '+evoTitle8(linked)+' · '+Math.min(mark,newLv)+' / '+mark;}
    if(p.id==='area'){
      var gun=G.weapons.find(function(x){return weaponStats(x).range;});
      if(gun)d.stats=(gun.id==='ruler'?'总程 ':'射程 ')+weaponStats(gun).range+'→'+weaponStats(gun,Object.assign({},G,{areaMul:G.areaMul*1.1})).range;
    }
    return d;
  }

  var def=WEAPONS[o.id], evolving=o.kind==='evo'||o.kind==='awake',
      phase=o.kind==='awake'?2:o.kind==='evo'?1:evoPhase8(w),form=FORMS8[o.id];
  oldLv=w?w.lv:0;newLv=evolving?oldLv:oldLv+1;
  var preview={id:o.id,lv:newLv,evolved:!!phase,awakened:phase===2};
  d.key=evoIcon8(preview);
  if(!ICONS[d.key])d.key=o.id==='gold'?'coin':'pen';
  d.title=evoTitle8(preview);
  d.type=evolving?(phase===2?'最终觉醒':'超武进化'):(o.over?'终极超限 · 封顶':w?'武器升级':'新武器');
  d.color=evolving?'gold':o.over?'red':w?'sky':'mint';
  d.quality=phase===2?'觉醒':phase===1?'传说':o.over?'超限':def.price?'进阶':'基础';
  d.level=evolving?'Lv.'+oldLv+(phase===2?' 觉醒':' 进化'):oldLv?'Lv.'+oldLv+' → '+newLv:'Lv.1';
  d.desc=phase&&form?form.descs[phase-1]:weaponHints[o.id];
  if(form&&phase<2)d.note=evoCondition8(preview,phase+1);
  var style=evoLinkedBuild8(o.id);
  if(style)d.note=(d.note?d.note+' · ':'')+style;
  if(form&&evolving)d.desc+=' · 每 '+form.period[phase-1]+'s';
  if(o.kind==='new'&&o.trial){d.type='新武器 · 本局试用';d.note='本局获得后可升级与进化 · 永久解锁仍在商店';}
  if(o.kind==='wup'&&newLv===WEAPON_MAX)d.note=(d.note?d.note+' · ':'')+'Lv.5 满级 · 解锁华丽终阶特效';
  now=w?weaponStats(w):null;
  next=weaponStats(preview);
  d.stats=evoNumbers8(now,next,o.id,G.dmgMul);
  return d;

}
function validDraft20(cards){
  if(!Array.isArray(cards)||cards.length!==5)return false;
  var ids=new Set(),newCount=0;
  for(var i=0;i<cards.length;i++){
    var c=cards[i],w=G.weapons.find(function(w){return w.id===c.id;});
    if(c.kind==='heal')continue;
    if(ids.has(c.id))return false;ids.add(c.id);
    if(c.kind==='new'){if(!WEAPONS[c.id]||w||G.weapons.length>=Object.keys(WEAPONS).length)return false;newCount++;}
    else if(c.kind==='wup'){if(!w||w.capped9||w.lv>=WEAPONS[w.id].max||c.lv!==w.lv+1)return false;}
    else if(c.kind==='evo'||c.kind==='awake'){if(!w||!evoReach8(w,G))return false;}
    else if(c.kind==='pas'){if(!PASSIVES.some(function(p){return p.id===c.id;})||!isSkillOwned(c.id))return false;}
    else return false;
  }
  return G.weapons.length>=Object.keys(WEAPONS).length?newCount===0:newCount>=1;
}
function openLevelUp(){
  if(G)G.weapons.forEach(function(w){w.lv=Math.max(1,Math.min(WEAPON_MAX,w.lv));});
  if(!G||G.state!=='playing'&&G.state!=='levelup')return;
  if(G.state==='levelup'&&draftKeySelect)return;
  if(!(G.pending>0))G.pending=1;
  $('ecPicked').classList.remove('on');
  joyEnd();keys.clear();G.state='levelup';G.player.levelT=.48;
  var run=G,ticket=++draftSeq,committed=false,choices=(G.draftSchema15===6&&validDraft20(G.draftChoices9)&&G.draftChoices9)||buildChoices(),box=$('cards');
  G.draftSchema15=6;G.draftChoices9=choices;record9('draft_show',{time:G.time,options:choices.map(function(c){return {id:c.id,kind:c.kind};})});
  var target=Math.max(2,G.level-G.pending+1);
  $('lvlTag').textContent='Lv.'+(target-1)+' → '+target;
  $('ecPending').textContent='已收集 '+G.weapons.length+'/'+Object.keys(WEAPONS).length+' · '+(G.weapons.length<Object.keys(WEAPONS).length?'首张可拿新武器':'武器已全部收集')+(G.pending>1?' · 待选 '+G.pending:'');
  $('levelup').classList.remove('hidden');
  if(G.draftRerolls===undefined)G.draftRerolls=2;
  var reroll=$('draftReroll');
  reroll.textContent='换一组 · '+G.draftRerolls+' / 2';reroll.disabled=G.draftRerolls<=0;
  reroll.onclick=function(){
    if(G!==run||ticket!==draftSeq||committed||G.draftRerolls<=0)return;
    G.draftRerolls--;record9('draft_reroll',{time:G.time});G.draftAvoid11=choices.map(function(o){return o.id;});G.draftChoices9=null;draftKeySelect=null;openLevelUp();
  };
  box.replaceChildren();
  function take(n){
    if(committed||ticket!==draftSeq||G!==run||G.state!=='levelup'||!choices[n])return;
    if(performance.now()-lastDraftAt<220)return;
    lastDraftAt=performance.now();committed=true;draftKeySelect=null;
    var o=choices[n],d=draftInfo(o);G.draftChoices9=null;
    joyEnd();keys.clear();
    choose(o);
    if(G.state==='playing'){
      $('ecPicked').innerHTML=ecPic(d.key)+'<b>'+d.title+'</b><span>'+d.level+'</span>';
      $('ecPicked').classList.add('on');clearTimeout(hotTimer);
      hotTimer=setTimeout(function(){$('ecPicked').classList.remove('on');},1550);
      G.player.invuln=Math.max(G.player.invuln||0,.8);updateHUD();
    }
    beep(o.kind==='awake'?1310:o.kind==='evo'?1040:740,.105,'triangle',.035);
  }
  draftKeySelect=take;
  choices.forEach(function(o,i){
    var d=draftInfo(o),button=document.createElement('button');button.type='button';
    button.className='draft-card tint-'+d.color;
    if(i===0){button.classList.add('recommended');d.quality=o.kind==='evo'||o.kind==='awake'?'立即进化':o.kind==='wup'?'武器成长':o.kind==='new'?'新攻击方式':'流派联动';}
    if(o.kind==='new')button.classList.add('newWeapon20');
    button.dataset.kind=o.kind;button.dataset.id=o.id||'heal';button.dataset.slot=i+1;
    button.setAttribute('aria-label',(i+1)+' '+d.type+' '+d.title+' '+d.level+' '+d.desc+' '+d.stats+(d.note?' '+d.note:''));
    button.innerHTML='<span class="draft-icon">'+ecPic(d.key)+'<em>'+(i+1)+'</em></span>'+
      '<span class="draft-copy"><span class="draft-line"><span class="draft-type">'+d.type+'</span><span class="draft-grade">'+d.quality+'</span><span class="draft-level">'+d.level+'</span></span>'+
      '<span class="draft-name">'+d.title+'</span><span class="draft-desc">'+d.desc+'</span><span class="draft-stats">'+d.stats+'</span>'+(d.note?'<span class="draft-note8">'+d.note+'</span>':'')+'</span>';
    button.addEventListener('click',function(e){e.stopPropagation();take(i);});
    box.appendChild(button);
  });
  if(document.activeElement&&document.activeElement.blur)document.activeElement.blur();
  G.fx.push({kind:'ring',x:G.player.x,y:G.player.y,r:10,maxR:90,life:.5,max:.5,color:'#ffd84d',w:3});
  beep(880,.12,'triangle',.05);
}

function choose(o){
  if(G.state!=='levelup')return;
  if(o.kind==='wup'){var check=G.weapons.find(function(w){return w.id===o.id;});if(!check||check.lv>=WEAPON_MAX||o.lv!==check.lv+1)return;}
  if(o.kind==='heal'){HEAL.apply(G);}
  else if(o.kind==='pas'){
    var p=PASSIVES.filter(function(x){return x.id===o.id;})[0];
    p.apply(G);G.pass[p.id]=(G.pass[p.id]||0)+1;

  }else if(o.kind==='evo'||o.kind==='awake'){
    var ew=G.weapons.find(function(x){return x.id===o.id;});
    if(ew)commitEvo8(ew,o.kind==='awake'?2:1);
  }else{
    var w=G.weapons.filter(function(x){return x.id===o.id;})[0];
    if(o.kind==='new'){addWeapon(o.id);}
    else{
      w.lv=o.lv;if(w.lv===WEAPONS[w.id].max){w.capped9=true;masteryFx19(w,true);}if(o.over){w.capped9=true;overlimitFx9(w);}
      beep(920,.1,'triangle',.05);
      var col=WEAPONS[o.id].color||'#ffd84d';
      G.fx.push({kind:'ring',x:G.player.x,y:G.player.y,r:10,maxR:o.over?70:46,life:.4,max:.4,color:col,w:o.over?4:3});
      burst(G.player.x,G.player.y,col,o.over?22:12,o.over?120:80);
      if(o.over)G.shake=Math.max(G.shake,3);
      addText(G.player.x,G.player.y-16,WEAPONS[o.id].name+(o.over?' 超限':'')+' Lv.'+w.lv,col,9);
    }
    renderWeapons();
  }
  record9('choice',{kind:o.kind,id:o.id||'heal'});
  syncBuilds8(true);
  $('levelup').classList.add('hidden');
  G.choicesMade=(G.choicesMade||0)+1;
  G.pending=Math.max(0,(G.pending||0)-1);
  if(G.pending>0){openLevelUp();return;}
  G.state='playing';
}

/* ============ 伤害 / 击杀 ============ */

/* EVO8_WIRED */
