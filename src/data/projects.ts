export type Locale = "zh" | "en";

export type ProjectTier = "flagship" | "lab";

export type AccentTone = "cyan" | "magenta" | "amber" | "violet" | "emerald";

export interface LocalizedText {
  zh: string;
  en: string;
}

export interface ProjectItem {
  id: string;
  name: LocalizedText;
  subtitle: LocalizedText;
  tier: ProjectTier;
  accent: AccentTone;
  status?: LocalizedText;
  liveUrl?: string;
  repoUrl: string;
  preview?: { src: string; alt: LocalizedText };
  description: LocalizedText;
  highlights: {
    zh: string[];
    en: string[];
  };
  techStack: string[];
  category: LocalizedText;
}

export interface TrackableLinkMeta {
  id: string;
  label: LocalizedText;
  url: string;
  group: "flagship" | "lab" | "social";
  accent: AccentTone;
}

export const FLAGSHIP_PROJECTS: ProjectItem[] = [
  {
    id: "loomind",
    name: { zh: "Loomind", en: "Loomind" },
    subtitle: {
      zh: "协作思维导图与演示",
      en: "Collaborative mind mapping",
    },
    tier: "flagship",
    accent: "cyan",
    liveUrl: "https://loomind.jeremyxie.com",
    repoUrl: "https://github.com/Xiejiayun/loomind",
    preview: {
      src: "/previews/loomind.webp",
      alt: {
        zh: "Loomind 深色工作区入口和下方的导图预览",
        en: "Loomind’s dark workspace landing page with a mind map preview",
      },
    },
    category: {
      zh: "效率与 AI 共创",
      en: "AI Productivity",
    },
    description: {
      zh: "和同伴在一张画布上整理想法，让 AI 帮忙展开分支。完成后，沿着导图逐步讲解，或把它导出成幻灯片。",
      en: "Sketch ideas on a shared canvas and let AI help expand a branch. Present the map one step at a time or export it as a slide deck.",
    },
    highlights: {
      zh: ["9 种导图结构，14 套模板", "多人同步编辑与版本回溯", "导入 .xmind，导出矢量 PDF 或 PPTX"],
      en: ["9 map structures and 14 templates", "Live editing with version history", "Import .xmind and export vector PDF or PPTX"],
    },
    techStack: ["React 19", "TypeScript", "Loro CRDT", "Cloudflare Workers", "D1"],
  },
  {
    id: "sticker",
    name: { zh: "贴纸酱 StickerJam", en: "StickerJam" },
    subtitle: {
      zh: "AI 表情包工坊",
      en: "AI sticker studio",
    },
    tier: "flagship",
    accent: "magenta",
    liveUrl: "https://sticker.jeremyxie.com",
    repoUrl: "https://github.com/Xiejiayun/sticker",
    preview: {
      src: "/previews/sticker.webp",
      alt: {
        zh: "贴纸酱的三种画风样例，分别是宝箱、青蛙和机器人贴纸",
        en: "StickerJam samples showing a pixel-art treasure chest, an illustrated frog and a toy robot",
      },
    },
    category: {
      zh: "AI 创意生成",
      en: "AI Creative Studio",
    },
    description: {
      zh: "从一张照片或一句描述开始，一次生成 9 张或 16 张同角色表情。在浏览器里切图、去背景，再打包发到微信或 Telegram。",
      en: "Start with a photo or a prompt to make 9 or 16 stickers of the same character. Slice the sheet, remove backgrounds and export a pack for WeChat or Telegram.",
    },
    highlights: {
      zh: ["18 种画风，19 套聊天主题", "按原始分辨率切图", "支持 12 种语言"],
      en: ["18 art styles and 19 themes", "Slice at the original resolution", "Available in 12 languages"],
    },
    techStack: ["Next.js", "TypeScript", "Cloudflare R2", "OpenNext", "Canvas"],
  },
  {
    id: "games",
    name: { zh: "3DGames Arcade", en: "3DGames Arcade" },
    subtitle: {
      zh: "浏览器 3D 游戏厅",
      en: "A 3D arcade for the browser",
    },
    tier: "flagship",
    accent: "amber",
    liveUrl: "https://game.jeremyxie.com",
    repoUrl: "https://github.com/Xiejiayun/3DGames",
    preview: {
      src: "/previews/games.webp",
      alt: {
        zh: "《棱镜密室》实机画面，光束在多层石台之间反射",
        en: "A Prism Vault puzzle with beams of light bouncing between stone platforms",
      },
    },
    category: {
      zh: "3D WebGL 互动娱乐",
      en: "3D WebGL Arcade",
    },
    description: {
      zh: "八款用 Three.js 做的小游戏。可以在《极速卡丁车》跑一圈，在《棱镜密室》用镜子引导光束，也可以到《浮空要塞》守住一座岛。",
      en: "Eight games built with Three.js. Take a lap in Turbo Kart, guide light through mirrors in Prism Vault, or defend a floating island in Skyhold Bastion.",
    },
    highlights: {
      zh: ["在浏览器中直接游玩", "通过实机截图选择游戏", "中英文游戏大厅"],
      en: ["Play directly in the browser", "Choose a game from in-game screenshots", "English and Chinese arcade menu"],
    },
    techStack: ["Three.js", "WebGL", "HTML5 Audio", "Cloudflare Workers"],
  },
];

