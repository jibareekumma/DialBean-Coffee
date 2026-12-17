# Roastline

Roastline is a frontend-only coffee studio built with React, TypeScript and Vite. Describe what you are craving, and a local barista engine named Nico returns a complete recipe with exact grams, temperatures, timed steps, a flavor chart and finishing tips. Brew along with the timer, rate the cup to dial the recipe in, and keep every drink in a journal.

There is no server, no account and no network call. All data lives in your browser.

## Run it

```bash
npm install
npm run dev
```

Other scripts:

```bash
npm run lint
npm run build
npm run preview
```

`npm run lint` and `npm run build` both run `tsc --noEmit` in strict mode.

## Views

| Route | What it does |
| --- | --- |
| `#/studio` | Order form, recipe sheet, brew timer, dial-in coach, chat and taste profile |
| `#/journal` | Saved recipes with search, filter, sort, rename, notes, duplicate and delete |
| `#/beans` | Six-bean catalog that loads a bean into your order |
| `#/milk` | Milk comparison on a shared temperature scale |

Routing is hash-based and handled in `src/lib/router.ts`.

## How it works

```
src/
  main.tsx, App.tsx        Entry and route switch
  types/coffee.ts          All shared types
  data/catalog.ts          Beans, milks, presets and option lists
  data/seed.ts             Sample journal orders and default state
  engine/                  Local barista logic
    crafting.ts            Recipe generator
    dialIn.ts              Rating-based adjustments and taste profile
    chat.ts                Rule-based answers
    shopping.ts            Shopping list and recipe text
    util.ts                Formatting helpers
  lib/
    store.ts               Generic typed localStorage store
    validators.ts          Runtime guards for stored data
    data.ts                Journal, taste and session stores with hooks and actions
    useBrewSession.ts      Timer state machine
    router.ts              Hash router
  components/              Views and UI pieces
  styles/                  tokens.css, base.css, app.css
```

### Local data layer

State is held in three `localStorage` keys, each validated on load and replaced with defaults if the stored data is invalid:

- `roastline.journal.v2`: recipes, seeded with six samples on first run
- `roastline.taste.v2`: dial-in history and learned preferences
- `roastline.session.v2`: current order form and the open recipe

Use "Restore sample recipes" at the bottom of the Journal to reset the journal.

### Recipe engine

The engine is deterministic. It scores the curated beans against your liked and avoided notes and roast, then builds brew specs from per-method tables (dose, ratio, time and temperature scale with strength and roast). Dial-in changes one or two variables per rating and rebuilds the steps.

## Design system

The palette is defined as CSS variables in `src/styles/tokens.css`:

| Variable | Value | Role |
| --- | --- | --- |
| `--navy` | `#14171F` | Backgrounds |
| `--slate` | `#3C4A5C` | Cards, panels, borders |
| `--orange` | `#FF7A1A` | The single accent |
| `--paper` | `#F7F4EF` | Text on dark surfaces |

Orange is used for primary buttons, active states and key highlights, and only as text on the navy background. Motion respects `prefers-reduced-motion`. Fonts are system stacks, so nothing is downloaded.

## Notes

- `AUDIT_REPORT.md` documents the original full-stack project before the rewrite.
- `FEATURES.md` lists what the app does and what is missing.
