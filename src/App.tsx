import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { ArrowUpRight, Github, Globe } from "lucide-react";
import { AboutColophon } from "./components/AboutColophon";
import type { CompanionMood } from "./components/CyberCompanion";
import { HeroSection } from "./components/HeroSection";
import { OpenSourceIndex } from "./components/OpenSourceIndex";
import { PreviewLightbox } from "./components/PreviewLightbox";
import { SelectedProducts } from "./components/SelectedProducts";
import {
  FLAGSHIP_PROJECTS,
  LAB_PROJECTS,
  SOCIAL_LINKS,
  type Locale,
  type ProjectItem,
} from "./data/projects";
import { getCopy } from "./i18n/translations";
import { trackClick, trackUnitPoke, trackVisit } from "./lib/telemetryClient";

const StatsPage = lazy(() => import("./components/StatsPage"));

const LOCALE_KEY = "jeremyxie_portfolio_locale";
type RouteView = "home" | "stats";

function initialLocale(): Locale {
  try {
    return localStorage.getItem(LOCALE_KEY) === "en" ? "en" : "zh";
  } catch {
    return "zh";
  }
}

function isStatsPathname(pathname: string): boolean {
  return pathname === "/stats" || pathname === "/stats/";
}

function resolveInitialRoute(): RouteView {
  if (isStatsPathname(window.location.pathname)) {
    return "stats";
  }
  if (window.location.hash === "#telemetry") {
    window.history.replaceState(null, "", "/stats");
    return "stats";
  }
  return "home";
}

function scrollToTop() {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top: 0, behavior: reduced ? "instant" : "smooth" });
}

function scrollToElementById(elementId: string) {
  const el = document.getElementById(elementId);
  if (!el) return;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  el.scrollIntoView({ behavior: reduced ? "instant" : "smooth", block: "start" });
}

