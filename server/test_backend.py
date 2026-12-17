import json,tempfile,unittest,threading
from pathlib import Path
from urllib.request import Request,urlopen
from urllib.error import HTTPError
from app import Service,ApiError,make_server

class BackendTest(unittest.TestCase):
 def setUp(self):
  self.tmp=tempfile.TemporaryDirectory();self.clock=[1000000.0];self.sms={};self.used=set()
  def verify(provider,code):
   if provider not in ('douyin','wechat') or code in self.used or not code.startswith('valid:'):raise ApiError(401,'invalid')
   self.used.add(code);return code.split(':')[1]
  self.s=Service(Path(self.tmp.name)/'game.sqlite3',identity_verifier=verify,sms_sender=lambda p,c:self.sms.update({p:c}),clock=lambda:self.clock[0],secret='test-secret-only-not-production')
 def tearDown(self):self.tmp.cleanup()
 def call(self,method,path,data=None,token=''):return self.s.handle(method,path,data,token)
 def login(self,provider='douyin',identity='studentA',suffix='1'):
  return self.call('POST','/v1/auth/platform',{'provider':provider,'code':'valid:'+identity+':'+suffix})
 def error(self,status,fn):
  with self.assertRaises(ApiError) as ctx:fn()
  self.assertEqual(ctx.exception.status,status)
 def test_three_identities_share_same_progress(self):
  a=self.login();t=a['token'];uid=a['user']['id']
  self.call('PUT','/v1/progress',{'version':0,'data':{'zaoba_coins_v1':'1234'}},t)
  self.call('POST','/v1/account/link',{'provider':'wechat','code':'valid:wechatStudent:2'},t)
  phone='13800000000';self.call('POST','/v1/auth/sms',{'phone':phone});code=self.sms[phone]
  self.call('POST','/v1/account/link-phone',{'phone':phone,'code':code},t)
  b=self.login('wechat','wechatStudent','3');self.assertEqual(uid,b['user']['id']);self.assertEqual(self.call('GET','/v1/progress',token=b['token'])['data']['zaoba_coins_v1'],'1234')
  self.clock[0]+=61;self.call('POST','/v1/auth/sms',{'phone':phone});c=self.call('POST','/v1/auth/phone',{'phone':phone,'code':self.sms[phone]});self.assertEqual(uid,c['user']['id']);self.assertEqual(set(c['user']['providers']),{'douyin','wechat','phone'})
 def test_link_conflict_never_overwrites(self):
  a=self.login();b=self.login('wechat','other','2')
  self.error(409,lambda:self.call('POST','/v1/account/link',{'provider':'wechat','code':'valid:other:3'},a['token']))
  self.assertNotEqual(a['user']['id'],b['user']['id'])
 def test_otp_one_time_rate_expiry_and_no_plaintext(self):
  phone='13800000001';self.call('POST','/v1/auth/sms',{'phone':phone});code=self.sms[phone]
  self.error(429,lambda:self.call('POST','/v1/auth/sms',{'phone':phone}))
  d=self.call('POST','/v1/auth/phone',{'phone':phone,'code':code});self.assertNotIn(phone,json.dumps(d))
  self.error(401,lambda:self.call('POST','/v1/auth/phone',{'phone':phone,'code':code}))
  self.clock[0]+=61;self.call('POST','/v1/auth/sms',{'phone':phone});self.clock[0]+=301
  self.error(401,lambda:self.call('POST','/v1/auth/phone',{'phone':phone,'code':self.sms[phone]}))
  with self.s.db() as db:self.assertNotIn(phone,str([dict(r) for r in db.execute('SELECT * FROM otp')]))
 def test_five_failed_codes_block_correct_code(self):
  phone='13800000002';self.call('POST','/v1/auth/sms',{'phone':phone});good=self.sms[phone];bad='000000' if good!='000000' else '000001'
  for i in range(5):self.error(401,lambda:self.call('POST','/v1/auth/phone',{'phone':phone,'code':bad}))
  self.error(401,lambda:self.call('POST','/v1/auth/phone',{'phone':phone,'code':good}))
 def test_cloud_compare_and_swap_and_isolation(self):
  a=self.login();b=self.login('wechat','b','2');t=a['token']
  self.assertEqual(self.call('PUT','/v1/progress',{'version':0,'data':{'zaoba_coins_v1':'42'}},t)['version'],1)
  self.error(409,lambda:self.call('PUT','/v1/progress',{'version':0,'data':{'zaoba_coins_v1':'99'}},t))
  self.error(400,lambda:self.call('PUT','/v1/progress',{'version':1,'data':{'zaoba_cheat_coins_v1':'99'}},t))
  self.assertEqual(self.call('GET','/v1/progress',token=t)['data']['zaoba_coins_v1'],'42');self.assertEqual(self.call('GET','/v1/progress',token=b['token'])['data'],{})
 def test_rank_final_time_best_public_and_replay(self):
  a=self.login();b=self.login('wechat','b','2');t=a['token']
  run=self.call('POST','/v1/runs',{'mode':'normal'},t)['id'];self.clock[0]+=650
  self.call('POST','/v1/runs/'+run+'/heartbeat',{'seconds':600},t)
  self.call('POST','/v1/runs/'+run+'/finish',{'seconds':649,'kills':900,'level':20},t)
  self.call('POST','/v1/runs/'+run+'/finish',{'seconds':649,'kills':900,'level':20},t)
  lower=self.call('POST','/v1/runs',{'mode':'normal'},t)['id'];self.clock[0]+=20;self.call('POST','/v1/runs/'+lower+'/finish',{'seconds':19,'kills':2,'level':2},t)
  r=self.call('GET','/v1/leaderboard')['rows'];self.assertEqual(len(r),1);self.assertEqual(r[0]['seconds'],649)
  self.error(404,lambda:self.call('POST','/v1/runs/'+run+'/finish',{'seconds':5,'kills':0,'level':1},b['token']))
 def test_score_rejects_forged_time_and_cheat_mode(self):
  t=self.login()['token'];self.error(400,lambda:self.call('POST','/v1/runs',{'mode':'cheat'},t));r=self.call('POST','/v1/runs',{'mode':'normal'},t)['id']
  self.error(400,lambda:self.call('POST','/v1/runs/'+r+'/finish',{'seconds':999999,'kills':0,'level':1},t))
  self.error(400,lambda:self.call('POST','/v1/runs/'+r+'/finish',{'seconds':300,'kills':0,'level':1},t))
  self.assertEqual(self.call('GET','/v1/leaderboard')['rows'],[])
 def test_endless_continues_same_run_and_updates_final_time(self):
  t=self.login()['token'];r=self.call('POST','/v1/runs',{'mode':'normal'},t)['id'];self.clock[0]+=180
  self.call('POST','/v1/runs/'+r+'/finish',{'seconds':180,'kills':100,'level':8,'win':True},t)
  self.call('POST','/v1/runs/'+r+'/continue',{},t);self.clock[0]+=470
  self.call('POST','/v1/runs/'+r+'/finish',{'seconds':649,'kills':900,'level':20,'win':False},t)
  rows=self.call('GET','/v1/leaderboard')['rows'];self.assertEqual(len(rows),1);self.assertEqual(rows[0]['seconds'],649)
  self.error(409,lambda:self.call('POST','/v1/runs/'+r+'/continue',{},t))
 def test_auth_and_disabled_payments(self):
  self.error(401,lambda:self.call('GET','/v1/progress'));a=self.login();t=a['token'];self.assertFalse(self.call('GET','/v1/catalog')['paymentsEnabled'])
  self.error(503,lambda:self.call('POST','/v1/orders',{'sku':'coins_6000'},t));self.error(503,lambda:self.call('POST','/v1/payments/callback',{'success':True}))
  self.call('POST','/v1/auth/logout',{},t);self.error(401,lambda:self.call('GET','/v1/account',token=t))
 def test_verified_payment_idempotent_server_price(self):
  class TestPayment:
   authoritative_economy_ready=True
   def create_order(self,*args):return {'method':'requestGamePayment','params':{}}
   def validate_progress_change(self,*args):raise ApiError(403,'ledger only')
  self.s.payment=TestPayment();a=self.login();t=a['token'];o=self.call('POST','/v1/orders',{'sku':'coins_6000','priceFen':1},t)
  self.error(400,lambda:self.s.fulfill({'orderId':o['orderId'],'priceFen':1,'transactionId':'bad'}))
  event={'orderId':o['orderId'],'priceFen':600,'transactionId':'verified-test-only'};self.s.fulfill(event);self.s.fulfill(event)
  self.assertEqual(self.call('GET','/v1/progress',token=t)['data']['zaoba_coins_v1'],'6000')
  credits=self.call('POST','/v1/orders',{'sku':'credits_60'},t);credit_event={'orderId':credits['orderId'],'priceFen':600,'transactionId':'verified-credits-test-only'};self.s.fulfill(credit_event);self.s.fulfill(credit_event);data=self.call('GET','/v1/progress',token=t)['data'];self.assertEqual(json.loads(data['zaoba_meta_v3'])['credit'],60);self.assertEqual(data['zaoba_coins_v1'],'6000')
  self.error(403,lambda:self.call('PUT','/v1/progress',{'version':2,'data':{'zaoba_coins_v1':'999999'}},t))
 def test_http_origin_and_public_empty_rank(self):
  server=make_server(self.s,port=0,origins=['https://allowed.test']);thread=threading.Thread(target=server.serve_forever,daemon=True);thread.start();url='http://127.0.0.1:'+str(server.server_port)
  try:
   with urlopen(url+'/v1/leaderboard') as r:self.assertEqual(json.load(r),{'rows':[]})
   with self.assertRaises(HTTPError) as ctx:urlopen(Request(url+'/v1/leaderboard',headers={'Origin':'https://evil.test'}))
   self.assertEqual(ctx.exception.code,403)
   with urlopen(Request(url+'/v1/leaderboard',headers={'Origin':'https://allowed.test'})) as r:self.assertEqual(r.headers['Access-Control-Allow-Origin'],'https://allowed.test')
  finally:server.shutdown();server.server_close();thread.join()
if __name__=='__main__':unittest.main()
