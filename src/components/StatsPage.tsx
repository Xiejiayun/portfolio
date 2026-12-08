import { useCallback, useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import {
  createInitialSnapshot,
  fetchStats,
  type ClientTelemetrySnapshot,
} from "../lib/telemetryClient";
import { TelemetryConsole } from "./TelemetryConsole";

interface StatsPageProps {
  onNavigateHome: () => void;
}

export function StatsPage({ onNavigateHome }: StatsPageProps) {
  const [telemetry, setTelemetry] = useState<ClientTelemetrySnapshot>(
    createInitialSnapshot
  );
  const [isRefreshing, setIsRefreshing] = useState(true);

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
        <div className="stats-topbar-inner">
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
            <span>Back</span>
          </a>

          <span className="stats-brand-pill">jeremyxie.com/stats</span>
        </div>
      </header>

      <main id="content" className="stats-main">
        <div className="stats-page-header">
          <span className="stats-eyebrow">TELEMETRY // /STATS</span>
          <h1>Link &amp; visit stats</h1>
        </div>

        <TelemetryConsole
          telemetry={telemetry}
          isRefreshing={isRefreshing}
          onRefresh={() => void loadStats()}
        />
      </main>
    </div>
  );
}

export default StatsPage;
