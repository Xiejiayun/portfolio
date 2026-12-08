export interface ProjectItem {
  id: string;
  name: string;
  liveUrl: string;
  repoUrl: string;
  preview: {
    src: string;
    alt: string;
  };
  description: string;
  techStack: string[];
}

export interface TrackableLinkMeta {
  id: string;
  label: string;
  url: string;
  group: "flagship" | "social";
}

export const FLAGSHIP_PROJECTS: ProjectItem[] = [
  {
    id: "loomind",
    name: "Loomind",
    liveUrl: "https://loomind.jeremyxie.com",
    repoUrl: "https://github.com/Xiejiayun/loomind",
    preview: {
      src: "/previews/loomind-terminal.svg",
      alt: "Terminal-style mind map diagram for Loomind",
    },
    description:
      "Collaborative mind-mapping canvas with AI branch expansion, step-by-step presentation, and vector PDF/PPTX export.",
    techStack: ["React 19", "TypeScript", "Loro CRDT", "Workers", "D1"],
  },
  {
    id: "sticker",
    name: "StickerJam",
    liveUrl: "https://sticker.jeremyxie.com",
    repoUrl: "https://github.com/Xiejiayun/sticker",
    preview: {
      src: "/previews/sticker-terminal.svg",
      alt: "Terminal-style pixel sticker grid preview for StickerJam",
    },
    description:
      "AI sticker studio that turns a photo or prompt into 9–16 matching stickers with in-browser slicing and background removal.",
    techStack: ["Next.js", "TypeScript", "R2", "OpenNext", "Canvas"],
  },
  {
    id: "games",
    name: "3D Game Center",
    liveUrl: "https://game.jeremyxie.com",
    repoUrl: "https://github.com/Xiejiayun/3DGames",
    preview: {
      src: "/previews/games-terminal.svg",
      alt: "Terminal wireframe 3D first-person shooter gameplay screen",
    },
    description:
      "Browser-based 3D WebGL arcade featuring first-person shooting, racing, light puzzles, and island defense.",
    techStack: ["Three.js", "WebGL", "TypeScript", "Workers"],
  },
];

export const SOCIAL_LINKS: TrackableLinkMeta[] = [
  {
    id: "github-profile",
    label: "GitHub",
    url: "https://github.com/Xiejiayun",
    group: "social",
  },
  {
    id: "portfolio-repo",
    label: "Source",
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
    label: `${p.name} source`,
    url: p.repoUrl,
    group: "flagship" as const,
  })),
  ...SOCIAL_LINKS,
];

export const TRACKABLE_LINK_MAP: Record<string, TrackableLinkMeta> = Object.fromEntries(
  ALL_TRACKABLE_LINKS.map((item) => [item.id, item])
);
