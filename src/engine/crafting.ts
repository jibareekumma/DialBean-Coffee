import {
  BEAN_BARISTA_CHOICE,
  BEAN_OWN_DARK,
  CURATED_BEANS,
  MILK_BLACK,
  MILK_PROFILES,
} from "../data/catalog";
import type {
  BeanProfile,
  BrewSpecs,
  BrewStep,
  CraftPreferences,
  FlavorProfile,
  MilkGuidance,
  MilkProfile,
  RecipeDraft,
} from "../types/coffee";
import { clamp, formatDuration, formatRatio, hashString, joinList } from "./util";

export const GRIND_LEVELS: readonly string[] = [
  "Extra fine",
  "Fine",
  "Medium-fine",
  "Medium",
  "Medium-coarse",
  "Coarse",
];

type MethodKey = "espresso" | "moka" | "aeropress" | "v60" | "press" | "cold";

interface MethodTable {
  dose: readonly number[];
  ratio: readonly number[];
  time: readonly number[];
  baseTemp: number;
  grind: string;
}

const METHOD_TABLES: Record<MethodKey, MethodTable> = {
  espresso: {
    dose: [16, 17, 18, 18, 19],
    ratio: [2.4, 2.1, 2, 1.7, 1.5],
    time: [31, 30, 29, 28, 27],
    baseTemp: 93,
    grind: "Fine",
  },
  moka: {
    dose: [14, 15, 16, 17, 18],
    ratio: [9, 8.5, 8, 7.5, 7],
    time: [300, 285, 270, 255, 240],
    baseTemp: 86,
    grind: "Medium-fine",
  },
  aeropress: {
    dose: [14, 15, 17, 18, 20],
    ratio: [11, 10, 9, 8, 7],
    time: [130, 125, 120, 115, 110],
    baseTemp: 90,
    grind: "Medium-fine",
  },
  v60: {
    dose: [16, 18, 20, 21, 22],
    ratio: [16.5, 16, 15.5, 15, 14.5],
    time: [165, 170, 180, 195, 205],
    baseTemp: 94,
    grind: "Medium-fine",
  },
  press: {
    dose: [24, 27, 30, 32, 35],
    ratio: [16, 15.5, 15, 14.5, 14],
    time: [210, 225, 240, 255, 270],
    baseTemp: 94,
    grind: "Coarse",
  },
  cold: {
    dose: [45, 50, 60, 65, 70],
    ratio: [9, 8.5, 8, 7.5, 7],
    time: [43200, 46800, 50400, 54000, 57600],
    baseTemp: 4,
    grind: "Coarse",
  },
};

const ROAST_TEMP_OFFSET: Record<string, number> = {
  Light: 2,
  Medium: 1,
  "Medium-Dark": -1,
  Dark: -3,
};

const NOTE_ADJECTIVES: Record<string, string> = {
  Chocolaty: "Velvet",
  Nutty: "Toasted",
  Sweet: "Honeyed",
  Bold: "Midnight",
  Caramelized: "Burnt-Sugar",
  Spiced: "Hearth",
  Fruity: "Bright",
  Floral: "Blossom",
  Smoky: "Ember",
  Velvety: "Silk",
};

export const methodKeyOf = function (method: string): MethodKey {
  const lower = method.toLowerCase();
  if (lower.includes("espresso")) {
    return "espresso";
  }
  if (lower.includes("moka")) {
    return "moka";
  }
  if (lower.includes("aero")) {
    return "aeropress";
  }
  if (lower.includes("v60") || lower.includes("pour")) {
    return "v60";
  }
  if (lower.includes("french") || lower.includes("press")) {
    return "press";
  }
  if (lower.includes("cold")) {
    return "cold";
  }
  return "espresso";
};

export const findBeanByName = function (name: string): BeanProfile | null {
  const lower = name.trim().toLowerCase();
  return CURATED_BEANS.find((bean) => bean.name.toLowerCase() === lower) ?? null;
};

export const resolveMilk = function (name: string): MilkProfile {
  const found = MILK_PROFILES.find((milk) => milk.name === name);
  return found ?? MILK_PROFILES[0]!;
};

