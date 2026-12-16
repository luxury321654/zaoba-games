"""Isolated test fixtures only; injects fixture flags into a temporary HTML copy.
This is not a normal timed run or a released game save."""
import argparse
import base64
from pathlib import Path
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright

parser=argparse.ArgumentParser()
parser.add_argument("game",type=Path,nargs="?",default=Path(__file__).resolve().parents[2]/"zaoba-survivors.html")
parser.add_argument("--browser",default="")
parser.add_argument("--screens",type=Path)
args=parser.parse_args()
html=args.game.read_text(encoding="utf-8")
assert "var TITLES8=" in html
hook="""window.__reportFixture8={
 titles:TITLES8.map(function(x){return x[0];}),
 sample:function(){
     var g=G;g.time=121;g.kills=147;g.bestCombo=52;g.level=16;
     var basic={kind:'e_monitor',elite:true,r:8,x:g.player.x+12,y:g.player.y+15,xp:0};
     killEnemy(basic);
     g.report8Tallies.rollcalls=2;g.report8Tallies.bosses=1;g.report8Tallies.revives=1;
     finishGame(true,'验收记录');
     return g.report8;
 },
 empty:function(){finishGame(false,'验收记录');return G.report8;}
};
"""
html=html.replace("window.__EC={",hook+"window.__EC={",1)
with TemporaryDirectory() as tmp,sync_playwright() as p:
    path=Path(tmp)/"fixture.html";path.write_text(html,encoding="utf-8")
    browser=p.chromium.launch(executable_path=args.browser,headless=True,args=["--no-sandbox"])
    for w,h in [(320,568),(390,844),(430,932),(568,320),(844,390),(1366,768),(1920,1080)]:
        page=browser.new_page(viewport={"width":w,"height":h},is_mobile=w<500,has_touch=w<700)
        errs=[];page.on("pageerror",lambda e:errs.append(str(e)))
        page.goto(path.as_uri());page.evaluate("document.fonts.ready")
        assert page.evaluate("new Set(__reportFixture8.titles).size")>=50
        page.locator("#quickStart").click()
        out=page.evaluate("__reportFixture8.sample()")
        assert out['sec']==180 and out['kills']==148 and out['elites']==1 and out['bosses']==1 and out['rollcalls']==2 and out['revives']==1
        assert out['title']=='补考奇迹' and float(out['gpa'])<=4
        assert page.evaluate("JSON.parse(localStorage.zaoba_report_titles_v8).补考奇迹") == out['date']
        for loc in ["#shareCardBtn","#restartBtn2","#endlessBtn","#lobbyBtn"]:
            rect=page.locator(loc).bounding_box()
            assert rect and rect['x']>=0 and rect['x']+rect['width']<=w+.5 and rect['y']>=0 and rect['y']+rect['height']<=h+.5,(loc,w,h,rect)
        assert page.locator("#reportHonor8").inner_text()=="补考奇迹"
        if args.screens:
            args.screens.mkdir(exist_ok=True,parents=True);page.screenshot(path=args.screens/f"report-{w}x{h}.png")
        page.locator("#shareCardBtn").click()
        assert page.locator("#shareWrap img").evaluate("(e)=>[e.naturalWidth,e.naturalHeight]")==[1200,1800]
        assert page.locator("#shareWrap a").get_attribute("download").endswith(".png")
        if w==390:
            with page.expect_download() as ready:
                page.locator("#shareWrap a").click()
            assert ready.value.path().read_bytes().startswith(b"\x89PNG\r\n\x1a\n")
        if args.screens:
            page.screenshot(path=args.screens/f"share-{w}x{h}.png")
            if w==390:
                data=page.locator("#shareWrap img").get_attribute("src").split(",",1)[1]
                (args.screens/"report-saved.png").write_bytes(base64.b64decode(data))
        page.locator("#shareWrap button.reportClose8").click()
        page.locator("#endlessBtn").click()
        assert page.locator("#over").evaluate("e=>getComputedStyle(e).display")=="none"
        page.evaluate("__reportFixture8.empty()")
        assert not page.locator("#endlessBtn").is_visible()
        page.locator("#lobbyBtn").click();page.locator("#ecMore").click();page.locator("#archiveOpen8").click()
        assert page.locator("#archiveTitles8 article").count()>=50
        assert page.locator("#archiveTitles8 .stamped8").filter(has_text="补考奇迹").is_visible()
        page.locator("#archiveBack8").click();page.locator("#quickStart").click();page.evaluate("__reportFixture8.empty()")
        page.locator("#restartBtn2").click()
        assert page.locator("#over").evaluate("e=>getComputedStyle(e).display")=="none"
        assert not errs,errs
        print(f"{w}x{h} PASS: real kill tally, deterministic title and GPA, local 1200x1800 PNG, no clipped controls, endless/restart")
        page.close()
    browser.close()
