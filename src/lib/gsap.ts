import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

// Jedno tempo dla całej strony (motion-consistency).
gsap.defaults({ ease: "power3.out", duration: 0.6 });

export { gsap, ScrollTrigger };
