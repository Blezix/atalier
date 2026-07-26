/**
 * Warstwa farby — jeden canvas na całe okno, sterowany imperatywnie.
 * Komponenty wołają splat()/stroke(); canvas sam się nie czyści, tylko
 * bardzo powoli blaknie, żeby plamy nie zlały się w błoto.
 */

type Ctx = CanvasRenderingContext2D;

let ctx: Ctx | null = null;
let dpr = 1;
let wet = 0; // ile świeżej farby — steruje pętlą blaknięcia
let raf = 0;
let lastFade = 0;

const INK = "20, 17, 15";
const VERMILION = "200, 65, 43";

const rand = (a: number, b: number) => a + Math.random() * (b - a);

export function attach(canvas: HTMLCanvasElement) {
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  const resize = () => {
    // zachowanie plam przy resize nie jest warte kopiowania bufora — czyścimy
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    canvas.style.width = `${window.innerWidth}px`;
    canvas.style.height = `${window.innerHeight}px`;
    ctx = canvas.getContext("2d");
    ctx?.scale(dpr, dpr);
  };
  resize();
  window.addEventListener("resize", resize);
  return () => {
    window.removeEventListener("resize", resize);
    cancelAnimationFrame(raf);
    raf = 0;
    ctx = null;
  };
}

/** Nieregularna kropla — okrąg zaburzony szumem promienia. */
function blob(c: Ctx, x: number, y: number, r: number, squash = 1) {
  const points = 14;
  c.beginPath();
  for (let i = 0; i <= points; i++) {
    const a = (i / points) * Math.PI * 2;
    const rr = r * (0.78 + Math.sin(a * 3 + x) * 0.12 + Math.random() * 0.16);
    const px = x + Math.cos(a) * rr;
    const py = y + Math.sin(a) * rr * squash;
    if (i === 0) c.moveTo(px, py);
    else c.lineTo(px, py);
  }
  c.closePath();
  c.fill();
}

export type SplatOptions = {
  radius?: number;
  color?: "ink" | "vermilion";
  alpha?: number;
  /** rozprysk bocznych kropelek */
  satellites?: number;
};

export function splat(x: number, y: number, opts: SplatOptions = {}) {
  if (!ctx) return;
  const {
    radius = rand(10, 20),
    color = "ink",
    alpha = 0.5,
    satellites = 5,
  } = opts;
  const rgb = color === "ink" ? INK : VERMILION;

  ctx.save();
  ctx.fillStyle = `rgba(${rgb}, ${alpha})`;
  blob(ctx, x, y, radius, rand(0.62, 0.85));

  // korona rozprysku — im większa kropla, tym dalej leci
  for (let i = 0; i < satellites; i++) {
    const a = rand(0, Math.PI * 2);
    const d = radius * rand(1.2, 3.4);
    ctx.fillStyle = `rgba(${rgb}, ${alpha * rand(0.35, 0.8)})`;
    blob(
      ctx,
      x + Math.cos(a) * d,
      y + Math.sin(a) * d * 0.5,
      radius * rand(0.08, 0.26),
      1,
    );
  }

  // krótki zaciek w dół
  ctx.fillStyle = `rgba(${rgb}, ${alpha * 0.55})`;
  ctx.beginPath();
  ctx.ellipse(
    x,
    y + radius * 1.4,
    radius * 0.28,
    radius * rand(1, 2.6),
    0,
    0,
    Math.PI * 2,
  );
  ctx.fill();
  ctx.restore();

  bump();
}

/** Ślad pędzla między dwoma punktami — zmienna szerokość zależna od prędkości. */
export function stroke(
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  color: "ink" | "vermilion" = "ink",
) {
  if (!ctx) return;
  const speed = Math.hypot(x1 - x0, y1 - y0);
  const w = Math.max(2, 16 - speed * 0.35);
  const rgb = color === "ink" ? INK : VERMILION;

  ctx.save();
  ctx.lineCap = "round";
  ctx.strokeStyle = `rgba(${rgb}, 0.32)`;
  ctx.lineWidth = w;
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x1, y1);
  ctx.stroke();

  // rozwłóknienie — pojedyncze włosie pędzla obok głównej linii
  ctx.lineWidth = 1;
  for (let i = 0; i < 3; i++) {
    const o = rand(-w * 0.6, w * 0.6);
    ctx.strokeStyle = `rgba(${rgb}, ${rand(0.05, 0.16)})`;
    ctx.beginPath();
    ctx.moveTo(x0 + o, y0 + o * 0.3);
    ctx.lineTo(x1 + o, y1 + o * 0.3);
    ctx.stroke();
  }
  ctx.restore();

  bump();
}

function bump() {
  wet = 1;
  if (!raf) {
    lastFade = performance.now();
    raf = requestAnimationFrame(fade);
  }
}

/**
 * Farba schnie: ~1% alfy na sekundę. Pętla zatrzymuje się po 90 s ciszy,
 * żeby nie palić klatek w tle.
 */
function fade(now: number) {
  if (!ctx) {
    raf = 0;
    return;
  }
  const dt = Math.min(now - lastFade, 100);
  lastFade = now;

  ctx.save();
  ctx.globalCompositeOperation = "destination-out";
  ctx.fillStyle = `rgba(0,0,0,${0.00018 * dt})`;
  ctx.fillRect(0, 0, window.innerWidth, window.innerHeight);
  ctx.restore();

  wet -= dt / 90000;
  if (wet <= 0) {
    raf = 0;
    return;
  }
  raf = requestAnimationFrame(fade);
}
