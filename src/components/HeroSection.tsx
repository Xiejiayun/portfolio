import { ArrowDown, ArrowUpRight, Github } from "lucide-react";
import { SOCIAL_LINKS, type Locale } from "../data/projects";
import { getCopy } from "../i18n/translations";
import { ForceTransmission } from "./ForceTransmission";

interface HeroSectionProps {
  locale: Locale;
  onTrackClick: (linkId: string) => void;
}

export function HeroSection({ locale, onTrackClick }: HeroSectionProps) {
  const copy = getCopy(locale).hero;
  const githubLink = SOCIAL_LINKS[0];

  return (
    <section id="intro" className="hero-section" aria-labelledby="hero-heading">
      <div className="site-wrap">
        <div className="hero-editorial-grid">
          <div className="hero-main">
            <div className="hero-eyebrow">
              <span className="hero-eyebrow-dot" aria-hidden="true" />
              <span>{copy.eyebrow}</span>
            </div>

            <h1 id="hero-heading" className="hero-heading">
              <span className="hero-prefix">{copy.headlinePrefix}</span>
              <span className="hero-second-line">
                <span className="hero-emphasis">{copy.headlineEmphasis}</span>
                {copy.headlineSuffix}
              </span>
            </h1>

            <div className="hero-bio">
              <p>{copy.bioParagraph1}</p>
              <p>{copy.bioParagraph2}</p>
            </div>

            <ForceTransmission locale={locale} />

            <div className="hero-actions">
              <a className="btn-primary" href="#about">
                <span>{copy.ctaAbout}</span>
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
                <span>{copy.ctaGithub}</span>
                <ArrowUpRight size={14} aria-hidden="true" />
              </a>

              <a className="hero-appendix-link" href="#projects">
                <span>{copy.ctaAppendix}</span>
                <ArrowDown size={13} aria-hidden="true" />
              </a>
            </div>
          </div>

          <aside className="hero-aside" aria-label={copy.profileRole}>
            <div className="profile-card">
              <div className="profile-card-head">
                <div className="profile-monogram" aria-hidden="true">
                  JX
                </div>
                <div className="profile-identity">
                  <strong>Jeremy Xie</strong>
                  <span>{copy.profileRole}</span>
                </div>
              </div>

              <div className="profile-status-pill">
                <i className="online-dot" aria-hidden="true" />
                <span>{copy.profileStatus}</span>
              </div>

              <dl className="profile-facts">
                {copy.profileFacts.map((fact, idx) => {
                  const isSideWork = idx === copy.profileFacts.length - 1;
                  return (
                    <div key={fact.label} className="profile-fact-row">
                      <dt>{fact.label}</dt>
                      <dd>
                        {isSideWork ? (
                          <a href="#projects" className="profile-fact-link">
                            {fact.value}
                          </a>
                        ) : (
                          fact.value
                        )}
                      </dd>
                    </div>
                  );
                })}
              </dl>

              <p className="profile-note">{copy.profileNote}</p>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
