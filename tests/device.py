"""Resize a single in-progress game; exercise notch and gesture bar insets."""
from pathlib import Path
exec((Path(__file__).resolve().parent/'verify.py').read_text(encoding='utf8').split('for i,size in enumerate(dims):')[0])
size='390x844';t=make(size)
tests=[(390,844,47,34,0),(375,667,20,0,0),(320,568,20,0,0),(393,852,59,34,0),(844,390,0,21,47),(667,375,0,0,0),(915,412,0,26,40),(768,1024,24,20,0)]
def resize(w,h,st,sb,sx):
    global size
    size=str(w)+'x'+str(h)
    t.set_viewport_size(dict(width=w,height=h))
    t.evaluate("""([st,sb,sx])=>{let r=document.documentElement.style;r.setProperty('--st',st+'px');r.setProperty('--sb',sb+'px');r.setProperty('--sx',Math.max(sx,10)+'px');r.setProperty('--sr',Math.max(sx,10)+'px');}""",[st,sb,sx])
    t.wait_for_timeout(150)
for dims in tests:
    resize(*dims)
    inside('#titleView button,#titleView .ec-mark h1,.ec-money')
    fit('html,body,#stage,#titleView,#titleView button,.ec-console')
    bad=t.evaluate("""()=>{let failed=[];for(let c of __EC.CHARS){
       heroName.textContent=c.name;let box=heroName.getBoundingClientRect(),arrow=toCharBtn.querySelector('i').getBoundingClientRect();
       if(box.right>arrow.left+.5&&arrow.width>0)failed.push(c.name);
     }heroName.textContent=__EC.CHARS[0].name;return failed;}""")
    check(not bad,'actor overlap '+str(bad))
click('#quickStart')
t.wait_for_function('__EC.state().time>.1')
t.evaluate('()=>__EC.gainXp(8)')
t.wait_for_selector('#levelup:not(.hidden)')
for dims in tests:
    resize(*dims)
    inside('#cards button,.draft-level,.draft-name,.draft-stats,.draft-desc,#lvlTag')
    fit('#levelup,#cards,.draft-card,.draft-line,.draft-copy')
    if size=='393x852':shot('inset')
    check(state('g.state')=='levelup','rotation lost choice')
t.keyboard.press('Tab');t.keyboard.press('Tab');t.keyboard.press('Enter')
check(state('g.state==="playing"&&g.choicesMade===1'),'keyboard tab/enter')
click('#pauseBtn');click('#lobbyPauseBtn')
# Optional content gating: no locked course should silently replace the actual choice.
click('#ecMap');click('#mapThumbs .mthumb.locked');click('#ecDone')
check(t.inner_text('#ecStage')=='第一教学楼','map lock')
t.close();b.close();p.stop()
print('8 resize/inset cases, all 12 identities, live draft rotation and Tab/Enter: failures',len(issues))
if issues:sys.exit(1)
