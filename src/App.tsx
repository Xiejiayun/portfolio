import { useCallback, useEffect, useRef, useState } from "react";
import { Activity, ArrowDownRight, ArrowUp, ArrowUpRight, Github, Globe, MapPin } from "lucide-react";
import { CyberCompanion, type CompanionMood } from "./components/CyberCompanion";
import { FlagshipCard, LabCard } from "./components/ProjectCards";
import { TelemetryConsole } from "./components/TelemetryConsole";
import { FLAGSHIP_PROJECTS, LAB_PROJECTS, SOCIAL_LINKS, type Locale } from "./data/projects";
import { getCopy } from "./i18n/translations";
import {
  createInitialSnapshot,
  fetchTelemetry,
  trackLinkClick,
  trackPageVisit,
  trackUnitPoke,
} from "./lib/telemetryClient";

const LOCALE_KEY = "jeremyxie_portfolio_locale";
const labCategories = Array.from(new Map(LAB_PROJECTS.map(p => [p.category.en, p.category])).values());

function initialLocale(): Locale {
  try {
    return localStorage.getItem(LOCALE_KEY) === "en" ? "en" : "zh";
  } catch {
    return "zh";
  }
}

export function App() {
  const [locale, setLocale] = useState(initialLocale);
  const [telemetry, setTelemetry] = useState(createInitialSnapshot);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [mood, setMood] = useState<CompanionMood>("idle");
  const [reaction, setReaction] = useState<number | null>(null);
  const [category, setCategory] = useState("all");
  const moodTimer = useRef<number | undefined>(undefined);
  const pending = useRef(Promise.resolve());
  const copy = getCopy(locale);
  const isZh = locale === "zh";

  // Apply visits, clicks and refreshes in input order even on a slow connection.
  const enqueue = useCallback((task: () => Promise<void>) => {
    pending.current = pending.current.then(task, task);
  }, []);

  useEffect(() => {
    document.documentElement.lang = isZh ? "zh-CN" : "en";
    document.title = isZh ? "Jeremy Xie · 个人作品集" : "Jeremy Xie · Independent Developer";
    try {
      localStorage.setItem(LOCALE_KEY, locale);
    } catch {
      // Language switching still works when storage is disabled.
    }
  }, [isZh, locale]);

  useEffect(() => {
    let mounted = true;
    enqueue(async () => {
      if (!mounted) return;
      await trackPageVisit();
      const stats = await fetchTelemetry();
      if (mounted) setTelemetry(stats);
    });
    return () => {
      mounted = false;
      window.clearTimeout(moodTimer.current);
    };
  }, [enqueue]);

  function flashMood(nextMood: CompanionMood, quote: number | null = null) {
    window.clearTimeout(moodTimer.current);
    setMood(nextMood);
    setReaction(quote);
    moodTimer.current = window.setTimeout(() => {
      setMood("idle");
      setReaction(null);
    }, 3600);
  }

  function handleTrackClick(linkId: string) {
    flashMood("click", Math.floor(Math.random() * copy.companion.clickReactions.length));
    enqueue(async () => setTelemetry(await trackLinkClick(linkId)));
  }

  function handleUnitPoke() {
    flashMood("happy");
    enqueue(async () => {
      const unitPokes = await trackUnitPoke();
      if (unitPokes !== null) setTelemetry(prev => ({ ...prev, unitPokes }));
    });
  }

  function refreshTelemetry() {
    setIsRefreshing(true);
    enqueue(async () => {
      try {
        setTelemetry(await fetchTelemetry());
      } finally {
        setIsRefreshing(false);
      }
    });
  }

  const flagshipClicks = FLAGSHIP_PROJECTS.map(p =>
    (telemetry.links[p.id]?.clicks ?? 0) + (telemetry.links[`${p.id}-repo`]?.clicks ?? 0)
  );
  const mostClicks = Math.max(...flagshipClicks);
  const visibleLabs = LAB_PROJECTS.filter(p => category === "all" || p.category.en === category);
  const metrics = [
    { label: copy.hero.metricProducts, value: FLAGSHIP_PROJECTS.length },
    { label: copy.hero.metricLabs, value: LAB_PROJECTS.length },
    { label: copy.hero.metricVisits, value: telemetry.pageViews },
    { label: copy.hero.metricClicks, value: telemetry.totalClicks },
  ];

  return (
    <div id="top" className="studio">
      <a className="skip-link" href="#content">{isZh ? "跳到主要内容" : "Skip to content"}</a>
      <header className="site-header">
        <div className="site-wrap header-inner">
          <a className="brand" href="#top" aria-label="Jeremy Xie">
            <img src="/favicon.svg" width="36" height="36" alt="" />
            <span>Jeremy Xie</span>
          </a>
          <nav className="site-nav" aria-label={isZh ? "主导航" : "Main navigation"}>
            <a href="#products">{copy.nav.products}</a>
            <a href="#lab">{copy.nav.lab}</a>
            <a href="#telemetry">{copy.nav.telemetry}</a>
          </nav>
          <div className="header-actions">
            <button type="button" className="lang-button" onClick={() => setLocale(isZh ? "en" : "zh")}
              aria-label={isZh ? "Switch to English" : "切换到中文"}>
              <Globe size={15} aria-hidden="true" />
              <span lang={isZh ? "en" : "zh-CN"}>{isZh ? "EN" : "中文"}</span>
            </button>
            <a className="github-link" href={SOCIAL_LINKS[0].url} target="_blank" rel="noopener noreferrer"
              aria-label={SOCIAL_LINKS[0].label[locale]} onClick={() => handleTrackClick(SOCIAL_LINKS[0].id)}>
              <Github size={17} aria-hidden="true" /><span>GitHub</span><ArrowUpRight size={13} aria-hidden="true" />
            </a>
          </div>
        </div>
      </header>

      <main id="content" tabIndex={-1}>
        <section className="hero" aria-labelledby="name">
          <div className="site-wrap hero-layout">
            <div className="hero-copy">
              <p className="location"><MapPin size={14} aria-hidden="true" />{copy.hero.badge}</p>
              <h1 id="name">Jeremy <span>Xie<span className="terminal-dot" aria-hidden="true">.</span></span></h1>
              <p className="intro">{copy.hero.subtitle}</p>
              <div className="hero-actions">
                <a className="work-button" href="#products">{copy.hero.ctaPrimary}<ArrowDownRight size={18} /></a>
                <a className="stats-button" href="#telemetry"><Activity size={16} />{copy.hero.ctaSecondary}</a>
              </div>
            </div>
            <div className="hero-companion">
              <CyberCompanion locale={locale} mood={mood}
                quoteOverride={reaction === null ? null : copy.companion.clickReactions[reaction]}
                unitPokes={telemetry.unitPokes} onPoke={handleUnitPoke} />
            </div>
          </div>
          <div className="site-wrap">
            <dl className="metrics">
              {metrics.map(({ label, value }) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value.toLocaleString(locale)}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <div className="site-wrap">
          <section id="products" className="work-section" aria-labelledby="work-title">
            <div className="section-heading">
              <h2 id="work-title">{copy.flagship.title}</h2>
              <p>{copy.flagship.subtitle}</p>
            </div>
            <div className="grid gap-5 md:grid-cols-3">
              {FLAGSHIP_PROJECTS.map((project, index) => (
                <FlagshipCard key={project.id} project={project} locale={locale}
                  clicks={telemetry.links[project.id]?.clicks ?? 0}
                  repoClicks={telemetry.links[`${project.id}-repo`]?.clicks ?? 0}
                  isTopLeader={mostClicks > 0 && flagshipClicks[index] === mostClicks}
                  onTrackClick={handleTrackClick} />
              ))}
            </div>
          </section>

          <section id="lab" className="work-section" aria-labelledby="lab-title">
            <div className="section-heading">
              <h2 id="lab-title">{copy.lab.title}</h2>
              <p>{copy.lab.subtitle}</p>
            </div>
            <div className="lab-filters" role="group" aria-label={isZh ? "按项目类别筛选" : "Filter by project category"}>
              <button type="button" aria-pressed={category === "all"} onClick={() => setCategory("all")}>{copy.lab.filterAll}</button>
              {labCategories.map(cat => (
                <button key={cat.en} type="button" aria-pressed={category === cat.en}
                  onClick={() => setCategory(cat.en)}>{cat[locale]}</button>
              ))}
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {visibleLabs.map(project => (
                <LabCard key={project.id} project={project} locale={locale}
                  clicks={telemetry.links[project.id]?.clicks ?? 0} onTrackClick={handleTrackClick} />
              ))}
            </div>
          </section>

          <TelemetryConsole locale={locale} telemetry={telemetry} isRefreshing={isRefreshing} onRefresh={refreshTelemetry} />
        </div>
      </main>

      <footer className="site-footer">
        <div className="site-wrap footer-inner">
          <p>Jeremy Xie <span>/</span> {copy.nav.online}</p>
          <div>
            <a href={SOCIAL_LINKS[1].url} target="_blank" rel="noopener noreferrer"
              onClick={() => handleTrackClick(SOCIAL_LINKS[1].id)}><Github size={15} />{SOCIAL_LINKS[1].label[locale]}</a>
            <a href="#top">{copy.footer.backToTop}<ArrowUp size={14} /></a>
          </div>
        </div>
      </footer>
    </div>
  );
}
