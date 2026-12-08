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
  type ProjectItem,
} from "./data/projects";
import { trackClick, trackVisit } from "./lib/telemetryClient";

const StatsPage = lazy(() => import("./components/StatsPage"));

type RouteView = "home" | "stats";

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
  const [route, setRoute] = useState<RouteView>(resolveInitialRoute);
  const [highlightedId, setHighlightedId] = useState<string | null>(() => {
    const requested = new URLSearchParams(window.location.search).get("project");
    return FLAGSHIP_PROJECTS.some((p) => p.id === requested) ? requested : null;
  });
  const [lightboxProject, setLightboxProject] = useState<ProjectItem | null>(null);
  const highlightTimerRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    document.documentElement.lang = "en";
    document.title =
      route === "stats"
        ? "Telemetry · Jeremy Xie"
        : "May the Force be with You · Jeremy Xie";
  }, [route]);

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
            Loading telemetry...
          </div>
        }
      >
        <StatsPage onNavigateHome={handleNavigateHome} />
      </Suspense>
    );
  }

  const githubLink = SOCIAL_LINKS[0];
  const siteRepoLink = SOCIAL_LINKS[1];

  return (
    <div id="top" className="crt-screen">
      <a className="skip-link" href="#content">
        Skip to content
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
            TTY01
          </a>
        </div>

        <nav className="crt-topbar-nav" aria-label="Main navigation">
          <a href="#about">whoami</a>
          <a href="#projects">projects</a>
          <a
            href={githubLink.url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => handleTrackClick(githubLink.id)}
          >
            <span>GitHub</span>
            <ArrowUpRight size={12} aria-hidden="true" />
          </a>
        </nav>
      </header>

      <main id="content" className="crt-main" tabIndex={-1}>
        <TerminalHero />
        <WhoamiSection onTrackClick={handleTrackClick} />
        <ProjectsSection
          highlightedId={highlightedId}
          onTrackClick={handleTrackClick}
          onZoomPreview={setLightboxProject}
        />
        <TerminalShell onTrackClick={handleTrackClick} />
      </main>

      <footer className="crt-footer">
        <div className="crt-footer-meta">
          <span>EOF // jeremyxie.com</span>
          <span aria-hidden="true">·</span>
          <a
            href={githubLink.url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => handleTrackClick(githubLink.id)}
          >
            [ GitHub ]
          </a>
          <span aria-hidden="true">·</span>
          <a
            href={siteRepoLink.url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => handleTrackClick(siteRepoLink.id)}
          >
            [ Source ]
          </a>
        </div>
      </footer>

      <PreviewLightbox
        project={lightboxProject}
        onClose={() => setLightboxProject(null)}
        onTrackClick={handleTrackClick}
      />
    </div>
  );
}
