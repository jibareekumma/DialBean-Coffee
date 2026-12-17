# Roastline Audit Report (original project)

This report describes the project exactly as it was delivered, before any change. It is kept as a record of what was removed and why.

## 1. What the platform is and who it is for

Roastline is a single-page "specialty coffee crafting studio". A visitor describes what they are craving (strength, flavors they love, flavors they hate, the beans and milk they have at home, their equipment) and an AI barista named Nico returns a complete drink recipe: a drink name, the best bean and roast, milk steaming guidance, exact brew specs (dose, yield, ratio, water temperature, time, grind), a flavor profile, tasting notes, 4 to 5 timed brewing steps and two finishing tips.

After a recipe exists the visitor can run a live step-by-step brew timer, ask Nico follow-up questions in a chat, rate the cup ("Too Bitter", "Too Sour", "Too Weak", "Too Strong", "Perfect") so Nico adjusts the recipe and learns a taste profile, generate a shopping list, copy the recipe as text, and save it to a recipe journal.

It is for home coffee enthusiasts who own some beans, a milk or milk alternative and a brewing device (espresso machine, Moka pot, AeroPress, V60, French press or cold brew setup) and want guidance instead of trial and error.

It was generated inside Google AI Studio (see `metadata.json`, `.env.example`, the README banner and the `aistudio-build` user agent in `server.ts`).

## 2. Tech stack, folder structure and routing

### Stack

| Area | Technology |
| --- | --- |
| UI | React 19, TypeScript (loose config, `allowJs`, no `strict`) |
| Build | Vite 8 with `@vitejs/plugin-react` |
| Styling | Tailwind CSS 4 (`@tailwindcss/vite`) with utility classes in JSX, plus a small `index.css` |
| Icons | `lucide-react` |
| Motion | `motion` (Framer Motion) used in one component |
| Fonts | Google Fonts CDN (Fraunces, Plus Jakarta Sans, JetBrains Mono) loaded from `index.html` |
| Server | Express 4 run through `tsx server.ts`, Vite in middleware mode during development |
| AI | `@google/genai` (Gemini) called from the server |
| Database and auth | Firebase 13 (Authentication with Google popup, Firestore) |
| Tooling | `eslint` with `@firebase/eslint-plugin-security-rules`, `bun.lock` |

### Folder structure

```
coffee-project/
  server.ts                    Express server and all AI endpoints
  firestore.rules              Firestore security rules
  DRAFT_firestore.rules        Byte-identical copy of firestore.rules
  firestore.rules.test.ts      List of adversarial cases (no runner wired up)
  firebase-blueprint.json      Entity schema for Firestore
  firebase-applet-config.json  Firebase web config (project id, api key, auth domain, database id)
  security_spec.md             Written security specification
  metadata.json                AI Studio applet metadata
  .env.example                 GEMINI_API_KEY and APP_URL
  eslint.config.js             Firebase rules lint only
  vite.config.ts               Vite config with Tailwind and an asset-copy plugin
  index.html                   Document shell, Google Fonts, meta tags
  src/
    main.tsx                   Entry point
    App.tsx                    Page composition and journal logic
    index.css                  Tailwind import, theme fonts, reduced-motion rule
    types/coffee.ts            Shared types
    data/coffeeCatalog.ts      Beans, milks, presets, option lists
    lib/firebase.ts            Firebase init, auth helpers, error wrapper
    lib/firebaseRecipes.ts     Firestore reads, writes and subscriptions
    context/FirebaseContext.tsx Auth state, journal and taste memory provider
    components/                Header, BaristaStudio, BrewTimer, TasteMemoryPanel,
                               RecipeJournal, OriginCatalog, MilkLab,
                               ShoppingListModal, SavedRecipesDrawer,
                               ResilientImage, ErrorBoundary
    assets/images/             4 JPEG photos
```

### Routing

There is no router. The app is one long page made of five stacked sections (hero, Barista Studio, Recipe Journal, Origin Beans, Milk Lab). The header and footer links are in-page anchors (`#barista-studio`, `#recipe-journal`, `#origin-beans`, `#milk-lab`) and `scrollIntoView` is used for the "Consult the Barista" button and when a bean, milk or saved recipe is sent to the studio. In production the Express server returns `index.html` for every path.

