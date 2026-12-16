import {useState} from "react";
import {useNavigate} from "@tanstack/react-router";
import {ArrowRight, Gift, PartyPopper, Sparkles, X} from "lucide-react";

import {markGiftUnlocked} from "#/lib/festive/gift-state.ts";

type FestiveGiftBadgeProps = {
  readonly visible: boolean;
};

function FestiveConfettiDots() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden rounded-3xl">
      <span className="absolute top-6 left-8 size-2.5 rounded-full bg-palm/80 motion-safe:animate-ping" />
      <span className="absolute top-10 right-12 size-2 rounded-full bg-amber-300/90 motion-safe:animate-pulse" />
      <span className="absolute bottom-14 left-12 size-2 rounded-full bg-emerald-300/80 motion-safe:animate-bounce" />
      <span className="absolute right-8 bottom-10 size-2.5 rounded-full bg-palm/70 motion-safe:animate-pulse" />
      <Sparkles className="absolute top-14 left-6 size-4 text-amber-300/70 motion-safe:animate-pulse" />
      <PartyPopper className="absolute top-12 right-7 size-5 text-palm/80 motion-safe:animate-bounce" />
    </div>
  );
}

function FestiveGiftEmblem() {
  return (
    <div className="relative mx-auto grid size-20 place-items-center rounded-2xl bg-primary text-white shadow-lg ring-8 ring-palm/25">
      <span aria-hidden className="absolute inset-0 rounded-2xl bg-palm/30 motion-safe:animate-ping" />
      <Gift className="relative size-10 motion-safe:animate-bounce" aria-hidden />
    </div>
  );
}

export function FestiveGiftBadge({visible}: FestiveGiftBadgeProps) {
  const navigate = useNavigate();
  const [dismissed, setDismissed] = useState(false);

  if (!visible || dismissed) {
    return null;
  }

  const handleClaim = () => {
    markGiftUnlocked();
    void navigate({to: "/festive-win"});
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="festive-popup-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 px-5 backdrop-blur-sm motion-safe:animate-in motion-safe:fade-in motion-safe:duration-300"
    >
      <div className="relative w-full max-w-md rounded-3xl border border-palm/40 bg-sea-ink p-8 text-center text-foam shadow-2xl ring-2 ring-primary/35 motion-safe:animate-in motion-safe:zoom-in-95 motion-safe:duration-300 sm:p-10">
        <FestiveConfettiDots />
        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label="Close festive popup"
          className="absolute top-4 right-4 z-10 grid size-9 cursor-pointer place-items-center rounded-full text-foam/60 transition-colors hover:bg-white/10 hover:text-foam"
        >
          <X className="size-4" aria-hidden />
        </button>

        <FestiveGiftEmblem />
        <p className="mt-6 text-xs font-semibold tracking-[0.2em] text-palm uppercase">Festive Season Surprise</p>
        <h2 id="festive-popup-title" className="mt-2 text-3xl leading-tight font-medium tracking-tight text-foam sm:text-4xl">
          You unlocked a gift!
        </h2>
        <p className="mt-3 text-base leading-relaxed text-foam/75">
          Thanks for exploring Arthurite. Enter our festive draw for a chance to win cash prizes or exclusive merch.
        </p>

        <button
          type="button"
          onClick={handleClaim}
          aria-label="Open festive gift"
          className="relative z-10 mt-8 inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-primary px-7 text-sm font-semibold text-white shadow-lg transition-transform duration-200 hover:scale-[1.02] hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-palm"
        >
          Claim your festive prize
          <ArrowRight className="size-4" aria-hidden />
        </button>
      </div>
    </div>
  );
}
