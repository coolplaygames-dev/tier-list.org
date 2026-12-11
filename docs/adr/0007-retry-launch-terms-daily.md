# ADR 0007 — 新游戏上线：源未就绪的候选按天重试，不按周冻结

- 日期：2026-11-08
- 状态：已采纳

## 背景

`scripts/growth/write_pages.py` 每轮从 `keywords` 表挑候选页，对一个词源（Wikipedia，
失败再试 Fandom）抽名单，抽不到就写一条 `roster-skip:<日期>:<原因>`，然后在
`SKIP_DAYS = 7` 天内不再碰它。三个每天跑的时间窗是 06:30 / 14:30 / 22:30（Asia/Shanghai）。

这个 7 天冻结对"这个主题根本不是榜单"是对的，对"这个主题的 wiki 还没写出来"是错的。
新游戏上线当天，Wikipedia 通常还没有条目，Fandom 也只有两三个角色。于是：

| 时间 | 发生什么 |
|---|---|
| T+0 | Trends 抓到 `<game> tier list`，进队列 |
| T+0 的下一轮 | 抽不到名单 → `roster-skip:T:no-source` → **冻结到 T+7** |
| T+1 ~ T+2 | 竞品（game8 / 官方 wiki / 榜单站）发布榜单，占住 1–5 名 |
| T+7 | 我们才重新尝试，此时前五早已被占满 |

pokebonk 就是这条路径的实测样本：上线头 48 小时我们在 3–5 名、CTR 20%，
每天 95–125 次点击；竞品补齐后滑到 5–10 名、CTR 6.4%，一天少约 90 次点击
（占当时全站日点击的 28%）。名单本身没写错，是**进入队列的时机**输掉了窗口。

## 决定

把 `roster-skip` 的冷却时间按原因拆成两档：

| 原因 | 含义 | 冷却 |
|---|---|---|
| `no-source` / `not-a-roster` / `short-extract` / `wikipedia-unavailable` / `named-N` | 源还没写出来 / 名单还在长 | **1 天**（`LAUNCH_RETRY_DAYS`） |
| `broad-term` / `not-a-work` / 其它未知原因 | 这个主题不是榜单 | 7 天（`SKIP_DAYS`，不变） |

`named-N`（源找到了但少于 `MIN_NAMES = 10` 个名字）算临时：名单会变长，主题本身没判错。
未知原因一律按 7 天处理——宁可慢，也不要把一个被人工标过的词反复拉回来。

## 后果

- 一个上线词最多推迟 1 天进入可发布状态，而不是 7 天。48 小时窗口里我们至少还有
  两次机会（T+24h / T+48h 的 06:30 轮次）。
- 代价：源一直不存在的词会每天被扫一次（1 次 Wikipedia 查询 + 最多 1 次 Fandom 搜索）。
  `SCAN_CAP = 12`、`PAGE_CAP = 2` 不变，单轮总耗时仍在 420 秒超时内；实际增量是
  每天多几个 HTTP 请求。
- 不新增表、不新增字段、不改后台 UI。`skip_is_fresh()` 是唯一改动点，`mark_skip()`
  写的 `roster-skip:<日期>:<原因>` 格式不变，历史行自动按新规则解释。

## 验证

`tests/test_write_pages.py::test_a_missing_source_is_retried_tomorrow_not_next_week`
与 `::test_a_wrong_subject_keeps_the_week_long_freeze`。前者钉住"昨天的源缺失今天要重试"，
后者钉住"错的主题不许被放开"。

## 没做的事

- 没有加"上线词优先插队"的字段。队列本来就按 `trend_score DESC` 排，新游戏在
  Trends 上的分数天然靠前，再加一层优先级是重复机制。
- 没有把 `PAGE_CAP` 调大。每天 3 轮 × 2 篇 = 6 篇，多写不会多排名，只会摊薄。