## 3. Backend details

### API endpoints (all in `server.ts`)

| Method and path | Request body | Success response | Errors |
| --- | --- | --- | --- |
| `POST /api/barista/craft` | `message`, `likedNotes[]`, `avoidNotes[]`, `beanChoice`, `roastLevel`, `milkChoice`, `brewMethod`, `strength` (1 to 5), `temperature` | `{ recipe }` matching a strict JSON schema (drink name, tagline, greeting, bean, milk, brew specs, flavor profile, notes, steps, pro tips) | 400 when there is no message and no liked note, 502 on an empty model reply, upstream status passthrough, otherwise 500 |
| `POST /api/barista/chat` | `question`, `recipeContext`, `history[]` (last 8 turns used) | `{ reply }` (2 to 4 sentences) | 400 on an empty question, 502 on an empty reply, 500 |
| `POST /api/barista/dial-in` | `recipe`, `rating` (one of five), `dialInHistory[]` (last 8), `currentTasteProfile` | `{ dialInResult }` with coach note, 1 to 3 adjustments, updated brew specs, milk guidance, flavor profile and steps, signature name and taste profile | 400 on an invalid rating or missing recipe, 502, 500 |

There are no other routes. Outside production the server mounts Vite middleware; in production it serves `dist/` statically with a catch-all to `index.html`. It listens on `PORT` (default 3000) on `0.0.0.0`.

All three endpoints call the Gemini model `gemini-4-hydrogen` with a "Nico" system prompt, low thinking level and a retry wrapper (up to 2 retries with exponential backoff, no retry on 4xx except 429). The craft and dial-in endpoints force JSON output with a response schema.

### Data models

TypeScript models (`src/types/coffee.ts`): `BaristaRecipe`, `BrewStep`, `TasteRating`, `DialInAdjustment`, `DialInAttempt`, `TasteMemoryState`, `CraftPreferences`, `ChatMessage`, `BeanProfile`, `MilkProfile`.

Firestore collections (see `firebase-blueprint.json` and `firestore.rules`):

- `users/{uid}`: `uid`, `displayName`, `createdAt`, `updatedAt`.
- `users/{uid}/recipes/{recipeId}`: `ownerId`, `drinkName`, `tagline`, `baristaGreeting`, `isFavorite`, `sourcePrompt`, `personalNotes`, `recommendedBean`, `milkGuidance`, `brewSpecs`, `flavorProfile`, `tastingNotes` (max 8), `steps` (1 to 12), `proTips` (max 6), `createdAt`, `updatedAt`.
- `users/{uid}/tasteMemory/current`: `ownerId`, `summary`, `grindPreference`, `tempPreference`, `strengthPreference`, `dislikes`, `likes`, `hasSignatureBrew`, `signatureBrewName`, `signatureBrewDrinkName`, `signatureBrewSummary`, `attempts` (last 20), timestamps.

Security rules: default deny, owner-only access that also requires a verified email, strict field allow-lists and size limits, and updates to recipes limited to `isFavorite`, `personalNotes` and `updatedAt`.

### Authentication flow

1. `FirebaseProvider` subscribes to `onAuthStateChanged`.
2. "Sign In" (header, journal and recipe panel) opens a Google popup via `signInWithPopup`.
3. On sign-in `ensureUserProfile` creates or refreshes `users/{uid}`.
4. Signed in: crafted recipes are auto-saved to Firestore, the journal and taste memory are live Firestore subscriptions, and favorites and notes are synced.
5. Signed out: recipes are saved to `localStorage` (`roastline_saved_recipes_v1`), taste memory to `roastline_taste_memory_v1`, and the Recipe Journal section shows a sign-in wall.
6. "Sign Out" calls `signOut`.

There are no tokens handled by the app itself and no protected routes, only conditional rendering on `user`.

### Third-party services