export const hasNoMilk = function (milk: MilkProfile | MilkGuidance | string): boolean {
  const name = typeof milk === "string" ? milk : "id" in milk ? milk.name : milk.milkType;
  return name === MILK_BLACK || name.toLowerCase().includes("no milk");
};

const scoreBean = function (bean: BeanProfile, prefs: CraftPreferences): number {
  let score = 0;
  prefs.likedNotes.forEach((note) => {
    if (bean.flavorTags.includes(note)) {
      score += 3;
    }
  });
  const preferredIndex = Math.max(0, ["Light", "Medium", "Medium-Dark", "Dark"].indexOf(prefs.roastLevel));
  const beanIndex = ["Light", "Medium", "Medium-Dark", "Dark"].indexOf(bean.roastLevel);
  const distance = Math.abs(preferredIndex - beanIndex);
  score += distance === 0 ? 4 : distance === 1 ? 1 : -2 * distance;
  prefs.avoidNotes.forEach((note) => {
    if (note === "Sour" && bean.scores.acidity > 4) {
      score -= (bean.scores.acidity - 4) * 1.5;
    }
    if (note === "Bitter" && bean.scores.bitterness > 4) {
      score -= (bean.scores.bitterness - 4) * 1.5;
    }
    if (note === "Thin / Watery" && bean.scores.body < 7) {
      score -= 7 - bean.scores.body;
    }
    if (["Fruity", "Floral", "Smoky"].includes(note) && bean.flavorTags.includes(note)) {
      score -= 5;
    }
  });
  const methodWord = methodKeyOf(prefs.brewMethod);
  const bestFor = bean.bestFor.toLowerCase();
  const fits =
    (methodWord === "espresso" && bestFor.includes("espresso")) ||
    (methodWord === "moka" && bestFor.includes("moka")) ||
    (methodWord === "aeropress" && bestFor.includes("aeropress")) ||
    (methodWord === "v60" && bestFor.includes("pour over")) ||
    (methodWord === "press" && bestFor.includes("french press"));
  if (fits) {
    score += 2;
  }
  return score;
};

export const selectBean = function (prefs: CraftPreferences): BeanProfile {
  const fallback = CURATED_BEANS[0]!;
  if (prefs.beanChoice === BEAN_OWN_DARK) {
    return fallback;
  }
  if (prefs.beanChoice !== BEAN_BARISTA_CHOICE) {
    const named = findBeanByName(prefs.beanChoice);
    if (named) {
      return named;
    }
  }
  let best = fallback;
  let bestScore = -Infinity;
  CURATED_BEANS.forEach((bean) => {
    const score = scoreBean(bean, prefs);
    if (score > bestScore) {
      best = bean;
      bestScore = score;
    }
  });
  return best;
};

export const effectiveStrength = function (prefs: CraftPreferences): number {
  const base = clamp(Math.round(prefs.strength), 1, 5);
  const key = methodKeyOf(prefs.brewMethod);
  if (prefs.temperature === "Iced" && key !== "espresso" && key !== "cold") {
    return Math.min(5, base + 1);
  }
  return base;
};

export const buildBrewSpecs = function (
  method: string,
  strength: number,
  roastLevel: string
): BrewSpecs {
  const key = methodKeyOf(method);
  const table = METHOD_TABLES[key];
  const index = clamp(Math.round(strength), 1, 5) - 1;
  const dose = table.dose[index] ?? table.dose[2] ?? 18;
  const ratioValue = table.ratio[index] ?? table.ratio[2] ?? 2;
  const yieldGrams = Math.round(dose * ratioValue);
  const offset = key === "cold" ? 0 : ROAST_TEMP_OFFSET[roastLevel] ?? 0;
  const waterTempC = table.baseTemp + offset;
  return {
    method,
    doseGrams: dose,
    yieldGrams,
    ratio: formatRatio(dose, yieldGrams),
    waterTempC,
    brewTimeSeconds: table.time[index] ?? table.time[2] ?? 30,
    grindSetting: table.grind,
  };
};

