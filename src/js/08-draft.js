function xpNeed(lv){return Math.round(7+(lv-1)*4.5+lv*lv*1.15);}
function gainXp(raw){
  G.xp+=raw;
  var n=0;
  while(G.xp>=G.xpNext){
    G.xp-=G.xpNext;G.level++;G.xpNext=xpNeed(G.level);n++;
  }
  if(n>0){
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
    else ups.push({kind:'wup',id:w.id,lv:w.lv+1,over:true});
    if(w.lv>=5&&!w.evolved&&EVO_REQ[w.id]&&(G.pass[EVO_REQ[w.id]]||0)>=3)evos.push({kind:'evo',id:w.id});
  });
  if(G.weapons.length<6){
    Object.keys(WEAPONS).forEach(function(id){
      if(isSkillOwned(id)&&!G.weapons.some(function(w){return w.id===id;}))news.push({kind:'new',id:id});
    });
  }
  PASSIVES.forEach(function(p){if(isSkillOwned(p.id)&&!(p.id==='crit'&&G.player.crit>=1)&&!(p.id==='armor'&&G.armor>=.50)&&!(p.id==='dodge'&&G.dodge>=.42)&&!(p.id==='exec'&&G.execPct>=.34))pas.push({kind:'pas',id:p.id});});
  shuffle(evos);shuffle(ups);shuffle(news);shuffle(pas);
  var picks=[];
  // Rotate acquisition, advancement and synergy opportunities. No copied cards.
  G.choicesMade=G.choicesMade||0;
  var linked=pas.findIndex(function(k){return (G.pass[k.id]||0)<3&&G.weapons.some(function(w){return !w.evolved&&EVO_REQ[w.id]===k.id;});});
  if(evos.length){
    var first=evos.shift();picks.push(first);
    ups=ups.filter(function(up){return up.id!==first.id;});
  }
  if(news.length&&G.weapons.length<5&&(G.choicesMade<5||G.choicesMade%3===0))picks.push(news.shift());
  if(ups.length&&picks.length<3)picks.push(ups.shift());
  if(pas.length&&picks.length<3)picks.push(linked!==-1&&G.choicesMade%2===0?pas.splice(linked,1)[0]:pas.shift());
  var rest=evos.concat(ups,news,pas);shuffle(rest);
  while(picks.length<3&&rest.length)picks.push(rest.shift());
  while(picks.length<3)picks.push({kind:'heal'});
  return picks.slice(0,3);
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
 drone:'跟随你持续攻击',storm:'旋转纸页环绕切割',alarm:'扩散音波并强力击退',emp:'脉冲减速范围内的敌人',halo:'持续灼烧周围敌人',staple:'近距离连续穿透',beaker:'爆炸后留下持续酸池',projector:'锁定目标发射光束',bell:'扩散铃声震退敌人',mopspin:'环绕水花持续切割',printer:'扇形喷射试卷'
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
    var linked=G.weapons.find(function(x){return !x.evolved&&EVO_REQ[x.id]===p.id;});
    d.stats=linked?(newLv<=3?'联动 '+WEAPONS[linked.id].name+' · '+newLv+'/3':'整局生效 · 可叠加'):'整局生效 · 可叠加';
    d.stats=passiveDelta(p,G);
    if(p.id==='area'){
      var gun=G.weapons.find(function(x){return weaponStats(x).range;});
      if(gun)d.stats=(gun.id==='ruler'?'总程 ':'射程 ')+weaponStats(gun).range+'→'+weaponStats(gun,Object.assign({},G,{areaMul:G.areaMul*1.1})).range;
    }
    return d;
  }
  var def=WEAPONS[o.id],ev=EVO[o.id],evolving=o.kind==='evo';
  oldLv=w?w.lv:0;newLv=evolving?oldLv:oldLv+1;
  var enhanced=!!(w&&w.evolved)||evolving;
  d.key=enhanced?'evo_'+o.id:o.id;
  if(!ICONS[d.key])d.key=o.id==='gold'?'coin':'pen';
  d.title=enhanced?ev.name:def.name;
  d.type=evolving?'超武进化':(o.over?'武器超限':(w?'武器升级':'新武器'));
  d.color=evolving?'gold':o.over?'red':w?'sky':'mint';
  d.quality=evolving?'传说':o.over?'超限':enhanced?'传说':(def.price?'进阶':'基础');
  d.level=evolving?'Lv.'+oldLv+' 进化':oldLv?'Lv.'+oldLv+' → '+newLv:'Lv.1';
  d.desc=evolving?def.name+'进化 · '+weaponHints[o.id]:weaponHints[o.id];
  now=w?weaponStats(w):null;
  next=weaponStats({id:o.id,lv:newLv,evolved:enhanced});
  var vals=['伤害 '+(now?prettyNum(now.dmg*G.dmgMul)+'→':'')+prettyNum(next.dmg*G.dmgMul)];
  var met=[['range',o.id==='ruler'?'总程':'射程'],['count','数量'],['chains','跳跃'],['radius','半径'],['pierce','穿透'],['cd','间隔'],['duration','持续']];
  for(var j=0;j<met.length;j++){
    var key=met[j][0],lbl=met[j][1],v=next[key],t=now&&now[key];
    if(!v||(now&&ecRound(v)===ecRound(t)))continue;
    var time=key==='cd'||key==='duration';
    vals.push(lbl+' '+(now?(time?ecRound(t||0):Math.round(t||0))+'→':'')+(time?ecRound(v)+'s':Math.round(v)));break;
  }
  d.stats=vals.join('  ·  ');return d;
}
function openLevelUp(){
  if(!G||G.state!=='playing'&&G.state!=='levelup')return;
  if(G.state==='levelup'&&draftKeySelect)return;
  if(!(G.pending>0))G.pending=1;
  $('ecPicked').classList.remove('on');
  joyEnd();keys.clear();G.state='levelup';
  var run=G,ticket=++draftSeq,committed=false,choices=buildChoices(),box=$('cards');
  var target=Math.max(2,G.level-G.pending+1);
  $('lvlTag').textContent='Lv.'+(target-1)+' → '+target;
  $('ecPending').textContent=G.pending>1?'还有 '+G.pending+' 次选择':'选一项，继续战斗';
  $('levelup').classList.remove('hidden');
  box.replaceChildren();
  function take(n){
    if(committed||ticket!==draftSeq||G!==run||G.state!=='levelup'||!choices[n])return;
    if(performance.now()-lastDraftAt<220)return;
    lastDraftAt=performance.now();committed=true;draftKeySelect=null;
    var o=choices[n],d=draftInfo(o);
    joyEnd();keys.clear();
    choose(o);
    if(G.state==='playing'){
      $('ecPicked').innerHTML=ecPic(d.key)+'<b>'+d.title+'</b><span>'+d.level+'</span>';
      $('ecPicked').classList.add('on');clearTimeout(hotTimer);
      hotTimer=setTimeout(function(){$('ecPicked').classList.remove('on');},1550);
      G.player.invuln=Math.max(G.player.invuln||0,.35);updateHUD();
    }
    beep(o.kind==='evo'?1040:740,.105,'triangle',.035);
  }
  draftKeySelect=take;
  choices.forEach(function(o,i){
    var d=draftInfo(o),button=document.createElement('button');button.type='button';
    button.className='draft-card tint-'+d.color;
    button.dataset.kind=o.kind;button.dataset.id=o.id||'heal';button.dataset.slot=i+1;
    button.setAttribute('aria-label',(i+1)+' '+d.type+' '+d.title+' '+d.level+' '+d.desc+' '+d.stats);
    button.innerHTML='<span class="draft-icon">'+ecPic(d.key)+'<em>'+(i+1)+'</em></span>'+
      '<span class="draft-copy"><span class="draft-line"><span class="draft-type">'+d.type+'</span><span class="draft-grade">'+d.quality+'</span><span class="draft-level">'+d.level+'</span></span>'+
      '<span class="draft-name">'+d.title+'</span><span class="draft-desc">'+d.desc+'</span><span class="draft-stats">'+d.stats+'</span></span>';
    button.addEventListener('click',function(e){e.stopPropagation();take(i);});
    box.appendChild(button);
  });
  if(document.activeElement&&document.activeElement.blur)document.activeElement.blur();
  G.fx.push({kind:'ring',x:G.player.x,y:G.player.y,r:10,maxR:90,life:.5,max:.5,color:'#ffd84d',w:3});
  beep(880,.12,'triangle',.05);
}

