import { craftRecipe } from "../engine/crafting";
import type {
  BaristaRecipe,
  CraftPreferences,
  StudioSession,
  TasteMemoryState,
} from "../types/coffee";
import { BEAN_BARISTA_CHOICE, MILK_BLACK, PROMPT_PRESETS } from "./catalog";

export const DEFAULT_PREFERENCES: CraftPreferences = {
  ...(PROMPT_PRESETS[0]?.preferences ?? {
    message: "",
    likedNotes: [],
    avoidNotes: [],
    beanChoice: BEAN_BARISTA_CHOICE,
    roastLevel: "Medium-Dark",
    milkChoice: MILK_BLACK,
    brewMethod: "Espresso Machine",
    strength: 3,
    temperature: "Hot & Cozy",
  }),
};

export const DEFAULT_SESSION: StudioSession = {
  preferences: DEFAULT_PREFERENCES,
  activeRecipeId: null,
};

export const DEFAULT_TASTE_MEMORY: TasteMemoryState = {
  summary:
    "Rate your cup after brewing so Nico can learn your ideal grind size, brew temperature and strength.",
  grindPreference: "Not dialed yet",
  tempPreference: "Not dialed yet",
  strengthPreference: "Balanced",
  dislikes: [],
  likes: [],
  hasSignatureBrew: false,
  signatureBrewName: "",
  signatureBrewDrinkName: "",
  signatureBrewSummary: "",
  attempts: [],
};

interface SeedOrder {
  id: string;
  createdAt: string;
  isFavorite: boolean;
  personalNotes: string;
  preferences: CraftPreferences;
}

const SEED_ORDERS: readonly SeedOrder[] = [
  {
    id: "seed_001",
    createdAt: "2026-12-14T07:42:00.000Z",
    isFavorite: true,
    personalNotes: "Pulled it 2 seconds short and it was syrupy with no bite. Weekday default.",
    preferences: {
      message: "Strong, chocolaty and cozy for a cold morning, no sourness.",
      likedNotes: ["Chocolaty", "Bold", "Sweet"],
      avoidNotes: ["Sour"],
      beanChoice: "House Dark Roast Reserve",
      roastLevel: "Dark",
      milkChoice: "Oat Barista",
      brewMethod: "Espresso Machine",
      strength: 5,
      temperature: "Hot & Cozy",
    },
  },
  {
    id: "seed_002",
    createdAt: "2026-12-12T15:10:00.000Z",
    isFavorite: true,
    personalNotes: "Weekend ritual. Water at 94°C was right, 92°C tasted flat.",
    preferences: {
      message: "A clean afternoon pour-over with jasmine and peach clarity.",
      likedNotes: ["Fruity", "Floral", "Sweet"],
      avoidNotes: ["Smoky", "Bitter"],
      beanChoice: "Ethiopia Yirgacheffe Kochere",
      roastLevel: "Light",
      milkChoice: MILK_BLACK,
      brewMethod: "Pour Over V60",
      strength: 3,
      temperature: "Hot & Cozy",
    },
  },
  {
    id: "seed_003",
    createdAt: "2026-12-09T13:25:00.000Z",
    isFavorite: false,
    personalNotes: "",
    preferences: {
      message: "Iced almond cortado with toasted caramel sweetness and a smooth finish.",
      likedNotes: ["Caramelized", "Nutty", "Velvety"],
      avoidNotes: ["Sour", "Bitter"],
      beanChoice: "Brazil Cerrado Mineiro",
      roastLevel: "Medium-Dark",
      milkChoice: "Almond Barista",
      brewMethod: "AeroPress",
      strength: 4,
      temperature: "Iced",
    },
  },
  {
    id: "seed_004",
    createdAt: "2026-12-06T09:05:00.000Z",
    isFavorite: false,
    personalNotes: "Too sweet with the dairy, try soy next time.",
    preferences: {
      message: "A spiced, bold Moka pot latte for a slow Sunday.",
      likedNotes: ["Spiced", "Bold", "Chocolaty"],
      avoidNotes: ["Floral"],
      beanChoice: "Sumatra Mandheling",
      roastLevel: "Dark",
      milkChoice: "Whole Dairy Milk",
      brewMethod: "Moka Pot",
      strength: 4,
      temperature: "Hot & Cozy",
    },
  },
  {
    id: "seed_005",
    createdAt: "2026-12-01T18:30:00.000Z",
    isFavorite: false,
    personalNotes: "",
    preferences: {
      message: "Overnight cold brew I can pour over ice all week, caramel and almond.",
      likedNotes: ["Caramelized", "Nutty", "Sweet"],
      avoidNotes: ["Sour"],
      beanChoice: BEAN_BARISTA_CHOICE,
      roastLevel: "Medium",
      milkChoice: "Coconut Barista",
      brewMethod: "Cold Brew",
      strength: 3,
      temperature: "Iced",
    },
  },
  {
    id: "seed_006",
    createdAt: "2026-11-24T08:15:00.000Z",
    isFavorite: true,
    personalNotes: "Soy plus a pinch of salt is unreal.",
    preferences: {
      message: "A rich French press with dark chocolate and soy milk for the office.",
      likedNotes: ["Chocolaty", "Velvety", "Bold"],
      avoidNotes: ["Fruity", "Thin / Watery"],
      beanChoice: BEAN_BARISTA_CHOICE,
      roastLevel: "Dark",
      milkChoice: "Soy Barista",
      brewMethod: "French Press",
      strength: 4,
      temperature: "Warm",
    },
  },
];

export const buildSeedRecipes = function (): BaristaRecipe[] {
  return SEED_ORDERS.map((order) => {
    const draft = craftRecipe(order.preferences);
    return {
      ...draft,
      id: order.id,
      createdAt: order.createdAt,
      updatedAt: order.createdAt,
      isFavorite: order.isFavorite,
      sourcePrompt: order.preferences.message,
      personalNotes: order.personalNotes,
    };
  });
};
