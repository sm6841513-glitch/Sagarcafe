import { useState } from "react";
import {
  BookmarkPlus,
  Check,
  Copy,
  Download,
  RotateCcw,
} from "lucide-react";
import type {
  AspectRatioId,
  EngineFormat,
  FramingId,
  LensId,
  PromptConfig,
  SceneId,
} from "../types/studio";
import {
  ASPECT_RATIOS,
  CAFE_SCENES,
  ENGINE_FORMATS,
  FRAMING_OPTIONS,
  IDENTITY_GUARDRAILS,
  LENS_OPTIONS,
  TABLE_OPTIONS,
  WARDROBE_OPTIONS,
} from "../data/presets";

interface PromptComposerProps {
  config: PromptConfig;
  activePrompt: string;
  negativePrompt: string;
  hasCustomTailoredPrompt: boolean;
  onChangeConfig: (patch: Partial<PromptConfig>) => void;
  onClearCustomPrompt: () => void;
  onToggleGuardrail: (id: string) => void;
  onCopyPrompt: (text: string, label: string) => void;
  copiedLabel: string | null;
  onSaveVariation: (name: string) => void;
  onExportTxt: () => void;
  onReset: () => void;
}

export function PromptComposer({
  config,
  activePrompt,
  negativePrompt,
  hasCustomTailoredPrompt,
  onChangeConfig,
  onClearCustomPrompt,
  onToggleGuardrail,
  onCopyPrompt,
  copiedLabel,
  onSaveVariation,
  onExportTxt,
  onReset,
}: PromptComposerProps) {
  const [promptTab, setPromptTab] = useState<"positive" | "negative">(
    "positive",
  );
  const [saveName, setSaveName] = useState("");
  const [showSaveInput, setShowSaveInput] = useState(false);

  const displayedText =
    promptTab === "positive" ? activePrompt : negativePrompt;
  const wordCount = displayedText.trim()
    ? displayedText.trim().split(/\s+/).length
    : 0;

  const activeEngine =
    ENGINE_FORMATS.find((e) => e.id === config.engine) ?? ENGINE_FORMATS[0];

  const handleConfirmSave = () => {
    const label = saveName.trim() || `Café Portrait · ${config.aspectRatio}`;
    onSaveVariation(label);
    setSaveName("");
    setShowSaveInput(false);
  };

  return (
    <div className="space-y-8">
      {/* Live Master Prompt Panel */}
      <div className="rounded-xl border border-zinc-800/90 bg-[#141416] overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800/80 px-5 py-3.5">
          <div className="flex items-center gap-4">
            <div
              role="tablist"
              aria-label="Prompt output view"
              className="inline-flex items-center gap-1 rounded-md bg-[#0c0c0d] p-0.5 border border-zinc-800/80"
            >
              <button
                type="button"
                role="tab"
                aria-selected={promptTab === "positive"}
                onClick={() => setPromptTab("positive")}
                className={`min-h-[30px] rounded px-2.5 py-1 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  promptTab === "positive"
                    ? "bg-zinc-800 text-stone-100"
                    : "text-zinc-400 hover:text-stone-200"
                }`}
              >
                Master Prompt
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={promptTab === "negative"}
                onClick={() => setPromptTab("negative")}
                className={`min-h-[30px] rounded px-2.5 py-1 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  promptTab === "negative"
                    ? "bg-zinc-800 text-stone-100"
                    : "text-zinc-400 hover:text-stone-200"
                }`}
              >
                Negative
              </button>
            </div>
            {hasCustomTailoredPrompt && promptTab === "positive" && (
              <button
                type="button"
                onClick={onClearCustomPrompt}
                className="text-[11px] text-[#e5b34c] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                Director rewrite · Reset to builder
              </button>
            )}
          </div>

          <p className="font-mono text-[11px] text-zinc-400 tabular-nums">
            {wordCount} words · {displayedText.length} chars
          </p>
        </div>

        <div className="p-5 sm:p-6">
          <pre className="whitespace-pre-wrap break-words font-mono text-[13px] leading-[1.7] text-stone-200 max-h-[260px] overflow-y-auto pr-1">
            {displayedText}
          </pre>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-zinc-800/80 px-5 py-3.5 bg-[#101012]">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() =>
                onCopyPrompt(
                  displayedText,
                  promptTab === "positive" ? "master" : "negative",
                )
              }
              className="inline-flex min-h-[38px] items-center gap-2 rounded-lg bg-[#e5b34c] px-4 py-2 text-xs font-semibold text-[#0c0c0d] hover:bg-[#efc264] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copiedLabel ===
              (promptTab === "positive" ? "master" : "negative") ? (
                <>
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  {promptTab === "positive" ? "Copy Prompt" : "Copy Negative"}
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setShowSaveInput((prev) => !prev)}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-zinc-700 px-3.5 py-2 text-xs font-medium text-stone-200 hover:border-zinc-500 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <BookmarkPlus className="h-3.5 w-3.5" aria-hidden="true" />
              Save
            </button>

            <button
              type="button"
              onClick={onExportTxt}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-zinc-700 px-3.5 py-2 text-xs font-medium text-stone-200 hover:border-zinc-500 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Export .txt
            </button>
          </div>

          <button
            type="button"
            onClick={onReset}
            className="inline-flex min-h-[38px] items-center gap-1.5 px-2.5 py-2 text-xs font-medium text-zinc-400 hover:text-stone-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset
          </button>
        </div>

        {showSaveInput && (
          <div className="flex flex-wrap items-center gap-2 border-t border-zinc-800/80 px-5 py-3 bg-[#141416]">
            <input
              type="text"
              value={saveName}
              onChange={(e) => setSaveName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleConfirmSave();
              }}
              placeholder="Name this variation (e.g., Black Shirt Dusk)"
              aria-label="Variation name"
              className="min-h-[38px] flex-1 min-w-[200px] rounded-lg border border-zinc-700 bg-[#0c0c0d] px-3 py-1.5 text-xs text-stone-100 placeholder:text-zinc-500 focus:border-[#e5b34c] focus:outline-none"
            />
            <button
              type="button"
              onClick={handleConfirmSave}
              className="min-h-[38px] rounded-lg bg-stone-100 px-4 py-1.5 text-xs font-semibold text-[#0c0c0d] hover:bg-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Save Variation
            </button>
          </div>
        )}
      </div>

      {/* Format / Generator Engine Selector */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="text-sm font-medium text-stone-100">
            Prompt Format
          </h3>
          <p className="text-xs text-zinc-400">{activeEngine.hint}</p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {ENGINE_FORMATS.map((engine) => {
            const active = config.engine === engine.id;
            return (
              <button
                key={engine.id}
                type="button"
                onClick={() =>
                  onChangeConfig({ engine: engine.id as EngineFormat })
                }
                className={`min-h-[42px] rounded-lg border px-3 py-2 text-xs font-medium whitespace-nowrap truncate transition-colors cursor-pointer ${
                  active
                    ? "border-[#e5b34c] bg-[#e5b34c]/12 text-[#f5d280]"
                    : "border-zinc-800 bg-[#141416] text-zinc-300 hover:border-zinc-600 hover:text-stone-100"
                }`}
              >
                {engine.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Lighting / Scene Mood */}
      <div className="border-t border-zinc-800/80 pt-6 space-y-3">
        <h3 className="text-sm font-medium text-stone-100">
          Lighting &amp; Atmosphere
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {CAFE_SCENES.map((scene) => {
            const active = config.sceneId === scene.id;
            return (
              <button
                key={scene.id}
                type="button"
                onClick={() =>
                  onChangeConfig({
                    sceneId: scene.id as SceneId,
                    tableId: scene.recommendedTableId,
                  })
                }
                className={`flex items-center gap-3 rounded-lg border p-2.5 text-left transition-colors cursor-pointer ${
                  active
                    ? "border-[#e5b34c] bg-[#e5b34c]/10"
                    : "border-zinc-800 bg-[#141416] hover:border-zinc-600"
                }`}
              >
                <img
                  src={scene.imageUrl}
                  alt={scene.title}
                  referrerPolicy="no-referrer"
                  className="h-12 w-12 rounded object-cover shrink-0"
                />
                <div className="min-w-0">
                  <p
                    className={`text-xs font-medium truncate ${
                      active ? "text-[#f5d280]" : "text-stone-100"
                    }`}
                  >
                    {scene.title}
                  </p>
                  <p className="mt-0.5 font-mono text-[11px] text-zinc-400 truncate tabular-nums">
                    {scene.exif}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Wardrobe */}
      <div className="border-t border-zinc-800/80 pt-6 space-y-3">
        <h3 className="text-sm font-medium text-stone-100">Wardrobe</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {WARDROBE_OPTIONS.map((item) => {
            const active = config.wardrobeId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onChangeConfig({ wardrobeId: item.id })}
                className={`min-h-[44px] rounded-lg border px-3 py-2 text-left transition-colors cursor-pointer ${
                  active
                    ? "border-[#e5b34c] bg-[#e5b34c]/10"
                    : "border-zinc-800 bg-[#141416] hover:border-zinc-600"
                }`}
              >
                <p
                  className={`text-xs font-medium truncate ${
                    active ? "text-[#f5d280]" : "text-stone-100"
                  }`}
                >
                  {item.label}
                </p>
                <p className="text-[11px] text-zinc-400 truncate">
                  {item.detail}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Table Pairing */}
      <div className="border-t border-zinc-800/80 pt-6 space-y-3">
        <h3 className="text-sm font-medium text-stone-100">Table Pairing</h3>
        <div className="grid grid-cols-2 gap-2">
          {TABLE_OPTIONS.map((item) => {
            const active = config.tableId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onChangeConfig({ tableId: item.id })}
                className={`min-h-[44px] rounded-lg border px-3 py-2 text-left transition-colors cursor-pointer ${
                  active
                    ? "border-[#e5b34c] bg-[#e5b34c]/10"
                    : "border-zinc-800 bg-[#141416] hover:border-zinc-600"
                }`}
              >
                <p
                  className={`text-xs font-medium truncate ${
                    active ? "text-[#f5d280]" : "text-stone-100"
                  }`}
                >
                  {item.label}
                </p>
                <p className="text-[11px] text-zinc-400 truncate">
                  {item.detail}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Camera & Lens + Aspect / Framing */}
      <div className="border-t border-zinc-800/80 pt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-3">
          <h3 className="text-sm font-medium text-stone-100">
            Camera &amp; Lens
          </h3>
          <div className="space-y-2">
            {LENS_OPTIONS.map((lens) => {
              const active = config.lensId === lens.id;
              return (
                <button
                  key={lens.id}
                  type="button"
                  onClick={() => onChangeConfig({ lensId: lens.id as LensId })}
                  className={`flex w-full min-h-[42px] items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left transition-colors cursor-pointer ${
                    active
                      ? "border-[#e5b34c] bg-[#e5b34c]/10"
                      : "border-zinc-800 bg-[#141416] hover:border-zinc-600"
                  }`}
                >
                  <span
                    className={`text-xs font-medium ${
                      active ? "text-[#f5d280]" : "text-stone-100"
                    }`}
                  >
                    {lens.label}
                  </span>
                  <span className="font-mono text-[11px] text-zinc-400 tabular-nums shrink-0">
                    {lens.specs}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-5">
          <div className="space-y-3">
            <h3 className="text-sm font-medium text-stone-100">Framing</h3>
            <div className="grid grid-cols-2 gap-2">
              {FRAMING_OPTIONS.map((frame) => {
                const active = config.framingId === frame.id;
                return (
                  <button
                    key={frame.id}
                    type="button"
                    onClick={() =>
                      onChangeConfig({ framingId: frame.id as FramingId })
                    }
                    className={`min-h-[40px] rounded-lg border px-3 py-2 text-xs font-medium whitespace-nowrap truncate transition-colors cursor-pointer ${
                      active
                        ? "border-[#e5b34c] bg-[#e5b34c]/10 text-[#f5d280]"
                        : "border-zinc-800 bg-[#141416] text-zinc-300 hover:border-zinc-600"
                    }`}
                  >
                    {frame.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-medium text-stone-100">
              Aspect Ratio &amp; Output
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {ASPECT_RATIOS.map((ratio) => {
                const active = config.aspectRatio === ratio.id;
                return (
                  <button
                    key={ratio.id}
                    type="button"
                    onClick={() =>
                      onChangeConfig({ aspectRatio: ratio.id as AspectRatioId })
                    }
                    className={`min-h-[38px] rounded-lg border px-3 py-1.5 font-mono text-xs tabular-nums transition-colors cursor-pointer ${
                      active
                        ? "border-[#e5b34c] bg-[#e5b34c]/10 text-[#f5d280]"
                        : "border-zinc-800 bg-[#141416] text-zinc-300 hover:border-zinc-600"
                    }`}
                  >
                    {ratio.label}
                  </button>
                );
              })}
            </div>
            <div className="flex gap-1.5 pt-1">
              {(["4K HD", "2K", "Standard"] as const).map((res) => {
                const active = config.resolutionLabel === res;
                return (
                  <button
                    key={res}
                    type="button"
                    onClick={() => onChangeConfig({ resolutionLabel: res })}
                    className={`min-h-[34px] rounded-md border px-2.5 py-1 text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      active
                        ? "border-zinc-500 bg-zinc-800 text-stone-100"
                        : "border-zinc-800/90 text-zinc-400 hover:text-stone-200"
                    }`}
                  >
                    {res}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Identity Preservation Guardrails */}
      <div className="border-t border-zinc-800/80 pt-6 space-y-3">
        <h3 className="text-sm font-medium text-stone-100">
          Identity Preservation
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {IDENTITY_GUARDRAILS.map((rule) => {
            const checked = config.guardrails.includes(rule.id);
            return (
              <button
                key={rule.id}
                type="button"
                role="checkbox"
                aria-checked={checked}
                onClick={() => onToggleGuardrail(rule.id)}
                className={`flex min-h-[42px] items-center gap-3 rounded-lg border px-3 py-2 text-left text-xs transition-colors cursor-pointer ${
                  checked
                    ? "border-zinc-600 bg-zinc-900 text-stone-100"
                    : "border-zinc-800/80 bg-[#141416] text-zinc-400 hover:border-zinc-700"
                }`}
              >
                <span
                  className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors ${
                    checked
                      ? "border-[#e5b34c] bg-[#e5b34c] text-[#0c0c0d]"
                      : "border-zinc-600"
                  }`}
                >
                  {checked && <Check className="h-3 w-3" aria-hidden="true" />}
                </span>
                <span>{rule.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Extra Details Input */}
      <div className="border-t border-zinc-800/80 pt-6 space-y-2.5">
        <label
          htmlFor="extra-details"
          className="block text-sm font-medium text-stone-100"
        >
          Extra Direction (Optional)
        </label>
        <input
          id="extra-details"
          type="text"
          value={config.extraDetails}
          onChange={(e) => onChangeConfig({ extraDetails: e.target.value })}
          placeholder="e.g., wearing thin glasses, subtle candid smile, minimalist silver watch"
          className="min-h-[44px] w-full rounded-lg border border-zinc-800 bg-[#141416] px-4 py-2.5 text-sm text-stone-100 placeholder:text-zinc-500 transition-colors focus:border-[#e5b34c] focus:outline-none"
        />
      </div>
    </div>
  );
}
