import { TRACKABLE_LINK_MAP } from "../src/data/projects";
import {
  getTelemetrySnapshot,
  incrementSiteCounter,
  isValidLinkId,
  recordClick,
  type TelemetryEnv,
} from "./telemetry";

function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
    },
  });
}

export async function handleApiRequest(
  request: Request,
  env: TelemetryEnv
): Promise<Response | null> {
  const url = new URL(request.url);
  const { pathname } = url;

  // Health probe
  if (pathname === "/api/health" && request.method === "GET") {
    return jsonResponse({
      ok: true,
      service: "jeremyxie-portfolio",
      storage: env.DB ? "d1" : "memory",
      timestamp: new Date().toISOString(),
    });
  }

  // Telemetry snapshot
  if (pathname === "/api/stats" && request.method === "GET") {
    try {
      const snapshot = await getTelemetrySnapshot(env);
      return jsonResponse(snapshot, 200);
    } catch {
      return jsonResponse({ error: "telemetry_read_failed" }, 500);
    }
  }

  // Record a click via POST /api/click
  if (pathname === "/api/click" && request.method === "POST") {
    let linkId = url.searchParams.get("id") ?? "";
    if (!linkId) {
      const body = (await request.text()).trim();
      try {
        const parsed = JSON.parse(body);
        linkId = typeof parsed?.linkId === "string" ? parsed.linkId.trim() : "";
      } catch {
        if (!request.headers.get("content-type")?.includes("application/json")) linkId = body;
      }
    }
    if (!isValidLinkId(linkId)) {
      return jsonResponse({ error: "invalid_link_id" }, 400);
    }
    try {
      const result = await recordClick(env, linkId, request);
      return jsonResponse({ ok: true, ...result }, 200);
    } catch {
      return jsonResponse({ error: "click_record_failed" }, 500);
    }
  }

  // Record a page view
  if (pathname === "/api/visit" && request.method === "POST") {
    try {
      const res = await incrementSiteCounter(env, "page_views");
      return jsonResponse({ ok: true, pageViews: res.value, source: res.source }, 200);
    } catch {
      return jsonResponse({ error: "visit_record_failed" }, 500);
    }
  }

  // Record a poke / interaction with the cyber-companion Q-09
  if (pathname === "/api/poke" && request.method === "POST") {
    try {
      const res = await incrementSiteCounter(env, "unit_pokes");
      return jsonResponse({ ok: true, unitPokes: res.value, source: res.source }, 200);
    } catch {
      return jsonResponse({ error: "poke_record_failed" }, 500);
    }
  }

  // Tracked outbound redirect: /go/:id -> records click & 302 to target URL
  if (pathname.startsWith("/go/") && request.method === "GET") {
    let linkId: string;
    try {
      linkId = decodeURIComponent(pathname.slice("/go/".length)).replace(/\/+$/, "");
    } catch {
      return jsonResponse({ error: "unknown_target" }, 404);
    }
    if (!isValidLinkId(linkId)) return jsonResponse({ error: "unknown_target", linkId }, 404);
    const target = TRACKABLE_LINK_MAP[linkId];
    try {
      await recordClick(env, linkId, request);
    } catch {
      // Never block user navigation if telemetry storage is unavailable
    }
    return new Response(null, {
      status: 302,
      headers: {
        location: target.url,
        "cache-control": "no-store",
      },
    });
  }

  if (pathname.startsWith("/api/")) {
    return jsonResponse({ error: "not_found" }, 404);
  }

  return null;
}

const worker: ExportedHandler<TelemetryEnv> = {
  async fetch(request, env): Promise<Response> {
    const apiRes = await handleApiRequest(request, env);
    if (apiRes) {
      return apiRes;
    }

    if (env.ASSETS) {
      return env.ASSETS.fetch(request);
    }

    return new Response("Static assets binding is not configured.", { status: 404 });
  },
};

export default worker;
