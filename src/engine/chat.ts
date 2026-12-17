import { BREW_METHODS } from "../data/catalog";
import type { BaristaRecipe } from "../types/coffee";
import { buildBrewSpecs, findBeanByName, hasNoMilk, methodKeyOf, selectBean } from "./crafting";
import { formatDuration } from "./util";

interface ChatRule {
  test: (text: string) => boolean;
  reply: (recipe: BaristaRecipe, text: string) => string;
}

const has = function (text: string, words: readonly string[]): boolean {
  return words.some((word) => text.includes(word));
};

const mentionedMethod = function (text: string): string | null {
  const table: ReadonlyArray<[string, string]> = [
    ["moka", "Moka Pot"],
    ["aeropress", "AeroPress"],
    ["aero press", "AeroPress"],
    ["v60", "Pour Over V60"],
    ["pour over", "Pour Over V60"],
    ["pour-over", "Pour Over V60"],
    ["french press", "French Press"],
    ["cold brew", "Cold Brew"],
    ["espresso", "Espresso Machine"],
  ];
  const hit = table.find(([needle]) => text.includes(needle));
  return hit ? hit[1] : null;
};

const RULES: readonly ChatRule[] = [
  {
    test: (text) => has(text, ["bitter", "harsh", "burnt", "astringent"]),
    reply: (recipe) =>
      `Bitterness is over-extraction, so go one step coarser than ${recipe.brewSpecs.grindSetting.toLowerCase()} and drop the water from ${recipe.brewSpecs.waterTempC}°C to ${Math.max(84, recipe.brewSpecs.waterTempC - 3)}°C. If it is still sharp, cut the time by a couple of seconds. A micro-pinch of flaky sea salt on the first sip also mutes the harsh edge.`,
  },
  {
    test: (text) => has(text, ["sour", "acid", "sharp", "tangy"]),
    reply: (recipe) =>
      `Sourness means under-extraction. Go one step finer than ${recipe.brewSpecs.grindSetting.toLowerCase()}, raise the water to ${Math.min(96, recipe.brewSpecs.waterTempC + 3)}°C and let it run a little longer. Keep the ratio at ${recipe.brewSpecs.ratio} while you change only one variable at a time.`,
  },
  {
    test: (text) => mentionedMethod(text) !== null && has(text, ["instead", "switch", "swap", "without", "use", "brew", "make", "what if", "can i"]),
    reply: (recipe, text) => {
      const method = mentionedMethod(text) ?? recipe.brewSpecs.method;
      const bean = findBeanByName(recipe.recommendedBean.name) ?? selectBean(recipe.preferences);
      const specs = buildBrewSpecs(method, recipe.preferences.strength, bean.roastLevel);
      return `For ${method}, use ${specs.doseGrams} g of coffee ground ${specs.grindSetting.toLowerCase()} with ${specs.yieldGrams} g of water at ${specs.waterTempC}°C (${specs.ratio}), aiming for about ${formatDuration(specs.brewTimeSeconds)}. Keep the ${recipe.milkGuidance.milkType.toLowerCase()} plan the same and use the generate button above if you want the full step list for that method.`;
    },
  },
  {
    test: (text) => has(text, ["salt", "spice", "cinnamon", "cardamom", "finish", "garnish", "topping", "cocoa", "vanilla"]),
    reply: (recipe) =>
      `A micro-pinch of flaky sea salt lifts sweetness and trims bitterness. For a cozy finish dust ground cinnamon or cardamom over the surface, or add two drops of vanilla to the ${hasNoMilk(recipe.milkGuidance) ? "cup" : recipe.milkGuidance.milkType.toLowerCase()}. Add them one at a time so you can taste what each does.`,
  },
  {
    test: (text) => has(text, ["milk", "foam", "steam", "froth", "microfoam", "curdl", "split"]),
    reply: (recipe) =>
      hasNoMilk(recipe.milkGuidance)
        ? "This recipe is black, so there is no milk to texture. If you want to add some, warm it to about 60°C and pour a small splash after the first sip."
        : `Take the ${recipe.milkGuidance.milkType.toLowerCase()} to ${recipe.milkGuidance.targetTempC}°C for ${recipe.milkGuidance.textureStyle.toLowerCase()}. ${recipe.milkGuidance.pouringTip}`,
  },
  {
    test: (text) => has(text, ["grind", "coarse", "finer", "fine "]),
    reply: (recipe) =>
      `Your current grind is ${recipe.brewSpecs.grindSetting.toLowerCase()}. Move one step at a time: finer if the cup tastes sour or thin, coarser if it tastes bitter or dry. Pair every grind change with a note of the time so you can repeat it.`,
  },
  {
    test: (text) => has(text, ["stronger", "bolder", "weak", "thin", "watery", "strength"]),
    reply: (recipe) =>
      `To go stronger, add 1 g to the ${recipe.brewSpecs.doseGrams} g dose while keeping the ${recipe.brewSpecs.yieldGrams} g yield, which tightens the ratio from ${recipe.brewSpecs.ratio}. To go gentler, add about 10% more water instead of grinding coarser so the sweetness survives.`,
  },
  {
    test: (text) => has(text, ["ice", "iced", "cold", "chill"]),
    reply: (recipe) =>
      `To serve it cold, brew at the same ${recipe.brewSpecs.ratio} and pour straight over large cubes in a chilled glass. Use ${recipe.milkGuidance.milkType.toLowerCase()} straight from the fridge, shaken until lightly aerated. Big cubes melt slower and keep the flavor from thinning.`,
  },
  {
    test: (text) => has(text, ["temperature", "temp", "hotter", "cooler", "hot water"]),
    reply: (recipe) =>
      `You are brewing at ${recipe.brewSpecs.waterTempC}°C. Raise it 2 to 3°C for more sweetness and body, or lower it by the same for less bitterness. Change it only once per brew so the result is easy to read.`,
  },
  {
    test: (text) => has(text, ["bean", "roast", "origin", "coffee should", "which coffee"]),
    reply: (recipe) =>
      `${recipe.recommendedBean.name} is ${recipe.recommendedBean.roastProfile.toLowerCase()} from ${recipe.recommendedBean.origin}, ${recipe.recommendedBean.process.toLowerCase()}. ${recipe.recommendedBean.whyItFits} Use fresh beans within 4 weeks of the roast date for the best result.`,
  },
  {
    test: (text) => has(text, ["time", "how long", "timer", "seconds"]),
    reply: (recipe) =>
      `Aim for about ${formatDuration(recipe.brewSpecs.brewTimeSeconds)} total for the ${recipe.brewSpecs.method.toLowerCase()}. The timer on the right walks you through each step and moves on by itself when a step ends.`,
  },
  {
    test: (text) => has(text, ["thank", "thanks", "great", "awesome", "perfect"]),
    reply: () =>
      "Happy to help. Taste it while it cools a little and rate the cup in the Dial in tab so I can tune the next brew.",
  },
  {
    test: (text) => has(text, ["hello", "hi ", "hey"]),
    reply: (recipe) =>
      `Hello. Your ${recipe.drinkName} is ready on the bench. Ask me about grind, temperature, milk, gear swaps or finishing touches.`,
  },
];

export const answerBarista = function (question: string, recipe: BaristaRecipe): string {
  const text = `${question.toLowerCase().trim()} `;
  const rule = RULES.find((candidate) => candidate.test(text));
  if (rule) {
    return rule.reply(recipe, text);
  }
  const methods = BREW_METHODS.filter((method) => methodKeyOf(method) !== methodKeyOf(recipe.brewSpecs.method))
    .slice(0, 2)
    .join(" or ");
  return `Your ${recipe.drinkName} uses ${recipe.brewSpecs.doseGrams} g at ${recipe.brewSpecs.ratio}, ${recipe.brewSpecs.waterTempC}°C with a ${recipe.brewSpecs.grindSetting.toLowerCase()} grind. Ask me about bitterness, sourness, grind, milk temperature, a finishing touch or switching to ${methods} and I will give you exact numbers.`;
};
