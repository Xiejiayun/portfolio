import { ArrowUpRight, Github, Layers, MousePointerClick, Sparkles, TrendingUp } from "lucide-react";
import type { AccentTone, Locale, ProjectItem } from "../data/projects";
import { getCopy } from "../i18n/translations";

interface LabCardProps {
  project: ProjectItem;
  locale: Locale;
  clicks: number;
  onTrackClick: (linkId: string) => void;
}

interface FlagshipCardProps extends LabCardProps {
  repoClicks: number;
  isTopLeader: boolean;
}

const ACCENT_STYLES: Record<AccentTone, { pill: string; dot: string; glow: string }> = {
  amber: {
    pill: "border-amber-300/30 bg-amber-400/12 text-[#ffdda8]",
    dot: "bg-[#ffce91]",
    glow: "from-amber-500/18 via-orange-400/6 to-transparent",
  },
  cyan: {
    pill: "border-sky-300/28 bg-sky-300/10 text-[#cbe9ff]",
    dot: "bg-[#9fd7f5]",
    glow: "from-sky-400/14 via-amber-400/8 to-transparent",
  },
  magenta: {
    pill: "border-orange-300/30 bg-orange-400/12 text-[#ffd4b8]",
    dot: "bg-[#f4a277]",
    glow: "from-orange-500/16 via-amber-400/8 to-transparent",
  },
  emerald: {
    pill: "border-emerald-300/28 bg-emerald-400/12 text-[#c7f0d6]",
    dot: "bg-[#9ad6b2]",
    glow: "from-emerald-500/14 via-amber-400/8 to-transparent",
  },
  violet: {
    pill: "border-amber-200/28 bg-[#d98a5f]/15 text-[#f7d4bc]",
    dot: "bg-[#e3a87c]",
    glow: "from-amber-400/16 via-rose-400/8 to-transparent",
  },
};

function clickLabel(count: number, locale: Locale): string {
  const number = count.toLocaleString(locale);
  if (locale === "zh") return `${number} 次点击`;
  return `${number} ${count === 1 ? "click" : "clicks"}`;
}

