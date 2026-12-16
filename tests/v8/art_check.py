"""Browser asset + playable snapshot. Representative deterministic in-engine scenes;
   these frames are visual QA, not proof of a normal speedrun."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os,sys,json,re
root=Path(os.environ.get('EARLY_CLASS_ROOT',Path(__file__).resolve().parents[2])).resolve()
out=Path(os.environ.get('PREVIEW_OUT',root/'preview'/'v8'));out.mkdir(parents=True,exist_ok=True)
exe=os.environ.get('BROWSER','');opts={'executable_path':exe} if exe else {}
with sync_playwright() as p:
    browser=p.chromium.launch(**opts,args=['--disable-gpu'])
    for dims in sys.argv[1:] or ['390x844','320x568','568x320','1366x768']:
        w,h=map(int,dims.split('x'))
        page=browser.new_page(viewport={'width':w,'height':h},has_touch=w<1050,is_mobile=w<1050,device_scale_factor=1)
        errs=[]
        page.on('pageerror',lambda e:errs.append(e.stack))
        page.on('console',lambda m:errs.append(m.text) if m.type=='error' else None)
        page.goto((root/'index.html').as_uri())
        page.wait_for_url('**/zaoba-survivors.html')
        page.wait_for_function('window.__EC')
        page.evaluate('document.fonts.ready')
        def snap(tag):
            page.screenshot(path=out/(tag+'-'+dims+'.png'),animations='disabled')
        snap('home')
        page.locator('#campTrain8').click();snap('growth');page.locator('#growthBack8').click()
        page.locator('#campGear8').click();page.locator('#growthBack8').click()
        page.locator('#quickStart').click()
        page.wait_for_function('__EC.state().time>1')
        snap('play')
        page.evaluate('()=>__EC.gainXp(__EC.state().xpNext+1)')
        page.wait_for_selector('#cards .draft-card')
        page.wait_for_timeout(270)
        snap('draft')
        page.locator('#cards .draft-card').first.click()
        page.wait_for_function('__EC.state().state==="playing"')
        print(dims,'running',page.evaluate('()=>[__EC.version,__EC.state().time,__EC.state().level]'),'failures',errs,flush=True)
        assert not errs
        if dims=='390x844':
            page.evaluate("""()=>{
             const g=__EC.state(),p=g.player;
             for(let i=0;i<4;i++)for(let id of ['alarm','paper','bug']){__EC.spawn(id,false,{a:i*1.57+id.length*.9,d:47+i*3+id.length*7});}
             __EC.spawn('e_monitor',true,{a:-1.2,d:94});
             g.banner=null;
            }""")
            page.wait_for_timeout(500);snap('action')
            page.evaluate('()=>{let g=__EC.state();g.time=108.1;g.player.invuln=4;if(g.campusEvents8)g.campusEvents8.next=300;}')
            page.wait_for_selector('#bossToast8.on8')
            snap('boss-intro')
            page.evaluate('()=>{let g=__EC.state(),b=g.boss;b.x=g.player.x-48;b.y=g.player.y-105;g.player.invuln=4;}')
            page.wait_for_timeout(1900);snap('boss-fight')
        page.close()
    browser.close()
