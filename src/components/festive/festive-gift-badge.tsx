import {useState} from "react";
import {useNavigate} from "@tanstack/react-router";
import {ArrowRight, Gift, PartyPopper, Sparkles, X} from "lucide-react";

import {cn} from "@/lib/utils";
import {markGiftUnlocked} from "#/lib/festive/gift-state.ts";

const SAFE_POSITIONS = [
  "bottom-6 left-5 sm:bottom-8 sm:left-8",
  "bottom-20 right-5 sm:bottom-20 sm:right-8",
  "top-24 right-5 sm:top-24 sm:right-8",
  "top-1/2 left-4 -translate-y-1/2 sm:left-6",
  "top-1/2 right-4 -translate-y-1/2 sm:right-6",
] as const;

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

function HiddenGiftBox({positionClass, onOpen}: {readonly positionClass: string; readonly onOpen: () => void}) {
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label="Open hidden festive gift box"
      title="You found something!"
      className={cn(
        "fixed z-50 grid size-11 cursor-pointer place-items-center rounded-xl border border-palm/45 bg-sea-ink/90 text-palm shadow-lg ring-1 ring-primary/30 backdrop-blur-sm transition-transform duration-200 hover:scale-110 hover:text-amber-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary motion-safe:animate-in motion-safe:fade-in motion-safe:zoom-in-95",
        positionClass
      )}
    >
      <span aria-hidden className="absolute -top-1 -right-1 size-2.5 rounded-full bg-amber-300 motion-safe:animate-ping" />
      <Gift className="size-5" aria-hidden />
    </button>
  );
}

function CelebrationPopup({onClaim, onClose}: {readonly onClaim: () => void; readonly onClose: () => void}) {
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
          onClick={onClose}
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
          onClick={onClaim}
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

export function FestiveGiftBadge({visible}: FestiveGiftBadgeProps) {
  const navigate = useNavigate();
  const [opened, setOpened] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [positionClass] = useState(() => SAFE_POSITIONS[Math.floor(Math.random() * SAFE_POSITIONS.length)]!);

  if (!visible || dismissed) {
    return null;
  }

  if (!opened) {
    return <HiddenGiftBox positionClass={positionClass} onOpen={() => setOpened(true)} />;
  }

  const handleClaim = () => {
    markGiftUnlocked();
    void navigate({to: "/festive-win"});
  };

  return <CelebrationPopup onClaim={handleClaim} onClose={() => setDismissed(true)} />;
}
