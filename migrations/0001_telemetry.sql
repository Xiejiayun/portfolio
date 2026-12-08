-- Cloudflare D1 schema for Jeremy Xie Portfolio Telemetry
-- Tracks per-link click counts, hourly activity buckets, and global site visits.

CREATE TABLE IF NOT EXISTS link_stats (
  link_id TEXT PRIMARY KEY NOT NULL,
  clicks INTEGER NOT NULL DEFAULT 0,
  last_clicked_at TEXT
);

CREATE TABLE IF NOT EXISTS click_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  link_id TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  country TEXT DEFAULT 'XX',
  device TEXT DEFAULT 'desktop'
);

CREATE INDEX IF NOT EXISTS idx_click_events_link_created
  ON click_events (link_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_click_events_created
  ON click_events (created_at DESC);

CREATE TABLE IF NOT EXISTS site_counters (
  counter_key TEXT PRIMARY KEY NOT NULL,
  counter_value INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

INSERT OR IGNORE INTO site_counters (counter_key, counter_value)
VALUES ('page_views', 0), ('unit_pokes', 0);
