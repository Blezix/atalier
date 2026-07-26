import { useRef } from "react";
import gsap from "gsap";
import { splat } from "../lib/paint";
import { useReducedMotion } from "../hooks/useReducedMotion";

export function Contact() {
  const reduced = useReducedMotion();
  const ctaRef = useRef<HTMLAnchorElement>(null);

  // Kliknięcie zostawia ślad dokładnie tam, gdzie padło.
  const mark = (e: React.MouseEvent) => {
    if (reduced) return;
    splat(e.clientX, e.clientY, {
      radius: 22,
      color: "vermilion",
      alpha: 0.42,
      satellites: 7,
    });
    gsap.fromTo(
      ctaRef.current,
      { scale: 0.97 },
      { scale: 1, duration: 0.45, ease: "elastic.out(1, 0.45)" },
    );
  };

  return (
    <section
      className="section contact"
      id="kontakt"
      aria-labelledby="kontakt-tytul"
    >
      <p className="section__eyebrow">05 — Kontakt</p>
      <h2 id="kontakt-tytul" className="contact__title">
        Napisz, zanim
        <br />
        wyschnie
      </h2>

      <a
        ref={ctaRef}
        className="contact__cta"
        href="mailto:atelier@nowak.art"
        onClick={mark}
      >
        <span>atelier@nowak.art</span>
        <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true">
          <path
            d="M5 21L21 5M9 5h12v12"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </a>

      <div className="contact__cols">
        <div>
          <h3>Pracownia</h3>
          <p>
            ul. Zabłocie 22/4
            <br />
            30-701 Kraków
            <br />
            wt–pt, 11:00–18:00
          </p>
        </div>
        <div>
          <h3>Reprezentacja</h3>
          <p>
            Galeria Poziom −1, Warszawa
            <br />
            kontakt: biuro@poziom-1.pl
          </p>
        </div>
        <div>
          <h3>Gdzie indziej</h3>
          <ul className="contact__links">
            <li>
              <a className="link-underline" href="#kontakt">
                Instagram
              </a>
            </li>
            <li>
              <a className="link-underline" href="#kontakt">
                Behance
              </a>
            </li>
            <li>
              <a className="link-underline" href="#kontakt">
                Newsletter
              </a>
            </li>
          </ul>
        </div>
      </div>

      <footer className="footer">
        <p>© {new Date().getFullYear()} Atelier Nowak</p>
        <p>Wszystkie plamy na tej stronie są prawdziwe.</p>
      </footer>
    </section>
  );
}
