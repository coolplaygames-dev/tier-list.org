# RELEASE_REPORT — 产品发布与交接

实现 PR #9，产品候选 ece8400c9474df010e62129d73b725a831f12599。后续文档提交不改变产品或支付运行文件；最终 candidate → gate → main → deployed → health 以 canonical artifacts/release-safe-20261109/frozen-release.json 为准。

非支付产品发布完成，原始支付和数据验收仍BLOCKED。首次产品发布在2026-11-09T07:41Z；文档收尾版本同样要求完整SHA链，精确当前版本见最终receipt。

| ID | 状态 | 修改文件 / 动作 | PR/commit | 命令、结果、证据 | 剩余风险 |
|---|---|---|---|---|---|
| RLS-01 | DONE | maker/content/search/SEO/API安全/六事件 | #9/ece8400 | 门禁、fast-forward main、tagged Worker、74项HTTP、320页SEO、7项生产UI；frozen-release | 仅非支付范围完成；原20项未全通过。 |
| RLS-02 | DONE | 0032_product_funnel.sql | #9/ece8400 | wrangler d1 migrations apply ... --remote：1条/9命令成功，随后无pending | 只新增nullable列/index，不重写归因或删数据；金融事件未启用。 |
| RLS-03 | DONE | 原source/integration分支、worktrees | #9/ece8400 | 3个旧树、3本地+3远端分支已清；711证据hash一致；cleanup-after | 文档临时树也需同标准回收；未合并支付候选保留。 |
| RLS-04 | BLOCKED | 严格金额/SKU、早到撤权、金融事件 | Draft#10/7737bade | 历史unit不等于Sandbox，本次六支付运行文件保持a81705c | 新保护未发布，不声称资金闭环已验。 |
| RLS-05 | DONE | weekly-evidence.yml | #9/ece8400 | main运行42580878935成功，首次手动周报 | 定时配置完成，未来自然触发/28天效果待观察。 |

原生产回滚版本e74f9638-8f0a-433b-a6e8-6fe14a93e5a5 / a81705c；首个已验产品版本cc04afec-74aa-479f-8b62-d55b63529740 / ece8400。文档收尾再发布时，优先回滚至该已验产品版本。仅切Worker流量，保留兼容新增列。scripts/deploy.mjs捕获前版本、验证失败自动回滚；准确前后关系在最终receipt。

清理前已读manifest，交接在main关闭；清树、无进程/打开文件、无stash、tip是main祖先；资产归档后仅用无force的worktree remove和branch -d。Orca返回repo_not_found，因此处理未托管Git树。未知seo-20261105缓存保留；本地D1/R2与环境文件原样移到忽略目录，密钥未复制到证据。

Sandbox缺口不是再次索要“同意”。需要本站现成隔离测试App的YITO_PAY_APP_KEY、YITO_PAY_CALLBACK_SECRET及真实测试网关/SKU配置，经授权密钥存储提供，金额USD9.00 = 900 cents，一次性pro-export。没有它就无法验证真实provider签名交付/拒付/权益；取得后由Agent在最新main重建候选完成测试。不能将旧候选文档“USD900”笔误当成900美元产品授权。

仍保留风险：早到撤权与网关价格漂移的新保护未上线，生产支付沿用原网关/签名流程。其他阻断在DONE_LIST。没有真实扣款、退款、改价、发信、数据库删除，也没有用前测或QA榜单宣称收入增长。
