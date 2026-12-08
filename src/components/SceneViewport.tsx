import { useEffect, useRef, useState } from "react";
import { MoveHorizontal, RotateCcw, RotateCw, Scan, X } from "lucide-react";
import type { mountDesert } from "../scene/renderer";
import type { Locale } from "../data/projects";

interface SceneViewportProps {
  projectId: string;
  description: string;
  locale: Locale;
  exploring: boolean;
  onExplore: (enabled: boolean) => void;
}

export function SceneViewport({ projectId, description, locale, exploring, onExplore }: SceneViewportProps) {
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

  return (
    <>
      <div className="scene-viewport" role="img" aria-label={description} data-renderer={live ? "webgl" : "poster"}>
        <img className="scene-poster" src={`/scenes/${projectId}.webp`} alt="" fetchPriority="high" />
        <canvas ref={canvas} aria-hidden="true" className={live ? "live" : undefined} />
      </div>
      {live && (
        <div className="look-controls">
          <button type="button" aria-pressed={exploring} onClick={() => onExplore(!exploring)}>
            {exploring ? <X size={15} aria-hidden="true" /> : <Scan size={15} aria-hidden="true" />}
            {exploring ? (zh ? "结束环视" : "Exit view") : (zh ? "环视场景" : "Look around")}
          </button>
        </div>
      )}
      {live && exploring && (
        <div className="orbit-controls">
          <button type="button" aria-label={zh ? "向左旋转" : "Rotate left"} onClick={() => scene.current?.turn(-Math.PI / 9)}><RotateCcw size={17} aria-hidden="true" /></button>
          <span><MoveHorizontal size={15} aria-hidden="true" />{zh ? "拖动环视" : "Drag to orbit"}</span>
          <button type="button" aria-label={zh ? "向右旋转" : "Rotate right"} onClick={() => scene.current?.turn(Math.PI / 9)}><RotateCw size={17} aria-hidden="true" /></button>
        </div>
      )}
    </>
  );
}
