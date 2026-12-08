import { TRACKABLE_LINK_MAP } from "../src/data/projects";

export interface TelemetryEnv {
  DB?: D1Database;
  ASSETS?: Fetcher;
}

export interface LinkStatRecord {
  linkId: string;
  clicks: number;
  lastClickedAt: string | null;
}

export interface RecentPulse {
  linkId: string;
  createdAt: string;
  country: string;
  device: string;
}

export interface TelemetrySnapshot {
  source: "d1" | "memory";
  totalClicks: number;
  pageViews: number;
  unitPokes: number;
  todayClicks: number;
  links: Record<string, LinkStatRecord>;
  recentPulses: RecentPulse[];
  hourlyTrend: { hour: string; clicks: number }[];
  generatedAt: string;
}

// Fallback in-memory store when D1 is not bound yet (e.g., first local run or unit tests)
interface MemoryStore {
  links: Map<string, LinkStatRecord>;
  events: RecentPulse[];
  hourlyClicks: Map<string, number>;
  pageViews: number;
  unitPokes: number;
}

const memoryStore: MemoryStore = {
  links: new Map(),
  events: [],
  hourlyClicks: new Map(),
  pageViews: 0,
  unitPokes: 0,
};

export function resetMemoryTelemetry(): void {
  memoryStore.links.clear();
  memoryStore.events = [];
  memoryStore.hourlyClicks.clear();
  memoryStore.pageViews = 0;
  memoryStore.unitPokes = 0;
}

function detectDevice(userAgent: string | null): string {
  if (!userAgent) return "unknown";
  const ua = userAgent.toLowerCase();
  if (/mobile|iphone|android.*mobile/.test(ua)) return "mobile";
  if (/ipad|tablet/.test(ua)) return "tablet";
  if (/bot|crawler|spider|curl|wget/.test(ua)) return "bot";
  return "desktop";
}

function detectCountry(request: Request): string {
  const cf = (request as Request & { cf?: { country?: string } }).cf;
  const headerCountry = request.headers.get("cf-ipcountry");
  const country = (cf?.country || headerCountry || "").toUpperCase();
  return /^([A-Z]{2}|T1)$/.test(country) ? country : "XX";
}

function buildEmptyHourlyTrend(now: Date): { hour: string; clicks: number }[] {
  const buckets: { hour: string; clicks: number }[] = [];
  for (let i = 11; i >= 0; i--) {
    const d = new Date(now.getTime() - i * 3600_000);
    const label = `${String(d.getUTCHours()).padStart(2, "0")}:00`;
    buckets.push({ hour: label, clicks: 0 });
  }
  return buckets;
}

export function isValidLinkId(linkId: string): boolean {
  return Object.prototype.hasOwnProperty.call(TRACKABLE_LINK_MAP, linkId);
}

export async function recordClick(
  env: TelemetryEnv,
  linkId: string,
  request: Request
): Promise<{ linkId: string; clicks: number; source: "d1" | "memory" }> {
  if (!isValidLinkId(linkId)) {
    throw new Error(`Unknown linkId: ${linkId}`);
  }

  const now = new Date();
  const nowIso = now.toISOString();
  const country = detectCountry(request);
  const device = detectDevice(request.headers.get("user-agent"));

  if (env.DB) {
    await env.DB.batch([
      env.DB.prepare(
        `INSERT INTO link_stats (link_id, clicks, last_clicked_at)
         VALUES (?1, 1, ?2)
         ON CONFLICT(link_id) DO UPDATE SET
           clicks = clicks + 1,
           last_clicked_at = excluded.last_clicked_at`
      ).bind(linkId, nowIso),
      env.DB.prepare(
        `INSERT INTO click_events (link_id, created_at, country, device)
         VALUES (?1, ?2, ?3, ?4)`
      ).bind(linkId, nowIso, country, device),
    ]);

    const row = await env.DB.prepare(
      `SELECT clicks FROM link_stats WHERE link_id = ?1`
    )
      .bind(linkId)
      .first<{ clicks: number }>();

    return {
      linkId,
      clicks: Number(row?.clicks ?? 1),
      source: "d1",
    };
  }

  const existing = memoryStore.links.get(linkId);
  const nextClicks = (existing?.clicks ?? 0) + 1;
  memoryStore.links.set(linkId, {
    linkId,
    clicks: nextClicks,
    lastClickedAt: nowIso,
  });
  memoryStore.events.unshift({
    linkId,
    createdAt: nowIso,
    country,
    device,
  });
  if (memoryStore.events.length > 12) {
    memoryStore.events.length = 12;
  }
  const hour = nowIso.slice(0, 13);
  memoryStore.hourlyClicks.set(hour, (memoryStore.hourlyClicks.get(hour) ?? 0) + 1);
  const oldestHour = new Date(now.getTime() - 24 * 3600_000).toISOString().slice(0, 13);
  for (const key of memoryStore.hourlyClicks.keys()) {
    if (key < oldestHour) memoryStore.hourlyClicks.delete(key);
  }

  return {
    linkId,
    clicks: nextClicks,
    source: "memory",
  };
}

