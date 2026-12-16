"""Browser regression. Only the temporary in-memory copy exposes private combat helpers."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json
root=Path(__file__).resolve().parents[1]
html=(root/'zaoba-survivors.html').read_text('utf8').replace('window.__EC={version:', 'window.__EC={advanceShot,advanceEnemyShots,firePen,weaponStats,fireRuler,render,endGame,version:')
with sync_playwright() as pw:
 b=pw.chromium.launch()
 for width,height in [(320,568),(390,844),(568,320),(1366,768)]:
  size=f'{width}x{height}'
  t=b.new_page(viewport=dict(width=width,height=height),has_touch=True)
  t.set_default_timeout(4500)
  errors=[]
  t.on('pageerror',lambda e:errors.append(str(e)))
  t.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
  t.route('https://localhost/**',lambda r:r.fulfill(content_type='text/html; charset=utf-8',body=html) if r.request.url.endswith('/') else r.fulfill(status=204))
  t.goto('https://localhost/')
  def ev(code):return t.evaluate('()=>{const api=__EC,g=api.state(),p=g.player;'+code+'}')
  def tap(sel):t.locator(sel).first.tap()
  def shot(n):t.screenshot(path=str(root/'tests'/(n+size+'.png')))
  t.on('dialog',lambda d:d.accept())
  assert ev("return bonusOpen.innerText.includes('课程未选')&&bonusOpen.innerText.includes('祝福未选')")
  for version,coins in [('6.0.0',810),('7.0.0',900)]:
   store=dict(zaoba_best='198',zaoba_course_v1='sport',zaoba_coins_v1=str(coins),zaoba_meta_v3=json.dumps(dict(credit=40,dmg=1)))
   tap('#ecMore');tap('#openSave')
   with t.expect_navigation(timeout=8500):
    t.locator('#saveFile').set_input_files(dict(name='save.json',mimeType='application/json',buffer=json.dumps(dict(v=version,store=store)).encode()))
   t.wait_for_selector('#bonusOpen')
   assert ev("return api.courseId()==='sport'&&bestMenu.textContent==='198'&&Number(coinMenu.textContent)==="+str(coins))
  tap('#bonusOpen');tap('[data-course=chem]');tap('#bonusTabs [data-tab=talent]')
  assert '学霸底子' in t.inner_text('#bonusList')
  tap('#bonusTabs [data-tab=bless]');tap('[data-bless=dmg]')
  assert ev("return localStorage.zaoba_coins_v1==='840'&&localStorage.zaoba_bless_pick_v1==='dmg'")
  shot('bonus');tap('#bonusClose')
  assert ev("return bonusOpen.innerText.includes('热血冲刺')&&bonusOpen.innerText.includes('化学实验')&&bonusOpen.scrollWidth<=bonusOpen.clientWidth+1&&document.documentElement.scrollHeight<=innerHeight")
  shot('ready');tap('#openSkills')
  assert '276→284' in t.inner_text('#skillShop'),t.inner_text('#skillShop')[:140]
  tap('[aria-label=提高预览等级]')
  assert '284→292' in t.inner_text('#skillShop')
  tap('[aria-label=降低预览等级]')
  shot('skills')
  tap('#skillBack');tap('#quickStart')
  assert ev("return g.blessing.id==='dmg'&&g.course.id==='chem'&&Math.abs(g.dmgMul-1.1*1.1*1.12*.97)<1e-6&&api.weaponStats(g.weapons[0]).range===276&&localStorage.zaoba_coins_v1==='840'&&!localStorage.zaoba_bless_pick_v1")
  tap('#pauseBtn')
  ev("g.ebullets.push({x:700,y:700,vx:90,vy:0,r:4});")
  t.wait_for_timeout(250)
  assert ev('return g.ebullets[0].x===700')
  tap('#restartBtn1')
  assert ev("return !g.blessing&&g.ebullets.length===0&&localStorage.zaoba_coins_v1==='840'")
  tap('#pauseBtn')
  print(size,ev("""let assert=(q,s)=>{if(!q)throw Error(s)};
  g.enemies=[];g.bullets=[];g.ebullets=[];g.areaMul=1;
  const actor=(x,y,id)=>({id,x,y,hp:999,maxHp:999,r:3,kind:'alarm',kx:0,ky:0,phase:0,el:{}});
  const gun={id:'pen',lv:1},s=api.weaponStats(gun);
  p.x=1000;p.y=700;g.enemies=[actor(1040,700,0)];
  api.firePen(gun,s);
  let q=g.bullets.pop();assert(q.range===242,'pen configuration');
  let a=actor(1000,457,1),b=actor(1000,448,2);
  g.enemies=[b,a];q.vx=0;q.vy=-300;q.pierce=3;
  // Keep both targets visible, even on the shortest landscape viewport.
  g.cam.x=1000-150;g.cam.y=380;p.x+=50;
  for(let i=0;i<24;i++)assert(!api.advanceShot(q,.033),'early removal');
  assert(api.advanceShot(q,.033)&&a.hp<999&&b.hp===999&&Math.abs(q.y-455)<1e-6,'clipped segment');
  g.enemies=[actor(p.x+30,p.y,3)];let r={id:'ruler',lv:1};
  api.fireRuler(r,api.weaponStats(r));let bo=g.bullets.pop();g.enemies=[];p.x-=250;
  for(let i=0;i<200;i++)if(api.advanceShot(bo,.025))break;
  assert(bo.phase==='back'&&Math.abs(bo.traveled-518)<1e-5,'return budget');
  let hom={x:500,y:500,vx:200,vy:0,traveled:0,range:123,hits:[],home:true,r:2,pierce:0};
  g.enemies=[actor(500,720,4)];
  for(let i=0;i<40;i++)if(api.advanceShot(hom,.02))break;
  assert(Math.abs(hom.traveled-123)<.001&&Math.hypot(hom.x-500,hom.y-500)<122,'homing path');
  g.enemies=[];p.x=1300;p.y=700;p.invuln=0;p.hp=76;
  let e={x:400,y:700,vx:100,vy:0,r:4,dmg:7};g.ebullets=[e];
  const canvas=document.querySelector('#stage canvas');g.cam.x=350;g.cam.y=620;api.render();
  for(let i=0;i<100;i++)api.advanceEnemyShots(.02);
  g.cam.x=1000;api.render();assert(e.x<g.cam.x&&g.ebullets.length===1,'offscreen');
  for(let i=0;i<220;i++)api.advanceEnemyShots(.02);
  api.render();assert(e.x>g.cam.x&&g.ebullets.length===1,'return after 640');
  for(let i=0;i<140;i++)api.advanceEnemyShots(.02);
  assert(p.hp===69&&!g.ebullets.length,'long enemy shot');
  g.ebullets=[{x:400,y:700,vx:100,vy:0,r:4}];return 'PASS save, loadout, restart, sweep, return, homing, enemy 890'"""),flush=True)
  ev("""g.bullets=[];g.ebullets=[];g.enemies=[];p.x=1000;p.y=700;
    const mk=(x,id)=>({x,y:697,hp:999,maxHp:999,r:3,kind:'alarm',id,phase:0,el:{},kx:0,ky:0});
    g.enemies=[mk(1060,1),mk(1080,2),mk(1090,3),mk(1040,4)];
    let s=api.weaponStats({id:'staple',lv:1});s.range=80;s.count=1;s.pierce=5;
    api.firePen({id:'staple',lv:1},s);let q=g.bullets[0];
    if(!api.advanceShot(q,.25)||g.enemies.map(e=>e.hp<999).join()!=='true,true,false,true')throw Error('pierce ordering');
    g.bullets=[];g.enemies=[];g.ebullets.push({x:2,y:400,r:4,vx:-90,vy:0});
    api.advanceEnemyShots(.1);if(g.ebullets.length)throw Error('world exit');
    g.ebullets.push({x:450,y:650,vx:90,vy:0,r:4});g.bullets.push({x:450,y:650});g.inkshots.push({x:450,y:650});""")
  tap('#lobbyPauseBtn')
  assert ev("return g.state==='menu'&&!g.ebullets.length&&!g.bullets.length&&!g.inkshots.length")
  tap('#quickStart')
  ev("""g.ebullets.push({x:500,y:500,r:4,vx:80,vy:0});
  api.endGame(false,'结束');
  if(g.bullets.length||g.ebullets.length||g.inkshots.length)throw Error('end cleanup')""")
  assert not errors,errors
  print(size,'PASS pierce, world exit, lobby and end cleanup, level selector',flush=True)
  t.close()
 b.close()

