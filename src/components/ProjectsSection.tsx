import { ArrowUpRight, Maximize2 } from "lucide-react";
import { FLAGSHIP_PROJECTS, type ProjectItem } from "../data/projects";

interface ProjectsSectionProps {
  highlightedId: string | null;
  onTrackClick: (linkId: string) => void;
  onZoomPreview: (project: ProjectItem) => void;
}

export function ProjectsSection({
  highlightedId,
  onTrackClick,
  onZoomPreview,
}: ProjectsSectionProps) {
  return (
    <section id="projects" className="crt-section" aria-labelledby="projects-heading">
      <div className="crt-section-head">
        <h2 id="projects-heading" className="crt-cmd-title">
          <span className="crt-prompt">$</span> ls ./projects
        </h2>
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
                  0{index + 1} // {project.id}
                </span>
                <span className="crt-card-status">● LIVE</span>
              </div>

              <button
                type="button"
                className="crt-preview-btn"
                onClick={() => onZoomPreview(project)}
                aria-label={`Zoom ${project.name} preview`}
              >
                <img
                  src={project.preview.src}
                  alt={project.preview.alt}
                  loading={index === 0 ? "eager" : "lazy"}
                />
                <span className="crt-zoom-pill" aria-hidden="true">
                  <Maximize2 size={12} />
                  <span>ZOOM</span>
                </span>
              </button>

              <div className="crt-card-body">
                <h3 className="crt-card-title">{project.name}</h3>
                <p className="crt-card-desc">{project.description}</p>

                <div className="crt-card-tags">
                  {project.techStack.map((tech) => (
                    <span key={tech} className="crt-chip crt-chip-sm">
                      {tech}
                    </span>
                  ))}
                </div>

                <div className="crt-card-actions">
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="crt-btn crt-btn-primary"
                    onClick={() => onTrackClick(project.id)}
                  >
                    <span>▶ Launch</span>
                  </a>
                  <a
                    href={project.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="crt-btn"
                    onClick={() => onTrackClick(`${project.id}-repo`)}
                  >
                    <span>Source</span>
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
