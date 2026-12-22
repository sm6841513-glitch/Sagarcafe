import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  Check,
  Copy,
  Download,
  Trash2,
  Upload,
} from "lucide-react";
import { Header } from "./components/Header";
import { ReferencePanel } from "./components/ReferencePanel";
import { PromptComposer } from "./components/PromptComposer";
import { SceneLightbox } from "./components/SceneLightbox";
import {
  CAFE_SCENES,
  DEFAULT_CONFIG,
  LENS_OPTIONS,
  STARTER_VARIATIONS,
  TABLE_OPTIONS,
  WARDROBE_OPTIONS,
  buildMasterPrompt,
  buildNegativePrompt,
} from "./data/presets";
import type {
  AnalysisResult,
  CafeScene,
  PromptConfig,
  SavedVariation,
} from "./types/studio";

const STORAGE_KEY = "frame-and-roast-saved-v1";

function loadSavedVariations(): SavedVariation[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return STARTER_VARIATIONS;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed as SavedVariation[];
    }
    return STARTER_VARIATIONS;
  } catch {
    return STARTER_VARIATIONS;
  }
}

export default function App() {
  const [config, setConfig] = useState<PromptConfig>(DEFAULT_CONFIG);
  const [customTailoredPrompt, setCustomTailoredPrompt] = useState<
    string | null
  >(null);
  const [referenceDataUrl, setReferenceDataUrl] = useState<string | null>(null);
  const [referenceMimeType, setReferenceMimeType] = useState<string | null>(
    null,
  );
  const [referenceFileName, setReferenceFileName] = useState<string | null>(
    null,
  );
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [copiedLabel, setCopiedLabel] = useState<string | null>(null);
  const [lightboxScene, setLightboxScene] = useState<CafeScene | null>(null);
  const [savedVariations, setSavedVariations] =
    useState<SavedVariation[]>(loadSavedVariations);
  const uploadInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(savedVariations));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [savedVariations]);

  const activeScene = useMemo(
    () => CAFE_SCENES.find((s) => s.id === config.sceneId) ?? CAFE_SCENES[0],
    [config.sceneId],
  );

  const builtPrompt = useMemo(() => buildMasterPrompt(config), [config]);
  const activePrompt = customTailoredPrompt ?? builtPrompt;
  const negativePrompt = useMemo(() => buildNegativePrompt(), []);

  const handleCopy = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "absolute";
      textarea.style.left = "-9999px";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
    }
    setCopiedLabel(label);
    setTimeout(() => {
      setCopiedLabel((prev) => (prev === label ? null : prev));
    }, 1800);
  };

  const handleChangeConfig = (patch: Partial<PromptConfig>) => {
    setConfig((prev) => ({ ...prev, ...patch }));
    setCustomTailoredPrompt(null);
  };

  const handleToggleGuardrail = (id: string) => {
    setConfig((prev) => {
      const exists = prev.guardrails.includes(id);
      return {
        ...prev,
        guardrails: exists
          ? prev.guardrails.filter((item) => item !== id)
          : [...prev.guardrails, id],
      };
    });
    setCustomTailoredPrompt(null);
  };

  const handleUploadReference = (
    dataUrl: string,
    mimeType: string,
    name: string,
  ) => {
    setReferenceDataUrl(dataUrl);
    setReferenceMimeType(mimeType);
    setReferenceFileName(name);
    setAnalysis(null);
    setAnalysisError(null);
  };

  const handleClearReference = () => {
    setReferenceDataUrl(null);
    setReferenceMimeType(null);
    setReferenceFileName(null);
    setAnalysis(null);
    setAnalysisError(null);
    setCustomTailoredPrompt(null);
  };

  const handleAnalyzeReference = async () => {
    if (!referenceDataUrl || !referenceMimeType) return;
    setIsAnalyzing(true);
    setAnalysisError(null);

    const wardrobe =
      WARDROBE_OPTIONS.find((w) => w.id === config.wardrobeId)?.label ??
      "stylish black shirt";
    const tablePairing =
      TABLE_OPTIONS.find((t) => t.id === config.tableId)?.label ??
      "coffee cup and pastries";
    const lens =
      LENS_OPTIONS.find((l) => l.id === config.lensId)?.label ??
      "85mm Portrait";

    try {
      const res = await fetch("/api/analyze-reference", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageBase64: referenceDataUrl,
          mimeType: referenceMimeType,
          wardrobe,
          tablePairing,
          lighting: activeScene.title,
          lens,
          framing: config.framingId,
          aspectRatio: config.aspectRatio,
          extraDetails: config.extraDetails,
          engine: config.engine,
          currentPrompt: builtPrompt,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAnalysisError(
          data?.error ||
            "Could not analyze the reference photo right now. Please try again.",
        );
        return;
      }
      setAnalysis(data as AnalysisResult);
    } catch {
      setAnalysisError(
        "Unable to reach the server for photo analysis. Please try again.",
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleApplyAnalysis = (result: AnalysisResult) => {
    const matchedScene = CAFE_SCENES.find(
      (s) => s.id === result.recommendedLightingId,
    );
    setConfig((prev) => ({
      ...prev,
      sceneId: result.recommendedLightingId,
      lensId: result.recommendedLensId,
      tableId: matchedScene?.recommendedTableId ?? prev.tableId,
    }));
    if (result.tailoredPrompt) {
      setCustomTailoredPrompt(result.tailoredPrompt);
    }
  };

  const handleApplyScene = (scene: CafeScene) => {
    setConfig((prev) => ({
      ...prev,
      sceneId: scene.id,
      tableId: scene.recommendedTableId,
    }));
    setCustomTailoredPrompt(null);
    document.getElementById("studio")?.scrollIntoView({ behavior: "smooth" });
  };

  const handleSaveVariation = (name: string) => {
    const entry: SavedVariation = {
      id: `var-${Date.now()}`,
      name,
      createdAt: new Date().toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      }),
      config: { ...config, guardrails: [...config.guardrails] },
      customPrompt: customTailoredPrompt ?? undefined,
    };
    setSavedVariations((prev) => [entry, ...prev]);
  };

  const handleExportTxt = () => {
    const content = [
      `Frame & Roast — Café Portrait Prompt Sheet`,
      `Format: ${config.engine}`,
      `Scene: ${activeScene.title} (${activeScene.exif})`,
      `Aspect Ratio: ${config.aspectRatio} · Resolution: ${config.resolutionLabel}`,
      ``,
      `--- MASTER PROMPT ---`,
      activePrompt,
      ``,
      `--- NEGATIVE PROMPT ---`,
      negativePrompt,
    ].join("\n");

    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `cafe-portrait-prompt-${config.aspectRatio.replace(":", "x")}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleExportSavedJson = () => {
    const blob = new Blob([JSON.stringify(savedVariations, null, 2)], {
      type: "application/json;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "frame-and-roast-saved-prompts.json";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleJumpToUpload = () => {
    document.getElementById("studio")?.scrollIntoView({ behavior: "smooth" });
    setTimeout(() => {
      uploadInputRef.current?.click();
    }, 350);
  };

  const heroScene = CAFE_SCENES[0];

  return (
    <div id="top" className="min-h-screen bg-[#0c0c0d] text-stone-100">
      <Header
        onCopyPrompt={() => handleCopy(activePrompt, "header")}
        copied={copiedLabel === "header"}
      />

      <main>
        {/* Hero Split Section */}
        <section className="mx-auto max-w-7xl px-6 pt-12 pb-16 lg:px-10 lg:pt-16 lg:pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-xs font-medium text-[#e5b34c] tracking-wide">
                Portrait Prompt Studio
              </p>
              <h1 className="mt-4 font-serif text-[clamp(2.5rem,4.4vw,3.9rem)] font-normal leading-[1.08] tracking-tight text-stone-100">
                Cinematic café portraits, locked to your face.
              </h1>
              <p className="mt-6 max-w-lg text-[15px] leading-relaxed text-zinc-400">
                Upload your reference portrait to check lighting and framing
                against curated modern café scenes, tailor your wardrobe and
                DSLR optics, and export clean identity-preserving prompts ready
                for any AI image generator.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={handleJumpToUpload}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#e5b34c] px-5 py-2.5 text-sm font-semibold text-[#0c0c0d] transition-colors hover:bg-[#efc264] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Upload className="h-4 w-4" aria-hidden="true" />
                  Upload Reference
                </button>
                <a
                  href="#scenes"
                  className="inline-flex min-h-[44px] items-center gap-2 px-3 py-2.5 text-sm font-medium text-stone-200 transition-colors hover:text-[#e5b34c] whitespace-nowrap shrink-0"
                >
                  Explore Scenes
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </div>

            <div className="lg:col-span-6">
              <button
                type="button"
                onClick={() => setLightboxScene(heroScene)}
                aria-label="Inspect Warm Pendant Dusk scene in lightbox"
                className="group relative block h-full min-h-[380px] lg:min-h-[480px] w-full overflow-hidden rounded-2xl bg-[#141416] text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e5b34c]"
              >
                <img
                  src={heroScene.imageUrl}
                  alt="Modern café wooden table under warm hanging lights at dusk"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent p-6">
                  <p className="font-serif text-lg text-stone-100">
                    {heroScene.title}
                  </p>
                  <p className="mt-1 font-mono text-xs text-zinc-300 tabular-nums">
                    {heroScene.exif} · Click to inspect lighting
                  </p>
                </div>
              </button>
            </div>
          </div>

          {/* Full-width Editorial Spec Strip below the split */}
          <div className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-6 border-t border-zinc-800/80 pt-8">
            <div>
              <p className="font-serif text-base text-stone-100">
                01. Identity Lock
              </p>
              <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                Built-in guardrails to keep original facial structure &amp; hair.
              </p>
            </div>
            <div>
              <p className="font-serif text-base text-stone-100">
                02. Lighting Match
              </p>
              <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                Four modern café moods from golden daylight to rainy amber.
              </p>
            </div>
            <div>
              <p className="font-serif text-base text-stone-100">
                03. Photo Direction
              </p>
              <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                Analyze your uploaded photo&apos;s angle and light before prompting.
              </p>
            </div>
            <div>
              <p className="font-serif text-base text-stone-100">
                04. Multi-Engine
              </p>
              <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                Switch cleanly between Universal, Gemini, Midjourney, and Flux.
              </p>
            </div>
          </div>
        </section>

        {/* Main Interactive Studio Workspace */}
        <section
          id="studio"
          className="scroll-mt-20 border-t border-zinc-800/80 bg-[#0e0e10] py-16 lg:py-24"
        >
          <div className="mx-auto max-w-7xl px-6 lg:px-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
              <div className="lg:col-span-5 lg:sticky lg:top-24">
                <ReferencePanel
                  activeScene={activeScene}
                  aspectRatio={config.aspectRatio}
                  referenceDataUrl={referenceDataUrl}
                  referenceMimeType={referenceMimeType}
                  referenceFileName={referenceFileName}
                  onUploadReference={handleUploadReference}
                  onClearReference={handleClearReference}
                  analysis={analysis}
                  isAnalyzing={isAnalyzing}
                  analysisError={analysisError}
                  onAnalyze={handleAnalyzeReference}
                  onApplyAnalysis={handleApplyAnalysis}
                  uploadInputRef={uploadInputRef}
                />
              </div>

              <div className="lg:col-span-7">
                <PromptComposer
                  config={config}
                  activePrompt={activePrompt}
                  negativePrompt={negativePrompt}
                  hasCustomTailoredPrompt={Boolean(customTailoredPrompt)}
                  onChangeConfig={handleChangeConfig}
                  onClearCustomPrompt={() => setCustomTailoredPrompt(null)}
                  onToggleGuardrail={handleToggleGuardrail}
                  onCopyPrompt={handleCopy}
                  copiedLabel={copiedLabel}
                  onSaveVariation={handleSaveVariation}
                  onExportTxt={handleExportTxt}
                  onReset={() => {
                    setConfig(DEFAULT_CONFIG);
                    setCustomTailoredPrompt(null);
                  }}
                />
              </div>
            </div>
          </div>
        </section>

        {/* Curated Café Scene Gallery (Bento Grid) */}
        <section
          id="scenes"
          className="scroll-mt-20 border-t border-zinc-800/80 py-16 lg:py-24"
        >
          <div className="mx-auto max-w-7xl px-6 lg:px-10">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
              <div>
                <h2 className="font-serif text-3xl font-normal text-stone-100">
                  Café Lighting Moodboards
                </h2>
                <p className="mt-2 max-w-xl text-sm text-zinc-400">
                  Empty-table architectural references captured with DSLR optics
                  to guide your scene mood. Select any photograph to inspect
                  lighting notes or apply it directly to your prompt.
                </p>
              </div>
              <p className="font-mono text-xs text-zinc-400 tabular-nums">
                {CAFE_SCENES.length} reference scenes
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
              {/* Large Primary Tile */}
              <button
                type="button"
                onClick={() => setLightboxScene(CAFE_SCENES[0])}
                className="group relative md:col-span-5 md:row-span-2 aspect-[3/4] md:aspect-auto md:min-h-[540px] overflow-hidden rounded-2xl bg-[#141416] text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e5b34c]"
              >
                <img
                  src={CAFE_SCENES[0].imageUrl}
                  alt={CAFE_SCENES[0].title}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent p-6">
                  <p className="font-mono text-[11px] text-zinc-300 tabular-nums">
                    {CAFE_SCENES[0].exif}
                    {config.sceneId === CAFE_SCENES[0].id ? " · Active" : ""}
                  </p>
                  <h3 className="mt-1.5 font-serif text-2xl font-normal text-stone-100">
                    {CAFE_SCENES[0].title}
                  </h3>
                  <p className="mt-1 text-xs text-zinc-300">
                    {CAFE_SCENES[0].subtitle}
                  </p>
                </div>
              </button>

              {/* Secondary Top Row */}
              <button
                type="button"
                onClick={() => setLightboxScene(CAFE_SCENES[1])}
                className="group relative md:col-span-4 aspect-[4/3] overflow-hidden rounded-2xl bg-[#141416] text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e5b34c]"
              >
                <img
                  src={CAFE_SCENES[1].imageUrl}
                  alt={CAFE_SCENES[1].title}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent p-5">
                  <p className="font-mono text-[11px] text-zinc-300 tabular-nums">
                    {CAFE_SCENES[1].exif}
                    {config.sceneId === CAFE_SCENES[1].id ? " · Active" : ""}
                  </p>
                  <h3 className="mt-1 font-serif text-xl font-normal text-stone-100">
                    {CAFE_SCENES[1].title}
                  </h3>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setLightboxScene(CAFE_SCENES[2])}
                className="group relative md:col-span-3 aspect-[4/3] overflow-hidden rounded-2xl bg-[#141416] text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e5b34c]"
              >
                <img
                  src={CAFE_SCENES[2].imageUrl}
                  alt={CAFE_SCENES[2].title}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent p-5">
                  <p className="font-mono text-[11px] text-zinc-300 tabular-nums">
                    {CAFE_SCENES[2].exif}
                    {config.sceneId === CAFE_SCENES[2].id ? " · Active" : ""}
                  </p>
                  <h3 className="mt-1 font-serif text-xl font-normal text-stone-100">
                    {CAFE_SCENES[2].title}
                  </h3>
                </div>
              </button>

              {/* Wide Bottom Tile */}
              <button
                type="button"
                onClick={() => setLightboxScene(CAFE_SCENES[3])}
                className="group relative md:col-span-7 aspect-[16/9] md:aspect-[16/8.2] overflow-hidden rounded-2xl bg-[#141416] text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e5b34c]"
              >
                <img
                  src={CAFE_SCENES[3].imageUrl}
                  alt={CAFE_SCENES[3].title}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent p-6">
                  <p className="font-mono text-[11px] text-zinc-300 tabular-nums">
                    {CAFE_SCENES[3].exif}
                    {config.sceneId === CAFE_SCENES[3].id ? " · Active" : ""}
                  </p>
                  <h3 className="mt-1 font-serif text-2xl font-normal text-stone-100">
                    {CAFE_SCENES[3].title}
                  </h3>
                  <p className="mt-1 text-xs text-zinc-300">
                    {CAFE_SCENES[3].subtitle}
                  </p>
                </div>
              </button>
            </div>
          </div>
        </section>

        {/* Saved Variations Shelf */}
        <section
          id="saved"
          className="scroll-mt-20 border-t border-zinc-800/80 bg-[#0e0e10] py-16 lg:py-20"
        >
          <div className="mx-auto max-w-7xl px-6 lg:px-10">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
              <div>
                <h2 className="font-serif text-2xl font-normal text-stone-100">
                  Saved Variations
                </h2>
                <p className="mt-1 text-sm text-zinc-400">
                  Stored locally in your browser for quick reuse and export.
                </p>
              </div>
              {savedVariations.length > 0 && (
                <button
                  type="button"
                  onClick={handleExportSavedJson}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-zinc-700 px-3.5 py-1.5 text-xs font-medium text-stone-200 hover:border-zinc-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  Export JSON
                </button>
              )}
            </div>

            {savedVariations.length === 0 ? (
              <p className="text-sm text-zinc-500 border-t border-zinc-800/80 pt-8">
                No saved variations yet. Click Save in the prompt composer to
                keep your favorite lighting and wardrobe combinations.
              </p>
            ) : (
              <div className="divide-y divide-zinc-800/80 border-y border-zinc-800/80">
                {savedVariations.map((entry) => {
                  const scene =
                    CAFE_SCENES.find((s) => s.id === entry.config.sceneId) ??
                    CAFE_SCENES[0];
                  const wardrobe =
                    WARDROBE_OPTIONS.find(
                      (w) => w.id === entry.config.wardrobeId,
                    ) ?? WARDROBE_OPTIONS[0];
                  const entryPrompt =
                    entry.customPrompt ?? buildMasterPrompt(entry.config);

                  return (
                    <div
                      key={entry.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-5"
                    >
                      <div className="flex items-center gap-4 min-w-0">
                        <img
                          src={scene.imageUrl}
                          alt={scene.title}
                          referrerPolicy="no-referrer"
                          className="h-14 w-14 rounded-lg object-cover shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="font-serif text-lg text-stone-100 truncate">
                            {entry.name}
                          </p>
                          <p className="mt-0.5 text-xs text-zinc-400 truncate">
                            {scene.title} · {wardrobe.label} ·{" "}
                            <span className="font-mono tabular-nums">
                              {entry.config.aspectRatio}
                            </span>{" "}
                            · {entry.createdAt}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setConfig(entry.config);
                            setCustomTailoredPrompt(entry.customPrompt ?? null);
                            document
                              .getElementById("studio")
                              ?.scrollIntoView({ behavior: "smooth" });
                          }}
                          className="min-h-[36px] rounded-lg border border-zinc-700 px-3 py-1.5 text-xs font-medium text-stone-200 hover:border-[#e5b34c] hover:text-[#e5b34c] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          Load
                        </button>
                        <button
                          type="button"
                          onClick={() => handleCopy(entryPrompt, entry.id)}
                          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-zinc-700 px-3 py-1.5 text-xs font-medium text-stone-200 hover:border-zinc-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          {copiedLabel === entry.id ? (
                            <>
                              <Check className="h-3.5 w-3.5" />
                              Copied
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" />
                              Copy
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          aria-label={`Delete ${entry.name}`}
                          onClick={() =>
                            setSavedVariations((prev) =>
                              prev.filter((item) => item.id !== entry.id),
                            )
                          }
                          className="flex h-9 w-9 items-center justify-center rounded-lg text-zinc-500 hover:bg-zinc-800/80 hover:text-red-400 transition-colors cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </main>

      <footer className="border-t border-zinc-800/80 py-10">
        <div className="mx-auto flex max-w-7xl flex-col sm:flex-row items-start sm:items-center justify-between gap-4 px-6 lg:px-10 text-xs text-zinc-500">
          <p className="font-serif text-sm text-stone-300">Frame &amp; Roast</p>
          <p>
            Café scene images are lighting moodboards, not generated from your
            uploaded photo.
          </p>
          <a
            href="#top"
            className="hover:text-stone-200 transition-colors whitespace-nowrap shrink-0"
          >
            Back to top
          </a>
        </div>
      </footer>

      <SceneLightbox
        scene={lightboxScene}
        isActive={Boolean(lightboxScene && config.sceneId === lightboxScene.id)}
        onClose={() => setLightboxScene(null)}
        onApply={handleApplyScene}
      />
    </div>
  );
}