export const LAB_PROJECTS: ProjectItem[] = [
  {
    id: "artoo",
    name: { zh: "Artoo", en: "Artoo" },
    subtitle: {
      zh: "人与 AI 团队的协作台",
      en: "A workspace for people and AI agents",
    },
    tier: "lab",
    accent: "cyan",
    status: {
      zh: "开源预览",
      en: "Open preview",
    },
    repoUrl: "https://github.com/Xiejiayun/artoo",
    category: {
      zh: "Agent 基础设施",
      en: "Agent Infra",
    },
    description: {
      zh: "在网页上把任务交给连接的 Windows 主机，跟踪 Agent 的执行记录，和团队一起审阅产物。",
      en: "Assign work to a connected Windows machine, follow the agent’s run from the web and review its output with your team.",
    },
    highlights: {
      zh: ["Web + Windows 多端协同", "全链路可审计审批与产物追踪"],
      en: ["Web + Windows daemon sync", "Auditable approvals & artifact trail"],
    },
    techStack: ["TypeScript", "Node.js", "Multi-Agent"],
  },
  {
    id: "acorncards",
    name: { zh: "橡果词卡 AcornCards", en: "AcornCards" },
    subtitle: {
      zh: "本地英语词卡工作台",
      en: "A local English flashcard studio",
    },
    tier: "lab",
    accent: "emerald",
    repoUrl: "https://github.com/Xiejiayun/acorncards",
    category: {
      zh: "教育与创作工具",
      en: "EdTech Studio",
    },
    description: {
      zh: "按学习场景制作双语词卡，听发音、翻卡自测，再把卡片和练习纸导出成可打印的 PDF。",
      en: "Make bilingual decks for a learning goal, listen to each word and quiz yourself. Export the cards and worksheets as printable PDFs.",
    },
    highlights: {
      zh: ["按学习方向分组的词表", "听音练习与 A4 词卡导出"],
      en: ["Decks for different learning goals", "Listening practice and A4 print layouts"],
    },
    techStack: ["Next.js", "TypeScript", "Prisma", "SQLite"],
  },
  {
    id: "aerial",
    name: { zh: "Aerial", en: "Aerial" },
    subtitle: {
      zh: "本地 Copilot 网关",
      en: "A local GitHub Copilot gateway",
    },
    tier: "lab",
    accent: "violet",
    status: {
      zh: "npm 已发布",
      en: "npm package",
    },
    repoUrl: "https://github.com/Xiejiayun/aerial",
    category: {
      zh: "开发者工具",
      en: "DevTools",
    },
    description: {
      zh: "用自己的 Copilot 订阅连接 Codex CLI、Claude Code 和图像客户端。网关在本机运行并保存凭据。",
      en: "Connect Codex CLI, Claude Code and image clients to your own Copilot subscription. The gateway runs and stores credentials on your machine.",
    },
    highlights: {
      zh: ["监听本机回环地址", "支持命令行与图像客户端"],
      en: ["Listens on the local loopback address", "Supports CLI and image clients"],
    },
    techStack: ["Node.js", "JavaScript", "HTTP Proxy"],
  },
  {
    id: "pilotmeter",
    name: { zh: "PilotMeter", en: "PilotMeter" },
    subtitle: {
      zh: "Copilot CLI 用量监控",
      en: "A desktop meter for Copilot CLI",
    },
    tier: "lab",
    accent: "amber",
    status: {
      zh: "Windows 预览",
      en: "Windows preview",
    },
    repoUrl: "https://github.com/Xiejiayun/PilotMeter",
    category: {
      zh: "可观测性与桌面端",
      en: "Observability",
    },
    description: {
      zh: "在 Windows 桌面查看多个 Copilot 账号的额度和本机用量记录。点一下桌面小宠物，就能打开监控台。",
      en: "Check account quotas and local usage records on Windows. Click a desktop pet to open the dashboard and switch between Copilot accounts.",
    },
    highlights: {
      zh: ["单文件 EXE · 无需 Electron", "10 款可爱桌面交互小挂件"],
      en: ["Single Windows executable", "10 interactive desktop pets"],
    },
    techStack: ["JavaScript", "SQLite", "WebView2", "Tailwind"],
  },
  {
    id: "pptx",
    name: { zh: "PPTX OOXML Kernel", en: "PPTX OOXML Kernel" },
    subtitle: {
      zh: "PPTX 文件编辑内核",
      en: "A TypeScript engine for editing PPTX",
    },
    tier: "lab",
    accent: "magenta",
    status: {
      zh: "npm 预览版",
      en: "npm preview",
    },
    repoUrl: "https://github.com/Xiejiayun/pptx",
    category: {
      zh: "文档引擎",
      en: "Document Engine",
    },
    description: {
      zh: "用 TypeScript 编辑已有幻灯片。内核只修改对应的 XML 片段，保留其余部件和未知扩展。",
      en: "Edit existing slide decks in TypeScript. The engine patches the affected XML spans and preserves other parts, including unknown extensions.",
    },
    highlights: {
      zh: ["局部 XML Patch 不破坏原样式", "面向自动化文档流水线设计"],
      en: ["Source-span XML diff patching", "Built for high-fidelity automation"],
    },
    techStack: ["TypeScript", "OOXML", "OPC Graph"],
  },
  {
    id: "xstack",
    name: { zh: "xstack", en: "xstack" },
    subtitle: {
      zh: "工程自动化技能库",
      en: "Reusable skills for coding agents",
    },
    tier: "lab",
    accent: "cyan",
    repoUrl: "https://github.com/Xiejiayun/xstack",
    category: {
      zh: "工程自动化",
      en: "Automation",
    },
    description: {
      zh: "把日常工程流程整理成可安装的 Agent Skills，例如用独立 Git 工作区完成开发、验证与合并。",
      en: "Install engineering workflows as agent skills, including one that develops, verifies and merges a change from its own Git worktree.",
    },
    highlights: {
      zh: ["兼容三大主流 AI 编码 Agent", "包含 Worktree 自动交付等工程流"],
      en: ["Cross-agent Skills CLI ready", "Includes worktree autopilot workflows"],
    },
    techStack: ["PowerShell", "Shell", "Agent Skills"],
  },
];

