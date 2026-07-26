import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { splat } from "../lib/paint";
import { useReducedMotion } from "../hooks/useReducedMotion";
import "./DrippingNav.css";

const LINKS = [
  { id: "prace", label: "Prace" },
  { id: "proces", label: "Proces" },
  { id: "wystawy", label: "Wystawy" },
  { id: "atelier", label: "Atelier" },
];

const DRIP_POOL = 12;
const FALL_POOL = 10;
/** nierówna, malowana krawędź dolna paska — stałe, żeby nie „drgała" */
const LUMPS = [4, 17, 26, 38, 47, 58, 66, 79, 88, 96].map((x, i) => ({
  x,
  r: 12 + ((i * 37) % 11),
}));

type Slot = { el: HTMLElement; busy: boolean };

export function DrippingNav() {
  const reduced = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("prace");

  const headerRef = useRef<HTMLElement>(null);
  const dripRefs = useRef<Slot[]>([]);
  const fallRefs = useRef<Slot[]>([]);

  const registerDrip = (i: number) => (el: HTMLDivElement | null) => {
    if (el) dripRefs.current[i] = { el, busy: false };
  };
  const registerFall = (i: number) => (el: HTMLDivElement | null) => {
    if (el) fallRefs.current[i] = { el, busy: false };
  };

  /** Kropla odrywa się od paska i leci w dół, zostawiając plamę na płótnie. */
  const dropFrom = useCallback((x: number, y: number, size: number) => {
    const slot = fallRefs.current.find((s) => s && !s.busy);
    if (!slot) return;
    slot.busy = true;
    const landing = window.innerHeight * gsap.utils.random(0.5, 0.92);

    gsap.set(slot.el, {
      x,
      y,
      width: size,
      height: size,
      opacity: 1,
      scaleY: 1,
      scaleX: 1,
    });
    gsap
      .timeline({
        onComplete: () => {
          gsap.set(slot.el, { opacity: 0 });
          slot.busy = false;
        },
      })
      // swobodny spadek: przyspieszenie + rozciągnięcie kropli
      .to(slot.el, {
        y: landing,
        duration: gsap.utils.random(0.75, 1.15),
        ease: "power2.in",
      })
      .to(
        slot.el,
        { scaleY: 1.9, scaleX: 0.72, duration: 0.5, ease: "power2.in" },
        "<",
      )
      // uderzenie w płótno
      .call(() =>
        splat(x + size / 2, landing + size / 2, { radius: size * 0.9 }),
      )
      .to(slot.el, {
        scaleY: 0.25,
        scaleX: 1.8,
        opacity: 0,
        duration: 0.28,
        ease: "power2.out",
      });
  }, []);

  /**
   * Zaciek na dolnej krawędzi paska. `weight` (0–1) decyduje, czy kropla
   * tylko zawiśnie i cofnie się, czy urwie i poleci na płótno.
   */
  const drip = useCallback(
    (clientX: number, weight = 0.5) => {
      if (reduced) return;
      const slot = dripRefs.current.find((s) => s && !s.busy);
      if (!slot) return;
      slot.busy = true;

      const stem = slot.el.querySelector<HTMLElement>(".drip__stem")!;
      const bead = slot.el.querySelector<HTMLElement>(".drip__bead")!;
      const len = gsap.utils.random(38, 44 + weight * 120);
      const size = gsap.utils.random(11, 13 + weight * 9);
      const breaks = weight > 0.45 || Math.random() < 0.35;

      // slot wraca z poprzedniego użycia — czyścimy resztki po urwanej kropli
      gsap.set(slot.el, { x: clientX, opacity: 1 });
      gsap.set([stem, bead], { opacity: 1 });
      gsap.set(bead, { width: size, height: size, x: -size / 2 });

      const tl = gsap.timeline({
        onComplete: () => {
          gsap.set(slot.el, { opacity: 0 });
          slot.busy = false;
        },
      });

      tl.fromTo(
        stem,
        { scaleY: 0 },
        { scaleY: len / 100, duration: 0.5 + weight * 0.5, ease: "power2.in" },
      ).fromTo(
        bead,
        { y: 0, scale: 0.4 },
        {
          y: len,
          scale: 1,
          duration: 0.5 + weight * 0.5,
          ease: "power2.in",
        },
        "<",
      );

      if (breaks) {
        const navBottom =
          headerRef.current?.getBoundingClientRect().bottom ?? 76;
        tl.call(() => dropFrom(clientX, navBottom + len - size / 2, size))
          // reszta farby cofa się w górę — napięcie powierzchniowe
          .to(stem, { scaleY: 0.12, duration: 0.45, ease: "back.out(2)" })
          .to(
            bead,
            { y: 12, scale: 0.5, duration: 0.45, ease: "back.out(2)" },
            "<",
          )
          .to([stem, bead], { opacity: 0, duration: 0.35 }, "-=0.1");
      } else {
        tl.to(
          stem,
          { scaleY: 0, duration: 0.9, ease: "power2.inOut" },
          "+=0.6",
        ).to(
          bead,
          { y: 0, scale: 0.3, duration: 0.9, ease: "power2.inOut" },
          "<",
        );
      }
    },
    [dropFrom, reduced],
  );

  /** Najechanie na link = farba zbiera się dokładnie pod nim. */
  const dripUnder = (el: HTMLElement, weight: number) => {
    const r = el.getBoundingClientRect();
    drip(r.left + r.width / 2, weight);
  };

  // Przewijanie nasącza pasek: rośnie warstwa farby, przy szarpnięciach kapie.
  useEffect(() => {
    if (reduced) return;
    let last = window.scrollY;
    let saturation = 0;
    let ticking = false;

    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = window.scrollY;
        const v = Math.abs(y - last);
        last = y;
        headerRef.current?.classList.toggle("is-scrolled", y > 24);

        const level = gsap.utils.clamp(0, 1, y / 1400);
        headerRef.current?.style.setProperty("--paint-level", String(level));

        saturation += v;
        if (saturation > 620) {
          saturation = 0;
          drip(
            gsap.utils.random(60, window.innerWidth - 60),
            gsap.utils.clamp(0.2, 1, v / 45),
          );
        }
        ticking = false;
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [drip, reduced]);

  // Sekcja widoczna w viewport = podświetlony link (nav-state-active).
  useEffect(() => {
    const targets = LINKS.map((l) => document.getElementById(l.id)).filter(
      (n): n is HTMLElement => !!n,
    );
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (hit) setActive(hit.target.id);
      },
      { rootMargin: "-45% 0px -45% 0px", threshold: [0, 0.25, 0.5, 1] },
    );
    targets.forEach((t) => io.observe(t));
    return () => io.disconnect();
  }, []);

  // Escape zamyka menu mobilne (escape-routes).
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <header ref={headerRef} className="nav" data-open={open}>
        <a
          className="nav__mark"
          href="#top"
          onPointerEnter={(e) => dripUnder(e.currentTarget, 0.9)}
        >
          <span className="nav__mark-glyph" aria-hidden="true">
            ⌗
          </span>
          Atelier&nbsp;Nowak
        </a>

        <nav className="nav__links" aria-label="Główna">
          <ul>
            {LINKS.map((l) => (
              <li key={l.id}>
                <a
                  href={`#${l.id}`}
                  aria-current={active === l.id ? "true" : undefined}
                  onPointerEnter={(e) => dripUnder(e.currentTarget, 0.35)}
                  onFocus={(e) => dripUnder(e.currentTarget, 0.35)}
                  onClick={(e) => dripUnder(e.currentTarget, 1)}
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <a
          className="nav__cta"
          href="#kontakt"
          onPointerEnter={(e) => dripUnder(e.currentTarget, 0.75)}
          onFocus={(e) => dripUnder(e.currentTarget, 0.75)}
        >
          Zamów obraz
        </a>

        <button
          className="nav__burger"
          aria-expanded={open}
          aria-controls="menu-mobilne"
          aria-label={open ? "Zamknij menu" : "Otwórz menu"}
          onClick={() => {
            setOpen((o) => !o);
            drip(window.innerWidth - 44, 1);
          }}
        >
          <span />
          <span />
        </button>

        {/* warstwa farby: nierówna krawędź + zacieki, sklejone filtrem goo */}
        <div className="nav__paint" aria-hidden="true">
          <div className="nav__slab">
            {LUMPS.map((l) => (
              <i
                key={l.x}
                className="nav__lump"
                style={{ left: `${l.x}%`, width: l.r, height: l.r }}
              />
            ))}
          </div>
          {Array.from({ length: DRIP_POOL }, (_, i) => (
            <div key={i} className="drip" ref={registerDrip(i)}>
              <i className="drip__stem" />
              <i className="drip__bead" />
            </div>
          ))}
        </div>
      </header>

      {/* krople w locie — poza headerem, żeby nie były przycinane */}
      <div className="fall-layer" aria-hidden="true">
        {Array.from({ length: FALL_POOL }, (_, i) => (
          <div key={i} className="fall-drop" ref={registerFall(i)} />
        ))}
      </div>

      <div id="menu-mobilne" className="nav-sheet" data-open={open}>
        <ul>
          {[...LINKS, { id: "kontakt", label: "Kontakt" }].map((l, i) => (
            <li key={l.id} style={{ "--i": i } as React.CSSProperties}>
              <a href={`#${l.id}`} onClick={() => setOpen(false)}>
                {l.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
