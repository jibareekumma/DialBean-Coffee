import type {
  BaristaRecipe,
  BrewSpecs,
  DialInAdjustment,
  DialInAttempt,
  FlavorProfile,
  TasteMemoryState,
  TasteRating,
} from "../types/coffee";
import { buildSteps, GRIND_LEVELS, methodKeyOf, signatureNameFor } from "./crafting";
import { clamp, formatDuration, formatRatio, unique } from "./util";

export interface DialInResult {
  coachNote: string;
  adjustments: DialInAdjustment[];
  brewSpecs: BrewSpecs;
  flavorProfile: FlavorProfile;
  signatureName: string;
}

const grindIndexOf = function (setting: string): number {
  const lower = setting.toLowerCase();
  let bestIndex = 2;
  let bestLength = 0;
  GRIND_LEVELS.forEach((level, index) => {
    const label = level.toLowerCase();
    if (lower.startsWith(label) && label.length > bestLength) {
      bestIndex = index;
      bestLength = label.length;
    }
  });
  return bestIndex;
};

const shiftGrind = function (setting: string, delta: number): string {
  const next = clamp(grindIndexOf(setting) + delta, 0, GRIND_LEVELS.length - 1);
  return GRIND_LEVELS[next] ?? setting;
};

const shiftFlavor = function (
  profile: FlavorProfile,
  delta: Partial<FlavorProfile>
): FlavorProfile {
  return {
    body: clamp(Math.round(profile.body + (delta.body ?? 0)), 1, 10),
    sweetness: clamp(Math.round(profile.sweetness + (delta.sweetness ?? 0)), 1, 10),
    bitterness: clamp(Math.round(profile.bitterness + (delta.bitterness ?? 0)), 1, 10),
    acidity: clamp(Math.round(profile.acidity + (delta.acidity ?? 0)), 1, 10),
  };
};

const withRatio = function (specs: BrewSpecs): BrewSpecs {
  return { ...specs, ratio: formatRatio(specs.doseGrams, specs.yieldGrams) };
};

