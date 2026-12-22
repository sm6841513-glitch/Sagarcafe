import type {
  AspectRatioId,
  CafeScene,
  EngineFormat,
  FramingId,
  IdentityGuardrail,
  LensOption,
  PromptConfig,
  SavedVariation,
  StudioOption,
} from "../types/studio";

export const CAFE_SCENES: CafeScene[] = [
  {
    id: "pendant-evening",
    title: "Warm Pendant Dusk",
    subtitle: "Walnut table, hanging Edison bulbs & glass corner",
    imageUrl: "/src/assets/images/cafe_pendant_evening_1797942142866.jpg",
    aspectClass: "aspect-[3/4]",
    exif: "50mm · f/1.4 · 3200K",
    lightingPrompt:
      "warm glowing hanging pendant lights overhead, soft blue dusk light through tall black-framed glass windows, balanced tungsten fill on the face, gentle specular catchlights in the eyes, deep refined shadows",
    recommendedTableId: "latte-croissant",
    lightingNotes:
      "Warm overhead amber balanced against cool twilight glass creates natural skin depth and cinematic separation.",
    colorTemp: "3200K Amber / Dusk Fill",
    previewTint: "rgba(229, 179, 76, 0.10)",
    defaultExposure: 100,
    defaultWarmth: 12,
  },
  {
    id: "sunlit-window",
    title: "Golden Hour Window",
    subtitle: "Floor-to-ceiling daylight, oak table & indoor olive trees",
    imageUrl: "/src/assets/images/cafe_sunlit_window_1797942144675.jpg",
    aspectClass: "aspect-[4/3]",
    exif: "35mm · f/1.8 · 4800K",
    lightingPrompt:
      "soft golden hour natural daylight streaming through large floor-to-ceiling glass windows, airy directional side-lighting across the face, gentle warm shadows against plaster walls and potted olive trees",
    recommendedTableId: "latte-water",
    lightingNotes:
      "Soft side-light from large glass windows yields flattering, true-to-life skin tones with minimal harsh shadows.",
    colorTemp: "4800K Golden Daylight",
    previewTint: "rgba(244, 214, 152, 0.08)",
    defaultExposure: 105,
    defaultWarmth: 8,
  },
  {
    id: "coffee-snacks",
    title: "Artisan Table Close-Up",
    subtitle: "Oak table spread with cappuccino, pastries & bokeh bulbs",
    imageUrl: "/src/assets/images/cafe_coffee_snacks_1797942144788.jpg",
    aspectClass: "aspect-[4/3]",
    exif: "85mm · f/1.4 · 3600K",
    lightingPrompt:
      "creamy bokeh of warm hanging filament bulbs in the modern café interior background, soft diffused daylight from the side window illuminating the wooden table and natural skin tones evenly",
    recommendedTableId: "cappuccino-pastries",
    lightingNotes:
      "Even cross-lighting pairs smoothly with straight-on portrait references and showcases table textures cleanly.",
    colorTemp: "3600K Soft Warm Neutral",
    previewTint: "rgba(218, 175, 110, 0.07)",
    defaultExposure: 102,
    defaultWarmth: 6,
  },
  {
    id: "rainy-amber",
    title: "Rainy Evening Amber",
    subtitle: "Rain-streaked glass, glowing brass lamps & city bokeh",
    imageUrl: "/src/assets/images/cafe_rainy_amber_1797942145042.jpg",
    aspectClass: "aspect-[16/9]",
    exif: "50mm · f/1.4 · 2900K",
    lightingPrompt:
      "moody rainy twilight outside tall glass windows glistening with raindrops and blurred city streetlamps, warm amber hanging lamps casting intimate cinematic rim light over dark timber tables and indoor greenery",
    recommendedTableId: "coffee-tart",
    lightingNotes:
      "Strong contrast and warm rim light work best when your reference photo has clear, even front lighting.",
    colorTemp: "2900K Tungsten Rim",
    previewTint: "rgba(212, 145, 58, 0.14)",
    defaultExposure: 94,
    defaultWarmth: 18,
  },
];

