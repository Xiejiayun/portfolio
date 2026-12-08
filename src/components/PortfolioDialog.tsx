import { useEffect, useRef, type ReactNode } from "react";
import { X } from "lucide-react";
import type { Locale } from "../data/projects";

interface PortfolioDialogProps {
  title: string;
  locale: Locale;
  wide?: boolean;
  onClose: () => void;
  children: ReactNode;
}

export function PortfolioDialog({ title, locale, wide, onClose, children }: PortfolioDialogProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previousOverflow; };
  }, []);

  return (
    <dialog ref={ref} className={wide ? "portfolio-dialog wide" : "portfolio-dialog"} aria-labelledby="dialog-title"
      onClose={onClose} onClick={event => {
        if (event.target !== ref.current) return;
        const rect = event.currentTarget.getBoundingClientRect();
        if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) ref.current.close();
      }}>
      <div className="dialog-heading">
        <h2 id="dialog-title">{title}</h2>
        <button type="button" className="dialog-close" aria-label={locale === "zh" ? "关闭" : "Close"}
          onClick={() => ref.current?.close()}><X size={20} aria-hidden="true" /></button>
      </div>
      {children}
    </dialog>
  );
}
