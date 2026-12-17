var STORE14=[];
SLOT8.forEach(function(slot,i){for(var quality=0;quality<3;quality++)STORE14.push({slot:slot.id,alt:quality%2,quality:quality,lv:0,family:GEARSETS8[i%GEARSETS8.length].id,cost:[120,280,650][quality]});});
function renderStoreShelf14(){
 return section8('装备货架 · 18 款明码标价','<p>新存档默认空装备。购买只放进仓库，需要手动穿戴；不消耗现实货币。</p><div class="growRows8">'+STORE14.map(function(o,i){return '<div class="growItem8">'+ecPic(slot8(o.slot).ico)+'<span><b>'+itemLabel8(o)+'</b><small>'+QUALITY8[o.quality].name+' · '+statsText8(Object.fromEntries([gearValue8(o)]))+' · '+gearSet8(o).name+'</small></span>'+actionBtn8('stock14:'+i,o.cost+' 金币',coins<o.cost||prof8.bag.length>=72)+'</div>';}).join('')+'</div>');
}
function buyStoreItem14(i){
 var item=STORE14[i];if(!item||coins<item.cost||prof8.bag.length>=72)return;
 if(!confirm('使用 '+item.cost+' 金币购买「'+itemLabel8(item)+'」？购买后存入仓库，不自动装备。'))return;
 if(coins<item.cost||prof8.bag.length>=72)return;
 var gear=Object.assign({},item,{id:'g'+(++prof8.serial),locked:false});delete gear.cost;coins-=item.cost;prof8.bag.push(gear);saveCoins();saveCampus8();growFlash8();
}
