import { useEffect } from "react";
import { ArrowRight, X } from "lucide-react";
import type { CafeScene } from "../types/studio";

interface SceneLightboxProps {
  scene: CafeScene | null;
  isActive: boolean;
  onClose: () => void;
  onApply: (scene: CafeScene) => void;
}

export function SceneLightbox({
  scene,
  isActive,
  onClose,
  onApply,
}: SceneLightboxProps) {
  useEffect(() => {
    if (!scene) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKey);
      document.body.style.overflow = "";
    };
  }, [scene, onClose]);

  if (!scene) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${scene.title} lighting reference`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 sm:p-8 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-5xl overflow-hidden rounded-2xl border border-zinc-800 bg-[#141416]"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close lightbox"
          className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-black/70 text-stone-100 transition-colors hover:bg-black hover:text-[#e5b34c] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e5b34c] cursor-pointer"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="relative bg-black lg:col-span-8 flex items-center justify-center max-h-[70vh] lg:max-h-[82vh] overflow-hidden">
            <img
              src={scene.imageUrl}
              alt={scene.title}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover max-h-[70vh] lg:max-h-[82vh]"
            />
          </div>

          <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-4">
            <div className="space-y-6">
              <div>
                <p className="font-mono text-xs text-zinc-400 tabular-nums">
                  {scene.exif}
                </p>
                <h3 className="mt-2 font-serif text-2xl font-normal text-stone-100">
                  {scene.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                  {scene.subtitle}
                </p>
              </div>

              <div className="border-t border-zinc-800 pt-5 space-y-3">
                <p className="text-xs font-medium text-zinc-300">
                  Lighting Profile
                </p>
                <p className="text-sm leading-relaxed text-zinc-400">
                  {scene.lightingNotes}
                </p>
                <p className="font-mono text-xs text-[#e5b34c]">
                  {scene.colorTemp}
                </p>
              </div>

              <div className="border-t border-zinc-800 pt-5 space-y-2">
                <p className="text-xs font-medium text-zinc-300">
                  Prompt Fragment
                </p>
                <p className="font-mono text-xs leading-relaxed text-zinc-400">
                  {scene.lightingPrompt}
                </p>
              </div>
            </div>

            <div className="mt-8 pt-5 border-t border-zinc-800 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[40px] px-3 py-2 text-xs font-medium text-zinc-400 transition-colors hover:text-stone-100 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  onApply(scene);
                  onClose();
                }}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#e5b34c] px-4 py-2 text-xs font-semibold text-[#0c0c0d] transition-colors hover:bg-[#efc264] whitespace-nowrap shrink-0 cursor-pointer"
              >
                {isActive ? "Active in Studio" : "Use This Scene"}
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
