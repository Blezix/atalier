# Atelier — portfolio artystyczne

Vite + React + TS. Motyw: płótno i tusz. Zero plików graficznych — całą
grafikę robią gradienty, canvas i SVG.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build
```

## Co tu się dzieje

| Element        | Plik                         | Uwagi                                                                          |
| -------------- | ---------------------------- | ------------------------------------------------------------------------------ |
| Kapiący navbar | `components/DrippingNav.tsx` | zacieki sklejane filtrem SVG `goo`, pula 12 zacieków + 10 kropel w locie       |
| Płótno z farbą | `lib/paint.ts`               | jeden canvas na okno, plamy zostają i bardzo powoli schną                      |
| Kursor-pędzel  | `components/CursorBrush.tsx` | przytrzymanie LPM maluje po płótnie (tylko `pointer: fine`)                    |
| Siatka prac    | `components/Works.tsx`       | masonry + filtrowanie z ręcznym FLIP-em (bez pluginu)                          |
| Oś wystaw      | `components/Shows.tsx`       | rail zalewany scrubem; każdy znacznik zostawia na płótnie jedną plamę (`once`) |
| Szuflada pracy | `components/WorkDrawer.tsx`  | szczegóły bez zmiany trasy, Esc zamyka, `inert` gdy zamknięta                  |
| Grafika kafli  | `data/works.ts`              | 4 „przepisy" z gradientów, wszystko w jednostkach względnych                   |

### Kiedy kapie

Zacieki spawnują się przy najechaniu/fokusie na link, kliknięciu i przy
przewijaniu (nasycenie rośnie z przebytą drogą). Cięższa kropla urywa się,
leci w dół i zostawia plamę na canvasie; lżejsza cofa się w górę.
Grubość warstwy farby pod paskiem rośnie z przewinięciem
(`--paint-level`).

### Dostępność

- `prefers-reduced-motion` wyłącza kapanie, kursor-pędzel i preloader;
  strona zostaje w pełni czytelna i statyczna.
- Preloader ma bezpiecznik 3,2 s i zamyka się na dowolny klik/klawisz —
  treść nigdy nie zostaje za kurtyną.
- Natywny kursor zostaje widoczny; pędzel jest tylko dodatkiem.
- Pola dotyku ≥44 px, widoczny focus, aktywna sekcja w nawigacji przez
  `IntersectionObserver`.
