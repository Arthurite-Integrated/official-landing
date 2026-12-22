import {useState, useSyncExternalStore} from "react";
import {Link} from "@tanstack/react-router";
import {ArrowRight, Camera, Gift, Lock, Sparkles} from "lucide-react";

import {FestiveClaimForm} from "#/components/festive/festive-claim-form.tsx";
import {Eyebrow} from "#/components/layout/eyebrow.tsx";
import {readFestiveState} from "#/lib/festive/gift-state.ts";

const FESTIVE_HERO_IMAGE = "/festive/festive-win-hero.webp";

type ViewStatus = "loading" | "locked" | "claimed" | "ready" | "submitted";

const subscribeNoop = () => () => {};

function getInitialStatus(): ViewStatus {
  const state = readFestiveState();
  if (state.giftClaimed) return "claimed";
  return state.giftUnlocked ? "ready" : "locked";
}

function FestiveLockedCard() {
  return (
    <>
      <Eyebrow label="Festive Gift Hunt" />
      <div className="mx-auto mt-6 grid size-12 place-items-center rounded-2xl bg-primary/10 text-primary">
        <Lock className="size-6" aria-hidden />
      </div>
      <h1 className="mt-6 text-4xl leading-[1.06] font-medium tracking-tight text-foreground sm:text-5xl">Nice try!</h1>
      <p className="mt-4 text-base leading-relaxed text-foreground/70">Explore a few pages on our site to unlock your festive gift.</p>
      <Link
        to="/services"
        className="mt-8 inline-flex h-12 items-center gap-2 rounded-full bg-primary px-7 text-sm font-semibold text-white transition-colors hover:bg-primary/90"
      >
        Explore our services
        <ArrowRight className="size-4" aria-hidden />
      </Link>
    </>
  );
}

function FestiveStatusCard({title, body}: {readonly title: string; readonly body: string}) {
  return (
    <>
      <Eyebrow label="Festive Gift Hunt" />
      <div className="mx-auto mt-6 grid size-12 place-items-center rounded-2xl bg-primary/10 text-primary">
        <Sparkles className="size-6" aria-hidden />
      </div>
      <h1 className="mt-6 text-4xl leading-[1.06] font-medium tracking-tight text-foreground sm:text-5xl">{title}</h1>
      <p className="mt-4 text-base leading-relaxed text-foreground/70">{body}</p>
    </>
  );
}

function FestiveReadyCard({onSuccess}: {readonly onSuccess: () => void}) {
  return (
    <>
      <div className="overflow-hidden rounded-2xl bg-primary/10">
        <img src={FESTIVE_HERO_IMAGE} alt="Arthurite festive gift box and branded t-shirt" className="aspect-video w-full object-cover" />
      </div>

      <div className="mt-8">
        <Eyebrow label="Festive Gift Hunt" />
        <div className="mx-auto mt-5 grid size-12 place-items-center rounded-2xl bg-primary/10 text-primary">
          <Gift className="size-6" aria-hidden />
        </div>
        <h1 className="mt-5 text-4xl leading-[1.06] font-medium tracking-tight text-foreground sm:text-5xl">You found the festive gift!</h1>
        <div className="mt-5 flex items-start gap-3 rounded-2xl border border-primary/20 bg-foam p-4 text-left">
          <Camera className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden />
          <p className="text-sm leading-relaxed text-foreground/80">
            <span className="font-semibold text-foreground">Before you claim:</span> First take a screenshot of this page and share your win
            on your social media, then enter your email below to enter the draw.
          </p>
        </div>
        <FestiveClaimForm onSuccess={onSuccess} />
      </div>
    </>
  );
}

export function FestiveWinView() {
  const initialStatus = useSyncExternalStore(subscribeNoop, getInitialStatus, (): ViewStatus => "loading");
  const [submitted, setSubmitted] = useState(false);
  const status: ViewStatus = submitted ? "submitted" : initialStatus;

  if (status === "loading") {
    return <main className="min-h-[70vh] bg-background" />;
  }

  return (
    <main className="bg-background px-5 pt-32 pb-24 sm:px-8 lg:pt-44 lg:pb-32">
      <section className="mx-auto max-w-2xl rounded-[2rem] bg-primary-bg p-6 text-center sm:p-10">
        {status === "locked" && <FestiveLockedCard />}
        {status === "claimed" && (
          <FestiveStatusCard title="Already Claimed" body="Check your inbox — we have already sent your festive gift details." />
        )}
        {status === "submitted" && (
          <FestiveStatusCard title="You're in!" body="Check your email to see what you won and how to claim it." />
        )}
        {status === "ready" && <FestiveReadyCard onSuccess={() => setSubmitted(true)} />}
      </section>
    </main>
  );
}
