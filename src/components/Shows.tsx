import { useEffect, useRef } from "react";
import { gsap } from "../lib/gsap";
import { splat } from "../lib/paint";
import { SHOWS, SHOW_LABEL } from "../data/shows";
import { useReducedMotion } from "../hooks/useReducedMotion";

const soloCount = SHOWS.filter((s) => s.type === "solo").length;
const cityCount = new Set(SHOWS.map((s) => s.city)).size;

export function Shows() {
  const reduced = useReducedMotion();
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!rootRef.current || reduced) return;
    const ctx = gsap.context(() => {
      // oś czasu zalewa się farbą w tempie przewijania
      gsap.fromTo(
        ".shows__fill",
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: "none",
          transformOrigin: "top center",
          scrollTrigger: {
            trigger: ".shows__list",
            start: "top 70%",
            end: "bottom 80%",
            scrub: 0.4,
          },
        },
      );

      gsap.utils.toArray<HTMLElement>(".show").forEach((row) => {
        gsap.fromTo(
          row,
          { opacity: 0, x: -22 },
          {
            opacity: 1,
            x: 0,
            duration: 0.6,
            ease: "expo.out",
            scrollTrigger: {
              trigger: row,
              start: "top 86%",
              once: true,
              // każdy znacznik zostawia jedną plamę na płótnie — raz
              onEnter: () => {
                const dot = row.querySelector(".show__marker");
                if (!dot) return;
                const r = dot.getBoundingClientRect();
                splat(r.left + r.width / 2, r.top + r.height / 2, {
                  radius: row.dataset.upcoming ? 9 : 6,
                  color: row.dataset.upcoming ? "vermilion" : "ink",
                  alpha: 0.3,
                  satellites: 3,
                });
              },
            },
          },
        );
      });
    }, rootRef);
    return () => ctx.revert();
  }, [reduced]);

  let lastYear: number | null = null;

  return (
    <section
      className="section shows"
      id="wystawy"
      aria-labelledby="wystawy-tytul"
      ref={rootRef}
    >
      <p className="section__eyebrow">03 — Wystawy</p>

      <div className="shows__grid">
        <div className="shows__aside">
          <h2 id="wystawy-tytul">
            Osiemnaście razy
            <br />
            na ścianie
          </h2>
          <p className="shows__lead">
            Wybór {SHOWS.length} z 18 — od 2019 roku. Solowe znaczę pełną plamą,
            zbiorowe konturem.
          </p>
          <dl className="shows__stats">
            <div>
              <dt>Solowe</dt>
              <dd>{soloCount}</dd>
            </div>
            <div>
              <dt>Miasta</dt>
              <dd>{cityCount}</dd>
            </div>
            <div>
              <dt>Najbliższa</dt>
              <dd>XI 2026</dd>
            </div>
          </dl>
        </div>

        <div className="shows__list">
          <span className="shows__rail" aria-hidden="true">
            <span className="shows__fill" />
          </span>

          <ol className="shows__items">
            {SHOWS.map((s) => {
              const newYear = s.year !== lastYear;
              lastYear = s.year;
              return (
                <li
                  key={`${s.year}-${s.title}`}
                  className="show"
                  data-type={s.type}
                  data-upcoming={s.upcoming ? "true" : undefined}
                >
                  {/* rok drukowany tylko przy pierwszej pozycji z danego
                      rocznika, ale czytnik ekranu dostaje go zawsze */}
                  <span className="show__year">
                    {newYear ? (
                      s.year
                    ) : (
                      <span className="u-visually-hidden">{s.year}</span>
                    )}
                  </span>
                  <span className="show__marker" aria-hidden="true" />

                  <div className="show__main">
                    <h3 className="show__title">
                      {s.title}
                      {s.upcoming && (
                        <span className="show__badge">Nadchodzi</span>
                      )}
                    </h3>
                    <p className="show__venue">
                      {s.venue}
                      <span aria-hidden="true"> · </span>
                      {s.city}
                    </p>
                    {s.note && <p className="show__note">{s.note}</p>}
                  </div>

                  <span className="show__type">{SHOW_LABEL[s.type]}</span>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
