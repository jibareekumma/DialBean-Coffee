import type { BaristaRecipe } from "../types/coffee";
import { hasNoMilk, methodKeyOf } from "./crafting";

export interface GroceryItem {
  id: string;
  name: string;
  detail: string;
}

export interface GrocerySection {
  title: string;
  items: GroceryItem[];
}

const equipmentFor = function (recipe: BaristaRecipe): GroceryItem[] {
  const key = methodKeyOf(recipe.brewSpecs.method);
  const items: GroceryItem[] = [];
  switch (key) {
    case "espresso":
      items.push(
        { id: "eq-espresso", name: "Espresso machine and portafilter", detail: "Calibrated for 9-bar extraction" },
        { id: "eq-tamper", name: "Calibrated tamper and dosing funnel", detail: "For even puck compression" }
      );
      break;
    case "moka":
      items.push({ id: "eq-moka", name: "Stovetop Moka pot", detail: "Pre-warmed base chamber recommended" });
      break;
    case "aeropress":
      items.push({ id: "eq-aeropress", name: "AeroPress and paper micro-filters", detail: "Rinse the filter before brewing" });
      break;
    case "v60":
      items.push(
        { id: "eq-v60", name: "Pour-over dripper and paper filters", detail: "Conical V60 or flat-bottom brewer" },
        { id: "eq-kettle", name: "Gooseneck pouring kettle", detail: "For controlled bloom and concentric pours" }
      );
      break;
    case "press":
      items.push({ id: "eq-french", name: "French press carafe", detail: "Glass or insulated stainless steel" });
      break;
    case "cold":
      items.push({ id: "eq-coldbrew", name: "Cold brew jar and fine mesh filter", detail: "For overnight steeping and clean straining" });
      break;
  }
  items.push(
    { id: "eq-grinder", name: "Burr coffee grinder", detail: `Set to ${recipe.brewSpecs.grindSetting.toLowerCase()}` },
    { id: "eq-scale", name: "Digital brew scale (0.1 g precision)", detail: "To weigh the dose and yield accurately" }
  );
  if (!hasNoMilk(recipe.milkGuidance)) {
    const target = recipe.milkGuidance.targetTempC;
    if (target <= 15) {
      items.push({ id: "eq-iced-glass", name: "Chilled serving glass and ice cube tray", detail: `For serving cold at ${target}°C` });
    } else if (key === "espresso") {
      items.push({ id: "eq-pitcher", name: "Stainless steel milk pitcher and thermometer", detail: `Target steam finish: ${target}°C` });
    } else {
      items.push({ id: "eq-frother", name: "Handheld milk frother or small saucepan", detail: `Warm the milk gently to ${target}°C` });
    }
  }
  if (key !== "v60" && key !== "espresso" && key !== "cold") {
    items.push({ id: "eq-kettle-std", name: "Temperature-controlled kettle", detail: "For hitting the exact brew water temperature" });
  }
  return items;
};

const ACCENTS: ReadonlyArray<{ keyword: string; name: string; detail: string }> = [
  { keyword: "sea salt", name: "Flaky sea salt", detail: "A micro-pinch mutes bitterness and lifts sweetness" },
  { keyword: "cocoa", name: "Unsweetened cocoa powder", detail: "For dusting the surface or deepening chocolate body" },
  { keyword: "cacao", name: "Cacao nibs or cacao powder", detail: "Optional aromatic finishing accent" },
  { keyword: "cinnamon", name: "Ground cinnamon", detail: "Warm spice garnish" },
  { keyword: "cardamom", name: "Ground green cardamom", detail: "Subtle aromatic spice finish" },
  { keyword: "vanilla", name: "Pure vanilla extract", detail: "One or two drops round dark roast edges" },
  { keyword: "maple", name: "Pure maple syrup", detail: "Natural warm sweetener" },
  { keyword: "honey", name: "Wildflower honey", detail: "Optional subtle sweetness" },
  { keyword: "brown sugar", name: "Dark brown sugar", detail: "Molasses-rich sweetness" },
];

