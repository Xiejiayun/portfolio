import { useEffect, useRef } from "react";
import { ArrowUpRight, X } from "lucide-react";
import type { Locale, ProjectItem } from "../data/projects";
import { getCopy } from "../i18n/translations";

interface PreviewLightboxProps {
  project: ProjectItem | null;
  locale: Locale;
  onClose: () => void;
  onTrackClick: (linkId: string) => void;
}

export function PreviewLightbox({
  project,
  locale,
  onClose,
  onTrackClick,
}: PreviewLightboxProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const copy = getCopy(locale).projects;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (project && !dialog.open) {
      dialog.showModal();
    } else if (!project && dialog.open) {
      dialog.close();
    }
  }, [project]);

  if (!project || !project.preview) return null;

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
          <div>
            <h2 id="lightbox-title" className="crt-lightbox-title">
              {project.name[locale]}
            </h2>
            <p className="crt-lightbox-sub">{project.subtitle[locale]}</p>
          </div>

          <div className="crt-lightbox-actions">
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="crt-btn crt-btn-primary"
                onClick={() => onTrackClick(project.id)}
              >
                <span>{copy.openLiveFromLightbox}</span>
                <ArrowUpRight size={13} aria-hidden="true" />
              </a>
            )}
            <button
              type="button"
              className="crt-btn"
              onClick={onClose}
              aria-label={copy.closeLightbox}
            >
              <X size={14} aria-hidden="true" />
              <span>ESC</span>
            </button>
          </div>
        </div>

        <figure className="crt-lightbox-figure">
          <img src={project.preview.src} alt={project.preview.alt[locale]} />
          <figcaption>{project.preview.alt[locale]}</figcaption>
        </figure>
      </div>
    </dialog>
  );
}
