# 关键词去重与分簇 — 2026-10-27

数据源：Google Trends 导出四批（`20261026`、`20261027`、`20261027-2`、`20261027-3`），
归一后 **329 个规范词**；需求用 Google Ads 美国区月搜索量（DataForSEO）标注。
复跑：`node scripts/kw-audit.mjs ../../新站规划/tie-list.org/20261026 …`（见文末）。

## 1. 结论

| 指标 | 值 |
| --- | --- |
| 规范词 | 329 |
| 已覆盖（有页/重定向/待建） | 232 |
| 未覆盖 | 97 |
| 已覆盖需求 | 200,570 / 206,720 月搜 **≈ 97%** |
| 未覆盖需求 | 6,150 月搜 |

覆盖率的瓶颈不是词表，是**收录**：sitemap 179 个 URL 里 GSC 只确认收录约 8 个。
所以本文件的作用是「别再瞎加页」——把剩下的 6,150 需求按对错分类，而不是无脑铺量。

## 2. 去重的四层规则（代码里唯一的判定顺序）

1. **归一**：`canonicalTerm()` 把 `xxx tier list` / `tier list xxx` / `tier list for xxx`
   统一成 `tier list xxx`（`src/lib/terms.js`）。
2. **别名**：`ALIAS_TO_SLUG`（由每个页面的 `term` + `aliases` + `QUERY_ALIASES` 合成）。
   命中即视为同一页。
3. **合并**：`PAGE_REDIRECTS`（重复主题 301 到规范页）。
4. **排除**：`RETIRED_PAGES`（不是主题，或没有可核实的阵容）、
   `PENDING_PAGES`（是真主题，但阵容未经核实，不发布）。

**铁律：一个主题只有一页。** 两个 slug 指向同一个游戏 = 两页互相稀释，比不建更糟。

## 3. 簇表（按需求排序，只列多词簇）

| 需求/月 | 规范页 | 折叠进该页的词 |
| --- | --- | --- |
| 54,310 | `lol-jungle` | jungle 18,100 · jg 18,100 · jgl 18,100 |
| 37,740 | `smash-ultimate` | smash bros 18,100 · super smash bros 18,100 · ssbu 480 · smash 260 |
| 28,010 | `league-of-legends` | league 880 · league classic 20 · lol classic 10 |
| 13,710 | `pokemon` | pokemon go 5,400 · pokemon champions 170 · pokemon tcg pocket 30 |
| 5,800 | `smash-melee` **（本轮新建）** | melee 2,900 · ssbm 2,900 |
| 5,120 | `brawl-stars` | brawl 4,400 |
| 4,440 | `lol-top` | top 4,400 · top lane 40 |
| 2,600 | `heroes-of-the-storm` **（本轮新建）** | hots 1,300 |
| 1,180 | `anime` | anime expedition 390 · anime expeditions 320 ⚠ |
| 1,170 | `genshin-impact` | genshin 1,000 · genshin impact characters 30 |
| 670 | `wow-midnight` | midnight 320 · midnight season 2 30 · wow midnight season 2 30 · midnight dps 20 |
| 670 | `diablo-4` | season 13/14/11/15 共 190 |
| 580 | `limbus-company` | limbus 260 |
| 570 | `overwatch-2` | overwatch 390 · ow 40 |
| 500 | `world-of-warcraft` | wow 480 · wow dps 20 |
| 380 | `honkai-star-rail` | star rail 140 · honkai 70 |
| 350 | `blox-fruits` | blox fruit 170 · blox fruit fruit 10 |
| 340 | `arknights` | arknights 170 |
| 280 | `cookie-run-kingdom` | crk 140 |
| 120 | `wow-forever` | class / pvp / dps / tank / healer 各 10 |
| 90 | `lol-support` | support 70 · support lol 20 |
| 90 | `lol-mid` | mid 70 · mid lane 20 |

单页单词簇（不合并）：`league-of-legends` 27,100、`pokemon-go`→见 §4、
`azur-lane` 5,400、`hearthstone-arena` 2,400、`for-honor` 2,900（本轮新建）、
`brawlhalla` 2,400（本轮新建）、`injustice-2` 1,300（本轮新建）。

## 4. 发现的三类折叠错误

### 4.1 把「不同的游戏」折进「泛页」（最贵）

`src/data/query-aliases.js:82-87` 把四个 Roblox 游戏折进了通用 `anime` 页：

```
"tier list anime expedition"  -> anime
"tier list anime expeditions" -> anime
"tier list anime last stand"  -> anime
"tier list anime origins"     -> anime
"tier list anime zero"        -> anime
```

后果已经发生：本站**唯一一次曝光**就是 `anime zero tier list`，排名 10.0、CTR 0。
不是排名赢了，是 Google 把「Anime Zero」这个游戏的需求记到了 /tier-list/anime 头上，
而那一页答不了。整改方向是**给这些游戏建自己的页**（需要先核实阵容，见 §5），
在建成之前保留 301 比 404 好，但不要再当成「已覆盖」。