export const buildShoppingSections = function (recipe: BaristaRecipe): GrocerySection[] {
  const black = hasNoMilk(recipe.milkGuidance);
  const sections: GrocerySection[] = [
    {
      title: "Beans",
      items: [
        {
          id: "bean-primary",
          name: recipe.recommendedBean.name,
          detail: `${recipe.recommendedBean.roastProfile} from ${recipe.recommendedBean.origin} (${recipe.recommendedBean.process}). ${recipe.brewSpecs.doseGrams} g per cup, a 250 g bag makes about ${Math.floor(250 / recipe.brewSpecs.doseGrams)} cups.`,
        },
      ],
    },
    {
      title: "Milk",
      items: black
        ? [
            {
              id: "milk-none",
              name: "Filtered brewing water",
              detail: "This drink is enjoyed black, so no milk is needed",
            },
          ]
        : [
            {
              id: "milk-primary",
              name: recipe.milkGuidance.milkType,
              detail: `Barista-grade carton for ${recipe.milkGuidance.textureStyle.toLowerCase()}, finished at ${recipe.milkGuidance.targetTempC}°C`,
            },
          ],
    },
    { title: "Equipment", items: equipmentFor(recipe) },
  ];
  const combined = [...recipe.proTips, ...recipe.steps.map((step) => step.instruction)]
    .join(" ")
    .toLowerCase();
  const pantry: GroceryItem[] = ACCENTS.filter((accent) => combined.includes(accent.keyword)).map(
    (accent) => ({
      id: `pantry-${accent.keyword.replace(/\s+/g, "-")}`,
      name: accent.name,
      detail: accent.detail,
    })
  );
  if (pantry.length > 0) {
    sections.push({ title: "Optional pantry", items: pantry });
  }
  return sections;
};

export const formatShoppingList = function (
  recipe: BaristaRecipe,
  sections: readonly GrocerySection[],
  checked: readonly string[]
): string {
  const lines: string[] = [
    `Shopping list for ${recipe.drinkName}`,
    `${recipe.brewSpecs.method}, ${recipe.brewSpecs.doseGrams} g dose, ${recipe.milkGuidance.milkType}`,
    "",
  ];
  sections.forEach((section) => {
    lines.push(section.title);
    section.items.forEach((item) => {
      lines.push(`${checked.includes(item.id) ? "[x]" : "[ ]"} ${item.name}: ${item.detail}`);
    });
    lines.push("");
  });
  return lines.join("\n").trim();
};

export const formatRecipeText = function (recipe: BaristaRecipe): string {
  const steps = [...recipe.steps]
    .sort((a, b) => a.stepNumber - b.stepNumber)
    .map((step) => `${step.stepNumber}. ${step.title} (${step.durationSeconds}s): ${step.instruction}`)
    .join("\n");
  const tips = recipe.proTips.map((tip) => `- ${tip}`).join("\n");
  const specs = recipe.brewSpecs;
  return [
    recipe.drinkName,
    recipe.tagline,
    "",
    `Bean: ${recipe.recommendedBean.name} (${recipe.recommendedBean.roastProfile}, ${recipe.recommendedBean.origin})`,
    `Milk: ${recipe.milkGuidance.milkType} at ${recipe.milkGuidance.targetTempC}°C (${recipe.milkGuidance.textureStyle})`,
    `Brew: ${specs.method}, ${specs.doseGrams} g to ${specs.yieldGrams} g (${specs.ratio}), ${specs.waterTempC}°C, ${specs.brewTimeSeconds}s, ${specs.grindSetting}`,
    `Tasting notes: ${recipe.tastingNotes.join(", ")}`,
    "",
    `Barista note: ${recipe.baristaGreeting}`,
    "",
    "Steps",
    steps,
    "",
    "Finishing tips",
    tips,
    "",
    "Crafted with Roastline",
  ].join("\n");
};
