# Roastline Features

## CLIENT-SIDE FEATURES

There is no admin side. Roastline is a single-user, frontend-only app.

### Studio
* [x] Free-text craving description
* [x] Flavor notes you love (10 options) and notes to avoid (6 options)
* [x] Bean choice: own dark roast, barista's choice or one of 6 curated beans
* [x] Milk choice: 5 milks or black
* [x] Roast preference selector
* [x] Equipment selector: espresso machine, Moka pot, AeroPress, V60, French press, cold brew
* [x] Serving temperature: hot, warm, iced
* [x] Strength slider (1 to 5)
* [x] Three one-tap quick orders
* [x] Local recipe engine that returns a drink name, tagline, barista note, bean, milk guidance, brew specs, flavor balance, tasting notes, steps and finishing tips
* [x] Input validation with an accessible error message
* [x] Flavor balance diamond chart
* [x] Brew timer with start, pause, resume, previous, next, reset and auto-advance
* [x] Per-step timer start and manual step check-off
* [x] Dial-in coach with five ratings that adjust grind, temperature, time, dose or ratio and rebuild the steps
* [x] "What changed and why" list after each adjustment
* [x] Signature brew lock-in
* [x] Learned taste profile and dial-in history with reset
* [x] Ask Nico chat with suggested questions and rule-based answers that use the current recipe numbers
* [x] Shopping list dialog with checkable items and copy to clipboard
* [x] Copy recipe as plain text
* [x] Favorite toggle on the open recipe

### Journal
* [x] Every crafted recipe saved automatically
* [x] Seeded with 6 sample recipes
* [x] Filter by All or Favorites
* [x] Search by drink, bean, milk, method or note
* [x] Sort by newest, oldest, name or favorites first
* [x] Favorite and unfavorite
* [x] Rename a recipe
* [x] Add and edit a personal tasting note
* [x] Duplicate a recipe
* [x] Delete a recipe with a two-step confirmation
* [x] Open a saved recipe in the Studio
* [x] Restore the sample recipes

### Beans
* [x] Six-bean catalog with a master and detail layout
* [x] Body, sweetness, bitterness and acidity scales
* [x] Origin, elevation, notes and best-for guidance
* [x] "Brew with this bean" sends the bean and roast to the Studio order

### Milk
* [x] Six-milk comparison on a shared temperature scale
* [x] Texture, sweetness, pairing and barista notes
* [x] "Pair in Studio" sends the milk to the Studio order

### Platform
* [x] Hash-based navigation (`#/studio`, `#/journal`, `#/beans`, `#/milk`)
* [x] Everything persisted in `localStorage` and synced across tabs
* [x] Works fully offline with no network calls
* [x] Responsive layout with sidebar, icon rail and bottom dock
* [x] Keyboard navigation, skip link, visible focus and screen-reader labels
* [x] Reduced-motion support
* [x] Error boundary with reload

## MISSING FEATURES (by priority)

* [ ] Export and import the journal and taste profile as a JSON file
* [ ] Real recipe generation through an optional, user-supplied AI connection
* [ ] Custom beans and milks added by the user
* [ ] Editing brew specs directly on a saved recipe
* [ ] Brew log with a rating, date and photo for each time a recipe is made
* [ ] Imperial units toggle (oz, °F)
* [ ] Scale a recipe for 2 or more cups
* [ ] Audible and vibration alert when a timer step ends
* [ ] Keep-screen-awake while brewing
* [ ] Grinder-specific grind settings (clicks or numbers)
* [ ] Water recipe and filter guidance
* [ ] Bean inventory with roast date and freshness reminders
* [ ] Print-friendly and shareable recipe card
* [ ] Installable PWA with offline caching
* [ ] Light theme and a text-size setting
* [ ] Localization
* [ ] Automated tests for the recipe engine and the stores
