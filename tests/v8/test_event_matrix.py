"""All 30 actual events. Uses isolated reproducible fixtures, not a timed play session."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os,json
game=(Path(os.environ.get('GAME',Path(__file__).resolve().parents[2]))/'index.html').resolve().as_uri()
choice={'roommate','ladle','ricevoucher','club','exchange'}
with sync_playwright() as p:
    engine=p.chromium.launch(executable_path=os.getenv('BROWSER') or None,headless=True,args=['--disable-gpu'])
    page=engine.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('console',lambda e:errors.append(e.text) if e.type=='error' else None)
    page.goto(game)
    page.locator('#quickStart').tap()
    page.wait_for_function('__EC.state().state==="playing" && __EC.actionTest8')
    ev=page.evaluate('__EC.actionTest8.registry')
    assert len(ev)==30
    notes={}
    for event in ev:
        data=page.evaluate("""id=>{
          let g=__EC.state(),s=g.campusEvents8,p=g.player;
          s.next=Infinity;s.zone=null;s.live=null;s.current=null;
          g.action8.buffs=[];g.lastEvent=null;g.fx.length=0;g.hazards=[];g.enemies=[];g.ebullets=[];g.bullets=[];
          g.coinDrops=[];g.gems=[];g.coins=0;g.ward=0;p.invuln=0;p.hp=30;p.maxHp=80;g.action8.energy=0;g.spawnT=120;
          g.time=10;p.x=995;p.y=693;
          let ok=__EC.actionTest8.trigger(id);
          return {ok,state:g.state,hazards:g.hazards.length,enemies:g.enemies.length,choice:s.live&&!!s.live.opts,
            buffs:g.action8.buffs.map(b=>b.id),shield:g.ward,hp:p.hp,ward:g.ward,energy:g.action8.energy,
            gems:g.gems.length,coins:g.coinDrops.length,zone:s.zone&&s.zone.kind,history:s.history.length};
        }""",event)
        assert data['ok'],(event,data)
        if event in choice:
          assert data['state']=='campus8'
          page.locator('#campusChoiceList8 button').first.tap()
          page.wait_for_function('__EC.state().state==="playing"')
          assert page.evaluate('__EC.state().campusEvents8.current.result.startsWith("选择：")')
        else:
          assert data['state']=='playing'
          # Each non-choice has a gameplay consequence beyond just the announcement.
          assert any(data[k] for k in ['hazards','enemies','buffs','shield','energy','gems','coins','zone']),(event,data)
        notes[event]=data
        # Repeated incidents are rejected even when their family wait has passed.
        assert not page.evaluate("(id)=>{const s=__EC.state().campusEvents8;s.zone=null;return __EC.actionTest8.trigger(id);}",event)
    assert not errors,errors
    page.close();engine.close()
    print(json.dumps(notes,ensure_ascii=False,indent=2))
    print('EVENT MATRIX PASS · 30/30 live mechanics; five choice branches entered; replay guard checked')
