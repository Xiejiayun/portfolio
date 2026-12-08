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

function hostnameOf(url?: string): string {
  if (!url) return "";
  try {
    return new URL(url).hostname;
  } catch {
    return url;
  }
}

export function SelectedProducts({
  locale,
  highlightedId,
  onTrackClick,
  onZoomPreview,
}: SelectedProductsProps) {
  const copy = getCopy(locale).selected;

  return (
    <section
      id="products"
      className="editorial-section"
      aria-labelledby="selected-heading"
    >
      <div className="site-wrap">
        <header className="section-head">
          <div className="section-kicker-row">
            <span className="mono-index">{copy.indexCode}</span>
            <span className="section-rule" aria-hidden="true" />
            <span className="mono-count">FILE 01—03</span>
          </div>
          <div className="section-title-grid">
            <h2 id="selected-heading">{copy.title}</h2>
            <p className="section-lead">{copy.subtitle}</p>
          </div>
        </header>

        <div className="case-list">
          {FLAGSHIP_PROJECTS.map((project, idx) => {
            const indexCode = String(idx + 1).padStart(2, "0");
            const destination = project.liveUrl ?? project.repoUrl;
            const isHighlighted = highlightedId === project.id;
            const isReversed = idx % 2 === 1;

            return (
              <article
                key={project.id}
                id={`project-${project.id}`}
                data-highlighted={isHighlighted ? "true" : undefined}
                className={`case-split${isReversed ? " is-reversed" : ""}`}
              >
                <div className="case-copy">
                  <div className="case-meta">
                    <span className="case-index">[{indexCode}]</span>
                    <span className="meta-dot-sep" aria-hidden="true" />
                    <span className="case-category">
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

                  <div className="case-heading">
                    <h3>{project.name[locale]}</h3>
                    <p className="case-subtitle">{project.subtitle[locale]}</p>
                  </div>

                  <p className="case-description">{project.description[locale]}</p>

                  <div className="case-highlights">
                    <span className="micro-label">{copy.highlightsLabel}</span>
                    <ul>
                      {project.highlights[locale].map((item) => (
                        <li key={item}>
                          <span className="editorial-dash" aria-hidden="true">
                            ▸
                          </span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="case-stack" aria-label={copy.stackLabel}>
                    {project.techStack.map((tech) => (
                      <span key={tech} className="stack-tag">
                        {tech}
                      </span>
                    ))}
                  </div>

                  <div className="case-actions">
                    <a
                      className="btn-primary"
                      href={destination}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => onTrackClick(project.id)}
                    >
                      <span>{copy.launchBtn}</span>
                      <ArrowUpRight size={15} aria-hidden="true" />
                    </a>

                    <a
                      className="btn-secondary"
                      href={project.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => onTrackClick(`${project.id}-repo`)}
                    >
                      <Github size={15} aria-hidden="true" />
                      <span>{copy.sourceBtn}</span>
                      <ArrowUpRight size={13} aria-hidden="true" />
                    </a>
                  </div>
                </div>

                <div className="case-media">
                  {project.preview && (
                    <button
                      type="button"
                      className="showcase-frame"
                      onClick={() => onZoomPreview(project)}
                      aria-label={`${project.name[locale]} — ${copy.zoomHint}`}
                    >
                      <span className="holo-corner holo-tl" aria-hidden="true" />
                      <span className="holo-corner holo-tr" aria-hidden="true" />
                      <span className="holo-corner holo-bl" aria-hidden="true" />
                      <span className="holo-corner holo-br" aria-hidden="true" />

                      <div className="showcase-chrome" aria-hidden="true">
                        <div className="chrome-dots">
                          <span />
                          <span />
                          <span />
                        </div>
                        <span className="chrome-host">
                          HOLO:// {hostnameOf(project.liveUrl)}
                        </span>
                        <span className="chrome-zoom">
                          <Expand size={12} />
                          <span>{copy.zoomHint}</span>
                        </span>
                      </div>
                      <div className="showcase-image-wrap">
                        <img
                          src={project.preview.src}
                          alt={project.preview.alt[locale]}
                          loading={idx === 0 ? "eager" : "lazy"}
                          decoding="async"
                        />
                      </div>
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
