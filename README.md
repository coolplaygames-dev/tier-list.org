# tier-list.org — 源代码、部署架构与全历史数据说明

## 1. 资产概览与报价
- **排位与标签**：`#86` ｜ `高历史流量站` ｜ `最终208站交付包`
- **域名注册商**：`Spaceship主号`（Spaceship 站内免费 Push 秒过户）
- **注册日期 / 到期日期**：`2026-10-26` / `2027-10-26`
- **域名成本 / 3 倍参考价**：`$6.85`（Spaceship标准.org）→ **`$20.55`**（约 `¥149`）
- **历史真实成交**：**`0` 单 / `$0.00`**（数据核验来源：-）
- **站点定位**：Tier List Maker — Create & Share Tier Lists Free

## 2. 技术栈与部署架构
- **部署架构**：`Cloudflare Worker 独立项目`
- **数据/存储依赖**：`D1 数据库 + R2 对象存储`
- **源码完备度**：`完整源码已就绪`
- **本目录核心文件**：`.agent`、`.github`、`.gitignore`、`.pytest_cache`、`.seo-sop`、`AGENTS.md`、`AUDIT.md`、`CONTENT_QA.md`、`DONE_LIST.md`、`IMPLEMENTATION_PLAN.md`、`RELEASE_REPORT.md`、`RELEASE_SCOPE.md`
- **可用构建脚本**：
- `npm run dev`：`wrangler dev`
- `npm run test`：`node --test tests/*.test.mjs`
- `npm run lint`：`eslint src public scripts tests`
- `npm run typecheck`：`tsc -p tsconfig.json`
- `npm run test:e2e`：`node scripts/core-e2e.mjs`
- `npm run build`：`wrangler deploy --dry-run --outdir artifacts/build`

## 3. 全历史流量与搜索数据（截至 2026-12-09）
| 数据源 | 历史累计核心指标 | 补充指标 |
|---|---:|---:|
| **Google Search Console (GSC)** | **`5`** 点击 | 曝光 `158` ｜ 近28天 `5` 点击 ｜ 已出词 `53` |
| **Google Analytics 4 (GA4)** | **`1,553`** 活跃用户 | 浏览量 `2,319` PV |
| **Plausible Analytics** | **`1,091`** 独立访客 | 浏览量 `1,987` PV |
| **PVUV 自建统计** | **`2,790`** 独立访客 | 浏览量 `3,319` PV |
| **Bing Webmaster** | **`0`** 点击 | Sitemap `153` 页 ｜ 巡检收录 `5/58` |

- 完整历史 JSON 与 Top 搜索词明细见：`../../02-全量历史网站数据（GSC-GA4-Plausible-PVUV-收录）/by-domain/tier-list.org/metrics.json`

## 4. 小白人工 / AI Agent 一键部署步骤
1. **替换密钥与统计 ID**：对照 `../../03-架构说明与小白一键部署手册/07-环境变量与密钥替换清单（已全量脱敏）.md` 填入你自己的 GA4 / Stripe / AI API Key（本目录已彻底清除原站主全部 `.env` 与密钥）。
2. **登录 Cloudflare 并一键部署**：
   ```bash
   cd "SaaS网站源代码及部署架构/tier-list.org"
   npx wrangler login
   npm install && npx wrangler deploy
   ```
3. **绑定域名与验证收录**：在 Cloudflare 绑定 `tier-list.org` 与 `www.tier-list.org`，访问 `https://tier-list.org/` 确认返回 HTTP 200，并在 GSC 提交 `https://tier-list.org/sitemap.xml`。
4. **交给 AI 助手全自动执行**：直接把本 `README.md` 与 `../../03-架构说明与小白一键部署手册/06-买方AI-Agent一键接管自动化Prompt包.md` 一起发给 Cursor / Claude Code / Antigravity 即可。
"# tier-list.org" 
