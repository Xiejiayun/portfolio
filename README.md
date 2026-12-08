# Jeremy Xie · 塔图因作品之旅

Jeremy Xie 的中英双语个人主页。九个项目分布在九个塔图因 3D 场景中。从拉尔斯水汽农场的 Loomind 出发，经过莫斯埃斯帕集市的贴纸酱和邦塔赛车整备区的 3DGames，最后到达贾瓦沙行车补给站的 xstack。

## 浏览作品

- 使用上一站、下一站按钮或键盘左右方向键沿路线切换。在触屏上可以横向滑动场景。
- 选择「环视场景」后，可以拖动画面或使用旋转按钮观察地标，选择「结束环视」返回浏览。
- 打开项目索引可以直接跳到指定作品。在站点内可切换中文和英文。
- 三款在线产品提供体验和源码入口，六个开源工具提供 GitHub 仓库入口。场景共用同一份项目数据。[项目数据](src/data/projects.ts) · [场景顺序和中英文描述](src/data/expedition.ts)
- 打开项目详情可查看作品介绍和技术栈。「关于」中可以与 Q-09 互动，「统计」中可以查看哪些作品获得了点击。

## 场景和素材

塔图因场景使用 Three.js 和 WebGL。沙丘、双日、建筑和载具通过代码生成，九个站点各有一组地标模型。场景加载期间或设备无法使用 WebGL 时，页面显示由同一渲染器导出的 WebP 静帧。[场景静帧](public/scenes/)

三张产品预览分别来自 Loomind 的主页截图、StickerJam 仓库的画风示例和 3DGames 的《棱镜密室》实机截图。Q-09 的提示音由 Web Audio API 实时合成。Space Grotesk 字体随站点提供。[游戏预览图许可](public/previews/3DGames-LICENSE.txt) · [字体许可](public/fonts/OFL.txt)

## 统计接口

| 接口 | 用途 |
| --- | --- |
| `POST /api/visit` | 记录一次页面浏览。 |
| `POST /api/click` | 按链接 ID 记录作品或仓库的出站点击。 |
| `GET /go/:id` | 记录点击后将访客重定向到对应地址。 |
| `GET /api/stats` | 返回链接累计点击、UTC 当日和最近 12 小时的点击量、最近 12 次点击，以及浏览和互动计数。 |
| `POST /api/poke` | 累加 Q-09 互动计数。 |
| `GET /api/health` | 返回服务状态和存储模式。 |

Cloudflare Worker 使用 D1 保存统计。点击记录包括链接 ID、UTC 时间、国家或地区代码和设备类别。未绑定 D1 时，当前 Worker 实例使用内存计数。仅运行静态前端时，统计保存在当前浏览器。

## 本地开发与验证

使用 Node.js 22.12 或更高版本。

```bash
npm ci
npm test              # 验证场景与项目的对应关系、链接、统计和浏览器回退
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
