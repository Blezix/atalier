import { useEffect, useRef } from "react";
import { attach } from "../lib/paint";

/** Płótno, na którym zostaje wszystko, co skapnie lub zostanie namalowane. */
export function PaintLayer() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!ref.current) return;
    return attach(ref.current);
  }, []);

  return <canvas ref={ref} className="paint-layer" aria-hidden="true" />;
}
