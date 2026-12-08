import { existsSync, readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  ALL_TRACKABLE_LINKS,
  FLAGSHIP_PROJECTS,
  LAB_PROJECTS,
  SOCIAL_LINKS,
  TRACKABLE_LINK_MAP,
} from "../src/data/projects";
import { COPY } from "../src/i18n/translations";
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

  it("tracks /api/visit and /api/poke counters", async () => {
    await handleApiRequest(new Request("https://jeremyxie.com/api/visit", { method: "POST" }), {});
    await handleApiRequest(new Request("https://jeremyxie.com/api/visit", { method: "POST" }), {});
    await handleApiRequest(new Request("https://jeremyxie.com/api/poke", { method: "POST" }), {});

    const statsRes = await handleApiRequest(new Request("https://jeremyxie.com/api/stats"), {});
    const snapshot = (await statsRes?.json()) as { pageViews: number; unitPokes: number };
    expect(snapshot.pageViews).toBe(2);
    expect(snapshot.unitPokes).toBe(1);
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

describe("Terminal portfolio catalog, copy, and assets", () => {
  it("contains all 3 flagship live products with https subdomains and terminal SVG previews", () => {
    const liveUrls = FLAGSHIP_PROJECTS.map((p) => p.liveUrl);
    expect(liveUrls).toEqual([
      "https://loomind.jeremyxie.com",
      "https://sticker.jeremyxie.com",
      "https://game.jeremyxie.com",
    ]);
    expect(FLAGSHIP_PROJECTS.map((p) => p.name.en)).toEqual([
      "Loomind",
      "StickerJam",
      "3D Game Center",
    ]);
    expect(LAB_PROJECTS).toHaveLength(6);
    expect(SOCIAL_LINKS).toHaveLength(2);
    expect(ALL_TRACKABLE_LINKS).toHaveLength(14);

    for (const project of FLAGSHIP_PROJECTS) {
      expect(project.preview?.src).toBe(`/previews/${project.id}-terminal.svg`);
      const fileUrl = new URL(`../public${project.preview!.src}`, import.meta.url);
      expect(existsSync(fileUrl)).toBe(true);
    }
  });

  it("keeps unique project IDs and aligns tracking links across flagship and lab projects", () => {
    const allProjects = [...FLAGSHIP_PROJECTS, ...LAB_PROJECTS];
    const ids = allProjects.map((p) => p.id);
    expect(new Set(ids).size).toBe(allProjects.length);

    for (const project of allProjects) {
      expect(TRACKABLE_LINK_MAP[project.id].url).toBe(project.liveUrl ?? project.repoUrl);
      if (project.liveUrl) {
        expect(TRACKABLE_LINK_MAP[`${project.id}-repo`].url).toBe(project.repoUrl);
      }
      for (const locale of ["zh", "en"] as const) {
        expect(project.name[locale].trim()).not.toBe("");
        expect(project.subtitle[locale].trim()).not.toBe("");
        expect(project.description[locale].trim()).not.toBe("");
        expect(project.highlights[locale].length).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it("highlights MAY THE FORCE BE WITH YOU, removes Q-09, and shows Nantong + AI Agent Engineer profile", () => {
    const serialized = JSON.stringify(COPY);
    expect(serialized).not.toMatch(/Q-09/i);
    expect(serialized).toMatch(/MAY THE FORCE BE WITH YOU/i);
    expect(COPY.zh.whoami.locationValue).toContain("南通");
    expect(COPY.en.whoami.locationValue).toContain("Nantong");
    expect(COPY.zh.whoami.roleValue).toBe("AI Agent Engineer");
    expect(COPY.zh.whoami.stackItems).toEqual(
      expect.arrayContaining(["Java", "Python", "TypeScript", "C#"])
    );
    expect(COPY.zh.whoami.githubDisplay).toBe("https://github.com/Xiejiayun");

    expect(Object.keys(COPY.zh)).toEqual(Object.keys(COPY.en));
    for (const sectionKey of Object.keys(COPY.zh) as Array<keyof typeof COPY.zh>) {
      expect(Object.keys(COPY.zh[sectionKey])).toEqual(Object.keys(COPY.en[sectionKey]));
    }

    const appSrc = readFileSync(new URL("../src/App.tsx", import.meta.url), "utf8");
    const heroSrc = readFileSync(
      new URL("../src/components/TerminalHero.tsx", import.meta.url),
      "utf8"
    );

    expect(appSrc).not.toMatch(/CyberCompanion|Q-09/i);
    expect(heroSrc).toContain("FORCE_ASCII");
    expect(appSrc.indexOf("<TerminalHero")).toBeGreaterThan(-1);
    expect(appSrc.indexOf("<WhoamiSection")).toBeGreaterThan(appSrc.indexOf("<TerminalHero"));
    expect(appSrc.indexOf("<ProjectsSection")).toBeGreaterThan(appSrc.indexOf("<WhoamiSection"));
    expect(appSrc.indexOf("<TerminalShell")).toBeGreaterThan(appSrc.indexOf("<ProjectsSection"));
  });
});
