import { useCallback, useState } from "react";
import { GooDefs } from "./components/GooDefs";
import { Preloader } from "./components/Preloader";
import { PaintLayer } from "./components/PaintLayer";
import { CursorBrush } from "./components/CursorBrush";
import { DrippingNav } from "./components/DrippingNav";
import { Hero } from "./components/Hero";
import { Works } from "./components/Works";
import { Process } from "./components/Process";
import { Shows } from "./components/Shows";
import { Atelier } from "./components/Atelier";
import { Contact } from "./components/Contact";
import "./styles/sections.css";

export default function App() {
  const [ready, setReady] = useState(false);
  const done = useCallback(() => setReady(true), []);

  return (
    <>
      <GooDefs />
      <Preloader onDone={done} />
      <PaintLayer />
      <CursorBrush />

      <a className="skip-link" href="#prace">
        Przejdź do prac
      </a>

      <DrippingNav />

      <main className="shell">
        <Hero ready={ready} />
        <Works />
        <Process />
        <Shows />
        <Atelier />
        <Contact />
      </main>
    </>
  );
}
