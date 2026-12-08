import { useEffect, useRef, useState, type PointerEvent } from "react";
import { ArrowDownRight, ArrowLeft, ArrowRight, ArrowUpRight, List, MapPin, Orbit } from "lucide-react";
import { EXPEDITION } from "../data/expedition";
import type { Locale } from "../data/projects";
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
const number = (index: number) => String(index + 1).padStart(2, "0");

export function ExpeditionView({ locale, index, dialogOpen, onSelect, onIndex, onDetails, onTrack }: ExpeditionViewProps) {
  const swipe = useRef<{ x: number; y: number; id: number } | null>(null);
  const strip = useRef<HTMLDivElement>(null);
  const [exploring, setExploring] = useState(false);
  const stop = EXPEDITION[index];
  const project = stop.project;
  const zh = locale === "zh";
  const prev = (index + count - 1) % count;
  const next = (index + 1) % count;

  useEffect(() => { setExploring(false); }, [index]);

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
    rail.scrollTo({ left: scrollLeft, behavior: "instant" });
  }, [index]);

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
        <SceneViewport projectId={project.id} description={stop.sceneDescription[locale]} locale={locale} exploring={exploring} onExplore={setExploring} />
        <div className="scene-shade" aria-hidden="true" />
        <div className="hero-interior site-wrap">
          <div className="planet"><Orbit aria-hidden="true" size={18} /><span>{zh ? "塔图因" : "Tatooine"}</span><span className="planet-divider" /><span>{zh ? "外环星域" : "Outer Rim"}</span></div>

          <div key={project.id} className="scene-copy">
            <p className="scene-location"><MapPin aria-hidden="true" size={15} />{stop.location[locale]}</p>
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
              <strong>{number(index)}</strong><span>/ {number(count - 1)}</span>
              <div className="route-progress" aria-hidden="true">{EXPEDITION.map((s, i) => <i key={s.project.id} className={i === index ? "current" : undefined} />)}</div>
            </div>
            <div className="step-controls">
              <button type="button" className="step-back" onClick={() => onSelect(prev)} aria-label={zh ? "上一站" : "Previous stop"}><ArrowLeft aria-hidden="true" size={19} /></button>
              <button type="button" className="step-next" onClick={() => onSelect(next)} aria-label={zh ? "下一站" : "Next stop"}><span>{zh ? "下一站" : "Next stop"}</span><ArrowRight aria-hidden="true" size={19} /></button>
            </div>
          </div>
        </div>
        <p className="sr-only" aria-live="polite" aria-atomic="true">{number(index)} / {count} · {stop.location[locale]} · {project.name[locale]}</p>
      </section>

      <section className="destinations" id="products" aria-labelledby="route-title">
        <div className="site-wrap">
          <div className="route-heading">
            <h2 id="route-title"><ArrowDownRight aria-hidden="true" size={24} />{zh ? "沙海航线" : "Desert route"}</h2>
            <button type="button" onClick={onIndex}><List aria-hidden="true" size={16} />{zh ? "项目索引" : "Project index"}<span>{String(count).padStart(2, "0")}</span></button>
          </div>
          <div className="route-strip" ref={strip}>
            {EXPEDITION.map((s, i) => (
              <button type="button" className="route-card" key={s.project.id} aria-current={i === index ? "step" : undefined}
                onClick={() => { onSelect(i); window.scrollTo({ top: 0, behavior: "instant" }); }}>
                <div className="route-image">
                  <img src={`/scenes/${s.project.id}.webp`} loading={i < 4 ? "eager" : "lazy"} alt="" />
                  <span>{number(i)}</span>
                </div>
                <div className="route-caption">
                  <span>{s.location[locale]}</span><strong>{s.project.name[locale]}</strong>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
