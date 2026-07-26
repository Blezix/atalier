import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useReducedMotion } from "../hooks/useReducedMotion";

/** Kropla spada, rozbija się i zabiera ze sobą kurtynę. ~1,6 s, potem znika z DOM. */
export function Preloader({ onDone }: { onDone: () => void }) {
  const reduced = useReducedMotion();
  const [gone, setGone] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  const finished = useRef(false);

  useEffect(() => {
    const finish = () => {
      if (finished.current) return;
      finished.current = true;
      onDone();
      setGone(true);
    };

    if (reduced) {
      finish();
      return;
    }

    // Bezpiecznik: strona nie może zostać za kurtyną, jeśli animacja
    // nie dojdzie do końca (karta w tle, ubity rAF, klik użytkownika).
    const failsafe = window.setTimeout(finish, 3200);
    window.addEventListener("pointerdown", finish);
    window.addEventListener("keydown", finish);

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ onComplete: finish });

      tl.fromTo(
        ".pre__drop",
        { y: -140, scaleY: 1.4, opacity: 0 },
        { y: 0, scaleY: 1, opacity: 1, duration: 0.6, ease: "power2.in" },
      )
        .to(".pre__drop", {
          scaleX: 2.6,
          scaleY: 0.2,
          duration: 0.22,
          ease: "power2.out",
        })
        .to(
          ".pre__pool",
          // 40px × 70 pokrywa też bardzo szerokie ekrany
          { scale: 70, duration: 0.7, ease: "expo.inOut" },
          "-=0.1",
        )
        .to(".pre__drop", { opacity: 0, duration: 0.2 }, "<")
        .to(".pre__word", { opacity: 0, duration: 0.3 }, "<")
        // kurtyna odjeżdża w górę, odsłaniając płótno
        .to(rootRef.current, {
          yPercent: -100,
          duration: 0.7,
          ease: "expo.inOut",
        });
    }, rootRef);

    return () => {
      clearTimeout(failsafe);
      window.removeEventListener("pointerdown", finish);
      window.removeEventListener("keydown", finish);
      ctx.revert();
    };
  }, [onDone, reduced]);

  if (gone) return null;

  return (
    <div className="pre" ref={rootRef} role="status" aria-live="polite">
      <span className="u-visually-hidden">Ładowanie portfolio</span>
      <p className="pre__word" aria-hidden="true">
        Atelier Nowak
      </p>
      <span className="pre__drop" aria-hidden="true" />
      <span className="pre__pool" aria-hidden="true" />
    </div>
  );
}
