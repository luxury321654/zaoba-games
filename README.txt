GitHub Pages 发布入口：https://luxury321654.github.io/zaoba-games/zaoba-survivors.html
普通版：五选一升级与满级特效，保留原主页。当前回归：python tests/verify-five19.py。历史三选一测试与文档不作为本版五选一布局验收标准。

《早八割草》v10：性能可靠性修复与度量阶段

双击 index.html 或 zaoba-survivors.html 离线游玩。主页保留原样。Web部署入口为 web/index.html；需连同web/assets一起上传。
构建：python src/build.py --web
检查：python src/build.py --check

先读 V10本轮交付.md、docs/PLAYTEST-v10.md、docs/BALANCE-v10.md、docs/PRODUCT-v10.md。
本轮没有修改难度数值，30局自然输入基线尚未完成；不要把测试接口构造的功能场景计作自然试玩。
旧养成与快照继续使用v9存储键。不同文件位置/浏览器不一定共享存储，请先用旧版导出、再在新版导入；旧版导出不包含对局快照和新增课程进度。
源码在src/，测试与机器可读结果在tests/。当前目录还包含历史测试/开发文档，最新结论以上述v10文档为准。