export const WARDROBE_OPTIONS: StudioOption[] = [
  {
    id: "black-shirt",
    label: "Stylish Black Shirt",
    detail: "Relaxed tailored fit",
    promptFragment:
      "wearing a stylish tailored black button-down shirt with crisp matte fabric texture",
  },
  {
    id: "charcoal-linen",
    label: "Charcoal Linen",
    detail: "Open collar, effortless",
    promptFragment:
      "wearing a charcoal-grey breathable linen shirt with natural woven creases and subtle sheen",
  },
  {
    id: "espresso-knit",
    label: "Espresso Knitwear",
    detail: "Fine-gauge crewneck",
    promptFragment:
      "wearing a refined fine-knit dark espresso crewneck sweater with understated texture",
  },
  {
    id: "cream-blazer",
    label: "Stone Blazer",
    detail: "Layered over black tee",
    promptFragment:
      "wearing a softly structured warm stone blazer layered over a fitted black crew neck",
  },
  {
    id: "olive-overshirt",
    label: "Olive Overshirt",
    detail: "Casual brushed twill",
    promptFragment:
      "wearing a modern muted olive brushed-twill overshirt over a clean dark base layer",
  },
];

export const TABLE_OPTIONS: StudioOption[] = [
  {
    id: "latte-croissant",
    label: "Coffee & Croissant",
    detail: "Ceramic latte + berries",
    promptFragment:
      "a handcrafted ceramic cup of latte art coffee on a saucer, a stoneware plate with a golden flaky croissant and fresh berries",
  },
  {
    id: "cappuccino-pastries",
    label: "Cappuccino & Pastries",
    detail: "Almond danish + cookie",
    promptFragment:
      "a speckled stoneware cup of velvety cappuccino beside a dark slate plate holding a butter croissant, almond danish, and chocolate chunk cookie",
  },
  {
    id: "latte-water",
    label: "Minimal Latte Set",
    detail: "Glass water + pastry",
    promptFragment:
      "a warm ceramic latte cup, a small clear glass of sparkling water, and a minimalist white plate with a freshly baked pastry",
  },
  {
    id: "coffee-tart",
    label: "Steaming Coffee & Tart",
    detail: "Artisan berry dessert",
    promptFragment:
      "a steaming ceramic coffee cup and a plated artisanal berry tart resting on a folded linen napkin with a brass spoon",
  },
];

export const LENS_OPTIONS: LensOption[] = [
  {
    id: "85mm",
    label: "85mm Portrait",
    specs: "f/1.4 · Compression",
    promptFragment:
      "shot on a full-frame DSLR with an 85mm f/1.4 prime lens, razor-sharp focus on the eyes, creamy cinematic background bokeh",
  },
  {
    id: "50mm",
    label: "50mm Cinematic",
    specs: "f/1.2 · Natural POV",
    promptFragment:
      "shot on a 50mm f/1.2 lens with natural human-eye perspective, subtle filmic depth falloff, crisp facial detail",
  },
  {
    id: "35mm",
    label: "35mm Editorial",
    specs: "f/1.8 · Storyteller",
    promptFragment:
      "shot on a 35mm f/1.8 documentary lens revealing the rich modern café architecture, large windows, and table spread in depth",
  },
  {
    id: "medium-format",
    label: "Medium Format",
    specs: "80mm f/2.0 · Rich tones",
    promptFragment:
      "captured on digital medium format with an 80mm f/2.0 lens, ultra-clean tonal graduation, natural highlight roll-off, refined skin fidelity",
  },
];

export const FRAMING_OPTIONS: {
  id: FramingId;
  label: string;
  promptFragment: string;
}[] = [
  {
    id: "half-body",
    label: "Seated Half-Body",
    promptFragment:
      "comfortable seated half-body portrait at the wooden café table with coffee and snacks prominent in the lower foreground",
  },
  {
    id: "chest-up",
    label: "Chest-Up Portrait",
    promptFragment:
      "intimate chest-up portrait leaning subtly toward the wooden table with soft coffee cup bokeh entering the bottom edge",
  },
  {
    id: "environmental",
    label: "Environmental Wide",
    promptFragment:
      "environmental seated portrait showing the full modern café interior, hanging lights, wooden shelving, and expansive glass windows",
  },
  {
    id: "close-editorial",
    label: "Close Editorial",
    promptFragment:
      "refined close-up editorial portrait preserving every facial contour and natural skin pore while hanging café lights glow behind",
  },
];

