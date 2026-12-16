早八割草 / EARLY CLASS · 校园异变
v8.0.0，真实基线 v7.1.0（Git 提交 bc3bef2）
阶段试玩版：三个核心章节可玩。第 4–10 章独立验证中，暂不放进本包。

1. Windows：解压 ZIP，双击 index.html 或 zaoba-survivors.html。也可直接在浏览器中打开单文件 HTML。
2. 点「开始上课」直接战斗。手机拖动移动，右下角冲刺 / 大招；电脑 WASD / 方向键、Shift / Q 冲刺、E 开大、R 切换自动、P 或 Esc 暂停。按 1 / 2 / 3 或点击卡片选择升级。
3. 实战积累角色熟练度，培养花学分。装备可对比、强化、穿脱、锁定或分解，同一套的 2 件和 4 件有额外效果。
4. 「更多」里可换画质、导入存档、看毕业收藏册。若保留旧版进度，先导出 v6 / v7 JSON，再在新版导入。不同站点、文件路径或浏览器不会自动共享本地存档。
5. 结算可保存高清成绩单，无需联网。没有真实充值或线上排行榜。

编辑：src/game.template.html、src/js、src/art、src/css。运行 py -3 src/build.py 重新生成。macOS/Linux 用 python3。加 --check 可核对是否逐字节还原单文件。
离线运行不依赖 Node 或 Python。验证可选安装 Playwright 及 Chromium，执行 python tests/verify.py 390x844 320x568 568x320。
资产由实际游戏绘制方法导出，编辑原稿见 src/art。只有注明「正常实战」的记录计作实际正常计时对局。
