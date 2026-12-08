import { useEffect, useId, useRef, type MouseEvent, type ReactNode } from "react";
import { X } from "lucide-react";
import type { Locale } from "../data/projects";

export interface PortfolioDialogProps {
  title: string;
  subtitle?: string;
  locale: Locale;
  size?: "compact" | "medium" | "wide";
  wide?: boolean;
  tone?: "paper" | "dusk";
  onClose: () => void;
  children: ReactNode;
}

export function PortfolioDialog({
  title,
  subtitle,
  locale,
  size,
  wide,
  tone = "paper",
  onClose,
  children,
}: PortfolioDialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const titleId = useId();
  const subtitleId = useId();
  const resolvedSize = wide || size === "wide" ? "wide" : size === "medium" ? "medium" : "compact";
  const dialogClass = resolvedSize === "compact" ? "portfolio-dialog" : `portfolio-dialog ${resolvedSize}`;

  useEffect(() => {
    const dialog = ref.current;
    previousFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    if (dialog && !dialog.open) dialog.showModal();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
      const previous = previousFocusRef.current;
      if (previous && previous.isConnected && document.contains(previous)) {
        previous.focus({ preventScroll: true });
      }
    };
  }, []);

  function handleBackdropClick(event: MouseEvent<HTMLDialogElement>) {
    if (event.target !== ref.current) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const outside =
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom;
    if (outside) ref.current.close();
  }

  return (
    <dialog
      ref={ref}
      className={dialogClass}
      data-tone={tone}
      aria-labelledby={titleId}
      aria-describedby={subtitle ? subtitleId : undefined}
      onClose={onClose}
      onClick={handleBackdropClick}
    >
      <div className="dialog-heading">
        <div className="dialog-title-group min-w-0">
          <h2 id={titleId}>{title}</h2>
          {subtitle && (
            <p id={subtitleId} className="dialog-subtitle">
              {subtitle}
            </p>
          )}
        </div>
        <button
          type="button"
          className={
            tone === "dusk"
              ? "dialog-close shrink-0 min-h-10 min-w-10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffdba8]"
              : "dialog-close shrink-0 min-h-10 min-w-10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a84d1a]"
          }
          aria-label={locale === "zh" ? "关闭" : "Close"}
          onClick={() => ref.current?.close()}
        >
          <X size={20} aria-hidden="true" />
        </button>
      </div>
      {children}
    </dialog>
  );
}
