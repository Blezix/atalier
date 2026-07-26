import type { CSSProperties } from "react";

export type Category = "malarstwo" | "grafika" | "instalacja";

export type Work = {
  id: string;
  title: string;
  year: number;
  medium: string;
  category: Category;
  /** wysokość kafla w gridzie masonry */
  span: 1 | 2 | 3;
  palette: [string, string, string];
  /** wariant kompozycji generowanej w CSS (0–3) */
  recipe: 0 | 1 | 2 | 3;
  note: string;
};

export const CATEGORIES: { id: Category | "wszystko"; label: string }[] = [
  { id: "wszystko", label: "Wszystko" },
  { id: "malarstwo", label: "Malarstwo" },
  { id: "grafika", label: "Grafika" },
  { id: "instalacja", label: "Instalacja" },
];

export const WORKS: Work[] = [
  {
    id: "zaciek-i",
    title: "Zaciek I",
    year: 2025,
    medium: "Akryl na płótnie, 120×90",
    category: "malarstwo",
    span: 3,
    palette: ["#14110F", "#C8412B", "#EFE7D8"],
    recipe: 0,
    note: "Farba lała się szybciej, niż dało się ją zatrzymać.",
  },
  {
    id: "pole-wsteczne",
    title: "Pole wsteczne",
    year: 2024,
    medium: "Tusz, papier czerpany, 70×50",
    category: "grafika",
    span: 2,
    palette: ["#2A2420", "#8A7A5E", "#F7F2E7"],
    recipe: 1,
    note: "Siedem odbitek, każda słabsza — to była cała treść.",
  },
  {
    id: "oddech-plotna",
    title: "Oddech płótna",
    year: 2025,
    medium: "Olej, pigment, 150×150",
    category: "malarstwo",
    span: 2,
    palette: ["#C8412B", "#8F2B1B", "#E2D6BE"],
    recipe: 2,
    note: "Podobrazie zostało napięte dopiero po wyschnięciu.",
  },
  {
    id: "sala-sucha",
    title: "Sala sucha",
    year: 2023,
    medium: "Instalacja, 6 × 4 m",
    category: "instalacja",
    span: 3,
    palette: ["#14110F", "#6D6155", "#EFE7D8"],
    recipe: 3,
    note: "Widz wchodzi w środek jeszcze mokrej pracy.",
  },
  {
    id: "notacja-8",
    title: "Notacja 8",
    year: 2024,
    medium: "Sitodruk, 50×70",
    category: "grafika",
    span: 2,
    palette: ["#3A322C", "#C8412B", "#F7F2E7"],
    recipe: 1,
    note: "Osiem przebiegów, żeby czerń przestała być płaska.",
  },
  {
    id: "kropla-dluga",
    title: "Kropla długa",
    year: 2026,
    medium: "Akryl, płótno surowe, 200×80",
    category: "malarstwo",
    span: 3,
    palette: ["#14110F", "#C8412B", "#E2D6BE"],
    recipe: 0,
    note: "Jedna kropla, cztery metry ściany, siedem godzin.",
  },
  {
    id: "obieg",
    title: "Obieg",
    year: 2025,
    medium: "Instalacja kinetyczna",
    category: "instalacja",
    span: 2,
    palette: ["#8A7A5E", "#14110F", "#EFE7D8"],
    recipe: 2,
    note: "Farba wraca do zbiornika i spada jeszcze raz.",
  },
  {
    id: "margines",
    title: "Margines",
    year: 2023,
    medium: "Tusz, gwasz, 40×30",
    category: "grafika",
    span: 1,
    palette: ["#2A2420", "#E2D6BE", "#F7F2E7"],
    recipe: 3,
    note: "Cała praca dzieje się poza kadrem.",
  },
  {
    id: "plama-matka",
    title: "Plama matka",
    year: 2026,
    medium: "Pigment, spoiwo, 180×140",
    category: "malarstwo",
    span: 2,
    palette: ["#C8412B", "#14110F", "#EFE7D8"],
    recipe: 2,
    note: "Z tej jednej plamy wyszły wszystkie pozostałe.",
  },
];

/**
 * Kompozycja kafla budowana wyłącznie z gradientów — zero plików graficznych.
 * Wszystko w jednostkach względnych, żeby kompozycja skalowała się razem
 * z kaflem (kafle mają trzy różne wysokości).
 */
export function artStyle(work: Work): CSSProperties {
  const [a, b, c] = work.palette;
  const recipes = [
    // gruba warstwa farby u góry i zacieki spływające spod niej
    `linear-gradient(180deg, ${a} 0 21%, transparent 21%),
     radial-gradient(5% 24% at 15% 30%, ${a} 62%, transparent 64%),
     radial-gradient(3.5% 38% at 31% 36%, ${a} 62%, transparent 64%),
     radial-gradient(6% 18% at 52% 27%, ${b} 62%, transparent 64%),
     radial-gradient(3% 50% at 69% 40%, ${a} 62%, transparent 64%),
     radial-gradient(4.5% 28% at 87% 32%, ${a} 62%, transparent 64%),
     radial-gradient(13% 10% at 31% 78%, ${b}cc 60%, transparent 62%),
     radial-gradient(6% 5% at 45% 88%, ${a}99 60%, transparent 62%),
     linear-gradient(160deg, ${c}, ${c})`,
    // raster sitodruku: punkty, przesunięty blok koloru, delikatna siatka
    `radial-gradient(circle at 50% 50%, ${a} 26%, transparent 28%) 0 0 / 16px 16px,
     linear-gradient(112deg, transparent 36%, ${b}55 36% 49%, transparent 49%),
     repeating-linear-gradient(0deg, ${a}14 0 1px, transparent 1px 10px),
     linear-gradient(200deg, ${c}, ${c})`,
    // plama matka i jej potomstwo
    `radial-gradient(37% 29% at 41% 43%, ${a} 0 72%, transparent 74%),
     radial-gradient(15% 12% at 66% 63%, ${a} 0 70%, transparent 72%),
     radial-gradient(8% 6% at 25% 71%, ${b} 0 70%, transparent 72%),
     radial-gradient(4% 3% at 73% 29%, ${b} 0 70%, transparent 72%),
     radial-gradient(110% 85% at 32% 22%, ${b}26, transparent 62%),
     linear-gradient(180deg, ${c}, ${c})`,
    // przestrzeń wystawiennicza: podłoga, pion, światło
    `linear-gradient(0deg, ${a} 0 15%, transparent 15%),
     linear-gradient(90deg, transparent 0 47%, ${a} 47% 49.5%, transparent 49.5%),
     radial-gradient(66% 38% at 50% 12%, ${b}66, transparent 72%),
     repeating-linear-gradient(90deg, ${a}0f 0 1px, transparent 1px 24px),
     linear-gradient(180deg, ${c}, ${b}1f)`,
  ];
  return { background: recipes[work.recipe] };
}
