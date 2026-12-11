# DONE_LIST — 本轮完成与未完成

实现 PR #9，产品候选 ece8400c9474df010e62129d73b725a831f12599。后续文档提交不改变产品或支付运行文件；最终 candidate → gate → main → deployed → health 以 canonical artifacts/release-safe-20261109/frozen-release.json 为准。

原始20项口径：12项DONE、8项BLOCKED。DONE仅表示该行验收范围；非支付发布完成不等于全部目标完成。T01–T16完整命令、退出码和证据见TEST_REPORT。C=ece8400（#9），P=7737bade（Draft#10）；后续文档修订不改变实现归属。

| ID / 任务 | 状态 | 修改文件（主要） | PR/commit | 测试命令 / 结果 | 证据及剩余风险 |
|---|---|---|---|---|---|
| P0-01 审计基线 | DONE | AUDIT、route-inventory、CI | #9/C | lint/typecheck/test/build：231 Node+146 Python通过 | T01–05、交接账本、真实GSC；缺基线不算PASS。 |
| P0-02 Pokebonk | DONE | pokebonk-partners、expansion19、证据JSON | #9/C | npm test content-evidence：79/79历史条目匹配 | 生产v0.8.13/138公告/unranked通过；无当前强度实测。 |
| P0-03 BFDI | DONE | expansion、keyword | #9/C | npm test及三引擎pages：26条主观理由通过 | 精选26，动画语境修复；真人待审，不冒称全集。 |
| P0-04 Z与ABA | BLOCKED | expansion19、证据JSON | #9/C | 名录52+37匹配，生产边界说明通过 | 当前补丁/模式强度、阵容、替补缺可信证据，不造结论。 |
| P0-05 编辑器 | DONE | maker.js、core-e2e | #9/C | npm run test:e2e：27 suites/186 checks | 拖拽/触控/项目/等级/撤销/重置/上传/键盘；手机模拟。 |
| P0-06 保存分享导出 | DONE | maker/lists/shared/embed | #9/C | T06/T07及production-smoke：生产7项通过 | 恢复/403/1400px普通PNG/Remix；不承诺跨设备自动恢复密钥。 |
| P0-07 Stripe与Pro | BLOCKED | 六支付文件及结算tests隔离 | Draft#10/P | 签名unit及Pro renderer fixture通过，真实Sandbox未执行 | USD9付款闭环不能用fixture替代，生产支付仍旧基线。 |
| P0-08 技术SEO | DONE | seo/pages/seo-audit | #9/C | npm run audit:seo：生产320页/300链接通过 | canonical/H1/metadata/JSON-LD/404/noindex，非Google认证。 |
| P1-09 内容QA | DONE | content-qa/write_pages/tests | #9/C | 259页/4改动/0阻断；writer48tests | 高风险人工hash门禁，流程完成不等于真人审核已做。 |
| P1-10 排名理由 | BLOCKED | data/keyword/answer | #9/C | 194条来源匹配、BFDI逐项主观解释通过 | 三游戏当前优缺点、阵容、模式强度缺证。 |
| P1-11 首页导航 | DONE | home.js | #9/C | 三引擎pages桌面/手机通过 | 首页四主题和制作路径清楚，未伪称用户票选热门。 |
| P1-12 搜索发现 | DONE | search/query-aliases/directory | #9/C | T15生产4别名、E2E表单通过 | 分类/空结果建议；不声称任意模糊拼写匹配。 |
| P1-13 分享传播 | DONE | shared/embed/metadata | #9/C及既有OG | T06/T12；1200×630品牌OG、标题/描述、Remix/来源/只读通过 | 按原验收准确展示品牌图；每榜单专属排序图未开发，未冒称完成。 |
| P1-14 社区投票 | BLOCKED | rate-limits/concurrency/security | #9/C | T08：20重复仅1票，并发99接受/21限流 | 唯一键/阈值通过；分布式识别和生产异常告警未验收。 |
| P1-15 转化留存 | BLOCKED | analytics/events/lists/0032/SQL | #9/C；金融Draft10/P | T03/T04去重隐私；T14字段齐全；T15线上JS一致 | 六非支付事件上线；金融2事件延后，无完整日新数据，tab不等于用户/留存。 |
| P1-16 性能无障碍 | BLOCKED | maker/embed/styles | #9/C | 键盘触控布局E2E；Origin CrUX2150ms/114ms/0 | 四URL无完整实用户p75，无实体机/真人屏幕阅读器验收。 |
| P2-17 GSC机会 | DONE | quality_evidence、weekly-evidence | #9/C | T13 main工作流exit0：5974行、67机会、2周报告 | 实际date/URL/query聚类；未来cron及28天增长未观察。 |
| P2-18 谨慎扩榜 | DONE | writer/人工hash门禁 | #9/C | content-qa及48writer tests | 未建新榜单；未审候选不能自动发布，未造替换关键词垃圾页。 |
| P2-19 运营收入 | BLOCKED | measurement/SQL | #9/C；金融Draft10/P | T14字段/聚合读取成功，整体exit3 | 1组pending USD9台账非收入；缺渠道对账、退款/费用和新归因。 |
| P2-20 完整发布验收 | BLOCKED | CI/deploy/release/docs | #9/C；支付Draft10/P | 本次非支付门禁及生产验收通过 | 原验收包含真实支付，故整项仍BLOCKED；SHA链/安全清理单独DONE。 |

| 额外ID | 状态 | 文件 / PR / 命令结果 / 证据 | 未完成条件 |
|---|---|---|---|
| RLS-01 非支付发布 | DONE | RELEASE_REPORT；#9/C；T01–16、frozen-release | 文档新候选另跑门禁，不抹掉支付缺口。 |
| RLS-02 安全清理 | DONE | cleanup-before/after、HANDOFF_LEDGER；#9/C；Git/进程/资产hash核对 | 保留Draft10、旧SEO缓存及全部本地DB状态。 |
| X01 真人审批 | NOT_STARTED | CONTENT_QA/CQ-06；无真人签署commit，无PASS | 实际编辑按来源、版本、理由完成审核，AI不能代签。 |
| X02 真实Sandbox | BLOCKED | Draft10/P；未运行，非PASS | 提供本站隔离App/回调/SKU现成配置，USD9.00=900cents，由Agent验证。 |
| X03 28天效果 | NOT_STARTED | 周报/漏斗脚本已上线，无增长成果commit | 等真实观察窗口，按landing/device/source分析，缺失不补造。 |
| X04 投票生产告警 | NOT_STARTED | 现有限流/observability已在，无告警验收commit | 仍需设实际异常阈值与响应并验收，不凭限流unit结案。 |

需要的是Sandbox、真实内容审核/版本资料、页面样本和只读支付对账，不是重复仓库授权。未实现的监控、未执行的测试均列明；未真实扣款、退款、改价、发信或删除数据库。