export async function incrementSiteCounter(
  env: TelemetryEnv,
  counterKey: "page_views" | "unit_pokes"
): Promise<{ value: number; source: "d1" | "memory" }> {
  const nowIso = new Date().toISOString();

  if (env.DB) {
    await env.DB.prepare(
      `INSERT INTO site_counters (counter_key, counter_value, updated_at)
       VALUES (?1, 1, ?2)
       ON CONFLICT(counter_key) DO UPDATE SET
         counter_value = counter_value + 1,
         updated_at = excluded.updated_at`
    )
      .bind(counterKey, nowIso)
      .run();

    const row = await env.DB.prepare(
      `SELECT counter_value FROM site_counters WHERE counter_key = ?1`
    )
      .bind(counterKey)
      .first<{ counter_value: number }>();

    return {
      value: Number(row?.counter_value ?? 1),
      source: "d1",
    };
  }

  if (counterKey === "page_views") {
    memoryStore.pageViews += 1;
    return { value: memoryStore.pageViews, source: "memory" };
  }
  memoryStore.unitPokes += 1;
  return { value: memoryStore.unitPokes, source: "memory" };
}

export async function getTelemetrySnapshot(
  env: TelemetryEnv
): Promise<TelemetrySnapshot> {
  const now = new Date();
  const nowIso = now.toISOString();
  const links: Record<string, LinkStatRecord> = {};

  for (const id of Object.keys(TRACKABLE_LINK_MAP)) {
    links[id] = { linkId: id, clicks: 0, lastClickedAt: null };
  }

  const trend = buildEmptyHourlyTrend(now);
  const trendMap = new Map(trend.map((b) => [b.hour, b]));
  const todayPrefix = nowIso.slice(0, 10);
  const firstHour = new Date(now.getTime() - 11 * 3600_000).toISOString().slice(0, 13);

  if (env.DB) {
    const [statsRes, countersRes, recentRes, trendRes, todayRes] = await Promise.all([
      env.DB.prepare(`SELECT link_id, clicks, last_clicked_at FROM link_stats`).all<{
        link_id: string;
        clicks: number;
        last_clicked_at: string | null;
      }>(),
      env.DB.prepare(`SELECT counter_key, counter_value FROM site_counters`).all<{
        counter_key: string;
        counter_value: number;
      }>(),
      env.DB.prepare(
        `SELECT link_id, created_at, country, device
         FROM click_events
         ORDER BY id DESC
         LIMIT 12`
      ).all<{
        link_id: string;
        created_at: string;
        country: string;
        device: string;
      }>(),
      env.DB.prepare(
        `SELECT substr(created_at, 12, 2) || ':00' AS hour_bucket, COUNT(*) AS cnt
         FROM click_events
         WHERE created_at >= ?1
         GROUP BY hour_bucket`
      )
        .bind(`${firstHour}:00:00.000Z`)
        .all<{ hour_bucket: string; cnt: number }>(),
      env.DB.prepare(
        `SELECT COUNT(*) AS cnt FROM click_events WHERE created_at >= ?1`
      )
        .bind(`${todayPrefix}T00:00:00.000Z`)
        .first<{ cnt: number }>(),
    ]);

    let totalClicks = 0;
    for (const row of statsRes.results ?? []) {
      const count = Number(row.clicks ?? 0);
      totalClicks += count;
      if (links[row.link_id]) {
        links[row.link_id] = {
          linkId: row.link_id,
          clicks: count,
          lastClickedAt: row.last_clicked_at,
        };
      }
    }

    let pageViews = 0;
    let unitPokes = 0;
    for (const row of countersRes.results ?? []) {
      if (row.counter_key === "page_views") pageViews = Number(row.counter_value ?? 0);
      if (row.counter_key === "unit_pokes") unitPokes = Number(row.counter_value ?? 0);
    }

    for (const row of trendRes.results ?? []) {
      const bucket = trendMap.get(row.hour_bucket);
      if (bucket) {
        bucket.clicks = Number(row.cnt ?? 0);
      }
    }

    const recentPulses: RecentPulse[] = (recentRes.results ?? []).map((r) => ({
      linkId: r.link_id,
      createdAt: r.created_at,
      country: r.country || "XX",
      device: r.device || "desktop",
    }));

    return {
      source: "d1",
      totalClicks,
      pageViews,
      unitPokes,
      todayClicks: Number(todayRes?.cnt ?? 0),
      links,
      recentPulses,
      hourlyTrend: trend,
      generatedAt: nowIso,
    };
  }

  let totalClicks = 0;
  for (const [id, rec] of memoryStore.links.entries()) {
    totalClicks += rec.clicks;
    if (links[id]) {
      links[id] = { ...rec };
    }
  }

  let todayClicks = 0;
  for (const [hour, clicks] of memoryStore.hourlyClicks) {
    if (hour.startsWith(todayPrefix)) {
      todayClicks += clicks;
    }
    if (hour >= firstHour) {
      const bucket = trendMap.get(`${hour.slice(11, 13)}:00`);
      if (bucket) bucket.clicks = clicks;
    }
  }

  return {
    source: "memory",
    totalClicks,
    pageViews: memoryStore.pageViews,
    unitPokes: memoryStore.unitPokes,
    todayClicks,
    links,
    recentPulses: memoryStore.events.slice(0, 12),
    hourlyTrend: trend,
    generatedAt: nowIso,
  };
}
