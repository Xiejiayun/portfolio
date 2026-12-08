# Jeremy Xie · Cyber Portfolio

Jeremy Xie 的中英双语个人主页，展示独立产品和开源项目。前端使用 React、TypeScript 和 Vite，Cloudflare Worker 提供点击统计，D1 保存累计数据。

## 亮点功能

- **旗舰上线产品矩阵**：展示 [Loomind](https://loomind.jeremyxie.com)、[贴纸酱 StickerJam](https://sticker.jeremyxie.com)、[3DGames Arcade](https://game.jeremyxie.com) 三款独立子域名产品，每张卡片实时展示点击计数与人气冠军标签。
- **开源实验室（Open-Source Foundry）**：收录 Artoo、AcornCards、Aerial、PilotMeter、PPTX OOXML Kernel、xstack，支持按类别筛选。
- **互动伙伴 Q-09** 的光学透镜随指针移动，点击后会回应，音效由 Web Audio API 合成。
- **趣味点击遥测控制台（Edge Telemetry）**：
  - `POST /api/click` & `GET /go/:id`：统计每条产品/源码链接的点击量；
  - `GET /api/stats`：提供人气排行榜、12 小时点击脉冲波形图（UTC）、实时跃迁终端流；
  - `POST /api/visit` 与 `POST /api/poke` 分别累计页面浏览量与 Q-09 互动次数。
  - 活动流展示最近 12 次点击。D1 保存链接标识、UTC 时间、国家或地区代码和设备类别。未绑定 D1 时，计数保存在当前 Worker 实例的内存中。仅打开静态前端时，控制台显示当前浏览器的本地统计。
- **中英双语切换**：默认中文，切换后会记住语言偏好，并保留当前的项目筛选。

三张作品预览分别使用 Loomind 主页截图、StickerJam 项目内的画风示例，以及 3DGames 的《棱镜密室》实机截图。图片和 Space Grotesk 字体随站点提供。

## 本地开发与验证

使用 Node.js 22.12 或更高版本。

```bash
npm ci
npm test              # 验证统计、跳转、浏览器回退和项目数据
npm run build         # TypeScript 校验 + Vite 生产构建
npm run dev           # 启动 Vite 前端热更新预览 (http://localhost:5173)
```

如需同时测试本地 Worker + 本地 D1 持久化统计：

```bash
npm run build
npm run db:local
npm run dev:worker    # 启动 Wrangler 本地完整边缘服务 (http://127.0.0.1:8787)
```

## 部署到 Cloudflare

### Workers、静态资源和 D1

1. 登录 Wrangler：
   ```bash
   npx wrangler login
   ```
2. 创建免费 D1 数据库：
   ```bash
   npx wrangler d1 create portfolio-telemetry
   ```
3. 将命令行返回的 `database_id` 填入 `wrangler.jsonc` 中的 `d1_databases[0].database_id`（并按需取消注释 `routes` 绑定 `jeremyxie.com`）。
4. 初始化远程数据库表结构并部署：
   ```bash
   npm run db:remote
   npm run deploy
   ```

如需从 GitHub 自动部署，可将仓库连接到 Cloudflare **Workers Builds**。完成上述 D1 配置与迁移后，将构建命令设为 `npm run build`，部署命令设为 `npx wrangler deploy`。

### 纯静态托管

在静态托管平台使用 `npm run build` 构建并发布 `dist/` 到站点根路径。产品和源码使用直接链接，按浏览器保存互动统计。
