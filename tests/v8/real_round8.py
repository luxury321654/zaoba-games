"""Real play with normal time & controls. No direct changes to XP, health, cash, gear,
enemy placement or the clock. A minimal old-map unlock fixture is optional for maps 2/3."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json,os,sys,time,math
root=Path(os.environ.get('EARLY_CLASS_ROOT',Path(__file__).resolve().parents[2])).resolve()
mid=(sys.argv[1] if len(sys.argv)>1 else 'teach')
name=(sys.argv[2] if len(sys.argv)>2 else 'juan')
args=['--disable-gpu','--disable-background-timer-throttling','--disable-backgrounding-occluded-windows','--disable-renderer-backgrounding']
exe=os.environ.get('BROWSER','');kw={'executable_path':exe} if exe else {}
out=Path(os.environ.get('PREVIEW_OUT',root/'preview'/'real-runs'));out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as playwright:
    browser=playwright.chromium.launch(**kw,args=args)
    page=browser.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,device_scale_factor=1,offline=True)
    alerts=[];page.on('pageerror',lambda e:alerts.append(e.stack));page.on('console',lambda m:alerts.append(m.text) if m.type=='error' else None)
    # Only chapter access is unlocked for a different map. No combat stats change.
    if mid!='teach':
        fixture={'lib':{'wins':1},'canteen':{'kills':600}}[mid]
        page.add_init_script("(()=>{if(!sessionStorage.run_setup){localStorage.zaoba_stats_v1="+json.dumps(json.dumps(fixture))+";sessionStorage.run_setup=1;}})();")
    page.goto((root/'index.html').as_uri())
    page.wait_for_url('**/zaoba-survivors.html')
    page.wait_for_function('window.__EC')
    page.evaluate('document.fonts.ready')
    if name!='juan':
        c=page.evaluate('name=>__EC.CHARS.findIndex(c=>c.id===name)',name)
        page.locator('#toCharBtn').click();page.locator('#charRow button').nth(c).click();page.locator('#backTitleBtn').click()
    if mid!='teach':
        ix=page.evaluate('mid=>__EC.MAPS.findIndex(m=>m.id===mid)',mid)
        page.locator('#ecMap').click();page.locator('#mapThumbs button').nth(ix).click();page.locator('#ecDone').click()
    if page.is_visible('#bonusOpen'):
        page.locator('#bonusOpen').click()
        page.locator('#bonusList button[data-course=library]').click()
        page.locator('#bonusClose').click()
    page.locator('#quickStart').click()
    page.wait_for_function('__EC.state().time>.06')
    print('RUN',mid,name,'actual',page.evaluate('()=>[__EC.state().map.id,__EC.state().course?.id,__EC.state().player.maxHp]'),flush=True)
    held=set();since=time.monotonic();last=-1;picks=0;seen=set();last_q=0;last_turn=0
    def release(new=set()):
        global held
        for k in held-new:page.keyboard.up(k)
        for k in new-held:page.keyboard.down(k)
        held=set(new)
    def grab(label):
        page.screenshot(path=out/(mid+'-'+name+'-'+label+'.png'),animations='disabled')
    query="""()=>{
      let g=__EC.state(),p=g.player,near=null,rad=999999;
      const q=__EC.meta()[g.map.id]||{},sol=q.solids||[];
      const W=2000,H=1400;
      function block(x,y){return sol.some(o=>x>=o.x-9&&x<=o.x+o.w+9&&y>=o.y-9&&y<=o.y+o.h+9)}
      for(let gem of g.gems){
        let d=Math.hypot(gem.x-p.x,gem.y-p.y);
        if(d<rad&&d>p.magnet*.82){rad=d;near=gem;}
      }
      for(let h of g.enemies){if(h.boss){let d=Math.hypot(h.x-p.x,h.y-p.y);
         if(d>105&&d<270&&(!near||g.time>149)){rad=d;near={x:h.x,y:h.y};}
      }}
      let t=g.campusEvents8, ev=t&&(t.active||t.current), objective=ev&&(ev.target||ev.zone);
      if(objective?.x&&objective?.y)near=objective;
      let scores=[];
      let b=g.boss,pref=230,sc=(near&&rad<390)?2.4:.89;
      for(let a of [[0,-1],[1,-1],[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,0]]){
        let dx=a[0],dy=a[1],L=Math.hypot(dx,dy)||1;dx/=L;dy/=L;
        let x=p.x+dx*43,y=p.y+dy*43;
        let score=near?(Math.hypot(p.x-near.x,p.y-near.y)-Math.hypot(x-near.x,y-near.y))*sc/43:.25*(dx*Math.cos(g.time*.42)+dy*Math.sin(g.time*.42));
        if(block(p.x+dx*22,p.y+dy*22)||block(x,y))score-=5;
        if(x<60||x>W-60||y<60||y>H-60)score-=3;
        if(x<145||x>W-145||y<135||y>H-135)score-=.7;
        let danger=0,approach=0;
        for(let e of g.enemies){
          let d=Math.hypot(e.x-x,e.y-y),old=Math.hypot(e.x-p.x,e.y-p.y),r=e.boss?89:e.elite?58:43;
          if(d<r)score-=(r-d)/r*(e.boss?4:1.6);
          if(old<r&&d>old)score+=.71;
          if(old<e.r+p.r+21)danger=Math.max(danger,old<e.r+p.r+8?2:1);
        }
        if(b?.wind)for(let z of b.wind.z){let d=Math.hypot(x-z.x,y-z.y);if(d<z.r+13)score-=4;}
        for(let h of g.hazards||[]){let d=Math.hypot(x-h.x,y-h.y);if(d<h.r+7)score-=2;}
        for(let e of g.ebullets){
          let v=e.vx*e.vx+e.vy*e.vy||1,p0=Math.max(0,Math.min(.48,((x-e.x)*e.vx+(y-e.y)*e.vy)/v));
          if(Math.hypot(e.x+e.vx*p0-x,e.y+e.vy*p0-y)<e.r+p.r+3)score-=3.2;
          let p1=Math.max(0,Math.min(.3,((p.x-e.x)*e.vx+(p.y-e.y)*e.vy)/v));
          if(Math.hypot(e.x+e.vx*p1-p.x,e.y+e.vy*p1-p.y)<e.r+p.r+2)danger=2;
        }
        if(dx===0&&dy===0)score-=near?0.38:.10;
        scores.push([score,a,danger]);
      }
      scores.sort((a,b)=>b[0]-a[0]);
      return {s:g.state,sec:g.time,hp:p.hp,k:g.kills,lv:g.level,w:g.weapons.map(i=>[i.id,i.lv,i.evolved||false]),boss:g.boss?[g.boss.kind,Math.round(g.boss.hp),g.boss.bossPhase]:null, combo:g.bestCombo,co:g.coins,eh:g.campusEvents8?.history||[],a:g.action8||{},style:Object.keys(g.styles8||{}),move:scores[0],choices:[...cards.children].map((q,i)=>({n:i+1,id:q.dataset.id,k:q.dataset.kind,s:q.querySelector('.draft-name')?.textContent}))};
    }"""
    while time.monotonic()-since<420:
        g=page.evaluate(query)
        if alerts:raise RuntimeError(alerts)
        if g['s']=='campus8':
            release();page.wait_for_timeout(120);choices=page.locator('#campusChoice8 button')
            if choices.count():choices.first.click()
            else:page.keyboard.press('1')
        elif g['s']=='levelup':
            release();page.wait_for_timeout(260)
            def score(o):
                if o['k']=='awake':return 100
                if o['k']=='evo':return 99
                if o['id']=='orbit' and o['k']=='new':return 95
                if o['id']=='pen' and o['k']=='new':return 95
                if g['hp']<44 and o['id'] in ['hp','heal']:return 94
                if o['id']=='dmg':return 93
                if o['id']=='pen':return 92
                if o['id']=='bolt' and o['k']=='new':return 90
                if o['id'] in ['regen','armor','rate','speed','hp']:return 83
                if o['id']=='orbit':return 80
                return 70
            a=max(g['choices'],key=score);picks+=1
            if picks in (1,4) or a['k'] in ('evo','awake'):grab('upgrade-'+str(picks))
            print('PICK',round(g['sec'],2),g['lv'],a['s'],flush=True);page.keyboard.press(str(a['n']))
        elif g['s']=='playing':
            dx,dy=g['move'][1];new=set()
            if dx:new.add('d' if dx>0 else 'a')
            if dy:new.add('s' if dy>0 else 'w')
            release(new)
            a=g['a']
            if a.get('energy',0)>=99:page.keyboard.press('e')
            if g['move'][2]>0 and time.monotonic()-last_q>1.0 and new:
                page.keyboard.press('q');last_q=time.monotonic()
            phase=int(g['sec']//20)
            if phase!=last:
                last=phase;print('PLAY',round(g['sec'],2),round(g['hp']),g['k'],g['lv'],g['boss'],g['style'],flush=True)
                if phase>0:grab('sec-'+str(phase*20))
            for e in g['eh']:
                token=(e.get('name'),e.get('at'))
                if token not in seen:print('EVENT',e,flush=True);seen.add(token)
        elif g['s'] in ('win','over'):
            release()
            print('END',g['s'],round(g['sec'],2),'kills',g['k'],'Lv',g['lv'],'coins',g['co'],'dashes',g['a'].get('dashUsed'),'ulti',g['a'].get('ultUsed'),flush=True)
            page.wait_for_timeout(300);grab('report')
            page.locator('#shareCardBtn').click();page.wait_for_timeout(160);grab('share')
            assert not alerts,alerts
            break
        else:release()
        page.wait_for_timeout(113)
    else:raise RuntimeError('round stalled')
    browser.close()
