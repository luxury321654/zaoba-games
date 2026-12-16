"""Export editable native-size sheets from the actual offline rendering functions.
   The generated PNG sheets document the source; no network or mock art."""
from pathlib import Path
import base64,json,os,sys
from playwright.sync_api import sync_playwright
root=Path(os.environ.get('EARLY_CLASS_ROOT',Path(__file__).resolve().parents[2])).resolve()
exe=os.environ.get('BROWSER','');opts={'executable_path':exe} if exe else {}
for name in ['sprites','maps','assets']:(root/name).mkdir(exist_ok=True)
def png(name,data):
    assert data.startswith('data:image/png;base64,')
    (root/name).write_bytes(base64.b64decode(data.split(',',1)[1]))
with sync_playwright() as p:
    b=p.chromium.launch(**opts,args=['--disable-gpu'])
    t=b.new_page(viewport={'width':1366,'height':768},offline=True)
    t.goto((root/'zaoba-survivors.html').as_uri())
    t.wait_for_function('window.__EC');t.evaluate('document.fonts.ready')
    print('Game ready',t.evaluate('__EC.version'),flush=True)
    heroes=t.evaluate("""()=>({
      actors:__EC.CHARS.map(c=>({id:c.id,name:c.name})),
      cadence:__EC.frames,kind:Object.keys(__EC.TYPES),maps:__EC.MAPS.map(m=>({id:m.id,name:m.name,boss:m.boss,perk:m.perk,chapter:m.chapter}))
    })""")
    for a in heroes['actors']:
      id=a['id']
      raw=t.evaluate("""id=>{
       const frames=Object.entries(__EC.frames),c=document.createElement('canvas');
       c.width=64*Math.max(...frames.map(f=>f[1]));c.height=64*frames.length;
       const x=c.getContext('2d');x.imageSmoothingEnabled=false;
       frames.forEach(([st,n],row)=>{for(let k=0;k<n;k++){x.drawImage(__EC.heroSprite(id,__EC.SKINS[id][0],st,k),k*64,row*64);}});
       return c.toDataURL('image/png')
      }""",id)
      png('sprites/student-'+id+'.png',raw)
    for id in heroes['kind']:
      raw=t.evaluate("""id=>{
       const big=!!__EC.TYPES[id].boss,pf=big?3:1,frames=[['walk',6],['atk',4],['hit',3],['die',6]];
       const c=document.createElement('canvas');let sprite=__EC.monSprite(id,'walk',0,0);let side=sprite.width;
       c.width=side*6;c.height=side*frames.length*pf;let x=c.getContext('2d');x.imageSmoothingEnabled=false;
       for(let i=0;i<pf;i++){frames.forEach(([s,n],y)=>{for(let f=0;f<n;f++){x.drawImage(__EC.monSprite(id,s,f,i),f*side,(i*4+y)*side);}});}
       return c.toDataURL('image/png');
      }""",id)
      png('sprites/monster-'+id+'.png',raw)
    names=['desk8','seat8','blackboard8','notice8','dais8','locker8','water8','plant8','waste8','stacks8','table8','deskLib8','press8','diner8','counter8','vend8','pots8','queue8','stair8','timetable8']
    for name in names:
        png('assets/'+name+'.png',t.evaluate('(k)=>__EC.exportProp(k,1).toDataURL("image/png")',name))
    for m in heroes['maps']:
        # Map data includes solid footprints and painted anchor, not developer globals.
        r=t.evaluate("""id=>{
          let m=__EC.MAPS.find(k=>k.id===id),c=__EC.mapCanvas(m),o=__EC.meta()[id];
          let z=document.createElement('canvas');z.width=c.width;z.height=c.height;
          let x=z.getContext('2d');x.drawImage(c,0,0);
          o.props.forEach(p=>{let img=p.art||__EC.exportProp(p.k,p.v||0);if(img)x.drawImage(img,p.px,p.py);});
          return {png:z.toDataURL('image/png'),data:{id:id,bounds:[c.width,c.height],props:o.props.map(p=>[p.k,p.px,p.py,p.base]),solid:o.solids.map(p=>[p.x,p.y,p.w,p.h]),spots:o.spots||[]}};
        }""",m['id'])
        png('maps/'+m['id']+'.png',r['png'])
        (root/'maps'/(m['id']+'.json')).write_text(json.dumps({**m,**r['data']},ensure_ascii=False,separators=(',',':')),encoding='utf8')
    (root/'sprites'/'atlas-index.json').write_text(json.dumps(heroes,ensure_ascii=False,indent=2),encoding='utf8')
    print(len(heroes['actors']),'authored student sheets,',len(heroes['kind']),'anomaly sheets,',len(heroes['maps']),'painted maps',flush=True)
    b.close()
