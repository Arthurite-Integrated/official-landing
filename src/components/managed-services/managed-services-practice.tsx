import {PRACTICE_PILLARS, type PracticePillar} from "#/components/managed-services/managed-services-content.ts";

const SECTION_TITLE_ID = "managed-services-practice-title";

function PracticePillarCard({pillar}: {readonly pillar: PracticePillar}) {
  const Icon = pillar.icon;

  return (
    <article className="flex h-full flex-col justify-between rounded-3xl bg-sand p-7 sm:p-8">
      <span className="grid size-12 place-items-center rounded-2xl bg-primary/10 text-primary">
        <Icon className="size-5" strokeWidth={1.75} aria-hidden />
      </span>

      <div className="mt-8">
        <h3 className="text-xl font-medium tracking-tight text-foreground">{pillar.title}</h3>
        <p className="mt-3 text-sm leading-relaxed text-foreground/75 sm:text-base">{pillar.description}</p>
      </div>
    </article>
  );
}

export function ManagedServicesPractice() {
  return (
    <section aria-labelledby={SECTION_TITLE_ID} className="bg-background px-5 py-20 sm:px-8 lg:py-28">
      <div className="mx-auto max-w-6xl xl:max-w-7xl">
        <header className="max-w-2xl">
          <p className="text-xs font-semibold tracking-[0.28em] text-foreground/50 uppercase">Our Managed Services Practice</p>
          <h2 id={SECTION_TITLE_ID} className="mt-4 text-3xl leading-[1.08] font-medium tracking-tight text-foreground sm:text-5xl">
            Cloud migration is a project. Managed services is a discipline.
          </h2>
          <p className="mt-5 text-base leading-relaxed text-foreground/70 sm:text-lg">
            Once your workload is live on AWS, our practice takes over the operational weight so you can focus on your business, not your
            infrastructure. What our practice covers, every day, for every managed customer:
          </p>
        </header>

        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:mt-16 lg:grid-cols-3">
          {PRACTICE_PILLARS.map((pillar) => (
            <PracticePillarCard key={pillar.title} pillar={pillar} />
          ))}
        </div>

        <p className="mt-10 max-w-2xl text-sm font-medium text-foreground/70 sm:text-base">
          This isn&apos;t a one-time setup checklist. It&apos;s how we operate your environment for as long as you&apos;re our customer.
        </p>
      </div>
    </section>
  );
}
