"""Isolated browser check: two real 3-choice commits per weapon.
Only here are encounters, level thresholds and equipment injected.
This is not a normal gameplay or performance session."""
from pathlib import Path
import os, json
from playwright.sync_api import sync_playwright
ROOT = Path(os.environ.get("EVO_GAME_ROOT", Path(__file__).resolve().parents[2])).resolve()
URL = (ROOT / "index.html").as_uri()
CASES = {"pen":"dmg","orbit":"speed","bolt":"rate","ink":"xp","frost":"hp",
         "turret":"area","drone":"rate","nova":"hp","projector":"proj","printer":"pierce",
         "ruler":"dmg","bell":"hp","storm":"crit"}
SETS = ["theory", "runner", "librarian", "canteen", "electronics", "valedictorian"]
DEF_TEST = """([id,passive,phase,hp])=>{
  const g=__EC.state(),p=g.player;
  g.weapons=[{id,lv:phase===1?5:10,cd:99,angle:0,evolved:phase===2,awakened:false,specialNext8:1e9}];
  g.pass={};g.pass[passive]=phase===1?3:5;
  g.enemies.length=g.bullets.length=g.ebullets.length=g.inkshots.length=g.drones.length=g.turrets.length=0;
  g.fx.length=g.parts.length=g.texts.length=g.zones.length=0;
  g.formQueue8=[];g.hazards=[];g.spawnT=1e6;g.bossSpawned=true;
  p.invuln=999;p.hp=p.maxHp;
  for(let j=0;j<9;j++){
    const a=(-1+j)*Math.PI/5,rad=j===0?45:j===1?53:j===2?100:75;
    __EC.spawn('alarm');let e=g.enemies.at(-1);
    Object.assign(e,{x:p.x+Math.cos(a)*rad,y:p.y+Math.sin(a)*rad,hp,maxHp:hp,speed:0,hit:0,dmg:0});
  }
  g.pending=0;g.xp=0;
  __EC.gainXp(g.xpNext+1);
}"""
TEMP_SETTLE = """()=>{const g=__EC.state();return ({
  cast:g.weapons[0].formCasts8,air:g.bullets.filter(x=>x.form8).map(b=>({d:b.traveled,r:b.range,home:b.home,boom:b.boom})),
  hit:g.enemies.map(x=>x.hp),fx:g.fx.map(x=>x.kind),lob:g.inkshots.length,zone:g.zones.length
});}"""
def wait_hit(page):
    page.wait_for_function("()=>__EC.state().enemies.some(e=>e.hp<e.maxHp)",timeout=4500)
def suite(browser,size):
    page = browser.new_page(viewport={"width":size[0],"height":size[1]},is_mobile=size[0]<800,has_touch=True)
    errors=[]
    page.on("pageerror",lambda e:errors.append(str(e)))
    page.on("console",lambda e:errors.append(e.text) if e.type=="error" else None)
    page.goto(URL);page.wait_for_function("window.__EC && __EC.state()")
    page.locator("#quickStart").tap()
    for id,passive in CASES.items():
        for phase in (1,2):
            page.evaluate(DEF_TEST,[id,passive,phase,100000])
            selector=f'.draft-card[data-kind={"evo" if phase==1 else "awake"}][data-id="{id}"]'
            card=page.locator(selector)
            card.wait_for()
            box=card.bounding_box()
            assert box['y']>=0 and box['y']+box['height']<=size[1]+1,(size,id,phase,box)
            assert card.locator('.draft-stats').inner_text(),(id,phase,"no metrics")
            page.wait_for_timeout(225);card.tap()
            page.wait_for_function("()=>{const w=__EC.state().weapons[0];return w.formCasts8>0;}",timeout=4500)
            hit_damage=page.evaluate("()=>__EC.state().enemies.some(e=>e.hp<e.maxHp)")
            if not hit_damage: wait_hit(page)
            d=page.evaluate(TEMP_SETTLE)
            assert all(q["d"]<=q["r"]+1e-6 for q in d["air"]),(id,phase,d)
            assert page.evaluate("p=>{let w=__EC.state().weapons[0];return w.evolved&&(p===1?!w.awakened:w.awakened);}",phase)
            print(f"{size[0]}x{size[1]} {id} F{phase} · 真选卡 + 真实伤害 PASS",flush=True)
    assert not errors, errors
    page.close()
def sets(browser):
    page = browser.new_page(viewport={"width":390,"height":844},is_mobile=True,has_touch=True)
    page.goto(URL);page.wait_for_function('window.__EC')
    page.locator("#quickStart").tap()
    source="()=>{const g=__EC.state(),p=g.player;return [g.dmgMul,g.speedMul,g.xpMul,g.rateMul,g.rangeMul||1,p.hp,p.regen,p.crit,p.magnet,g.ward||0,g.coinMul,g.campus&&g.campus.gearSets];}"
    gold=page.evaluate(source)
    assert gold[-1] is not None,"openingStats doesn't call applyCampus8"
    for family in SETS:
        a=[dict(id=f"g{i+1}",slot=s,quality=1,alt=0,lv=0,family=family,locked=True)
           for i,s in enumerate(["bag","pen","shoe","uniform","trinket","pass"])]
        intended=[i for i in a][:4]
        fixture={"p":{},"serial":6,"bag":a,"wear":{i["slot"]:i["id"] for i in intended},"maps":{},"medals":{}}
        page.evaluate("d=>localStorage.setItem('zaoba_campus_v8',JSON.stringify(d))",fixture)
        page.reload();page.wait_for_function("window.__EC");page.locator("#quickStart").tap()
        n=page.evaluate(source)
        assert n[:-1]!=gold[:-1] and n[-1][0]["id"]==family and n[-1][0]["active2"] and n[-1][0]["active4"],(family,n)
        assert page.evaluate("JSON.parse(localStorage.getItem('zaoba_campus_v8')).bag[0].locked")
        print(f"{family} · 4 件套读档并接入真实开局属性 PASS",flush=True)
    page.evaluate("""()=>localStorage.setItem('zaoba_campus_v8',JSON.stringify({
      bag:[{id:'g1',slot:'pen',alt:1},{id:'g2',slot:'bag',family:'typo',locked:'true'}],
      wear:{pen:'g1',bag:'g2'},serial:2
    }))""")
    page.reload();page.wait_for_function("window.__EC")
    page.locator("#quickStart").tap()
    assert page.evaluate("()=>__EC.state().campus.items.join(',')==='g2,g1'")
    print("旧装备无套装字段或字段异常可恢复，原装备穿戴保留 PASS",flush=True)
    page.close()
if __name__=="__main__":
    with sync_playwright() as p:
        opts={"args":["--disable-gpu"]}
        if os.environ.get("BROWSER"):opts["executable_path"]=os.environ["BROWSER"]
        b=p.chromium.launch(**opts)
        suite(b,(390,844))
        if os.environ.get("EVO_MORE_SIZES"):
            suite(b,(320,568))
            suite(b,(568,320))
        sets(b)
        b.close()
