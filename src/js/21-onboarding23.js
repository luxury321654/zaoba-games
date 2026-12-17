/* First-run guided actions; skip/replay is always available. */
var TUTORIAL_KEY23=PROFILE8_KEY+'_tutorial23',tutorial23=null;
function tutorialDone23(){try{return localStorage.getItem(TUTORIAL_KEY23)==='done';}catch(e){return false;}}
function completeTutorial23(){try{localStorage.setItem(TUTORIAL_KEY23,'done');}catch(e){}tutorial23=null;$('tutorialWelcome23').classList.add('hidden');$('tutorialHint23').classList.add('hidden');}
function tutorialHint23(){
 if(!tutorial23)return;var steps=[['移动起来','拖动战斗画面移动，电脑用 WASD / 方向键。'],['靠近小怪','武器自动攻击，保持距离，击败一只小怪。'],['拾取经验','靠近地上的经验颗粒，经验满后升级。'],['完成第一次升级','选择一张卡片：新武器、武器升级或被动。']];
 var s=steps[tutorial23.step]||steps[3];$('tutorialStep23').textContent=(Math.min(4,tutorial23.step+1))+'/4 · '+s[0];$('tutorialText23').textContent=s[1];$('tutorialHint23').classList.remove('hidden');
}
var startTutorialBase23=startGame;startGame=function(){
 if(G&&G.state==='playing')return;startTutorialBase23();if(!G||!['playing','levelup'].includes(G.state)||tutorialDone23())return;
 tutorial23={run:G,step:0,x:G.player.x,y:G.player.y,kills:G.kills,xp:G.xp,level:G.level,resume:G.state};G.state='tutorial23';$('tutorialWelcome23').classList.remove('hidden');$('tutorialBegin23').focus();
};
var updateTutorialBase23=update;update=function(dt){updateTutorialBase23(dt);var t=tutorial23;if(!t||t.run!==G||G.state!=='playing')return;
 if(t.step===0&&Math.hypot(G.player.x-t.x,G.player.y-t.y)>=24){t.step=1;tutorialHint23();}
 if(t.step===1&&G.kills>t.kills){t.step=2;tutorialHint23();}
 if(t.step===2&&(G.xp>t.xp||G.level>t.level)){t.step=3;tutorialHint23();}
};
var draftTutorialBase23=openLevelUp;openLevelUp=function(){draftTutorialBase23();if(tutorial23&&tutorial23.run===G){tutorial23.step=3;tutorialHint23();}};
var chooseTutorialBase23=choose;choose=function(o){var n=G.pending;chooseTutorialBase23(o);if(tutorial23&&tutorial23.run===G&&G.pending<n){completeTutorial23();toast('入学训练完成，试试收集两把3级武器触发合体！','up');}};
function installTutorial23(){
 var host=document.createElement('div');host.innerHTML='<div id="tutorialWelcome23" class="overlay hidden commerceOverlay23" role="dialog" aria-modal="true" aria-labelledby="tutorialTitle23"><article class="commercePaper23"><small>新生入学 · 约一分钟</small><h2 id="tutorialTitle23">先活过第一节课</h2><p>移动躲避 → 自动攻击 → 捡经验 → 五选一升级。</p><p>武器最高5级；两把配方武器各到3级可自动合体。装备由小怪掉落，仓库中可穿戴、强化和出售。</p><button class="btn" id="tutorialBegin23">开始入学训练</button><button class="btn ghost" id="tutorialSkipWelcome23">我会玩，跳过引导</button></article></div><aside id="tutorialHint23" class="hidden" aria-live="polite"><b id="tutorialStep23"></b><p id="tutorialText23"></p><button id="tutorialSkip23">跳过引导</button></aside>';
 document.body.appendChild(host);
 function resume(){var t=tutorial23;if(!t)return;$('tutorialWelcome23').classList.add('hidden');G.state=t.resume;if(G.state==='levelup')openLevelUp();else tutorialHint23();}
 $('tutorialBegin23').onclick=resume;$('tutorialSkipWelcome23').onclick=function(){var state=tutorial23&&tutorial23.resume;completeTutorial23();if(G.state==='tutorial23')G.state=state||'playing';};$('tutorialSkip23').onclick=completeTutorial23;
 var b=document.createElement('button');b.type='button';b.id='tutorialReplay23';b.innerHTML='<i>'+ecPic('up')+'</i><b>新手引导</b><small>重看移动与升级教学</small>';b.onclick=function(){try{localStorage.removeItem(TUTORIAL_KEY23);}catch(e){}closePanels();toast('下次开局将进入新手引导','up');};document.querySelector('#ecMoreSet .ec-dirgrid').appendChild(b);
}
