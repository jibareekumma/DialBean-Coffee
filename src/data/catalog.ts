import darkBeansImage from "../assets/images/beans-dark-roast.jpg";
import mediumBeansImage from "../assets/images/beans-medium-roast.jpg";
import type { BeanProfile, MilkProfile, PromptPreset } from "../types/coffee";

export const FLAVOR_NOTE_OPTIONS: readonly string[] = [
  "Chocolaty",
  "Nutty",
  "Sweet",
  "Bold",
  "Caramelized",
  "Spiced",
  "Fruity",
  "Floral",
  "Smoky",
  "Velvety",
];

export const AVOID_NOTE_OPTIONS: readonly string[] = [
  "Sour",
  "Fruity",
  "Bitter",
  "Floral",
  "Smoky",
  "Thin / Watery",
];

export const ROAST_LEVELS: readonly string[] = [
  "Light",
  "Medium",
  "Medium-Dark",
  "Dark",
];

export const BREW_METHODS: readonly string[] = [
  "Espresso Machine",
  "Moka Pot",
  "AeroPress",
  "Pour Over V60",
  "French Press",
  "Cold Brew",
];

export const TEMPERATURE_OPTIONS: readonly string[] = [
  "Hot & Cozy",
  "Warm",
  "Iced",
];

export const BEAN_OWN_DARK = "User's Own Dark Roast";
export const BEAN_BARISTA_CHOICE = "Barista's Choice";
export const MILK_BLACK = "Black / No Milk";

