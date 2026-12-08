import {
  BarChart3,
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
  cyan: "from-cyan-400 to-blue-500",
  magenta: "from-fuchsia-500 to-pink-500",
  amber: "from-amber-400 to-orange-500",
  violet: "from-violet-400 to-indigo-500",
  emerald: "from-emerald-400 to-teal-500",
};

export function TelemetryConsole({
  locale,
  telemetry,
  isRefreshing,
  onRefresh,
}: TelemetryConsoleProps) {
  const copy = getCopy(locale).telemetry;

  const displayLocale = locale === "zh" ? "zh-CN" : "en-US";
  const pulseTime = new Intl.DateTimeFormat(displayLocale, { timeStyle: "medium", hourCycle: "h23" });
  const formatClicks = (count: number) => {
    const unit = locale === "en" && count === 1 ? "click" : copy.clicksSuffix;
    return `${count.toLocaleString(displayLocale)} ${unit}`;
  };

  const rankedItems = [...FLAGSHIP_PROJECTS, ...LAB_PROJECTS]
    .map((p) => {
      const primaryClicks = telemetry.links[p.id]?.clicks ?? 0;
      const repoClicks = p.tier === "flagship" ? telemetry.links[`${p.id}-repo`]?.clicks ?? 0 : 0;
      return {
        id: p.id,
        name: p.name[locale],
        accent: p.accent,
        clicks: primaryClicks + repoClicks,
      };
    })
    .sort((a, b) => b.clicks - a.clicks);

  const topItem = rankedItems[0] && rankedItems[0].clicks > 0 ? rankedItems[0] : null;
  const totalRankedClicks = Math.max(
    1,
    rankedItems.reduce((sum, item) => sum + item.clicks, 0)
  );

  const maxTrend = Math.max(0, ...telemetry.hourlyTrend.map((b) => b.clicks));

  const storageModeLabel =
    telemetry.source === "d1"
      ? copy.modeD1
      : telemetry.source === "memory"
      ? copy.modeMemory
      : copy.modeLocal;

  const storageBadgeColor =
    telemetry.source === "d1"
      ? "border-emerald-400/40 bg-emerald-500/15 text-emerald-200"
      : telemetry.source === "memory"
      ? "border-cyan-400/40 bg-cyan-500/15 text-cyan-200"
      : "border-amber-400/40 bg-amber-500/15 text-amber-200";

  return (
    <section id="telemetry" className="scroll-mt-24 py-16 sm:py-24">
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h2 className="font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            {copy.title}
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-300">
            {copy.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <span
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono text-xs ${storageBadgeColor}`}
          >
            <Database className="h-3.5 w-3.5" />
            <span>{storageModeLabel}</span>
          </span>
          <button
            type="button"
            onClick={onRefresh}
            disabled={isRefreshing}
            className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-400/40 bg-cyan-400/10 px-3.5 py-1.5 font-mono text-xs font-semibold text-cyan-200 transition hover:bg-cyan-400/20 disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? "animate-spin" : ""}`} />
            <span>{copy.refreshBtn}</span>
          </button>
        </div>
      </div>

      {/* Top 4 KPI tiles */}
      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-cyan-400/25 bg-[#091225]/90 p-5">
          <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-wider text-slate-400">
            <span>{copy.cardTotalClicks}</span>
            <Zap className="h-4 w-4 text-cyan-400" />
          </div>
          <div className="mt-2 font-display text-3xl font-extrabold text-white">
            {telemetry.totalClicks.toLocaleString(displayLocale)}
          </div>
          <div className="mt-1 font-mono text-[11px] text-cyan-300/80">
            {ALL_TRACKABLE_LINKS.length} {copy.trackedLinks}
          </div>
        </div>

        <div className="rounded-xl border border-fuchsia-500/25 bg-[#091225]/90 p-5">
          <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-wider text-slate-400">
            <span>{copy.cardTodayClicks}</span>
            <Flame className="h-4 w-4 text-fuchsia-400" />
          </div>
          <div className="mt-2 font-display text-3xl font-extrabold text-white">
            {telemetry.todayClicks.toLocaleString(displayLocale)}
          </div>
        </div>

        <div className="rounded-xl border border-amber-400/25 bg-[#091225]/90 p-5">
          <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-wider text-slate-400">
            <span>{copy.cardTopProduct}</span>
            <Trophy className="h-4 w-4 text-amber-400" />
          </div>
          <div className="mt-2 truncate font-display text-xl font-extrabold text-amber-300">
            {topItem ? topItem.name : copy.noLeaderYet}
          </div>
          {topItem && <div className="mt-1 font-mono text-[11px] text-slate-400">{formatClicks(topItem.clicks)}</div>}
        </div>

        <div className="rounded-xl border border-emerald-400/25 bg-[#091225]/90 p-5">
          <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-wider text-slate-400">
            <span>{copy.cardUnitPokes}</span>
            <Cpu className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="mt-2 font-display text-3xl font-extrabold text-white">
            {telemetry.unitPokes.toLocaleString(displayLocale)}
          </div>
        </div>
      </div>

      {/* Main Console Grid: Leaderboard + Waveform + Live Signal Terminal */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Popularity Leaderboard (7 cols) */}
        <div className="rounded-2xl border border-cyan-400/25 bg-[#081022]/90 p-6 lg:col-span-7">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4 text-cyan-400" />
              <h3 className="font-display text-lg font-bold text-white">
                {copy.leaderboardTitle}
              </h3>
            </div>
            <span className="font-mono text-[11px] text-slate-400">{copy.leaderboardHint}</span>
          </div>

          <div className="space-y-3.5">
            {rankedItems.map((item, idx) => {
              const sharePct = (item.clicks / totalRankedClicks) * 100;

              return (
                <div key={item.id} className="group">
                  <div className="mb-1.5 flex items-center justify-between gap-2 text-xs">
                    <div className="flex min-w-0 items-center gap-2">
                      <span
                        className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded font-mono text-[11px] font-bold ${
                          idx === 0 && item.clicks > 0
                            ? "bg-amber-400/20 text-amber-300 ring-1 ring-amber-400/50"
                            : "bg-slate-800/90 text-slate-400"
                        }`}
                      >
                        {idx + 1}
                      </span>
                      <span className="truncate font-semibold text-slate-100">{item.name}</span>
                    </div>
                    <div className="flex shrink-0 items-center gap-3 font-mono text-xs">
                      <span className="text-[11px] text-slate-400">
                        {copy.shareLabel} {Math.round(sharePct)}%
                      </span>
                      <span className="font-bold text-cyan-300">
                        {formatClicks(item.clicks)}
                      </span>
                    </div>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-900/95 ring-1 ring-slate-800/80">
                    <div
                      className={`h-full rounded-full bg-gradient-to-r transition-all duration-500 ${BAR_COLORS[item.accent]}`}
                      style={{ width: `${sharePct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right column: 12h Waveform + Live Signal Stream (5 cols) */}
        <div className="flex flex-col gap-6 lg:col-span-5">
          {/* 12h Waveform */}
          <div className="rounded-2xl border border-slate-800 bg-[#081022]/90 p-5">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-cyan-200">
                {copy.trendTitle}
              </h3>
            </div>
            <div className="relative">
              {maxTrend === 0 && (
                <p className="absolute inset-x-0 top-1/3 text-center text-xs text-slate-400">
                  {copy.trendEmpty}
                </p>
              )}
              <ol className="grid h-32 grid-cols-12 gap-1.5">
                {telemetry.hourlyTrend.map((bucket) => {
                  const label = `${bucket.hour} UTC · ${formatClicks(bucket.clicks)}`;
                  return (
                    <li key={bucket.hour} className="flex min-w-0 flex-col" title={label}>
                      <span className="sr-only">{label}</span>
                      <div aria-hidden="true" className="flex w-full flex-1 items-end border-b border-slate-700">
                        <div
                          className="w-full rounded-t bg-gradient-to-t from-blue-600 to-cyan-300 transition-[height]"
                          style={{ height: `${maxTrend ? (bucket.clicks / maxTrend) * 100 : 0}%` }}
                        />
                      </div>
                      <span aria-hidden="true" className="pt-1 text-center font-mono text-[10px] text-slate-400">
                        {bucket.hour.slice(0, 2)}
                      </span>
                    </li>
                  );
                })}
              </ol>
            </div>
          </div>

          {/* Live Outbound Signal Terminal */}
          <div className="flex flex-1 flex-col rounded-2xl border border-slate-800 bg-[#060b18]/95 p-5">
            <div className="mb-3 flex items-center justify-between border-b border-slate-800/80 pb-2.5">
              <h3 className="flex items-center gap-2 font-mono text-xs font-semibold text-fuchsia-300">
                <Terminal className="h-3.5 w-3.5" />
                <span>{copy.feedTitle}</span>
              </h3>
            </div>

            {telemetry.recentPulses.length === 0 ? (
              <div className="flex flex-1 items-center justify-center rounded-xl border border-dashed border-slate-800 p-4 text-center font-mono text-xs leading-relaxed text-slate-400">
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
                      className="flex items-center justify-between gap-2 rounded-lg border border-slate-800/80 bg-slate-900/60 px-3 py-2"
                    >
                      <div className="flex min-w-0 items-center gap-2">
                        <span className="truncate font-semibold text-slate-200">{label}</span>
                      </div>
                      <div className="flex shrink-0 items-center gap-2 text-[10px] text-slate-400">
                        <span className="rounded bg-slate-800 px-1.5 py-0.5 text-cyan-300">
                          {pulse.country}
                        </span>
                        {Number.isFinite(createdAt.getTime()) && (
                          <time dateTime={pulse.createdAt}>{pulseTime.format(createdAt)}</time>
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
