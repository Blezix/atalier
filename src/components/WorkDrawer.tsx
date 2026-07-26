import { useEffect, useRef } from "react";
import { artStyle, type Work } from "../data/works";

type Props = { work: Work | null; onClose: () => void };

/**
 * Szczegóły pracy w szufladzie — bez zmiany trasy i bez ściany informacji
 * w kaflu (progressive disclosure).
 */
export function WorkDrawer({ work, onClose }: Props) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const restoreTo = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!work) return;
    restoreTo.current = document.activeElement as HTMLElement;
    closeRef.current?.focus();
    document.body.style.overflow = "hidden";

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      restoreTo.current?.focus();
    };
  }, [work, onClose]);

  return (
    // inert, nie samo aria-hidden — inaczej Tab wchodzi w zamkniętą szufladę
    <div className="drawer-root" data-open={!!work} inert={!work}>
      <div className="drawer__scrim" onClick={onClose} />
      <aside
        className="drawer"
        role="dialog"
        aria-modal="true"
        aria-label={work ? `Szczegóły pracy: ${work.title}` : "Szczegóły pracy"}
      >
        <button
          ref={closeRef}
          type="button"
          className="drawer__close"
          onClick={onClose}
          aria-label="Zamknij szczegóły"
        >
          <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
            <path
              d="M4 4l12 12M16 4L4 16"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </button>

        {work && (
          <div className="drawer__body">
            <div className="drawer__art" style={artStyle(work)} />
            <p className="drawer__tag">
              {work.category} · {work.year}
            </p>
            <h3 className="drawer__title">{work.title}</h3>
            <p className="drawer__medium">{work.medium}</p>
            <p className="drawer__note">{work.note}</p>

            <dl className="drawer__specs">
              <div>
                <dt>Stan</dt>
                <dd>Dostępna</dd>
              </div>
              <div>
                <dt>Sygnatura</dt>
                <dd>
                  ZN / {work.year} / {work.id.slice(0, 3).toUpperCase()}
                </dd>
              </div>
              <div>
                <dt>Certyfikat</dt>
                <dd>Tak</dd>
              </div>
            </dl>

            <a
              className="drawer__cta"
              href={`mailto:atelier@nowak.art?subject=${encodeURIComponent(
                `Zapytanie o pracę: ${work.title}`,
              )}`}
            >
              Zapytaj o tę pracę
            </a>
          </div>
        )}
      </aside>
    </div>
  );
}
