早八割草 / EARLY CLASS v7.1.0
====================================

首页「本局加成」可选课程、已解锁的下局祝福和查看永久天赋。祝福购买时付款，可在开局前退回。
射程配置在 src/js/06-abilities.js 的 stats(L) 与 REACTIONS。flight.js 负责行程、截断、命中和回收，bonus.js 负责加成与技能预览。回旋尺 range 为单程配置，weaponStats 转为 turn 和往返总程 range。

马上玩
1. 解压完整目录。用 Chrome 或 Edge 打开 index.html，或直接打开 zaoba-survivors.html。
2. 点击「开始上课」直接开局。默认 3 分钟。换角色点左侧角色卡，换地图或课程点右侧地图卡。两项选择会记住。
3. 电脑用 WASD / 方向键移动；手机在画面上拖动。自动攻击，靠近绿色晶体升级。选卡时战斗暂停，轻点任意一张卡，或按 1 / 2 / 3。P、Esc 或右上角按钮暂停。
4. 「知识笔」达到 5 级并拥有 3 级「学霸笔记」，就能在升级时进化成「学霸激光」。武器达到 16 级后仍可超限。
5. 撑到下课铃后，可再来一局、继续无尽，或保存 900 × 1200 的 PNG 战绩卡。每日挑战在「每日」里；天赋、祝福、成就、战绩、存档及《外卖侠》入口在「更多」。
6. Windows 双击打开即可游玩；手机若在聊天软件中无法运行附件，请在浏览器中打开部署后的静态页面。游戏本体不需要服务端或第三方账号。

旧存档
继续沿用 v6 / v7 的 zaoba_* 本地存档键。浏览器、来源、文件路径或隐私模式变化都可能隔离本地存档，网页存档不能自动跨设备同步。建议先用旧版导出 JSON，再从新版「更多 → 存档管理」导入。导入前会询问；请只导入自己的游戏文件。音效偏好独立保存在当前浏览器，不写入导出的文件。
排行榜仅显示当前浏览器的本地记录。清理浏览数据会清除进度，请先导出。

目录
index.html                  首页入口；保留原有链接，直接进入游戏，不经过第二个大厅
zaoba-survivors.html        可直接运行的完整单文件，含脚本、样式、图像和字体
waimai-runner.html          原版独立小游戏，已接回本地入口
icon.png / zaoba.ico        从新版像素角色导出的图标
*.webmanifest               静态站点配置
src/game.template.html      页面结构、资源与脚本引用顺序
src/css/01-base.css         沿用的基础样式和字体
src/css/02-game-ui.css      新版视觉、首页、卡片、各面板及手机适配
src/js/01—03                运行基础、图标、角色与怪物像素素材
src/js/04-home.js           首页交互、装备同步和触控
src/js/05—07                角色、地图、课程、技能、天赋与局内数据
src/js/08-draft.js          升级抽选、属性预览、队列与防重复选择
src/js/09—10                奖励结算、战绩卡绘制与本机下载
src/js/11—13                战斗与更新、场景渲染、界面与输入
src/media/                  主视觉 WebP 与沿用的 Fusion Pixel 字体子集（OFL-1.1）
src/vendor/                 沿用的 canvas-confetti 本地库（MIT）
tests/                      可选浏览器回归脚本及实测记录，游玩不需要安装这些依赖
preview/                    浏览器实截，非界面设计稿

编辑与打包
不需要 Node.js、npm 或联网构建。用 UTF-8 编辑 src，再在解压后的根目录运行（Python 3.9+）：
    py -3 src/build.py
只检查源码与单文件是否一致，不改文件：
    py -3 src/build.py --check
macOS / Linux 将 py -3 换成 python3。各 JS 片段按模板顺序拼接在同一个作用域内，并非独立 ES 模块；不要直接运行模板。直接修改生成的 HTML 会在下次构建时被覆盖。源目录不上传也能玩，只需要根目录的运行文件。

可选回归（Python 3.9+）
    py -3 -m pip install playwright
    py -3 -m playwright install chromium
    py -3 tests/verify.py
    py -3 tests/matrix.py
    py -3 tests/extras.py
    py -3 tests/device.py
    py -3 -X utf8 tests/release71.py
    py -3 -X utf8 tests/soak.py
脚本在临时浏览器上下文中运行，不读取或改动常用浏览器存档。verify.py 可追加宽高，如 320x568 390x844 1366x768。matrix.py 仅在内存中替换选项来源以覆盖所有卡片。soak.py 用正常时钟和键盘移动游玩，随机对局每次结果不同；不会直接增加经验或调整时间。截图写入 tests 目录。也可用环境变量 BROWSER 指定已有 Chromium 可执行文件路径。