function choose(o){
  if(G.state!=='levelup')return;
  if(o.kind==='heal'){HEAL.apply(G);}
  else if(o.kind==='pas'){
    var p=PASSIVES.filter(function(x){return x.id===o.id;})[0];
    p.apply(G);G.pass[p.id]=(G.pass[p.id]||0)+1;
  }else if(o.kind==='evo'){
    var ew=G.weapons.filter(function(x){return x.id===o.id;})[0];
    ew.evolved=true;
    stats.evos=(stats.evos||0)+1;saveStats();
    G.fx.push({kind:'ring',x:G.player.x,y:G.player.y,r:12,maxR:120,life:.6,max:.6,color:'#ffd84d',w:4});
    burst(G.player.x,G.player.y,'#ffd84d',26,110);
    banner('进化！'+EVO[o.id].name,'#ffd84d');
    beep(1200,.22,'triangle',.06);
    renderWeapons();
  }else{
    var w=G.weapons.filter(function(x){return x.id===o.id;})[0];
    if(o.kind==='new'){addWeapon(o.id);}
    else{
      w.lv=o.lv;beep(920,.1,'triangle',.05);
      var col=WEAPONS[o.id].color||'#ffd84d';
      G.fx.push({kind:'ring',x:G.player.x,y:G.player.y,r:10,maxR:o.over?70:46,life:.4,max:.4,color:col,w:o.over?4:3});
      burst(G.player.x,G.player.y,col,o.over?22:12,o.over?120:80);
      if(o.over)G.shake=Math.max(G.shake,3);
      addText(G.player.x,G.player.y-16,WEAPONS[o.id].name+(o.over?' 超限':'')+' Lv.'+w.lv,col,9);
    }
    renderWeapons();
  }
  $('levelup').classList.add('hidden');
  G.choicesMade=(G.choicesMade||0)+1;
  G.pending=Math.max(0,(G.pending||0)-1);
  if(G.pending>0){openLevelUp();return;}
  G.state='playing';
}

/* ============ 伤害 / 击杀 ============ */
