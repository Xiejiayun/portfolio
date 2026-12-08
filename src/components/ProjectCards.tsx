import { ArrowUpRight, ChevronDown, Github, MousePointerClick, TrendingUp } from "lucide-react";
import type { Locale, ProjectItem } from "../data/projects";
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
  const name = project.name[locale];
  const destination = project.liveUrl ?? project.repoUrl;
  const openLabel = locale === "zh" ? `打开 ${name}` : `Open ${name}`;
  const sourceLabel = locale === "zh" ? `查看 ${name} 源码` : `View the source for ${name}`;

  return (
    <article className="flex h-full min-w-0 flex-col overflow-hidden rounded-xl border border-slate-700/65 bg-[#0b1524] transition-colors hover:border-slate-500">
      {project.preview && (
        <a
          className="group relative block shrink-0 overflow-hidden border-b border-slate-700/50 bg-slate-900 focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-cyan-300"
          href={destination}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={openLabel}
          onClick={() => onTrackClick(project.id)}
        >
          <img
            className="aspect-[2/1] w-full object-cover motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-[1.025]"
            src={project.preview.src}
            loading="lazy"
            decoding="async"
            alt={project.preview.alt[locale]}
          />
          {isTopLeader && (
            <span className="absolute top-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-slate-950/90 px-2.5 py-1 text-[11px] font-medium text-cyan-200">
              <TrendingUp aria-hidden="true" size={13} />
              {copy.hotBadge}
            </span>
          )}
        </a>
      )}

      <div className="flex flex-1 flex-col p-5 lg:p-6">
        <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
          <p className="text-xs font-medium tracking-wide text-cyan-200">{project.subtitle[locale]}</p>
          <span className="inline-flex items-center gap-1 font-mono text-[11px] text-slate-400">
            <MousePointerClick size={12} aria-hidden="true" />
            {clickLabel(clicks, locale)}
          </span>
        </div>
        <h3 className="mt-1.5 font-display text-[1.6rem] leading-tight font-bold tracking-tight text-slate-50">
          {name}
        </h3>
        <p className="mt-3 text-sm leading-6 text-slate-300">{project.description[locale]}</p>

        <div className="mt-auto pt-3">
          <details className="group/details border-b border-slate-700/60">
            <summary className="flex min-h-11 cursor-pointer list-none items-center gap-1.5 text-xs font-medium text-slate-400 transition-colors hover:text-cyan-200 [&::-webkit-details-marker]:hidden">
              {copy.details}
              <ChevronDown size={14} aria-hidden="true" className="transition-transform group-open/details:rotate-180" />
            </summary>
            <div className="pb-4">
              <ul className="list-disc space-y-1 pl-4 text-xs leading-5 text-slate-300 marker:text-cyan-500">
                {project.highlights[locale].map(highlight => (
                  <li key={highlight}>{highlight}</li>
                ))}
              </ul>
              <p className="mt-3 font-mono text-[11px] leading-5 text-slate-400">{project.techStack.join(" · ")}</p>
            </div>
          </details>
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 pt-3">
            <a
              className="inline-flex min-h-11 items-center gap-1.5 text-sm font-bold text-cyan-300 transition-colors hover:text-cyan-100"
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
              className="inline-flex min-h-11 items-center gap-1.5 text-xs font-medium text-slate-300 transition-colors hover:text-white"
              href={project.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={sourceLabel}
              onClick={() => onTrackClick(`${project.id}-repo`)}
            >
              <Github size={14} aria-hidden="true" />
              {copy.sourceBtn}
              {repoClicks > 0 && <span className="font-mono text-slate-400">({repoClicks.toLocaleString(locale)})</span>}
            </a>
          </div>
        </div>
      </div>
    </article>
  );
}

export function LabCard({ project, locale, clicks, onTrackClick }: LabCardProps) {
  const name = project.name[locale];
  const repoLabel = locale === "zh" ? `查看 ${name} 仓库` : `View the ${name} repository`;

  return (
    <article className="flex h-full min-w-0 flex-col rounded-xl border border-slate-700/60 bg-[#0a1422] p-5 transition-colors hover:border-slate-500">
      <h3 className="font-display text-lg leading-tight font-semibold tracking-tight text-slate-100">
        {name}
      </h3>
      <p className="mt-1 text-xs leading-5 text-cyan-200/85">
        {project.subtitle[locale]}
        {project.status && <span className="text-slate-400"> · {project.status[locale]}</span>}
      </p>
      <p className="mt-3 text-sm leading-[1.65] text-slate-300">{project.description[locale]}</p>

      <div className="mt-auto pt-4">
        <p className="font-mono text-[11px] leading-5 text-slate-400">{project.techStack.join(" · ")}</p>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-x-2 border-t border-slate-700/50 pt-1">
          <a
            className="inline-flex min-h-11 items-center gap-1.5 text-xs font-medium text-slate-200 transition-colors hover:text-cyan-200"
            href={project.repoUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={repoLabel}
            onClick={() => onTrackClick(project.id)}
          >
            <Github size={14} aria-hidden="true" />
            {getCopy(locale).lab.openRepo}
            <ArrowUpRight size={13} aria-hidden="true" />
          </a>
          <span className="inline-flex items-center gap-1 font-mono text-[11px] text-slate-400">
            <MousePointerClick size={12} aria-hidden="true" />
            {clickLabel(clicks, locale)}
          </span>
        </div>
      </div>
    </article>
  );
}
