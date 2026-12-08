import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, ArrowUpRight, Check, Github, Globe, List, MapPin } from "lucide-react";
import { CyberCompanion, type CompanionMood } from "./components/CyberCompanion";
import { ExpeditionView } from "./components/ExpeditionView";
import { PortfolioDialog } from "./components/PortfolioDialog";
import { FlagshipCard, LabCard } from "./components/ProjectCards";
import { TelemetryConsole } from "./components/TelemetryConsole";
import { EXPEDITION } from "./data/expedition";
import { SOCIAL_LINKS, type Locale } from "./data/projects";
import { getCopy } from "./i18n/translations";
import { createInitialSnapshot, fetchTelemetry, trackLinkClick, trackPageVisit, trackUnitPoke } from "./lib/telemetryClient";

const LOCALE_KEY = "jeremyxie_portfolio_locale";
type Panel = "index" | "about" | "details" | "stats";

function initialLocale(): Locale {
  try {
    return localStorage.getItem(LOCALE_KEY) === "en" ? "en" : "zh";
  } catch {
    return "zh";
  }
}

function indexFromUrl(): number {
  const id = new URLSearchParams(location.search).get("project");
  return Math.max(0, EXPEDITION.findIndex(s => s.project.id === id));
}

function panelFromHash(): Panel | null {
  if (location.hash === "#telemetry") return "stats";
  return location.hash === "#lab" ? "index" : null;
}

