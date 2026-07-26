import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { stroke, splat } from "../lib/paint";
import { useReducedMotion } from "../hooks/useReducedMotion";
import "./CursorBrush.css";

/**
 * Kursor-pędzel. Podąża z opóźnieniem, a przytrzymany maluje po płótnie.
 * Tylko dla myszy — dotyk zostaje przy natywnym zachowaniu.
 */
export function CursorBrush() {
  const reduced = useReducedMotion();
  const [enabled, setEnabled] = useState(false);
  const tipRef = useRef<HTMLDivElement>(null);
  const hintRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setEnabled(window.matchMedia("(pointer: fine)").matches && !reduced);
  }, [reduced]);

  useEffect(() => {
    if (!enabled || !tipRef.current) return;
    const tip = tipRef.current;

    const x = gsap.quickTo(tip, "x", { duration: 0.35, ease: "power3" });
    const y = gsap.quickTo(tip, "y", { duration: 0.35, ease: "power3" });
    let prev: { x: number; y: number } | null = null;
    let painting = false;
    let painted = false;

    const onMove = (e: PointerEvent) => {
      x(e.clientX);
      y(e.clientY);
      if (painting) {
        if (prev) stroke(prev.x, prev.y, e.clientX, e.clientY);
        prev = { x: e.clientX, y: e.clientY };
        painted = true;
      }
      // pędzel „nasiąka" nad elementami klikalnymi
      const over = (e.target as HTMLElement)?.closest(
        'a, button, [data-cursor="grow"]',
      );
      document.body.classList.toggle("is-hovering-target", !!over);
    };

    const onDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      painting = true;
      prev = { x: e.clientX, y: e.clientY };
      gsap.to(tip, { scale: 0.55, duration: 0.18, ease: "power2.out" });
      if (hintRef.current)
        gsap.to(hintRef.current, { opacity: 0, duration: 0.3 });
    };

    const onUp = (e: PointerEvent) => {
      if (!painting) return;
      painting = false;
      prev = null;
      gsap.to(tip, { scale: 1, duration: 0.4, ease: "elastic.out(1, 0.5)" });
      if (painted)
        splat(e.clientX, e.clientY, { radius: 6, alpha: 0.35, satellites: 2 });
      painted = false;
    };

    const onLeave = () => gsap.to(tip, { opacity: 0, duration: 0.2 });
    const onEnter = () => gsap.to(tip, { opacity: 1, duration: 0.2 });

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    document.addEventListener("pointerleave", onLeave);
    document.addEventListener("pointerenter", onEnter);

    const hintTimer = window.setTimeout(() => {
      if (hintRef.current)
        gsap.to(hintRef.current, { opacity: 0, duration: 0.6 });
    }, 7000);

    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      document.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("pointerenter", onEnter);
      clearTimeout(hintTimer);
      document.body.classList.remove("is-hovering-target");
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <>
      <div ref={tipRef} className="brush-tip" aria-hidden="true" />
      <div ref={hintRef} className="brush-hint" role="note">
        Przytrzymaj i przeciągnij — malujesz po płótnie
      </div>
    </>
  );
}
