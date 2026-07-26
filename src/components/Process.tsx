import { useEffect, useRef } from "react";
import { gsap } from "../lib/gsap";
import { useReducedMotion } from "../hooks/useReducedMotion";

const STEPS = [
  {
    n: "01",
    title: "Rozmowa",
    body: "Ustalamy format, kolorystykę i miejsce, w którym praca zawiśnie. Światło w pomieszczeniu zmienia obraz bardziej niż jakikolwiek detal.",
  },
  {
    n: "02",
    title: "Podobrazie",
    body: "Płótno lniane, gruntowane ręcznie, napinane po wyschnięciu. Ziarno zostaje widoczne — nie zamalowuję struktury.",
  },
  {
    n: "03",
    title: "Warstwy",
    body: "Od pięciu do dwunastu przejść. Każde musi wyschnąć, zanim położę następne, więc terminy liczę w tygodniach, nie w dniach.",
  },
  {
    n: "04",
    title: "Wydanie",
    body: "Certyfikat, podpis na krośnie, transport w skrzyni. Montaż w Krakowie osobiście, poza — z instrukcją i wsparciem.",
  },
];

export function Process() {
  const reduced = useReducedMotion();
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!rootRef.current || reduced) return;
    const ctx = gsap.context(() => {
      // farba spływa po osi czasu dokładnie w tempie przewijania
      gsap.fromTo(
        ".process__fill",
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: "none",
          transformOrigin: "top center",
          scrollTrigger: {
            trigger: ".process__list",
            start: "top 72%",
            end: "bottom 78%",
            scrub: 0.4,
          },
        },
      );

      gsap.utils.toArray<HTMLElement>(".process__step").forEach((step) => {
        gsap.fromTo(
          step,
          { opacity: 0, x: -28 },
          {
            opacity: 1,
            x: 0,
            duration: 0.7,
            ease: "expo.out",
            scrollTrigger: { trigger: step, start: "top 82%" },
          },
        );
      });
    }, rootRef);
    return () => ctx.revert();
  }, [reduced]);

  return (
    <section
      className="section process"
      id="proces"
      aria-labelledby="proces-tytul"
      ref={rootRef}
    >
      <p className="section__eyebrow">02 — Proces</p>
      <h2 id="proces-tytul" className="process__title">
        Cztery etapy,
        <br />z czego trzy to czekanie
      </h2>

      <div className="process__list">
        <span className="process__rail" aria-hidden="true">
          <span className="process__fill" />
        </span>
        <ol className="process__steps">
          {STEPS.map((s) => (
            <li className="process__step" key={s.n}>
              <span className="process__n">{s.n}</span>
              <h3>{s.title}</h3>
              <p>{s.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
