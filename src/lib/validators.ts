import type {
  BaristaRecipe,
  CraftPreferences,
  DialInAttempt,
  StudioSession,
  TasteMemoryState,
  TasteRating,
} from "../types/coffee";
import { isRecord } from "./store";

const RATINGS: readonly string[] = ["Too Bitter", "Too Sour", "Too Weak", "Too Strong", "Perfect"];

const isStringArray = function (value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
};

export const isCraftPreferences = function (value: unknown): value is CraftPreferences {
  return (
    isRecord(value) &&
    typeof value.message === "string" &&
    isStringArray(value.likedNotes) &&
    isStringArray(value.avoidNotes) &&
    typeof value.beanChoice === "string" &&
    typeof value.roastLevel === "string" &&
    typeof value.milkChoice === "string" &&
    typeof value.brewMethod === "string" &&
    typeof value.strength === "number" &&
    typeof value.temperature === "string"
  );
};

const hasNumbers = function (value: unknown, keys: readonly string[]): boolean {
  return isRecord(value) && keys.every((key) => typeof value[key] === "number");
};

const hasStrings = function (value: unknown, keys: readonly string[]): boolean {
  return isRecord(value) && keys.every((key) => typeof value[key] === "string");
};

export const isRecipe = function (value: unknown): value is BaristaRecipe {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.createdAt === "string" &&
    typeof value.updatedAt === "string" &&
    typeof value.isFavorite === "boolean" &&
    typeof value.sourcePrompt === "string" &&
    typeof value.personalNotes === "string" &&
    typeof value.drinkName === "string" &&
    typeof value.tagline === "string" &&
    typeof value.baristaGreeting === "string" &&
    isCraftPreferences(value.preferences) &&
    hasStrings(value.recommendedBean, ["name", "origin", "process", "roastProfile", "whyItFits"]) &&
    hasStrings(value.milkGuidance, ["milkType", "textureStyle", "pouringTip"]) &&
    hasNumbers(value.milkGuidance, ["targetTempC"]) &&
    hasStrings(value.brewSpecs, ["method", "ratio", "grindSetting"]) &&
    hasNumbers(value.brewSpecs, ["doseGrams", "yieldGrams", "waterTempC", "brewTimeSeconds"]) &&
    hasNumbers(value.flavorProfile, ["body", "sweetness", "bitterness", "acidity"]) &&
    isStringArray(value.tastingNotes) &&
    isStringArray(value.proTips) &&
    Array.isArray(value.steps) &&
    value.steps.every(
      (step) =>
        hasNumbers(step, ["stepNumber", "durationSeconds"]) && hasStrings(step, ["title", "instruction"])
    )
  );
};

const isAttempt = function (value: unknown): value is DialInAttempt {
  return (
    isRecord(value) &&
    typeof value.attemptNumber === "number" &&
    typeof value.drinkName === "string" &&
    typeof value.rating === "string" &&
    RATINGS.includes(value.rating) &&
    typeof value.adjustmentSummary === "string" &&
    typeof value.coachNote === "string" &&
    Array.isArray(value.adjustments)
  );
};

export const isTasteMemory = function (value: unknown): value is TasteMemoryState {
  return (
    isRecord(value) &&
    hasStrings(value, [
      "summary",
      "grindPreference",
      "tempPreference",
      "strengthPreference",
      "signatureBrewName",
      "signatureBrewDrinkName",
      "signatureBrewSummary",
    ]) &&
    isStringArray(value.dislikes) &&
    isStringArray(value.likes) &&
    typeof value.hasSignatureBrew === "boolean" &&
    Array.isArray(value.attempts) &&
    value.attempts.every(isAttempt)
  );
};

export const isSession = function (value: unknown): value is StudioSession {
  return (
    isRecord(value) &&
    isCraftPreferences(value.preferences) &&
    (value.activeRecipeId === null || typeof value.activeRecipeId === "string")
  );
};

export const isRating = function (value: string): value is TasteRating {
  return RATINGS.includes(value);
};
