/* Official platform calls, with failure paths and no simulated purchase/reward. */
var Platform23={token:'',busy:false,
 sdk:function(){return typeof tt!=='undefined'?tt:null;},
 configured:function(){return !!PLATFORM_CONFIG23.apiBase;},
 request:function(path,method,data){
  if(!this.configured())return Promise.reject(Error('联网服务暂未开放，当前可使用游客模式'));
  var base=PLATFORM_CONFIG23.apiBase.replace(/\/$/,''),headers={'Content-Type':'application/json'};if(this.token)headers.Authorization='Bearer '+this.token;
  if(!/^https:\/\//.test(base)&&!/^http:\/\/(localhost|127\.0\.0\.1)(:|\/|$)/.test(base))return Promise.reject(Error('联网服务需要 HTTPS'));
  var sdk=this.sdk();if(sdk&&sdk.request)return new Promise(function(resolve,reject){sdk.request({url:base+path,method:method||'GET',header:headers,data:data,success:function(r){if(r.statusCode>=200&&r.statusCode<300)resolve(r.data);else reject(Error(r.data&&r.data.error||'请求失败'));},fail:function(){reject(Error('网络连接失败'));}});});
  return fetch(base+path,{method:method||'GET',headers:headers,body:data?JSON.stringify(data):undefined}).then(function(r){return r.json().then(function(j){if(!r.ok)throw Error(j.error||'请求失败');return j;});});
 },
 rewarded:function(){
  var sdk=this.sdk(),unit=PLATFORM_CONFIG23.reviveAdUnitId;
  if(!sdk||!sdk.createRewardedVideoAd||!unit)return Promise.reject(Error('当前环境暂不支持广告复活，可直接结算'));
  return new Promise(function(resolve,reject){
   var ad,done=false,timer=setTimeout(error,90000);function cleanup(){clearTimeout(timer);if(!ad)return;if(ad.offClose)ad.offClose(close);if(ad.offError)ad.offError(error);if(ad.destroy)ad.destroy();}
   function close(res){if(done)return;done=true;cleanup();resolve(!!res&&(typeof res.count==='number'?res.count>=1:res.isEnded===true));}
   function error(){if(done)return;done=true;cleanup();reject(Error('广告暂不可用，请重试或直接结算'));}
   try{ad=sdk.createRewardedVideoAd({adUnitId:unit});ad.onClose(close);ad.onError(error);Promise.resolve(ad.show()).catch(function(){if(done)return;Promise.resolve(ad.load()).then(function(){if(!done)return ad.show();}).catch(error);});}catch(e){error();}
  });
 },
 purchase:async function(sku){
  if(this.busy)throw Error('已有订单处理中，请稍后查询');var sdk=this.sdk();if(PROFILE8_KEY.indexOf('cheat')>=0)throw Error('畅玩版不开放真实充值，请在正式版使用');
  if(!sdk)throw Error('请在抖音小游戏内使用官方充值');if(!this.token)throw Error('请先在账号中心登录');this.busy=true;
  try{
   var order=await this.request('/v1/orders','POST',{sku:sku});
   if(!order.orderId||!order.payment||!['requestGamePayment','openAwemeCustomerService'].includes(order.payment.method))throw Error('支付配置不可用');
   var method=order.payment.method;if(typeof sdk[method]!=='function')throw Error('当前客户端不支持该支付方式');
   var paymentError=null;try{await new Promise(function(resolve,reject){sdk[method](Object.assign({},order.payment.params,{success:resolve,fail:reject}));});}catch(e){paymentError=e;}
   // Even a failed client callback may have a successful server order. Query it.
   for(var i=0;i<20;i++){
    var status=await this.request('/v1/orders/'+encodeURIComponent(order.orderId));
    if(status.status==='fulfilled'){if(typeof Cloud23!=='undefined')await Cloud23.pull(true);return true;}
    if(status.status==='cancelled'||status.status==='failed')throw Error('订单未支付，未发放资源');
    if(paymentError&&i>=1)throw Error('支付未确认，可稍后在订单记录查询');
    await new Promise(function(resolve){setTimeout(resolve,3000);});
   }
   throw Error('订单处理中，请稍后刷新订单；请勿重复充值');
  }finally{this.busy=false;}
 }
};
var DEATH23=null;
var endBase23=endGame;endGame=function(win,title){
 if(!win&&G.player.hp<=0&&!G.adRevived23&&G.state!=='revive23'&&!['over','ending','win'].includes(G.state)){
  G.state='revive23';G.player.hp=0;joyEnd();keys.clear();G.hitstop=0;
  DEATH23={run:G,title:title,busy:false};$('revive23').classList.remove('hidden');$('reviveStatus23').textContent='每局一次 · 看完广告后满血复活、清屏、无敌 5 秒';$('watchRevive23').disabled=false;$('settleDeath23').disabled=false;$('watchRevive23').focus();
  // Never restore the pre-death checkpoint to bypass this decision.
  try{localStorage.removeItem(SAVE9);}catch(ignore){}return;
 }
 return endBase23(win,title);
};
async function watchRevive23(){
 var ctx=DEATH23;if(!ctx||ctx.busy||G!==ctx.run||G.state!=='revive23')return;
 ctx.busy=true;$('watchRevive23').disabled=true;$('settleDeath23').disabled=true;$('reviveStatus23').textContent='正在打开广告…';
 try{
  var complete=await Platform23.rewarded();if(DEATH23!==ctx||G!==ctx.run||G.state!=='revive23')return;
  if(!complete){$('reviveStatus23').textContent='广告未完整观看，尚未消耗复活机会';return;}
  G.adRevived23=true;G.player.hp=G.player.maxHp;G.player.invuln=5;G.player.hurtT=0;G.hurt=0;G.hitstop=0;clearReviveScreen23();
  var tally=G.report8Tallies||(G.report8Tallies={});tally.revives=(tally.revives||0)+1;
  $('revive23').classList.add('hidden');DEATH23=null;G.state='playing';saveCheckpoint9();banner('复活成功 · 清屏 · 无敌 5 秒','#b3fff0');
 }catch(e){if(DEATH23===ctx)$('reviveStatus23').textContent=e.message;}
 finally{if(DEATH23===ctx){ctx.busy=false;$('watchRevive23').disabled=false;$('settleDeath23').disabled=false;}}
}
function openRecharge23(){
 closePanels();$('recharge23').classList.remove('hidden');$('rechargeStatus23').textContent=PROFILE8_KEY.indexOf('cheat')>=0?'畅玩版资源无限，不开放真实充值。':Platform23.configured()?'正在获取官方商品…':'充值尚未开放，金币和学分也可通过游玩获取。';
 $('rechargePacks23').innerHTML='<div class="pack23"><b>金币补充</b><p>可选不同金币数量</p><small>暂未上架</small></div><div class="pack23"><b>学分补充</b><p>可用于角色培养、永久天赋</p><small>暂未上架</small></div>';
 if(!Platform23.configured())return;
 Platform23.request('/v1/catalog').then(function(d){
  $('rechargePacks23').replaceChildren();(d.items||[]).forEach(function(item){var b=document.createElement('button');b.className='pack23';b.type='button';var title=document.createElement('b'),price=document.createElement('small');title.textContent=item.amount.toLocaleString()+(item.currency==='coins'?' 金币':' 学分');price.textContent='¥ '+(item.priceFen/100).toFixed(2);b.append(title,price);b.disabled=!d.paymentsEnabled||PROFILE8_KEY.indexOf('cheat')>=0;b.onclick=async function(){if(!confirm('通过抖音官方支付充值 '+title.textContent+'，金额 '+price.textContent+'？'))return;b.disabled=true;try{await Platform23.purchase(item.id);$('rechargeStatus23').textContent='订单已确认，资源已同步';}catch(e){$('rechargeStatus23').textContent=e.message;}finally{b.disabled=false;}};$('rechargePacks23').appendChild(b);});$('rechargeStatus23').textContent=d.paymentsEnabled?'选择商品，付款前会再次确认。':'充值尚未开放，当前仅展示商品。';
 }).catch(function(e){$('rechargeStatus23').textContent=e.message;});
}
function installPlatformUI23(){
 var host=document.createElement('div');host.innerHTML='<div id="reviveGuard23" class="hidden" aria-live="polite"></div><div id="revive23" class="overlay hidden commerceOverlay23" role="dialog" aria-modal="true" aria-labelledby="reviveTitle23"><article class="commercePaper23"><small>补考机会 · 每局一次</small><h2 id="reviveTitle23">还差一点，继续挑战？</h2><p class="revivePerks23">满血复活 · 全屏净化<br><b>5 秒无敌保护</b></p><p id="reviveStatus23" role="status"></p><button id="watchRevive23" class="btn green">看广告复活</button><button id="settleDeath23" class="btn ghost">不复活，直接结算</button></article></div><div id="recharge23" class="overlay hidden commerceOverlay23" role="dialog" aria-modal="true" aria-labelledby="rechargeTitle23"><article class="commercePaper23"><small>校园资源中心</small><h2 id="rechargeTitle23">金币 / 学分充值</h2><div id="rechargePacks23"></div><p id="rechargeStatus23" role="status"></p><button id="ordersRefresh23" class="btn ghost">查询最近订单</button><button id="rechargeAccount23" class="btn ghost">登录 / 绑定账号</button><button id="rechargeClose23" class="btn">返回</button></article></div>';
 document.body.appendChild(host);SUB_PANELS.push('recharge23');$('watchRevive23').onclick=watchRevive23;
 $('settleDeath23').onclick=function(){var d=DEATH23;if(!d||d.busy)return;$('revive23').classList.add('hidden');DEATH23=null;endBase23(false,d.title);};
 $('rechargeClose23').onclick=closePanels;$('rechargeAccount23').onclick=function(){openAccount23();};
 $('ordersRefresh23').onclick=async function(){try{if(!Platform23.token)throw Error('请先登录账号');var d=await Platform23.request('/v1/orders');$('rechargeStatus23').textContent=(d.orders||[]).map(function(o){return o.orderId+' · '+o.status;}).join('；')||'暂无充值订单';}catch(e){$('rechargeStatus23').textContent=e.message;}};
}
