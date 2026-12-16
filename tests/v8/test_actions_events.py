"""Isolated fixtures only: objective checks may spawn enemies, set meters, or set time."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import os
package=Path(__file__).resolve().parents[2]
game=Path(os.environ.get('GAME', package)).resolve().joinpath('index.html').as_uri()
root=Path(os.environ.get('OUTPUT',str(package/'preview')))
root.mkdir(parents=True,exist_ok=True)

with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.getenv('BROWSER') or None,headless=True,args=['--disable-gpu'])
    errors=[]
    def open_game(w=390,h=844,char='juan',mobile=True):
        page=browser.new_page(viewport={'width':w,'height':h},is_mobile=mobile,has_touch=mobile)
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.on('console',lambda e:errors.append(e.text) if e.type=='error' else None)
        page.add_init_script(f"""
          localStorage.setItem('zaoba_owned_chars_v1',JSON.stringify(Object.fromEntries(
            ['juan','sport','rich','xueba','cike','yangsheng','caishen','tiebi','banzhang','xuejie','dongmian','liandan'].map(k=>[k,true]))));
          localStorage.setItem('zaoba_char','{char}');
        """)
        page.goto(game);page.wait_for_function('window.__EC?.actionTest8')
        page.locator('#quickStart').click()
        page.wait_for_function('__EC.state().state==="playing"')
        return page
    def ev(page,q): return page.evaluate(q)
    page=open_game()
    assert ev(page,'new Set(__EC.actionTest8.registry).size')==30
    before=ev(page,'__EC.state().player.x')
    page.keyboard.press('q');page.wait_for_timeout(350)
    assert ev(page,'__EC.state().action8.dashUsed')==1
    assert ev(page,'__EC.state().player.x')>before+25
    assert page.locator('#actionDash8').is_disabled()
    page.locator('#pauseBtn').click();time=ev(page,'__EC.state().action8.dashCd')
    page.wait_for_timeout(450)
    assert ev(page,'__EC.state().action8.dashCd')==time
    page.locator('#resumeBtn').click()
    # Explicitly seed a single blocking wall and a danger fixture, only on this page.
    ev(page,"""() => {
     let s=__EC.state(),p=s.player; s.action8.dashCd=0;
     const m=__EC.meta()[s.map.id], r={x:p.x+19,y:p.y-60,w:12,h:120};
     m.solids.push(r); if(m.grid) for(let yy=Math.floor(r.y/128);yy<=Math.floor((r.y+r.h)/128);yy++) for(let xx=Math.floor(r.x/128);xx<=Math.floor((r.x+r.w)/128);xx++) (m.grid[yy*128+xx]||=[]).push(r);
     window.dashWallFixture=r;window.preWall=p.x;p.face=1;
    }""")
    page.locator('#actionDash8').tap()
    page.wait_for_timeout(280)
    assert ev(page,'__EC.state().player.x')<=ev(page,'dashWallFixture.x')+1
    ev(page,"""() => {
       let s=__EC.state();s.action8.dashCd=0;s.action8.energy=15;
       s.player.invuln=0; const p=s.player;
       s.ebullets.push({x:p.x-24,y:p.y,vx:145,vy:0,r:4,dmg:999,color:'#f88'});
       window.hpBeforeDodge=p.hp;
    }""")
    page.keyboard.press('q');page.wait_for_timeout(280)
    assert ev(page,'__EC.state().action8.perfect')==1
    assert ev(page,'__EC.state().action8.energy')>=32
    assert ev(page,'__EC.state().player.hp')==ev(page,'hpBeforeDodge')
    # Native event records: releasing the movement finger while an action finger
    # remains down must clear the joystick rather than leave movement latched.
    ev(page,"""() => {
      const game=document.getElementById('game'),dash=document.getElementById('actionDash8');
      let a=new Touch({identifier:12,target:game,clientX:90,clientY:510});
      let b=new Touch({identifier:13,target:dash,clientX:305,clientY:795});
      game.dispatchEvent(new TouchEvent('touchstart',{touches:[a],changedTouches:[a],cancelable:true}));
      if(document.getElementById('joy').style.display!=='block')throw Error('Joystick not active');
      game.dispatchEvent(new TouchEvent('touchend',{touches:[b],changedTouches:[a],cancelable:true}));
      if(document.getElementById('joy').style.display!=='none')throw Error('Movement finger latched after release');
    }""")
    page.screenshot(path=root/'issue8-dash-fixture.png')
    page.locator('#pauseBtn').click()
    page.locator('#restartBtn1').click()
    page.wait_for_function('__EC.state().state==="playing"')
    assert ev(page,'__EC.state().action8.dashUsed')==0
    assert ev(page,'__EC.state().action8.perfect')==0
    assert ev(page,'__EC.state().campusEvents8.history.length')==0
    page.close()

    for w,h in [(320,568),(390,844),(844,390),(1366,768)]:
        page=open_game(w,h,mobile=w<1366)
        assert ev(page,'__EC.actionTest8.trigger("roommate")')
        assert ev(page,'__EC.state().state')=='campus8'
        before=ev(page,'__EC.state().time')
        page.wait_for_timeout(200)
        assert ev(page,'__EC.state().time')==before
        boxes=page.locator('#campusChoiceList8 button').all()
        assert len(boxes)==3
        for box in boxes:
            r=box.bounding_box()
            assert r['x']>=0 and r['y']>=0 and r['x']+r['width']<=w+.1 and r['y']+r['height']<=h+.1
        if w in (390,844):page.screenshot(path=root/f'issue8-event-choice-{w}x{h}.png')
        (boxes[1].tap() if w<1366 else page.keyboard.press('2'))
        page.wait_for_function('__EC.state().state==="playing" && __EC.state().action8.buffs.some(b=>b.id==="ev-rest")')
        assert not ev(page,'__EC.actionTest8.trigger("roommate")')
        assert ev(page,'__EC.state().campusEvents8.history.length')==1
        assert ev(page,'__EC.actionTest8.trigger("rollcall")')
        ev(page,"""() => { const g=__EC.state(),z=g.campusEvents8.zone;g.player.x=z.x;g.player.y=z.y; }""")
        page.wait_for_function('__EC.state().campusEvents8.escaped===1')
        assert ev(page,'__EC.state().eventBonusCredit8')==8
        page.close()
    usable={}
    for char in ['juan','sport','rich','xueba','cike','yangsheng','caishen','tiebi','banzhang','xuejie','dongmian','liandan']:
        page=open_game(char=char)
        state=ev(page,"""() => { const g=__EC.state(); g.action8.energy=100;g.player.hp=Math.min(35,g.player.hp);__EC.spawn('alarm',false,{a:.4,d:35});
          window.ultTarget=g.enemies.at(-1);window.gaugeHp=g.player.hp;return [g.startWeapon,g.player.hp]; }""")
        page.locator('#actionUlt8').tap();page.wait_for_function('__EC.state().action8.ultUsed===1')
        mark=ev(page,"""() => {const s=__EC.state(); return {
          energy:s.action8.energy,bullets:s.bullets.length,coins:s.coinDrops.length,buffs:s.action8.buffs.map(x=>x.id),
          zones:s.zones.length,ward:s.ward||0,hp:s.player.hp,expectedHp:window.gaugeHp,
          dash:s.action8.dashUsed,frozen:ultTarget.slow||0,marked:ultTarget.marked||0,
          beam:s.fx.some(x=>x.kind==='beam')};}""")
        assert mark['energy']<25,(char,mark)
        assert {'juan':mark['bullets']>=20,'sport':mark['dash']>=1,'rich':mark['coins']>=3,'xueba':'ult-study' in mark['buffs'],
          'cike':'ult-shadow' in mark['buffs'],'yangsheng':mark['hp']>mark['expectedHp'],'caishen':'ult-cash' in mark['buffs'],
          'tiebi':mark['ward']>20,'banzhang':mark['marked']>0,'xuejie':mark['beam'],'dongmian':mark['frozen']>1,'liandan':mark['zones']==3}[char],(char,mark)
        usable[char]=mark
        if char=='juan':
           page.screenshot(path=root/'issue8-ultimate-juan.png')
           page.locator('#actionAuto8').tap()
           ev(page,"""() => { let s=__EC.state();s.action8.energy=100;__EC.spawn('alarm',false,{a:.2,d:45});}""")
           page.wait_for_function('__EC.state().action8.ultUsed===2')
        page.close()
    if errors:raise AssertionError(errors)
    print(f'ACTIONS_V8 PASS · 30 event registrations · 4 viewports · {len(usable)} role ultimates · restart-safe combat-only timers')
