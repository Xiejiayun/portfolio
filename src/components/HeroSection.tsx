import { ArrowDown, ArrowUpRight, Github } from "lucide-react";
import { FLAGSHIP_PROJECTS, SOCIAL_LINKS, type Locale } from "../data/projects";
import { getCopy } from "../i18n/translations";

interface HeroSectionProps {
  locale: Locale;
  onTrackClick: (linkId: string) => void;
  onInspectProduct: (projectId: string) => void;
}

const ACCENT_DOT_CLASS: Record<string, string> = {
  cyan: "accent-dot-cyan",
  magenta: "accent-dot-magenta",
  amber: "accent-dot-amber",
  violet: "accent-dot-violet",
  emerald: "accent-dot-emerald",
};

export function HeroSection({
  locale,
  onTrackClick,
  onInspectProduct,
}: HeroSectionProps) {
  const copy = getCopy(locale).hero;
  const githubLink = SOCIAL_LINKS[0];

  return (
    <section className="hero-section" aria-labelledby="hero-heading">
      <div className="site-wrap">
        <div className="hero-frame">
          <div className="hero-kicker-row">
            <span className="hero-kicker">
              <svg
                className="reticle-glyph"
                width="14"
                height="14"
                viewBox="0 0 16 16"
                fill="none"
                aria-hidden="true"
              >
                <circle cx="8" cy="8" r="5.5" stroke="currentColor" strokeWidth="1.2" />
                <circle cx="8" cy="8" r="1.8" fill="currentColor" />
                <path d="M8 0.5v2.5M8 13v2.5M0.5 8H3M13 8h2.5" stroke="currentColor" strokeWidth="1.2" />
              </svg>
              <span>{copy.kicker}</span>
            </span>
            <span className="hero-issue">{copy.issue}</span>
          </div>

          <div className="hero-grid">
            <div className="hero-title-col">
              <div className="hero-force-pill" aria-label="May The Force Be With You">
                <span className="force-pill-dot" aria-hidden="true" />
                <span lang="en">MAY THE FORCE BE WITH YOU</span>
              </div>
              <h1 id="hero-heading">
                <span className="hero-prefix">{copy.headlinePrefix}</span>
                <span className="hero-emphasis">{copy.headlineEmphasis}</span>
                {copy.headlineSuffix}
              </h1>
            </div>

            <div className="hero-lead-col">
              <p className="hero-lead">{copy.lead}</p>
              <div className="hero-actions">
                <a className="btn-primary" href="#products">
                  <span>{copy.ctaPrimary}</span>
                  <ArrowDown size={15} aria-hidden="true" />
                </a>
                <a
                  className="btn-secondary"
                  href={githubLink.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => onTrackClick(githubLink.id)}
                >
                  <Github size={15} aria-hidden="true" />
                  <span>{copy.ctaSecondary}</span>
                  <ArrowUpRight size={14} aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Above-the-fold Live Products Quick-Scan Strip */}
        <div className="quick-scan-band" aria-label={copy.quickScanLabel}>
          <div className="quick-scan-header">
            <span className="micro-label">{copy.quickScanLabel}</span>
            <span className="quick-scan-meta">
              <i className="online-dot" aria-hidden="true" />
              {copy.quickScanMeta}
            </span>
          </div>

          <div className="quick-scan-grid">
            {FLAGSHIP_PROJECTS.map((project, idx) => {
              const code = String(idx + 1).padStart(2, "0");
              const destination = project.liveUrl ?? project.repoUrl;

              return (
                <article key={project.id} className="quick-card">
                  <a
                    href={`#project-${project.id}`}
                    className="quick-card-preview"
                    onClick={(event) => {
                      event.preventDefault();
                      onInspectProduct(project.id);
                    }}
                    aria-label={`${project.name[locale]} — ${copy.inspectCase}`}
                  >
                    <span className="holo-corner holo-tl" aria-hidden="true" />
                    <span className="holo-corner holo-tr" aria-hidden="true" />
                    <span className="holo-corner holo-bl" aria-hidden="true" />
                    <span className="holo-corner holo-br" aria-hidden="true" />
                    {project.preview && (
                      <img
                        src={project.preview.src}
                        alt={project.preview.alt[locale]}
                        loading="eager"
                        decoding="async"
                      />
                    )}
                    <span className="quick-card-index">{code}</span>
                    <span className="quick-card-online">
                      <i className="online-dot" aria-hidden="true" />
                      {copy.onlineLabel}
                    </span>
                  </a>

                  <div className="quick-card-body">
                    <div className="quick-card-meta">
                      <span className="quick-card-cat">
                        <i
                          className={`accent-dot ${ACCENT_DOT_CLASS[project.accent]}`}
                          aria-hidden="true"
                        />
                        {project.category[locale]}
                      </span>
                    </div>

                    <div className="quick-card-title-row">
                      <h2>{project.name[locale]}</h2>
                    </div>

                    <p className="quick-card-pitch">{project.subtitle[locale]}</p>

                    <div className="quick-card-footer">
                      <a
                        className="quick-try-link"
                        href={destination}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => onTrackClick(project.id)}
                      >
                        <span>{copy.tryNow}</span>
                        <ArrowUpRight size={13} aria-hidden="true" />
                      </a>
                      <a
                        className="quick-case-link"
                        href={`#project-${project.id}`}
                        onClick={(event) => {
                          event.preventDefault();
                          onInspectProduct(project.id);
                        }}
                      >
                        {copy.inspectCase}
                      </a>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