export const PROMPT_PRESETS: readonly PromptPreset[] = [
  {
    id: "cozy-dark-oat",
    label: "Cozy dark roast and oat",
    preferences: {
      message:
        "I really want a morning drink that's super strong but not too bitter. I love rich chocolaty and nutty flavors, but I hate sour or fruity notes. I'm using an oat milk alternative and have some dark roast beans. Give me something cozy!",
      likedNotes: ["Chocolaty", "Nutty", "Bold", "Sweet"],
      avoidNotes: ["Sour", "Fruity"],
      beanChoice: BEAN_OWN_DARK,
      roastLevel: "Dark",
      milkChoice: "Oat Barista",
      brewMethod: "Espresso Machine",
      strength: 5,
      temperature: "Hot & Cozy",
    },
  },
  {
    id: "bright-floral-pourover",
    label: "Crisp citrus pour-over",
    preferences: {
      message:
        "Looking for an uplifting afternoon pour-over that highlights bright stone fruit and jasmine tea clarity without heavy roast smoke.",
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
    id: "iced-caramel-almond",
    label: "Silky iced almond cortado",
    preferences: {
      message:
        "Need an iced afternoon pick-me-up with toasted caramel sweetness, smooth body, and zero harshness using almond milk.",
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
];

export const CURATED_BEANS: readonly BeanProfile[] = [
  {
    id: "own-dark-roast",
    name: "House Dark Roast Reserve",
    signatureWord: "Dark-Cacao",
    origin: "Brazil & Sumatra Blend",
    roastLevel: "Dark",
    process: "Natural & Wet-Hulled",
    elevation: "1,150–1,450 masl",
    tastingNotes: ["72% Dark Cacao", "Toasted Walnut", "Molasses"],
    flavorTags: ["Chocolaty", "Nutty", "Bold", "Smoky", "Caramelized"],
    scores: { body: 9, sweetness: 6, bitterness: 6, acidity: 2 },
    acidityLevel: "Very Low",
    bodyLevel: "Syrupy & Heavy",
    description:
      "Developed past the first crack edge to mute bright organic acids while amplifying bittersweet cacao and roasted nut oils. Ideal for oat and dairy milk drinks.",
    imageUrl: darkBeansImage,
    bestFor: "Ristretto, Cortado, Moka Pot",
  },
  {
    id: "brazil-cerrado",
    name: "Brazil Cerrado Mineiro",
    signatureWord: "Hazelnut",
    origin: "Minas Gerais, Brazil",
    roastLevel: "Medium-Dark",
    process: "Pulped Natural",
    elevation: "1,100 masl",
    tastingNotes: ["Roasted Hazelnut", "Milk Chocolate", "Praline"],
    flavorTags: ["Nutty", "Chocolaty", "Sweet", "Caramelized", "Velvety"],
    scores: { body: 7, sweetness: 8, bitterness: 3, acidity: 3 },
    acidityLevel: "Low",
    bodyLevel: "Creamy",
    description:
      "Classic nutty sweetness with virtually zero sourness. Natural sugars caramelize cleanly during roasting for effortless espresso balance.",
    imageUrl: mediumBeansImage,
    bestFor: "Flat White, Oat Latte, Espresso",
  },
  {
    id: "sumatra-mandheling",
    name: "Sumatra Mandheling",
    signatureWord: "Cocoa-Cedar",
    origin: "Aceh, Indonesia",
    roastLevel: "Dark",
    process: "Wet-Hulled (Giling Basah)",
    elevation: "1,500 masl",
    tastingNotes: ["Baker's Chocolate", "Cedar Spice", "Brown Sugar"],
    flavorTags: ["Chocolaty", "Spiced", "Bold", "Smoky", "Velvety"],
    scores: { body: 9, sweetness: 6, bitterness: 5, acidity: 2 },
    acidityLevel: "Minimal",
    bodyLevel: "Full & Velvety",
    description:
      "Deep, earthy structure with a velvety mouthfeel that cuts cleanly through rich plant milks without any sharp citrus edges.",
    bestFor: "French Press, Cozy Oat Lattes",
  },
  {
    id: "guatemala-antigua",
    name: "Guatemala Antigua",
    signatureWord: "Toffee-Cocoa",
    origin: "Sacatepéquez, Guatemala",
    roastLevel: "Medium",
    process: "Washed",
    elevation: "1,600 masl",
    tastingNotes: ["Bittersweet Cocoa", "Toffee", "Almond Butter"],
    flavorTags: ["Chocolaty", "Caramelized", "Nutty", "Sweet"],
    scores: { body: 7, sweetness: 7, bitterness: 3, acidity: 5 },
    acidityLevel: "Soft & Rounded",
    bodyLevel: "Medium-Full",
    description:
      "Volcanic pumice soil yields remarkable sweetness and chocolate clarity with a gentle, rounded finish that never tastes sharp.",
    bestFor: "AeroPress, Espresso, Pour Over",
  },
  {
    id: "colombia-huila",
    name: "Colombia Huila El Paraíso",
    signatureWord: "Caramel-Plum",
    origin: "Huila, Colombia",
    roastLevel: "Medium",
    process: "Washed",
    elevation: "1,750 masl",
    tastingNotes: ["Caramel", "Roasted Almond", "Red Plum"],
    flavorTags: ["Caramelized", "Nutty", "Sweet", "Fruity"],
    scores: { body: 6, sweetness: 7, bitterness: 3, acidity: 6 },
    acidityLevel: "Balanced",
    bodyLevel: "Silky",
    description:
      "A versatile everyday single origin balancing sweet caramel depth with a clean, structured finish.",
    bestFor: "V60 Pour Over, Cortado",
  },
  {
    id: "ethiopia-yirgacheffe",
    name: "Ethiopia Yirgacheffe Kochere",
    signatureWord: "Jasmine-Peach",
    origin: "Gedeo Zone, Ethiopia",
    roastLevel: "Light",
    process: "Washed",
    elevation: "2,050 masl",
    tastingNotes: ["Bergamot", "White Peach", "Jasmine"],
    flavorTags: ["Fruity", "Floral", "Sweet"],
    scores: { body: 4, sweetness: 6, bitterness: 2, acidity: 9 },
    acidityLevel: "Bright & Crisp",
    bodyLevel: "Tea-Like",
    description:
      "High-altitude heirloom coffee bursting with floral aromatics and crisp citrus clarity, best enjoyed black without milk.",
    bestFor: "Pour Over V60, Iced Filter",
  },
];

export const MILK_PROFILES: readonly MilkProfile[] = [
  {
    id: "oat-barista",
    name: "Oat Barista",
    shortName: "Oat",
    styleLabel: "Plant-based, malted",
    idealTempC: 60,
    foamTexture: "Glossy & Velvety",
    sweetness: "Naturally High",
    sweetnessBoost: 1.5,
    flavorAffinity: "Dark roast cacao, hazelnut, caramel",
    baristaNote:
      "Enzymatic oat starches turn naturally sweet around 58–62°C. Stop steaming early so it never goes flat or chalky.",
  },
  {
    id: "almond-barista",
    name: "Almond Barista",
    shortName: "Almond",
    styleLabel: "Plant-based, nutty",
    idealTempC: 57,
    foamTexture: "Light & Silky",
    sweetness: "Subtle & Dry",
    sweetnessBoost: 0.3,
    flavorAffinity: "Toasted nut, praline, medium roasts",
    baristaNote:
      "Keep under 60°C and pour immediately after steaming to avoid protein separation against higher-acid espresso.",
  },
  {
    id: "soy-barista",
    name: "Soy Barista",
    shortName: "Soy",
    styleLabel: "Plant-based, high protein",
    idealTempC: 58,
    foamTexture: "Dense Microfoam",
    sweetness: "Creamy & Neutral",
    sweetnessBoost: 0.5,
    flavorAffinity: "Dark chocolate, spiced blends, bold shots",
    baristaNote:
      "Pre-warm your cup so thermal shock does not curdle soy proteins when meeting hot espresso.",
  },
  {
    id: "coconut-barista",
    name: "Coconut Barista",
    shortName: "Coconut",
    styleLabel: "Plant-based, tropical",
    idealTempC: 56,
    foamTexture: "Airy & Satin",
    sweetness: "Rich & Aromatic",
    sweetnessBoost: 1,
    flavorAffinity: "Bittersweet cacao, spiced mocha, iced drinks",
    baristaNote:
      "Pairs memorably with dark roasts and iced espressos, and does best with minimal aeration.",
  },
  {
    id: "whole-dairy",
    name: "Whole Dairy Milk",
    shortName: "Dairy",
    styleLabel: "Traditional, 3.8% fat",
    idealTempC: 63,
    foamTexture: "Thick & Elastic",
    sweetness: "Rich Lactose",
    sweetnessBoost: 1.2,
    flavorAffinity: "Universal espresso & chocolate blends",
    baristaNote:
      "Steaming to 62–65°C maximizes lactose sweetness while keeping microfoam elastic for clean latte art.",
  },
  {
    id: "black-no-milk",
    name: MILK_BLACK,
    shortName: "Black",
    styleLabel: "Pure extraction",
    idealTempC: 70,
    foamTexture: "Crema or Clean Clarity",
    sweetness: "Origin-Driven",
    sweetnessBoost: 0,
    flavorAffinity: "Single-origin filter, ristretto, Americano",
    baristaNote:
      "Let brewed coffee cool to 65–70°C before tasting. Sweetness and origin clarity open up dramatically as heat drops.",
  },
];
