import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react";
import { ArrowDownRight, ArrowLeft, ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, List, MapPin, Orbit } from "lucide-react";
import { EXPEDITION } from "../data/expedition";
import type { Locale } from "../data/projects";
import { getCopy } from "../i18n/translations";
import { SceneViewport } from "./SceneViewport";

interface ExpeditionViewProps {
  locale: Locale;
  index: number;
  dialogOpen: boolean;
  onSelect: (index: number) => void;
  onIndex: () => void;
  onDetails: () => void;
  onTrack: (id: string) => void;
}

const count = EXPEDITION.length;
const pad = (value: number) => String(value).padStart(2, "0");
const number = (index: number) => pad(index + 1);
const totalLabel = pad(count);

function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function ExpeditionView({ locale, index, dialogOpen, onSelect, onIndex, onDetails, onTrack }: ExpeditionViewProps) {
  const swipe = useRef<{ x: number; y: number; id: number } | null>(null);
  const strip = useRef<HTMLDivElement>(null);
  const [exploring, setExploring] = useState(false);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const stop = EXPEDITION[index];
  const project = stop.project;
  const copy = getCopy(locale);
  const zh = locale === "zh";
  const prev = (index + count - 1) % count;
  const next = (index + 1) % count;
  const prevStop = EXPEDITION[prev];
  const nextStop = EXPEDITION[next];
  const isFlagship = project.tier === "flagship";
  const tierLabel = isFlagship ? copy.shell.tierLive : copy.shell.tierLab;
  const stopBadge = `${number(index)} / ${totalLabel} · ${stop.location[locale]}`;
  const prevLabel = zh
    ? `上一站：${prevStop.project.name[locale]}`
    : `Previous stop: ${prevStop.project.name[locale]}`;
  const nextLabel = zh
    ? `下一站：${nextStop.project.name[locale]}`
    : `Next stop: ${nextStop.project.name[locale]}`;

  useEffect(() => { setExploring(false); }, [index]);

  const updateScrollEdges = useCallback(() => {
    const rail = strip.current;
    if (!rail) return;
    const maxScroll = Math.max(0, rail.scrollWidth - rail.clientWidth);
    setCanScrollLeft(rail.scrollLeft > 4);
    setCanScrollRight(maxScroll - rail.scrollLeft > 4);
  }, []);

  useEffect(() => {
    if (dialogOpen) return;
    function navigate(event: KeyboardEvent) {
      if (event.key === "Escape") setExploring(false);
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (event.target instanceof HTMLElement && event.target.closest("input,textarea,select,[contenteditable=true]")) return;
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      onSelect(event.key === "ArrowLeft" ? prev : next);
    }
    window.addEventListener("keydown", navigate);
    return () => window.removeEventListener("keydown", navigate);
  }, [dialogOpen, next, prev, onSelect]);

  useEffect(() => {
    const rail = strip.current;
    const active = rail?.children[index] as HTMLElement | undefined;
    if (!rail || !active) return;
    const left = active.offsetLeft;
    const right = left + active.offsetWidth;
    const scrollLeft = left < rail.scrollLeft ? left : right > rail.scrollLeft + rail.clientWidth ? right - rail.clientWidth : rail.scrollLeft;
    if (scrollLeft !== rail.scrollLeft) {
      rail.scrollTo({ left: scrollLeft, behavior: prefersReducedMotion() ? "auto" : "smooth" });
    }
    updateScrollEdges();
  }, [index, updateScrollEdges]);

  useEffect(() => {
    const rail = strip.current;
    if (!rail) return;
    updateScrollEdges();
    const onScroll = () => updateScrollEdges();
    rail.addEventListener("scroll", onScroll, { passive: true });
    const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(updateScrollEdges) : null;
    observer?.observe(rail);
    window.addEventListener("resize", updateScrollEdges);
    return () => {
      rail.removeEventListener("scroll", onScroll);
      observer?.disconnect();
      window.removeEventListener("resize", updateScrollEdges);
    };
  }, [updateScrollEdges]);

  function scrollRouteStrip(direction: -1 | 1) {
    const rail = strip.current;
    if (!rail) return;
    const distance = Math.max(240, Math.round(rail.clientWidth * 0.72));
    rail.scrollBy({
      left: direction * distance,
      behavior: prefersReducedMotion() ? "auto" : "smooth",
    });
  }

  function handleCardSelect(targetIndex: number) {
    onSelect(targetIndex);
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion() ? "auto" : "smooth",
    });
  }

  function startSwipe(event: PointerEvent<HTMLElement>) {
    if (exploring || event.pointerType === "mouse" || !event.isPrimary || (event.target as Element).closest("a,button")) return;
    swipe.current = { x: event.clientX, y: event.clientY, id: event.pointerId };
    event.currentTarget.setPointerCapture(event.pointerId);
  }
  function finishSwipe(event: PointerEvent<HTMLElement>) {
    const start = swipe.current;
    if (!start || start.id !== event.pointerId) return;
    swipe.current = null;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (Math.abs(dx) >= 42 && Math.abs(dx) > Math.abs(dy) * 1.4) onSelect(dx < 0 ? next : prev);
  }

  return (
    <main id="content" tabIndex={-1}>
      <section id="explore" className={exploring ? "project-scene exploring" : "project-scene"} aria-labelledby="project-title"
        onPointerDown={startSwipe} onPointerUp={finishSwipe} onPointerCancel={() => { swipe.current = null; }}>
        <SceneViewport
          projectId={project.id}
          description={stop.sceneDescription[locale]}
          locale={locale}
          exploring={exploring}
          onExplore={setExploring}
          stopLabel={stopBadge}
          projectName={project.name[locale]}
        />
        <div className="scene-shade" aria-hidden="true" />
        <div className="hero-interior site-wrap">
          <div className="planet"><Orbit aria-hidden="true" size={18} /><span>{zh ? "塔图因" : "Tatooine"}</span><span className="planet-divider" /><span>{zh ? "外环星域" : "Outer Rim"}</span></div>

          <div key={project.id} className="scene-copy">
            <div className="scene-meta-row">
              <p className="scene-location"><MapPin aria-hidden="true" size={15} />{stop.location[locale]}</p>
              <span className="scene-tier-pill" data-tier={project.tier}>
                <span
                  aria-hidden="true"
                  className={isFlagship ? "h-1.5 w-1.5 rounded-full bg-[#3d1f0b]" : "h-1.5 w-1.5 rounded-full bg-[#ffce91]"}
                />
                {tierLabel}
              </span>
              <span className="scene-cat-pill">
                {project.category[locale]}
              </span>
            </div>
            <h1 id="project-title" className={project.name[locale].length > 13 ? "long-title" : undefined}>{project.name[locale]}</h1>
            <p className="project-subtitle">{project.subtitle[locale]}</p>
            <p className="scene-description">{project.description[locale]}</p>
            <div className="hero-actions">
              <a className="launch-project" href={project.liveUrl ?? project.repoUrl} target="_blank" rel="noopener noreferrer"
                onClick={() => onTrack(project.id)}>
                {project.liveUrl ? (zh ? "体验作品" : "Open project") : (zh ? "查看仓库" : "View repository")}
                <ArrowUpRight size={17} aria-hidden="true" />
              </a>
              <button type="button" className="project-details" onClick={onDetails}>
                {zh ? "项目详情" : "Project details"}<ArrowRight size={15} aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="scene-controls">
            <div className="scene-position" aria-label={zh ? `第 ${index + 1} 站，共 ${count} 站` : `Stop ${index + 1} of ${count}`}>
              <strong>{number(index)}</strong><span>/ {totalLabel}</span>
              <div className="route-progress" role="group" aria-label={zh ? "选择站点" : "Choose expedition stop"}>
                {EXPEDITION.map((s, i) => {
                  const stopTitle = zh
                    ? `第 ${number(i)} 站：${s.project.name[locale]}（${s.location[locale]}）`
                    : `Stop ${number(i)}: ${s.project.name[locale]} (${s.location[locale]})`;
                  return (
                    <button
                      key={s.project.id}
                      type="button"
                      className={i === index ? "on" : undefined}
                      aria-current={i === index ? "step" : undefined}
                      aria-label={stopTitle}
                      title={stopTitle}
                      onClick={() => onSelect(i)}
                    />
                  );
                })}
              </div>
            </div>
            <div className="step-controls">
              <span
                className="step-key-hint"
                aria-hidden="true"
                title={zh ? "支持键盘方向键切换站点" : "Use Left/Right arrow keys to switch stops"}
              >
                ← / →
              </span>
              <button
                type="button"
                className="step-back"
                onClick={() => onSelect(prev)}
                aria-label={prevLabel}
                title={prevLabel}
              >
                <ArrowLeft aria-hidden="true" size={19} />
              </button>
              <button
                type="button"
                className="step-next"
                onClick={() => onSelect(next)}
                aria-label={nextLabel}
                title={nextLabel}
              >
                <span>{zh ? "下一站" : "Next stop"}</span>
                <ArrowRight aria-hidden="true" size={19} />
              </button>
            </div>
          </div>
        </div>
        <p className="sr-only" aria-live="polite" aria-atomic="true">{number(index)} / {totalLabel} · {stop.location[locale]} · {project.name[locale]}</p>
      </section>

      <section className="destinations" id="products" aria-labelledby="route-title">
        <div className="site-wrap">
          <div className="route-heading">
            <h2 id="route-title"><ArrowDownRight aria-hidden="true" size={24} />{zh ? "沙海航线" : "Desert route"}</h2>
            <button type="button" onClick={onIndex}><List aria-hidden="true" size={16} />{zh ? "项目索引" : "Project index"}<span>{totalLabel}</span></button>
          </div>
          <div className="route-strip-wrap">
            <button
              type="button"
              className="route-nav-btn"
              aria-label={zh ? "向左滚动航线" : "Scroll route left"}
              title={zh ? "向左滚动航线" : "Scroll route left"}
              disabled={!canScrollLeft}
              onClick={() => scrollRouteStrip(-1)}
            >
              <ChevronLeft aria-hidden="true" size={18} />
            </button>
            <div className="route-strip" ref={strip}>
              {EXPEDITION.map((s, i) => {
                const cardFlagship = s.project.tier === "flagship";
                const cardTierLabel = cardFlagship ? copy.shell.tierLiveShort : copy.shell.tierLabShort;
                return (
                  <button
                    type="button"
                    className="route-card"
                    key={s.project.id}
                    aria-current={i === index ? "step" : undefined}
                    onClick={() => handleCardSelect(i)}
                  >
                    <div className="route-image">
                      <img src={`/scenes/${s.project.id}.webp`} loading={i < 4 ? "eager" : "lazy"} alt="" />
                      <span>{number(i)}</span>
                      <em
                        className="route-tier-tag not-italic absolute top-2 right-2 inline-flex items-center gap-1 rounded-full border border-amber-100/25 bg-[#1d1613]/82 px-2 py-0.5 font-mono text-[0.62rem] font-medium tracking-wide text-[#f7e7d2] backdrop-blur-sm"
                        data-tier={s.project.tier}
                      >
                        <i
                          aria-hidden="true"
                          className={cardFlagship ? "inline-block h-1.5 w-1.5 rounded-full bg-[#ffce91]" : "inline-block h-1.5 w-1.5 rounded-full bg-[#cdb79f]"}
                        />
                        {cardTierLabel}
                      </em>
                    </div>
                    <div className="route-caption">
                      <span>{s.location[locale]}</span><strong>{s.project.name[locale]}</strong>
                    </div>
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              className="route-nav-btn"
              aria-label={zh ? "向右滚动航线" : "Scroll route right"}
              title={zh ? "向右滚动航线" : "Scroll route right"}
              disabled={!canScrollRight}
              onClick={() => scrollRouteStrip(1)}
            >
              <ChevronRight aria-hidden="true" size={18} />
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}
