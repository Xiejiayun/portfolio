import { readdirSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { EXPEDITION } from "../src/data/expedition";
import { ALL_TRACKABLE_LINKS, FLAGSHIP_PROJECTS, LAB_PROJECTS, TRACKABLE_LINK_MAP } from "../src/data/projects";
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

    // Second click on sticker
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

describe("Telemetry on static hosting", () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("counts a visit once, keeps simultaneous clicks and rolls the chart into the next UTC day", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-03-10T23:55:00Z"));
    const stored = new Map<string, string>();
    vi.stubGlobal("window", { localStorage: {
      getItem: (key: string) => stored.get(key),
      setItem: (key: string, value: string) => stored.set(key, value),
    } });
    vi.stubGlobal("fetch", () => Promise.resolve(new Response("<html></html>")));
    const { fetchTelemetry, trackLinkClick, trackPageVisit } = await import("../src/lib/telemetryClient");

    await Promise.all([trackPageVisit(), trackPageVisit()]);
    await Promise.all([trackLinkClick("loomind"), trackLinkClick("loomind")]);
    const evening = await fetchTelemetry();
    expect(evening).toMatchObject({ source: "local", pageViews: 1, totalClicks: 2, todayClicks: 2 });
    expect(evening.links.loomind.clicks).toBe(2);
    expect(evening.hourlyTrend.at(-1)?.clicks).toBe(2);

    vi.setSystemTime(new Date("2026-03-11T00:05:00Z"));
    const morning = await fetchTelemetry();
    expect(morning.totalClicks).toBe(2);
    expect(morning.todayClicks).toBe(0);
    expect(morning.hourlyTrend.at(-2)).toEqual({ hour: "23:00", clicks: 2 });
    expect(morning.hourlyTrend.at(-1)).toEqual({ hour: "00:00", clicks: 0 });
  });
});

describe("Project catalog and expedition", () => {
  it("contains all 3 flagship live products with https subdomains", () => {
    const liveUrls = FLAGSHIP_PROJECTS.map((p) => p.liveUrl);
    expect(liveUrls).toEqual([
      "https://loomind.jeremyxie.com",
      "https://sticker.jeremyxie.com",
      "https://game.jeremyxie.com",
    ]);
    expect(LAB_PROJECTS).toHaveLength(6);
    expect(ALL_TRACKABLE_LINKS.length).toBeGreaterThanOrEqual(14);
  });

  it("includes each project once in expedition order, with a distinct scene in both languages", () => {
    const ids = EXPEDITION.map(({ project }) => project.id);
    expect(ids).toEqual(["loomind", "sticker", "games", "artoo", "acorncards", "aerial", "pilotmeter", "pptx", "xstack"]);
    expect(new Set(ids)).toEqual(new Set([...FLAGSHIP_PROJECTS, ...LAB_PROJECTS].map(project => project.id)));

    for (const locale of ["zh", "en"] as const) {
      const locations = EXPEDITION.map(stop => stop.location[locale].trim());
      const descriptions = EXPEDITION.map(stop => stop.sceneDescription[locale].trim());
      expect(locations).not.toContain("");
      expect(descriptions).not.toContain("");
      expect(new Set(locations).size).toBe(ids.length);
      expect(new Set(descriptions).size).toBe(ids.length);
    }
  });

  it("keeps scene destinations and tracking IDs aligned with the project catalog", () => {
    for (const { project } of EXPEDITION) {
      expect(TRACKABLE_LINK_MAP[project.id].url).toBe(project.liveUrl ?? project.repoUrl);
      if (project.liveUrl) expect(TRACKABLE_LINK_MAP[`${project.id}-repo`].url).toBe(project.repoUrl);
    }
  });

  it("ships a fallback poster for every scene", () => {
    const posters = readdirSync(new URL("../public/scenes/", import.meta.url)).filter(file => file.endsWith(".webp"));
    expect(posters.sort()).toEqual(EXPEDITION.map(({ project }) => `${project.id}.webp`).sort());
  });
});
