/* Optional graduation epilogue. The original 12 retain their saved IDs; the
   extra archivist is not offered, charged for, or shown until earned. */
ROLE8.archivist={att:'area',gift:'整理档案',what:'开局额外 +6% 范围伤害半径，+5% 射程',extra:{area:.06,range:.05},mode:'归档脉冲',type:'beam',elem:'knowledge',badge:'档'};
CAST8.archivist={shape:'robe', head:'seal', bag:'portfolio', motto:'归档',key:'scroll',bright:'#ffe1a1',trim:'#e9efe8',w:2,shift:0};
ACTION_U8.archivist={name:'终卷 · 金色归档',tip:'封存最近敌群，短时扩大拾取范围',color:'#ffe0a8',ico:'codex'};
var originalHero8=heroSprite,archivistCache8={};
heroSprite=function(cid,pal,st,f){
  if(cid!=='archivist')return originalHero8(cid,pal,st,f);
  var n=HERO_CADENCE[st]||6;f=(f|0)%n;var k=st+'-'+f+'-'+pal.id;if(archivistCache8[k])return archivistCache8[k];
  var p=arcArt(64),R=p.R,E=p.E,P=p.P,D=p.D,L=p.L,C=p.C,ink='#1e213a',gold='#ffd481',sc=pal.body,l=shade8(sc,27),sh=pal.legs,w='#f2e8ca',mt='#acd7ce';
  var step=st==='walk'?[0,3,6,4,0,-3,-6,-4][f]:0,s=st==='cast'||st==='level'||st==='awake',
      bob=(s?[-1,-2,-4,-6,-7,-6,-2,0][f%8]:(st==='walk'?-Math.abs(step/2|0):-Math.round(2*Math.sin(f*.65))));
  var ok=st==='win',hurt=st==='hurt',dead=st==='dead';
  if(dead){p.g.translate(8+f,10+2*f);p.g.scale(1-f*.044,1-f*.031);}
  P([19,45,25,45,28+step,53,25+step,59,16+step,59,14+step,56],ink).R(17+step,55,10,2,'#8494a2')
  .P([35,45,40,44,45-step,54,44-step,58,35-step,60,31-step,57],ink).R(35-step,55,11,2,w)
   .R(36-step,52,5,3,l);
  p.g.translate(0,bob);
  P([13,18,19,15,23,9,40,10,47,17,49,32,55,48,49,58,43,55,35,58,25,54,17,57,9,52,11,33,5+step,30],ink)
  .P([15,19,22,16,26,13,39,13,45,18,47,32,51,47,48,55,43,53,35,56,25,52,17,55,11,50,13,33,8+step,29],sh)
  .P([16,20,23,15,40,17,45,25,43,35,45,51,36,52,29,48,19,53,13,48],sc)
  .P([18,21,23,17,29,20,26,34,21,47,17,49,18,36,13,30],l).L(15,47,21,52,gold).L(34,48,34,54,gold).L(45,45,48,52,gold)
  .P([19,27,23,25,34,28,37,34,34,43,24,44,20,39],ink)
  .P([21,28,24,27,33,29,34,35,32,42,25,42,22,38],w)
  .L(24,30,31,31,'#a7958e').L(24,33,32,34,'#a7958e').L(24,37,30,37,'#a7958e').R(27,39,4,3,'#b86a72').D(28,39,gold);
  P([12,17,17,10,25,6,37,5,44,9,49,17,47,24,43,27,35,31,23,30,17,25,13,23],ink)
  .P([15,18,19,11,26,8,37,7,44,11,47,17,45,23,41,26,35,29,24,28,18,24,15,22],sc)
  .P([16,18,23,11,32,9,37,10,43,16,42,20,40,22,34,22,33,27,24,24,19,23],w)
  .P([19,18,25,13,34,12,39,16,37,19,34,20,33,24,25,22,21,22],hurt?'#ce7881':'#65768f')
  .P([22,19,26,16,35,15,39,17,36,19,32,20,31,23,24,22],hurt?'#eba989':'#242e52')
  .R(23,19,5,1,mt).R(34,17,4,1,mt).L(24,15,31,11,gold).D(33,11,w).D(31,21,gold);
  P([13,15,20,11,30,4,35,1,43,4,49,8,40,9,36,7,26,9,19,17],ink)
  .P([16,14,24,9,32,5,35,3,43,5,46,7,40,7,36,5,29,8,20,15],gold)
  .L(20,13,34,5,w).R(38,4,4,1,w);
  var x=st==='attack'?45+f:49,y=s?35-f:38;
  P([37,27,43,28,x+4,y,x,y+6,39,36],ink).P([39,28,43,30,x+2,y,x,y+4,40,35],l).L(40,29,x,y,gold)
  .P([x-3,y-5,x+2,y-12,x+11,y-9,x+12,y-1,x+8,y+5,x-1,y+4],ink)
  .P([x-2,y-4,x+2,y-10,x+9,y-8,x+10,y-1,x+7,y+3,x,y+3],mt).P([x-1,y-4,x+3,y-9,x+6,y-4,x+5,y+2,x,y+2],w)
  .L(x+3,y-9,x+5,y+1,'#fff9df').D(x+8,y-4,'#5f8b9c');
  if(s||ok){ring8(p,32,51,20+f%8,6,gold);flash8(p,13+f,8+f%5,2,gold,w);flash8(p,53-f,4+f%6,4,mt,w);}
  return archivistCache8[k]=pxOutline(p.c,ink);
};
function epilogue8(win){
  if(!win||G.map.id!=='core'||!(G.campusBosses>0)||ownedChars.archivist)return;
  ownedChars.archivist=true;ownedSkills.projector=true;
  saveOwnedChars();saveOwnedSkills();
  G.epilogue8=true;
  toast('毕业纪念 · 隐藏角色解锁','trophy');
}