export const buildMilkGuidance = function (
  milk: MilkProfile,
  temperature: string
): MilkGuidance {
  const black = hasNoMilk(milk);
  const iced = temperature === "Iced";
  const warm = temperature === "Warm";
  let targetTempC = milk.idealTempC;
  if (iced) {
    targetTempC = 4;
  } else if (warm) {
    targetTempC = milk.idealTempC - 8;
  }
  if (black) {
    return {
      milkType: milk.name,
      targetTempC: iced ? 4 : warm ? 62 : 70,
      textureStyle: "Clean cup, no milk",
      pouringTip: iced
        ? "Serve over large cubes in a pre-chilled glass so the melt stays slow and the sweetness stays clear."
        : milk.baristaNote,
    };
  }
  const textureStyle = iced ? "Cold-whisked, light foam" : milk.foamTexture;
  let pouringTip = milk.baristaNote;
  if (iced) {
    pouringTip = `Shake or cold-froth the ${milk.shortName.toLowerCase()} milk until it thickens slightly, then pour it over ice right away so it stays glossy.`;
  } else if (warm) {
    pouringTip = `Stop steaming around ${targetTempC}°C for a gentler, drinkable warmth. ${milk.baristaNote}`;
  }
  return {
    milkType: milk.name,
    targetTempC,
    textureStyle,
    pouringTip,
  };
};

const roastGuidance = function (bean: BeanProfile): string {
  switch (bean.roastLevel) {
    case "Light":
      return "Light roast, kept short of first-crack caramelization to preserve clarity";
    case "Medium":
      return "Medium roast with a rounded development curve";
    case "Medium-Dark":
      return "Medium-dark roast pulled just past second crack onset for caramelized sugars";
    default:
      return "Dark roast developed to mute acidity and push bittersweet cacao";
  }
};

export const buildFlavorProfile = function (
  bean: BeanProfile,
  milk: MilkProfile,
  prefs: CraftPreferences
): FlavorProfile {
  const strength = effectiveStrength(prefs);
  const hasMilk = !hasNoMilk(milk);
  let sweetness = bean.scores.sweetness * 0.6 + milk.sweetnessBoost + 1.2;
  if (prefs.likedNotes.includes("Sweet") || prefs.likedNotes.includes("Caramelized")) {
    sweetness += 0.8;
  }
  let bitterness = bean.scores.bitterness * 0.6 + (strength - 3) * 0.4 + 0.6;
  if (prefs.avoidNotes.includes("Bitter") || prefs.avoidNotes.includes("Sour")) {
    bitterness -= 0.8;
  }
  const body = bean.scores.body * 0.55 + strength * 0.9 + (hasMilk ? 0.8 : 0) - 0.5;
  let acidity = bean.scores.acidity * 0.8 + (hasMilk ? -0.4 : 0.4);
  if (prefs.avoidNotes.includes("Sour")) {
    acidity -= 0.8;
  }
  return {
    body: clamp(Math.round(body), 1, 10),
    sweetness: clamp(Math.round(sweetness), 1, 10),
    bitterness: clamp(Math.round(bitterness), 1, 10),
    acidity: clamp(Math.round(acidity), 1, 10),
  };
};

const stepFrom = function (
  title: string,
  durationSeconds: number,
  instruction: string
): Omit<BrewStep, "stepNumber"> {
  return { title, durationSeconds, instruction };
};

