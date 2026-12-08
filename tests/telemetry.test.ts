import { existsSync, readdirSync, readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  ALL_TRACKABLE_LINKS,
  FLAGSHIP_PROJECTS,
  SOCIAL_LINKS,
  TRACKABLE_LINK_MAP,
} from "../src/data/projects";
import { handleApiRequest } from "../worker/index";
import { getTelemetrySnapshot, recordClick, resetMemoryTelemetry } from "../worker/telemetry";

describe("Worker Telemetry API", () => {
  beforeEach(() => {
    resetMemoryTelemetry();
  });
  afterEach(() => vi.useRealTimers());

  it("responds with health metadata on GET /api/health", async () => {
    const req = new Request("https://jeremyxie.com/api/health");
    const res = await handleApiRequest(req, {});
    expect(res?.status).toBe(200);
    const body = (await res?.json()) as { ok: boolean; storage: string };
    expect(body.ok).toBe(true);
    expect(body.storage).toBe("memory");
  });

  it("records clicks via POST /api/click and exposes counts in GET /api/stats", async () => {
    const clickReq = new Request("https://jeremyxie.com/api/click", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "cf-ipcountry": "CN",
        "user-agent": "Mozilla/5.0 Chrome/130",
      },
      body: JSON.stringify({ linkId: "loomind" }),
    });
    const clickRes = await handleApiRequest(clickReq, {});
    expect(clickRes?.status).toBe(200);
    const clickBody = (await clickRes?.json()) as { ok: boolean; clicks: number };
    expect(clickBody.ok).toBe(true);
    expect(clickBody.clicks).toBe(1);

    const stickerReq = new Request("https://jeremyxie.com/api/click", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ linkId: "sticker" }),
    });
    await handleApiRequest(stickerReq, {});

    const statsRes = await handleApiRequest(new Request("https://jeremyxie.com/api/stats"), {});
    expect(statsRes?.status).toBe(200);
    const snapshot = (await statsRes?.json()) as {
      totalClicks: number;
      todayClicks: number;
      links: Record<string, { clicks: number }>;
      recentPulses: Array<{ linkId: string; country: string }>;
      hourlyTrend: Array<{ hour: string; clicks: number }>;
    };

    expect(snapshot.totalClicks).toBe(2);
    expect(snapshot.todayClicks).toBe(2);
    expect(snapshot.links.loomind.clicks).toBe(1);
    expect(snapshot.links.sticker.clicks).toBe(1);
    expect(snapshot.recentPulses.length).toBe(2);
    expect(snapshot.recentPulses[1].country).toBe("CN");
    expect(snapshot.hourlyTrend).toHaveLength(12);
  });

  it("rejects unknown linkIds with 400", async () => {
    const req = new Request("https://jeremyxie.com/api/click", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ linkId: "not-a-real-link" }),
    });
    const res = await handleApiRequest(req, {});
    expect(res?.status).toBe(400);
  });

  it("keeps daily and hourly totals after the recent activity feed fills", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-03-10T23:59:00Z"));
    const req = new Request("https://jeremyxie.com/api/click");
    for (let i = 0; i < 201; i++) await recordClick({}, "loomind", req);
    const evening = await getTelemetrySnapshot({});
    expect(evening.recentPulses).toHaveLength(12);
    expect(evening.todayClicks).toBe(201);
    expect(evening.hourlyTrend.at(-1)?.clicks).toBe(201);

    vi.setSystemTime(new Date("2026-03-11T00:01:00Z"));
    const morning = await getTelemetrySnapshot({});
    expect(morning.todayClicks).toBe(0);
    expect(morning.hourlyTrend.at(-2)?.clicks).toBe(201);
  });

  it("tracks /api/visit counter", async () => {
    await handleApiRequest(new Request("https://jeremyxie.com/api/visit", { method: "POST" }), {});
    await handleApiRequest(new Request("https://jeremyxie.com/api/visit", { method: "POST" }), {});

    const statsRes = await handleApiRequest(new Request("https://jeremyxie.com/api/stats"), {});
    const snapshot = (await statsRes?.json()) as { pageViews: number };
    expect(snapshot.pageViews).toBe(2);
  });

  it("redirects /go/:id to target product URL and increments telemetry", async () => {
    const res = await handleApiRequest(new Request("https://jeremyxie.com/go/games"), {});
    expect(res?.status).toBe(302);
    expect(res?.headers.get("location")).toBe("https://game.jeremyxie.com");

    const statsRes = await handleApiRequest(new Request("https://jeremyxie.com/api/stats"), {});
    const snapshot = (await statsRes?.json()) as { links: Record<string, { clicks: number }> };
    expect(snapshot.links.games.clicks).toBe(1);
  });
});

