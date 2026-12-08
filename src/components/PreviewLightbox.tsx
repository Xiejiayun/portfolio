import { useEffect, useRef } from "react";
import { ArrowUpRight, X } from "lucide-react";
import type { ProjectItem } from "../data/projects";

interface PreviewLightboxProps {
  project: ProjectItem | null;
  onClose: () => void;
  onTrackClick: (linkId: string) => void;
}

export function PreviewLightbox({
  project,
  onClose,
  onTrackClick,
}: PreviewLightboxProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (project && !dialog.open) {
      dialog.showModal();
    } else if (!project && dialog.open) {
      dialog.close();
    }
  }, [project]);

  if (!project) return null;

  return (
    <dialog
      ref={dialogRef}
      className="crt-lightbox"
      aria-labelledby="lightbox-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === dialogRef.current) onClose();
      }}
    >
      <div className="crt-lightbox-inner">
        <div className="crt-lightbox-head">
          <h2 id="lightbox-title" className="crt-lightbox-title">
            {project.name}
          </h2>

          <div className="crt-lightbox-actions">
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="crt-btn crt-btn-primary"
              onClick={() => onTrackClick(project.id)}
            >
              <span>Launch</span>
              <ArrowUpRight size={13} aria-hidden="true" />
            </a>
            <button
              type="button"
              className="crt-btn"
              onClick={onClose}
              aria-label="Close preview"
            >
              <X size={14} aria-hidden="true" />
              <span>ESC</span>
            </button>
          </div>
        </div>

        <figure className="crt-lightbox-figure">
          <img src={project.preview.src} alt={project.preview.alt} />
        </figure>
      </div>
    </dialog>
  );
}