export const SOCIAL_LINKS: TrackableLinkMeta[] = [
  {
    id: "github-profile",
    label: { zh: "GitHub 主页", en: "GitHub Profile" },
    url: "https://github.com/Xiejiayun",
    group: "social",
    accent: "cyan",
  },
  {
    id: "portfolio-repo",
    label: { zh: "本站源码", en: "Site Source" },
    url: "https://github.com/Xiejiayun/portfolio",
    group: "social",
    accent: "magenta",
  },
];

export const ALL_TRACKABLE_LINKS: TrackableLinkMeta[] = [
  ...FLAGSHIP_PROJECTS.map((p) => ({
    id: p.id,
    label: p.name,
    url: p.liveUrl ?? p.repoUrl,
    group: "flagship" as const,
    accent: p.accent,
  })),
  ...FLAGSHIP_PROJECTS.map((p) => ({
    id: `${p.id}-repo`,
    label: { zh: `${p.name.zh} 源码`, en: `${p.name.en} source` },
    url: p.repoUrl,
    group: "flagship" as const,
    accent: p.accent,
  })),
  ...LAB_PROJECTS.map((p) => ({
    id: p.id,
    label: p.name,
    url: p.repoUrl,
    group: "lab" as const,
    accent: p.accent,
  })),
  ...SOCIAL_LINKS,
];

export const TRACKABLE_LINK_MAP: Record<string, TrackableLinkMeta> = Object.fromEntries(
  ALL_TRACKABLE_LINKS.map((item) => [item.id, item])
);
