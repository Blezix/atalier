export type ShowType = "solo" | "zbiorowa" | "targi";

export type Show = {
  year: number;
  title: string;
  venue: string;
  city: string;
  type: ShowType;
  /** wystawa jeszcze nie otwarta */
  upcoming?: boolean;
  note?: string;
};

/** Wybór 12 z 18 — od najnowszej. */
export const SHOWS: Show[] = [
  {
    year: 2026,
    title: "Plama matka",
    venue: "Galeria Poziom −1",
    city: "Warszawa",
    type: "solo",
    upcoming: true,
    note: "Otwarcie 14 listopada, dziewięć płócien z ostatnich dwóch lat.",
  },
  {
    year: 2026,
    title: "Materia pierwsza",
    venue: "Muzeum Sztuki Współczesnej",
    city: "Kraków",
    type: "zbiorowa",
  },
  {
    year: 2025,
    title: "Cztery metry ściany",
    venue: "Cricoteka",
    city: "Kraków",
    type: "solo",
    note: "Jedna praca, jedna ściana, sześć tygodni schnięcia na widoku.",
  },
  {
    year: 2025,
    title: "Warsaw Gallery Weekend",
    venue: "Poziom −1",
    city: "Warszawa",
    type: "targi",
  },
  {
    year: 2025,
    title: "Podobrazie",
    venue: "BWA Wrocław",
    city: "Wrocław",
    type: "zbiorowa",
  },
  {
    year: 2024,
    title: "Notacje",
    venue: "Galeria Labirynt",
    city: "Lublin",
    type: "solo",
  },
  {
    year: 2024,
    title: "Papier, który przyjmuje",
    venue: "Muzeum Papiernictwa",
    city: "Duszniki-Zdrój",
    type: "zbiorowa",
  },
  {
    year: 2023,
    title: "Sala sucha",
    venue: "Zabłocie 22",
    city: "Kraków",
    type: "solo",
    note: "Instalacja w pracowni, wejście po jednej osobie.",
  },
  {
    year: 2023,
    title: "Viennacontemporary",
    venue: "Messe Wien",
    city: "Wiedeń",
    type: "targi",
  },
  {
    year: 2022,
    title: "Wilgoć",
    venue: "Galeria Szara",
    city: "Katowice",
    type: "zbiorowa",
  },
  {
    year: 2021,
    title: "Pierwsze dwanaście warstw",
    venue: "Galeria Sztuki Współczesnej",
    city: "Opole",
    type: "solo",
  },
  {
    year: 2019,
    title: "Debiuty",
    venue: "ASP Kraków",
    city: "Kraków",
    type: "zbiorowa",
  },
];

export const SHOW_LABEL: Record<ShowType, string> = {
  solo: "Solowa",
  zbiorowa: "Zbiorowa",
  targi: "Targi",
};
