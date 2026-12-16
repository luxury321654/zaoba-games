"""Offline Playwright QA. Uses real UI and real gem pickup/experience handling.
Testing hooks already present in the original game; no test-only UI is injected."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import os,sys,json,time,traceback,re
BASE=Path(__file__).resolve().parent
os.chdir(BASE)
directory=Path(os.environ.get('GAME','..')).resolve()
if not directory.exists():directory=BASE.parent
browser=os.environ.get('BROWSER','')
env={}
if browser and Path(browser).is_file():env['executable_path']=browser
p=sync_playwright().start()
b=p.chromium.launch(**env,args=['--disable-gpu'])
dims=sys.argv[1:] or ['390x844','320x568','360x640','375x667','412x915','430x932','768x1024','568x320','667x375','844x390','915x412','1024x768','1366x768','1920x1080','320x480','480x320','393x852','360x800','414x896','375x812']
issues=[]
def check(c,msg):
    if not c:issues.append((size,msg));print('FAIL',size,msg,flush=True)
def log(s):print(s,flush=True)
def make(size,src='index.html'):
    w,h=map(int,size.split('x'))
    pg=b.new_page(viewport=dict(width=w,height=h),is_mobile=w<1000,has_touch=True,device_scale_factor=1)
    pg.set_default_timeout(3300)
    pg.on('pageerror',lambda e:check(False,'JS '+str(e)))
    pg.on('console',lambda m:check(False,'console '+m.text[:260]) if m.type=='error' else None)
    pg.goto((directory/src).as_uri())
    if src=='index.html':pg.wait_for_url('**/zaoba-survivors.html')
    pg.wait_for_function('window.__EC && document.getElementById("keyArt").naturalWidth>1')
    pg.evaluate('document.fonts.ready')
    return pg
def inside(sel):
    bad=t.evaluate("""sel=>[...document.querySelectorAll(sel)].map(q=>{
    let r=q.getBoundingClientRect(),e=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
    let tap=q.matches('button')&&!q.contains(e);
    return r.x<-.5||r.y<-.5||r.right>innerWidth+.5||r.bottom>innerHeight+.5||r.width<1||r.height<1||tap?
    [q.id||q.className,...[r.x,r.y,r.width,r.height].map(Math.round),tap&&(e?.id||e?.className)]:null
    }).filter(Boolean)""",sel)
    check(not bad,'offscreen/obscured '+str(bad))
def fit(where):
    err=t.evaluate("""sel=>[...document.querySelectorAll(sel)].filter(q=>q.scrollWidth>q.clientWidth+1||q.scrollHeight>q.clientHeight+1).map(q=>[q.id||q.className,q.scrollWidth-q.clientWidth,q.scrollHeight-q.clientHeight])""",where)
    check(not err, 'overflow '+str(err))
def gesture(op,x=0,y=0):
    pts=[] if op=='End' else [dict(x=x,y=y,id=1)]
    cdp.send('Input.dispatchTouchEvent',dict(type='touch'+op,touchPoints=pts))
def click(s):
    t.locator(s).first.tap()
def shot(n):
    t.screenshot(path=n+size+'.png',animations='disabled')
def state(expr):
    return t.evaluate("()=>{const g=__EC.state();return "+expr+";}")
for i,size in enumerate(dims):
    before=len(issues)
    w,h=map(int,size.split('x'))
    try:
        t=make(size,'index.html' if i%2==0 else 'zaoba-survivors.html')
        cdp=t.context.new_cdp_session(t)
        ids=t.evaluate('()=>[...document.querySelectorAll("[id]")].map(q=>q.id)')
        check(len(set(ids))==len(ids), 'duplicate ids: '+str({k for k in ids if ids.count(k)>1}))
        inside('#titleView button,#titleView .ec-mark h1,.ec-money')
        fit('html,body,#stage,#menu,#titleView,#titleView button,#titleView .ec-console')
        y=int(h*.57);gesture('Start',90,y);gesture('Move',93,int(h*.32));gesture('End')
        t.mouse.wheel(6,380);t.wait_for_timeout(240)
        check(t.evaluate('()=>[window.scrollY,document.body.scrollTop,menu.scrollTop,titleView.scrollTop]')==[0]*4,'home scroll')
        if size in ('390x844','568x320','1366x768','320x568'):shot('home')
        click('#quickStart')
        t.wait_for_function('__EC.state().state==="playing" && __EC.state().time>.1')
        inside('#pauseBtn,#timer')
        x0=state('g.player.x')
        gesture('Start',w*.32,h*.70);gesture('Move',w*.6,h*.70)
        t.wait_for_function('Math.abs(__EC.state().player.x-'+str(x0)+')>1')
        check(t.is_visible('#joy'),'joystick inactive')
        # Spawn one deterministic gem at the player's position, not a fabricated event.
        t.evaluate('()=>{let g=__EC.state();g.gems.push({x:g.player.x,y:g.player.y,v:(g.xpNext-g.xp)/g.xpMul+.00001,age:0})}')
        t.wait_for_selector('#levelup:not(.hidden)')
        gesture('End')
        check(not t.is_visible('#joy'),'joystick leaked')
        t0=state('g.time')
        t.wait_for_timeout(280)
        check(state('g.time')==t0,'time running during selection')
        check(t.locator('#cards button').count()==3,'not three choices')
        inside('#cards button,.draft-level,.draft-name,.draft-stats,.draft-desc,#lvlTag')
        fit('#levelup,#cards,.draft-card,.draft-line,.draft-copy,.draft-stats')
        check(t.evaluate('()=>new Set(Array.from(cards.children,q=>q.offsetHeight)).size===1'),'unequal card slots')
        if size in ('390x844','568x320','1366x768','320x568'):shot('draft')
        target='#cards [data-kind="wup"]'
        check('Lv.1 → 2' in t.locator(target+' .draft-level').inner_text(),'incorrect level')
        t.evaluate('()=>window.testOld=cards.querySelector("[data-kind=wup]")')
        click(target)
        t.evaluate('()=>{testOld.click();testOld.click()}')
        check(state('[g.state,g.weapons[0].lv,g.pending,g.choicesMade]')==['playing',2,0,1],'duplicate apply or no resume')
        check(t.is_visible('#ecPicked.on'),'no feedback')
        t.wait_for_timeout(125)
        check(state('g.time')>t0,'clock not resumed')
        check(not t.is_visible('#joy'),'joystick leaked after upgrade')
        click('#pauseBtn')
        check(state('g.state')=='paused','pause')
        click('#resumeBtn')
        check(state('g.state')=='playing','resume')
        if i==0 or size in ('320x568','568x320','1366x768'):
            t.wait_for_timeout(250)
            t.evaluate('()=>__EC.gainXp(44)')
            check(state('g.pending')==2,'stacked levels count '+str(state('g.pending')))
            t.evaluate("""()=>{cards.children[1].click();cards.children[1].click()}""")
            check(state('[g.pending,g.state,g.choicesMade]')==[1,'levelup',2],'double tap applied twice')
            t.wait_for_timeout(260);t.keyboard.press('1')
            check(state('[g.pending,g.state,g.choicesMade]')==[0,'playing',3],'stacked keyboard did not resume')
            t.wait_for_timeout(250)
            # Force eligible equipment and check the real evolution and overcap branches.
            t.evaluate('()=>{let g=__EC.state();g.weapons[0].lv=5;g.pass.dmg=3;__EC.gainXp(g.xpNext-g.xp)}')
            t.wait_for_selector('#cards [data-kind=evo]')
            click('#cards [data-kind=evo]')
            check(state('g.weapons[0].evolved') is True,'evolution')
            t.wait_for_timeout(250)
            t.evaluate('()=>{let g=__EC.state();g.weapons=g.weapons.slice(0,1);g.weapons[0].lv=16;__EC.gainXp(g.xpNext-g.xp)}')
            target='#cards [data-id=pen][data-kind=wup]'
            check('16 → 17' in t.locator(target).inner_text(),'overcap level')
            click(target)
            check(state('g.weapons[0].lv')==17,'overcap application')
            click('#pauseBtn');click('#lobbyPauseBtn')
            click('#ecMap');click('#courseDeck .course-card:nth-child(2)');click('#ecDone')
            check(t.inner_text('#ecCourse')=='体育课','course label')
            click('#toCharBtn');click('#charRow .rchip:nth-child(2)');click('#backTitleBtn')
            check(t.inner_text('#heroName')=='体育生','actor label')
            t.reload()
            t.wait_for_function('window.__EC && __EC.courseId()==="sport"')
            check(t.inner_text('#heroName')=='体育生','actor storage')
            click('#quickStart')
            check(state('[g.weapons[0].id,g.course.id]')==['orbit','sport'],'loadout not applied')
            if i==0:
                t.evaluate('()=>{let g=__EC.state();g.player.invuln=8;g.time=179.99;}')
                t.wait_for_selector('#over:not(.hidden)',timeout=6000)
                check(state('[g.state,g.share.sec]')==['win',180],'victory settlement')
                shot('over')
                click('#shareCardBtn');t.wait_for_selector('#shareWrap')
                check(t.get_attribute('#shareWrap a','href').startswith('data:image/png'),'share export')
                shot('share')
                click('#shareWrap button');click('#endlessBtn')
                check(state('g.state==="playing"&&g.endless'),'endless')
                t.evaluate('()=>{let g=__EC.state();g.player.invuln=0;__EC.hurtPlayer(99999)}')
                t.wait_for_selector('#over:not(.hidden)',timeout=6000)
                check(state('g.state')=='over','death settlement')
                click('#restartBtn2')
                check(state('g.state==="playing"&&!g.endless&&g.level===1'),'restart')
                click('#pauseBtn');click('#lobbyPauseBtn')
                click('#ecTasks');click('#openDaily');click('#ecCharPlay')
                check(state('!!g.daily'),'daily mode')
        if len(issues)>before:shot('error')
        log(size+' '+('PASS' if len(issues)==before else 'FAIL'))
    except Exception as e:
        check(False,str(e)[:450]);traceback.print_exc(limit=2)
        try:shot('error')
        except:pass
    finally:
        try:t.close()
        except:pass
b.close();p.stop()
log('Cases: %d | failures: %d'%(len(dims),len(issues)))
if issues:sys.exit(1)
