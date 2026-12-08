import { ArrowUpRight, Expand, Github } from "lucide-react";
import { FLAGSHIP_PROJECTS, type Locale, type ProjectItem } from "../data/projects";
import { getCopy } from "../i18n/translations";

interface SelectedProductsProps {
  locale: Locale;
  highlightedId: string | null;
  onTrackClick: (linkId: string) => void;
  onZoomPreview: (project: ProjectItem) => void;
}

const ACCENT_DOT_CLASS: Record<ProjectItem["accent"], string> = {
  cyan: "accent-dot-cyan",
  magenta: "accent-dot-magenta",
  amber: "accent-dot-amber",
  violet: "accent-dot-violet",
  emerald: "accent-dot-emerald",
};

export function SelectedProducts({
  locale,
  highlightedId,
  onTrackClick,
  onZoomPreview,
}: SelectedProductsProps) {
  const copy = getCopy(locale).selected;

  return (
    <section
      id="projects"
      className="editorial-section editorial-section-tint"
      aria-labelledby="selected-heading"
    >
      <div className="site-wrap">
        <header className="section-head">
          <div className="section-kicker-row">
            <span className="mono-index">{copy.indexCode}</span>
            <span className="section-rule" aria-hidden="true" />
            <span className="mono-count">{copy.countLabel}</span>
          </div>
          <div className="section-title-grid">
            <h2 id="selected-heading">{copy.title}</h2>
            <p className="section-lead">{copy.subtitle}</p>
          </div>
        </header>

        <div className="project-gallery-grid">
          {FLAGSHIP_PROJECTS.map((project, idx) => {
            const indexCode = String(idx + 1).padStart(2, "0");
            const destination = project.liveUrl ?? project.repoUrl;
            const isHighlighted = highlightedId === project.id;

            return (
              <article
                key={project.id}
                id={`project-${project.id}`}
                data-highlighted={isHighlighted ? "true" : undefined}
                className="project-card"
              >
                {project.preview && (
                  <button
                    type="button"
                    className="project-card-preview-btn"
                    onClick={() => onZoomPreview(project)}
                    aria-label={`${project.name[locale]} — ${copy.zoomHint}`}
                  >
                    <div className="project-card-media">
                      <img
                        src={project.preview.src}
                        alt={project.preview.alt[locale]}
                        loading="eager"
                        decoding="async"
                      />
                    </div>
                    <span className="preview-zoom-badge" aria-hidden="true">
                      <Expand size={12} />
                      <span>{copy.zoomHint}</span>
                    </span>
                  </button>
                )}

                <div className="project-card-body">
                  <div className="project-card-meta">
                    <span className="project-card-index">{indexCode}</span>
                    <span className="project-card-category">
                      <i
                        className={`accent-dot ${ACCENT_DOT_CLASS[project.accent]}`}
                        aria-hidden="true"
                      />
                      {project.category[locale]}
                    </span>
                    <span className="live-tag">
                      <i className="online-dot" aria-hidden="true" />
                      {copy.liveBadge}
                    </span>
                  </div>

                  <div className="project-card-heading">
                    <h3>{project.name[locale]}</h3>
                    <p className="project-card-subtitle">{project.subtitle[locale]}</p>
                  </div>

                  <p className="project-card-desc">{project.description[locale]}</p>

                  <ul
                    className="project-highlights"
                    aria-label={copy.highlightsLabel}
                  >
                    {project.highlights[locale].map((item) => (
                      <li key={item}>
                        <span className="editorial-dash" aria-hidden="true">
                          —
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="project-card-stack" aria-label={copy.stackLabel}>
                    {project.techStack.map((tech) => (
                      <span key={tech} className="stack-tag-subtle">
                        {tech}
                      </span>
                    ))}
                  </div>

                  <div className="project-card-actions">
                    <a
                      className="btn-primary btn-sm"
                      href={destination}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => onTrackClick(project.id)}
                    >
                      <span>{copy.launchBtn}</span>
                      <ArrowUpRight size={14} aria-hidden="true" />
                    </a>

                    <a
                      className="btn-secondary btn-sm"
                      href={project.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => onTrackClick(`${project.id}-repo`)}
                    >
                      <Github size={14} aria-hidden="true" />
                      <span>{copy.sourceBtn}</span>
                      <ArrowUpRight size={13} aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
