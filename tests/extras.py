"""Extended navigation, storage, account-state and content checks, independent contexts."""
from pathlib import Path
exec((Path(__file__).resolve().parent/'verify.py').read_text(encoding='utf8').split('for i,size in enumerate(dims):')[0])
from tempfile import TemporaryDirectory
def report(q):
    err=t.evaluate("""id=>{let q=document.querySelector(id),b=q.getBoundingClientRect(),
      children=Array.from(q.querySelectorAll('button:not(.hidden),.skin,.bless,.bshop,.skill-card,.trow,.arow,.qrow')).filter(e=>e.offsetParent!==null);
      return [q.scrollWidth-q.clientWidth,children.filter(e=>{let r=e.getBoundingClientRect();return r.left<-1||r.right>innerWidth+1}).map(e=>(e.id||e.className))]}""",q)
    check(err[0]<2 and not err[1],q+' horizontal overflow '+str(err))
for size in sys.argv[1:] or ['320x568','390x844','568x320']:
    t=make(size)
    t.set_default_timeout(2500)
    t.on('dialog',lambda d:d.accept())
    t.set_default_navigation_timeout(6800)
    try:
        for button,panel,back,via in [
        ('openHelp','helpPanel','helpBack',''),('openSkin','skinPanel','skinBack',''),('openSkills','skillPanel','skillBack',''),('openQuests','questPanel','questBack','ecTasks'),('openChest','chestPanel','chestBack','ecTasks'),
        ('talentBtn','talent','talentClose','ecMore'),('openBlessPick','blessPickPanel','blessPickBack','ecMore'),('openCodex','codexPanel','codexBack','ecMore'),('openAch','achPanel','achBack','ecMore'),
        ('openRank','rankPanel','rankBack','ecMore'),('openStats','rankPanel','rankBack','ecMore'),('openChronicle','lorePanel','loreBack','ecMore'),('openSave','savePanel','saveBack','ecMore')]:
            if via:
                click('#'+via);report('#ecSheet')
            click('#'+button)
            t.wait_for_selector('#'+panel+':not(.hidden)')
            report('#'+panel)
            if size=='320x568':shot(button)
            if button=='openSkills':
                check(t.locator('#skillShop .skill-card').count()==24,'24 weapons')
                click('[data-tab=passive]');check(t.locator('#skillShop .skill-card').count()==30,'30 passive')
            if button=='openRank':check(t.is_visible('#rankList'),'rank')
            if button=='openStats':check(t.is_visible('#statGrid'),'stats')
            click('#'+back);check(t.is_visible('#titleView'),'back '+button)
        click('#ecTasks');click('#checkinBtn');wallet=int(t.inner_text('#coinMenu'))
        click('#checkinBtn');check(wallet>0 and int(t.inner_text('#coinMenu'))==wallet,'daily double claim')
        click('#ecClose')
        click('#soundBtn');check(t.evaluate("localStorage.zaoba_muted_v1")== '1','mute')
        # Fixture uses the same saved keys as the v6 client. Check both direct read and file round-trip.
        t.evaluate("""()=>Object.assign(localStorage,{
         zaoba_coins_v1:'3800',zaoba_best:'197',zaoba_char:'sport',zaoba_course_v1:'cs',zaoba_map_v1:'lib',
         zaoba_stats_v1:JSON.stringify({wins:2,kills:225,runs:4}),
         zaoba_meta_v3:JSON.stringify({credit:71,startLv:2}),zaoba_owned_chars_v1:JSON.stringify({sport:true,juan:true,rich:true,xueba:true}),
         zaoba_owned_skills_v1:JSON.stringify({nova:true,ink:true,pen:true,orbit:true,bolt:true}),
         zaoba_skin_v1:JSON.stringify({sport:'s2'}),zaoba_owned_skins_v1:JSON.stringify({sport:{s2:true}})
        })""")
        t.reload()
        t.wait_for_function('window.__EC && __EC.courseId()==="cs"')
        check(t.inner_text('#heroName')=='体育生' and t.inner_text('#ecStage')=='图书馆','v6 actor/map')
        check(t.inner_text('#bestMenu')=='197' and int(t.inner_text('#coinMenu'))>=3800,'v6 records')
        click('#openSkin')
        check('闪电黑' in t.locator('.skin.sel').inner_text(),'equipped outfit')
        click('#skinBack')
        click('#ecMore');click('#openSave')
        with TemporaryDirectory() as temp:
            with t.expect_download() as dl:click('#saveExport')
            dest=Path(temp)/'test.json';dl.value.save_as(dest)
            data=json.loads(dest.read_text(encoding='utf8'))
            check(data['store']['zaoba_char']=='sport' and 'zaoba_muted_v1' not in data['store'],'save export')
            t.evaluate("""()=>{localStorage.zaoba_char='juan';localStorage.zaoba_coins_v1='1'}""")
            with t.expect_navigation(timeout=6500):
                t.locator('#saveFile').set_input_files(str(dest))
            t.wait_for_function('window.__EC && __EC.state().state==="menu"')
            check(t.inner_text('#heroName')=='体育生' and int(t.inner_text('#coinMenu'))>=3800,'save re-import')
        click('#quickStart')
        check(state('[g.state,g.pending,g.level]')==['levelup',2,3],'starting level queue')
        click('#cards button');t.wait_for_timeout(300);click('#cards button')
        check(state('[g.state,g.level,g.pending]')==['playing',3,0],'starting upgrades resume')
        click('#pauseBtn');click('#lobbyPauseBtn')
        click('#ecMore');click('#hallLink');t.wait_for_url('**/waimai-runner.html')
        t.locator('a[href="index.html"]').first.click();t.wait_for_url('**/zaoba-survivors.html')
        print(size,'13 panels, stored loadout, export/import, starting queue, hall loop complete',flush=True)
    except Exception as e:
        check(False,str(e)[:380]);traceback.print_exc(limit=2)
        try:shot('extraserror')
        except:pass
    finally:t.close()
b.close();p.stop();print('Total failures',len(issues))
if issues:sys.exit(1)
