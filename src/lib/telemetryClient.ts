import type { TelemetrySnapshot } from "../../worker/telemetry";
import { ALL_TRACKABLE_LINKS } from "../data/projects";

const LOCAL_STORAGE_KEY = "jeremyxie_portfolio_telemetry_v1";
const HOUR_MS = 3600_000;

export type ClientTelemetrySnapshot = Omit<TelemetrySnapshot, "source"> & {
  source: "d1" | "memory" | "local";
};

export function createInitialSnapshot(now = new Date()): ClientTelemetrySnapshot {
  const links: ClientTelemetrySnapshot["links"] = {};
  for (const item of ALL_TRACKABLE_LINKS) {
    links[item.id] = { linkId: item.id, clicks: 0, lastClickedAt: null };
  }
  const hourlyTrend: { hour: string; clicks: number }[] = [];
  for (let i = 11; i >= 0; i--) {
    const d = new Date(now.getTime() - i * HOUR_MS);
    hourlyTrend.push({
      hour: `${String(d.getUTCHours()).padStart(2, "0")}:00`,
      clicks: 0,
    });
  }
  return {
    source: "local",
    totalClicks: 0,
    pageViews: 0,
    unitPokes: 0,
    todayClicks: 0,
    links,
    recentPulses: [],
    hourlyTrend,
    generatedAt: now.toISOString(),
  };
}

let localSession: ClientTelemetrySnapshot | null = null;
let sessionOnly = false;

function loadLocalFallback(now = new Date()): ClientTelemetrySnapshot {
  const base = createInitialSnapshot(now);
  let saved = localSession;
  try {
    const raw = !sessionOnly && window.localStorage.getItem(LOCAL_STORAGE_KEY);
    if (raw) saved = JSON.parse(raw) as ClientTelemetrySnapshot;
  } catch {
    // Keep counters for this document when the browser restricts storage.
  }
  if (!saved || typeof saved.generatedAt !== "string") return base;

  const elapsedHours =
    Math.floor(now.getTime() / HOUR_MS) -
    Math.floor(Date.parse(saved.generatedAt) / HOUR_MS);
  const savedTrend = saved.hourlyTrend;
  return {
    ...base,
    totalClicks: saved.totalClicks ?? 0,
    pageViews: saved.pageViews ?? 0,
    unitPokes: saved.unitPokes ?? 0,
    todayClicks:
      saved.generatedAt.slice(0, 10) === base.generatedAt.slice(0, 10)
        ? saved.todayClicks ?? 0
        : 0,
    links: { ...base.links, ...saved.links },
    recentPulses: Array.isArray(saved.recentPulses) ? saved.recentPulses : [],
    hourlyTrend: base.hourlyTrend.map((bucket, index) => {
      const previous = savedTrend?.[index + elapsedHours];
      return previous?.hour === bucket.hour ? { ...previous } : bucket;
    }),
  };
}

function saveLocalFallback(snapshot: ClientTelemetrySnapshot): void {
  localSession = snapshot;
  try {
    window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(snapshot));
    sessionOnly = false;
  } catch {
    sessionOnly = true;
  }
}

export async function fetchTelemetry(): Promise<ClientTelemetrySnapshot> {
  try {
    const res = await fetch("/api/stats", {
      method: "GET",
      headers: { Accept: "application/json" },
      cache: "no-store",
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = (await res.json()) as ClientTelemetrySnapshot;
    if (!data || typeof data.totalClicks !== "number" || !data.links) {
      throw new Error("Unrecognized telemetry snapshot");
    }
    return data;
  } catch {
    return loadLocalFallback();
  }
}

export const fetchStats = fetchTelemetry;

async function recordPageVisit(): Promise<number | null> {
  try {
    const res = await fetch("/api/visit", { method: "POST", keepalive: true });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = (await res.json()) as { pageViews?: number };
    return typeof data.pageViews === "number" ? data.pageViews : null;
  } catch {
    const local = loadLocalFallback();
    local.pageViews += 1;
    saveLocalFallback(local);
    return local.pageViews;
  }
}

// React may replay the mount effect in development. Count each loaded document once.
let visit: Promise<number | null> | undefined;
export function trackPageVisit(): Promise<number | null> {
  return (visit ??= recordPageVisit());
}

export const trackVisit = trackPageVisit;

export async function trackUnitPoke(): Promise<number | null> {
  try {
    const res = await fetch("/api/poke", { method: "POST", keepalive: true });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = (await res.json()) as { unitPokes?: number };
    return typeof data.unitPokes === "number" ? data.unitPokes : null;
  } catch {
    const local = loadLocalFallback();
    local.unitPokes += 1;
    saveLocalFallback(local);
    return local.unitPokes;
  }
}

/**
 * Silently records an outbound link click via POST /api/click without triggering
 * any GET /api/stats read. Falls back to local browser storage on static hosts.
 */
export async function trackClick(linkId: string): Promise<void> {
  try {
    const payload = JSON.stringify({ linkId });
    const res = await fetch("/api/click", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: payload,
      keepalive: true,
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const result = (await res.json()) as { ok?: boolean };
    if (!result.ok) throw new Error("Unrecognized click response");
  } catch {
    const local = loadLocalFallback();
    const link = local.links[linkId];
    if (!link) return;
    local.totalClicks++;
    local.todayClicks++;
    local.links[linkId] = {
      linkId,
      clicks: link.clicks + 1,
      lastClickedAt: local.generatedAt,
    };
    local.recentPulses = [
      { linkId, createdAt: local.generatedAt, country: "LOCAL", device: "unknown" },
      ...local.recentPulses,
    ].slice(0, 12);
    local.hourlyTrend[local.hourlyTrend.length - 1].clicks++;
    saveLocalFallback(local);
  }
}

export async function trackLinkClick(linkId: string): Promise<void> {
  return trackClick(linkId);
}