同类：`"pokemon go tier list" -> pokemon`（5,400/月）。Pokémon GO 的 PvP 环境
和正作的宝可梦排名不是一个主题。

### 4.2 该折叠但漏了

`dps midnight`（40）没被 `midnight dps` 覆盖——词序不同，`canonicalTerm` 不重排。
下一轮把它加进 `wow-midnight` 的 `aliases`。

### 4.3 不该建页的泛词（已归入退役，别再提）

`champion` 880、`urf` 1,000（就是 LoL 的英雄榜，折进 `league-of-legends`）、
`rivals` 170、`brawler` 40、`3v3` 20、`ai` 10、`solo queue` 10、`ae` 20。
这些词没有唯一主题，建页只会得到一页薄内容。

## 5. 未覆盖 97 项分三堆

### A. 可以建页（真主题 + 阵容可核实）— 下一批

| 词 | 月搜 | 需要的名单元 |
| --- | --- | --- |
| smite | 720 | 神明（~130，建页时取当前 roster 全量） |
| ssb4 | 260 | Wii U/3DS 斗士（58） |
| dbd | 170 | 杀手 + 逃生者 |
| clash royale | 170 | 卡牌 |
| slay the spire 2 | 140 | 角色 + 卡牌 |
| bizarre lineage | 140 | 替身/种族（Roblox） |
| universal tower defense x | 140 | 单位（与 `universal-tower-defense` 是两代，勿合） |
| watcher of realms | 110 | 英雄 |
| clash of critters | 110 | 单位（Roblox） |
| anime squadron | 110 | 单位（Roblox） |
| skullgirls | 70 | 角色 |
| grand summoners | 70 | 单位 |
| raid shadow legends | 50 | 冠军 |
| vampire survivors | 50 | 角色 + 武器 |
| animal crossing villager | 50 | 村民 |
| cookie run（OvenBreak） | 30 | 饼干（与 `cookie-run-kingdom` 不是一作） |
| dokkan | 30 | 角色 |
| feh | 30 | 英雄 |
| gbf | 90 | 角色 |
| lost ark | 20 | 职业 |
| dragon ball legends | 20 | 角色 |
| multiversus | 10 | 斗士 |
| hearthstone battlegrounds | 10 | 英雄 |
| arc raiders weapon | 10 | 武器 |

合计约 **2,510/月**，是本轮之后剩下最值钱的一块。
**建页前提不变**：名单里每一项必须是真实存在的角色/单位，≥10 项；编不出来就留在
`PENDING_PAGES`，不要发布（AGENTS.md 第一条）。

### B. 应该折叠，不建页

`ssb4`→可能并入 `smash-ultimate` 的别名（若决定不单独立页）、`dps midnight`→`wow-midnight`、
`d4 s15`→`diablo-4`、`lineage piece` 与 `bizarre lineage` 需人工确认是否同作、
`anime rangers x` / `anime final quest` / `anime story 2` 等同族 Roblox 游戏先确认是否还在运营。

### C. 需求太低或不确定（11 项 0 搜索量 + 30 项 ≤10）

先不碰。等 A 堆建完、收录问题解决后再回来看。

## 6. 复跑方式

```bash
node scripts/kw-audit.mjs \
  ../../新站规划/tie-list.org/20261026 \
  ../../新站规划/tie-list.org/20261027 \
  ../../新站规划/tie-list.org/20261027-2 \
  ../../新站规划/tie-list.org/20261027-3
```

输出 `coveredKnown` / `uncovered`。**注意**：`resolve()` 先查别名再查 pending，
所以被错误折叠的词会显示成 covered —— §4.1 那批要人工看 `query-aliases.js`。

## 7. 本轮已落地的决定（2026-10-27）

| 词 | 搜索量 | 决定 | 理由 |
| --- | --- | --- | --- |
| `pokemon go tier list` | 5,400 | **建页** `/tier-list/pokemon-go` | 问的是手机游戏的团体战打手，`/tier-list/pokemon` 回答的是正传 RPG，全年不提团体战；折叠等于把问题导到一个不回答它的页面 |
| `urf tier list` | 有量 | **折叠**到 `/tier-list/league-of-legends`（301） | 是一个游戏模式而不是一套独立名单，单独建页只能是薄页 |
| `anime zero` / `anime last stand` / `anime origins` / `anime expeditions` | 各有量 | **留在 PENDING + 301 到 `/anime`** | 这四个 Roblox 游戏的角色名单在可查范围内无法核实到 ≥10 个真实条目；按 AGENTS.md 第一条，编名单比暂时折叠更糟。核实到来源后再按 §5 建页 |

复跑核对：`node scripts/kw-audit.mjs <四个导出目录>` 里这三类词现在应分别显示为
covered（新页）、covered（别名）、covered（pending 别名）。
