import { useEffect, useRef, type MouseEvent } from "react";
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
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const copy = getCopy(locale).selected;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!project || !dialog) return;

    previousFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;

    if (!dialog.open) {
      dialog.showModal();
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
      if (dialog.open) {
        dialog.close();
      }
      const previous = previousFocusRef.current;
      if (previous && previous.isConnected && document.contains(previous)) {
        previous.focus({ preventScroll: true });
      }
    };
  }, [project]);

  if (!project || !project.preview) return null;

  function handleBackdropClick(event: MouseEvent<HTMLDialogElement>) {
    if (event.target !== dialogRef.current) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const outside =
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom;
    if (outside) dialogRef.current?.close();
  }

  return (
    <dialog
      ref={dialogRef}
      className="editorial-lightbox"
      aria-label={`${project.name[locale]} — ${project.subtitle[locale]}`}
      onClose={onClose}
      onClick={handleBackdropClick}
    >
      <div className="lightbox-bar">
        <div className="lightbox-meta">
          <strong>{project.name[locale]}</strong>
          <span>{project.subtitle[locale]}</span>
        </div>
        <div className="lightbox-actions">
          {project.liveUrl && (
            <a
              className="btn-primary btn-sm"
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => onTrackClick(project.id)}
            >
              <span>{copy.openLiveFromLightbox}</span>
              <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          )}
          <button
            type="button"
            className="lightbox-close"
            aria-label={copy.closeLightbox}
            onClick={() => dialogRef.current?.close()}
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>
      </div>
      <figure className="lightbox-figure">
        <img
          src={project.preview.src}
          alt={project.preview.alt[locale]}
        />
        <figcaption>{project.preview.alt[locale]}</figcaption>
      </figure>
    </dialog>
  );
}
