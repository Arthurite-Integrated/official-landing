import {CheckCircle2} from "lucide-react";

import {WHY_CHOOSE_MANAGED_POINTS} from "#/components/managed-services/managed-services-content.ts";

const SECTION_TITLE_ID = "why-choose-managed-title";

export function WhyChooseManagedServices() {
  return (
    <section aria-labelledby={SECTION_TITLE_ID} className="bg-background px-5 py-16 sm:px-8 lg:py-24">
      <div className="mx-auto max-w-6xl xl:max-w-7xl">
        <div className="rounded-3xl bg-sand p-8 sm:p-12 lg:p-16">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_1.25fr] lg:items-start">
            <div>
              <p className="text-xs font-semibold tracking-[0.28em] text-foreground/50 uppercase">Track Record</p>
              <h2 id={SECTION_TITLE_ID} className="mt-4 text-3xl leading-[1.08] font-medium tracking-tight text-foreground sm:text-4xl">
                Why businesses choose our Managed Services practice
              </h2>
            </div>

            <ul className="grid gap-4 sm:grid-cols-2">
              {WHY_CHOOSE_MANAGED_POINTS.map((point) => (
                <li key={point} className="flex items-start gap-3 rounded-2xl bg-background/80 p-4">
                  <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden />
                  <span className="text-sm leading-relaxed font-medium text-foreground">{point}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
