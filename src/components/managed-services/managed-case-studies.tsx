import {Link} from "@tanstack/react-router";
import {ArrowUpRight} from "lucide-react";

import {MANAGED_CASE_STUDIES, type ManagedCaseStudy} from "#/components/managed-services/managed-services-content.ts";

const SECTION_TITLE_ID = "case-studies-title";

function CaseStudyCard({study}: {readonly study: ManagedCaseStudy}) {
  return (
    <Link
      to="/$slug"
      params={{slug: study.slug}}
      className="group flex h-full flex-col justify-between rounded-3xl border border-foreground/10 bg-sand/70 p-7 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/30 hover:bg-sand sm:p-8"
    >
      <div>
        <div className="flex items-center justify-between gap-3">
          <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">{study.client}</span>
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-background text-foreground/70 transition-colors group-hover:bg-primary group-hover:text-white">
            <ArrowUpRight className="size-4" aria-hidden />
          </span>
        </div>

        <h3 className="mt-5 text-xl leading-snug font-medium tracking-tight text-foreground transition-colors group-hover:text-primary">
          {study.title}
        </h3>

        <p className="mt-3 text-sm leading-relaxed text-foreground/75">{study.description}</p>
      </div>

      <p className="mt-6 border-t border-foreground/10 pt-4 text-xs font-semibold tracking-wide text-primary">{study.metric}</p>
    </Link>
  );
}

export function ManagedCaseStudies() {
  return (
    <section id="case-studies" aria-labelledby={SECTION_TITLE_ID} className="bg-background px-5 py-20 sm:px-8 lg:py-28">
      <div className="mx-auto max-w-6xl xl:max-w-7xl">
        <header className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.28em] text-foreground/50 uppercase">Proven Results</p>
            <h2 id={SECTION_TITLE_ID} className="mt-4 text-3xl leading-[1.08] font-medium tracking-tight text-foreground sm:text-5xl">
              Our Case Studies
            </h2>
            <p className="mt-4 text-base leading-relaxed text-foreground/70 sm:text-lg">
              Each card below links to the full published case study.
            </p>
          </div>

          <Link
            to="/blog"
            className="group inline-flex w-fit items-center gap-2 rounded-full border border-foreground/15 bg-background px-5 py-2.5 text-sm font-semibold text-foreground transition-colors hover:border-primary/40 hover:text-primary"
          >
            View all customer stories
            <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden />
          </Link>
        </header>

        <div className="mt-12 grid gap-5 md:grid-cols-2 lg:mt-16">
          {MANAGED_CASE_STUDIES.map((study) => (
            <CaseStudyCard key={study.slug} study={study} />
          ))}
        </div>
      </div>
    </section>
  );
}
