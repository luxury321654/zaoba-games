from pathlib import Path
from playwright.sync_api import sync_playwright
import json
root=Path(__file__).resolve().parents[1]
with sync_playwright() as p:
 b=p.chromium.launch();q=b.new_page();errors=[];q.on('pageerror',lambda e:errors.append(str(e)));q.add_init_script("localStorage.setItem('zaoba_campus_v8_tutorial23','done');localStorage.setItem('zaoba_cheat_campus_v8_tutorial23','done');");q.goto((root/'zaoba-survivors.html').as_uri());q.click('#quickStart')
 result=q.evaluate('''()=>{let g=__EC.state();g.state='playing';g.player.invuln=100;g.campusEvents8.next=1e9;g.weapons=[{id:'mopspin',lv:1,angle:0,cd:999}];g.enemies=[];let m=__EC.meta()[g.map.id];m.solids=[];m.grid=null;g.hitstop=0;let angles=[];for(let i=0;i<12;i++){__EC.performance10.advance(1/60);angles.push(g.weapons[0].angle);}if(angles.some((a,i)=>Math.abs(a-(i+1)*.1)>1e-6))throw Error('not smooth '+angles);__EC.spawn('teacher');let e=g.enemies[g.enemies.length-1];e.x=g.player.x;e.y=g.player.y;e.r=300;e.hp=e.maxHp=1e8;g.hitstop=0;__EC.performance10.advance(1/60);let hp=e.hp;if(!(e.mopCd22>1))throw Error('missing mop cooldown');for(let i=0;i<10;i++){g.hitstop=0;__EC.performance10.advance(1/60);}if(e.hp!==hp)throw Error('damage sped up');if(!g.weapons[0].angle)throw Error('stopped');g.weapons.push({id:'storm',lv:1,angle:0,cd:999});g.hitstop=0;__EC.performance10.advance(1/60);if(!(e.stormCd16>0&&e.mopCd22>0))throw Error('shared cooldown '+JSON.stringify({m:e.mopCd22,s:e.stormCd16,r:e.r,x:e.x,y:e.y,p:g.player,ws:g.weapons}));g.state='paused';return {continuousSteps:angles.length,anglePerStep:.1,independentHitCooldown:true,noRapidDamage:true};}''');assert not errors,errors;b.close()
(root/'tests/mop-continuous22-report.json').write_text(json.dumps(result,indent=2),encoding='utf-8');print(result)



