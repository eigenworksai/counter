# Counter

A mobile-first, installable tally counter PWA. Nothing is visible until you enter — then count up/down, save laps, run a stopwatch, and exit back to a locked start screen with your session auto-saved.

## Features

- **Locked start screen** — the counter, timer, and laps stay hidden until you tap *Enter counter*; *Exit* returns to the locked screen and silently saves the session
- **Count up / down** with configurable step (1 / 5 / 10), start value, tick sound, and haptic feedback
- **Two-tap reset** — first tap arms, second tap within 3 s confirms, so counts are never lost accidentally
- **Laps** — flag button saves the current count with elapsed time and wall-clock timestamp; laps are individually deletable
- **Drift-free stopwatch** — timestamp-driven (not interval counting), so it stays accurate when the tab is backgrounded; each lap stores its own elapsed time
- **Session history** — every exit auto-saves final count, laps, and timer total; expandable per session, deletable per entry
- **Settings** — step size, start value, show/hide timer, tick sound, vibration, dark mode
- **PWA** — installable with offline support; service worker is network-first for the app shell so new deployments take effect immediately

## Tech stack

React 19 · TypeScript · Vite · Tailwind CSS · shadcn/ui (Switch, Label) · vite-plugin-pwa · lucide-react

## Run locally

```bash
npm install
npm run dev        # http://localhost:3000
```

```bash
npm run build      # production build in dist/
npm run preview    # serve the production build
```

The `prebuild` script decodes the base64-encoded PWA icon sources in `icons-src/` into `public/icons/` (icons are stored as base64 text so they survive text-only transports).

## Data & privacy

All data (sessions, settings) lives in the browser's `localStorage` on your device. No account, no server, no tracking. Clearing browser data deletes the history.

## Deploy

Any static host works — the build output is plain `dist/`:

- **Vercel**: import the repo, framework preset *Vite* is auto-detected, build command `npm run build`, output directory `dist`
- **Netlify / Cloudflare Pages / GitHub Pages**: same build command and output directory

## Project structure

```
src/
  App.tsx                  screen state machine (lock / counter / history / settings)
  components/
    LockScreen.tsx         locked entry screen
    CounterScreen.tsx      counting workspace
    HistoryScreen.tsx      saved sessions
    SettingsScreen.tsx     step, start value, sound, haptics, theme
    ui/                    shadcn/ui components actually used (switch, label)
  hooks/
    useCounterSession.ts   counting + timestamp-driven timer logic
  lib/
    storage.ts             localStorage persistence
    utils.ts               cn()
  types/
    counter.ts             Session, Lap, Settings types
scripts/
  generate-icons.mjs       decodes icons-src/*.b64 into public/icons/
icons-src/                 base64-encoded PWA icons
```
