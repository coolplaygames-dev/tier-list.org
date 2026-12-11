# Measurement evidence and repeatable reports

Release scope note (2026-11-09): this product release enables six non-payment
milestones. Server checkout_started, purchase_completed and order attribution
remain in Draft PR #10 pending real Sandbox acceptance. Zero rows for these
financial events mean unavailable instrumentation, not measured zero purchases.

本轮新增只读分析入口 `scripts/growth/quality_evidence.py`，复用现有 `analytics.py` 的 GSC 分页、认证及 HTTP 客户端。没有修改既有本地调度器，没有生产数据写入。根任务另准备了 .github/workflows/weekly-evidence.yml，每周一02:00 UTC只读生成GSC报告；该工作流仍在Draft PR，尚未在默认分支定时运行。凭据通过 `api-keys` 技能规定的 `load_api_keys()` 在内存读取，只保留本项目所需的 GSC、PageSpeed/CrUX、D1 凭据；报告不含密钥、匿名会话 ID、订单 ID、邮箱、编辑 token 或榜单私有内容。

## 当前证据

实时读取时间见 [summary.json](../artifacts/quality-20261109/measurement/run-02/summary.json) 的 `collectedAt`，代码哈希见同文件 `scriptSha256`。这是上线前的生产基线，不是本分支上线后的成果。

| ID | 状态 | 修改文件 / 产物 | PR / commit | 命令与实际结果 | 证据和剩余风险 |
| --- | --- | --- | --- | --- | --- |
| DATA-01 | DONE | `scripts/growth/quality_evidence.py`、本文件、`measurement/run-02/gsc-*` | 由主集成者统一提交；本子任务未 commit | 只读 CLI `--providers gsc crux d1 --local-credentials`；GSC DONE，整个 CLI 因另外两项 BLOCKED 返回 3 | 28 天最终数据请求成功，5,974 个 date+URL+query 行；查询维度会缺少匿名化/低量查询，不能作为完整访问量 |
| DATA-02 | DONE | 同脚本、`gsc-import-template.csv`、`import-schema.json`、每周机会 JSON | 同上 | 生成 67 条可复核机会、2 个有查询数据的自然周报告；CSV 导入真实 CLI 回放 5,974 行、exit 0，67 条机会与 7 个主题/URL 组合全部一致 | 阈值用于排序，不是 CTR 行业标准；没有自动发布内容，没有增长预测；每周重新执行入口已具备，新增周工作流已准备，默认分支首次运行 BLOCKED（见 RELEASE_REPORT.md） |
| DATA-03 | BLOCKED | 同脚本、`product-funnel.sql`、`order-attribution.sql`、`d1-aggregates.json` | 同上 | D1 4 个只读结构/聚合查询成功；未执行新漏斗 SQL | 生产缺 migration 0032 的 5 个 events 列及 orders.attribution；旧数据不可补造匿名会话；125 组旧日事件、1 组日订单只作为台账 |
| DATA-04 | BLOCKED | 同脚本、`crux-mobile.json` | 同上 | CrUX PHONE 5 个读取请求：2 个 HTTP 200、3 个 HTTP 404 | Origin 三项 p75 达目标；重点 URL 仍缺页面级完整样本，详见下表 |
| DATA-05 | BLOCKED | `d1-aggregates.json`、本文件 | 同上 | 只读订单聚合成功；独立 Stripe/Yito 对账未执行 | 仅观察到 1 笔 pending 的 pro-export，记录 900 美分，不能当成付费或收入；没有可验证的支付渠道导出及 sandbox 闭环 |
| DATA-TEST | DONE | `tests/test_quality_evidence.py` | 同上 | `python3 -m unittest discover -s tests -p test_quality_evidence.py -v`：22/22，exit 0 | 全部测试数据为内存 SQLite / mock /临时 CSV fixtures，不是生产数据。包含 rank 先于 start 到达、重复事件与缺少里程碑的回归；已执行真实 CLI 补充运行证据 |

实际 CLI 证据：`run-02` 于 **2026-11-09T04:12:14Z** 开始，最终 exit **3**；`import-roundtrip` 于 **04:14:16Z** 开始，最终 exit **0**。导入对照检查 exit **0**；`git diff --check` exit **0**。`run-20261109-0638` 是第一次读取快照的历史目录标签，真实采集时间是 **04:09:27Z**，不以目录标签推断时间；新文档只引用已带脚本哈希的 `run-02`。

乱序修正后只做离线回放，未重拉 API 或操作生产：[membership-replay/summary.json](../artifacts/quality-20261109/measurement/membership-replay/summary.json) 记录 **2026-11-09T04:17:06Z**，导入 5,974 行、exit **0**，67 条机会与原始 GSC 报告完全一致。当前 SQL 见 [membership-replay/product-funnel.sql](../artifacts/quality-20261109/measurement/membership-replay/product-funnel.sql)。脚本 SHA-256 为 `2a91190c6d298b181ddca252b85b93eb2a04f384675558c7ca8544d2042941e0`；旧快照保留其原始代码哈希。

