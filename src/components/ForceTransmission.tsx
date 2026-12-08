import type { Locale } from "../data/projects";

interface ForceTransmissionProps {
  locale: Locale;
}

export function ForceTransmission({ locale }: ForceTransmissionProps) {
  const zh = locale === "zh";

  return (
    <section
      className="force-banner-section"
      aria-label="May The Force Be With You"
    >
      <div className="site-wrap">
        <div className="force-banner">
          <span className="holo-corner holo-tl" aria-hidden="true" />
          <span className="holo-corner holo-tr" aria-hidden="true" />
          <span className="holo-corner holo-bl" aria-hidden="true" />
          <span className="holo-corner holo-br" aria-hidden="true" />

          <div className="force-banner-kicker">
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
            >
              <circle cx="10" cy="12" r="4.5" fill="#f2b352" />
              <circle cx="17.5" cy="8.5" r="2.2" fill="#38d9f5" />
              <path
                d="M3 18.5h18"
                stroke="#38d9f5"
                strokeOpacity="0.65"
                strokeWidth="1.4"
                strokeLinecap="round"
              />
            </svg>
            <span>HOLONET TRANSMISSION // SUZHOU OUTER RIM</span>
          </div>

          <p className="force-banner-phrase" lang="en">
            May The Force Be With You
          </p>

          <p className="force-banner-sub">
            {zh
              ? "愿原力与你同在 · 致每一位热爱创造、拆解与建造的星际极客"
              : "Always building in the Outer Rim — keep shipping, stay curious."}
          </p>
        </div>
      </div>
    </section>
  );
}
