import { useRef, useState, type DragEvent, type ChangeEvent } from "react";
import {
  Camera,
  Check,
  Loader2,
  RotateCcw,
  Trash2,
  Upload,
} from "lucide-react";
import type {
  AnalysisResult,
  AspectRatioId,
  CafeScene,
} from "../types/studio";
import { ASPECT_RATIOS, CAFE_SCENES, LENS_OPTIONS } from "../data/presets";

type PreviewMode = "split" | "reference" | "scene";

interface ReferencePanelProps {
  activeScene: CafeScene;
  aspectRatio: AspectRatioId;
  referenceDataUrl: string | null;
  referenceMimeType: string | null;
  referenceFileName: string | null;
  onUploadReference: (dataUrl: string, mimeType: string, name: string) => void;
  onClearReference: () => void;
  analysis: AnalysisResult | null;
  isAnalyzing: boolean;
  analysisError: string | null;
  onAnalyze: () => void;
  onApplyAnalysis: (result: AnalysisResult) => void;
  uploadInputRef: React.RefObject<HTMLInputElement | null>;
}

const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_BYTES = 8 * 1024 * 1024;

export function ReferencePanel({
  activeScene,
  aspectRatio,
  referenceDataUrl,
  referenceMimeType,
  referenceFileName,
  onUploadReference,
  onClearReference,
  analysis,
  isAnalyzing,
  analysisError,
  onAnalyze,
  onApplyAnalysis,
  uploadInputRef,
}: ReferencePanelProps) {
  const [previewMode, setPreviewMode] = useState<PreviewMode>("split");
  const [isDragging, setIsDragging] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [exposure, setExposure] = useState(100);
  const [warmth, setWarmth] = useState(0);
  const [appliedFlash, setAppliedFlash] = useState(false);
  const [sceneImageFailed, setSceneImageFailed] = useState(false);
  const dropZoneRef = useRef<HTMLDivElement>(null);

  const selectedRatio =
    ASPECT_RATIOS.find((r) => r.id === aspectRatio) ?? ASPECT_RATIOS[0];

  const handleFile = (file: File | undefined) => {
    if (!file) return;
    setUploadError(null);
    if (!ALLOWED_TYPES.has(file.type)) {
      setUploadError("Please choose a JPG, PNG, or WebP portrait photo.");
      return;
    }
    if (file.size > MAX_BYTES) {
      setUploadError("Image must be under 8 MB for reference analysis.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        onUploadReference(reader.result, file.type, file.name);
        setExposure(activeScene.defaultExposure);
        setWarmth(activeScene.defaultWarmth);
      }
    };
    reader.onerror = () => {
      setUploadError("Could not read that file. Please try another photo.");
    };
    reader.readAsDataURL(file);
  };

  const onInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    handleFile(e.target.files?.[0]);
    e.target.value = "";
  };

  const onDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    handleFile(e.dataTransfer.files?.[0]);
  };

  const recommendedScene = analysis
    ? CAFE_SCENES.find((s) => s.id === analysis.recommendedLightingId)
    : undefined;
  const recommendedLens = analysis
    ? LENS_OPTIONS.find((l) => l.id === analysis.recommendedLensId)
    : undefined;

  const refFilterStyle = {
    filter: `brightness(${exposure}%) sepia(${warmth}%) contrast(${100 + Math.round(warmth * 0.2)}%)`,
  };

  return (
    <div className="space-y-8">
      {/* Header & Preview Mode Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-normal text-stone-100">
            Reference &amp; Scene Match
          </h2>
          <p className="mt-1 text-sm text-zinc-400">
            Check lighting direction and framing before exporting your prompt.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Preview view mode"
          className="inline-flex items-center gap-1 rounded-lg bg-[#141416] p-1 border border-zinc-800/80"
        >
          {(
            [
              { id: "split", label: "Split" },
              { id: "reference", label: "Face" },
              { id: "scene", label: "Scene" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={previewMode === tab.id}
              onClick={() => setPreviewMode(tab.id)}
              className={`min-h-[34px] rounded-md px-3 py-1 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                previewMode === tab.id
                  ? "bg-zinc-800 text-stone-100"
                  : "text-zinc-400 hover:text-stone-200"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Hidden File Input */}
      <input
        ref={uploadInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={onInputChange}
        className="sr-only"
        aria-label="Upload face reference photo"
      />

      {/* Interactive Preview Stage */}
      <div className="rounded-xl border border-zinc-800/90 bg-[#141416] overflow-hidden">
        {previewMode === "split" ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-zinc-800/90">
            {/* Reference Slot */}
            <div
              ref={dropZoneRef}
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={onDrop}
              className={`relative aspect-[3/4] w-full overflow-hidden transition-colors ${
                isDragging ? "bg-[#e5b34c]/10" : "bg-[#101012]"
              }`}
            >
              {referenceDataUrl ? (
                <>
                  <img
                    src={referenceDataUrl}
                    alt="Uploaded face reference"
                    referrerPolicy="no-referrer"
                    style={refFilterStyle}
                    className="h-full w-full object-cover object-top transition-[filter] duration-150"
                  />
                  <div
                    className="pointer-events-none absolute inset-0"
                    style={{ backgroundColor: activeScene.previewTint }}
                  />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent p-4">
                    <p className="text-xs font-medium text-stone-100 truncate">
                      {referenceFileName ?? "Reference photo"}
                    </p>
                    <p className="mt-0.5 text-[11px] text-zinc-300 font-mono">
                      {referenceMimeType?.replace("image/", "").toUpperCase() ??
                        "IMG"}{" "}
                      · Preview grade
                    </p>
                  </div>
                  <div className="absolute right-3 top-3 flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => uploadInputRef.current?.click()}
                      className="min-h-[32px] rounded-md bg-black/75 px-2.5 text-[11px] font-medium text-stone-100 hover:bg-black hover:text-[#e5b34c] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Replace
                    </button>
                    <button
                      type="button"
                      onClick={onClearReference}
                      aria-label="Remove reference photo"
                      className="flex h-8 w-8 items-center justify-center rounded-md bg-black/75 text-zinc-300 hover:bg-black hover:text-red-400 transition-colors cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => uploadInputRef.current?.click()}
                  className="flex h-full w-full flex-col items-center justify-center p-6 text-center transition-colors hover:bg-zinc-900/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#e5b34c] cursor-pointer"
                >
                  <Upload
                    className="h-7 w-7 text-zinc-400 mb-3"
                    aria-hidden="true"
                  />
                  <span className="text-sm font-medium text-stone-100">
                    Upload face reference
                  </span>
                  <span className="mt-1.5 text-xs leading-relaxed text-zinc-400 max-w-[20ch]">
                    Drop JPG, PNG, or WebP here (up to 8 MB)
                  </span>
                </button>
              )}
            </div>

            {/* Active Café Scene Slot */}
            <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#101012]">
              {!sceneImageFailed ? (
                <img
                  src={activeScene.imageUrl}
                  alt={activeScene.title}
                  referrerPolicy="no-referrer"
                  onError={() => setSceneImageFailed(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-zinc-900 to-zinc-800 p-6 text-center">
                  <Camera className="h-7 w-7 text-[#e5b34c] mb-2" />
                  <p className="text-sm font-medium text-stone-100">
                    {activeScene.title}
                  </p>
                </div>
              )}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent p-4">
                <p className="text-xs font-medium text-stone-100">
                  {activeScene.title}
                </p>
                <p className="mt-0.5 font-mono text-[11px] text-zinc-300 tabular-nums">
                  {activeScene.exif}
                </p>
              </div>
            </div>
          </div>
        ) : previewMode === "reference" ? (
          <div
            className="flex items-center justify-center bg-[#0a0a0b] p-6"
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={onDrop}
          >
            <div
              className={`relative w-full max-w-md ${selectedRatio.ratioClass} overflow-hidden rounded-lg bg-[#101012] border border-zinc-800`}
            >
              {referenceDataUrl ? (
                <>
                  <img
                    src={referenceDataUrl}
                    alt="Uploaded face reference framed preview"
                    referrerPolicy="no-referrer"
                    style={refFilterStyle}
                    className="h-full w-full object-cover object-top"
                  />
                  <div
                    className="pointer-events-none absolute inset-0"
                    style={{ backgroundColor: activeScene.previewTint }}
                  />
                  <div className="pointer-events-none absolute left-3 top-3 font-mono text-[11px] text-stone-100 bg-black/65 px-2 py-0.5 rounded">
                    Crop {aspectRatio}
                  </div>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => uploadInputRef.current?.click()}
                  className="flex h-full w-full flex-col items-center justify-center p-6 text-center hover:bg-zinc-900/50 cursor-pointer"
                >
                  <Upload className="h-7 w-7 text-zinc-400 mb-3" />
                  <span className="text-sm font-medium text-stone-100">
                    Upload face reference
                  </span>
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-center bg-[#0a0a0b] p-6">
            <div
              className={`relative w-full max-w-md ${selectedRatio.ratioClass} overflow-hidden rounded-lg border border-zinc-800`}
            >
              <img
                src={activeScene.imageUrl}
                alt={activeScene.title}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent p-4">
                <p className="text-xs font-medium text-stone-100">
                  {activeScene.title} · {aspectRatio} frame
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Lighting Match Preview Sliders */}
        {referenceDataUrl && previewMode !== "scene" && (
          <div className="border-t border-zinc-800/80 px-5 py-4 space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-zinc-300">
                Reference lighting check (preview only)
              </p>
              <button
                type="button"
                onClick={() => {
                  setExposure(activeScene.defaultExposure);
                  setWarmth(activeScene.defaultWarmth);
                }}
                className="inline-flex items-center gap-1 text-[11px] text-zinc-400 hover:text-[#e5b34c] transition-colors cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                Match scene
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="space-y-1.5">
                <div className="flex justify-between text-[11px] text-zinc-400 font-mono tabular-nums">
                  <span>Exposure</span>
                  <span>{exposure}%</span>
                </div>
                <input
                  type="range"
                  min={75}
                  max={125}
                  value={exposure}
                  onChange={(e) => setExposure(Number(e.target.value))}
                  className="studio-slider w-full"
                />
              </label>
              <label className="space-y-1.5">
                <div className="flex justify-between text-[11px] text-zinc-400 font-mono tabular-nums">
                  <span>Warmth</span>
                  <span>+{warmth}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={35}
                  value={warmth}
                  onChange={(e) => setWarmth(Number(e.target.value))}
                  className="studio-slider w-full"
                />
              </label>
            </div>
          </div>
        )}
      </div>

      {uploadError && (
        <p role="alert" className="text-xs text-red-400">
          {uploadError}
        </p>
      )}

      {/* AI Photo Director Section */}
      <div
        id="director"
        className="scroll-mt-24 border-t border-zinc-800/90 pt-7 space-y-5"
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h3 className="font-serif text-xl font-normal text-stone-100">
              AI Lighting Director
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-zinc-400 max-w-md">
              Reads your uploaded photo&apos;s angle and light to tailor the
              prompt for better face-identity matching.
            </p>
          </div>
          <button
            type="button"
            disabled={!referenceDataUrl || isAnalyzing}
            onClick={onAnalyze}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-2 text-xs font-medium text-stone-100 whitespace-nowrap shrink-0 transition-colors hover:border-[#e5b34c] hover:text-[#e5b34c] disabled:opacity-45 disabled:hover:border-zinc-700 disabled:hover:text-stone-100 disabled:cursor-not-allowed cursor-pointer"
          >
            {isAnalyzing ? (
              <>
                <Loader2
                  className="h-3.5 w-3.5 animate-spin"
                  aria-hidden="true"
                />
                Analyzing photo
              </>
            ) : (
              "Analyze Reference"
            )}
          </button>
        </div>

        {!referenceDataUrl && (
          <p className="text-xs text-zinc-500">
            Upload a portrait reference photo above to run a lighting &amp;
            identity analysis. Direct 4K image rendering requires a paid API key,
            so this studio produces analyzed, copy-ready prompts for any
            generator you prefer.
          </p>
        )}

        {analysisError && (
          <p role="alert" className="text-xs leading-relaxed text-red-400">
            {analysisError}
          </p>
        )}

        {analysis && (
          <div className="rounded-xl border border-zinc-800/90 bg-[#141416] p-5 space-y-4">
            <div className="space-y-1">
              <p className="text-[11px] font-medium text-[#e5b34c]">
                Subject &amp; Pose Read
              </p>
              <p className="text-sm leading-relaxed text-zinc-200">
                {analysis.subjectNotes}
              </p>
            </div>

            <div className="border-t border-zinc-800/80 pt-3.5 space-y-1">
              <p className="text-[11px] font-medium text-zinc-400">
                Lighting Direction
              </p>
              <p className="text-sm leading-relaxed text-zinc-300">
                {analysis.lightingRead}
              </p>
            </div>

            <div className="border-t border-zinc-800/80 pt-3.5 space-y-1">
              <p className="text-[11px] font-medium text-zinc-400">
                Scene Match Tip
              </p>
              <p className="text-sm leading-relaxed text-zinc-300">
                {analysis.compatibilityNote}
              </p>
            </div>

            <div className="border-t border-zinc-800/80 pt-4 flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-zinc-400">
                Suggested:{" "}
                <span className="text-stone-200">
                  {recommendedScene?.title ?? analysis.recommendedLightingId}
                </span>{" "}
                <span aria-hidden="true">·</span>{" "}
                <span className="text-stone-200">
                  {recommendedLens?.label ?? analysis.recommendedLensId}
                </span>
              </p>
              <button
                type="button"
                onClick={() => {
                  onApplyAnalysis(analysis);
                  setAppliedFlash(true);
                  setTimeout(() => setAppliedFlash(false), 1800);
                }}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[#e5b34c] px-3.5 py-1.5 text-xs font-semibold text-[#0c0c0d] hover:bg-[#efc264] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {appliedFlash ? (
                  <>
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    Applied to Prompt
                  </>
                ) : (
                  "Apply Suggestions"
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