export const buildSteps = function (
  specs: BrewSpecs,
  milk: MilkGuidance,
  temperature: string
): BrewStep[] {
  const key = methodKeyOf(specs.method);
  const black = hasNoMilk(milk);
  const iced = temperature === "Iced";
  const grind = specs.grindSetting.toLowerCase();
  const milkName = milk.milkType.toLowerCase();
  const raw: Array<Omit<BrewStep, "stepNumber">> = [];

  switch (key) {
    case "espresso":
      raw.push(
        stepFrom(
          "Grind and dose",
          25,
          `Weigh ${specs.doseGrams} g of beans and grind ${grind}. Level the bed and tamp evenly so the puck is flat.`
        ),
        stepFrom(
          "Pull the shot",
          specs.brewTimeSeconds,
          `Lock in with water at ${specs.waterTempC}°C and run the shot to ${specs.yieldGrams} g in about ${specs.brewTimeSeconds}s (${specs.ratio}). Look for a steady, honey-like flow.`
        )
      );
      break;
    case "moka":
      raw.push(
        stepFrom(
          "Heat the water",
          60,
          `Fill the base with ${specs.yieldGrams} g of water heated to about ${specs.waterTempC}°C, just below the safety valve.`
        ),
        stepFrom(
          "Load and assemble",
          35,
          `Grind ${specs.doseGrams} g ${grind}, fill the basket level without tamping, and screw the top on firmly using a cloth.`
        ),
        stepFrom(
          "Brew on low heat",
          specs.brewTimeSeconds,
          `Set over low heat with the lid open. Take it off the heat when the stream turns pale and begins to sputter, around ${formatDuration(specs.brewTimeSeconds)}.`
        ),
        stepFrom(
          "Stop the extraction",
          15,
          "Run the base under cold water for a few seconds to halt extraction and avoid a metallic edge."
        )
      );
      break;
    case "aeropress":
      raw.push(
        stepFrom(
          "Rinse and dose",
          30,
          `Rinse the paper filter, set the AeroPress inverted and add ${specs.doseGrams} g of coffee ground ${grind}.`
        ),
        stepFrom(
          "Add water and stir",
          20,
          `Pour ${specs.yieldGrams} g of water at ${specs.waterTempC}°C and stir gently for about 10 seconds.`
        ),
        stepFrom(
          "Steep",
          Math.max(30, specs.brewTimeSeconds - 50),
          "Cap the chamber and let it steep undisturbed so the sugars finish dissolving."
        ),
        stepFrom(
          "Press slowly",
          30,
          "Flip onto your cup and press with steady pressure. Stop at the first hiss to leave the bitter tail behind."
        )
      );
      break;
    case "v60": {
      const bloom = 40;
      const pours = Math.round(specs.brewTimeSeconds * 0.5);
      const drawdown = Math.max(20, specs.brewTimeSeconds - bloom - pours);
      raw.push(
        stepFrom(
          "Rinse and dose",
          30,
          `Rinse the filter with hot water, discard it, then add ${specs.doseGrams} g of coffee ground ${grind}.`
        ),
        stepFrom(
          "Bloom",
          bloom,
          `Pour ${specs.doseGrams * 3} g of water at ${specs.waterTempC}°C, wet every ground and let the bed degas.`
        ),
        stepFrom(
          "Main pours",
          pours,
          `Pour in slow concentric circles up to ${specs.yieldGrams} g total, keeping the water level even.`
        ),
        stepFrom(
          "Drawdown",
          drawdown,
          `Let the bed drain flat. Aim to finish near ${formatDuration(specs.brewTimeSeconds)} overall (${specs.ratio}).`
        )
      );
      break;
    }
    case "press":
      raw.push(
        stepFrom(
          "Grind and dose",
          25,
          `Weigh ${specs.doseGrams} g of beans and grind ${grind}, close to coarse sea salt.`
        ),
        stepFrom(
          "Pour and stir",
          30,
          `Add ${specs.yieldGrams} g of water at ${specs.waterTempC}°C and stir once to submerge all the grounds.`
        ),
        stepFrom(
          "Steep",
          Math.max(60, specs.brewTimeSeconds - 60),
          "Set the lid on top without plunging and leave it alone."
        ),
        stepFrom(
          "Skim and plunge",
          30,
          "Skim the foam and floating fines, then plunge slowly and pour out right away to stop over-extraction."
        )
      );
      break;
    case "cold":
      raw.push(
        stepFrom(
          "Grind and combine",
          60,
          `Combine ${specs.doseGrams} g of coffee ground ${grind} with ${specs.yieldGrams} g of cold filtered water in a jar.`
        ),
        stepFrom(
          "Stir and seal",
          20,
          "Stir until every ground is wet, then seal the jar."
        ),
        stepFrom(
          "Refrigerate",
          30,
          `Steep in the fridge for about ${formatDuration(specs.brewTimeSeconds)}. The timer only covers the active work, not the wait.`
        ),
        stepFrom(
          "Strain",
          90,
          "Strain through a fine mesh and then a paper filter for a clean concentrate."
        )
      );
      break;
  }

  if (black) {
    raw.push(
      stepFrom(
        iced ? "Chill and serve" : "Rest and taste",
        20,
        iced
          ? "Pour over large ice cubes in a chilled glass and give it one gentle stir."
          : "Let the cup settle for a minute and taste as it cools toward 65–70°C, when sweetness opens up."
      )
    );
  } else {
    raw.push(
      stepFrom(
        iced ? "Cold-froth the milk" : "Texture the milk",
        iced ? 25 : 40,
        iced
          ? `Shake or whisk ${milkName} with a few ice cubes until lightly aerated, keeping it near ${milk.targetTempC}°C.`
          : `Steam ${milkName} to ${milk.targetTempC}°C for ${milk.textureStyle.toLowerCase()}, then swirl and tap to polish the foam.`
      ),
      stepFrom(
        key === "cold" && !iced ? "Dilute and serve" : "Combine and serve",
        20,
        iced
          ? "Fill a glass with ice, add the coffee, then pour the milk over the top."
          : key === "cold"
            ? "Dilute the concentrate 1:1 with 75°C water, then pour the milk in a steady stream."
            : "Pour the coffee into a warm cup, then add the milk in a steady stream and finish with a small wiggle."
      )
    );
  }

  return raw.map((step, index) => ({ ...step, stepNumber: index + 1 }));
};

