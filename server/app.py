"""Account, cloud save and public survival leaderboard API. Standard library only."""
from __future__ import annotations
import contextlib,hashlib,hmac,importlib,json,os,re,secrets,sqlite3,time
from datetime import datetime,timezone
from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlencode,urlsplit
from urllib.request import Request,urlopen
KEYS=frozenset('zaoba_meta_v3 zaoba_stats_v1 zaoba_coins_v1 zaoba_checkin_v1 zaoba_owned_skills_v1 zaoba_skill_ver zaoba_bless_owned_v1 zaoba_campus_v8 zaoba_quest_v1 zaoba_ach_v1 zaoba_chest_v1 zaoba_daily_v1 zaoba_owned_chars_v1 zaoba_skin_v1 zaoba_owned_skins_v1 zaoba_char zaoba_term_v8 zaoba_lessons_v9 zaoba_report_titles_v8 zaoba_best zaoba_campus_v8_tutorial23'.split())
CATALOG=[dict(id='coins_6000',currency='coins',amount=6000,priceFen=600),dict(id='coins_30000',currency='coins',amount=30000,priceFen=3000),dict(id='credits_60',currency='credits',amount=60,priceFen=600),dict(id='credits_300',currency='credits',amount=300,priceFen=3000)]
class ApiError(Exception):
 def __init__(self,status,message):self.status=status;self.message=message

def remote_json(url,data=None,headers=None):
 req=Request(url,data=json.dumps(data).encode() if data is not None else None,headers={'Content-Type':'application/json',**(headers or {})})
 try:
  with urlopen(req,timeout=12) as r:return json.load(r)
 except Exception:raise ApiError(503,'平台服务暂不可用，请稍后重试') from None

def verify_platform(provider,code):
 if provider not in ('douyin','wechat') or not isinstance(code,str) or not 1<=len(code)<=512:raise ApiError(400,'登录参数无效')
 prefix='DOUYIN' if provider=='douyin' else 'WECHAT';appid,secret=os.getenv(prefix+'_APP_ID'),os.getenv(prefix+'_APP_SECRET')
 if not appid or not secret:raise ApiError(503,'该平台登录尚未配置')
 query={'appid':appid,'secret':secret,'code' if provider=='douyin' else 'js_code':code}
 if provider=='wechat':query['grant_type']='authorization_code'
 base='https://minigame.zijieapi.com/mgplatform/api/apps/jscode2session' if provider=='douyin' else 'https://api.weixin.qq.com/sns/jscode2session'
 d=remote_json(base+'?'+urlencode(query))
 if d.get('error',0) or d.get('errcode',0) or not d.get('openid'):raise ApiError(401,'平台凭证无效或已使用，请重新登录')
 return appid+':'+d['openid']

def send_sms(phone,code):
 url,key=os.getenv('SMS_WEBHOOK_URL',''),os.getenv('SMS_WEBHOOK_TOKEN','')
 if not url.startswith('https://') or not key:raise ApiError(503,'短信登录尚未配置')
 d=remote_json(url,{'phone':phone,'code':code,'expiresSeconds':300},{'Authorization':'Bearer '+key})
 if d.get('accepted') is not True:raise ApiError(503,'短信发送失败')