### GSC

最终数据窗口为 **2026-10-11 至 2026-11-07，America/Los_Angeles**，`type=web`、`dataState=final`。最新日期来自实际返回的 finalized daily rows，不把抓取当天或 provisional rows 当作最终数据。请求了 28 天，返回 **14 个日汇总行**；缺失日期没有填零，也没有声称有 28 天持续流量。

属性级总计：**2,097 clicks / 35,078 impressions / CTR 5.978% / average position 9.594**。这是 Search Console 的属性级统计，不是用户数或访问会话数。按 page 查询的统计口径与 property 不同，不能把 query rows 求和当成属性总量。[Search Analytics 官方说明](https://developers.google.com/webmaster-tools/v1/searchanalytics/query)

以下仅汇总实际 query+URL 组合中的主题变体，不冒充页面的全部查询流量：

| 查询群 | 实际 URL | 点击 | 曝光 | CTR | 平均位置 | 需要复核的搜索意图 |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| Pokebonk | `/tier-list/pokebonk` | 316 | 2,693 | 11.73% | 6.87 | 角色名录、个人榜单与强度问题；没有强度证据时保持 unranked |
| BFDI | `/tier-list/bfdi-characters` | 94 | 2,003 | 4.69% | 5.80 | 动画角色喜好与制作工具；清除战斗/通关语境 |
| Z Universe Energy Burst | `/tier-list/z-universe-energy-burst` | 149 | 1,019 | 14.62% | 5.30 | 角色与队伍比较；没有实测最佳队伍则说明证据边界 |
| ABA | `/tier-list/aba` | 78 | 1,065 | 7.32% | 7.95 | 角色选择；现有第三方来源只覆盖 1v1，不能扩展到所有模式 |

查询变体确有少量其他落地页，例如 Z Universe 在 `/tier-lists` 有 1 click / 13 impressions。脚本保留这些实际 URL，不合并到预设主题页，也不凭低样本宣布关键词互相竞争。

机会规则是 `impressions >= 50 AND CTR < 0.05` 和/或 `4 <= weighted position <= 15`。排序先看匹配规则数，再看曝光、CTR；CTR 由总点击/总曝光计算，位置按曝光加权。BFDI 同时满足两个条件，应先检查标题、描述和页面是否回答动画主题搜索意图；这不是改善后必定涨流量的结论。所有建议只进入人工复核，不创建新页面。

### CrUX 移动端

`formFactor=PHONE`；实际 aggregation window **2026-10-11 至 2026-11-07**。CrUX 聚合周期固定 28 天，不代表每个页面已有 28 天样本。LCP、INP 单位为毫秒；CLS 无单位。[CrUX API 官方说明](https://developer.chrome.com/docs/crux/api/)

| 范围 | HTTP | LCP p75 | INP p75 | CLS p75 | 验收 |
| --- | ---: | ---: | ---: | ---: | --- |
| `https://tier-list.org` Origin | 200 | 2,150 | 114 | 0.00 | 三项达到 2,500 / 200 / 0.1 目标，仅代表 Origin |
| Pokebonk URL | 404 | 无样本 | 无样本 | 无样本 | BLOCKED |
| BFDI URL | 404 | 无样本 | 无样本 | 无样本 | BLOCKED |
| Z Universe URL | 200 | 2,150 | 缺失 | 0.00 | BLOCKED：不能用 Origin INP 代替 |
| ABA URL | 404 | 无样本 | 无样本 | 无样本 | BLOCKED |

404 在这里指 CrUX API 没有 qualifying record，不是网站页面返回 404；不能把它写成 0ms、性能通过或网站不可访问。Origin 达标也不能覆盖四个 URL 的页面级缺口。

### 产品漏斗与订单

SQL 只导出 **日期 + landing_page + device + source** 的聚合计数。事件名为 `view_board / start_maker / first_item_ranked / save_board / export_png / share_board / checkout_started / purchase_completed`。`event_key` 用于写入幂等；报表按 `session_id` 取窗口内首次 view，因此重试或多次点击不会增加同一阶段人数。报告从不输出这两个标识。

统计使用同一 session 在窗口内的**里程碑成员关系**：started 要有 view 和 start；ranked 还须有 first rank；saved 还须有 save。导出、分享、Checkout 是独立分支，只要求该 session 同时存在 view、start 及对应里程碑；购买另要求 Checkout 和 purchase 两个里程碑。网络到达先后不参与阶段判断，例如 `view@0 / rank@1 / start@2 / save@3` 仍计为 1 个 ranked、1 个 saved。首次收到的 view 继续决定 cohort 日期、入口、设备和来源。

这些计数**不能证明精确用户行为时序，也不能计算转化用时**。用户可以不保存直接导出，因此所有列不能作为单条递减漏斗计算流失。`sessionStorage` 当前表示匿名 tab session，无服务端过期边界；跨设备、跨 tab、窗口外回调以及缺失里程碑可能无法关联。计数不能称为独立用户、留存人数或人类访问量，也可能包含机器人和 Agent QA。旧 `run-02/product-funnel.sql` 是修正前历史快照，不应用于新统计；请重新运行当前 CLI 生成 SQL。

D1 窗口是 **2026-10-12 00:00 至 2026-11-09 00:00 UTC**，与 GSC 的 PT 日期窗口不同。不得直接把 GSC 点击除以 D1 事件数称为转化率。旧事件缺少匿名会话/归因字段，本轮没有拼接 IP 哈希，也没有从私有榜单内容猜入口。

订单报告按状态、SKU、币种分开，不混合货币；扩展归因字段可用后，同样按日期/入口/设备/来源分组。`recorded_amount_cents` 是台账原始金额：pending 不是收入，refunded 的原捕获金额不是实际退款额。退款、手续费、争议、净收入及支付渠道一致性仍需要独立支付导出核对。本次没有支付写入或生产支付测试。

## 重跑与导入

从本仓根目录执行，使用一个不存在或为空的新输出目录，保留每次快照。下列日期后缀只是运行标签，实际时间与窗口以 JSON 为准。退出码 0 表示请求的收集/转换任务完成；3 表示至少一项 BLOCKED，不能按全通过处理；参数或导入结构错误为非零。

```sh
python3 scripts/growth/quality_evidence.py \
  --output-dir artifacts/quality-20261109/measurement/next-live-run \
  --providers gsc crux d1 --local-credentials

python3 scripts/growth/quality_evidence.py \
  --output-dir artifacts/quality-20261109/measurement/next-gsc-run \
  --providers gsc --local-credentials

python3 -m unittest discover -s tests -p test_quality_evidence.py -v
```

已有成功 GSC 凭据无需重新授权。没有权限时，先只生成空模板：

```sh
python3 scripts/growth/quality_evidence.py \
  --output-dir artifacts/quality-20261109/measurement/import-kit

python3 scripts/growth/quality_evidence.py \
  --output-dir artifacts/quality-20261109/measurement/imported-report \
  --import-csv artifacts/quality-20261109/measurement/run-02/gsc-date-url-query.csv \
  --start-date 2026-10-11 --end-date 2026-11-07
```

CSV 必须含 `date,url,query,clicks,impressions,ctr,position`，由 GSC 一次组合维度 `date,page,query` 导出；独立 Queries 与 Pages 标签页不能按行号相拼。`ctr` 输入保留兼容性，报表始终重新计算。导入会标明 `providerVerified=false`，不把用户提供文件冒充实时 API 证据。完全相同的重复键去重，数值冲突则失败；可疑私有 URL、带 token 参数的 URL、邮箱类查询不输出；CSV 公式前缀会转义。没有数据的空模板不会生成虚构指标。

每周执行一次 `--providers gsc` 即会重算最近 28 天与所有有数据自然周；当前既有 schedule.py 未改动，新定时任务未配置。由集成流程决定是否接入现有调度，不另开未经验证的后台任务。

## 阻断解除条件

| 项目 | 是什么 / 为什么 | 具体操作 | 验收 |
| --- | --- | --- | --- |
| 新产品漏斗 | 生产 D1 尚未有 0032 列；没有字段便无法按 session 和归因统计 | 主集成者在发布授权与阻断测试通过后，按项目既有 migration/release 流程部署 `0032_product_funnel.sql` 与配套埋点；不从此分析脚本执行迁移 | 重跑 D1：missingEventColumns 为空，orderAttributionAvailable=true；在已验证的新事件到来后有非空聚合，旧空归因保持 unknown |
| 页面级真实 CWV | CrUX 无足够 URL 样本或指标缺失 | 保持真实流量观察，周期性重跑；继续由 QA 做浏览器/实验室测试，但与 CrUX 结果分别保存 | 四个 URL 均返回 LCP、INP、CLS p75；达标才标页面验收 DONE |
| 独立支付对账 | D1 回调台账无法验证支付渠道捕获、退款和净收入 | 在支付负责人可提供只读渠道统计/导出的条件下，按日期、币种、状态核对；生产支付写入另走逐笔授权 | 渠道统计与台账对齐，差异有解释；sandbox 权益闭环另有真实证据，不以此报表代替 |

回滚分析变更只需停用新增 CLI；它不更改数据库、流量、支付或发布配置。生成的历史证据应保留；原有 analytics.py 和 schedule.py 行为未改变。