const buildProTips = function (
  prefs: CraftPreferences,
  bean: BeanProfile,
  specs: BrewSpecs,
  milk: MilkGuidance
): string[] {
  const key = methodKeyOf(specs.method);
  const black = hasNoMilk(milk);
  const tips: string[] = [];
  const dark = bean.roastLevel === "Dark" || bean.roastLevel === "Medium-Dark";

  if (dark && (prefs.avoidNotes.includes("Bitter") || prefs.strength >= 4) && key === "espresso") {
    tips.push(
      `Pull a ristretto if a bitter edge appears: stop the shot near ${Math.round(specs.doseGrams * 1.5)} g and drop the water temperature by 2°C.`
    );
  }
  if (
    (key === "espresso" || key === "moka") &&
    (prefs.likedNotes.includes("Chocolaty") || prefs.likedNotes.includes("Sweet"))
  ) {
    tips.push(
      "Finish with a micro-pinch of flaky sea salt on the first sip. It mutes bitterness and lifts cocoa sweetness."
    );
  }
  if (!black && milk.milkType.toLowerCase().includes("oat")) {
    tips.push(
      `Stop the steam wand at ${milk.targetTempC}°C. Past 65°C oat starches go flat and chalky.`
    );
  }
  if (bean.roastLevel === "Light") {
    tips.push(
      "Preheat the brewer and use water just off the boil. Light roasts need the heat to extract their sweetness."
    );
  }
  if (prefs.likedNotes.includes("Spiced")) {
    tips.push(
      "Dust a little ground cinnamon or cardamom over the surface for warm spice without extra sugar."
    );
  }
  if (prefs.temperature === "Iced") {
    tips.push(
      "Pre-chill the glass so the ice melts slowly and the drink holds its flavor to the last sip."
    );
  }
  if (prefs.strength >= 4) {
    tips.push(
      "Weigh the output to the gram. Strong drinks swing quickly with tiny yield changes."
    );
  }
  tips.push(
    "Taste again after a minute. Sweetness and acidity open up as the cup drops below 65°C."
  );
  return tips.slice(0, 2);
};