export function App() {
  const [locale, setLocale] = useState<Locale>(initialLocale);
  const [route, setRoute] = useState<RouteView>(resolveInitialRoute);
  const [expandedLabIds, setExpandedLabIds] = useState<Record<string, boolean>>(() => {
    const requested = new URLSearchParams(window.location.search).get("project");
    if (requested && LAB_PROJECTS.some((p) => p.id === requested)) {
      return { [requested]: true };
    }
    return {};
  });
  const [highlightedId, setHighlightedId] = useState<string | null>(() => {
    const requested = new URLSearchParams(window.location.search).get("project");
    const known = [...FLAGSHIP_PROJECTS, ...LAB_PROJECTS].some(
      (p) => p.id === requested
    );
    return known ? requested : null;
  });
  const [lightboxProject, setLightboxProject] = useState<ProjectItem | null>(null);
  const [mood, setMood] = useState<CompanionMood>("idle");
  const [reactionIndex, setReactionIndex] = useState<number | null>(null);
  const moodTimerRef = useRef<number | undefined>(undefined);
  const highlightTimerRef = useRef<number | undefined>(undefined);

  const copy = getCopy(locale);
  const zh = locale === "zh";

  // Sync HTML lang, document title, and local preference
  useEffect(() => {
    document.documentElement.lang = zh ? "zh-CN" : "en";
    document.title = route === "stats" ? copy.meta.statsTitle : copy.meta.homeTitle;
    try {
      localStorage.setItem(LOCALE_KEY, locale);
    } catch {
      // Ignore storage access errors in private browsing modes.
    }
  }, [zh, locale, route, copy.meta.homeTitle, copy.meta.statsTitle]);

  // Listen to browser navigation, legacy #telemetry and #products hashes
  useEffect(() => {
    function syncRouteFromLocation() {
      if (isStatsPathname(window.location.pathname)) {
        setRoute("stats");
        return;
      }
      if (window.location.hash === "#telemetry") {
        window.history.replaceState(null, "", "/stats");
        setRoute("stats");
        return;
      }
      if (window.location.hash === "#products") {
        requestAnimationFrame(() => scrollToElementById("projects"));
      }
      setRoute("home");
    }

    window.addEventListener("popstate", syncRouteFromLocation);
    window.addEventListener("hashchange", syncRouteFromLocation);
    return () => {
      window.removeEventListener("popstate", syncRouteFromLocation);
      window.removeEventListener("hashchange", syncRouteFromLocation);
    };
  }, []);

  // Silent page visit beacon on homepage only (never calls GET /api/stats)
  useEffect(() => {
    if (route !== "home") return;
    void trackVisit();
  }, [route]);

  // Clean up timers on unmount
  useEffect(() => {
    return () => {
      window.clearTimeout(moodTimerRef.current);
      window.clearTimeout(highlightTimerRef.current);
    };
  }, []);

  // Deep-link handling for ?project=<id>, legacy #products, #projects, and #lab
  useEffect(() => {
    if (route !== "home") return;
    const requested = new URLSearchParams(window.location.search).get("project");
    if (requested) {
      const isLab = LAB_PROJECTS.some((p) => p.id === requested);
      const isFlagship = FLAGSHIP_PROJECTS.some((p) => p.id === requested);
      if (isLab) {
        setExpandedLabIds((prev) => ({ ...prev, [requested]: true }));
      }
      if (isLab || isFlagship) {
        setHighlightedId(requested);
        requestAnimationFrame(() => scrollToElementById(`project-${requested}`));
        window.clearTimeout(highlightTimerRef.current);
        highlightTimerRef.current = window.setTimeout(() => {
          setHighlightedId((curr) => (curr === requested ? null : curr));
        }, 3200);
        return;
      }
    }

    if (window.location.hash === "#products" || window.location.hash === "#projects") {
      requestAnimationFrame(() => scrollToElementById("projects"));
      return;
    }

    if (window.location.hash === "#lab") {
      requestAnimationFrame(() => scrollToElementById("lab"));
    }
  }, [route]);

  const flashMood = useCallback((nextMood: CompanionMood, quote: number | null = null) => {
    window.clearTimeout(moodTimerRef.current);
    setMood(nextMood);
    setReactionIndex(quote);
    moodTimerRef.current = window.setTimeout(() => {
      setMood("idle");
      setReactionIndex(null);
    }, 3600);
  }, []);

  const handleTrackClick = useCallback(
    (linkId: string) => {
      flashMood(
        "click",
        Math.floor(Math.random() * copy.companion.clickReactions.length)
      );
      void trackClick(linkId);
    },
    [copy.companion.clickReactions.length, flashMood]
  );

  const handleUnitPoke = useCallback(() => {
    flashMood("happy");
    void trackUnitPoke();
  }, [flashMood]);

  const handleToggleLocale = useCallback(() => {
    setLocale((prev) => (prev === "zh" ? "en" : "zh"));
  }, []);

  const handleNavigateHome = useCallback(() => {
    window.history.pushState(null, "", "/");
    setRoute("home");
    scrollToTop();
  }, []);

  const handleToggleLabRow = useCallback((id: string) => {
    setExpandedLabIds((prev) => ({ ...prev, [id]: !prev[id] }));
  }, []);

  if (route === "stats") {
    return (
      <Suspense
        fallback={
          <div className="stats-loading-screen" role="status" aria-live="polite">
            {copy.telemetry.loading}
          </div>
        }
      >
        <StatsPage
          locale={locale}
          onToggleLocale={handleToggleLocale}
          onNavigateHome={handleNavigateHome}
        />
      </Suspense>
    );
  }

  const githubLink = SOCIAL_LINKS[0];
  const siteRepoLink = SOCIAL_LINKS[1];

  return (
    <div id="top" className="editorial-shell">
      <a className="skip-link" href="#content">
        {copy.nav.skip}
      </a>

      <header className="site-header">
        <div className="site-wrap header-inner">
          <div className="brand-group">
            <a
              className="brand"
              href="#top"
              aria-label={copy.nav.homeAria}
              onClick={(event) => {
                event.preventDefault();
                scrollToTop();
              }}
            >
              <img src="/favicon.svg" width="26" height="26" alt="" />
              <span className="brand-wordmark">Jeremy Xie</span>
            </a>
            <span className="brand-location">{copy.nav.location}</span>
          </div>

          <nav className="header-nav" aria-label={copy.nav.mainNavAria}>
            <a href="#about">{copy.nav.about}</a>
            <a href="#projects">{copy.nav.projects}</a>
            <a href="#lab">{copy.nav.lab}</a>
          </nav>

          <div className="header-utilities">
            <button
              type="button"
              className="lang-button"
              onClick={handleToggleLocale}
              aria-label={copy.nav.switchLocaleAria}
            >
              <Globe size={13} aria-hidden="true" />
              <span lang={zh ? "en" : "zh-CN"}>{copy.nav.switchLocaleLabel}</span>
            </button>

            <a
              className="header-github"
              href={githubLink.url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => handleTrackClick(githubLink.id)}
            >
              <Github size={14} aria-hidden="true" />
              <span>{copy.nav.github}</span>
              <ArrowUpRight size={12} aria-hidden="true" />
            </a>
          </div>
        </div>
      </header>

      <main id="content" tabIndex={-1}>
        <HeroSection locale={locale} onTrackClick={handleTrackClick} />

        <AboutColophon
          locale={locale}
          mood={mood}
          quoteOverride={
            reactionIndex === null
              ? null
              : copy.companion.clickReactions[reactionIndex]
          }
          onPoke={handleUnitPoke}
          onTrackClick={handleTrackClick}
        />

        <SelectedProducts
          locale={locale}
          highlightedId={highlightedId}
          onTrackClick={handleTrackClick}
          onZoomPreview={setLightboxProject}
        />

        <OpenSourceIndex
          locale={locale}
          expandedIds={expandedLabIds}
          highlightedId={highlightedId}
          onToggleExpand={handleToggleLabRow}
          onTrackClick={handleTrackClick}
        />
      </main>

      <footer className="site-footer">
        <div className="site-wrap footer-inner">
          <div className="footer-identity">
            <strong>{copy.footer.identity}</strong>
            <span className="footer-sep" aria-hidden="true">
              ·
            </span>
            <span>{copy.footer.location}</span>
            <span className="footer-sep footer-motto-sep" aria-hidden="true">
              —
            </span>
            <span className="footer-motto" lang="en">
              {copy.footer.motto}
            </span>
          </div>

          <div className="footer-links">
            <a
              href={githubLink.url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => handleTrackClick(githubLink.id)}
            >
              <Github size={14} aria-hidden="true" />
              <span>{copy.footer.github}</span>
              <ArrowUpRight size={12} aria-hidden="true" />
            </a>
            <a
              href={siteRepoLink.url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => handleTrackClick(siteRepoLink.id)}
            >
              <span>{copy.footer.source}</span>
              <ArrowUpRight size={12} aria-hidden="true" />
            </a>
          </div>
        </div>
      </footer>

      <PreviewLightbox
        project={lightboxProject}
        locale={locale}
        onClose={() => setLightboxProject(null)}
        onTrackClick={handleTrackClick}
      />
    </div>
  );
}
