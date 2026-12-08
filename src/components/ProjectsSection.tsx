import { ArrowUpRight, Maximize2 } from "lucide-react";
import { FLAGSHIP_PROJECTS, type Locale, type ProjectItem } from "../data/projects";
import { getCopy } from "../i18n/translations";

interface ProjectsSectionProps {
  locale: Locale;
  highlightedId: string | null;
  onTrackClick: (linkId: string) => void;
  onZoomPreview: (project: ProjectItem) => void;
}

export function ProjectsSection({
  locale,
  highlightedId,
  onTrackClick,
  onZoomPreview,
}: ProjectsSectionProps) {
  const copy = getCopy(locale).projects;

  return (
    <section id="projects" className="crt-section" aria-labelledby="projects-heading">
      <div className="crt-section-head">
        <h2 id="projects-heading" className="crt-cmd-title">
          <span className="crt-prompt">$</span> {copy.cmd}
        </h2>
        <span className="crt-section-hint">{copy.hint}</span>
      </div>

      <div className="crt-projects-grid">
        {FLAGSHIP_PROJECTS.map((project, index) => {
          const isHighlighted = highlightedId === project.id;
          return (
            <article
              key={project.id}
              id={`project-${project.id}`}
              className={`crt-project-card${isHighlighted ? " is-highlighted" : ""}`}
            >
              <div className="crt-card-head">
                <span>
                  MOD-0{index + 1} // {project.id}.app
                </span>
                <span className="crt-card-status">● {copy.liveBadge}</span>
              </div>

              {project.preview && (
                <button
                  type="button"
                  className="crt-preview-btn"
                  onClick={() => onZoomPreview(project)}
                  aria-label={`${project.name[locale]} — ${copy.zoomHint}`}
                >
                  <img
                    src={project.preview.src}
                    alt={project.preview.alt[locale]}
                    loading={index === 0 ? "eager" : "lazy"}
                  />
                  <span className="crt-zoom-pill" aria-hidden="true">
                    <Maximize2 size={12} />
                    <span>ZOOM</span>
                  </span>
                </button>
              )}

              <div className="crt-card-body">
                <div>
                  <h3 className="crt-card-title">{project.name[locale]}</h3>
                  <p className="crt-card-sub">{project.subtitle[locale]}</p>
                </div>

                <p className="crt-card-desc">{project.description[locale]}</p>

                <ul className="crt-highlights">
                  {project.highlights[locale].map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>

                <div className="crt-card-tags">
                  {project.techStack.map((tech) => (
                    <span key={tech} className="crt-chip crt-chip-sm">
                      {tech}
                    </span>
                  ))}
                </div>

                <div className="crt-card-actions">
                  {project.liveUrl && (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="crt-btn crt-btn-primary"
                      onClick={() => onTrackClick(project.id)}
                    >
                      <span>{copy.launchBtn}</span>
                    </a>
                  )}
                  <a
                    href={project.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="crt-btn"
                    onClick={() => onTrackClick(`${project.id}-repo`)}
                  >
                    <span>{copy.sourceBtn}</span>
                    <ArrowUpRight size={12} aria-hidden="true" />
                  </a>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
