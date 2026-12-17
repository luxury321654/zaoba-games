/* One mutually-exclusive equipment roll per ordinary mob. */
var GEAR_TABLE23=[{quality:5,chance:1/20000},{quality:4,chance:1/5000},{quality:3,chance:1/1000},{quality:2,chance:1/500},{quality:1,chance:1/200},{quality:0,chance:1/100}];
var GEAR_DROP23=GEAR_TABLE23.reduce(function(n,row){return n+row.chance;},0);
var SUPPLIES23=[
 {id:'war',name:'彩虹 · 决胜火力补给',cost:12800,desc:'伤害 +35% · 攻速 +20% · 开局护盾 +60',mods:{dmg:.35,rate:.20,ward:60}},
 {id:'guardian',name:'彩虹 · 不败守护补给',cost:16800,desc:'最大生命 +100 · 减伤 +15% · 每秒回血 +1',mods:{hp:100,armor:.15,regen:1}},
 {id:'scholar',name:'彩虹 · 首席学霸补给',cost:19800,desc:'经验 +50% · 金币收入 +100% · 拾取范围 +60%',mods:{xp:.5,coin:1,magnet:.6}}
];
shopSpec8=function(){return SUPPLIES23[hashStr(todayStr())%SUPPLIES23.length];};
function gearExtra23(g){
 if(g.quality<2)return null;
 var key=slot8(g.slot).stats[(g.alt+1)%2],base=ATTRIBUTE8[key][1],value=num8(base*QUALITY8[g.quality].factor*(1+g.lv*.16)*.45*100)/100;
 return [key,value];
}
var gearLineBase23=gearLine8;
gearLine8=function(g){var extra=gearExtra23(g);return '<div class="'+(g.quality===5?'rainbowGear23':'')+'">'+gearLineBase23(g)+(extra?'<p class="gearExtra23">附加属性 · '+valueText8(extra[0],extra[1])+'</p>':'')+'</div>';};
var campusBase23=applyCampus8;
applyCampus8=function(g,id){campusBase23(g,id);var mods={};ownedGear8().forEach(function(item){var a=gearExtra23(item);if(a)mods[a[0]]=(mods[a[0]]||0)+a[1];});applyModifiers8(g,mods);};
breakValue8=function(g){return [250,600,1600,4200,12000,36000][g.quality]+g.lv*(100+g.quality*50);};
function sellGear23(id,confirmed){
 var g=gear8(id);if(!g||g.locked||prof8.wear[g.slot]===g.id)return false;
 if(!confirmed&&!confirm('出售「'+itemLabel8(g)+'」获得 '+breakValue8(g)+' 金币？装备将从仓库移除。'))return false;
 coins+=breakValue8(g);prof8.bag=prof8.bag.filter(function(x){return x.id!==id;});if(currentGear8===id)currentGear8='';saveCoins();saveCampus8();return true;
}
function rollGear23(e,roll){
 if(!e||e.boss||e.elite)return null;
 var value=roll==null?Math.random():roll;if(!Number.isFinite(value)||value<0||value>=GEAR_DROP23)return null;
 if(prof8.bag.length>=180){G.gearFull23=true;toast('装备掉落，但仓库已满，请先出售多余装备','bag');return null;}
 var total=0,quality=0;for(var i=0;i<GEAR_TABLE23.length;i++){total+=GEAR_TABLE23[i].chance;if(value<total){quality=GEAR_TABLE23[i].quality;break;}}
 var gear=grantLoot8(G.map.id,quality,'mob23');if(!gear)return null;
 (G.gearLoot23||(G.gearLoot23=[])).push(gear);saveCampus8();
 G.fx.push({kind:'ring',x:e.x,y:e.y,r:8,maxR:70,life:.8,max:.8,w:4,color:QUALITY8[quality].color});
 if(quality===5)['#ff9cbb','#ffd581','#fbffab','#9cf4cf','#8edbff','#c9a8ff'].forEach(function(color,i){G.fx.push({kind:'ring',x:e.x,y:e.y,r:6,maxR:60+i*8,life:.6+i*.06,max:.6+i*.06,w:2,color:color});});
 banner('装备掉落 · '+QUALITY8[quality].name+' · '+itemLabel8(gear),QUALITY8[quality].color);toast('已入仓库：'+itemLabel8(gear),'bag');return gear;
}
var killBase23=killEnemy;killEnemy=function(e){var alive=e&&!e.dead;killBase23(e);if(alive)rollGear23(e);};
// Legacy shelf actions remain inert even if an old UI or save references them.
STORE14=[];buyStoreItem14=function(){toast('装备仅由普通小怪掉落','bag');};
renderStoreShelf14=function(){return section8('战利品装备 · 仅小怪掉落','<p>36 款装备 · 白 / 绿 / 蓝 / 紫 / 金 / 彩虹六档品质。稀有起附带第二条属性。</p><p>白色 1/100 · 绿色 1/200 · 蓝色 1/500 · 紫色 1/1,000 · 金色 1/5,000 · 彩虹 1/20,000。每只最多出一件，均为独立击杀概率，不是保底；精英、首领、结算与商店不产出装备。仓库 '+prof8.bag.length+'/180 件。</p><div class="growActions8">'+actionBtn8('gear-pane','整理 / 强化 / 出售',false,true)+'<button class="act8 ghost" data-commerce23="sellWhite">出售未穿戴白装</button>'+'</div>');};
function buySupply23(){
 var offer=shopSpec8();if(coins<offer.cost||prof8.supplyPurchase23===todayStr()||prof8.supply23)return false;
 if(!confirm('花费 '+offer.cost+' 金币购买「'+offer.name+'」？仅下一局生效，开局消耗。'))return false;
 if(coins<offer.cost||prof8.supplyPurchase23===todayStr()||prof8.supply23)return false;
 coins-=offer.cost;prof8.supply23={id:offer.id};prof8.supplyPurchase23=todayStr();saveCoins();saveCampus8();growFlash8();return true;
}
renderShop8=function(flash){
 var o=shopSpec8(),queued=prof8.supply23&&SUPPLIES23.find(function(s){return s.id===prof8.supply23.id;}),bought=prof8.supplyPurchase23===todayStr();
 return section8('金币 / 学分充值','<p>选择充值金币或学分，通过抖音官方支付完成。到账状态以订单查询为准。</p><div class="growActions8"><button class="act8" data-commerce23="recharge">进入充值中心</button></div>')+
 section8('每日轮换 · 彩虹级补给','<div class="supplyCard23"><small>最高品质 · 每日限购 1 份</small><h4>'+o.name+'</h4><strong>'+o.desc+'</strong><p>仅下一局生效，开局自动消耗；不会增加装备掉率。</p><b>'+o.cost.toLocaleString()+' 金币</b></div><p>'+(queued?'待使用：'+queued.name:bought?'今日补给已购买，明日轮换。':'明日零点轮换。可先购买，再自由选择下一局课程。')+'</p><div class="growActions8"><button class="act8" data-commerce23="supply"'+(coins<o.cost||bought||queued?' disabled':'')+'>购买高级补给</button></div>',flash)+renderStoreShelf14()+
 section8('校园商店','<div class="growActions8">'+actionBtn8('legacy-skill','武器与被动',false,true)+actionBtn8('legacy-skin','外观衣柜',false,true)+actionBtn8('legacy-codex','祝福图鉴',false,true)+'</div>');
};
var startSupplyBase23=startGame;startGame=function(){
 if(G&&G.state==='playing')return;startSupplyBase23();if(!G||!['playing','levelup'].includes(G.state))return;
 var offer=prof8.supply23&&SUPPLIES23.find(function(s){return s.id===prof8.supply23.id;});
 if(offer){applyModifiers8(G,offer.mods);G.supply23=offer.id;delete prof8.supply23;saveCampus8();saveCheckpoint9();banner(offer.name+' · 本局生效','#ffda78');}
};
var pauseSupplyBase23=renderPause;renderPause=function(){pauseSupplyBase23();if(!G.supply23)return;var s=SUPPLIES23.find(function(s){return s.id===G.supply23;});if(s){var row=document.createElement('div');row.className='ps-chip';row.textContent=s.name+' · '+s.desc;$('pauseSkills').appendChild(row);}};
var updating23=false;
function clearReviveScreen23(){
 if(G.boss&&!G.boss.dead){G.reviveBoss23=Object.assign({},G.boss);G.reviveBossAt23=G.time+5;}
 G.reviveProtection23=5;G.pendingClear23=true;
 if(updating23)G.enemies.forEach(function(e){e.dead=true;});else flushClear23();
 G.fx.push({kind:'ring',x:G.player.x,y:G.player.y,r:8,maxR:Math.max(W,H),life:.7,max:.7,color:'#d3fff1',w:6});
}
function flushClear23(){
 if(!G.pendingClear23)return;delete G.pendingClear23;
 G.enemies=[];G.boss=null;clearShots();G.zones=[];G.hazards=[];G.bossZones=[];G.spawnT=Math.max(G.spawnT||0,1);G.nextBoss=Math.max(G.nextBoss||0,G.time+6);
}
var updateCommerceBase23=update;update=function(dt){
 if(G.reviveBoss23&&G.time>=G.reviveBossAt23){var b=G.reviveBoss23;delete G.reviveBoss23;b.x=clamp(G.player.x+(G.player.x<WORLD_W/2?1:-1)*W*.65,20,WORLD_W-20);b.y=G.player.y;b.wind=null;b.kx=b.ky=0;G.enemies.push(b);G.boss=b;banner('首领重新入场','#ffd894');}
 if(G.reviveProtection23>0)G.reviveProtection23=Math.max(0,G.reviveProtection23-dt);
 updating23=true;try{updateCommerceBase23(dt);}finally{updating23=false;flushClear23();}
};
function installCommerce23(){
 document.querySelector('#growthBody8').addEventListener('click',function(e){var b=e.target.closest('[data-commerce23]');if(!b||b.disabled)return;if(b.dataset.commerce23==='recharge')openRecharge23();if(b.dataset.commerce23==='supply')buySupply23();if(b.dataset.commerce23==='sellWhite')sellWhite23();});
 // Disable the old direct equipment-buy action in the shared event dispatcher.
 $('growthBody8').addEventListener('click',function(e){var b=e.target.closest('[data-grow="buy"]');if(b){e.stopImmediatePropagation();}},true);
 var grid=document.querySelector('#ecMoreSet .ec-dirgrid'),b=document.createElement('button');b.type='button';b.id='rechargeOpen23';b.innerHTML='<i>'+ecPic('coin')+'</i><b>金币 / 学分充值</b><small>抖音官方支付</small>';b.onclick=openRecharge23;grid.prepend(b);
 installPlatformUI23();
}

function sellWhite23(){var items=prof8.bag.filter(function(g){return g.quality===0&&!g.locked&&prof8.wear[g.slot]!==g.id;}),total=items.reduce(function(n,g){return n+breakValue8(g);},0);if(!items.length){toast('没有可出售的未穿戴白装','bag');return;}if(!confirm('出售 '+items.length+' 件未穿戴、未锁定白装，获得 '+total+' 金币？'))return;items.forEach(function(g){sellGear23(g.id,true);});growFlash8();}

var commerceHudBase23=updateHUD;updateHUD=function(){commerceHudBase23();var b=$('reviveGuard23');if(b){b.classList.toggle('hidden',!G||G.state!=='playing'||!(G.reviveProtection23>0));if(G&&G.reviveProtection23>0)b.textContent='复活保护 · '+Math.ceil(G.reviveProtection23)+' 秒无敌';}};
