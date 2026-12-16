"""Normal-timer browser run. In-game state is read for autoplayer steering only.
All interaction uses real menu buttons and key input. No injected enemies or data."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import os,json,time
package=Path(__file__).resolve().parents[2]
game=Path(os.environ.get('GAME', package)).resolve().joinpath('index.html').as_uri()
root=Path(os.environ.get('OUTPUT',str(package/'preview')))
root.mkdir(parents=True,exist_ok=True)
def score(x):
    ranks={'evo':102,'awake':110,'ascend':110}
    if x[1] in ranks:return ranks[x[1]]
    if x[1]=='new' and x[0] in ('orbit','bolt'):return 89
    return max({'pen':86,'dmg':87,'speed':83,'rate':79,'armor':80,'regen':77,'hp':76,'orbit':79,'bolt':75,'crit':71}.get(x[0],0),65 if x[1]=='wup' else 62)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.getenv('BROWSER') or None,headless=True,args=['--disable-gpu'])
    pg=b.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
    logs=[]
    pg.on('pageerror',lambda e:logs.append(str(e)))
    pg.on('console',lambda e:logs.append(e.text) if e.type=='error' else None)
    pg.goto(game);pg.locator('#quickStart').tap()
    held=set()
    def press(new):
        global held
        for k in held-new:pg.keyboard.up(k)
        for k in new-held:pg.keyboard.down(k)
        held=new
    wall_start=time.monotonic();lastmark=-1;eventseen=0;ulseen=0;upseen=0;jump_at=0
    while time.monotonic()-wall_start<355:
        s=pg.evaluate("""() => {
         const g=__EC.state(),p=g.player,t=g.time,meta=__EC.meta()[g.map.id];
         const threat=g.enemies.filter(e=>!e.dead&&Math.hypot(e.x-p.x,e.y-p.y)<150);
         const rounds=g.ebullets.filter(e=>Math.hypot(e.x-p.x,e.y-p.y)<135);
         const zone=g.campusEvents8.zone, task=zone&&(['reach','hold'].includes(zone.kind));
         let target=task?{x:zone.x,y:zone.y}:null;
         if(!target){
          let best=Infinity;for(let a of g.gems){
           let d=Math.hypot(a.x-p.x,a.y-p.y);if(d>48&&d<best&&d<210){target=a;best=d;}
          }
         }
         if(threat.length>=6&&!task){
          let sum=threat.reduce((s,e)=>[s[0]+(e.x-p.x),s[1]+(e.y-p.y)],[0,0]);
          if(Math.hypot(sum[0],sum[1])>30)target={x:p.x-sum[0],y:p.y-sum[1]};
         }
         let tx=target?target.x-p.x:Math.cos(t*.38)*60,ty=target?target.y-p.y:Math.sin(t*.38)*60;
         if(task&&zone.kind==='hold'&&Math.hypot(tx,ty)<zone.r*.57&&threat.every(z=>Math.hypot(z.x-p.x,z.y-p.y)>39)){tx=0;ty=0;}
         const norm=Math.hypot(tx,ty),axs=[['d',1,0],['ds',.707,.707],['s',0,1],['as',-.707,.707],['a',-1,0],['aw',-.707,-.707],['w',0,-1],['dw',.707,-.707],['',0,0]];
         const hazard=g.boss&&g.boss.wind&&g.boss.wind.z||[];
         let best=-Infinity,out='';
         for(const [cmd,dx,dy] of axs){
          let bad=false;
          for(let q=6;q<=18;q+=6){
           const x=p.x+dx*q,y=p.y+dy*q;
           if(x<13||x>1987||y<13||y>1387||meta.solids.some(z=>x+7>z.x&&x-7<z.x+z.w&&y+7>z.y&&y-7<z.y+z.h)){bad=true;break;}
          }
          if(bad)continue;
          let x=p.x+dx*27,y=p.y+dy*27;
          let points=norm?(dx*tx+dy*ty)/norm:cmd===''?.4:0;
          for(const e of threat){let d=Math.hypot(x-e.x,y-e.y);if(d<75)points-=(75-d)*(e.boss?.04:.028);}
          for(const e of rounds){let d=Math.hypot(x-e.x-e.vx*.16,y-e.y-e.vy*.16);if(d<27)points-=(27-d)*.06;}
          for(const z of hazard)if(Math.hypot(x-z.x,y-z.y)<z.r+11)points-=2;
          if(points>best){best=points;out=cmd;}
         }
         let danger=rounds.some(b=>Math.hypot(p.x-b.x-b.vx*.12,p.y-b.y-b.vy*.12)<p.r+b.r+4);
         let cs=[...document.querySelectorAll('#cards button')].map(o=>[o.dataset.id,o.dataset.kind]);
         return {f:g.state,t,hp:Math.round(p.hp),lv:g.level,k:g.kills,choice:cs,dir:out,danger,e:g.action8.energy,perf:g.action8.perfect,last:g.campusEvents8.history.slice(-1)[0],n:g.campusEvents8.history.length,ults:g.action8.ultUsed,result:g.share,phase:g.boss&&g.boss.bossPhase};
        }""")
        if s['t']>=(lastmark+1)*15:
            lastmark+=1
            print('T',round(s['t'],2),'HP',s['hp'],'LV',s['lv'],'K',s['k'],'PHASE',s['phase'],flush=True)
        if s['n']!=eventseen:
            eventseen=s['n'];print('EVENT',json.dumps(s['last'],ensure_ascii=False),flush=True)
            if s['f']=='campus8':
               pg.screenshot(path=root/f'real-event8-{eventseen}.png')
        if s['ults']!=ulseen:
            ulseen=s['ults'];print('ULT',round(s['t'],2),ulseen,flush=True)
            if ulseen<=2:pg.screenshot(path=root/f'real-ultimate8-{ulseen}.png')
        if s['f']=='playing':
            press(set(s['dir']))
            if s['danger'] and (s['t']-jump_at>.2):
                pg.keyboard.press('q');jump_at=s['t']
            if s['e']>=100:pg.keyboard.press('e')
        elif s['f']=='campus8':
            press(set());pg.keyboard.press('1')
        elif s['f']=='levelup':
            press(set())
            choice=s['choice']
            if choice:
                if upseen==0:
                    print('FIRST UPGRADE',round(s['t'],2),flush=True)
                    pg.screenshot(path=root/'real-first-level8.png')
                upseen+=1
                pg.keyboard.press(str(max(range(len(choice)),key=lambda i:score(choice[i]))+1))
        elif s['f'] in ('win','over'):
            press(set())
            pg.screenshot(path=root/'real-result8.png')
            print('FINAL',json.dumps(s,ensure_ascii=False),flush=True)
            break
        else:
            press(set())
        pg.wait_for_timeout(130)
    if logs:
        print('BROWSER ERRORS',logs,flush=True);raise AssertionError(logs)
    b.close()
