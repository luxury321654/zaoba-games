"""Layout & data matrix. Uses a temporary in-memory test copy of the page so
the private draftInfo function can be exercised for every offer variant."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os,sys,json
here=Path(__file__).resolve().parent
os.chdir(here)
game=Path(os.environ.get('GAME','..')).resolve()
if not game.exists():game=here.parent
html=(game/'zaoba-survivors.html').read_text(encoding='utf8')
html=html.replace('choices=buildChoices(),box=', 'choices=window.mock||buildChoices(),box=')
html=html.replace('window.__EC={version:', 'window.__EC={evolution:EVO_REQ,stats:weaponStats,preview:draftInfo,loadChoice:function(offers){window.mock=offers;draftKeySelect=null;openLevelUp();},version:')
assert 'window.mock||' in html
p=sync_playwright().start()
env={}
exe=os.environ.get('BROWSER','')
if exe and Path(exe).is_file():env['executable_path']=exe
b=p.chromium.launch(**env,args=['--disable-gpu'])
t=b.new_page(viewport={'width':320,'height':568},is_mobile=True,has_touch=True,device_scale_factor=1)
t.on('pageerror',lambda e:print('JS',str(e)))
t.route('https://localhost/**',lambda route:route.fulfill(status=200,content_type='text/html; charset=utf-8',body=html) if route.request.url.endswith('/') else route.abort())
t.goto('https://localhost/')
t.evaluate('document.fonts.ready')
t.locator('#quickStart').tap()
t.evaluate("""()=>{
  __EC.gainXp(8);let arr=[];
  for(let id of Object.keys(__EC.WEAPONS)){
    arr.push({kind:'new',id});
    arr.push({kind:'wup',id,lv:2});
    arr.push({kind:'wup',id,lv:16});
    arr.push({kind:'wup',id,lv:17,over:true});
    if(__EC.evolution[id])arr.push({kind:'evo',id,lv:5});
  }
  for(let p of __EC.PASSIVES){
    arr.push({kind:'pas',id:p.id,old:0});
    arr.push({kind:'pas',id:p.id,old:1});
    arr.push({kind:'pas',id:p.id,old:p.max});
  }
  arr.push({kind:'heal'});window.offers=arr;
}""")
t.add_style_tag(content='*{animation:none!important;transition:none!important}')
sizes=sys.argv[1:] or ['320x568','360x640','390x844','412x915','480x320','568x320','667x375','844x390','915x412','1366x768','768x1024','1024x768']
failed=[]
for size in sizes:
    w,h=map(int,size.split('x'));t.set_viewport_size(dict(width=w,height=h))
    errors=t.evaluate("""()=>{
     let g=__EC.state(),issues={},max={};
     function validate(tag,q,id){
       const rect=q.getBoundingClientRect(),x=rect.left,y=rect.top,w=rect.width,h=rect.height;
       let dx=q.scrollWidth-q.clientWidth,dy=q.scrollHeight-q.clientHeight;
       if(x<-.6||y<-.6||x+w>innerWidth+.6||y+h>innerHeight+.6||dx>1||dy>1){
         let label=tag+':'+(q.id||q.className);
         if(!issues[label]||max[label]<Math.max(dx,dy))issues[label]=[id,[x,y,w,h].map(Math.round),[dx,dy]];
         max[label]=Math.max(dx,dy);
       }
     }
     for(let m=0;m<offers.length;m++){
       let o=offers[m];
       g.weapons=o.kind==='wup'||o.kind==='evo'?[{id:o.id,lv:o.kind==='evo'?5:o.lv-1}]:[];
       g.pass={};g.player.hp=g.player.maxHp/2;
       if(o.kind==='pas')g.pass[o.id]=o.old;
       let d=__EC.preview(o);
       if(!d.title||!d.desc||!d.stats||!d.level||!d.quality||!d.key||/NaN|undefined|Infinity/.test(JSON.stringify(d)))issues['data-'+o.id]=d;
       if(!__EC.ICONS[d.key])issues['icon-'+o.id]=d.key;
       __EC.loadChoice([o,offers[offers.length-4],offers[126]]);
       for(let q of document.querySelectorAll('#levelup,#cards,.draft-card,.draft-line,.draft-copy,.draft-name,.draft-desc,.draft-level,.draft-stats,.draft-head,#lvlTag')){
         validate(o.kind,q,o.id||'supply');
       }
       if(new Set([...cards.children].map(b=>b.offsetHeight)).size!==1)issues['slots']=o;
     }
     return [offers.length,issues];
    }""")
    print(size,errors[0],'options',json.dumps(errors[1],ensure_ascii=False)[:1200] if errors[1] else 'PASS',flush=True)
    if errors[1]:failed.append(size)
t.close();b.close();p.stop()
if failed:print('FAIL',failed);sys.exit(1)
