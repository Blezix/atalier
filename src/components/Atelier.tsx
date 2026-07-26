import { useEffect, useRef } from "react";
import { gsap } from "../lib/gsap";
import { useReducedMotion } from "../hooks/useReducedMotion";

const PIGMENTS = [
  { name: "Czerń kostna", hex: "#14110F" },
  { name: "Cynober", hex: "#C8412B" },
  { name: "Sjena palona", hex: "#8F5A2B" },
  { name: "Ugier jasny", hex: "#B4894F" },
  { name: "Sepia", hex: "#6D6155" },
  { name: "Biel tytanowa", hex: "#F7F2E7" },
];

export function Atelier() {
  const reduced = useReducedMotion();
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!rootRef.current || reduced) return;
    const ctx = gsap.context(() => {
      // lawowanie: plama tuszu rozlewa się w tle sekcji przy wejściu w kadr
      // (domyślnie widoczna w CSS — chowamy ją dopiero, gdy animacje są OK)
      gsap.set(".atelier__wash", { scale: 0.6, opacity: 0 });
      gsap.to(".atelier__wash", {
        scale: 1,
        opacity: 1,
        duration: 1.6,
        ease: "expo.out",
        scrollTrigger: { trigger: rootRef.current, start: "top 70%" },
      });

      gsap.fromTo(
        ".pigment",
        { opacity: 0, y: 18 },
        {
          opacity: 1,
          y: 0,
          duration: 0.6,
          ease: "expo.out",
          stagger: 0.05,
          scrollTrigger: { trigger: ".pigments", start: "top 85%" },
        },
      );
    }, rootRef);
    return () => ctx.revert();
  }, [reduced]);

  return (
    <section
      className="section atelier"
      id="atelier"
      aria-labelledby="atelier-tytul"
      ref={rootRef}
    >
      <span className="atelier__wash" aria-hidden="true" />
      <p className="section__eyebrow">04 — Atelier</p>

      <div className="atelier__grid">
        <div>
          <h2 id="atelier-tytul">
            Pracownia
            <br />
            na Zabłociu
          </h2>
          <p>
            Sto dwadzieścia metrów, okna na północ, podłoga w plamach z dwunastu
            lat. Nie sprzątam ich, bo to jedyny rejestr tego, co się tutaj
            wydarzyło.
          </p>
          <p>
            Pracuję na zamówienie i na własnych warunkach — obraz powstaje w
            dialogu, ale ostatnie pociągnięcie należy do farby.
          </p>
          <a className="link-underline" href="#kontakt">
            Umów wizytę w pracowni
          </a>
        </div>

        <div>
          <h3 className="pigments__title">Paleta stała</h3>
          <ul className="pigments">
            {PIGMENTS.map((p) => (
              <li className="pigment" key={p.hex}>
                <span
                  className="pigment__swatch"
                  style={{ background: p.hex }}
                  aria-hidden="true"
                />
                <span className="pigment__name">{p.name}</span>
                <span className="pigment__hex">{p.hex}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
