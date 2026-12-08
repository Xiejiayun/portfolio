import { useEffect, useRef, useState } from "react";
import { Compass, MoveHorizontal, RotateCcw, RotateCw, Scan, X } from "lucide-react";
import type { mountDesert } from "../scene/renderer";
import type { Locale } from "../data/projects";

export interface SceneViewportProps {
  projectId: string;
  description: string;
  locale: Locale;
  exploring: boolean;
  onExplore: (enabled: boolean) => void;
  stopLabel?: string;
  projectName?: string;
}

export function SceneViewport({
  projectId,
  description,
  locale,
  exploring,
  onExplore,
  stopLabel,
  projectName,
}: SceneViewportProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<ReturnType<typeof mountDesert> | null>(null);
  const currentId = useRef(projectId);
  const [live, setLive] = useState(false);
  const zh = locale === "zh";

  useEffect(() => {
    scene.current?.setExploring(exploring);
  }, [exploring, live]);

  useEffect(() => {
    currentId.current = projectId;
    scene.current?.setProject(projectId);
  }, [projectId]);

  useEffect(() => {
    const element = canvas.current;
    if (!element) return;
    let mounted = true;

    function onLost(event: Event) {
      event.preventDefault();
      setLive(false);
      onExplore(false);
    }
    function onRestored() {
      if (scene.current) setLive(true);
    }

    element.addEventListener("webglcontextlost", onLost);
    element.addEventListener("webglcontextrestored", onRestored);
    void import("../scene/renderer").then(({ mountDesert }) => {
      if (!mounted) return;
      scene.current = mountDesert(element, currentId.current);
      setLive(true);
    }).catch(() => {
      if (mounted) setLive(false);
    });
    return () => {
      mounted = false;
      element.removeEventListener("webglcontextlost", onLost);
      element.removeEventListener("webglcontextrestored", onRestored);
      scene.current?.dispose();
      scene.current = null;
    };
  }, [onExplore]);

  const lookActionLabel = exploring
    ? (zh ? "结束环视" : "Exit view")
    : (zh ? "环视场景" : "Look around");
  const hasExploreContext = Boolean(stopLabel || projectName);

  return (
    <>
      <div className="scene-viewport" role="img" aria-label={description} data-renderer={live ? "webgl" : "poster"}>
        <img className="scene-poster" src={`/scenes/${projectId}.webp`} alt="" fetchPriority="high" />
        <canvas ref={canvas} aria-hidden="true" className={live ? "live" : undefined} />
      </div>
      {live && exploring && hasExploreContext && (
        <div
          className="explore-banner !pointer-events-none !flex-nowrap"
          role="status"
          aria-live="polite"
        >
          <Compass size={14} aria-hidden="true" className="shrink-0 text-[#ffce91]" />
          <span className="min-w-0 truncate">
            {stopLabel && <span className="font-mono text-[0.7rem] text-[#f3d9b8]">{stopLabel}</span>}
            {stopLabel && projectName && <span aria-hidden="true" className="mx-1.5 text-amber-200/45">·</span>}
            {projectName && <strong className="font-semibold text-[#fff7ec]">{projectName}</strong>}
          </span>
          <kbd className="hidden sm:inline-flex shrink-0 items-center leading-none">
            Esc
          </kbd>
        </div>
      )}
      {live && (
        <div className="look-controls">
          <button
            type="button"
            aria-pressed={exploring}
            aria-keyshortcuts={exploring ? "Escape" : undefined}
            title={exploring ? (zh ? "结束环视 (Esc)" : "Exit view (Esc)") : lookActionLabel}
            onClick={() => onExplore(!exploring)}
          >
            {exploring ? <X size={15} aria-hidden="true" /> : <Scan size={15} aria-hidden="true" />}
            <span>{lookActionLabel}</span>
            {exploring && (
              <kbd className="hidden sm:inline-flex items-center rounded border border-amber-200/30 bg-[#2d221c]/80 px-1.5 py-0.5 font-mono text-[0.64rem] leading-none text-[#ffdfb3]">
                Esc
              </kbd>
            )}
          </button>
        </div>
      )}
      {live && exploring && (
        <div
          className="orbit-controls"
          role="group"
          aria-label={zh ? "视角旋转控制" : "Orbit view controls"}
        >
          <button
            type="button"
            aria-label={zh ? "向左旋转视角" : "Rotate view left"}
            title={zh ? "向左旋转" : "Rotate left"}
            onClick={() => scene.current?.turn(-Math.PI / 9)}
          >
            <RotateCcw size={17} aria-hidden="true" />
          </button>
          <span>
            <MoveHorizontal size={15} aria-hidden="true" className="text-[#ffce91]" />
            {zh ? "拖动环视" : "Drag to orbit"}
          </span>
          <button
            type="button"
            aria-label={zh ? "向右旋转视角" : "Rotate view right"}
            title={zh ? "向右旋转" : "Rotate right"}
            onClick={() => scene.current?.turn(Math.PI / 9)}
          >
            <RotateCw size={17} aria-hidden="true" />
          </button>
        </div>
      )}
    </>
  );
}
