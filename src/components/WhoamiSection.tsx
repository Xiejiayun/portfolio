import { ArrowUpRight } from "lucide-react";
import { SOCIAL_LINKS, type Locale } from "../data/projects";
import { getCopy } from "../i18n/translations";

interface WhoamiSectionProps {
  locale: Locale;
  onTrackClick: (linkId: string) => void;
}

export function WhoamiSection({ locale, onTrackClick }: WhoamiSectionProps) {
  const copy = getCopy(locale).whoami;
  const githubLink = SOCIAL_LINKS[0];

  return (
    <section id="about" className="crt-panel crt-whoami" aria-labelledby="whoami-heading">
      <div className="crt-cmd-bar">
        <h2 id="whoami-heading" className="crt-cmd-title">
          <span className="crt-prompt">jeremy@nantong:~$</span> {copy.cmd}
        </h2>
        <span className="crt-meta-tag">PROFILE.ASCII</span>
      </div>

      <div className="crt-spec-grid">
        <div className="crt-spec-row">
          <span className="crt-spec-key">{copy.nameLabel}</span>
          <span className="crt-spec-val crt-name-subtle">{copy.nameValue}</span>
        </div>
        <div className="crt-spec-row">
          <span className="crt-spec-key">{copy.locationLabel}</span>
          <span className="crt-spec-val">{copy.locationValue}</span>
        </div>
        <div className="crt-spec-row">
          <span className="crt-spec-key">{copy.roleLabel}</span>
          <span className="crt-spec-val crt-val-highlight">{copy.roleValue}</span>
        </div>
        <div className="crt-spec-row">
          <span className="crt-spec-key">{copy.pastLabel}</span>
          <span className="crt-spec-val">{copy.pastValue}</span>
        </div>
        <div className="crt-spec-row">
          <span className="crt-spec-key">{copy.stackLabel}</span>
          <div className="crt-stack-inline">
            {copy.stackItems.map((tech) => (
              <span key={tech} className="crt-chip">
                {tech}
              </span>
            ))}
          </div>
        </div>
        <div className="crt-spec-row">
          <span className="crt-spec-key">{copy.githubLabel}</span>
          <a
            href={githubLink.url}
            target="_blank"
            rel="noopener noreferrer"
            className="crt-inline-link"
            onClick={() => onTrackClick(githubLink.id)}
          >
            <span>{copy.githubDisplay}</span>
            <ArrowUpRight size={13} aria-hidden="true" />
          </a>
        </div>
      </div>

      <p className="crt-bio-note">{copy.bio}</p>
    </section>
  );
}