class Service:
 def __init__(self,path,identity_verifier=verify_platform,sms_sender=send_sms,clock=time.time,payment=None,secret=None):
  self.path=str(path);self.verify_identity=identity_verifier;self.send_sms=sms_sender;self.now=clock;self.payment=payment
  self.secret=(secret or os.getenv('SESSION_SECRET') or secrets.token_hex(32)).encode();Path(self.path).parent.mkdir(parents=True,exist_ok=True)
  with self.db() as db:
   db.executescript('''PRAGMA journal_mode=WAL;
CREATE TABLE IF NOT EXISTS users(id TEXT PRIMARY KEY,nickname TEXT NOT NULL,created REAL NOT NULL);
CREATE TABLE IF NOT EXISTS identities(provider TEXT,subject TEXT,user_id TEXT,UNIQUE(provider,subject));
CREATE TABLE IF NOT EXISTS sessions(token_hash TEXT PRIMARY KEY,user_id TEXT,expires REAL);
CREATE TABLE IF NOT EXISTS otp(subject TEXT PRIMARY KEY,code_hash TEXT,expires REAL,attempts INTEGER,sent REAL);
CREATE TABLE IF NOT EXISTS limits(bucket TEXT,window INTEGER,count INTEGER,PRIMARY KEY(bucket,window));
CREATE TABLE IF NOT EXISTS progress(user_id TEXT PRIMARY KEY,version INTEGER,data TEXT);
CREATE TABLE IF NOT EXISTS runs(id TEXT PRIMARY KEY,user_id TEXT,started REAL,last_seconds INTEGER DEFAULT 0,finished INTEGER DEFAULT 0);
CREATE TABLE IF NOT EXISTS scores(run_id TEXT PRIMARY KEY,user_id TEXT,seconds INTEGER,kills INTEGER,level INTEGER,created REAL);
CREATE TABLE IF NOT EXISTS orders(id TEXT PRIMARY KEY,user_id TEXT,sku TEXT,price INTEGER,status TEXT,created REAL,transaction_id TEXT UNIQUE);''')
 @contextlib.contextmanager
 def db(self):
  db=sqlite3.connect(self.path,timeout=10);db.row_factory=sqlite3.Row
  try:
   with db:yield db
  finally:db.close()
 def digest(self,s):return hmac.new(self.secret,s.encode(),hashlib.sha256).hexdigest()
 def rate(self,bucket,limit,seconds):
  window=int(self.now()//seconds)
  with self.db() as db:
   db.execute('INSERT INTO limits VALUES(?,?,1) ON CONFLICT(bucket,window) DO UPDATE SET count=count+1',(bucket,window))
   count=db.execute('SELECT count FROM limits WHERE bucket=? AND window=?',(bucket,window)).fetchone()[0]
  if count>limit:raise ApiError(429,'操作过于频繁，请稍后重试')
 def public_user(self,uid):
  with self.db() as db:
   u=db.execute('SELECT id,nickname FROM users WHERE id=?',(uid,)).fetchone();ps=[r[0] for r in db.execute('SELECT DISTINCT provider FROM identities WHERE user_id=? ORDER BY provider',(uid,))]
  if not u:raise ApiError(401,'账号不存在')
  return {**dict(u),'providers':ps}
 def auth(self,token):
  if not token or len(token)>128:raise ApiError(401,'请先登录')
  with self.db() as db:r=db.execute('SELECT user_id FROM sessions WHERE token_hash=? AND expires>?',(hashlib.sha256(token.encode()).hexdigest(),self.now())).fetchone()
  if not r:raise ApiError(401,'登录已过期，请重新登录')
  return r[0]
 def identity_login(self,provider,subject,link_uid=None):
  with self.db() as db:
   db.execute('BEGIN IMMEDIATE');old=db.execute('SELECT user_id FROM identities WHERE provider=? AND subject=?',(provider,subject)).fetchone()
   if old and link_uid and old[0]!=link_uid:raise ApiError(409,'此方式已绑定另一个账号，不会覆盖或合并进度')
   uid=old[0] if old else link_uid
   if not uid:
    uid=secrets.token_hex(16);db.execute('INSERT INTO users VALUES(?,?,?)',(uid,'早八同学_'+uid[:6],self.now()))
   if not old:db.execute('INSERT INTO identities VALUES(?,?,?)',(provider,subject,uid))
   token=None
   if not link_uid:
    token=secrets.token_urlsafe(32);db.execute('DELETE FROM sessions WHERE expires<?',(self.now(),));db.execute('INSERT INTO sessions VALUES(?,?,?)',(hashlib.sha256(token.encode()).hexdigest(),uid,self.now()+14*86400))
  d={'user':self.public_user(uid)}
  if token:d['token']=token
  return d
 def phone_subject(self,phone):
  if not isinstance(phone,str) or not re.fullmatch(r'1[3-9]\d{9}',phone):raise ApiError(400,'手机号无效')
  return self.digest('phone:'+phone)
 def request_sms(self,phone,ip):
  subject=self.phone_subject(phone);self.rate('sms-ip:'+ip,10,3600);self.rate('sms-day:'+subject,8,86400);code=str(secrets.randbelow(1000000)).zfill(6)
  with self.db() as db:
   db.execute('BEGIN IMMEDIATE');old=db.execute('SELECT sent FROM otp WHERE subject=?',(subject,)).fetchone()
   if old and self.now()-old[0]<60:raise ApiError(429,'请等待60秒后再发送')
   db.execute('INSERT OR REPLACE INTO otp VALUES(?,?,?,?,?)',(subject,self.digest(subject+':'+code),self.now()+300,0,self.now()))
  try:self.send_sms(phone,code)
  except Exception:
   with self.db() as db:db.execute('DELETE FROM otp WHERE subject=?',(subject,))
   raise
  return {'sent':True,'retryAfter':60}
 def verify_phone(self,phone,code):
  subject=self.phone_subject(phone)
  if not isinstance(code,str) or not re.fullmatch(r'\d{6}',code):raise ApiError(400,'验证码应为6位数字')
  good=False
  with self.db() as db:
   db.execute('BEGIN IMMEDIATE');r=db.execute('SELECT * FROM otp WHERE subject=?',(subject,)).fetchone()
   if r and r['expires']>self.now() and r['attempts']<5:
    good=hmac.compare_digest(r['code_hash'],self.digest(subject+':'+code))
    if good:db.execute('DELETE FROM otp WHERE subject=?',(subject,))
    else:db.execute('UPDATE otp SET attempts=attempts+1 WHERE subject=?',(subject,))
  if not good:raise ApiError(401,'验证码无效、过期或尝试次数过多')
  return subject
 def progress_get(self,uid):
  with self.db() as db:r=db.execute('SELECT version,data FROM progress WHERE user_id=?',(uid,)).fetchone()
  return {'version':r['version'],'data':json.loads(r['data'])} if r else {'version':0,'data':{}}
 def progress_put(self,uid,payload):
  version,data=payload.get('version'),payload.get('data')
  if type(version) is not int or not isinstance(data,dict) or any(k not in KEYS or not isinstance(v,str) for k,v in data.items()):raise ApiError(400,'云进度格式无效')
  encoded=json.dumps(data,ensure_ascii=False)
  if len(encoded.encode())>400000:raise ApiError(413,'云进度过大')
  with self.db() as db:
   db.execute('BEGIN IMMEDIATE');r=db.execute('SELECT version,data FROM progress WHERE user_id=?',(uid,)).fetchone();current=r['version'] if r else 0
   if current!=version:raise ApiError(409,'云进度已在其他设备更新，请先下载最新进度')
   if self.payments_enabled():self.payment.validate_progress_change(uid,json.loads(r['data']) if r else {},data)
   db.execute('INSERT OR REPLACE INTO progress VALUES(?,?,?)',(uid,current+1,encoded))
  return {'version':current+1}
 def integer(self,v,lo,hi):
  if type(v) is not int or not lo<=v<=hi:raise ApiError(400,'成绩参数无效')
  return v
 def run_finish(self,uid,rid,data,finish):
  seconds=self.integer(data.get('seconds'),0,86400)
  with self.db() as db:
   db.execute('BEGIN IMMEDIATE');r=db.execute('SELECT * FROM runs WHERE id=? AND user_id=?',(rid,uid)).fetchone()
   if not r:raise ApiError(404,'联网对局不存在')
   if finish and r['finished']:return {'accepted':True,'duplicate':True}
   if r['finished']:raise ApiError(409,'对局已结算')
   if seconds>self.now()-r['started']+5 or seconds<r['last_seconds']:raise ApiError(400,'存活时间校验失败')
   db.execute('UPDATE runs SET last_seconds=?,finished=? WHERE id=?',(seconds,2 if finish and data.get('win') is True else int(finish),rid))
   if finish:
    kills=self.integer(data.get('kills'),0,1000000);level=self.integer(data.get('level'),1,10000)
    if seconds<1 or kills>seconds*200+100:raise ApiError(400,'对局数据校验失败')
    db.execute('INSERT INTO scores VALUES(?,?,?,?,?,?) ON CONFLICT(run_id) DO UPDATE SET seconds=excluded.seconds,kills=excluded.kills,level=excluded.level,created=excluded.created',(rid,uid,seconds,kills,level,self.now()))
  return {'accepted':True}
 def payments_enabled(self):return bool(self.payment and getattr(self.payment,'authoritative_economy_ready',False))
 def fulfill(self,event):
  # Only accept authenticated provider events, never a client success flag.
  if not self.payments_enabled():raise ApiError(503,'真实支付尚未开放')
  with self.db() as db:
   db.execute('BEGIN IMMEDIATE');o=db.execute('SELECT * FROM orders WHERE id=?',(event['orderId'],)).fetchone()
   if not o or event.get('priceFen')!=o['price'] or not event.get('transactionId'):raise ApiError(400,'支付订单核验失败')
   if o['status']=='fulfilled':return
   sku=next(x for x in CATALOG if x['id']==o['sku']);r=db.execute('SELECT * FROM progress WHERE user_id=?',(o['user_id'],)).fetchone();data=json.loads(r['data']) if r else {}
   if sku['currency']=='coins':data['zaoba_coins_v1']=str(max(0,int(data.get('zaoba_coins_v1','0')))+sku['amount'])
   else:
    meta=json.loads(data.get('zaoba_meta_v3','{}'));meta['credit']=max(0,int(meta.get('credit',0)))+sku['amount'];data['zaoba_meta_v3']=json.dumps(meta)
   db.execute('INSERT OR REPLACE INTO progress VALUES(?,?,?)',(o['user_id'],(r['version'] if r else 0)+1,json.dumps(data)))
   db.execute("UPDATE orders SET status='fulfilled',transaction_id=? WHERE id=?",(event['transactionId'],o['id']))
 def handle(self,method,path,data=None,token='',ip='local',raw=b'',headers=None):
  data=data or {};self.rate('api:'+ip,300,60)
  if method=='GET' and path=='/health':return {'ok':True}
  if method=='GET' and path=='/v1/catalog':return {'paymentsEnabled':self.payments_enabled(),'items':CATALOG}
  if method=='GET' and path=='/v1/leaderboard':
   with self.db() as db:rows=db.execute('''SELECT * FROM (SELECT u.nickname,s.*,ROW_NUMBER() OVER(PARTITION BY s.user_id ORDER BY s.seconds DESC,s.kills DESC,s.created ASC) pos FROM scores s JOIN users u ON u.id=s.user_id) WHERE pos=1 ORDER BY seconds DESC,kills DESC,created ASC LIMIT 100''').fetchall()
   return {'rows':[{'nickname':r['nickname'],'seconds':r['seconds'],'kills':r['kills'],'date':datetime.fromtimestamp(r['created'],timezone.utc).strftime('%Y-%m-%d')} for r in rows]}
  if method=='POST' and path=='/v1/auth/platform':
   self.rate('login:'+ip,20,60);p=data.get('provider');return self.identity_login(p,self.verify_identity(p,data.get('code')))
  if method=='POST' and path=='/v1/auth/sms':return self.request_sms(data.get('phone'),ip)
  if method=='POST' and path=='/v1/auth/phone':
   self.rate('otp-login:'+ip,20,60);return self.identity_login('phone',self.verify_phone(data.get('phone'),data.get('code')))
  if method=='POST' and path=='/v1/payments/callback':
   if not self.payments_enabled():raise ApiError(503,'真实支付尚未开放')
   event=self.payment.verify_callback(raw,headers or {});self.fulfill(event);return self.payment.callback_ack()
  uid=self.auth(token)
  if path=='/v1/account' and method=='GET':return {'user':self.public_user(uid)}
  if path=='/v1/account' and method=='PATCH':
   nickname=data.get('nickname','')
   if not isinstance(nickname,str) or not re.fullmatch(r'[\w\u4e00-\u9fff -]{1,16}',nickname):raise ApiError(400,'昵称请使用1至16位汉字、字母或数字')
   with self.db() as db:db.execute('UPDATE users SET nickname=? WHERE id=?',(nickname,uid))
   return {'user':self.public_user(uid)}
  if path=='/v1/auth/logout' and method=='POST':
   with self.db() as db:db.execute('DELETE FROM sessions WHERE token_hash=?',(hashlib.sha256(token.encode()).hexdigest(),))
   return {'ok':True}
  if path=='/v1/account/link' and method=='POST':return self.identity_login(data.get('provider'),self.verify_identity(data.get('provider'),data.get('code')),uid)
  if path=='/v1/account/link-phone' and method=='POST':return self.identity_login('phone',self.verify_phone(data.get('phone'),data.get('code')),uid)
  if path=='/v1/progress' and method=='GET':return self.progress_get(uid)
  if path=='/v1/progress' and method=='PUT':return self.progress_put(uid,data)
  if path=='/v1/runs' and method=='POST':
   if data.get('mode')!='normal':raise ApiError(400,'测试模式不能上榜')
   self.rate('start:'+uid,10,60);rid=secrets.token_hex(24)
   with self.db() as db:db.execute('INSERT INTO runs(id,user_id,started) VALUES(?,?,?)',(rid,uid,self.now()))
   return {'id':rid}
  run_status=re.fullmatch(r'/v1/runs/([a-f0-9]{48})',path)
  if run_status and method=='GET':
   with self.db() as db:r=db.execute('SELECT finished,last_seconds FROM runs WHERE id=? AND user_id=?',(run_status[1],uid)).fetchone()
   if not r:raise ApiError(404,'对局不存在')
   return dict(r)
  continued=re.fullmatch(r'/v1/runs/([a-f0-9]{48})/continue',path)
  if continued and method=='POST':
   with self.db() as db:
    db.execute('BEGIN IMMEDIATE');r=db.execute('SELECT * FROM runs WHERE id=? AND user_id=?',(continued[1],uid)).fetchone()
    if not r:raise ApiError(404,'对局不存在')
    if r['finished']!=2:raise ApiError(409,'只有胜利对局可以继续无尽')
    db.execute('UPDATE runs SET finished=0 WHERE id=?',(continued[1],))
   return {'continued':True}
  m=re.fullmatch(r'/v1/runs/([a-f0-9]{48})/(heartbeat|finish)',path)
  if m and method=='POST':return self.run_finish(uid,m[1],data,m[2]=='finish')
  if path=='/v1/orders' and method=='GET':
   with self.db() as db:rows=db.execute('SELECT id as orderId,status,sku FROM orders WHERE user_id=? ORDER BY created DESC LIMIT 10',(uid,)).fetchall()
   return {'orders':[dict(r) for r in rows]}
  if path=='/v1/orders' and method=='POST':
   if not self.payments_enabled():raise ApiError(503,'充值尚未开放，未产生订单或扣款')
   sku=next((x for x in CATALOG if x['id']==data.get('sku')),None)
   if not sku:raise ApiError(400,'商品不存在')
   oid=secrets.token_hex(16)
   with self.db() as db:db.execute('INSERT INTO orders VALUES(?,?,?,?,?,?,NULL)',(oid,uid,sku['id'],sku['priceFen'],'pending',self.now()))
   payment=self.payment.create_order(uid,oid,sku);return {'orderId':oid,'payment':payment}
  m=re.fullmatch(r'/v1/orders/([a-f0-9]{32})',path)
  if m and method=='GET':
   with self.db() as db:o=db.execute('SELECT * FROM orders WHERE id=? AND user_id=?',(m[1],uid)).fetchone()
   if not o:raise ApiError(404,'订单不存在')
   if self.payments_enabled() and o['status']=='pending':
    event=self.payment.query_order(o['id'])
    if event:self.fulfill(event);return {'orderId':o['id'],'status':'fulfilled'}
   return {'orderId':o['id'],'status':o['status']}
  raise ApiError(404,'接口不存在')

class Handler(BaseHTTPRequestHandler):
 server_version='EarlyClassAPI/1.0'
 def log_message(self,*args):pass
 def origin_ok(self):return not self.headers.get('Origin') or self.headers['Origin'] in self.server.allowed_origins
 def write_json(self,status,data):
  body=json.dumps(data,ensure_ascii=False).encode();self.send_response(status);origin=self.headers.get('Origin')
  if origin and origin in self.server.allowed_origins:self.send_header('Access-Control-Allow-Origin',origin);self.send_header('Vary','Origin')
  self.send_header('Content-Type','application/json; charset=utf-8');self.send_header('Content-Length',str(len(body)));self.send_header('Cache-Control','no-store');self.send_header('X-Content-Type-Options','nosniff');self.end_headers();self.wfile.write(body)
 def do_OPTIONS(self):
  if not self.origin_ok():return self.write_json(403,{'error':'来源未允许'})
  self.send_response(204);self.send_header('Access-Control-Allow-Origin',self.headers.get('Origin',''));self.send_header('Access-Control-Allow-Headers','Authorization, Content-Type');self.send_header('Access-Control-Allow-Methods','GET, POST, PUT, PATCH, OPTIONS');self.end_headers()
 def dispatch(self):
  try:
   if not self.origin_ok():raise ApiError(403,'来源未允许')
   size=int(self.headers.get('Content-Length','0'))
   if size<0 or size>450000:raise ApiError(413,'请求过大')
   raw=self.rfile.read(size);data=json.loads(raw) if raw else {}
   if not isinstance(data,dict):raise ApiError(400,'请求格式错误')
   token=self.headers.get('Authorization','').removeprefix('Bearer ')
   d=self.server.service.handle(self.command,urlsplit(self.path).path,data,token,self.client_address[0],raw,dict(self.headers));self.write_json(200,d)
  except ApiError as e:self.write_json(e.status,{'error':e.message})
  except (ValueError,TypeError,KeyError):self.write_json(400,{'error':'请求格式错误'})
  except Exception:self.write_json(500,{'error':'服务器暂不可用，请稍后重试'})
 do_GET=do_POST=do_PUT=do_PATCH=dispatch

def make_server(service,host='127.0.0.1',port=8088,origins=None):
 server=ThreadingHTTPServer((host,port),Handler);server.service=service;server.allowed_origins=set(origins or ['https://luxury321654.github.io','http://127.0.0.1:8090']);return server
if __name__=='__main__':
 adapter=importlib.import_module(os.environ['PAYMENT_ADAPTER_MODULE']).Adapter() if os.getenv('PAYMENT_ADAPTER_MODULE') else None
 dbpath=Path(os.getenv('DATABASE_PATH',str(Path(__file__).parent/'data/game.sqlite3')));dbpath.parent.mkdir(parents=True,exist_ok=True)
 secret=os.getenv('SESSION_SECRET')
 if not secret:
  secretpath=dbpath.parent/'.session-secret'
  if not secretpath.exists():
   try:
    with os.fdopen(os.open(secretpath,os.O_WRONLY|os.O_CREAT|os.O_EXCL,0o600),'w') as f:f.write(secrets.token_hex(32))
   except FileExistsError:pass
  secret=secretpath.read_text().strip()
 service=Service(dbpath,payment=adapter,secret=secret)
 server=make_server(service,os.getenv('HOST','127.0.0.1'),int(os.getenv('PORT','8088')),os.getenv('ALLOWED_ORIGINS','https://luxury321654.github.io,http://127.0.0.1:8090').split(','))
 print('Early Class API ready on %s:%s; payments=%s'%(*server.server_address,service.payments_enabled()))
 try:server.serve_forever()
 except KeyboardInterrupt:pass
 finally:server.server_close()
