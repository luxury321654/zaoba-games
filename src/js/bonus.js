function syncBonus(){
  var b=blessById(blessPick);
  $('bonusCourse').textContent=currentCourse().name;
  $('bonusBless').textContent=b?'待生效 · '+b.name:'祝福未选';
}
function showBonus(tab){
  var host=$('bonusList'),b=blessById(blessPick);
  $('bonusTotal').textContent='金币 '+coins;
  $('bonusSummary').textContent=currentCourse().name+'　·　'+(b?b.name+'（待生效）':'祝福未选');
  host.replaceChildren();
  document.querySelectorAll('#bonusTabs button').forEach(function(el){
    el.setAttribute('aria-pressed',el.dataset.tab===tab);
    el.onclick=function(){showBonus(el.dataset.tab);};
  });
  function row(icon,title,detail,tag,action){
    var el=document.createElement(action?'button':'div');
    el.className='bonusRow';el.innerHTML=ecPic(icon)+'<span><b>'+title+'</b><small>'+detail+'</small></span><strong>'+tag+'</strong>';
    if(action)el.onclick=action;
    host.appendChild(el);return el;
  }
  if(tab==='course'){
    COURSES.concat([NO_COURSE]).forEach(function(c){
      var selected=c.id===courseId;
      var el=row(({none:'map_teach',math:'critdmg',sport:'speed',chem:'beaker',cs:'rate',english:'proj',library:'nova'})[c.id],c.name,c.effect,selected?'已选':'选择',function(){
        courseId=c.id;try{localStorage.setItem(COURSE_KEY,c.id);}catch(e){}
        renderCourseDeck();ecSync();showBonus(tab);
      });
      el.dataset.course=c.id;el.setAttribute('aria-pressed',selected);
    });
  }else if(tab==='bless'){
    BLESSINGS.filter(function(x){return blessOwned[x.id]||x===b;}).forEach(function(x){
      var price=blessRunPrice(x),refund=b?blessRunPrice(b):0;
      var el=row(x.id,x.name,x.desc,x===b?'退还 '+price:price+' 金币',function(){
        if(b!==blessById(blessPick))return;
        if(x===b){
          if(!confirm('取消「'+x.name+'」并退回 '+price+' 金币？'))return;
          blessDraft=null;cancelBlessPurchase();
        }else{
          if(coins+refund<price){toast('金币不足，还差 '+(price-coins-refund),'coin');return;}
          if(!confirm((b?'退回原祝福 '+refund+' 金币。':'')+'花费 '+price+' 金币购买「'+x.name+'」？仅下一局生效。'))return;
          blessDraft=x.id;confirmBlessPurchase();
        }
        ecSync();showBonus(tab);
      });
      el.dataset.bless=x.id;el.setAttribute('aria-pressed',x===b);
    });
  }else{
    TALENTS.forEach(function(x){row(x.id,x.name,x.desc,'Lv.'+(meta[x.id]||0)+' / '+x.max);});
  }
  $('bonusNote').textContent=tab==='course'?'课程会记住，换课免费。':tab==='bless'?'仅下一局生效，确认后付款。更多祝福可在图鉴解锁。':'永久天赋每局生效，可在「更多」中升级。';
  host.scrollTop=0;
}
function skillPreview(item,g){
  var id=item.id;
  if(skillTab!=='weapon')return item.desc+'<br>'+passiveDelta(item,g);
  var lv=previewLevel,one=weaponStats({id:id,lv:lv},g),two=weaponStats({id:id,lv:lv+1},g);
  var out=['伤害 '+prettyNum(one.dmg*g.dmgMul)+'→'+prettyNum(two.dmg*g.dmgMul)];
  [['range',id==='ruler'?'总程':'射程'],['count','数量'],['radius','半径'],['chains','跳跃'],['cd','间隔']].forEach(function(pair){
    var k=pair[0];
    if(one[k]&&one[k]!==two[k]&&out.length<3)out.push(pair[1]+' '+ecRound(one[k])+'→'+ecRound(two[k])+(k==='cd'?'s':''));
  });
  return weaponHints[id]+'<br>Lv.'+lv+' → '+(lv+1)+'<br>'+out.join('<br>');
}
function passiveDelta(item,g){
  var after=Object.assign({},g,{player:Object.assign({},g.player)});
  item.apply(after);
  var key=({dmg:'dmgMul',bigdmg:'dmgMul',rate:'rateMul',haste:'rateMul',speed:'speedMul',hp:'maxHp',xp:'xpMul',bigxp:'xpMul',coin:'coinMul',greed:'coinMul',area:'areaMul',proj:'projMul',pierce:'pierceBonus',combo:'comboMul',lowhp:'rageMul',bossdmg:'bossMul',elem:'elemMul',exec:'execPct',fury:'furyMul'})[item.id]||item.id;
  function val(z){
    var n=z.player[key]??z[key]??(key==='elemMul'?1:0);
    if(['armor','crit','dodge','luck','execPct','comboMul','rageMul','bossMul','furyMul'].includes(key))return ecRound(n*100)+'%';
    return (/Mul$/.test(key)?'×':'')+ecRound(n);
  }
  return '当前 '+val(g)+' → '+val(after);
}

