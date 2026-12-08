import { ArrowUpRight, Github } from "lucide-react";
import { SOCIAL_LINKS, type Locale } from "../data/projects";
import { getCopy } from "../i18n/translations";
import { CyberCompanion, type CompanionMood } from "./CyberCompanion";

interface AboutColophonProps {
  locale: Locale;
  mood: CompanionMood;
  quoteOverride: string | null;
  onPoke: () => void;
  onTrackClick: (linkId: string) => void;
}

export function AboutColophon({
  locale,
  mood,
  quoteOverride,
  onPoke,
  onTrackClick,
}: AboutColophonProps) {
  const copy = getCopy(locale).about;
  const githubLink = SOCIAL_LINKS[0];

  return (
    <section
      id="about"
      className="editorial-section"
      aria-labelledby="about-heading"
    >
      <div className="site-wrap">
        <header className="section-head">
          <div className="section-kicker-row">
            <span className="mono-index">{copy.indexCode}</span>
            <span className="section-rule" aria-hidden="true" />
            <span className="mono-count">OUTER RIM // SUZHOU</span>
          </div>
          <div className="section-title-grid">
            <h2 id="about-heading">{copy.title}</h2>
            <p className="section-lead">{copy.subtitle}</p>
          </div>
        </header>

        <div className="about-grid">
          <div className="about-col-bio">
            <div className="dossier-card">
              <span className="holo-corner holo-tl" aria-hidden="true" />
              <span className="holo-corner holo-br" aria-hidden="true" />
              <p className="about-lead">{copy.bioLead}</p>
              <p className="about-body-text">{copy.bioBody}</p>

              <div className="about-focus">
                <span className="micro-label">{copy.focusTitle}</span>
                <ul>
                  {copy.focusItems.map((item) => (
                    <li key={item}>
                      <span className="editorial-dash" aria-hidden="true">
                        ▸
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="about-cta-row">
                <a
                  className="btn-primary"
                  href={githubLink.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => onTrackClick(githubLink.id)}
                >
                  <Github size={15} aria-hidden="true" />
                  <span>{copy.contactGithub}</span>
                  <ArrowUpRight size={14} aria-hidden="true" />
                </a>
              </div>
            </div>

            <div className="colophon-card">
              <span className="micro-label">{copy.stackTitle}</span>
              <dl className="toolkit-list">
                {copy.stackGroups.map((group) => (
                  <div key={group.label} className="toolkit-row">
                    <dt>{group.label}</dt>
                    <dd>
                      {group.items.map((tech) => (
                        <span key={tech} className="stack-tag">
                          {tech}
                        </span>
                      ))}
                    </dd>
                  </div>
                ))}
              </dl>
              <p className="colophon-footnote">{copy.colophonNote}</p>
            </div>
          </div>

          <div className="about-col-droid">
            <CyberCompanion
              locale={locale}
              mood={mood}
              quoteOverride={quoteOverride}
              onPoke={onPoke}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
