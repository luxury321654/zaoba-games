# EARLY CLASS 交接
基线：luxury321654/zaoba-games 的 v7.1.0 提交 bc3bef2。当前交付 EARLY_CLASS_v8.0.0_chapter1_checkpoint。未改原版，未发布远程。
长期要求：手机首页无滚动、一键开局、实战美术和菜单统一、三选一卡片位置一致、交真实可改源码。
flight.js 负责子弹有限飞行路径和敌弹持续；bonus.js 维护当前课程与下局祝福，开局只消费一次。
v8 新字段保存在 zaoba_campus_v8、zaoba_report_titles_v8 和 zaoba_term_v8，旧版 zaoba_* 保持兼容。
src/art 是实际绘制源码，08-campus-life 管成长，event-actions8 和 campus-events8 管事件与主动技能，11-bosses 和扩展模块管首领，10-results8 管成绩单。
QA 以下一次真实测试为准。不要拿模拟尺寸冒充真机数据。不要用静态图替代游戏。
