export type Locale = "zh" | "en";

export interface LocalizedText {
  zh: string;
  en: string;
}

export interface ProjectItem {
  id: string;
  name: LocalizedText;
  subtitle: LocalizedText;
  liveUrl: string;
  repoUrl: string;
  preview: { src: string; alt: LocalizedText };
  description: LocalizedText;
  highlights: {
    zh: string[];
    en: string[];
  };
  techStack: string[];
}

export interface TrackableLinkMeta {
  id: string;
  label: LocalizedText;
  url: string;
  group: "flagship" | "social";
}

export const FLAGSHIP_PROJECTS: ProjectItem[] = [
  {
    id: "loomind",
    name: { zh: "Loomind", en: "Loomind" },
    subtitle: {
      zh: "协作思维导图与演示",
      en: "Collaborative mind mapping",
    },
    liveUrl: "https://loomind.jeremyxie.com",
    repoUrl: "https://github.com/Xiejiayun/loomind",
    preview: {
      src: "/previews/loomind-terminal.svg",
      alt: {
        zh: "Loomind 终端风格思维导图界面：中心节点向外展开分支与协作光标",
        en: "Terminal-style mind map visualization of Loomind with branching nodes and collaborator cursor",
      },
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
    liveUrl: "https://sticker.jeremyxie.com",
    repoUrl: "https://github.com/Xiejiayun/sticker",
    preview: {
      src: "/previews/sticker-terminal.svg",
      alt: {
        zh: "StickerJam 终端风格表情包切图网格，展示像素风青蛙、宝箱、猫咪与飞船贴纸",
        en: "Terminal-style pixel sticker sheet preview for StickerJam with grid slice guides",
      },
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
    liveUrl: "https://game.jeremyxie.com",
    repoUrl: "https://github.com/Xiejiayun/3DGames",
    preview: {
      src: "/previews/games-terminal.svg",
      alt: {
        zh: "3D Game Center 终端线框风格第一人称 3D 枪击游戏画面，准星锁定空中目标并发射激光",
        en: "Terminal-style 3D wireframe first-person shooter gameplay screen for 3D Game Center",
      },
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

export const SOCIAL_LINKS: TrackableLinkMeta[] = [
  {
    id: "github-profile",
    label: { zh: "GitHub 主页", en: "GitHub Profile" },
    url: "https://github.com/Xiejiayun",
    group: "social",
  },
  {
    id: "portfolio-repo",
    label: { zh: "本站源码", en: "Site Source" },
    url: "https://github.com/Xiejiayun/portfolio",
    group: "social",
  },
];

export const ALL_TRACKABLE_LINKS: TrackableLinkMeta[] = [
  ...FLAGSHIP_PROJECTS.map((p) => ({
    id: p.id,
    label: p.name,
    url: p.liveUrl,
    group: "flagship" as const,
  })),
  ...FLAGSHIP_PROJECTS.map((p) => ({
    id: `${p.id}-repo`,
    label: { zh: `${p.name.zh} 源码`, en: `${p.name.en} source` },
    url: p.repoUrl,
    group: "flagship" as const,
  })),
  ...SOCIAL_LINKS,
];

export const TRACKABLE_LINK_MAP: Record<string, TrackableLinkMeta> = Object.fromEntries(
  ALL_TRACKABLE_LINKS.map((item) => [item.id, item])
);