export function FlagshipCard({
  project,
  locale,
  clicks,
  repoClicks,
  isTopLeader,
  onTrackClick,
}: FlagshipCardProps) {
  const copy = getCopy(locale).flagship;
  const accent = ACCENT_STYLES[project.accent];
  const name = project.name[locale];
  const destination = project.liveUrl ?? project.repoUrl;
  const openLabel = locale === "zh" ? `打开 ${name}` : `Open ${name}`;
  const sourceLabel = locale === "zh" ? `查看 ${name} 源码` : `View the source for ${name}`;
  const highlights = project.highlights[locale];

  return (
    <article className="relative flex h-full min-w-0 flex-col overflow-hidden rounded-xl border border-amber-200/15 bg-[#181310] text-[#f5ece0] shadow-[0_18px_45px_rgba(0,0,0,0.32)]">
      {project.preview && (
        <a
          className="group relative block shrink-0 overflow-hidden border-b border-amber-200/15 bg-[#120e0c] focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-[#ffdba8]"
          href={destination}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={openLabel}
          onClick={() => onTrackClick(project.id)}
        >
          <img
            className="aspect-[2.35/1] max-h-52 w-full object-cover motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-[1.025]"
            src={project.preview.src}
            loading="lazy"
            decoding="async"
            alt={project.preview.alt[locale]}
          />
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#181310]/85 via-[#181310]/15 to-transparent"
            aria-hidden="true"
          />
          {isTopLeader && (
            <span className="absolute top-3 right-3 inline-flex items-center gap-1.5 rounded-full border border-[#ffce91]/40 bg-[#1c1511]/90 px-3 py-1 text-[11px] font-semibold tracking-wide text-[#ffdba8] backdrop-blur-sm">
              <TrendingUp aria-hidden="true" size={13} />
              {copy.hotBadge}
            </span>
          )}
        </a>
      )}

      <div className="relative flex flex-1 flex-col p-4 sm:p-5">
        <div
          className={`pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b ${accent.glow}`}
          aria-hidden="true"
        />

        <div className="relative flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium tracking-wide ${accent.pill}`}
            >
              <span className={`size-1.5 rounded-full ${accent.dot}`} aria-hidden="true" />
              {project.category[locale]}
            </span>
            {project.status && (
              <span className="inline-flex items-center rounded-full border border-amber-200/18 bg-[#241c17] px-2.5 py-0.5 text-[11px] font-medium text-[#e7d6c0]">
                {project.status[locale]}
              </span>
            )}
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200/12 bg-[#211a15] px-2.5 py-0.5 font-mono text-[11px] tabular-nums text-[#d8c4ad]">
            <MousePointerClick size={12} aria-hidden="true" className="text-[#ffce91]" />
            {clickLabel(clicks, locale)}
          </span>
        </div>

        <div className="relative mt-3">
          <h3 className="font-display text-[1.45rem] leading-tight font-bold tracking-tight text-[#fff5e8]">
            {name}
          </h3>
          <p className="mt-0.5 text-sm font-medium text-[#ffce91]">{project.subtitle[locale]}</p>
          <p className="mt-2 text-sm leading-6 text-[#e4d5c4]">{project.description[locale]}</p>
        </div>

        <section
          className="relative mt-3.5 rounded-xl border border-amber-200/12 bg-[#211a15] p-3.5"
          aria-label={copy.details}
        >
          <div className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-[#d9bfa1] uppercase">
            <Sparkles size={13} aria-hidden="true" className="text-[#ffce91]" />
            <span>{copy.details}</span>
          </div>

          <ul className="mt-2.5 space-y-1.5 text-[13px] leading-5 text-[#f0e3d3]">
            {highlights.map((highlight) => (
              <li key={highlight} className="flex items-start gap-2.5">
                <span
                  className={`mt-2 size-1.5 shrink-0 rounded-full ${accent.dot}`}
                  aria-hidden="true"
                />
                <span>{highlight}</span>
              </li>
            ))}
          </ul>

          <div className="mt-3 flex flex-wrap gap-1.5 border-t border-amber-200/10 pt-3">
            {project.techStack.map((tech) => (
              <span
                key={tech}
                className="inline-flex items-center rounded-full border border-amber-200/15 bg-amber-100/[0.08] px-2.5 py-0.5 font-mono text-[11px] font-medium text-[#eedbc4]"
              >
                {tech}
              </span>
            ))}
          </div>
        </section>

        <div className="relative mt-auto flex flex-wrap items-center gap-3 pt-4">
          <a
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#ffce91] px-5 py-2.5 text-sm font-bold text-[#24160b] shadow-[0_6px_20px_rgba(0,0,0,0.28)] transition-colors hover:bg-[#ffdba8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffdba8]"
            href={destination}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={openLabel}
            onClick={() => onTrackClick(project.id)}
          >
            {copy.launchBtn}
            <ArrowUpRight size={16} aria-hidden="true" />
          </a>

          <a
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-amber-200/20 bg-[#241c17] px-4 py-2.5 text-xs font-semibold text-[#f3e6d6] transition-colors hover:border-[#ffce91]/45 hover:bg-[#2d231c] hover:text-[#fff6ea] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffdba8]"
            href={project.repoUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={sourceLabel}
            onClick={() => onTrackClick(`${project.id}-repo`)}
          >
            <Github size={15} aria-hidden="true" className="text-[#ffce91]" />
            <span>{copy.sourceBtn}</span>
            {repoClicks > 0 && (
              <span className="font-mono text-[11px] tabular-nums text-[#d8c4ad]">
                ({repoClicks.toLocaleString(locale)})
              </span>
            )}
          </a>
        </div>
      </div>
    </article>
  );
}

export function LabCard({ project, locale, clicks, onTrackClick }: LabCardProps) {
  const copy = getCopy(locale);
  const accent = ACCENT_STYLES[project.accent];
  const name = project.name[locale];
  const repoLabel = locale === "zh" ? `查看 ${name} 仓库` : `View the ${name} repository`;
  const highlights = project.highlights[locale];

  return (
    <article className="relative flex h-full min-w-0 flex-col overflow-hidden rounded-xl border border-amber-200/15 bg-[#181310] text-[#f5ece0] shadow-[0_18px_45px_rgba(0,0,0,0.32)]">
      <div className="relative h-32 shrink-0 overflow-hidden border-b border-amber-200/15 bg-[#120e0c] sm:h-36">
        <img
          className="h-full w-full object-cover object-center"
          src={`/scenes/${project.id}.webp`}
          loading="lazy"
          decoding="async"
          alt=""
        />
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#181310] via-[#181310]/35 to-[#181310]/20"
          aria-hidden="true"
        />
        <div className="absolute right-4 bottom-3 left-5 flex flex-wrap items-center gap-2 sm:left-6">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium tracking-wide backdrop-blur-sm ${accent.pill}`}
          >
            <span className={`size-1.5 rounded-full ${accent.dot}`} aria-hidden="true" />
            {project.category[locale]}
          </span>
          {project.status && (
            <span className="inline-flex items-center rounded-full border border-amber-200/20 bg-[#1b1511]/85 px-2.5 py-0.5 text-[11px] font-medium text-[#eedcc6] backdrop-blur-sm">
              {project.status[locale]}
            </span>
          )}
        </div>
      </div>

      <div className="relative flex flex-1 flex-col p-5 sm:p-6">
        <div
          className={`pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b ${accent.glow}`}
          aria-hidden="true"
        />

        <div className="relative">
          <h3 className="font-display text-[1.45rem] leading-tight font-bold tracking-tight text-[#fff5e8]">
            {name}
          </h3>
          <p className="mt-1 text-sm font-medium text-[#ffce91]">{project.subtitle[locale]}</p>
          <p className="mt-3 text-sm leading-6 text-[#e4d5c4]">{project.description[locale]}</p>
        </div>

        <section
          className="relative mt-5 rounded-xl border border-amber-200/12 bg-[#211a15] p-4"
          aria-label={copy.flagship.details}
        >
          <div className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-[#d9bfa1] uppercase">
            <Layers size={13} aria-hidden="true" className="text-[#ffce91]" />
            <span>{copy.flagship.details}</span>
          </div>

          <ul className="mt-3 space-y-2 text-[13px] leading-5 text-[#f0e3d3]">
            {highlights.map((highlight) => (
              <li key={highlight} className="flex items-start gap-2.5">
                <span
                  className={`mt-2 size-1.5 shrink-0 rounded-full ${accent.dot}`}
                  aria-hidden="true"
                />
                <span>{highlight}</span>
              </li>
            ))}
          </ul>

          <div className="mt-4 flex flex-wrap gap-1.5 border-t border-amber-200/10 pt-3.5">
            {project.techStack.map((tech) => (
              <span
                key={tech}
                className="inline-flex items-center rounded-full border border-amber-200/15 bg-amber-100/[0.08] px-2.5 py-0.5 font-mono text-[11px] font-medium text-[#eedbc4]"
              >
                {tech}
              </span>
            ))}
          </div>
        </section>

        <div className="relative mt-auto flex flex-wrap items-center justify-between gap-3 pt-5">
          <a
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#ffce91] px-5 py-2.5 text-sm font-bold text-[#24160b] shadow-[0_6px_20px_rgba(0,0,0,0.28)] transition-colors hover:bg-[#ffdba8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffdba8]"
            href={project.repoUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={repoLabel}
            onClick={() => onTrackClick(project.id)}
          >
            <Github size={16} aria-hidden="true" />
            <span>{copy.lab.openRepo}</span>
            <ArrowUpRight size={15} aria-hidden="true" />
          </a>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200/12 bg-[#211a15] px-3 py-1.5 font-mono text-[11px] tabular-nums text-[#d8c4ad]">
            <MousePointerClick size={12} aria-hidden="true" className="text-[#ffce91]" />
            {clickLabel(clicks, locale)}
          </span>
        </div>
      </div>
    </article>
  );
}
