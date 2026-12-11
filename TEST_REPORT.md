# TEST_REPORT — 实际执行结果

实现 PR #9，产品候选 ece8400c9474df010e62129d73b725a831f12599。后续文档提交不改变产品或支付运行文件；最终 candidate → gate → main → deployed → health 以 canonical artifacts/release-safe-20261109/frozen-release.json 为准。

以下为产品候选ece8400的实测，文档收尾候选也须独立CI通过后发布；其证据追加于最终receipt。日志根为canonical artifacts/release-safe-20261109，L表示archive/integrate-quality-safe-20261109/artifacts/release-safe-20261109。

| ID | 实际命令 / 范围 | 结果 | 证据 / 限制 |
|---|---|---|---|
| T01 | npm run lint | PASS，exit0 | L/lint.log与CI。 |
| T02 | npm run typecheck | PASS，exit0 | L/typecheck.log；tsconfig限定检查范围，不冒称全站已迁移TS。 |
| T03 | npm test | PASS，231/231，0失败/跳过，exit0 | L/unit.log；新增3项结算测试随Draft10延后，不计入本次通过。 |
| T04 | python3 -m unittest discover -s tests -p 'test_*.py' | PASS，146/146，exit0 | L/python.log；模拟provider失败日志是测试fixture，suite最终OK。 |
| T05 | npm run build | PASS，exit0 | L/build.log；Wrangler生产bundle dry-run；随后真实版本上传/发布成功。 |
| T06 | npm run test:e2e，经node scripts/local-quality.mjs启动隔离D1/R2 | PASS，27 suites / 186 checks | ci/browsers、main-ci/browsers；Chromium/Firefox/WebKit桌面/触控，所有浏览器退出。 |
| T07 | BASE_URL=http://127.0.0.1:8789 npm run smoke:browser | PASS，10 sessions / 104 checks，exit0 | L/browser-smoke；全部隔离Chrome进程组退出。 |
| T08 | node scripts/security-runtime.mjs | PASS，6项 | ci/security.json：20重复票仅1票；并发99接受/21限流，跨源403、伪图415。无provider本地unsigned callback为503，签名单独unit；非provider闭环。 |
| T09 | npm run audit:seo，本地与生产分别执行 | PASS：314/320页，各300链接，exit0 | ci/seo.json、L/seo-production.json；链接最多300条，非全网爬取。 |
| T10 | node scripts/content-qa.mjs --base a81705c87bd57e438e45ac83e1129e0cabeece01 | PASS：259页/4改动/0阻断，exit0 | ci/content/report.json；humanReviewed=0，机器通过不等于人审。 |
| T11 | npm run deploy；BASE_URL=https://tier-list.org EXPECT_SHA=ece8400... npm run check:release | PASS，74项线上检查，exit0 | deploy.log、L/production-release.log、Worker receipt；根/health/pricing实际HTTP。 |
| T12 | APPROVED_PRODUCT_SMOKE=1 ... node artifacts/release-safe-20261109/production-smoke.mjs | 完成7项生产UI验收 | 首跑desktop5项PASS，mobile零脚本断言FAIL；诊断证实Cloudflare统计注入，续跑mobile2项PASS。原失败保留，全部进程组退出。 |
| T13 | gh workflow run weekly-evidence.yml --ref main | PASS，run42580878935 | weekly-search：真实5,974行、67机会、2周报告，只读GSC，无增长预测。 |
| T14 | python3 scripts/growth/quality_evidence.py --providers d1 --local-credentials --output-dir ... | BLOCKED，exit3 | L/measurement-production：新增字段齐全；独立渠道对账缺失。自然日窗口不含刚上线当日，0漏斗行不等于零转化。 |
| T15 | NODE_USE_ENV_PROXY=1 node artifacts/release-safe-20261109/verify-discovery.mjs | PASS，6项，exit0 | 四搜索别名；线上analytics.js/maker.js与main字节一致，must-revalidate。 |
| T16 | ci-source-proof前后；Git祖先/clean/lease/worktree/refs核对 | PASS | ci及main-ci的source-proof、frozen-release、cleanup-before/after；无force/reset/stash/clean。 |

候选CI42579204726及main CI42580840015均成功，checkout SHA均为ece8400。原合成PR merge SHA的历史CI未作为本次门禁证据。T06涵盖拖拽、触控、项目/等级管理、撤销/重置、上传、匿名保存恢复、失败提示、键盘、首页和搜索。

生产只创建两个命名QA榜单。抑制客户端埋点，save去掉analytics归因，未进入view会话漏斗；真实save审计仍保留。未删除榜单掩盖测试，未付款/投票/邮件/退款/改价。

未执行且不标PASS：真实Yito/Stripe Sandbox success/cancel/decline/callback/退款闭环，实体手机钱包，真人屏幕阅读器和内容审核，独立渗透测试。Pro高清仅明确fixture的三引擎渲染，不能作为支付通过。

执行时独立worktree路径随后安全回收，原始命令与文件哈希已归档；必要重跑由Agent在最新main新worktree完成，不要求用户启动应用或手动补测试。
