import { useState } from "react";
import { ArrowUpRight, ChevronDown, Github } from "lucide-react";
import { LAB_PROJECTS, type Locale } from "../data/projects";
import { getCopy } from "../i18n/translations";

type LabFilter = "all" | "agent" | "devtools" | "apps";

const PROJECT_GROUP: Record<string, Exclude<LabFilter, "all">> = {
  artoo: "agent",
  xstack: "agent",
  aerial: "devtools",
  pilotmeter: "devtools",
  pptx: "apps",
  acorncards: "apps",
};

interface OpenSourceIndexProps {
  locale: Locale;
  expandedIds: Record<string, boolean>;
  highlightedId: string | null;
  onToggleExpand: (id: string) => void;
  onTrackClick: (linkId: string) => void;
}

export function OpenSourceIndex({
  locale,
  expandedIds,
  highlightedId,
  onToggleExpand,
  onTrackClick,
}: OpenSourceIndexProps) {
  const [filter, setFilter] = useState<LabFilter>("all");
  const copy = getCopy(locale).lab;

  const filterTabs: Array<{ value: LabFilter; label: string; count: number }> = [
    { value: "all", label: copy.filterAll, count: LAB_PROJECTS.length },
    {
      value: "agent",
      label: copy.filterAgent,
      count: LAB_PROJECTS.filter((p) => PROJECT_GROUP[p.id] === "agent").length,
    },
    {
      value: "devtools",
      label: copy.filterDevtools,
      count: LAB_PROJECTS.filter((p) => PROJECT_GROUP[p.id] === "devtools").length,
    },
    {
      value: "apps",
      label: copy.filterApps,
      count: LAB_PROJECTS.filter((p) => PROJECT_GROUP[p.id] === "apps").length,
    },
  ];

  const indexedProjects = LAB_PROJECTS.map((project, idx) => ({
    project,
    indexNumber: String(idx + 4).padStart(2, "0"),
    group: PROJECT_GROUP[project.id] ?? "devtools",
  }));

  const visibleRows = indexedProjects.filter(
    (entry) => filter === "all" || entry.group === filter
  );

  return (
    <section
      id="lab"
      className="editorial-section editorial-section-tint"
      aria-labelledby="lab-heading"
    >
      <div className="site-wrap">
        <header className="section-head">
          <div className="section-kicker-row">
            <span className="mono-index">{copy.indexCode}</span>
            <span className="section-rule" aria-hidden="true" />
            <span className="mono-count">FILE 04—09</span>
          </div>
          <div className="section-title-grid">
            <h2 id="lab-heading">{copy.title}</h2>
            <p className="section-lead">{copy.subtitle}</p>
          </div>
        </header>

        <div
          className="filter-bar"
          role="group"
          aria-label={copy.filterAria}
        >
          {filterTabs.map((tab) => (
            <button
              key={tab.value}
              type="button"
              className="filter-pill"
              aria-pressed={filter === tab.value}
              onClick={() => setFilter(tab.value)}
            >
              <span>{tab.label}</span>
              <span className="filter-count">{String(tab.count).padStart(2, "0")}</span>
            </button>
          ))}
        </div>

        <div className="index-table">
          <div className="index-table-head" aria-hidden="true">
            <span>{copy.colIndex}</span>
            <span>{copy.colProject}</span>
            <span>{copy.colStack}</span>
            <span className="text-right">{copy.colLink}</span>
          </div>

          {visibleRows.length === 0 ? (
            <p className="index-empty">{copy.emptyFilter}</p>
          ) : (
            <ol className="index-rows">
              {visibleRows.map(({ project, indexNumber }) => {
                const isOpen = Boolean(expandedIds[project.id]);
                const isHighlighted = highlightedId === project.id;
                const panelId = `lab-panel-${project.id}`;
                const triggerId = `lab-trigger-${project.id}`;

                return (
                  <li
                    key={project.id}
                    id={`project-${project.id}`}
                    className={`index-row-item${isOpen ? " is-open" : ""}`}
                    data-highlighted={isHighlighted ? "true" : undefined}
                  >
                    <div className="index-row-bar">
                      <button
                        id={triggerId}
                        type="button"
                        className="index-row-trigger"
                        aria-expanded={isOpen}
                        aria-controls={panelId}
                        onClick={() => onToggleExpand(project.id)}
                      >
                        <span className="row-num">{indexNumber}</span>

                        <span className="row-main">
                          <span className="row-title-line">
                            <strong>{project.name[locale]}</strong>
                            {project.status && (
                              <span className="status-badge">
                                {project.status[locale]}
                              </span>
                            )}
                            <span className="row-cat-pill">
                              {project.category[locale]}
                            </span>
                          </span>
                          <span className="row-subtitle">
                            {project.subtitle[locale]}
                          </span>
                        </span>

                        <span className="row-stack-summary">
                          {project.techStack.slice(0, 3).map((tech) => (
                            <span key={tech} className="stack-tag-subtle">
                              {tech}
                            </span>
                          ))}
                        </span>

                        <span className="row-chevron" aria-hidden="true">
                          <ChevronDown size={16} />
                        </span>
                      </button>

                      <a
                        className="row-repo-link"
                        href={project.repoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${project.name[locale]} — ${copy.viewOnGithub}`}
                        onClick={() => onTrackClick(project.id)}
                      >
                        <Github size={14} aria-hidden="true" />
                        <span>{copy.openRepo}</span>
                        <ArrowUpRight size={13} aria-hidden="true" />
                      </a>
                    </div>

                    <div
                      id={panelId}
                      role="region"
                      aria-labelledby={triggerId}
                      className={`index-row-drawer${isOpen ? " is-open" : ""}`}
                    >
                      <div className="index-row-drawer-inner">
                        <div className="drawer-content">
                          <div className="drawer-primary">
                            <p className="drawer-desc">
                              {project.description[locale]}
                            </p>
                            <div className="drawer-highlights">
                              <span className="micro-label">
                                {copy.highlightsTitle}
                              </span>
                              <ul>
                                {project.highlights[locale].map((point) => (
                                  <li key={point}>
                                    <span className="editorial-dash" aria-hidden="true">
                                      ▸
                                    </span>
                                    <span>{point}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          </div>

                          <div className="drawer-aside">
                            <span className="micro-label">{copy.stackTitle}</span>
                            <div className="drawer-stack-list">
                              {project.techStack.map((tech) => (
                                <span key={tech} className="stack-tag">
                                  {tech}
                                </span>
                              ))}
                            </div>
                            <a
                              className="btn-secondary btn-sm drawer-cta"
                              href={project.repoUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={() => onTrackClick(project.id)}
                            >
                              <Github size={14} aria-hidden="true" />
                              <span>{copy.viewOnGithub}</span>
                              <ArrowUpRight size={13} aria-hidden="true" />
                            </a>
                          </div>
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ol>
          )}
        </div>
      </div>
    </section>
  );
}
