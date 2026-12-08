# May the Force be with You · Jeremy Xie

简洁的荧光绿 CRT Terminal 风格中英双语个人主页，部署于 Cloudflare Workers。

## 页面结构

- **首屏原力通讯（`TerminalHero`）**：醒目的 ASCII 艺术字 `MAY THE FORCE BE WITH YOU` 与极简星战终端氛围，弱化作者名称展示。
- **开发者简介（`WhoamiSection`）**：终端 `$ whoami --verbose` 格式，展示姓名（Jeremy Xie）、居住地（中国南通）、当前角色（AI Agent Engineer）、过往技术栈（Java、Python、TypeScript、C# 等）及 GitHub 主页。
- **三大在线项目（`ProjectsSection`）**：[Loomind](https://loomind.jeremyxie.com)、[StickerJam](https://sticker.jeremyxie.com) 与 [3D Game Center](https://game.jeremyxie.com)，均配备定制 CRT 终端风格 SVG 预览图（3D Game Center 为第一人称 3D 枪击游戏线框画面），支持点击放大预览。
- **交互命令行（`TerminalShell`）**：支持 `help`、`whoami`、`projects`、`open <name>`、`force`、`github`、`clear` 等快捷指令。
- **独立统计页（`/stats`）**：主页不展示统计入口，直接访问 `/stats` 懒加载查看访问与点击统计。

## 统计接口

| 接口 | 用途 |
| --- | --- |
| `POST /api/visit` | 记录一次页面浏览。 |
| `POST /api/click` | 按链接 ID 静默记录作品或仓库的出站点击。 |
| `GET /go/:id` | 记录点击后将访客重定向到对应地址。 |
| `GET /api/stats` | 返回链接累计点击、UTC 当日与近 12 小时趋势、最近点击和浏览数。 |
| `GET /api/health` | 返回服务状态和存储模式。 |

Cloudflare Worker 使用 D1 保存统计；未绑定 D1 时回退至内存计数，纯静态托管时回退至浏览器本地存储。

## 本地开发与验证

使用 Node.js 22.12 或更高版本：

```bash
npm ci
npm test        # 验证项目目录、终端预览素材与 Worker 统计接口
npm run build   # TypeScript 校验 + Vite 生产构建
npm run dev     # 启动 Vite 前端热更新预览 (http://localhost:5173)
```

## CI / CD（GitHub Actions + Cloudflare Workers）

- **CI (`.github/workflows/ci.yml`)**：PR 与 `main` 推送时执行 `npm run typecheck`、`npm test`、`npm run build` 及 `wrangler deploy --dry-run`。
- **CD (`.github/workflows/cd.yml`)**：推送至 `main` 或手动触发时通过 `scripts/prepare-wrangler-config.mjs` 注入生产 D1 与自定义域名，自动执行远端迁移、部署及 `/api/health` 健康检查。
