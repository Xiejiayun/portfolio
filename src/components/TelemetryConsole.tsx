import {
  BarChart3,
  Clock,
  Cpu,
  Database,
  Flame,
  RefreshCw,
  Terminal,
  Trophy,
  Zap,
} from "lucide-react";
import {
  ALL_TRACKABLE_LINKS,
  FLAGSHIP_PROJECTS,
  LAB_PROJECTS,
  TRACKABLE_LINK_MAP,
  type AccentTone,
  type Locale,
} from "../data/projects";
import { getCopy } from "../i18n/translations";
import type { ClientTelemetrySnapshot } from "../lib/telemetryClient";

interface TelemetryConsoleProps {
  locale: Locale;
  telemetry: ClientTelemetrySnapshot;
  isRefreshing: boolean;
  onRefresh: () => void;
}

const BAR_COLORS: Record<AccentTone, string> = {
  cyan: "from-[#24476e] to-[#4f7aa6]",
  magenta: "from-[#9c2f5b] to-[#c95b87]",
  amber: "from-[#a64d1f] to-[#d07a45]",
  violet: "from-[#5e3fa3] to-[#876bc7]",
  emerald: "from-[#1e7e5c] to-[#3fa37d]",
};

const RANK_DOT_COLORS: Record<AccentTone, string> = {
  cyan: "bg-[#2563eb]",
  magenta: "bg-[#b8326a]",
  amber: "bg-[#b85d19]",
  violet: "bg-[#6d49b8]",
  emerald: "bg-[#1e7e5c]",
};

