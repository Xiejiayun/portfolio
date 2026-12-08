import {
  BarChart3,
  Clock,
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

  return (
    <section id="telemetry" aria-label={copy.title} className="crt-telemetry">
      <div className="crt-telemetry-toolbar">
        <div className="crt-telemetry-badges">
          <span className="crt-chip">
            <Database size={12} aria-hidden="true" />
            <span>{storageModeLabel}</span>
          </span>
          {updatedTimeText && (
            <span className="crt-chip">
              <Clock size={12} aria-hidden="true" />
              <time dateTime={telemetry.generatedAt}>{updatedTimeText}</time>
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={onRefresh}
          disabled={isRefreshing}
          aria-busy={isRefreshing}
          className="crt-btn"
        >
          <RefreshCw
            size={13}
            className={isRefreshing ? "animate-spin" : ""}
            aria-hidden="true"
          />
          <span>{copy.refreshBtn}</span>
        </button>
      </div>

      <div className="crt-kpi-grid">
        <div className="crt-kpi-card">
          <div className="crt-kpi-label">
            <span>{copy.cardTotalClicks}</span>
            <Zap size={14} aria-hidden="true" />
          </div>
          <div className="crt-kpi-num">
            {telemetry.totalClicks.toLocaleString(displayLocale)}
          </div>
          <div className="crt-kpi-sub">
            {ALL_TRACKABLE_LINKS.length} {copy.trackedLinks}
          </div>
        </div>

        <div className="crt-kpi-card">
          <div className="crt-kpi-label">
            <span>{copy.cardTodayClicks}</span>
            <Flame size={14} aria-hidden="true" />
          </div>
          <div className="crt-kpi-num">
            {telemetry.todayClicks.toLocaleString(displayLocale)}
          </div>
          <div className="crt-kpi-sub">
            {copy.cardPageViews}: {telemetry.pageViews.toLocaleString(displayLocale)}
          </div>
        </div>

        <div className="crt-kpi-card">
          <div className="crt-kpi-label">
            <span>{copy.cardTopProduct}</span>
            <Trophy size={14} aria-hidden="true" />
          </div>
          <div className="crt-kpi-num crt-kpi-text">
            {topItem ? topItem.name : copy.noLeaderYet}
          </div>
          {topItem && (
            <div className="crt-kpi-sub">{formatClicks(topItem.clicks)}</div>
          )}
        </div>
      </div>

      <div className="crt-telemetry-grid">
        <div className="crt-telemetry-box">
          <div className="crt-telemetry-box-head">
            <h3>
              <BarChart3 size={14} aria-hidden="true" />
              <span>{copy.leaderboardTitle}</span>
            </h3>
            <small>{copy.leaderboardHint}</small>
          </div>

          <ol className="crt-rank-list">
            {rankedItems.map((item, idx) => {
              const sharePct =
                totalRankedClicks > 0 ? (item.clicks / rankDivisor) * 100 : 0;
              const barWidth = item.clicks > 0 ? Math.max(sharePct, 4) : 0;

              return (
                <li key={item.id} className="crt-rank-item">
                  <div className="crt-rank-row">
                    <span>
                      <strong>0{idx + 1}</strong> {item.name}
                    </span>
                    <span className="crt-rank-stat">
                      {copy.shareLabel} {Math.round(sharePct)}% · {formatClicks(item.clicks)}
                    </span>
                  </div>
                  <div className="crt-rank-track">
                    <div
                      className="crt-rank-fill"
                      style={{ width: `${barWidth}%` }}
                    />
                  </div>
                </li>
              );
            })}
          </ol>
        </div>

        <div className="crt-telemetry-side">
          <div className="crt-telemetry-box">
            <div className="crt-telemetry-box-head">
              <h3>{copy.trendTitle}</h3>
              {maxTrend > 0 && <small>max {maxTrend}</small>}
            </div>

            {maxTrend === 0 ? (
              <p className="crt-empty-note">{copy.trendEmpty}</p>
            ) : (
              <ol className="crt-trend-bars">
                {telemetry.hourlyTrend.map((bucket) => {
                  const rawHeight = maxTrend ? (bucket.clicks / maxTrend) * 100 : 0;
                  const visualHeight = bucket.clicks > 0 ? Math.max(rawHeight, 10) : 0;
                  return (
                    <li key={bucket.hour} className="crt-trend-col">
                      <div className="crt-trend-track">
                        <div
                          className="crt-trend-fill"
                          style={{ height: bucket.clicks > 0 ? `${visualHeight}%` : "2px" }}
                          title={`${bucket.hour} UTC · ${formatClicks(bucket.clicks)}`}
                        />
                      </div>
                      <span>{bucket.hour.slice(0, 2)}</span>
                    </li>
                  );
                })}
              </ol>
            )}
          </div>

          <div className="crt-telemetry-box">
            <div className="crt-telemetry-box-head">
              <h3>
                <Terminal size={14} aria-hidden="true" />
                <span>{copy.feedTitle}</span>
              </h3>
            </div>

            {telemetry.recentPulses.length === 0 ? (
              <p className="crt-empty-note">{copy.feedEmpty}</p>
            ) : (
              <ul className="crt-pulse-list">
                {telemetry.recentPulses.map((pulse, idx) => {
                  const meta = TRACKABLE_LINK_MAP[pulse.linkId];
                  const label = meta ? meta.label[locale] : pulse.linkId;
                  const createdAt = new Date(pulse.createdAt);
                  return (
                    <li key={`${pulse.linkId}-${pulse.createdAt}-${idx}`}>
                      <span>{label}</span>
                      <span className="crt-pulse-meta">
                        {pulse.country}
                        {Number.isFinite(createdAt.getTime()) && (
                          <> · {pulseTime.format(createdAt)}</>
                        )}
                      </span>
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