export const runDialIn = function (
  recipe: BaristaRecipe,
  rating: TasteRating
): DialInResult {
  const specs = recipe.brewSpecs;
  const key = methodKeyOf(specs.method);
  const cold = key === "cold";
  const espresso = key === "espresso";
  const adjustments: DialInAdjustment[] = [];
  let next: BrewSpecs = { ...specs };
  let flavor = recipe.flavorProfile;
  let coachNote = "";

  if (rating === "Perfect") {
    return {
      coachNote:
        "That is the one. Every variable stays exactly where it is, so repeat it the same way tomorrow and the cup will match.",
      adjustments: [],
      brewSpecs: specs,
      flavorProfile: flavor,
      signatureName: signatureNameFor(recipe.drinkName, recipe.tastingNotes),
    };
  }

  if (rating === "Too Bitter") {
    const grind = shiftGrind(specs.grindSetting, 1);
    if (grind !== specs.grindSetting) {
      adjustments.push({
        variable: "Grind",
        before: specs.grindSetting,
        after: grind,
        reason: "to slow over-extraction",
      });
      next.grindSetting = grind;
    }
    if (!cold) {
      const temp = Math.max(84, specs.waterTempC - 3);
      if (temp !== specs.waterTempC) {
        adjustments.push({
          variable: "Water Temp",
          before: `${specs.waterTempC}°C`,
          after: `${temp}°C`,
          reason: "to leave harsh compounds behind",
        });
        next.waterTempC = temp;
      }
    }
    const time = espresso
      ? Math.max(20, specs.brewTimeSeconds - 2)
      : Math.round(specs.brewTimeSeconds * 0.92);
    if (time !== specs.brewTimeSeconds && adjustments.length < 3) {
      adjustments.push({
        variable: "Brew Time",
        before: formatDuration(specs.brewTimeSeconds),
        after: formatDuration(time),
        reason: "to trim the bitter tail",
      });
      next.brewTimeSeconds = time;
    }
    flavor = shiftFlavor(flavor, { bitterness: -2, sweetness: 1, acidity: 0 });
    coachNote =
      "Bitterness means the cup over-extracted. A coarser grind and cooler water slow the extraction so the sweet compounds arrive before the harsh ones.";
  } else if (rating === "Too Sour") {
    const grind = shiftGrind(specs.grindSetting, -1);
    if (grind !== specs.grindSetting) {
      adjustments.push({
        variable: "Grind",
        before: specs.grindSetting,
        after: grind,
        reason: "to extract more sweetness",
      });
      next.grindSetting = grind;
    }
    if (!cold) {
      const temp = Math.min(96, specs.waterTempC + 3);
      if (temp !== specs.waterTempC) {
        adjustments.push({
          variable: "Water Temp",
          before: `${specs.waterTempC}°C`,
          after: `${temp}°C`,
          reason: "to dissolve more sugars",
        });
        next.waterTempC = temp;
      }
    }
    const time = espresso
      ? Math.min(40, specs.brewTimeSeconds + 2)
      : Math.round(specs.brewTimeSeconds * 1.08);
    if (time !== specs.brewTimeSeconds && adjustments.length < 3) {
      adjustments.push({
        variable: "Brew Time",
        before: formatDuration(specs.brewTimeSeconds),
        after: formatDuration(time),
        reason: "to finish the extraction",
      });
      next.brewTimeSeconds = time;
    }
    flavor = shiftFlavor(flavor, { acidity: -2, bitterness: 1, sweetness: 1 });
    coachNote =
      "Sourness means the cup under-extracted. A finer grind, hotter water and a little more time pull the sweetness forward and balance the acids.";
  } else if (rating === "Too Weak") {
    const doseStep = espresso || key === "moka" ? 1 : 2;
    const dose = specs.doseGrams + doseStep;
    adjustments.push({
      variable: "Dose",
      before: `${specs.doseGrams}g`,
      after: `${dose}g`,
      reason: "for more body and flavor",
    });
    next.doseGrams = dose;
    next = withRatio(next);
    adjustments.push({
      variable: "Ratio",
      before: specs.ratio,
      after: next.ratio,
      reason: "tighter coffee-to-water balance",
    });
    if (key !== "moka") {
      const grind = shiftGrind(specs.grindSetting, -1);
      if (grind !== specs.grindSetting) {
        adjustments.push({
          variable: "Grind",
          before: specs.grindSetting,
          after: grind,
          reason: "to add strength without harshness",
        });
        next.grindSetting = grind;
      }
    }
    flavor = shiftFlavor(flavor, { body: 1, bitterness: 0, sweetness: 0 });
    coachNote =
      "A thin cup usually needs more coffee in the same water. Adding dose tightens the ratio, and a slightly finer grind keeps the extra strength sweet.";
  } else {
    const yieldGrams = Math.round(specs.yieldGrams * 1.1);
    const dose = espresso && specs.doseGrams > 15 ? specs.doseGrams - 1 : specs.doseGrams;
    if (dose !== specs.doseGrams) {
      adjustments.push({
        variable: "Dose",
        before: `${specs.doseGrams}g`,
        after: `${dose}g`,
        reason: "to soften the intensity",
      });
      next.doseGrams = dose;
    }
    next.yieldGrams = yieldGrams;
    next = withRatio(next);
    adjustments.push({
      variable: "Ratio",
      before: specs.ratio,
      after: next.ratio,
      reason: "a wider ratio relaxes the strength",
    });
    adjustments.push({
      variable: "Yield",
      before: `${specs.yieldGrams}g`,
      after: `${yieldGrams}g`,
      reason: "more water keeps the sweetness",
    });
    flavor = shiftFlavor(flavor, { body: -1, bitterness: -1, sweetness: 0 });
    coachNote =
      "When a cup is overpowering, widen the ratio instead of changing the grind. You keep the chocolate and sweetness and just dial down the intensity.";
  }

  return {
    coachNote,
    adjustments,
    brewSpecs: next,
    flavorProfile: flavor,
    signatureName: "",
  };
};

export const applyDialInToRecipe = function (
  recipe: BaristaRecipe,
  result: DialInResult,
  rating: TasteRating
): BaristaRecipe {
  if (rating === "Perfect") {
    return {
      ...recipe,
      drinkName: result.signatureName,
      baristaGreeting: result.coachNote,
      isFavorite: true,
    };
  }
  return {
    ...recipe,
    brewSpecs: result.brewSpecs,
    flavorProfile: result.flavorProfile,
    steps: buildSteps(
      result.brewSpecs,
      recipe.milkGuidance,
      recipe.preferences.temperature
    ),
    baristaGreeting: result.coachNote,
  };
};

