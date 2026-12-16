"""Browser stress fixture; not a run for gameplay records or a physical handset test.
Inject deterministic combat objects only for this isolated measurement."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import argparse,os,time,json,statistics
a=argparse.ArgumentParser()
a.add_argument('--size',default='1366x768')
a.add_argument('--idle',type=int,default=0,help='actual wall-clock browser endurance in seconds')
a.add_argument('--quality',choices=['auto','quality','lite'],default='auto')
a.add_argument('--root',default=str(Path(__file__).resolve().parents[2]))
args=a.parse_args()
root=Path(args.root).resolve()
exe=os.environ.get('BROWSER','');kw={'executable_path':exe} if exe else {}
w,h=map(int,args.size.split('x'))
with sync_playwright() as p:
 b=p.chromium.launch(**kw,args=['--disable-gpu','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows'])
 t=b.new_page(viewport={'width':w,'height':h},device_scale_factor=1,has_touch=w<1000,is_mobile=w<1000,offline=True)
 errors=[];t.on('pageerror',lambda e:errors.append(e.stack));t.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
 t.add_init_script("localStorage.setItem('zaoba_graphics_v8','"+args.quality+"');localStorage.setItem('zaoba_muted_v1','1');")
 t.goto((root/'zaoba-survivors.html').as_uri());t.wait_for_function('window.__EC')
 t.locator('#quickStart').click();t.wait_for_function('__EC.state().time>.1')
 t.evaluate("""()=>{
   let g=__EC.state(),p=g.player;
   g.endless=true;g.bossSpawned=true;g.nextBoss=1e9;g.spawnT=1e8;p.invuln=4000;g.enemies=[];g.bullets=[];g.ebullets=[];
   g.campusEvents8.next=5000;g.enemies.length=0;
   let rect=document.getElementById('game');
   window.setupStress8=function() {
     let g=__EC.state(), p=g.player;
     const types=['alarm','paper','teacher','guard','book','lamp','mop','exam','tray','e_coach','e_librarian'];
     for(let i=0;i<300;i++){
       __EC.spawn(types[i%types.length],false);
       let e=g.enemies.at(-1);
       e.x=p.x+(i%20-9.5)*Math.min(rect.width/21,20);
       e.y=p.y+(Math.floor(i/20)-7)*Math.min(rect.height/16,24);
       e.hp=1e9;e.speed=0;e.dmg=0;e.shootCd=1e8;e.skillCd=1e8;e.summonCd=1e8;e.suicide=false;
     }
     for(let j=0;j<1000;j++){
       let x=p.x+(j%40-19.5)*Math.min(rect.width/44,12),y=p.y+(Math.floor(j/40)-12)*Math.min(rect.height/28,13),
           a=j*1.618;
       g.ebullets.push({x,y,vx:2.7*Math.cos(a),vy:2.7*Math.sin(a),r:3.5,dmg:0,kind:j%7?'page':'tray'});
     }
   };setupStress8();
 }""")
 print('FIXTURE',args.size,args.quality,t.evaluate('()=>[__EC.state().enemies.length,__EC.state().ebullets.length]'),flush=True)
 t.wait_for_timeout(1000)
 stamp=t.evaluate("""()=>new Promise(resolve=>{
   const diffs=[],start=performance.now();let last=start;
   function frame(now){diffs.push(now-last);last=now;if(now-start<6400)requestAnimationFrame(frame);else resolve({diffs,seconds:__EC.state().time,foes:__EC.state().enemies.length,bullets:__EC.state().ebullets.length});}
   requestAnimationFrame(frame);
 })""")
 ds=sorted(stamp.pop('diffs'))
 print('STRESS',json.dumps({'window':args.size,'mean_fps':round(1000/statistics.mean(ds),2),'p50_ms':round(statistics.median(ds),2),'p95_ms':round(ds[int(.95*(len(ds)-1))],2),'frames':len(ds),**stamp,'faults':len(errors)}),flush=True)
 if args.idle:
    # Reduced sustained load after peak pressure, continue sim & render with no write to game clock.
    # Restart is via keyboard/UI whenever the ordinary run requests restart.
    t.evaluate('()=>{const g=__EC.state();g.enemies=g.enemies.slice(0,45);g.ebullets=g.ebullets.slice(0,120)}')
    start=time.monotonic()
    for tick in range(60,args.idle+59,60):
       goal=min(tick,args.idle)
       t.wait_for_timeout(int(max(0,goal-(time.monotonic()-start))*1000))
       st=t.evaluate('()=>{let g=__EC.state();return [g.state,Math.floor(g.time),g.enemies.length,g.ebullets.length]}')
       print('ENDURANCE',round(time.monotonic()-start,2),st,'errors',len(errors),flush=True)
       if errors:raise RuntimeError(errors)
       if st[0]!='playing':raise RuntimeError('Fixture stopped unexpectedly')
    assert time.monotonic()-start>=args.idle-1
 assert not errors,errors
 b.close()
