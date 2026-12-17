# 本地启动与正式接入

启动：Python 3.12+，执行 `python server/app.py`。默认仅监听 127.0.0.1:8088，SQLite 位于 server/data/game.sqlite3。无需 pip 安装。公网部署请放在 HTTPS 反向代理后并持久化、备份数据库。

网页默认 apiBase 为空，不产生登录、支付或全服数据。部署后在 src/js/platform-config23.js 设置 apiBase=https://你的API域名、reviveAdUnitId=真实激励视频广告位，再构建。抖音/微信小游戏的浏览器接口移植仍需单独完成；本包仍是 HTML5 网页，不是可直接提审的小游戏工程。

环境变量（只放服务器，不上传仓库）：
- SESSION_SECRET：至少32字节随机密钥，正式环境固定保存。本地未设置时会在数据库目录生成并保存 .session-secret，需与数据库一同安全备份。手机号在库内用此密钥做HMAC；更换会影响手机号账号映射。
- DOUYIN_APP_ID / DOUYIN_APP_SECRET：抖音小游戏应用凭证。
- WECHAT_APP_ID / WECHAT_APP_SECRET：微信小游戏应用凭证。
- SMS_WEBHOOK_URL / SMS_WEBHOOK_TOKEN：你自己的HTTPS短信发送网关。服务端 POST {phone,code,expiresSeconds:300}，Bearer鉴权；网关只在实际发送成功后返回 {accepted:true}。不把验证码发给客户端或打印日志。
- ALLOWED_ORIGINS：逗号分隔的网页来源。默认允许 https://luxury321654.github.io 与本地8090端口。
- HOST / PORT / DATABASE_PATH：监听与数据库路径；默认127.0.0.1:8088。

账号与同步：
- 三种方式均通过服务端核实身份。平台code由官方code2Session校验；手机号用一次性验证码，5分钟过期、最多5次尝试、发送频率限制。
- 先登录原账号，再绑定新的方式。跨平台openid/unionid不直接比较；昵称相同不合并。另一方式已有独立账号时返回409，不覆盖两边进度。
- 云存档采用版本号乐观锁；另一设备已更新时拒绝旧版覆盖。下载前保存本机备份 zaoba_local_backup23。不叠加两份金币/装备。
- 当前云存档是普通版养成备份。畅玩版不上传正式养成与排行榜。
- 对局结算时自动同步已选定云端账号的进度。未选择同步来源时需玩家明确上传/下载。

排行榜：
- GET /v1/leaderboard 公开，前100名，每个账号只保留最好一次，按最终seconds排序；没有固定三分钟截断。
- 普通版登录后启动对局取得服务端票据，15模拟秒心跳，结算提交。服务器检查票据归属、重复结算、非负整数、耗时上限与服务器墙钟，不信任客户端昵称。
- 这是基础校验的公开试玩榜，不是完整防作弊方案。客户端仍是开放源码；正式赛事、发奖前应增加服务端回放/状态校验、内容审核与作弊处置。

支付：
- 金币/学分充值界面、官方SDK调用、订单轮询、查询入口已做；默认真实支付关闭。商品6元/30元仅为服务器示例目录，未向平台正式配置。未接入不创建可支付订单、不发资源、不扣款。
- 平台回调success不作为到账依据；只查询服务端已核实订单，并下载更新后的云进度。异常回调仍会查询是否已支付。
- `PAYMENT_ADAPTER_MODULE`可加载你的正式支付适配器。server/payment_adapter.py 是接口契约，默认所有支付失败关闭。需要平台支付权限、官方签名/验签、回查、退款、到账核验，并完成服务端经济账本校验；本包没有可直接收款的真实商户实现。
- 不可只把 authoritative_economy_ready 改True就上线收费：客户端当前本机消费尚未改为服务端逐笔授权，该标志只能在服务端经济规则与客户端消费API接完并验收后打开。

广告：
- 使用 tt.createRewardedVideoAd，onClose优先校验count，否则isEnded===true。失败、取消、提前关闭不复活，不消耗次数。无广告位或浏览器环境明确提示尚未接入，不模拟观看。
- 每局一次广告复活，满血、5秒无敌、清掉敌人/敌弹/危险区。清屏不计击杀、不发装备。首领以原血量暂离，5秒后从场外重新入场，避免绕过首领目标。

测试：`python -m unittest discover -s server -p "test_*.py"`。测试用独立临时数据库与注入的身份/SMS/支付替身；没有测试账号HTTP入口，也不会向真实手机号发短信。

官方参考：
- https://developer.open-douyin.com/docs/resource/zh-CN/mini-game/develop/server/log-in/code-2-session
- https://partner.open-douyin.com/docs/resource/zh-CN/mini-game/develop/guide/open-ability/payment/access-process
- https://partner.open-douyin.com/docs/resource/zh-CN/mini-game/develop/api/javascript-api/ads/rewarded-video-ad/rewarded-video-ad-on-close