describe("Telemetry client behavior", () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("silently posts /api/click without calling GET /api/stats", async () => {
    const fetchMock = vi.fn(async (input: string | URL | Request) => {
      const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
      if (url === "/api/click") {
        return new Response(JSON.stringify({ ok: true, clicks: 1 }), {
          status: 200,
          headers: { "content-type": "application/json" },
        });
      }
      throw new Error(`Unexpected fetch URL: ${url}`);
    });
    vi.stubGlobal("fetch", fetchMock);
    vi.resetModules();

    const { trackClick } = await import("../src/lib/telemetryClient");
    await trackClick("loomind");

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/click",
      expect.objectContaining({
        method: "POST",
        keepalive: true,
      })
    );
  });

  it("counts a visit once, keeps simultaneous clicks and rolls the chart into the next UTC day on static hosting", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-03-10T23:55:00Z"));
    const stored = new Map<string, string>();
    vi.stubGlobal("window", {
      localStorage: {
        getItem: (key: string) => stored.get(key) ?? null,
        setItem: (key: string, value: string) => stored.set(key, value),
      },
    });
    vi.stubGlobal("fetch", () => Promise.resolve(new Response("<html></html>")));
    vi.resetModules();
    const { fetchStats, trackClick, trackVisit } = await import("../src/lib/telemetryClient");

    await Promise.all([trackVisit(), trackVisit()]);
    await Promise.all([trackClick("loomind"), trackClick("loomind")]);
    const evening = await fetchStats();
    expect(evening).toMatchObject({ source: "local", pageViews: 1, totalClicks: 2, todayClicks: 2 });
    expect(evening.links.loomind.clicks).toBe(2);
    expect(evening.hourlyTrend.at(-1)?.clicks).toBe(2);

    vi.setSystemTime(new Date("2026-03-11T00:05:00Z"));
    const morning = await fetchStats();
    expect(morning.totalClicks).toBe(2);
    expect(morning.todayClicks).toBe(0);
    expect(morning.hourlyTrend.at(-2)).toEqual({ hour: "23:00", clicks: 2 });
    expect(morning.hourlyTrend.at(-1)).toEqual({ hour: "00:00", clicks: 0 });
  });
});

describe("English-only terminal portfolio", () => {
  it("contains only the 3 flagship live products with clean terminal SVG previews", () => {
    expect(FLAGSHIP_PROJECTS.map((p) => p.liveUrl)).toEqual([
      "https://loomind.jeremyxie.com",
      "https://sticker.jeremyxie.com",
      "https://game.jeremyxie.com",
    ]);
    expect(FLAGSHIP_PROJECTS.map((p) => p.name)).toEqual([
      "Loomind",
      "StickerJam",
      "3D Game Center",
    ]);
    expect(SOCIAL_LINKS).toHaveLength(2);
    expect(ALL_TRACKABLE_LINKS).toHaveLength(8);

    const previewFiles = readdirSync(new URL("../public/previews/", import.meta.url)).sort();
    expect(previewFiles).toEqual([
      "games-terminal.svg",
      "loomind-terminal.svg",
      "sticker-terminal.svg",
    ]);

    for (const project of FLAGSHIP_PROJECTS) {
      expect(TRACKABLE_LINK_MAP[project.id].url).toBe(project.liveUrl);
      expect(TRACKABLE_LINK_MAP[`${project.id}-repo`].url).toBe(project.repoUrl);
      expect(existsSync(new URL(`../public${project.preview.src}`, import.meta.url))).toBe(true);
    }
  });

  it("is strictly English-only across index.html and src/ with non-redundant hero & whoami", () => {
    const filesToCheck = [
      "../index.html",
      "../src/App.tsx",
      "../src/data/projects.ts",
      "../src/components/TerminalHero.tsx",
      "../src/components/WhoamiSection.tsx",
      "../src/components/ProjectsSection.tsx",
      "../src/components/TerminalShell.tsx",
      "../src/components/PreviewLightbox.tsx",
      "../src/components/StatsPage.tsx",
      "../src/components/TelemetryConsole.tsx",
    ];

    for (const relPath of filesToCheck) {
      const content = readFileSync(new URL(relPath, import.meta.url), "utf8");
      expect(content, `${relPath} should not contain Chinese characters`).not.toMatch(/[\u4e00-\u9fff]/);
    }

    const whoamiSrc = readFileSync(new URL("../src/components/WhoamiSection.tsx", import.meta.url), "utf8");
    expect(whoamiSrc).toContain("Nantong, China");
    expect(whoamiSrc).toContain("AI Agent Engineer");
    expect(whoamiSrc).toContain("Java");
    expect(whoamiSrc).toContain("Python");
    expect(whoamiSrc).toContain("TypeScript");
    expect(whoamiSrc).toContain("C#");

    const heroSrc = readFileSync(new URL("../src/components/TerminalHero.tsx", import.meta.url), "utf8");
    expect(heroSrc).toContain("FORCE_ASCII");
    expect(heroSrc).not.toContain("crt-force-heading");
  });
});
