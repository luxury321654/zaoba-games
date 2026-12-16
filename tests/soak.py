"""Fresh save, wall-clock session. Reads public UI/game state and presses real keys.
No writes to the game state, simulated clock or XP. Outputs a frame every 30s."""
from pathlib import Path
exec((Path(__file__).resolve().parent/'verify.py').read_text(encoding='utf8').split('for i,size in enumerate(dims):')[0])
size='390x844';t=make(size)
click('#soundBtn');click('#quickStart')
held=set();start=time.time();last=-1;lastpick=0
def move(new):
    global held
    for k in held-new:t.keyboard.up(k)
    for k in new-held:t.keyboard.down(k)
    held=new
while time.time()-start<328:
    g=t.evaluate("""()=>{
     let g=__EC.state(),p=g.player;
     let vec=[0,0],near=999999,dir=[0,0];
     for(let gem of g.gems){
       let dx=gem.x-p.x,dy=gem.y-p.y,d=Math.hypot(dx,dy);
       if(d<near&&d>p.magnet*.77){near=d;dir=[dx/d,dy/d]}
     }
     if(near<280)vec=[dir[0]*1.35,dir[1]*1.35];else vec=[Math.cos(g.time*.6),Math.sin(g.time*.6)];
     for(let e of g.enemies){
       let dx=p.x-e.x,dy=p.y-e.y,d=Math.max(1,Math.hypot(dx,dy));
       let safe=e.boss?100:55;if(d<safe){let weight=(safe-d)/safe*4;vec[0]+=dx/d*weight;vec[1]+=dy/d*weight;}
     }
     if(p.x<120)vec[0]+=2;if(p.x>1880)vec[0]-=2;
     if(p.y<100)vec[1]+=2;if(p.y>1300)vec[1]-=2;
     let choices=[...cards.children].map((q,i)=>({n:i+1,id:q.dataset.id,k:q.dataset.kind,s:q.querySelector('.draft-name').textContent}));
     return {state:g.state,seconds:g.time,hp:Math.round(p.hp),k:g.kills,lv:g.level,coins:g.coins,choices,vec,weapons:g.weapons.map(w=>[w.id,w.lv,w.evolved])}
    }""")
    if g['state']=='playing':
        dx,dy=g['vec'];ks=set()
        if abs(dx)>.38:ks.add('d' if dx>0 else 'a')
        if abs(dy)>.38:ks.add('s' if dy>0 else 'w')
        move(ks);phase=int(g['seconds']//15)
        if phase!=last:
            last=phase;print('PLAY',round(g['seconds'],2),'s',g['hp'],'HP',g['k'],'K LV.',g['lv'],g['weapons'],flush=True)
            if phase>0:shot('natural'+str(phase*15)+'_')
    elif g['state']=='levelup':
        move(set())
        if time.time()-lastpick<.39:t.wait_for_timeout(250);continue
        t.wait_for_timeout(270)
        if g['lv']<=4 or any(o['k']=='evo' for o in g['choices']):shot('naturalUp'+str(g['lv'])+'_')
        def score(o):
            if o['k']=='evo':return 100
            if o['id']=='orbit' and o['k']=='new':return 95
            if o['id']=='dmg':return 94
            if o['id']=='hp' and g['hp']<45:return 93
            if o['id']=='pen':return 92
            if o['id']=='bolt' and o['k']=='new':return 88
            if o['id']=='orbit':return 80
            if o['id'] in ('rate','armor','hp','xp','regen'):return 79
            if o['id']=='bolt':return 75
            return 66
        chosen=max(g['choices'],key=score);print('PICK',round(g['seconds'],2),g['lv'],chosen['s'],flush=True)
        t.keyboard.press(str(chosen['n']));lastpick=time.time()
    elif g['state'] in ('win','over'):
        move(set())
        print('END',g['state'],round(g['seconds'],2),'s',g['k'],'K LV.',g['lv'],g['coins'],'coins',flush=True)
        shot('naturalEnd_');click('#shareCardBtn');t.wait_for_timeout(220);shot('naturalShare_')
        break
    else:move(set())
    t.wait_for_timeout(170)
print('errors',issues,flush=True);b.close();p.stop()
