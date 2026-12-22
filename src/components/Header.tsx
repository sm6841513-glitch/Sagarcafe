import { Check, Copy } from "lucide-react";

interface HeaderProps {
  onCopyPrompt: () => void;
  copied: boolean;
}

export function Header({ onCopyPrompt, copied }: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-zinc-800/80 bg-[#0c0c0d]/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-6 lg:px-10">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#top"
          className="font-serif text-xl font-semibold tracking-tight text-stone-100 whitespace-nowrap shrink-0 transition-colors hover:text-[#e5b34c] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e5b34c]/70 rounded"
        >
          Frame &amp; Roast
        </a>

        {/* Zone 2: Clean single-line text nav links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm text-zinc-400"
        >
          <a
            href="#studio"
            className="whitespace-nowrap shrink-0 transition-colors hover:text-stone-100 hover:underline hover:underline-offset-8 decoration-[#e5b34c]"
          >
            Studio
          </a>
          <a
            href="#scenes"
            className="whitespace-nowrap shrink-0 transition-colors hover:text-stone-100 hover:underline hover:underline-offset-8 decoration-[#e5b34c]"
          >
            Scenes
          </a>
          <a
            href="#director"
            className="whitespace-nowrap shrink-0 transition-colors hover:text-stone-100 hover:underline hover:underline-offset-8 decoration-[#e5b34c]"
          >
            Director
          </a>
          <a
            href="#saved"
            className="whitespace-nowrap shrink-0 transition-colors hover:text-stone-100 hover:underline hover:underline-offset-8 decoration-[#e5b34c]"
          >
            Saved
          </a>
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onCopyPrompt}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#e5b34c] px-4 py-2 text-xs font-semibold text-[#0c0c0d] whitespace-nowrap shrink-0 transition-colors hover:bg-[#efc264] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e5b34c] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0c0c0d] cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                Copied
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                Copy Prompt
              </>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
