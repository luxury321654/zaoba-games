from pathlib import Path
from playwright.sync_api import sync_playwright
import json
root=Path(__file__).resolve().parents[1];r=root;report=[]
with sync_playwright() as p:
 b=p.chromium.launch()
 for w,h in [(320,568),(390,844),(568,320),(1366,768)]:
  q=b.new_page(viewport={'width':w,'height':h});err=[];q.on('pageerror',lambda e:err.append(str(e)));q.on('console',lambda m:err.append(m.text) if m.type=='error' else None);q.add_init_script("localStorage.setItem('zaoba_campus_v8_tutorial23','done');localStorage.setItem('zaoba_cheat_campus_v8_tutorial23','done');");q.goto((r/'zaoba-survivors.html').as_uri());q.click('#quickStart')
  q.evaluate("()=>{let g=__EC.state();g.player.invuln=1000;g.weapons=['pen','orbit','bolt'].map(id=>({id,lv:2,cd:0,angle:0}));__EC.gainXp(g.xpNext-g.xp);}")
  assert q.locator('#cards button').count()==5
  choices=q.evaluate('__EC.state().draftChoices9');assert sum(c['kind']=='new' for c in choices)==1 and sum(c['kind']=='wup' for c in choices)==2 and sum(c['kind']=='pas' for c in choices)==2,choices
  q.screenshot(path=str(r/'preview'/f'five-cards19-{w}.png'))
  for i in range(5):
   e=q.locator('#cards button').nth(i);assert e.evaluate('(e)=>{let r=e.getBoundingClientRect();return r.x>=0&&r.y>=0&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1&&e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}'),(w,h,i,e.bounding_box())
  q.click('#draftReroll');assert q.locator('#cards button').count()==5 and q.evaluate('__EC.state().pending')==1;q.wait_for_timeout(250);q.keyboard.press('5');assert q.evaluate('__EC.state().pending')==0
  checks=q.evaluate('''()=>{let g=__EC.state();g.state='paused';let n=[];for(let count=1;count<=6;count++){g.weapons=Object.keys(__EC.WEAPONS).slice(0,count).map(id=>({id,lv:2,cd:0,angle:0}));let c=__EC.campus9.choices();if(c.length!==5)throw Error('five');if(new Set(c.map(x=>x.id)).size!==5)throw Error('duplicate');if(c.some(x=>x.kind==='new')!==(count<24))throw Error('slots');n.push(count);}g.weapons=[{id:'ruler',lv:4,cd:0,angle:0}];g.pending=1;g.state='levelup';__EC.campus9.choose({kind:'wup',id:'ruler',lv:5});if(!g.fx.some(x=>x.kind==='mastery19'))throw Error('no max celebration');g.state='paused';return n;}''');q.screenshot(path=str(r/'preview'/f'max-weapon19-{w}.png'));assert not err,err
  report.append({'viewport':f'{w}x{h}','fiveCards':True,'split':'1new/2weapon/2passive','key5':True,'maxEffect':True});q.close()
 b.close()
(r/'tests/five-cards19-report.json').write_text(json.dumps(report,indent=2),encoding='utf-8');print(report)
