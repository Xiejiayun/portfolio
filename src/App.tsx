import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { PreviewLightbox } from "./components/PreviewLightbox";
import { ProjectsSection } from "./components/ProjectsSection";
import { TerminalHero } from "./components/TerminalHero";
import { TerminalShell } from "./components/TerminalShell";
import { WhoamiSection } from "./components/WhoamiSection";
import {
  FLAGSHIP_PROJECTS,
  SOCIAL_LINKS,
  type Locale,
  type ProjectItem,
} from "./data/projects";
import { getCopy } from "./i18n/translations";
import { trackClick, trackVisit } from "./lib/telemetryClient";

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
  const [highlightedId, setHighlightedId] = useState<string | null>(() => {
    const requested = new URLSearchParams(window.location.search).get("project");
    return FLAGSHIP_PROJECTS.some((p) => p.id === requested) ? requested : null;
  });
  const [lightboxProject, setLightboxProject] = useState<ProjectItem | null>(null);
  const highlightTimerRef = useRef<number | undefined>(undefined);

  const copy = getCopy(locale);
  const zh = locale === "zh";

  useEffect(() => {
    document.documentElement.lang = zh ? "zh-CN" : "en";
    document.title = route === "stats" ? copy.meta.statsTitle : copy.meta.homeTitle;
    try {
      localStorage.setItem(LOCALE_KEY, locale);
    } catch {
      // Ignore storage access errors in private browsing modes.
    }
  }, [zh, locale, route, copy.meta.homeTitle, copy.meta.statsTitle]);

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

  useEffect(() => {
    if (route !== "home") return;
    void trackVisit();
  }, [route]);

  useEffect(() => {
    return () => {
      window.clearTimeout(highlightTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (route !== "home") return;
    const requested = new URLSearchParams(window.location.search).get("project");
    if (requested && FLAGSHIP_PROJECTS.some((p) => p.id === requested)) {
      setHighlightedId(requested);
      requestAnimationFrame(() => scrollToElementById(`project-${requested}`));
      window.clearTimeout(highlightTimerRef.current);
      highlightTimerRef.current = window.setTimeout(() => {
        setHighlightedId((curr) => (curr === requested ? null : curr));
      }, 3200);
      return;
    }

    if (window.location.hash === "#products" || window.location.hash === "#projects") {
      requestAnimationFrame(() => scrollToElementById("projects"));
    }
  }, [route]);

  const handleTrackClick = useCallback((linkId: string) => {
    void trackClick(linkId);
  }, []);

  const handleToggleLocale = useCallback(() => {
    setLocale((prev) => (prev === "zh" ? "en" : "zh"));
  }, []);

  const handleNavigateHome = useCallback(() => {
    window.history.pushState(null, "", "/");
    setRoute("home");
    scrollToTop();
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
    <div id="top" className="crt-screen">
      <a className="skip-link" href="#content">
        {copy.nav.skip}
      </a>

      <header className="crt-topbar">
        <div className="crt-topbar-left">
          <span className="crt-led" aria-hidden="true" />
          <a
            href="#top"
            className="crt-tty-label"
            onClick={(event) => {
              event.preventDefault();
              scrollToTop();
            }}
          >
            {copy.nav.ttyLabel}
          </a>
        </div>

        <nav className="crt-topbar-nav" aria-label={copy.nav.mainNavAria}>
          <a href="#about">{copy.nav.about}</a>
          <a href="#projects">{copy.nav.projects}</a>
          <a
            href={githubLink.url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => handleTrackClick(githubLink.id)}
          >
            <span>{copy.nav.github}</span>
            <ArrowUpRight size={12} aria-hidden="true" />
          </a>
          <button
            type="button"
            className="crt-lang-btn"
            onClick={handleToggleLocale}
            aria-label={copy.nav.switchLocaleAria}
          >
            <span lang={zh ? "en" : "zh-CN"}>[ {copy.nav.switchLocaleLabel} ]</span>
          </button>
        </nav>
      </header>

      <main id="content" className="crt-main" tabIndex={-1}>
        <TerminalHero locale={locale} />

        <WhoamiSection locale={locale} onTrackClick={handleTrackClick} />

        <ProjectsSection
          locale={locale}
          highlightedId={highlightedId}
          onTrackClick={handleTrackClick}
          onZoomPreview={setLightboxProject}
        />

        <TerminalShell locale={locale} onTrackClick={handleTrackClick} />
      </main>

      <footer className="crt-footer">
        <div className="crt-footer-motto" lang="en">
          ★ {copy.footer.motto} ★
        </div>
        <div className="crt-footer-meta">
          <span>{copy.footer.identity}</span>
          <span aria-hidden="true">·</span>
          <a
            href={githubLink.url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => handleTrackClick(githubLink.id)}
          >
            [ {copy.footer.github} ]
          </a>
          <span aria-hidden="true">·</span>
          <a
            href={siteRepoLink.url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => handleTrackClick(siteRepoLink.id)}
          >
            [ {copy.footer.source} ]
          </a>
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