export function App() {
  const [locale, setLocale] = useState(initialLocale);
  const [index, setIndex] = useState(indexFromUrl);
  const [panel, setPanel] = useState<Panel | null>(panelFromHash);
  const [filter, setFilter] = useState(location.hash === "#lab" ? "lab" : "all");
  const [telemetry, setTelemetry] = useState(createInitialSnapshot);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [mood, setMood] = useState<CompanionMood>("idle");
  const [reaction, setReaction] = useState<number | null>(null);
  const moodTimer = useRef<number | undefined>(undefined);
  const pending = useRef(Promise.resolve());
  const copy = getCopy(locale);
  const zh = locale === "zh";
  const project = EXPEDITION[index].project;
  const titles = {
    index: zh ? "项目索引" : "Project index",
    about: zh ? "关于 Jeremy" : "About Jeremy",
    details: zh ? "项目详情" : "Project details",
    stats: zh ? "访问统计" : "Site activity",
  };

  const selectProject = useCallback((i: number) => {
    setIndex(i);
    const url = new URL(window.location.href);
    const id = EXPEDITION[i].project.id;
    if (url.searchParams.get("project") === id) return;
    url.searchParams.set("project", id);
    url.hash = "";
    window.history.pushState(null, "", url);
  }, []);

  useEffect(() => {
    function restore() {
      setIndex(indexFromUrl());
      setPanel(panelFromHash());
    }
    window.addEventListener("popstate", restore);
    return () => window.removeEventListener("popstate", restore);
  }, []);

  const enqueue = useCallback((task: () => Promise<void>) => {
    pending.current = pending.current.then(task, task);
  }, []);

  useEffect(() => {
    document.documentElement.lang = zh ? "zh-CN" : "en";
    document.title = zh ? `${project.name.zh} · 塔图因作品漫游 · Jeremy Xie` : `${project.name.en} · Tatooine Expedition · Jeremy Xie`;
    try { localStorage.setItem(LOCALE_KEY, locale); } catch { /* Optional preference storage. */ }
  }, [zh, locale, project]);

  useEffect(() => {
    let mounted = true;
    enqueue(async () => {
      if (!mounted) return;
      await trackPageVisit();
      const stats = await fetchTelemetry();
      if (mounted) setTelemetry(stats);
    });
    return () => { mounted = false; window.clearTimeout(moodTimer.current); };
  }, [enqueue]);

  function flashMood(nextMood: CompanionMood, quote: number | null = null) {
    window.clearTimeout(moodTimer.current);
    setMood(nextMood);
    setReaction(quote);
    moodTimer.current = window.setTimeout(() => { setMood("idle"); setReaction(null); }, 3600);
  }

  function handleTrackClick(id: string) {
    flashMood("click", Math.floor(Math.random() * copy.companion.clickReactions.length));
    enqueue(async () => setTelemetry(await trackLinkClick(id)));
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
      try { setTelemetry(await fetchTelemetry()); } finally { setIsRefreshing(false); }
    });
  }

  function openIndex() {
    setFilter("all");
    setPanel("index");
  }

  const counts = (id: string) => telemetry.links[id]?.clicks ?? 0;
  const flagshipTotals = EXPEDITION.filter(s => s.project.liveUrl).map(s => counts(s.project.id) + counts(`${s.project.id}-repo`));
  const top = Math.max(...flagshipTotals);

  return (
    <div id="top">
      <a className="skip-link" href="#content">{zh ? "跳到作品" : "Skip to project"}</a>
      <header className="site-header">
        <div className="site-wrap header-inner">
          <a className="brand" href="#explore" aria-label={zh ? "Jeremy Xie 个人主页" : "Jeremy Xie, home"}>
            <img src="/favicon.svg" width="38" height="38" alt="" /><span>Jeremy Xie</span>
          </a>
          <span className="brand-caption">{zh ? "个人作品集" : "Portfolio"}</span>
          <nav aria-label={zh ? "主导航" : "Main navigation"}>
            <button type="button" onClick={openIndex}><List size={16} aria-hidden="true" /><span>{titles.index}</span></button>
            <button type="button" onClick={() => setPanel("about")}>{zh ? "关于" : "About"}</button>
          </nav>
          <button type="button" className="lang-button" onClick={() => setLocale(zh ? "en" : "zh")}
            aria-label={zh ? "Switch to English" : "切换到中文"}>
            <Globe size={15} aria-hidden="true" /><span lang={zh ? "en" : "zh-CN"}>{zh ? "EN" : "中文"}</span>
          </button>
        </div>
      </header>

      <ExpeditionView index={index} locale={locale} dialogOpen={panel !== null} onSelect={selectProject}
        onTrack={handleTrackClick} onIndex={openIndex} onDetails={() => setPanel("details")} />

      <footer className="site-footer">
        <div className="footer-inner site-wrap">
          <span>Jeremy Xie <i aria-hidden="true">/</i> {zh ? "苏州" : "Suzhou"}</span>
          <div>
            <button type="button" onClick={() => setPanel("stats")}>{titles.stats}</button>
            <a href={SOCIAL_LINKS[1].url} target="_blank" rel="noopener noreferrer" onClick={() => handleTrackClick(SOCIAL_LINKS[1].id)}>
              {SOCIAL_LINKS[1].label[locale]}<ArrowUpRight size={14} aria-hidden="true" />
            </a>
          </div>
        </div>
      </footer>

      {panel && (
        <PortfolioDialog title={titles[panel]} locale={locale} wide={panel === "stats"} onClose={() => setPanel(null)}>
          {panel === "index" && (
            <div className="index-body">
              <div className="index-filters" role="group" aria-label={zh ? "项目类型" : "Project type"}>
                {[
                  ["all", zh ? "全部" : "All"],
                  ["flagship", zh ? "在线作品" : "Live products"],
                  ["lab", zh ? "开源实验室" : "Open-source lab"],
                ].map(([value, label]) => (
                  <button type="button" key={value} aria-pressed={filter === value} onClick={() => setFilter(value)}>{label}</button>
                ))}
              </div>
              <ol className="index-list">
                {EXPEDITION.map((s, i) => (filter === "all" || s.project.tier === filter) && (
                  <li key={s.project.id}>
                    <button type="button" aria-current={index === i ? "step" : undefined}
                      onClick={event => {
                        event.currentTarget.closest("dialog")?.close();
                        selectProject(i);
                        window.scrollTo({ top: 0, behavior: "instant" });
                      }}>
                      <span className="stop-number">{String(i + 1).padStart(2, "0")}</span>
                      <img src={`/scenes/${s.project.id}.webp`} alt="" loading="lazy" />
                      <span className="index-name"><strong>{s.project.name[locale]}</strong><small>{s.location[locale]}</small></span>
                      {i === index ? <Check aria-hidden="true" size={17} /> : <ArrowRight aria-hidden="true" size={17} />}
                    </button>
                  </li>
                ))}
              </ol>
            </div>
          )}

          {panel === "details" && (
            <div className="detail-body">
              {project.liveUrl
                ? <FlagshipCard project={project} locale={locale} clicks={counts(project.id)} repoClicks={counts(`${project.id}-repo`)}
                    isTopLeader={top > 0 && counts(project.id) + counts(`${project.id}-repo`) === top} onTrackClick={handleTrackClick} />
                : <LabCard project={project} locale={locale} clicks={counts(project.id)} onTrackClick={handleTrackClick} />}
            </div>
          )}

          {panel === "about" && (
            <div className="about-body">
              <p className="about-location"><MapPin size={14} aria-hidden="true" />{copy.hero.badge}</p>
              <p>{copy.hero.subtitle}</p>
              <a className="about-link" href={SOCIAL_LINKS[0].url} target="_blank" rel="noopener noreferrer"
                onClick={() => handleTrackClick(SOCIAL_LINKS[0].id)}><Github size={16} aria-hidden="true" />GitHub<ArrowUpRight size={14} aria-hidden="true" /></a>
              <CyberCompanion locale={locale} mood={mood} quoteOverride={reaction === null ? null : copy.companion.clickReactions[reaction]} unitPokes={telemetry.unitPokes} onPoke={handleUnitPoke} />
            </div>
          )}

          {panel === "stats" && <div className="stats-body"><TelemetryConsole locale={locale} telemetry={telemetry} isRefreshing={isRefreshing} onRefresh={refreshTelemetry} /></div>}
        </PortfolioDialog>
      )}
    </div>
  );
}