export const ASPECT_RATIOS: {
  id: AspectRatioId;
  label: string;
  ratioClass: string;
}[] = [
  { id: "3:4", label: "3:4", ratioClass: "aspect-[3/4]" },
  { id: "4:5", label: "4:5", ratioClass: "aspect-[4/5]" },
  { id: "16:9", label: "16:9", ratioClass: "aspect-[16/9]" },
  { id: "1:1", label: "1:1", ratioClass: "aspect-square" },
  { id: "9:16", label: "9:16", ratioClass: "aspect-[9/16]" },
];

export const IDENTITY_GUARDRAILS: IdentityGuardrail[] = [
  {
    id: "exact-face",
    label: "Exact face & features",
    promptFragment:
      "preserve the person's original face, facial proportions, bone structure, eyes, nose, and lips identically to the uploaded reference photo",
  },
  {
    id: "hairstyle",
    label: "Original hairstyle",
    promptFragment:
      "keep the exact original hairstyle, hairline, hair texture, and natural volume from the reference image",
  },
  {
    id: "natural-skin",
    label: "Natural skin tones",
    promptFragment:
      "authentic natural skin tones with realistic pores, subtle micro-texture, and zero artificial airbrushing",
  },
  {
    id: "identity-lock",
    label: "Do not alter identity",
    promptFragment:
      "do not change, beautify, age, or morph the subject's identity in any way",
  },
  {
    id: "authentic-hands",
    label: "Natural hands & posture",
    promptFragment:
      "relaxed candid posture with anatomically accurate hands resting comfortably near the wooden table",
  },
];

export const ENGINE_FORMATS: {
  id: EngineFormat;
  label: string;
  hint: string;
}[] = [
  {
    id: "universal",
    label: "Universal",
    hint: "Structured natural prose for any face-reference generator.",
  },
  {
    id: "gemini",
    label: "Nano Banana / Gemini",
    hint: "Explicit identity-lock directives optimized for multimodal editing.",
  },
  {
    id: "midjourney",
    label: "Midjourney",
    hint: "Concise cinematic descriptor with aspect and stylize flags.",
  },
  {
    id: "flux",
    label: "Flux",
    hint: "Camera-forward photorealism prose with subtle lens cues.",
  },
];

export const DEFAULT_CONFIG: PromptConfig = {
  engine: "universal",
  sceneId: "pendant-evening",
  wardrobeId: "black-shirt",
  tableId: "latte-croissant",
  lensId: "85mm",
  framingId: "half-body",
  aspectRatio: "3:4",
  guardrails: [
    "exact-face",
    "hairstyle",
    "natural-skin",
    "identity-lock",
    "authentic-hands",
  ],
  extraDetails: "",
  resolutionLabel: "4K HD",
};

export const STARTER_VARIATIONS: SavedVariation[] = [
  {
    id: "starter-original",
    name: "Original Modern Café Portrait",
    createdAt: "Default preset",
    config: DEFAULT_CONFIG,
  },
  {
    id: "starter-golden",
    name: "Golden Hour Window Editorial",
    createdAt: "Preset",
    config: {
      ...DEFAULT_CONFIG,
      sceneId: "sunlit-window",
      wardrobeId: "charcoal-linen",
      tableId: "latte-water",
      lensId: "35mm",
      framingId: "environmental",
      aspectRatio: "4:5",
      extraDetails: "looking calmly toward the window with soft natural smile",
    },
  },
];

export function buildNegativePrompt(): string {
  return [
    "altered face",
    "different person",
    "morphed identity",
    "changed hairstyle",
    "plastic skin",
    "over-smoothed airbrushed face",
    "waxy texture",
    "harsh artificial flash",
    "oversaturated neon colors",
    "extra fingers",
    "distorted hands",
    "warped coffee cup",
    "floating cutlery",
    "blurry eyes",
    "low resolution",
    "cartoon",
    "3d render",
    "text",
    "watermark",
    "logo",
  ].join(", ");
}

