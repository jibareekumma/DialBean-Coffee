import { useMemo, useSyncExternalStore } from "react";
import { buildSeedRecipes, DEFAULT_SESSION, DEFAULT_TASTE_MEMORY } from "../data/seed";
import { makeId } from "../engine/util";
import type {
  BaristaRecipe,
  CraftPreferences,
  RecipeDraft,
  StudioSession,
  TasteMemoryState,
} from "../types/coffee";
import { createPersistedStore } from "./store";
import { isRecipe, isSession, isTasteMemory } from "./validators";

const journalStore = createPersistedStore<BaristaRecipe[]>(
  "roastline.journal.v2",
  buildSeedRecipes,
  (raw) => (Array.isArray(raw) && raw.every(isRecipe) ? raw : null)
);

const tasteStore = createPersistedStore<TasteMemoryState>(
  "roastline.taste.v2",
  () => DEFAULT_TASTE_MEMORY,
  (raw) => (isTasteMemory(raw) ? raw : null)
);

const sessionStore = createPersistedStore<StudioSession>(
  "roastline.session.v2",
  () => DEFAULT_SESSION,
  (raw) => (isSession(raw) ? raw : null)
);

export const useJournal = function (): BaristaRecipe[] {
  const items = useSyncExternalStore(journalStore.subscribe, journalStore.get);
  return useMemo(
    () => [...items].sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [items]
  );
};

export const useTasteMemory = function (): TasteMemoryState {
  return useSyncExternalStore(tasteStore.subscribe, tasteStore.get);
};

export const useSession = function (): StudioSession {
  return useSyncExternalStore(sessionStore.subscribe, sessionStore.get);
};

export const journalActions = {
  create: function (draft: RecipeDraft): BaristaRecipe {
    const now = new Date().toISOString();
    const recipe: BaristaRecipe = {
      ...draft,
      id: makeId("rec"),
      createdAt: now,
      updatedAt: now,
      isFavorite: false,
      sourcePrompt: draft.preferences.message,
      personalNotes: "",
    };
    journalStore.update((items) => [recipe, ...items]);
    return recipe;
  },
  update: function (id: string, patch: Partial<Omit<BaristaRecipe, "id" | "createdAt">>): void {
    const now = new Date().toISOString();
    journalStore.update((items) =>
      items.map((item) => (item.id === id ? { ...item, ...patch, updatedAt: now } : item))
    );
  },
  replace: function (recipe: BaristaRecipe): void {
    const now = new Date().toISOString();
    journalStore.update((items) =>
      items.map((item) => (item.id === recipe.id ? { ...recipe, updatedAt: now } : item))
    );
  },
  remove: function (id: string): void {
    journalStore.update((items) => items.filter((item) => item.id !== id));
    if (sessionStore.get().activeRecipeId === id) {
      sessionStore.update((session) => ({ ...session, activeRecipeId: null }));
    }
  },
  duplicate: function (id: string): BaristaRecipe | null {
    const source = journalStore.get().find((item) => item.id === id);
    if (!source) {
      return null;
    }
    const now = new Date().toISOString();
    const copy: BaristaRecipe = {
      ...source,
      id: makeId("rec"),
      drinkName: `${source.drinkName} (copy)`,
      createdAt: now,
      updatedAt: now,
      isFavorite: false,
    };
    journalStore.update((items) => [copy, ...items]);
    return copy;
  },
  toggleFavorite: function (id: string): void {
    const source = journalStore.get().find((item) => item.id === id);
    if (source) {
      journalActions.update(id, { isFavorite: !source.isFavorite });
    }
  },
  restoreSamples: function (): void {
    journalStore.reset();
    sessionStore.update((session) => ({ ...session, activeRecipeId: null }));
  },
  clearAll: function (): void {
    journalStore.set([]);
    sessionStore.update((session) => ({ ...session, activeRecipeId: null }));
  },
};

export const tasteActions = {
  set: function (next: TasteMemoryState): void {
    tasteStore.set(next);
  },
  reset: function (): void {
    tasteStore.reset();
  },
};

export const sessionActions = {
  patchPreferences: function (patch: Partial<CraftPreferences>): void {
    sessionStore.update((session) => ({
      ...session,
      preferences: { ...session.preferences, ...patch },
    }));
  },
  setPreferences: function (preferences: CraftPreferences): void {
    sessionStore.update((session) => ({ ...session, preferences }));
  },
  setActive: function (id: string | null): void {
    sessionStore.update((session) => ({ ...session, activeRecipeId: id }));
  },
};
