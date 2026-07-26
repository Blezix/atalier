import { useEffect, useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { useReducedMotion } from "../hooks/useReducedMotion";

const HEADLINE = ["Farba", "decyduje", "ostatnia"];

export function Hero({ ready }: { ready: boolean }) {
  const reduced = useReducedMotion();
  const rootRef = useRef<HTMLElement>(null);
  const strokeRef = useRef<SVGPathElement>(null);

  // Stan początkowy ustawiany przed pierwszym malowaniem — inaczej treść
  // mignęłaby w finalnej pozycji, zanim kurtyna zjedzie.
  useLayoutEffect(() => {
    if (reduced) return;
    const ctx = gsap.context(() => {
      gsap.set("[data-word] span", { yPercent: 118, rotate: 4 });
      gsap.set("[data-reveal]", { opacity: 0, y: 22 });
      gsap.set(strokeRef.current, { strokeDashoffset: 1200 });
    }, rootRef);
    return () => ctx.revert();
  }, [reduced]);

  useEffect(() => {
    if (!rootRef.current || !ready) return;
    const ctx = gsap.context(() => {
      if (reduced) {
        gsap.set("[data-reveal]", { opacity: 1, y: 0 });
        gsap.set("[data-word] span", { yPercent: 0 });
        return;
      }

      const tl = gsap.timeline({ delay: 0.1, defaults: { ease: "expo.out" } });

      // wiersze nagłówka wynurzają się spod maski, jeden po drugim
      tl.fromTo(
        "[data-word] span",
        { yPercent: 118, rotate: 4 },
        { yPercent: 0, rotate: 0, duration: 1.15, stagger: 0.09 },
      )
        // pociągnięcie pędzla „rysuje się" pod nagłówkiem
        .fromTo(
          strokeRef.current,
          { strokeDashoffset: 1200 },
          { strokeDashoffset: 0, duration: 1.4, ease: "power2.inOut" },
          "-=0.85",
        )
        .fromTo(
          "[data-reveal]",
          { opacity: 0, y: 22 },
          { opacity: 1, y: 0, duration: 0.9, stagger: 0.08 },
          "-=1.1",
        );

      // paralaksa nagłówka przy przewijaniu — subtelna, bez dezorientacji
      gsap.to("[data-parallax]", {
        yPercent: 14,
        ease: "none",
        scrollTrigger: {
          trigger: rootRef.current,
          start: "top top",
          end: "bottom top",
          scrub: 0.6,
        },
      });
    }, rootRef);

    return () => ctx.revert();
  }, [reduced, ready]);

  return (
    <header ref={rootRef} className="hero" id="top">
      <div className="hero__inner">
        <p className="hero__eyebrow" data-reveal>
          Atelier Nowak — pracownia malarska, Kraków
        </p>

        <h1 className="hero__title" data-parallax>
          {HEADLINE.map((word) => (
            <span className="hero__line" data-word key={word}>
              <span>{word}</span>
            </span>
          ))}
        </h1>

        <svg
          className="hero__stroke"
          viewBox="0 0 1200 60"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            ref={strokeRef}
            d="M12 42 C 180 8, 300 54, 470 30 S 820 6, 1000 34 S 1150 46, 1188 22"
            fill="none"
            stroke="var(--vermilion)"
            strokeWidth="10"
            strokeLinecap="round"
            pathLength={1200}
            strokeDasharray="1200"
          />
        </svg>

        <div className="hero__meta">
          <p data-reveal>
            Maluję duże formaty, w których gest zostaje na płótnie razem z
            błędem. Zacieki nie są efektem — są zapisem czasu schnięcia.
          </p>
          <dl data-reveal>
            <div>
              <dt>Wystawy</dt>
              <dd>18</dd>
            </div>
            <div>
              <dt>W kolekcjach</dt>
              <dd>7 instytucji</dd>
            </div>
            <div>
              <dt>Pracownia</dt>
              <dd>od 2014</dd>
            </div>
          </dl>
        </div>

        <a className="hero__scroll" href="#prace" data-reveal>
          <span>Zobacz prace</span>
          <svg width="16" height="26" viewBox="0 0 16 26" aria-hidden="true">
            <path
              d="M8 1v22M2 17l6 6 6-6"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </a>
      </div>
    </header>
  );
}
