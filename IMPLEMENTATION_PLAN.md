# IMPLEMENTATION_PLAN — 执行结果与剩余门槛

实现 PR #9，产品候选 ece8400c9474df010e62129d73b725a831f12599。后续文档提交不改变产品或支付运行文件；最终 candidate → gate → main → deployed → health 以 canonical artifacts/release-safe-20261109/frozen-release.json 为准。

| ID | 状态 | 文件 / 已执行范围 | PR/commit | 验证 / 下一步 |
|---|---|---|---|---|
| PLAN-01 | DONE | AUDIT、route-inventory、manifest/PR/CI/配置名/权限盘点 | #9/ece8400 | 实际main及生产基线；未把入口当E2E。 |
| PLAN-02 | DONE | maker/save/embed/search/content/SEO/API安全 | #9/ece8400 | TEST_REPORT T01–T12，沿用现有实现修复。 |
| PLAN-03 | DONE | 六非支付事件、0032、GSC工作流 | #9/ece8400 | T13–T15；生产字段齐全，真实GSC运行成功。 |
| PLAN-04 | DONE | 精确SHA门禁、快进main、tag发布、生产回归 | #9/ece8400；文档收尾见最终receipt | T16；新候选重新门禁，不强推。 |
| PLAN-05 | BLOCKED | 支付强化、checkout_started、purchase_completed | Draft#10/7737bade | 取得本站Sandbox后从最新main重建候选，再做真实provider闭环。 |
| PLAN-06 | BLOCKED | 当前游戏资料、人审、URL级CWV、渠道对账 | 无虚假实现提交 | CONTENT_QA、DONE_LIST列明解除条件。 |
| PLAN-07 | NOT_STARTED | 28天上线效果、投票异常告警运营验收 | 不适用 | 需要真实窗口及监控阈值，不将前测当成果。 |

金额唯一口径：一次性Pro是USD9.00 = 900 cents。旧支付交接候选“USD900”是单位笔误，不能作为创建或修改支付产品的依据；未改实际产品价格。

保持现有框架、设计、路由和部署方式，不批量扩榜，不清数据库，不强推。20项状态统一见DONE_LIST；缺少证据保留BLOCKED，mock不补成PASS。