- Google Gemini API (server-side, via `@google/genai`).
- Firebase Authentication (Google provider).
- Cloud Firestore (named database `ai-studio-roastlinespecial-...`).
- Google Fonts CDN.
- Google AI Studio hosting and secrets injection.

### Environment variables and secrets

| Name | Where | Purpose |
| --- | --- | --- |
| `GEMINI_API_KEY` | `server.ts`, `.env.example` | Gemini access; the server throws if it is missing or still the placeholder |
| `APP_URL` | `.env.example` | Declared, never read in code |
| `PORT` | `server.ts` | Listen port |
| `NODE_ENV` | `server.ts` | Switches between Vite middleware and static serving |
| `DISABLE_HMR` | `vite.config.ts` | AI Studio flag controlling HMR and file watching |

`firebase-applet-config.json` is committed and contains the Firebase project id, web API key, auth domain, app id, storage bucket, sender id, OAuth client id and the Firestore database id.

### Databases

Cloud Firestore (remote) and `localStorage` (browser) with the two keys above.

### Issues noticed during the audit

- `SavedRecipesDrawer.tsx` is never rendered.
- `Header` receives `onJumpToStudio` but ignores it.
- `npm start` runs `node server.ts`, which cannot execute TypeScript.
- `DRAFT_firestore.rules` is identical to `firestore.rules`.
- `firestore.rules.test.ts` only exports data; no test runner is installed.
- The recipe history is split between two stores (Firestore when signed in, `localStorage` when not) with separate UI paths.
- Google Fonts are fetched from a CDN on every load.
- The project was already `.ts` and `.tsx` only (no `.js` or `.jsx` sources), but `tsconfig.json` had no `strict` flag and `allowJs` was on.
- `vite.config.ts` and `index.html` reference AI Studio specifics.

## 4. Pages and components

The app is a single page.

| File | What it does |
| --- | --- |
| `App.tsx` | Holds craft preferences, the active recipe and the local saved list. Renders the hero (headline, two buttons, photo, four capability stats), then the four sections and a footer. Handles favoriting and locking a signature brew for signed-in and signed-out users. |
| `Header.tsx` | Sticky top bar with wordmark, four anchor links (journal link shows a count) and a Sign In or Sign Out button. |
| `BaristaStudio.tsx` | The core feature. A form (craving text, liked notes, avoid notes, bean, milk, roast segmented control, brew method, serving temperature, strength slider, three preset chips) that calls `/api/barista/craft`. Shows the recipe: header actions (copy, shopping list, save or favorite), barista commentary, spec grid, flavor bars, tasting notes, bean and milk guidance, numbered steps with check boxes and per-step timer buttons, pro tips, the taste memory panel and the follow-up chat (`/api/barista/chat`). Also contains loading, error and empty states. |
| `BrewTimer.tsx` | Countdown timer across all steps with start, pause, resume, previous, next and reset, overall and per-step progress, auto-advance and a finished state. |
| `TasteMemoryPanel.tsx` | Five one-tap ratings calling `/api/barista/dial-in`, a "what changed and why" list, a signature brew banner (animated with `motion`), the learned taste profile and the dial-in history with a reset. |
| `RecipeJournal.tsx` | Signed-in only. Lists Firestore recipes with All and Favorites filter, text search, favorite toggle, delete, editable personal tasting note and "Load Recipe into Studio". Shows a sign-in wall otherwise. |
| `OriginCatalog.tsx` | Six bean cards (image or generated roast-curve graphic, notes, acidity and body) with "Load Bean in Studio". |
| `MilkLab.tsx` | Intro with stats and photo plus six milk cards (target temperature, texture, sweetness, pairings, note) with "Pair in Studio". |
| `ShoppingListModal.tsx` | Dialog with a generated grocery and gear list (beans, milks, equipment, optional pantry accents), checkable items and copy to clipboard. |
| `SavedRecipesDrawer.tsx` | Slide-over list of locally saved recipes. Unused. |
| `ResilientImage.tsx` | Image with a text fallback on load error. |
| `ErrorBoundary.tsx` | Full-page error screen with a reload button. |
| `FirebaseContext.tsx` | Auth, journal and taste memory provider. |
