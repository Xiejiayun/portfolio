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
      src: "/previews/loomind-terminal.svg",
      alt: {
        zh: "Loomind 终端风格思维导图界面：中心节点向外展开分支与协作光标",
        en: "Terminal-style mind map visualization of Loomind with branching nodes and collaborator cursor",
      },
    },
    category: {
      zh: "AI 协作画布",
      en: "AI Productivity",
    },
    description: {
      zh: "在一张多人实时画布上梳理想法，让 AI 帮忙展开分支。完成后可沿着导图逐步演示，或直接导出矢量 PDF 与 PPTX。",
      en: "Sketch ideas on a shared real-time canvas with AI branch expansion. Present node by node or export to vector PDF and PPTX.",
    },
    highlights: {
      zh: ["9 种导图结构，14 套模板", "Loro CRDT 多人同步与版本回溯", "导入 .xmind，导出 PDF / PPTX"],
      en: ["9 map structures & 14 templates", "Loro CRDT live sync & history", "Import .xmind, export PDF / PPTX"],
    },
    techStack: ["React 19", "TypeScript", "Loro CRDT", "Cloudflare Workers", "D1"],
  },
  {
    id: "sticker",
    name: { zh: "StickerJam", en: "StickerJam" },
    subtitle: {
      zh: "AI 表情包工坊",
      en: "AI sticker studio",
    },
    tier: "flagship",
    accent: "magenta",
    liveUrl: "https://sticker.jeremyxie.com",
    repoUrl: "https://github.com/Xiejiayun/sticker",
    preview: {
      src: "/previews/sticker-terminal.svg",
      alt: {
        zh: "StickerJam 终端风格表情包切图网格，展示像素风青蛙、宝箱、猫咪与飞船贴纸",
        en: "Terminal-style pixel sticker sheet preview for StickerJam with grid slice guides",
      },
    },
    category: {
      zh: "AI 创意生成",
      en: "AI Creative Studio",
    },
    description: {
      zh: "从一张照片或一句描述开始，一次生成 9~16 张同角色表情包。在浏览器中精准切图、去背景并打包导出至微信或 Telegram。",
      en: "Start from a photo or prompt to generate 9–16 consistent character stickers. Slice at original resolution, remove backgrounds, and export packs.",
    },
    highlights: {
      zh: ["18 种画风，19 套聊天主题", "浏览器内原分辨率切图与去背景", "支持 12 种语言与一键打包"],
      en: ["18 art styles & 19 chat themes", "In-browser original-res slicing", "12 languages & pack export"],
    },
    techStack: ["Next.js", "TypeScript", "Cloudflare R2", "OpenNext", "Canvas"],
  },
  {
    id: "games",
    name: { zh: "3D Game Center", en: "3D Game Center" },
    subtitle: {
      zh: "浏览器 3D 游戏中心",
      en: "Browser 3D game center",
    },
    tier: "flagship",
    accent: "amber",
    liveUrl: "https://game.jeremyxie.com",
    repoUrl: "https://github.com/Xiejiayun/3DGames",
    preview: {
      src: "/previews/games-terminal.svg",
      alt: {
        zh: "3D Game Center 终端线框风格第一人称 3D 枪击游戏画面，准星锁定空中目标并发射激光",
        en: "Terminal-style 3D wireframe first-person shooter gameplay screen for 3D Game Center",
      },
    },
    category: {
      zh: "3D WebGL 游戏",
      en: "3D WebGL Games",
    },
    description: {
      zh: "多款基于 Three.js 打造的浏览器 3D 游戏合集，包含第一人称射击、极速赛车、光束解谜与空岛塔防，无需下载即开即玩。",
      en: "A collection of Three.js 3D browser games featuring first-person shooting, arcade racing, light puzzles, and island defense—playable instantly.",
    },
    highlights: {
      zh: ["浏览器零下载 60fps 畅玩", "涵盖 3D 射击、竞速、解谜等玩法", "中英文双语游戏大厅"],
      en: ["Zero-install 60fps WebGL play", "3D shooter, racing, puzzle & defense", "Bilingual EN / ZH game lobby"],
    },
    techStack: ["Three.js", "WebGL", "TypeScript", "Cloudflare Workers"],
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
      zh: "在 Windows 桌面查看多个 Copilot 账号的额度和本机用量记录。",
      en: "Check account quotas and local usage records on Windows across multiple Copilot accounts.",
    },
    highlights: {
      zh: ["单文件 EXE · 无需 Electron", "多账号额度与本机用量统计"],
      en: ["Single Windows executable", "Multi-account quota & usage stats"],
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
      zh: ["兼容主流 AI 编码 Agent", "包含 Worktree 自动交付等工程流"],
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
