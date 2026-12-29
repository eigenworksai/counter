# Counter — a locked-session tally counter PWA

A mobile-first counting app: one locked session at a time, with a stopwatch, laps,
and local history. Built with React 19 + TypeScript + Vite + Tailwind CSS + shadcn/ui.

## Features

- **Locked sessions** — the app shows nothing until you enter; exiting saves the session and wipes the screen
- **Count** — increment/decrement with a configurable step (1 / 5 / 10), big tap-friendly controls
- **Stopwatch** — starts with the session, drift-free timestamp math, pause/reset
- **Laps** — capture count + elapsed time per lap, review them inside each saved session
- **History** — sessions persist in `localStorage` (last 200), expandable per-session laps, delete one or clear all
- **Settings** — start value, timer visibility, sound, haptics, dark mode; all persisted
- **PWA** — installable, offline-capable service worker
- **Responsive** — mobile-first, adapts to desktop

## Develop

```bash
npm install
npm run dev        # local dev server
npm run build      # production build in dist/
npm run preview    # serve the production build
```

The `prebuild` script generates the PWA icons into `public/icons/` procedurally (coral disc + "1+" glyph) — pure Node with no dependencies, so the repo contains no binary assets.

## Data & privacy

All data (sessions, settings) lives in the browser's `localStorage` on your device. No account, no server, no tracking. Clearing browser data deletes the history.

## Deploy

Static build — deploy `dist/` anywhere (Vercel, Netlify, GitHub Pages, any static host):

```bash
npm run build
```

Framework preset: **Vite**. Build command: `npm run build`. Output directory: `dist`.

## Structure

```
src/
  App.tsx                screen state machine (lock / counter / history / settings)
  main.tsx               entry
  index.css              theme tokens (coral + cream), keyframes
  components/
    CounterScreen.tsx    main counting workspace
    LockScreen.tsx       locked entry screen
    HistoryScreen.tsx    saved sessions + laps
    SettingsScreen.tsx   step, start value, toggles
    ui/                  shadcn/ui components in use
  hooks/
    useCounterSession.ts count / timer / laps logic
  lib/
    storage.ts           localStorage persistence
    utils.ts             cn()
  types/
    counter.ts           Session, Lap, Settings types
scripts/
  generate-icons.mjs       generates the PWA icons into public/icons/ (pure Node, no deps)
```
