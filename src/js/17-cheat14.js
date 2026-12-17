/* Local developer playground. This directory uses separate zaoba_cheat_* keys. */
var cheatGod14=read9('zaoba_cheat_god14',true),cheatXp14=false;
coins=Math.max(coins,9999999);meta.credit=Math.max(meta.credit,999999);saveCoins();saveMeta();
CHARS.forEach(function(c){ownedChars[c.id]=true;});saveOwnedChars();
Object.keys(WEAPONS).concat(PASSIVES.map(function(p){return p.id;})).forEach(function(id){ownedSkills[id]=true;});saveOwnedSkills();
Object.keys(SKINS).forEach(function(cid){ownedSkins[cid]=ownedSkins[cid]||{};SKINS[cid].forEach(function(s){ownedSkins[cid][s.id]=true;});});saveOwnedSkins();
isMapUnlocked=function(){return true;};lessonUnlocked9=function(){return true;};
var hurtCheatBase14=hurtPlayer;hurtPlayer=function(damage){if(cheatGod14)return;return hurtCheatBase14(damage);};
var gainCheatBase14=gainXp;gainXp=function(amount){return gainCheatBase14(amount*(cheatXp14?5:1));};
function installCheat14(){
 var grid=document.querySelector('#ecMoreSet .ec-dirgrid');
 function button(id,title,sub,fn){var b=document.createElement('button');b.id=id;b.type='button';b.innerHTML='<i>'+ecPic('up')+'</i><b>'+title+'</b><small>'+sub+'</small>';b.onclick=fn;grid.prepend(b);return b;}
 var god=button('cheatGod14','无敌：'+(cheatGod14?'开启':'关闭'),'只在畅玩版生效',function(){cheatGod14=!cheatGod14;localStorage.setItem('zaoba_cheat_god14',JSON.stringify(cheatGod14));god.querySelector('b').textContent='无敌：'+(cheatGod14?'开启':'关闭');});
 var xp=button('cheatXp14','经验：正常','可切换五倍经验',function(){cheatXp14=!cheatXp14;xp.querySelector('b').textContent='经验：'+(cheatXp14?'五倍':'正常');});
 button('cheatMoney14','补满资源','金币999万 / 学分99万',function(){coins=9999999;meta.credit=999999;saveCoins();saveMeta();updateCoinMenu();ecSync();toast('畅玩资源已补满','coin');});
 var level=document.createElement('button');level.id='cheatLevel14';level.className='btn';level.textContent='畅玩：升一级';level.onclick=function(){if(!G||G.state!=='paused')return;G.state='playing';$('pauseMenu').classList.add('hidden');gainCheatBase14(Math.max(0,G.xpNext-G.xp));};document.querySelector('.pause-actions').appendChild(level);
}
