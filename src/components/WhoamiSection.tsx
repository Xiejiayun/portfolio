import { ArrowUpRight } from "lucide-react";
import { SOCIAL_LINKS } from "../data/projects";

interface WhoamiSectionProps {
  onTrackClick: (linkId: string) => void;
}

const STACK = ["Java", "Python", "TypeScript", "C#", "AI Agents"];

export function WhoamiSection({ onTrackClick }: WhoamiSectionProps) {
  const githubLink = SOCIAL_LINKS[0];

  return (
    <section id="about" className="crt-panel crt-whoami" aria-labelledby="whoami-heading">
      <div className="crt-cmd-bar">
        <h2 id="whoami-heading" className="crt-cmd-title">
          <span className="crt-prompt">$</span> whoami
        </h2>
      </div>

      <div className="crt-spec-grid">
        <div className="crt-spec-row">
          <span className="crt-spec-key">NAME</span>
          <span className="crt-spec-val crt-name-subtle">Jeremy Xie</span>
        </div>
        <div className="crt-spec-row">
          <span className="crt-spec-key">LOCATION</span>
          <span className="crt-spec-val">Nantong, China</span>
        </div>
        <div className="crt-spec-row">
          <span className="crt-spec-key">ROLE</span>
          <span className="crt-spec-val crt-val-highlight">AI Agent Engineer</span>
        </div>
        <div className="crt-spec-row">
          <span className="crt-spec-key">BACKGROUND</span>
          <span className="crt-spec-val">Former Backend Developer</span>
        </div>
        <div className="crt-spec-row">
          <span className="crt-spec-key">STACK</span>
          <div className="crt-stack-inline">
            {STACK.map((tech) => (
              <span key={tech} className="crt-chip">
                {tech}
              </span>
            ))}
          </div>
        </div>
        <div className="crt-spec-row">
          <span className="crt-spec-key">GITHUB</span>
          <a
            href={githubLink.url}
            target="_blank"
            rel="noopener noreferrer"
            className="crt-inline-link"
            onClick={() => onTrackClick(githubLink.id)}
          >
            <span>{githubLink.url}</span>
            <ArrowUpRight size={13} aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}
