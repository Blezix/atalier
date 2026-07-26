import { useLayoutEffect, useRef, useState } from "react";
import { gsap, ScrollTrigger } from "../lib/gsap";
import {
  CATEGORIES,
  WORKS,
  artStyle,
  type Category,
  type Work,
} from "../data/works";
import { useReducedMotion } from "../hooks/useReducedMotion";
import { WorkDrawer } from "./WorkDrawer";

type Filter = Category | "wszystko";

/** wysokość kafla w jednostkach grid-auto-rows (14px) */
const ROWS: Record<Work["span"], number> = { 1: 21, 2: 28, 3: 36 };

export function Works() {
  const reduced = useReducedMotion();
  const [filter, setFilter] = useState<Filter>("wszystko");
  const [openWork, setOpenWork] = useState<Work | null>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const prevRects = useRef(new Map<string, DOMRect>());

  const visible = WORKS.filter(
    (w) => filter === "wszystko" || w.category === filter,
  );

  const changeFilter = (next: Filter) => {
    if (next === filter) return;
    // FLIP: zapamiętaj pozycje przed przebudową siatki
    prevRects.current = new Map(
      Array.from(
        gridRef.current?.querySelectorAll<HTMLElement>("[data-id]") ?? [],
      ).map((el) => [el.dataset.id!, el.getBoundingClientRect()]),
    );
    setFilter(next);
  };

  // Wejście kafli w kadr — stan początkowy ustawiony z góry, żeby nic
  // nie mignęło przed animacją.
  useLayoutEffect(() => {
    if (!gridRef.current || reduced) return;
    const ctx = gsap.context(() => {
      const els = gsap.utils.toArray<HTMLElement>("[data-id]");
      gsap.set(els, { opacity: 0, y: 40, rotate: 1.5 });
      ScrollTrigger.batch(els, {
        start: "top 90%",
        onEnter: (batch) =>
          gsap.to(batch, {
            opacity: 1,
            y: 0,
            rotate: 0,
            duration: 0.85,
            ease: "expo.out",
            stagger: 0.06,
            overwrite: true,
          }),
      });
    }, gridRef);
    return () => ctx.revert();
  }, [reduced]);

  // Filtrowanie: kafle przelatują na nowe miejsca zamiast przeskakiwać.
  useLayoutEffect(() => {
    // pusta mapa = to nie było przefiltrowanie, tylko pierwsze wejście
    if (!gridRef.current || reduced || prevRects.current.size === 0) return;
    const els = gridRef.current.querySelectorAll<HTMLElement>("[data-id]");

    els.forEach((el) => {
      const prev = prevRects.current.get(el.dataset.id!);
      const next = el.getBoundingClientRect();
      if (prev) {
        gsap.fromTo(
          el,
          { x: prev.left - next.left, y: prev.top - next.top },
          { x: 0, y: 0, duration: 0.65, ease: "expo.inOut" },
        );
      } else {
        gsap.fromTo(
          el,
          { opacity: 0, scale: 0.94, y: 24 },
          { opacity: 1, scale: 1, y: 0, duration: 0.5, ease: "expo.out" },
        );
      }
    });
    ScrollTrigger.refresh();
  }, [filter, reduced]);

  return (
    <section className="section" id="prace" aria-labelledby="prace-tytul">
      <p className="section__eyebrow">01 — Prace</p>
      <div className="works__head">
        <h2 id="prace-tytul">
          Dziewięć rzeczy,
          <br />
          które wyschły
        </h2>

        <div
          className="chips"
          role="group"
          aria-label="Filtruj prace według kategorii"
        >
          {CATEGORIES.map((c) => (
            <button
              key={c.id}
              type="button"
              className="chip"
              aria-pressed={filter === c.id}
              onClick={() => changeFilter(c.id)}
            >
              {c.label}
              <span className="chip__count">
                {c.id === "wszystko"
                  ? WORKS.length
                  : WORKS.filter((w) => w.category === c.id).length}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="works" ref={gridRef}>
        {visible.map((w) => (
          <article
            key={w.id}
            data-id={w.id}
            className="work"
            style={{ gridRow: `span ${ROWS[w.span]}` }}
          >
            <div className="work__art" style={artStyle(w)}>
              {/* zacieki spływające z górnej krawędzi kafla przy najechaniu */}
              <span className="work__drips" aria-hidden="true">
                <i
                  style={{ left: "18%", "--d": "0ms" } as React.CSSProperties}
                />
                <i
                  style={{ left: "47%", "--d": "90ms" } as React.CSSProperties}
                />
                <i
                  style={{ left: "76%", "--d": "40ms" } as React.CSSProperties}
                />
              </span>
            </div>

            <div className="work__body">
              <h3 className="work__title">
                <button
                  type="button"
                  className="work__open"
                  onClick={() => setOpenWork(w)}
                >
                  {w.title}
                  <span className="u-visually-hidden"> — otwórz szczegóły</span>
                </button>
              </h3>
              <p className="work__medium">{w.medium}</p>
              <p className="work__note">{w.note}</p>
              <div className="work__foot">
                <span className="work__tag">{w.category}</span>
                <span className="work__year">{w.year}</span>
              </div>
            </div>
          </article>
        ))}
      </div>

      {visible.length === 0 && (
        <p className="works__empty">Nic w tej kategorii — jeszcze schnie.</p>
      )}

      <WorkDrawer work={openWork} onClose={() => setOpenWork(null)} />
    </section>
  );
}
