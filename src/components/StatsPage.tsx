import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, Globe } from "lucide-react";
import type { Locale } from "../data/projects";
import { getCopy } from "../i18n/translations";
import {
  createInitialSnapshot,
  fetchStats,
  type ClientTelemetrySnapshot,
} from "../lib/telemetryClient";
import { TelemetryConsole } from "./TelemetryConsole";

interface StatsPageProps {
  locale: Locale;
  onToggleLocale: () => void;
  onNavigateHome: () => void;
}

export function StatsPage({
  locale,
  onToggleLocale,
  onNavigateHome,
}: StatsPageProps) {
  const [telemetry, setTelemetry] = useState<ClientTelemetrySnapshot>(
    createInitialSnapshot
  );
  const [isRefreshing, setIsRefreshing] = useState(true);
  const copy = getCopy(locale);

  const loadStats = useCallback(async () => {
    setIsRefreshing(true);
    try {
      const snapshot = await fetchStats();
      setTelemetry(snapshot);
    } finally {
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    setIsRefreshing(true);
    fetchStats()
      .then((snapshot) => {
        if (active) setTelemetry(snapshot);
      })
      .finally(() => {
        if (active) setIsRefreshing(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="stats-page">
      <header className="stats-topbar">
        <div className="site-wrap stats-topbar-inner">
          <a
            href="/"
            className="stats-back-btn"
            onClick={(event) => {
              if (
                event.metaKey ||
                event.ctrlKey ||
                event.shiftKey ||
                event.altKey ||
                event.button !== 0
              ) {
                return;
              }
              event.preventDefault();
              onNavigateHome();
            }}
          >
            <ArrowLeft size={15} aria-hidden="true" />
            <span>{copy.telemetry.backToPortfolio}</span>
          </a>

          <div className="stats-topbar-right">
            <span className="stats-brand-pill">Jeremy Xie · /stats</span>
            <button
              type="button"
              className="stats-lang-btn"
              onClick={onToggleLocale}
              aria-label={copy.nav.switchLocaleAria}
            >
              <Globe size={14} aria-hidden="true" />
              <span lang={locale === "zh" ? "en" : "zh-CN"}>
                {copy.nav.switchLocaleLabel}
              </span>
            </button>
          </div>
        </div>
      </header>

      <main id="content" className="site-wrap stats-main">
        <div className="stats-page-header">
          <span className="stats-eyebrow">{copy.telemetry.pageEyebrow}</span>
          <h1>{copy.telemetry.title}</h1>
          <p>{copy.telemetry.subtitle}</p>
        </div>

        <div className="stats-console-shell">
          <TelemetryConsole
            locale={locale}
            telemetry={telemetry}
            isRefreshing={isRefreshing}
            onRefresh={() => void loadStats()}
          />
        </div>
      </main>
    </div>
  );
}

export default StatsPage;
