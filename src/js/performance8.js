/* Conservative adaptive renderer and broad-phase grid. Report observed scheduling
   only; do not equate emulated window size with actual handset performance. */
var perf8={mode:'auto',visual:2,avg:16.66,count:0,frames:0,last:0,switched:0};
try{
  var q8=localStorage.getItem('zaoba_cheat_graphics_v8');
  if(['auto','quality','lite'].includes(q8))perf8.mode=q8;
}catch(ignore){}
if(perf8.mode==='lite')perf8.visual=1;
function observeFrame8(now){
  if(!G||G.state!=='playing'){perf8.last=0;return;}
  if(perf8.last){
    var ms=now-perf8.last;
    if(ms<140){
      perf8.avg=perf8.avg*.954+ms*.046;perf8.count++;perf8.frames++;
      if(perf8.mode==='auto'&&perf8.count>90&&now-perf8.switched>2400){
        if(perf8.avg>24.5&&perf8.visual!==1){perf8.visual=1;perf8.switched=now;}
        if(perf8.avg<17.4&&perf8.visual!==2){perf8.visual=2;perf8.switched=now;}
      }
    }
  }
  perf8.last=now;
}
function gfxLabel8(){
  var q=$('gfxMode8');if(q)q.textContent={auto:'自动适配',quality:'精细',lite:'轻量'}[perf8.mode];
}
function cycleQuality8(){
  perf8.mode={auto:'lite',lite:'quality',quality:'auto'}[perf8.mode];perf8.visual=perf8.mode==='lite'?1:2;
  try{localStorage.setItem('zaoba_cheat_graphics_v8',perf8.mode);}catch(ignore){}
  gfxLabel8();toast('画质：'+({auto:'自动适配',quality:'精细',lite:'轻量'}[perf8.mode]),'help');
}
var indexed8=false,spatial8=new Map(),spares8=[],segmentFind8=[];
function indexBullets8(){
  spatial8.forEach(function(a){a.length=0;spares8.push(a);});
  spatial8.clear();indexed8=true;
  for(var i=0;i<G.enemies.length;i++){
    var e=G.enemies[i];if(e.dead)continue;
    var key=Math.floor(e.y/64)*128+Math.floor(e.x/64),cell=spatial8.get(key);
    if(!cell){cell=spares8.pop()||[];spatial8.set(key,cell);}
    e.renderOrder8=i;cell.push(e);
  }
}
function bulletCandidates8(x,y,ux,uy,len,radius){
  if(!indexed8||G.enemies.length<38)return G.enemies;
  var r=radius+36,a=segmentFind8;a.length=0;
  var endX=x+ux*len,endY=y+uy*len;
  var x0=Math.floor((Math.min(x,endX)-r)/64),x1=Math.floor((Math.max(x,endX)+r)/64);
  for(var v=Math.floor((Math.min(y,endY)-r)/64);v<=Math.floor((Math.max(y,endY)+r)/64);v++){
    for(var u=x0;u<=x1;u++){var cell=spatial8.get(v*128+u);if(cell)for(var w=0;w<cell.length;w++)a.push(cell[w]);}
  }
  return a;
}
var cacheOrder8=[];
function useMap8(k){
  var ix=cacheOrder8.indexOf(k);if(ix>=0)cacheOrder8.splice(ix,1);
  cacheOrder8.push(k);
  while(cacheOrder8.length>3){
    var code=cacheOrder8[0];
    if(G&&G.map&&G.map.id===code){cacheOrder8.push(cacheOrder8.shift());continue;}
    cacheOrder8.shift();delete _mapCv[code];delete _mapMeta[code];
  }
}
