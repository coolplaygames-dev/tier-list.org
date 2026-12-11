# CONTENT_QA — 证据、语境与审核

实现 PR #9，产品候选 ece8400c9474df010e62129d73b725a831f12599。后续文档提交不改变产品或支付运行文件；最终 candidate → gate → main → deployed → health 以 canonical artifacts/release-safe-20261109/frozen-release.json 为准。

194个现有条目按可访问来源逐项核对。这是来源匹配和Agent审查，不是独立真人审核或当前强度实测；真人审批为0，页面如实待审。

| ID | 状态 | 文件 / 条目 | PR/commit | 实际验证与证据 | 剩余风险 |
|---|---|---|---|---|---|
| CQ-01 Pokebonk | DONE | pokebonk-partners、expansion19；79条 | #9/ece8400 | content-evidence/answer测试；79/79历史五字段匹配；生产markers通过 | 社区wiki v0.8.13历史Kanto快照，官方138人公告说明不完整；保持unranked。职责/类型/被动/挑战引用不冒称当前优势或完整解锁步骤。 |
| CQ-02 BFDI | DONE | expansion、keyword；26条 | #9/ece8400 | 26条动画主观理由渲染、三引擎pages、生产selected26通过 | 精选BFDI/BFDIA/BFB而非全集；2019官方指南64人。未逐集观看或真人背书；部分社区来源403。 |
| CQ-03 ABA | BLOCKED | expansion19；37条 | #9/ece8400 | 名字匹配Pocket Gamer；生产1v1范围和删除licensed断言通过 | 未证实授权、全名录、当前补丁/团队强度，不将1v1意见扩成全模式。 |
| CQ-04 Z Universe | BLOCKED | expansion19；52条 | #9/ece8400 | 52条第三方名录匹配；生产unranked及未独立验证说明通过 | 无可靠当前队伍、替补、技能与最强结论，不能补造机制。 |
| CQ-05 自动审核 | DONE | content-qa、write_pages、证据JSON | #9/ece8400 | 259页/4改动/0高风险阻断；writer48tests，dry-run发布组合拒绝 | 检测名单/等级/重复/语境/来源；不自动证明所有事实，高风险须hash绑定人审。 |
| CQ-06 真人复核 | NOT_STARTED | 审核记录流程，未填虚假reviewer | 无真人签署commit | 没有真人审核，没有PASS | 实际编辑需核名录、系列/季节、版本、引用及主观标准，并留身份/时间/证据。 |

Content revision、Source check、Trend check与Editorial review分别表示修订、来源、趋势与真人审核，不能混用。社区票数与3票阈值来自现有数据库，本轮没有生产投票或伪造用户意见。

逐项矩阵在docs/content-evidence-20261109.json；来源403保留为不可确认，不当作失效或已验证。解除CQ-03/04需要可信当前版本/角色/模式资料和真实编辑复核；此前维持unranked。没有新增无依据榜单。
