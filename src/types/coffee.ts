export interface BrewStep {
  stepNumber: number;
  title: string;
  durationSeconds: number;
  instruction: string;
}

export type TasteRating =
  | "Too Bitter"
  | "Too Sour"
  | "Too Weak"
  | "Too Strong"
  | "Perfect";

export interface RecommendedBean {
  name: string;
  origin: string;
  process: string;
  roastProfile: string;
  whyItFits: string;
}

export interface MilkGuidance {
  milkType: string;
  targetTempC: number;
  textureStyle: string;
  pouringTip: string;
}

export interface BrewSpecs {
  method: string;
  doseGrams: number;
  yieldGrams: number;
  ratio: string;
  waterTempC: number;
  brewTimeSeconds: number;
  grindSetting: string;
}

export interface FlavorProfile {
  body: number;
  sweetness: number;
  bitterness: number;
  acidity: number;
}

export interface CraftPreferences {
  message: string;
  likedNotes: string[];
  avoidNotes: string[];
  beanChoice: string;
  roastLevel: string;
  milkChoice: string;
  brewMethod: string;
  strength: number;
  temperature: string;
}

export interface RecipeDraft {
  preferences: CraftPreferences;
  drinkName: string;
  tagline: string;
  baristaGreeting: string;
  recommendedBean: RecommendedBean;
  milkGuidance: MilkGuidance;
  brewSpecs: BrewSpecs;
  flavorProfile: FlavorProfile;
  tastingNotes: string[];
  steps: BrewStep[];
  proTips: string[];
}

export interface BaristaRecipe extends RecipeDraft {
  id: string;
  createdAt: string;
  updatedAt: string;
  isFavorite: boolean;
  sourcePrompt: string;
  personalNotes: string;
}

export interface DialInAdjustment {
  variable: string;
  before: string;
  after: string;
  reason: string;
}

export interface DialInAttempt {
  attemptNumber: number;
  drinkName: string;
  rating: TasteRating;
  adjustmentSummary: string;
  coachNote: string;
  adjustments: DialInAdjustment[];
}

export interface TasteMemoryState {
  summary: string;
  grindPreference: string;
  tempPreference: string;
  strengthPreference: string;
  dislikes: string[];
  likes: string[];
  hasSignatureBrew: boolean;
  signatureBrewName: string;
  signatureBrewDrinkName: string;
  signatureBrewSummary: string;
  attempts: DialInAttempt[];
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
}

export interface FlavorScores {
  body: number;
  sweetness: number;
  bitterness: number;
  acidity: number;
}

export interface BeanProfile {
  id: string;
  name: string;
  signatureWord: string;
  origin: string;
  roastLevel: string;
  process: string;
  elevation: string;
  tastingNotes: string[];
  flavorTags: string[];
  scores: FlavorScores;
  acidityLevel: string;
  bodyLevel: string;
  description: string;
  imageUrl?: string;
  bestFor: string;
}

export interface MilkProfile {
  id: string;
  name: string;
  shortName: string;
  styleLabel: string;
  idealTempC: number;
  foamTexture: string;
  sweetness: string;
  sweetnessBoost: number;
  flavorAffinity: string;
  baristaNote: string;
}

export interface PromptPreset {
  id: string;
  label: string;
  preferences: CraftPreferences;
}

export interface StudioSession {
  preferences: CraftPreferences;
  activeRecipeId: string | null;
}

export type Route = "studio" | "journal" | "beans" | "milk";
