from pathlib import Path
from playwright.sync_api import sync_playwright
import json
root=Path(__file__).resolve().parents[1];out=[]
with sync_playwright() as p:
 b=p.chromium.launch()
 for folder in ['published-cheat']:
  q=b.new_page(viewport={'width':320,'height':568});errors=[];q.on('pageerror',lambda e:errors.append(str(e)));q.on('console',lambda m:errors.append(m.text) if m.type=='error' else None);q.goto((root/'zaoba-survivors.html').as_uri());q.click('#quickStart');q.evaluate('()=>{__EC.state().player.invuln=1000}')
  for n in range(2,25):
   q.evaluate('()=>{let g=__EC.state();__EC.gainXp(g.xpNext-g.xp)}');q.wait_for_timeout(230);assert q.locator('#cards button').count()==5;assert q.locator('#cards [data-kind=new]').count()==1;q.locator('#cards [data-kind=new]').click();assert q.evaluate('__EC.state().weapons.length')==n
  assert q.locator('#weaponBar .wicon').count()==24;q.evaluate('()=>{let g=__EC.state();g.state="paused";__EC.campus9.checkpoint()}');q.reload();q.click('#ecMore');q.click('#resumeRun9');q.evaluate('()=>{let g=__EC.state();g.player.invuln=1000;__EC.gainXp(g.xpNext-g.xp)}');assert q.locator('#cards [data-kind=new]').count()==0;assert '24/24' in q.locator('#ecPending').inner_text();assert not errors,errors
  out.append({'version':folder,'held':24,'selectedByUI':23,'restored':24,'duplicateWeapons':False});q.close()
 b.close()
(root/'tests/all-weapons21-report.json').write_text(json.dumps(out,ensure_ascii=False,indent=2),encoding='utf-8');print(out)