export function buildMasterPrompt(config: PromptConfig): string {
  const scene =
    CAFE_SCENES.find((s) => s.id === config.sceneId) ?? CAFE_SCENES[0];
  const wardrobe =
    WARDROBE_OPTIONS.find((w) => w.id === config.wardrobeId) ??
    WARDROBE_OPTIONS[0];
  const table =
    TABLE_OPTIONS.find((t) => t.id === config.tableId) ?? TABLE_OPTIONS[0];
  const lens =
    LENS_OPTIONS.find((l) => l.id === config.lensId) ?? LENS_OPTIONS[0];
  const framing =
    FRAMING_OPTIONS.find((f) => f.id === config.framingId) ??
    FRAMING_OPTIONS[0];

  const activeGuardrails = IDENTITY_GUARDRAILS.filter((g) =>
    config.guardrails.includes(g.id),
  ).map((g) => g.promptFragment);

  const extra = config.extraDetails.trim();

  if (config.engine === "midjourney") {
    const core = [
      `Highly realistic cinematic DSLR portrait of the exact same person from the uploaded reference photo, sitting inside a beautiful modern architectural café`,
      wardrobe.promptFragment,
      `seated comfortably at a solid wooden table with ${table.promptFragment}`,
      scene.lightingPrompt,
      extra,
      lens.promptFragment,
      activeGuardrails.length > 0 ? activeGuardrails.join(", ") : "",
      `${config.resolutionLabel}, ultra-realistic, natural color grading, sharp facial details, premium editorial portrait`,
    ]
      .filter(Boolean)
      .join(", ");
    return `${core} --ar ${config.aspectRatio} --style raw --q 2`;
  }

  if (config.engine === "gemini") {
    return [
      `Using the uploaded picture strictly as the face and identity reference, edit the scene to place this exact person in a highly realistic, cinematic photograph inside a beautiful modern café.`,
      activeGuardrails.length > 0
        ? `Identity lock: ${activeGuardrails.join("; ")}.`
        : "",
      `Composition & Wardrobe: ${framing.promptFragment}, ${wardrobe.promptFragment}.${extra ? ` Additional direction: ${extra}.` : ""}`,
      `Table & Environment: On the wooden café table place ${table.promptFragment}. Surround the scene with elegant modern interior decor, natural textures, lush indoor plants, large glass windows, and a refined café background.`,
      `Lighting & Camera: ${scene.lightingPrompt}. ${lens.promptFragment}.`,
      `Style & Finish: Ultra-realistic, ${config.resolutionLabel}, cinematic DSLR portrait photography, natural colors, sharp facial details, authentic filmic grain, no face alteration.`,
    ]
      .filter(Boolean)
      .join("\n\n");
  }

  if (config.engine === "flux") {
    return [
      `Editorial ${lens.label.toLowerCase()} photograph (${lens.specs}) of the person from the reference image sitting comfortably at a wooden table inside a modern café.`,
      `The subject is ${wardrobe.promptFragment}, framed as a ${framing.label.toLowerCase()}${extra ? `, ${extra}` : ""}.`,
      `In front of them sit ${table.promptFragment}.`,
      `Atmosphere and lighting feature ${scene.lightingPrompt}, framed against elegant wood interior accents and expansive glass windows.`,
      activeGuardrails.length > 0 ? `${activeGuardrails.join(". ")}.` : "",
      `Natural Kodak-like color grading, sharp eye focus, true skin texture, ${config.resolutionLabel}, authentic candid realism.`,
    ]
      .filter(Boolean)
      .join(" ");
  }

  return [
    `Create a highly realistic, cinematic photograph of the person in the uploaded reference picture sitting inside a beautiful modern café.${
      activeGuardrails.length > 0
        ? ` ${capitalizeSentence(activeGuardrails[0])}.`
        : ""
    }`,
    `The person is captured in a ${framing.promptFragment}, ${wardrobe.promptFragment}.${extra ? ` ${capitalizeSentence(extra)}.` : ""} On the table are ${table.promptFragment}, surrounded by elegant interior decoration, large glass windows, and a refined café background.`,
    `Lighting features ${scene.lightingPrompt}. ${capitalizeSentence(lens.promptFragment)}.`,
    activeGuardrails.length > 1
      ? `Identity & Realism: ${capitalizeSentence(activeGuardrails.slice(1).join("; "))}.`
      : "",
    `Style: Ultra-realistic, ${config.resolutionLabel}, cinematic photography, natural colors, sharp facial details, DSLR camera quality, aspect ratio ${config.aspectRatio}.`,
  ]
    .filter(Boolean)
    .join("\n\n");
}

function capitalizeSentence(text: string): string {
  if (!text) return text;
  return text.charAt(0).toUpperCase() + text.slice(1);
}
