import type { Locale } from "../data/projects";
import { getCopy } from "../i18n/translations";

interface ForceTransmissionProps {
  locale: Locale;
}

export function ForceTransmission({ locale }: ForceTransmissionProps) {
  const copy = getCopy(locale).hero;

  return (
    <figure
      className="force-motto-plate"
      aria-label={copy.forcePhrase}
    >
      <div className="force-motto-meta">
        <svg
          className="force-motto-glyph"
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <circle cx="9.5" cy="11.5" r="4.5" fill="var(--accent)" />
          <circle cx="17" cy="8.2" r="2.2" fill="var(--accent-secondary)" />
          <path
            d="M2.5 18.25h19"
            stroke="var(--ink-soft)"
            strokeOpacity="0.45"
            strokeWidth="1.35"
            strokeLinecap="round"
          />
        </svg>
        <span className="force-motto-label">{copy.forceLabel}</span>
      </div>

      <blockquote className="force-motto-phrase" lang="en">
        {copy.forcePhrase}
      </blockquote>

      <figcaption className="force-motto-sub">{copy.forceSub}</figcaption>
    </figure>
  );
}
