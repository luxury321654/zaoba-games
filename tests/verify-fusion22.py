from pathlib import Path
from playwright.sync_api import sync_playwright
import json
root=Path(__file__).resolve().parents[1];report=[]
with sync_playwright() as p:
 b=p.chromium.launch()
 for folder in ['published-cheat']:
  q=b.new_page(viewport={'width':390,'height':844});errors=[];q.on('pageerror',lambda e:errors.append(str(e)));q.on('console',lambda m:errors.append(m.text) if m.type=='error' else None);q.add_init_script("localStorage.setItem('zaoba_campus_v8_tutorial23','done');localStorage.setItem('zaoba_cheat_campus_v8_tutorial23','done');");q.goto((root/'zaoba-survivors.html').as_uri());q.click('#quickStart')
  values=q.evaluate('''()=>{let g=__EC.state();g.state='paused';if(Object.values(__EC.WEAPONS).some(w=>w.max!==5))throw Error('not five cap');g.weapons=Object.keys(__EC.WEAPONS).map(id=>({id,lv:5,capped9:true,cd:0,angle:0}));for(let i=0;i<30;i++)if(__EC.campus9.choices().some(c=>c.kind==='wup'))throw Error('upgrade past cap');let old=Object.fromEntries(g.weapons.map(w=>[w.id,16]));g.weaponSchema22=0;g.weapons.forEach(w=>w.lv=16);__EC.campus9.checkpoint();__EC.campus9.restore();if(g===__EC.state())throw Error('not restored');g=__EC.state();if(g.weapons.some(w=>w.lv>5))throw Error('migration');g.state='playing';g.player.invuln=1000;g.campusEvents8.next=1e9;g.enemies=[];__EC.spawn('teacher');let e=g.enemies[0];e.x=g.player.x+60;e.y=g.player.y;e.hp=e.maxHp=1e8;let m=__EC.meta()[g.map.id];m.solids=[];m.grid=null;g.time=10;__EC.fusion22.tick(.01);g.time=11;__EC.fusion22.tick(.01);if(Object.keys(g.fusions22).length!==10)throw Error('missing fusion');if(!Object.values(g.fusions22).every(s=>s.casts>=1))throw Error('fusion did not fire');return {max:5,recipes:Object.keys(g.fusions22).length,damage:e.maxHp-e.hp};}''')
  q.wait_for_timeout(300);q.screenshot(path=str(root/'preview/fusion-max22.png'));assert not errors,errors;report.append({'version':folder,**values});q.close()
 b.close();print(report)
(root/'tests/tiers-fusion22-report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