const countRating = function (attempts: readonly DialInAttempt[], rating: TasteRating): number {
  return attempts.filter((attempt) => attempt.rating === rating).length;
};

export const deriveTasteMemory = function (
  previous: TasteMemoryState,
  recipeBefore: BaristaRecipe,
  recipeAfter: BaristaRecipe,
  result: DialInResult,
  rating: TasteRating
): TasteMemoryState {
  const attempt: DialInAttempt = {
    attemptNumber: previous.attempts.length + 1,
    drinkName: recipeBefore.drinkName,
    rating,
    adjustmentSummary:
      rating === "Perfect"
        ? `Locked in as Signature Brew: "${result.signatureName}"`
        : result.adjustments
            .map((item) => `${item.variable}: ${item.before} → ${item.after} (${item.reason})`)
            .join(" · "),
    coachNote: result.coachNote,
    adjustments: result.adjustments,
  };
  const attempts = [...previous.attempts, attempt];
  const bitter = countRating(attempts, "Too Bitter");
  const sour = countRating(attempts, "Too Sour");
  const weak = countRating(attempts, "Too Weak");
  const strong = countRating(attempts, "Too Strong");

  const grindPreference =
    bitter > sour
      ? "Slightly coarser than default"
      : sour > bitter
        ? "Slightly finer than default"
        : previous.grindPreference === "Not dialed yet"
          ? "Holding steady"
          : previous.grindPreference;
  const tempPreference =
    bitter > sour
      ? `Cooler water, around ${recipeAfter.brewSpecs.waterTempC}°C`
      : sour > bitter
        ? `Hotter water, around ${recipeAfter.brewSpecs.waterTempC}°C`
        : previous.tempPreference === "Not dialed yet"
          ? "Holding steady"
          : previous.tempPreference;
  const strengthPreference =
    strong > weak ? "Gentler, wider ratio" : weak > strong ? "Bolder, tighter ratio" : "Balanced";

  const dislikes: string[] = [...previous.dislikes];
  if (rating === "Too Bitter") {
    dislikes.push("Bitterness");
  }
  if (rating === "Too Sour") {
    dislikes.push("Sourness");
  }
  if (rating === "Too Weak") {
    dislikes.push("Thin, weak cups");
  }
  if (rating === "Too Strong") {
    dislikes.push("Overpowering strength");
  }
  const likes: string[] = [...previous.likes];
  if (rating === "Perfect") {
    recipeAfter.tastingNotes.slice(0, 3).forEach((note) => likes.push(note));
  }

  const clauses: string[] = [];
  if (bitter > sour) {
    clauses.push("a slightly coarser grind and cooler water");
  } else if (sour > bitter) {
    clauses.push("a slightly finer grind and hotter water");
  }
  if (strong > weak) {
    clauses.push("a gentler ratio");
  } else if (weak > strong) {
    clauses.push("a bolder ratio");
  }
  const uniqueDislikes = unique(dislikes).slice(0, 8);
  const first = clauses.length > 0 ? `You prefer ${clauses.join(" and ")}.` : "Your cups are landing close to balanced.";
  const second =
    uniqueDislikes.length > 0
      ? `You dislike ${uniqueDislikes.map((item) => item.toLowerCase()).join(" and ")}.`
      : "Keep rating cups to sharpen the profile.";
  const perfect = rating === "Perfect";

  return {
    summary: `${first} ${second}`,
    grindPreference,
    tempPreference,
    strengthPreference,
    dislikes: uniqueDislikes,
    likes: unique(likes).slice(0, 8),
    hasSignatureBrew: perfect || previous.hasSignatureBrew,
    signatureBrewName: perfect ? result.signatureName : previous.signatureBrewName,
    signatureBrewDrinkName: perfect ? recipeBefore.drinkName : previous.signatureBrewDrinkName,
    signatureBrewSummary: perfect
      ? `${recipeAfter.brewSpecs.method} · ${recipeAfter.brewSpecs.doseGrams}g → ${recipeAfter.brewSpecs.yieldGrams}g (${recipeAfter.brewSpecs.ratio}) · ${recipeAfter.brewSpecs.waterTempC}°C · ${recipeAfter.brewSpecs.grindSetting}`
      : previous.signatureBrewSummary,
    attempts,
  };
};
