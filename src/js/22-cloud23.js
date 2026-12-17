/* Account and cloud UI. Guest progress remains local; cloud uses one internal user ID. */
var CLOUD_KEYS23=['zaoba_meta_v3','zaoba_stats_v1','zaoba_coins_v1','zaoba_checkin_v1','zaoba_owned_skills_v1','zaoba_skill_ver','zaoba_bless_owned_v1','zaoba_campus_v8','zaoba_quest_v1','zaoba_ach_v1','zaoba_chest_v1','zaoba_daily_v1','zaoba_owned_chars_v1','zaoba_skin_v1','zaoba_owned_skins_v1','zaoba_char','zaoba_term_v8','zaoba_lessons_v9','zaoba_report_titles_v8','zaoba_best','zaoba_campus_v8_tutorial23'];
var Cloud23={user:null,version:0,syncEnabled:false,saving:false,
 normal:function(){return PROFILE8_KEY.indexOf('cheat')<0;},
 collect:function(){var data={};CLOUD_KEYS23.forEach(function(k){var v=localStorage.getItem(k);if(v!=null)data[k]=v;});return data;},
 accept:async function(d){
  Platform23.token=d.token;this.user=d.user;this.syncEnabled=false;this.version=0;localStorage.setItem('zaoba_account23_session',JSON.stringify({token:d.token,user:d.user}));
  var cloud=await Platform23.request('/v1/progress');this.version=cloud.version;
  if(this.normal()&&!cloud.version){await this.push(true);$('accountStatus23').textContent='已登录，本机进度已建立云端备份';}
  else $('accountStatus23').textContent=this.normal()?'已登录，云进度版本 '+cloud.version+'。选择下载云进度或上传本机进度。':'已登录。畅玩版只查看全服榜，云养成与充值请使用普通版。';
  renderAccount23();
 },
 login:async function(provider,bind){
  var sdk=provider==='douyin'?Platform23.sdk():typeof wx!=='undefined'?wx:null;
  if(!sdk||!sdk.login)throw Error(provider==='douyin'?'请在抖音小游戏中使用抖音登录':'请在微信小游戏中使用微信登录');
  var result=await new Promise(function(resolve,reject){sdk.login({force:true,success:resolve,fail:reject});});if(!result.code)throw Error('未取得平台登录凭证');
  var data=await Platform23.request(bind?'/v1/account/link':'/v1/auth/platform','POST',{provider:provider,code:result.code});
  if(bind){this.user=data.user;localStorage.setItem('zaoba_account23_session',JSON.stringify({token:Platform23.token,user:this.user}));renderAccount23();$('accountStatus23').textContent='已绑定，今后此登录方式使用同一账号进度';}else await this.accept(data);
 },
 push:async function(force){
  if(!this.user||!this.normal()||(!this.syncEnabled&&!force)||this.saving)return;
  this.saving=true;try{flushQuests10();saveCampus8();saveCoins();saveMeta();var d=await Platform23.request('/v1/progress','PUT',{version:this.version,data:this.collect()});this.version=d.version;this.syncEnabled=true;return d;}finally{this.saving=false;}
 },
 pull:async function(confirmed){
  if(!this.normal())throw Error('畅玩版不覆盖正式云进度');if(!this.user)throw Error('请先登录');
  var cloud=await Platform23.request('/v1/progress');if(!cloud.version)throw Error('暂时没有云端进度');
  if(!confirmed&&!confirm('使用云端进度并重新载入游戏？当前本机进度会先备份，不会把两份金币叠加。'))return;
  var backup=this.collect();localStorage.setItem('zaoba_local_backup23',JSON.stringify(backup));try{CLOUD_KEYS23.forEach(function(k){if(cloud.data[k]!=null)localStorage.setItem(k,cloud.data[k]);else localStorage.removeItem(k);});}catch(e){CLOUD_KEYS23.forEach(function(k){if(backup[k]!=null)localStorage.setItem(k,backup[k]);else localStorage.removeItem(k);});throw Error('本机存储空间不足，未切换云进度');}
  localStorage.setItem('zaoba_cloud_selected23',this.user.id);location.reload();
 }
};
function renderAccount23(){
 if(!$('accountWho23'))return;var u=Cloud23.user;$('accountWho23').textContent=u?'校园账号 '+u.id.slice(0,8)+' · '+u.nickname:'游客 · 进度保存在本机';$('accountLinks23').textContent=u?'已绑定：'+(u.providers||[]).map(function(p){return {douyin:'抖音',wechat:'微信',phone:'手机号'}[p]||p;}).join(' / '):'登录后可绑定其他方式，共享同一份进度。';
 $('accountCloudActions23').hidden=!u;$('accountLoginActions23').querySelectorAll('button[data-auth23]').forEach(function(b){b.textContent=(u?'绑定':'登录')+{douyin:'抖音',wechat:'微信'}[b.dataset.auth23];});
}
function openAccount23(){closePanels();$('account23').classList.remove('hidden');renderAccount23();if(!Platform23.configured())$('accountStatus23').textContent='账号服务暂未开放，当前可使用游客模式游玩。';}
async function openGlobalRank23(){
 closePanels();$('globalRank23').classList.remove('hidden');$('globalRankRows23').replaceChildren();$('globalRankStatus23').textContent='正在加载全服存活榜…';
 try{var d=await Platform23.request('/v1/leaderboard');$('globalRankStatus23').textContent=d.rows.length?'前100名 · 按最终存活时长排序 · 每人保留最好成绩':'全服暂时没有成绩，来留下第一条记录。';d.rows.forEach(function(r,i){var row=document.createElement('div');row.className='cloudRow23';var left=document.createElement('div'),name=document.createElement('b'),info=document.createElement('small'),time=document.createElement('strong');name.textContent=(i+1)+' · '+r.nickname;info.textContent='击杀 '+r.kills+' · '+r.date;time.textContent=fmtTime(r.seconds);left.append(name,info);row.append(left,time);$('globalRankRows23').appendChild(row);});}
 catch(e){$('globalRankStatus23').textContent=e.message+'。可先查看本机历史。';}
}
function installCloud23(){
 var host=document.createElement('div');host.innerHTML='<div id="account23" class="overlay hidden commerceOverlay23" role="dialog" aria-modal="true" aria-labelledby="accountTitle23"><article class="commercePaper23"><small>同一账号 · 多端进度</small><h2 id="accountTitle23">登录与账号绑定</h2><b id="accountWho23"></b><p id="accountLinks23"></p><div id="accountLoginActions23"><button class="btn" data-auth23="douyin">登录抖音</button><button class="btn" data-auth23="wechat">登录微信</button></div><div class="accountFields23"><input id="phone23" type="tel" inputmode="numeric" maxlength="11" autocomplete="tel-national" placeholder="手机号" aria-label="手机号"><button class="btn ghost" id="sendOtp23">发送验证码</button><input id="otp23" inputmode="numeric" maxlength="6" autocomplete="one-time-code" placeholder="短信验证码" aria-label="短信验证码"><button class="btn" id="phoneLogin23">手机号登录 / 绑定</button></div><div id="accountCloudActions23" hidden><input id="nickname23" maxlength="16" placeholder="排行榜昵称" aria-label="排行榜昵称"><button class="btn ghost" id="setNickname23">设置排行榜昵称</button><button class="btn" id="cloudPull23">下载云进度</button><button class="btn ghost" id="cloudPush23">上传本机进度</button><button class="btn ghost" id="accountLogout23">退出账号</button></div><p class="accountWarning23">先登录原账号，再绑定新方式。若新方式已有独立账号，不自动合并或叠加资源。</p><p id="accountStatus23" role="status"></p><button class="btn" id="accountBack23">返回</button></article></div><div id="globalRank23" class="overlay hidden commerceOverlay23" role="dialog" aria-modal="true" aria-labelledby="globalRankTitle23"><article class="commercePaper23"><small>全服公开 · 最终存活时间</small><h2 id="globalRankTitle23">校园存活排行榜</h2><p>普通版联网对局可上榜；畅玩与无敌测试记录不上榜。</p><p id="globalRankStatus23" role="status"></p><div id="globalRankRows23"></div><button class="btn ghost" id="globalRefresh23">刷新全服榜</button><button class="btn ghost" id="localRank23">查看本机历史</button><button class="btn" id="globalBack23">返回</button></article></div>';
 document.body.appendChild(host);SUB_PANELS.push('account23','globalRank23');if(!Cloud23.normal()&&/^https?:$/.test(location.protocol)){var normal=document.createElement('a');normal.className='btn';normal.href='./normal/zaoba-survivors.html';normal.textContent='进入普通版 · 正式进度与排行';document.querySelector('#globalRank23 article').appendChild(normal);}
 var nav=document.querySelector('#titleView .ec-nav'),rank=document.createElement('button');rank.id='globalRankOpen23';rank.type='button';rank.innerHTML='<span>'+ecPic('trophy')+'</span><b>排行榜</b><small>全服存活榜</small>';rank.onclick=openGlobalRank23;nav.insertBefore(rank,$('ecMore'));
 var account=document.createElement('button');account.type='button';account.id='accountOpen23';account.innerHTML='<i>'+ecPic('codex')+'</i><b>登录 / 绑定账号</b><small>抖音 · 微信 · 手机号</small>';account.onclick=openAccount23;document.querySelector('#ecMoreSet .ec-dirgrid').prepend(account);
 $('accountBack23').onclick=closePanels;$('globalBack23').onclick=closePanels;$('globalRefresh23').onclick=openGlobalRank23;$('localRank23').onclick=function(){openPanel('rankPanel');switchRankTab('rank');};
 function guard(fn){return async function(){this.disabled=true;try{await fn.call(this);}catch(e){$('accountStatus23').textContent=e.message||'请求失败，请重试';}finally{this.disabled=false;}};}
 document.querySelectorAll('[data-auth23]').forEach(function(b){b.onclick=guard(function(){return Cloud23.login(b.dataset.auth23,!!Cloud23.user);});});
 $('sendOtp23').onclick=guard(async function(){var phone=$('phone23').value.trim();if(!/^1[3-9]\d{9}$/.test(phone))throw Error('请输入有效的11位手机号');await Platform23.request('/v1/auth/sms','POST',{phone:phone});$('accountStatus23').textContent='验证码已发送，5分钟内有效';});
 $('phoneLogin23').onclick=guard(async function(){var result=await Platform23.request(Cloud23.user?'/v1/account/link-phone':'/v1/auth/phone','POST',{phone:$('phone23').value.trim(),code:$('otp23').value.trim()});$('otp23').value='';if(Cloud23.user){Cloud23.user=result.user;renderAccount23();$('accountStatus23').textContent='手机号绑定成功，三种登录可共用这个账号';}else await Cloud23.accept(result);});
 $('cloudPush23').onclick=guard(async function(){if(!Cloud23.normal())throw Error('畅玩版不上传正式云进度');if(!confirm('用当前本机进度更新云端备份？请确认这是你要保留的进度。'))return;await Cloud23.push(true);$('accountStatus23').textContent='云进度已保存，版本 '+Cloud23.version;});
 $('cloudPull23').onclick=guard(function(){return Cloud23.pull(false);});
 $('setNickname23').onclick=guard(async function(){var d=await Platform23.request('/v1/account','PATCH',{nickname:$('nickname23').value.trim()});Cloud23.user=d.user;renderAccount23();$('accountStatus23').textContent='昵称已更新';});
 $('accountLogout23').onclick=guard(async function(){await Platform23.request('/v1/auth/logout','POST',{});Platform23.token='';Cloud23.user=null;Cloud23.syncEnabled=false;localStorage.removeItem('zaoba_account23_session');renderAccount23();$('accountStatus23').textContent='已退出，当前设备进度保留为本机记录';});
 try{var saved=JSON.parse(localStorage.getItem('zaoba_account23_session')||'null');if(saved&&saved.token){Platform23.token=saved.token;Cloud23.user=saved.user;if(Platform23.configured())Platform23.request('/v1/account').then(async function(d){Cloud23.user=d.user;var state=await Platform23.request('/v1/progress');Cloud23.version=state.version;Cloud23.syncEnabled=Cloud23.normal()&&localStorage.getItem('zaoba_cloud_selected23')===d.user.id;renderAccount23();}).catch(function(){Platform23.token='';Cloud23.user=null;Cloud23.syncEnabled=false;localStorage.removeItem('zaoba_account23_session');});}}catch(ignore){}
}
var cloudUpdateBase23=update;update=function(dt){cloudUpdateBase23(dt);if(!Platform23.configured()||!Cloud23.user||!Cloud23.normal()||G.state!=='playing')return;
 var run=G;if(!run.cloudRequested23){run.cloudRequested23=true;Platform23.request('/v1/runs','POST',{mode:'normal'}).then(function(d){if(G===run){run.cloudTicket23=d.id;run.cloudNext23=G.time+15;}}).catch(function(){run.cloudError23=true;});}
 if(!run.cloudContinuing23&&run.cloudTicket23&&run.time>=(run.cloudNext23||0)){run.cloudNext23=run.time+15;Platform23.request('/v1/runs/'+run.cloudTicket23+'/heartbeat','POST',{seconds:Math.floor(run.time)}).catch(function(){run.cloudError23=true;});}
};
function submitCloudScore23(run,win){
 var wait=run.cloudContinuePromise23;run.cloudSubmitPromise23=Promise.resolve(wait).then(function(){
  if(!run.cloudTicket23||run.cloudSubmitted23)return;run.cloudSubmitted23=true;
  return Platform23.request('/v1/runs/'+run.cloudTicket23+'/finish','POST',{seconds:Math.floor(run.time),kills:run.kills,level:run.level,win:!!win}).then(function(){toast('最终存活时间已提交全服榜','trophy');}).catch(function(e){run.cloudSubmitted23=false;throw e;});
 }).catch(function(e){toast('全服成绩未提交：'+e.message,'trophy');});
}
var cloudFinishBase23=finishGame;finishGame=function(win,title){cloudFinishBase23(win,title);var run=G;
 if(Platform23.configured()&&Cloud23.user&&Cloud23.normal()){
  submitCloudScore23(run,win);
  Cloud23.push(false).catch(function(e){toast('云进度未同步：'+e.message,'save');});
 }
};
var cloudEndlessBase23=continueEndless;continueEndless=function(){
 var run=G,previous=run.cloudSubmitPromise23;cloudEndlessBase23();
 if(!run.cloudTicket23||!Cloud23.normal()||!Platform23.token)return;
 run.cloudContinuing23=true;run.cloudContinuePromise23=Promise.resolve(previous).then(function(){return Platform23.request('/v1/runs/'+run.cloudTicket23+'/continue','POST',{});}).then(function(){run.cloudSubmitted23=false;run.cloudContinuing23=false;run.cloudNext23=run.time+15;if(G===run)saveCheckpoint9();}).catch(function(e){run.cloudTicket23=null;run.cloudContinuing23=false;toast('无尽模式可继续游玩，本次全服续榜失败：'+e.message,'trophy');});
};

var cloudRestoreBase23=restoreCheckpoint9;restoreCheckpoint9=function(){cloudRestoreBase23();var run=G;if(!run||!run.cloudTicket23||!Platform23.token||!Cloud23.normal())return;run.cloudContinuing23=true;run.cloudContinuePromise23=Platform23.request('/v1/runs/'+run.cloudTicket23).then(function(s){if(s.finished===2&&run.endless)return Platform23.request('/v1/runs/'+run.cloudTicket23+'/continue','POST',{});if(s.finished!==0)throw Error('已结算的联网对局不可重复上传');}).then(function(){run.cloudSubmitted23=false;run.cloudContinuing23=false;}).catch(function(){run.cloudTicket23=null;run.cloudContinuing23=false;});};