export function TelemetryConsole({
  locale,
  telemetry,
  isRefreshing,
  onRefresh,
}: TelemetryConsoleProps) {
  const copy = getCopy(locale).telemetry;
  const zh = locale === "zh";

  const displayLocale = zh ? "zh-CN" : "en-US";
  const pulseTime = new Intl.DateTimeFormat(displayLocale, {
    timeStyle: "medium",
    hourCycle: "h23",
  });
  const formatClicks = (count: number) => {
    const unit = locale === "en" && count === 1 ? "click" : copy.clicksSuffix;
    return `${count.toLocaleString(displayLocale)} ${unit}`;
  };

  const rankedItems = [...FLAGSHIP_PROJECTS, ...LAB_PROJECTS]
    .map((p) => {
      const primaryClicks = telemetry.links[p.id]?.clicks ?? 0;
      const repoClicks =
        p.tier === "flagship" ? telemetry.links[`${p.id}-repo`]?.clicks ?? 0 : 0;
      return {
        id: p.id,
        name: p.name[locale],
        accent: p.accent,
        clicks: primaryClicks + repoClicks,
      };
    })
    .sort((a, b) => b.clicks - a.clicks);

  const topItem =
    rankedItems[0] && rankedItems[0].clicks > 0 ? rankedItems[0] : null;
  const totalRankedClicks = rankedItems.reduce(
    (sum, item) => sum + item.clicks,
    0
  );
  const rankDivisor = Math.max(1, totalRankedClicks);

  const maxTrend = Math.max(0, ...telemetry.hourlyTrend.map((b) => b.clicks));

  const generatedDate = new Date(telemetry.generatedAt);
  const updatedTimeText = Number.isFinite(generatedDate.getTime())
    ? pulseTime.format(generatedDate)
    : null;

  const storageModeLabel =
    telemetry.source === "d1"
      ? copy.modeD1
      : telemetry.source === "memory"
      ? copy.modeMemory
      : copy.modeLocal;

  const isLiveSource = telemetry.source === "d1" || telemetry.source === "memory";

  const storageBadgeColor =
    telemetry.source === "d1"
      ? "border-[#1e7e5c]/30 bg-[#1e7e5c]/10 text-[#155d44]"
      : telemetry.source === "memory"
      ? "border-[var(--accent-secondary-border)] bg-[var(--accent-secondary-soft)] text-[var(--accent-secondary)]"
      : "border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent-strong)]";

  const storageDotColor =
    telemetry.source === "d1"
      ? "bg-[#1e7e5c]"
      : telemetry.source === "memory"
      ? "bg-[var(--accent-secondary)]"
      : "bg-[var(--accent)]";

  const statusAnnouncement = isRefreshing
    ? zh
      ? "正在刷新统计数据…"
      : "Refreshing stats…"
    : updatedTimeText
    ? zh
      ? `统计已更新于 ${updatedTimeText}，来源：${storageModeLabel}`
      : `Stats updated at ${updatedTimeText}, source: ${storageModeLabel}`
    : `${storageModeLabel}`;

  return (
    <section
      id="telemetry"
      aria-label={copy.title}
      className="rounded-xl bg-[var(--surface)] text-[var(--ink)]"
    >
      {/* Compact toolbar */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2.5 border-b border-[var(--hairline)] pb-3.5">
        <div className="flex min-w-0 flex-wrap items-center gap-2 font-mono text-[11px] text-[var(--muted)]">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-medium ${storageBadgeColor}`}
          >
            <span
              aria-hidden="true"
              className={`h-1.5 w-1.5 rounded-full ${storageDotColor}`}
            />
            <Database className="h-3 w-3 shrink-0" aria-hidden="true" />
            <span>{storageModeLabel}</span>
            <span className="sr-only">
              {isLiveSource
                ? zh
                  ? "（实时数据源）"
                  : "(live source)"
                : zh
                ? "（本地回退模式）"
                : "(local fallback)"}
            </span>
          </span>

          {updatedTimeText && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--hairline)] bg-[var(--surface-tint)] px-2.5 py-1 tabular-nums text-[var(--ink-soft)]">
              <Clock className="h-3 w-3 shrink-0 text-[var(--accent-secondary)]" aria-hidden="true" />
              <time dateTime={telemetry.generatedAt}>{updatedTimeText}</time>
            </span>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <span className="sr-only" role="status" aria-live="polite" aria-atomic="true">
            {statusAnnouncement}
          </span>
          <button
            type="button"
            onClick={onRefresh}
            disabled={isRefreshing}
            aria-busy={isRefreshing}
            className="inline-flex min-h-9 items-center gap-2 rounded-lg border border-[var(--accent-border)] bg-[var(--surface)] px-3.5 py-1.5 font-mono text-xs font-semibold text-[var(--accent)] transition hover:border-[var(--accent)] hover:bg-[var(--accent-soft)] hover:text-[var(--accent-strong)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] disabled:cursor-wait disabled:opacity-60"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 shrink-0 ${isRefreshing ? "animate-spin" : ""}`}
              aria-hidden="true"
            />
            <span>{copy.refreshBtn}</span>
          </button>
        </div>
      </div>

      {/* Top 4 KPI tiles */}
      <div className="mb-5 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-[var(--hairline)] bg-[var(--canvas)] p-4">
          <div className="flex items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-wider text-[var(--muted)]">
            <span>{copy.cardTotalClicks}</span>
            <Zap className="h-4 w-4 shrink-0 text-[var(--accent)]" aria-hidden="true" />
          </div>
          <div className="mt-2 font-display text-3xl font-bold tracking-tight text-[var(--ink)] tabular-nums">
            {telemetry.totalClicks.toLocaleString(displayLocale)}
          </div>
          <div className="mt-1 font-mono text-[11px] text-[var(--accent-secondary)] tabular-nums">
            {ALL_TRACKABLE_LINKS.length} {copy.trackedLinks}
          </div>
        </div>

        <div className="rounded-xl border border-[var(--hairline)] bg-[var(--canvas)] p-4">
          <div className="flex items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-wider text-[var(--muted)]">
            <span>{copy.cardTodayClicks}</span>
            <Flame className="h-4 w-4 shrink-0 text-[var(--accent)]" aria-hidden="true" />
          </div>
          <div className="mt-2 font-display text-3xl font-bold tracking-tight text-[var(--ink)] tabular-nums">
            {telemetry.todayClicks.toLocaleString(displayLocale)}
          </div>
          <div className="mt-1 font-mono text-[11px] text-[var(--muted)] tabular-nums">
            {copy.cardPageViews}: {telemetry.pageViews.toLocaleString(displayLocale)}
          </div>
        </div>

        <div className="rounded-xl border border-[var(--hairline)] bg-[var(--canvas)] p-4">
          <div className="flex items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-wider text-[var(--muted)]">
            <span>{copy.cardTopProduct}</span>
            <Trophy className="h-4 w-4 shrink-0 text-[var(--accent)]" aria-hidden="true" />
          </div>
          <div
            className="mt-2 truncate font-display text-xl font-bold text-[var(--accent-strong)]"
            title={topItem ? topItem.name : copy.noLeaderYet}
          >
            {topItem ? topItem.name : copy.noLeaderYet}
          </div>
          {topItem && (
            <div className="mt-1 font-mono text-[11px] text-[var(--muted)] tabular-nums">
              {formatClicks(topItem.clicks)}
            </div>
          )}
        </div>

        <div className="rounded-xl border border-[var(--hairline)] bg-[var(--canvas)] p-4">
          <div className="flex items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-wider text-[var(--muted)]">
            <span>{copy.cardUnitPokes}</span>
            <Cpu className="h-4 w-4 shrink-0 text-[var(--accent-secondary)]" aria-hidden="true" />
          </div>
          <div className="mt-2 font-display text-3xl font-bold tracking-tight text-[var(--ink)] tabular-nums">
            {telemetry.unitPokes.toLocaleString(displayLocale)}
          </div>
        </div>
      </div>

      {/* Main Console Grid: Leaderboard + 12h Trend + Recent Clicks */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Popularity Leaderboard (7 cols) */}
        <div className="rounded-xl border border-[var(--hairline)] bg-[var(--canvas)] p-5 lg:col-span-7">
          <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--hairline)] pb-3">
            <div className="flex items-center gap-2">
              <BarChart3
                className="h-4 w-4 shrink-0 text-[var(--accent-secondary)]"
                aria-hidden="true"
              />
              <h3 className="font-display text-base font-bold text-[var(--ink)]">
                {copy.leaderboardTitle}
              </h3>
            </div>
            <span className="font-mono text-[11px] text-[var(--muted)]">
              {copy.leaderboardHint}
            </span>
          </div>

          {totalRankedClicks === 0 && (
            <p className="mb-3.5 rounded-lg border border-dashed border-[var(--hairline-strong)] bg-[var(--surface-tint)] px-3 py-2 font-mono text-xs text-[var(--muted)]">
              {copy.noLeaderYet}
            </p>
          )}

          <ol className="space-y-3.5">
            {rankedItems.map((item, idx) => {
              const sharePct =
                totalRankedClicks > 0 ? (item.clicks / rankDivisor) * 100 : 0;
              const barWidth =
                item.clicks > 0 ? Math.max(sharePct, 4) : 0;
              const isLeader = idx === 0 && item.clicks > 0;

              return (
                <li key={item.id} className="group">
                  <div className="mb-1.5 flex items-center justify-between gap-2 text-xs">
                    <div className="flex min-w-0 items-center gap-2">
                      <span
                        className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded font-mono text-[11px] font-bold tabular-nums ${
                          isLeader
                            ? "bg-[var(--accent-soft)] text-[var(--accent-strong)] ring-1 ring-[var(--accent-border)]"
                            : "bg-[var(--surface-tint)] text-[var(--muted)]"
                        }`}
                      >
                        {idx + 1}
                      </span>
                      <span
                        aria-hidden="true"
                        className={`h-1.5 w-1.5 shrink-0 rounded-full ${RANK_DOT_COLORS[item.accent]}`}
                      />
                      <span className="truncate font-semibold text-[var(--ink)]">
                        {item.name}
                      </span>
                    </div>
                    <div className="flex shrink-0 items-center gap-3 font-mono text-xs tabular-nums">
                      <span className="text-[11px] text-[var(--muted)]">
                        {copy.shareLabel} {Math.round(sharePct)}%
                      </span>
                      <span className="min-w-[4.5rem] text-right font-semibold text-[var(--accent-strong)]">
                        {formatClicks(item.clicks)}
                      </span>
                    </div>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--surface-tint)] ring-1 ring-[var(--hairline)]">
                    {item.clicks > 0 ? (
                      <div
                        className={`h-full rounded-full bg-gradient-to-r transition-all duration-500 ${BAR_COLORS[item.accent]}`}
                        style={{ width: `${barWidth}%` }}
                      />
                    ) : (
                      <div className="h-full w-0 rounded-full" />
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
        </div>

        {/* Right column: 12h Trend + Recent Clicks (5 cols) */}
        <div className="flex flex-col gap-5 lg:col-span-5">
          {/* 12h Hourly Trend */}
          <div className="rounded-xl border border-[var(--hairline)] bg-[var(--canvas)] p-5">
            <div className="mb-3 flex items-center justify-between gap-2">
              <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--accent-secondary)]">
                {copy.trendTitle}
              </h3>
              {maxTrend > 0 && (
                <span className="font-mono text-[11px] text-[var(--muted)] tabular-nums">
                  max {maxTrend.toLocaleString(displayLocale)}
                </span>
              )}
            </div>

            <div className="relative pt-5">
              {maxTrend === 0 && (
                <p className="pointer-events-none absolute inset-x-0 top-1/2 z-10 -translate-y-1/2 text-center font-mono text-xs text-[var(--muted)]">
                  {copy.trendEmpty}
                </p>
              )}
              <ol className="grid h-36 grid-cols-12 gap-1 sm:gap-1.5">
                {telemetry.hourlyTrend.map((bucket, idx) => {
                  const label = `${bucket.hour} UTC · ${formatClicks(bucket.clicks)}`;
                  const rawHeight = maxTrend ? (bucket.clicks / maxTrend) * 100 : 0;
                  const visualHeight =
                    bucket.clicks > 0 ? Math.max(rawHeight, 10) : 0;
                  const showNarrowTick =
                    idx === 0 || idx === telemetry.hourlyTrend.length - 1 || idx % 2 === 0;

                  return (
                    <li
                      key={bucket.hour}
                      className="group relative flex min-w-0 flex-col"
                    >
                      <button
                        type="button"
                        aria-label={label}
                        title={label}
                        className="flex flex-1 flex-col items-center rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
                      >
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute -top-5 left-1/2 z-20 -translate-x-1/2 whitespace-nowrap rounded bg-[var(--ink)] px-1.5 py-0.5 font-mono text-[10px] font-medium text-[var(--surface)] opacity-0 shadow-sm transition-opacity group-hover:opacity-100 group-focus-within:opacity-100 tabular-nums"
                        >
                          {bucket.hour} · {bucket.clicks.toLocaleString(displayLocale)}
                        </span>
                        <div
                          aria-hidden="true"
                          className="flex w-full flex-1 items-end rounded-t border-b border-[var(--hairline-strong)] bg-[var(--surface-tint)] px-[1px]"
                        >
                          <div
                            className={`w-full rounded-t transition-[height,opacity] duration-300 ${
                              bucket.clicks > 0
                                ? "bg-gradient-to-t from-[var(--accent-secondary)] via-[var(--accent)] to-[#d07a45] group-hover:brightness-110 group-focus-within:brightness-110"
                                : "bg-[var(--hairline)]"
                            }`}
                            style={{
                              height:
                                bucket.clicks > 0 ? `${visualHeight}%` : "2px",
                            }}
                          />
                        </div>
                        <span
                          aria-hidden="true"
                          className={`pt-1.5 text-center font-mono text-[10px] leading-none text-[var(--muted)] tabular-nums ${
                            showNarrowTick ? "block" : "hidden sm:block"
                          }`}
                        >
                          {bucket.hour.slice(0, 2)}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ol>
            </div>
          </div>

          {/* Recent Clicks Feed */}
          <div className="flex flex-1 flex-col rounded-xl border border-[var(--hairline)] bg-[var(--canvas)] p-5">
            <div className="mb-3 flex items-center justify-between border-b border-[var(--hairline)] pb-2.5">
              <h3 className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
                <Terminal className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{copy.feedTitle}</span>
              </h3>
              {telemetry.recentPulses.length > 0 && (
                <span className="font-mono text-[11px] text-[var(--muted)] tabular-nums">
                  {telemetry.recentPulses.length}
                </span>
              )}
            </div>

            {telemetry.recentPulses.length === 0 ? (
              <div className="flex flex-1 items-center justify-center rounded-lg border border-dashed border-[var(--hairline-strong)] bg-[var(--surface-tint)] p-4 text-center font-mono text-xs leading-relaxed text-[var(--muted)]">
                {copy.feedEmpty}
              </div>
            ) : (
              <ul className="max-h-60 space-y-2 overflow-y-auto pr-1 font-mono text-[11px]">
                {telemetry.recentPulses.map((pulse, idx) => {
                  const meta = TRACKABLE_LINK_MAP[pulse.linkId];
                  const label = meta ? meta.label[locale] : pulse.linkId;
                  const createdAt = new Date(pulse.createdAt);
                  return (
                    <li
                      key={`${pulse.linkId}-${pulse.createdAt}-${idx}`}
                      className="flex items-center justify-between gap-2.5 rounded-lg border border-[var(--hairline)] bg-[var(--surface)] px-3 py-2"
                    >
                      <div className="flex min-w-0 items-center gap-2">
                        <span
                          aria-hidden="true"
                          className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                            meta ? RANK_DOT_COLORS[meta.accent] : "bg-[var(--accent)]"
                          }`}
                        />
                        <span className="truncate font-semibold text-[var(--ink)]">
                          {label}
                        </span>
                      </div>
                      <div className="flex shrink-0 items-center gap-2 text-[11px] text-[var(--muted)] tabular-nums">
                        <span className="rounded border border-[var(--accent-secondary-border)] bg-[var(--accent-secondary-soft)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--accent-secondary)]">
                          {pulse.country}
                        </span>
                        {Number.isFinite(createdAt.getTime()) && (
                          <time dateTime={pulse.createdAt}>
                            {pulseTime.format(createdAt)}
                          </time>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
