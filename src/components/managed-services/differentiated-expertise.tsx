import {cn} from "@/lib/utils";
import {DIFFERENTIATORS, type DifferentiatorItem} from "#/components/managed-services/managed-services-content.ts";

const SECTION_TITLE_ID = "differentiated-expertise-title";

const TONE_STYLES = {
  primary: {
    card: "bg-primary text-primary-foreground",
    icon: "bg-primary-foreground/10 text-primary-foreground",
    quiet: "text-primary-foreground/80",
    stepPill: "border-primary-foreground/20 bg-primary-foreground/10 text-primary-foreground",
  },
  muted: {
    card: "bg-sand text-foreground",
    icon: "bg-primary/10 text-primary",
    quiet: "text-foreground/70",
    stepPill: "border-foreground/15 bg-background text-foreground",
  },
} as const;

function DifferentiatorCard({item}: {readonly item: DifferentiatorItem}) {
  const tone = TONE_STYLES[item.tone];
  const Icon = item.icon;

  return (
    <article className={cn("flex flex-col rounded-3xl p-7 sm:p-9", tone.card)}>
      <div className="flex items-center justify-between">
        <span className={cn("grid size-12 place-items-center rounded-2xl", tone.icon)}>
          <Icon className="size-5" strokeWidth={1.75} aria-hidden />
        </span>
        <span aria-hidden className={cn("font-mono text-xs tracking-widest", tone.quiet)}>
          {item.number}
        </span>
      </div>

      <h3 className="mt-10 text-2xl leading-snug font-medium tracking-tight sm:text-3xl">{item.title}</h3>
      <p className={cn("mt-4 text-sm leading-relaxed sm:text-base", tone.quiet)}>{item.summary}</p>

      {item.steps !== undefined && (
        <ol className="mt-6 flex flex-wrap gap-2">
          {item.steps.map((step, index) => (
            <li key={step} className={cn("rounded-full border px-3 py-1 text-xs font-medium", tone.stepPill)}>
              {index + 1}. {step}
            </li>
          ))}
        </ol>
      )}
    </article>
  );
}

export function DifferentiatedExpertise() {
  return (
    <section aria-labelledby={SECTION_TITLE_ID} className="bg-background px-5 py-20 sm:px-8 lg:py-28">
      <div className="mx-auto max-w-6xl xl:max-w-7xl">
        <header className="max-w-2xl">
          <p className="text-xs font-semibold tracking-[0.28em] text-foreground/50 uppercase">Our Differentiated Expertise</p>
          <h2 id={SECTION_TITLE_ID} className="mt-4 text-3xl leading-[1.08] font-medium tracking-tight text-foreground sm:text-5xl">
            Engineered for real-world resilience and long-term optimization.
          </h2>
        </header>

        <div className="mt-12 grid gap-5 lg:mt-16 lg:grid-cols-2">
          {DIFFERENTIATORS.map((item) => (
            <DifferentiatorCard key={item.number} item={item} />
          ))}
        </div>
      </div>
    </section>
  );
}