const buildDrinkName = function (
  prefs: CraftPreferences,
  bean: BeanProfile,
  milk: MilkProfile
): string {
  const key = methodKeyOf(prefs.brewMethod);
  const black = hasNoMilk(milk);
  const iced = prefs.temperature === "Iced";
  const adjectiveSource =
    prefs.likedNotes.find((note) => NOTE_ADJECTIVES[note] !== undefined) ??
    bean.flavorTags.find((note) => NOTE_ADJECTIVES[note] !== undefined) ??
    "Chocolaty";
  const adjective = NOTE_ADJECTIVES[adjectiveSource] ?? "Velvet";
  const milkWord = black ? "" : milk.shortName === "Dairy" ? "Cream" : milk.shortName;
  const strong = prefs.strength >= 4;
  let style = "Cup";
  if (!black) {
    style =
      key === "espresso"
        ? strong
          ? "Cortado"
          : "Flat White"
        : key === "moka"
          ? "Moka Latte"
          : key === "aeropress"
            ? "Press Latte"
            : key === "v60"
              ? "Filter Latte"
              : key === "press"
                ? "French Press Latte"
                : "Cold Brew Latte";
    if (iced && key !== "cold") {
      style = `Iced ${style}`;
    }
  } else {
    style =
      key === "espresso"
        ? strong
          ? "Ristretto"
          : "Doppio"
        : key === "moka"
          ? "Moka Black"
          : key === "aeropress"
            ? "Clear Press"
            : key === "v60"
              ? "Pour-Over"
              : key === "press"
                ? "Press Pot"
                : "Cold Brew";
    if (iced && key !== "cold") {
      style = `Iced ${style}`;
    }
  }
  return [adjective, bean.signatureWord, milkWord, style].filter(Boolean).join(" ");
};

const buildTagline = function (bean: BeanProfile, milk: MilkProfile, prefs: CraftPreferences): string {
  const notes = bean.tastingNotes.slice(0, 2).map((note) => note.toLowerCase());
  const lead = notes.length === 2 ? `${notes[0]} and ${notes[1]}` : (notes[0] ?? "balanced sweetness");
  const finish = hasNoMilk(milk)
    ? "a clean, lingering finish"
    : `${milk.foamTexture.toLowerCase()} ${milk.shortName.toLowerCase()} milk`;
  const mood = prefs.temperature === "Iced" ? "served cold" : prefs.temperature === "Warm" ? "gently warm" : "steaming hot";
  const sentence = `${lead} over ${finish}, ${mood}.`;
  return sentence.charAt(0).toUpperCase() + sentence.slice(1);
};

const buildGreeting = function (
  prefs: CraftPreferences,
  bean: BeanProfile,
  specs: BrewSpecs,
  milk: MilkGuidance
): string {
  const key = methodKeyOf(specs.method);
  const wanted = prefs.likedNotes.slice(0, 3).map((note) => note.toLowerCase());
  const avoided = prefs.avoidNotes.slice(0, 2).map((note) => note.toLowerCase());
  const first = wanted.length > 0
    ? `You asked for ${joinList(wanted)}${avoided.length > 0 ? ` without any ${joinList(avoided)} notes` : ""}, so I matched ${bean.name}.`
    : `I matched ${bean.name} to balance your cup.`;
  const beanLine = `${roastGuidance(bean)}, with ${bean.acidityLevel.toLowerCase()} acidity and a ${bean.bodyLevel.toLowerCase()} body.`;

  let extraction = `At ${specs.waterTempC}°C and ${specs.ratio} it stays sweet and structured.`;
  if (key === "espresso" && (bean.roastLevel === "Dark" || bean.roastLevel === "Medium-Dark") && prefs.strength >= 4) {
    extraction = `A short ${specs.ratio} pull at ${specs.waterTempC}°C keeps the strength you want while leaving dry, astringent bitterness behind.`;
  } else if (bean.roastLevel === "Light") {
    extraction = `Hotter water at ${specs.waterTempC}°C and a ${specs.ratio} ratio pull out sweetness so the brightness tastes like fruit, not sourness.`;
  } else if (key === "cold") {
    extraction = `A long cold steep at ${specs.ratio} dissolves the sugars and leaves most of the acidity and bitterness behind.`;
  }

  const milkLine = hasNoMilk(milk)
    ? "Taste it as it cools toward 65°C to hear the origin clearly."
    : `Take the ${milk.milkType.toLowerCase()} to ${milk.targetTempC}°C for ${milk.textureStyle.toLowerCase()}.`;

  return `${first} ${beanLine} ${extraction} ${milkLine}`;
};

