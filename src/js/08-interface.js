/* The Passport / Workshop / Medals use shared pixel chrome. All wallet and
   eligibility labels reflect the same authoritative functions used by combat. */
var paneV8='role',activeSlot8='bag',currentGear8='',growthFrom8=null,gearNotice8='';
function shopSpec8(){
  var n=hashStr(todayStr())%SLOT8.length,s=SLOT8[n],alt=(hashStr('campus:'+todayStr())>>>3)%2;
  return {id:'offer',slot:s.id,alt:alt,quality:1,lv:0,cost:230};
}
function readyTalents8(){return TALENTS.filter(function(t){return meta[t.id]<t.max&&meta.credit>=talentCost(t);}).length;}
function showArchive8(node,text){node.textContent=text;}
function launchStats8(){
  if(!$('passLv8'))return;
  var p=student8(charId),gm=ownedGear8(),d=readyQuests8(),a=medalCount8(),t=readyTalents8(),unlock=0;
  var w=Object.keys(WEAPONS).reduce(function(n,id){unlock+=!isSkillOwned(id)&&coins>=WEAPONS[id].price?1:0;return n+Number(isSkillOwned(id));},0);
  var pas=PASSIVES.reduce(function(n,d){unlock+=!isSkillOwned(d.id)&&coins>=d.price?1:0;return n+Number(isSkillOwned(d.id));},0);
  var m=curMap(),mapProg=(prof8.maps[m.id]||{}).clears||0,idx=MAPS.indexOf(m);
  $('homeCredit8').textContent=meta.credit;
  $('passLv8').textContent='培养 Lv.'+p.lv;
  $('metaRole8').textContent='Lv.'+p.lv+(canTrain8(charId)?' · 可培养':' · '+Math.min(99,Math.floor(p.study/Math.max(1,trainNeed8(p.lv))*100))+'% 练习');
  var role=CHARS.find(function(c){return c.id===charId;})||CHARS[0];
  $('campTrain8').setAttribute('aria-label','角色培养 · '+role.name+'，培养 '+p.lv+' 级');
  $('campTrain8').classList.toggle('ready8',canTrain8(charId));
  $('metaTalent8').textContent=t?t+' 个节点可升':meta.credit+' 学分';
  $('campTalent8').classList.toggle('ready8',t>0);
  $('metaGear8').textContent=gm.length?itemLabel8(gm[0])+' +'+gm[0].lv:'未装备 · '+prof8.bag.length+' 件';
  $('campGear8').classList.toggle('ready8',gm.some(function(g){return g.lv<10&&coins>=improveCost8(g);}));
  $('metaMap8').textContent='第 '+(m.chapter||idx+1)+' 章 · '+(mapProg?'通关 '+mapProg+' 次':(MAP_DIFF[m.id]||'标准'));
  $('metaSkills8').textContent=unlock?unlock+' 可解锁':(w+pas)+'/54';
  $('metaDaily8').textContent=d?d+' 可领':'每日课表';
  $('metaAch8').textContent=a?a+' 可领':'奖章';
  $('metaShop8').textContent=coins>=shopSpec8().cost?'补给可购':'今日补给';
  $('ecTasks').classList.toggle('dot8',d>0);$('ach8').classList.toggle('dot8',a>0);
  $('homeSound8').textContent=muted?'已静音':'音效开启';
  syncTermUI8();
}
function label8(key,value){
  var a=$(key),s=String(value);if(a&&a.textContent!==s)a.textContent=s;
}
function miniHud8(){
  if(!G||!$('headPic8'))return;
  var a=G.campus||{},h=$('headPic8');
  if(h.dataset.hero!==charId+'|'+currentSkin().id){
    h.dataset.hero=charId+'|'+currentSkin().id;
    var z=h.getContext('2d'),sprite=heroSprite(charId,currentSkin(),'idle',0);
    z.imageSmoothingEnabled=false;z.clearRect(0,0,h.width,h.height);z.drawImage(sprite,12,3,42,42,0,1,35,35);
  }
  label8('ward8',G.ward>0?'盾 '+Math.ceil(G.ward):'');
  var k=G.combo||0,com=$('combo8');com.classList.toggle('on8',k>=15);
  if(k>=15)label8('combo8',(k>=1000?'千杀':k>=500?'校园无双':k>=100?'连杀狂热':'连杀')+' × '+k);
  var n=Object.keys(G.styles8||{}).length,q=$('combatBuild8');
  q.classList.toggle('on8',n>0);
  if(n){var u=BUILDS8.find(function(f){return !!G.styles8[f.id];});label8('combatBuild8',u.n+(n>1?' +'+(n-1):''));}
  var t=G.bossNotice;
  $('bossToast8').classList.toggle('on8',!!(t&&t.t>0));
  if(t&&t.t>0){label8('bossKicker8',t.kicker);label8('bossTitle8',t.title);}
}
function campusResult8(){
  var n=$('campusResult8'),r=G.campusEarned;
  if(!n)return;
  n.innerHTML=r?'<span>角色熟练度 +'+r.study+(r.bonus?' · 首领奖金 +'+r.bonus:'')+'</span>':'<span>继续完成一局，积累熟练度与装备。</span>';
  if(G.epilogue8){var d=document.createElement('div');d.className='gradeAsset8';d.textContent='毕业终章 · 把名字留在档案。隐藏角色已解锁。';n.appendChild(d);}
  if(r){
    r.gear.forEach(function(g){
      var d=document.createElement('div');d.className='gradeAsset8';d.style.color=QUALITY8[g.quality].color;
      d.innerHTML=ecPic(slot8(g.slot).ico)+'<b>'+QUALITY8[g.quality].name+' · '+itemLabel8(g)+'</b>';n.appendChild(d);
    });
    if(r.full)n.appendChild(document.createTextNode('仓库已满，整理后可继续获得装备。'));
  }
}
function growOpen8(key,source){
  closePanels();growthFrom8=source||null;paneV8=key;
  if(key==='gear'){
    var a=ownedGear8()[0]||prof8.bag[0];
    if(a){activeSlot8=a.slot;currentGear8=a.id;}
  }
  $('growth8').classList.remove('hidden');$('growth8').scrollTop=0;renderGrow8();
}
function growClose8(){
  closePanels();
  if(growthFrom8&&growthFrom8.isConnected&&growthFrom8.offsetParent)growthFrom8.focus({preventScroll:true});
  growthFrom8=null;
}
function growWallet8(){
  $('growthWallet8').innerHTML='<span>'+ecPic('coin')+' '+coins+'</span><span>'+ecPic('credit')+' '+meta.credit+'</span>';
}
function actionBtn8(op,label,mute,sub){
  return '<button type="button" class="act8'+(sub?' ghost':'')+'" data-grow="'+op+'"'+(mute?' disabled':'')+'>'+label+'</button>';
}
function section8(title,markup,flash){return '<section class="growBox8'+(flash?' flash8':'')+'"><h3>'+title+'</h3>'+markup+'</section>';}
function growFlash8(){
  launchStats8();updateCoinMenu();renderGrow8(true);beep(940,.09,'triangle',.045);
}
function statsText8(mod){return Object.keys(mod).filter(function(a){return mod[a]>0;}).map(function(a){return valueText8(a,mod[a]);}).join(' · ')||'初始属性';}
function gearLine8(g){
  var q=QUALITY8[g.quality],e=gearValue8(g),family=typeof gearSet8==='function'?gearSet8(g):null;
  return '<div class="gear8-line">'+ecPic(slot8(g.slot).ico)+'<div><b style="color:'+q.color+'">'+itemLabel8(g)+' +'+g.lv+'</b><br><em>'+q.name+' · '+valueText8(e[0],e[1])+(g.locked?' · 已锁':'')+(family?' · '+family.name:'')+'</em></div></div>';
}
function gearSetPanel8(){
  if(typeof gearSetStatus8!=='function')return '';
  var list=gearSetStatus8();
  return section8('套装共鸣 · 跨部位组合','<div class="growRows8">'+list.map(function(q){
    var desc=(q.desc2||'')+' / '+(q.desc4||'');
    return '<div class="growItem8">'+ecPic(q.ico||'bag')+'<span><b>'+q.name+'</b><small>'+desc+'</small></span><em class="tag8'+(q.active2?' done':'')+'">'+q.count+'/4</em></div>';
  }).join('')+'</div>');
}
function renderRole8(flash){
  var c=CHARS.find(function(x){return x.id===charId;})||CHARS[0],p=student8(c.id),r=ROLE8[c.id],lv=p.lv,goal=trainNeed8(lv),ready=canTrain8(c.id),
  cost=trainCost8(lv),prog=lv===30?100:Math.min(100,Math.floor(100*p.study/goal));
  var a='<div class="growLead8"><canvas id="trainPortrait8" width="114" height="114" aria-hidden="true"></canvas><div><h3>'+c.name+' · Lv.'+lv+'</h3><small>'+r.gift+' / '+p.runs+' 局实战</small><div class="meter8"><i style="width:'+prog+'%"></i></div><small>'+(lv===30?'校史认证 · 已觉醒':'熟练度 '+p.study+' / '+goal)+'</small></div></div>';
  var next=lv===30?'已达到培养上限 30 级':p.study<goal?'还需 '+(goal-p.study)+' 熟练度，实战结算可获得。':meta.credit<cost?'还差 '+(cost-meta.credit)+' 学分。':'升级后即时应用，下次开局生效。';
  a+=section8('属性对比 <em class="tag8 done">每局生效</em>',
   '<p>目前：'+statsText8(roleMods8(c.id))+'</p>'+(lv<30?'<p>下一等级：'+statsText8(roleMods8(c.id,lv+1))+'</p>':'')+
   '<p class="growNote8">'+next+'</p><div class="growActions8">'+actionBtn8('train',lv===30?'满级':'培养至 Lv.'+(lv+1)+' · '+cost+' 学分',!ready)+actionBtn8('roster','更换角色',false,true)+'</div>',flash);
  var marks=[5,10,15,20,25,30];
  a+=section8('六个培养里程碑','<div class="milestone8">'+marks.map(function(g,i){return '<div class="'+(lv>=g?'unlocked':'')+'">'+ecPic(i===5?'crown':i===3?'nova':i===1?'lock':'up')+'<b>Lv.'+g+'</b><small>'+['专精','专属','进阶','二阶','精通','觉醒'][i]+'</small></div>';}).join('')+'</div><p>'+r.what+'（10级）</p><p>'+r.mode+'：20级起，遇敌自动释放第二形态；30级缩短冷却并增加生命、伤害与护盾。</p>');
  a+=section8('角色实训与羁绊',roleTaskText8(c.id));
  return a;
}
function renderGear8(flash){
  var set=prof8.bag.filter(function(x){return x.slot===activeSlot8;}).sort(function(a,b){return gearScore8(b)-gearScore8(a);});
  var worn=gear8(prof8.wear[activeSlot8]),g=gear8(currentGear8);
  if(!g||g.slot!==activeSlot8)g=worn||set[0];
  var a='<div class="growTabs8">'+SLOT8.map(function(d){var q=gear8(prof8.wear[d.id]);return '<button type="button" class="'+(d.id===activeSlot8?'selected':'')+'" data-grow="slot:'+d.id+'">'+d.name+'<small>'+(q?'+'+q.lv:'未装备')+'</small></button>';}).join('')+'</div>';
  if(!g){
    a+=section8('暂未收录 '+slot8(activeSlot8).name,'<p>完成对局或击败章节首领有机会获得装备。也可以到商店购买每日固定补给。</p><div class="growActions8">'+actionBtn8('shop','打开商店',false,false)+'</div>');
  }else{
    currentGear8=g.id;var fee=improveCost8(g),wear=worn&&worn.id===g.id;
    var gain=g.lv<10?gearValue8(Object.assign({},g,{lv:g.lv+1})):null;
    var calc=gearValue8(g),now=worn&&!wear?gearValue8(worn):null;
    var comp=now?'当前已穿戴 '+itemLabel8(worn)+' · '+valueText8(now[0],now[1])+(now[0]===calc[0]?' → '+valueText8(calc[0],calc[1]):' → 更换为 '+valueText8(calc[0],calc[1])):wear?'当前已穿戴。':'此槽位未穿戴。';
    var good=typeof recommendGear8==='function'?recommendGear8(activeSlot8):set[0];
    a+=section8('装备详情'+(wear?' <em class="tag8 done">已穿戴</em>':''),
      gearLine8(g)+'<p>'+comp+'</p><p>'+(gain?'强化至 +'+(g.lv+1)+'：'+valueText8(gain[0],gain[1]):'已满级 +10')+'</p>'+
      '<div class="growActions8">'+actionBtn8('wear',wear?'卸下装备':'立即穿戴')+actionBtn8('forge',g.lv===10?'已满级':'强化 '+fee+' 金币',g.lv>=10||coins<fee)+
        (typeof toggleGearLock8==='function'?actionBtn8('lock',g.locked?'解锁':'锁定',false,true):'')+actionBtn8('break','分解 +'+breakValue8(g),wear||g.locked,true)+'</div>'+
      '<p class="growNote8">'+(wear?'先卸下，再分解。':'强化即时改变下一局属性，分解不可撤回。')+(good?' 推荐：'+itemLabel8(good)+' +'+good.lv:'')+'</p>',flash);
  }
  if(set.length>1)a+=section8('同槽装备','<div class="growRows8">'+set.map(function(i){return '<div class="growItem8">'+ecPic(slot8(i.slot).ico)+'<span><b style="color:'+QUALITY8[i.quality].color+'">'+itemLabel8(i)+' +'+i.lv+'</b><small>'+QUALITY8[i.quality].name+' · '+valueText8(...gearValue8(i))+'</small></span>'+actionBtn8('gear:'+i.id,i.id===currentGear8?'查看中':'对比',i.id===currentGear8,true)+'</div>';}).join('')+'</div>');
  a+=gearSetPanel8();
  return a;
}
function renderShop8(flash){
  var o=shopSpec8(),s=slot8(o.slot),note=prof8.purchaseDay===todayStr()?'今天已兑换一次。':'定价补给，非随机购买。每天轮换一个槽位。';
  return renderStoreShelf14()+section8('每日轮换补给 <em class="tag8">本地金币</em>',gearLine8(o)+'<p>'+note+'</p><p>品质和属性已写明，确认后兑换；支持直接装备与强化。</p>'+
  '<div class="growActions8">'+actionBtn8('buy',o.cost+' 金币兑换',coins<o.cost||prof8.bag.length>=72||prof8.purchaseDay===todayStr())+actionBtn8('gear-pane','查看仓库',false,true)+'</div>',flash)+
  section8('校园商店','<div class="growActions8">'+actionBtn8('legacy-skill','武器与被动',false,true)+actionBtn8('legacy-skin','外观衣柜',false,true)+actionBtn8('legacy-codex','祝福图鉴',false,true)+'</div><p class="growNote8">只使用游戏内金币。不会发起充值或支付。</p>');
}
function renderMedals8(flash){
  return section8('校园收藏册 · 学业奖章','<div class="growRows8">'+MEDALS8.map(function(m){var done=prof8.medals[m[0]],can=!done&&m[5]();return '<div class="growItem8">'+ecPic(done?'check':can?'trophy':'lock')+'<span><b>'+m[1]+'</b><small>'+m[2]+' · '+m[3]+' 金币 / '+m[4]+' 学分</small></span>'+actionBtn8('medal:'+m[0],done?'已领取':can?'领取':'未完成',!can,!can)+'</div>';}).join('')+'</div>',flash)+
  section8('上一届荣誉','<p>原有成就和自动入账记录继续保留。</p><div class="growActions8">'+actionBtn8('legacy-medals','查看历史成就',false,true)+'</div>');
}
function renderStyles8(){
  return section8('把两件好东西变成一套','<div class="growRows8">'+BUILDS8.map(function(b){
    return '<div class="growItem8">'+ecPic(b.ico)+'<span><b style="color:'+b.t+'">'+b.n+' · '+b.name+'</b><small>'+b.req+'<br>'+b.desc+'</small></span><em class="tag8">联动</em></div>';
  }).join('')+'</div>');
}
function renderGrow8(flash){
  var titles={role:['STUDENT FILE','角色培养'],gear:['LOCKER / WORKSHOP','装备强化'],shop:['CAMPUS STORE','校园补给'],ach:['HONOR ROLL','校园成就'],styles:['FIELD NOTEBOOK','构筑指南']};
  var q=titles[paneV8]||titles.role;
  $('growthKicker8').textContent=q[0];$('growthTitle8').textContent=q[1];growWallet8();
  $('growthBody8').innerHTML=paneV8==='gear'?renderGear8(flash):paneV8==='shop'?renderShop8(flash):paneV8==='ach'?renderMedals8(flash):paneV8==='styles'?renderStyles8():renderRole8(flash);
  var v=$('trainPortrait8');if(v){
    var x=v.getContext('2d');x.imageSmoothingEnabled=false;
    x.drawImage(heroSprite(charId,currentSkin(),student8(charId).lv>=30?'win':'idle',2),0,0,114,114);
  }
}
function initCampusUI8(){
  function bind(id,tab){$(id).onclick=function(){this.blur();growOpen8(tab,this);};}
  bind('campTrain8','role');bind('charTrain8','role');bind('campGear8','gear');bind('shop8','shop');bind('ach8','ach');bind('styleBook8','styles');
  $('campTalent8').onclick=function(){this.blur();$('talentBtn').click();};
  $('topSet8').onclick=function(){ecOpenNav(false);};
  $('gfx8').onclick=cycleQuality8;gfxLabel8();
  bindTerm8();
  $('growthBack8').onclick=growClose8;
  $('growth8').addEventListener('keydown',function(e){if(e.key==='Escape'){e.preventDefault();e.stopPropagation();growClose8();}});
  $('growthBody8').addEventListener('click',function(ev){
    var t=ev.target.closest('button[data-grow]');if(!t||t.disabled)return;var key=t.dataset.grow,u=key.split(':'),g=gear8(currentGear8);
    if(key==='train'){
      if(!canTrain8(charId))return;var c=student8(charId),cost=trainCost8(c.lv);
      if(!confirm('使用 '+cost+' 学分培养至 Lv.'+(c.lv+1)+'？'))return;
      meta.credit-=cost;c.lv++;saveMeta();saveCampus8();growFlash8();
    }else if(key==='roster'){growClose8();openCharView();}
    else if(key==='shop'||key==='gear-pane'){paneV8=key==='shop'?'shop':'gear';$('growth8').scrollTop=0;renderGrow8();}
    else if(key==='wear'&&g){equip8(g);growFlash8();}
    else if(key==='lock'&&g&&typeof toggleGearLock8==='function'){toggleGearLock8(g);growFlash8();}
    else if(key==='break'&&g){
      if(g.locked||prof8.wear[g.slot]===g.id)return;
      if(!confirm('分解「'+itemLabel8(g)+'」？获得 '+breakValue8(g)+' 金币，此操作不可撤回。'))return;
      coins+=breakValue8(g);prof8.bag=prof8.bag.filter(function(k){return k!==g;});currentGear8='';saveCoins();saveCampus8();growFlash8();
    }else if(key==='forge'&&g){
      var fee=improveCost8(g);if(g.lv>=10||coins<fee)return;
      if(!confirm('使用 '+fee+' 金币强化「'+itemLabel8(g)+'」至 +'+(g.lv+1)+'？'))return;
      coins-=fee;g.lv++;saveCoins();saveCampus8();growFlash8();
    }else if(u[0]==='stock14'){buyStoreItem14(Number(u[1]));
    }else if(key==='buy'){
      var offer=shopSpec8();if(coins<offer.cost||prof8.purchaseDay===todayStr()||prof8.bag.length>=72)return;
      if(!confirm('使用 '+offer.cost+' 金币兑换「'+itemLabel8(offer)+'」？'))return;
      var paid14=offer.cost;delete offer.cost;coins-=paid14;offer.id='g'+(++prof8.serial);prof8.bag.push(offer);prof8.purchaseDay=todayStr();saveCoins();saveCampus8();growFlash8();
    }else if(u[0]==='slot'&&slot8(u[1])){activeSlot8=u[1];currentGear8='';renderGrow8();}
    else if(u[0]==='gear'&&gear8(u[1])){currentGear8=u[1];renderGrow8();}
    else if(u[0]==='medal'&&claimMedal8(u[1]))growFlash8();
    else{
      var legacy={'legacy-skill':'openSkills','legacy-skin':'openSkin','legacy-codex':'openCodex','legacy-medals':'openAch'}[key];
      if(legacy){growClose8();$(legacy).click();}
    }
  });
}
