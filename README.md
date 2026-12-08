# Jeremy Xie · 星际极客工程档案

Jeremy Xie 的中英双语个人主页，采用「Star Wars Geek Datapad / Holonet Engineering Archive」深色极客档案视觉系统与高信息密度索引结构，完全移除 Three.js / WebGL 重渲染，突出实机产品截图、开源档案库与工作坊机器人 Q-09。

## 页面结构

- **首屏档案与在线编队速览**：星际极客主题抬头、醒目的 `May The Force Be With You` 标识，以及三款在线旗舰产品的实机截图速览条。
- **旗舰作品（01—03）**：三款部署在独立子域名上的在线产品——[Loomind](https://loomind.jeremyxie.com)、[贴纸酱 StickerJam](https://sticker.jeremyxie.com) 与 [3DGames Arcade](https://game.jeremyxie.com)。配备全息视口截图展示与点击放大预览（Lightbox）。
- **开源档案库（04—09）**：Artoo、AcornCards、Aerial、PilotMeter、PPTX OOXML Kernel 与 xstack，支持按类别筛选、原地手风琴展开工程亮点与直达 GitHub 仓库。
- **开发者档案与宇航技工机器人 Q-09**：工程简介、技术矩阵，以及常驻右侧的 Q-09 手作 SVG 机器人（指针追踪光学镜头 + Web Audio 实时合成音效）。
- **星际传输尾标**：醒目的 `May The Force Be With You` 全宽星际传输标语横幅。
- **独立遥测页（`/stats`）**：主页不展示任何统计入口或点击计数，也不拉取 `/api/stats`。直接访问 `/stats`（或兼容锚点 `/#telemetry`）按需懒加载完整遥测控制台。

## 素材与许可

三张产品预览分别来自 Loomind 的主页截图、StickerJam 仓库的画风示例和 3DGames 的《棱镜密室》实机截图。Space Grotesk 字体随站点提供。[游戏预览图许可](public/previews/3DGames-LICENSE.txt) · [字体许可](public/fonts/OFL.txt)

## 统计接口

| 接口 | 用途 |
| --- | --- |
| `POST /api/visit` | 记录一次页面浏览。 |
| `POST /api/click` | 按链接 ID 静默记录作品或仓库的出站点击。 |
| `GET /go/:id` | 记录点击后将访客重定向到对应地址。 |
| `GET /api/stats` | 返回链接累计点击、UTC 当日和最近 12 小时的点击量、最近 12 次点击，以及浏览和互动计数（仅在 `/stats` 页面读取）。 |
| `POST /api/poke` | 累加 Q-09 互动计数。 |
| `GET /api/health` | 返回服务状态和存储模式。 |

Cloudflare Worker 使用 D1 保存统计。未绑定 D1 时，当前 Worker 实例使用内存计数；仅运行静态前端时，统计保存在当前浏览器。

## 本地开发与验证

使用 Node.js 22.12 或更高版本。

```bash
npm ci
npm test              # 验证项目目录、素材完整性、静默上报与 Worker 统计接口
npm run build         # TypeScript 校验 + Vite 生产构建
npm run dev           # 启动 Vite 前端热更新预览 (http://localhost:5173)
```

## CI / CD（GitHub Actions + Cloudflare Workers）

- **CI (`.github/workflows/ci.yml`)**：在所有 PR 与 `main` 推送时运行 `npm run typecheck`、`npm test`、`npm run build` 及 `wrangler deploy --dry-run`。
- **CD (`.github/workflows/cd.yml`)**：推送到 `main` 或手动 `workflow_dispatch` 时运行完整校验，并通过 `scripts/prepare-wrangler-config.mjs` 动态注入生产 D1 数据库 ID 与自定义域名，自动执行远端 D1 迁移、部署 Cloudflare Worker 及线上健康检查（`/api/health`）。
  - 仓库 Variables：`CLOUDFLARE_ACCOUNT_ID`、`CLOUDFLARE_D1_DATABASE_ID`、`CLOUDFLARE_CUSTOM_DOMAIN`（如 `jeremyxie.com`）。
  - 仓库 Secret：`CLOUDFLARE_API_TOKEN`（需包含 `Workers Scripts:Edit`、`Workers Routes:Edit`、`Account Settings:Read`、`D1:Edit` 权限）。
