# pompeii

**Pompeii Novena (Nowenna Pompejańska).** A PWA for tracking your progress through the 54-day Pompeii Novena. It works 100% offline, with no backend and no login. All data is stored only in the browser's `localStorage`.

## Features

- **Today:** the day number and novena phase (petition, days 1–27 / thanksgiving, days 28–54), your intention, a progress bar of 54 "beads", and tiles for each part of the rosary. Each part has 5 beads for marking individual decades; tapping the part's name marks all of them at once. A day is complete after the 15 decades of the three required parts; the Luminous Mysteries are optional.
- **Calendar:** a grid of 54 days with color-coded statuses (partial days show the decade count, e.g. 7/15). Tapping a day lets you fill in missed decades. The "Shift dates by +1 day" option extends the novena after a missed day and can be undone.
- **Prayers:** the full order of the day: (1) opening prayers, (2) introductory rosary prayers, (3) the 15 mysteries with optional Dominican clausulae, (4) closing prayers: We Fly to Thy Patronage (Pod Twoją obronę), the petition or thanksgiving prayer (chosen automatically for the day), and 3× the aspiration. The texts are fixed; the font size can be increased.
- **Settings:** edit the intention and start date, dark mode, archive, reset, export/import a backup (JSON).

The app's interface and prayer texts are in Polish.

## Running

```sh
npm install
npm run dev        # development server
npm test           # domain logic tests (Vitest)
npm run build      # typecheck + production build to dist/ (with service worker)
npm run preview    # preview the production build
```

The app is served under `/pompeii/` (GitHub Pages), set via `base` in `vite.config.ts`. The dev server and preview run at `http://localhost:5173/pompeii/` and `http://localhost:4173/pompeii/`.

The icons in `public/` are generated with `npm run icons` (requires `rsvg-convert` from librsvg).

## Structure

```
src/
  domain/      pure logic: dates, the 54-day schedule, state transitions, data validation
  hooks/       useNovenaStorage (localStorage + validation + cross-tab sync), useToday, useTheme, useHashTab
  data/        prayer and mystery texts
  components/  UI elements (tiles, progress bar, dialogs, backup)
  views/       screens: Setup, Today, Calendar, Prayers, Settings
```
