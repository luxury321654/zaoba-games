from pathlib import Path
import json,sys,tempfile,threading
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1];sys.path.insert(0,str(root/'server'))
from app import Service,make_server,ApiError
with tempfile.TemporaryDirectory() as tmp:
 clock=[1000000.0];sms={}
 def verify(provider,code):
  if provider not in ('douyin','wechat') or not code.startswith('fixture-'+provider):raise ApiError(401,'invalid test fixture')
  return provider+'-A'
 service=Service(Path(tmp)/'game.sqlite3',identity_verifier=verify,sms_sender=lambda phone,code:sms.update({phone:code}),clock=lambda:clock[0],secret='test-only')
 server=make_server(service,port=0,origins=['null']);thread=threading.Thread(target=server.serve_forever,daemon=True);thread.start()
 base='http://127.0.0.1:'+str(server.server_port)
 try:
  with sync_playwright() as p:
   b=p.chromium.launch()
   def new_page(coins):
    q=b.new_page(viewport={'width':390,'height':844});q.errors=[];q.on('pageerror',lambda e:q.errors.append(str(e)))
    q.add_init_script("window.EARLY_CLASS_PLATFORM={apiBase:"+json.dumps(base)+"};window.tt={login:o=>o.success({code:'fixture-douyin-'+Math.random()})};window.wx={login:o=>o.success({code:'fixture-wechat-'+Math.random()})};localStorage.setItem('zaoba_campus_v8_tutorial23','done');if(localStorage.getItem('zaoba_coins_v1')===null)localStorage.setItem('zaoba_coins_v1',"+json.dumps(str(coins))+");")
    q.on('dialog',lambda d:d.accept());q.goto((root/'normal/zaoba-survivors.html').as_uri());return q
   a=new_page(50000);a.click('#ecMore');a.click('#accountOpen23');a.click('[data-auth23="douyin"]');a.wait_for_function("document.querySelector('#accountStatus23').textContent.includes('建立云端备份')")
   user=a.evaluate("JSON.parse(localStorage.getItem('zaoba_account23_session')).user.id")
   a.locator('#nickname23').fill('跨端同学');a.click('#setNickname23');a.wait_for_function("document.querySelector('#accountStatus23').textContent.includes('昵称已更新')")
   a.click('[data-auth23="wechat"]');a.wait_for_function("document.querySelector('#accountLinks23').textContent.includes('微信')")
   a.locator('#phone23').fill('13800000000');a.click('#sendOtp23');a.wait_for_function("document.querySelector('#accountStatus23').textContent.includes('验证码已发送')");a.locator('#otp23').fill(sms['13800000000']);a.click('#phoneLogin23');a.wait_for_function("document.querySelector('#accountLinks23').textContent.includes('手机号')")
   a.evaluate("()=>{let c=__EC.commerce23;let g=c.drop({x:0,y:0},.01);c.sell(g.id,true);c.drop({x:0,y:0},0);}")
   a.click('#cloudPush23');a.wait_for_function("document.querySelector('#accountStatus23').textContent.includes('云进度已保存')")
   assert service.progress_get(user)['data']['zaoba_coins_v1']=='50250'
   second=new_page(10);second.click('#ecMore');second.click('#accountOpen23');second.click('[data-auth23="wechat"]');second.wait_for_function("document.querySelector('#accountStatus23').textContent.includes('云进度版本')")
   assert second.evaluate("JSON.parse(localStorage.getItem('zaoba_account23_session')).user.id")==user
   second.click('#cloudPull23');second.wait_for_load_state('load');second.wait_for_function("document.querySelector('#coinMenu').textContent==='50250'");assert second.evaluate('__EC.campus().bag.some(g=>g.quality===5)')
   second.click('#quickStart');second.wait_for_function('__EC.state().cloudTicket23');clock[0]+=180
   second.evaluate("()=>{let g=__EC.state();g.time=180;g.kills=100;__EC.campus9.finish(true,'阶段胜利');}");second.wait_for_timeout(300);second.click('#endlessBtn');second.wait_for_function('!__EC.state().cloudContinuing23');clock[0]+=470
   second.evaluate("()=>{let g=__EC.state();g.time=649;g.kills=900;__EC.campus9.finish(false,'联网测试结算');}")
   second.wait_for_timeout(500);rows=service.handle('GET','/v1/leaderboard')['rows'];assert rows[0]['seconds']==649
   guest=new_page(0);guest.click('#globalRankOpen23');guest.wait_for_function("document.querySelector('#globalRankRows23').textContent.includes('10:49')");assert '跨端同学' in guest.locator('#globalRankRows23').inner_text();guest.screenshot(path=str(root/'preview/cloud-local-integration23.png'))
   assert not a.errors+second.errors+guest.errors,a.errors+second.errors+guest.errors
   report={'localServerOnly':True,'threeProvidersOneUser':True,'twoBrowserContextsShareProgress':True,'rainbowPersisted':True,'publicRankFinalSeconds':649,'endlessReplacesThreeMinuteRecord':True,'publicRankVisibleToGuest':True,'realCredentialsOrSMSUsed':False}
   (root/'tests/cloud23-integration-report.json').write_text(json.dumps(report,indent=2),encoding='utf-8');print(report);b.close()
 finally:server.shutdown();server.server_close();thread.join()
