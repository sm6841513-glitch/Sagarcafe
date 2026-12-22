export type SceneId =
  | "pendant-evening"
  | "sunlit-window"
  | "coffee-snacks"
  | "rainy-amber";

export type LensId = "85mm" | "50mm" | "35mm" | "medium-format";

export type EngineFormat = "universal" | "gemini" | "midjourney" | "flux";

export type AspectRatioId = "3:4" | "4:5" | "16:9" | "1:1" | "9:16";

export type FramingId =
  | "half-body"
  | "chest-up"
  | "environmental"
  | "close-editorial";

export interface CafeScene {
  id: SceneId;
  title: string;
  subtitle: string;
  imageUrl: string;
  aspectClass: string;
  exif: string;
  lightingPrompt: string;
  recommendedTableId: string;
  lightingNotes: string;
  colorTemp: string;
  previewTint: string;
  defaultExposure: number;
  defaultWarmth: number;
}

export interface StudioOption {
  id: string;
  label: string;
  detail: string;
  promptFragment: string;
}

export interface LensOption {
  id: LensId;
  label: string;
  specs: string;
  promptFragment: string;
}

export interface IdentityGuardrail {
  id: string;
  label: string;
  promptFragment: string;
}

export interface PromptConfig {
  engine: EngineFormat;
  sceneId: SceneId;
  wardrobeId: string;
  tableId: string;
  lensId: LensId;
  framingId: FramingId;
  aspectRatio: AspectRatioId;
  guardrails: string[];
  extraDetails: string;
  resolutionLabel: "4K HD" | "2K" | "Standard";
}

export interface AnalysisResult {
  subjectNotes: string;
  lightingRead: string;
  compatibilityNote: string;
  recommendedLightingId: SceneId;
  recommendedLensId: LensId;
  tailoredPrompt: string;
}

export interface SavedVariation {
  id: string;
  name: string;
  createdAt: string;
  config: PromptConfig;
  customPrompt?: string;
}