const buildWhyItFits = function (bean: BeanProfile, prefs: CraftPreferences): string {
  const matched = prefs.likedNotes.filter((note) => bean.flavorTags.includes(note));
  const avoided = prefs.avoidNotes.filter((note) => note === "Sour" || note === "Fruity" || note === "Bitter");
  const parts: string[] = [];
  if (matched.length > 0) {
    parts.push(`Delivers ${joinList(matched.map((note) => note.toLowerCase()))} character.`);
  } else {
    parts.push("A balanced profile that suits a wide range of tastes.");
  }
  if (avoided.includes("Sour") && bean.scores.acidity <= 4) {
    parts.push("Low acidity keeps sourness out of the cup.");
  }
  if (avoided.includes("Bitter") && bean.scores.bitterness <= 4) {
    parts.push("Naturally sweet, so bitterness stays low.");
  }
  if (avoided.includes("Fruity") && !bean.flavorTags.includes("Fruity")) {
    parts.push("No fruity edges to fight your milk.");
  }
  return parts.join(" ");
};

export const validatePreferences = function (prefs: CraftPreferences): string | null {
  if (prefs.message.trim().length === 0 && prefs.likedNotes.length === 0) {
    return "Describe what you are craving or pick at least one flavor note.";
  }
  return null;
};

export const craftRecipe = function (prefs: CraftPreferences): RecipeDraft {
  const bean = selectBean(prefs);
  const milk = resolveMilk(prefs.milkChoice);
  const brewSpecs = buildBrewSpecs(prefs.brewMethod, effectiveStrength(prefs), bean.roastLevel);
  const milkGuidance = buildMilkGuidance(milk, prefs.temperature);
  const flavorProfile = buildFlavorProfile(bean, milk, prefs);
  const steps = buildSteps(brewSpecs, milkGuidance, prefs.temperature);
  const likedInBean = prefs.likedNotes.filter((note) => bean.flavorTags.includes(note));
  const tastingNotes = [...bean.tastingNotes];
  likedInBean.slice(0, 2).forEach((note) => {
    if (!tastingNotes.includes(note) && tastingNotes.length < 4) {
      tastingNotes.push(note);
    }
  });

  return {
    preferences: { ...prefs, likedNotes: [...prefs.likedNotes], avoidNotes: [...prefs.avoidNotes] },
    drinkName: buildDrinkName(prefs, bean, milk),
    tagline: buildTagline(bean, milk, prefs),
    baristaGreeting: buildGreeting(prefs, bean, brewSpecs, milkGuidance),
    recommendedBean: {
      name: bean.name,
      origin: bean.origin,
      process: bean.process,
      roastProfile: `${bean.roastLevel} roast`,
      whyItFits: buildWhyItFits(bean, prefs),
    },
    milkGuidance,
    brewSpecs,
    flavorProfile,
    tastingNotes,
    steps,
    proTips: buildProTips(prefs, bean, brewSpecs, milkGuidance),
  };
};

export const signatureNameFor = function (drinkName: string, tastingNotes: readonly string[]): string {
  const openers = ["Velvet", "Golden", "Midnight", "Hearth", "Ember", "Silk"];
  const closers = ["Hearth", "Reserve", "Ritual", "Morning", "Cup", "Signature"];
  const seed = hashString(drinkName);
  const word = (tastingNotes[0] ?? "Cacao").split(" ").slice(-1)[0] ?? "Cacao";
  const opener = openers[seed % openers.length] ?? "Velvet";
  const closer = closers[Math.floor(seed / 7) % closers.length] ?? "Reserve";
  return `${opener} ${word.replace(/[^A-Za-z-]/g, "")} ${closer}`;
};
