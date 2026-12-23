import {Link} from "@tanstack/react-router";
import {ArrowUpRight} from "lucide-react";

const SECTION_TITLE_ID = "managed-services-cta-title";

export function ManagedServicesCta() {
  return (
    <section aria-labelledby={SECTION_TITLE_ID} className="bg-background px-5 pt-8 pb-24 sm:px-8 lg:pb-32">
      <div className="mx-auto max-w-6xl xl:max-w-7xl">
        <div className="relative isolate overflow-hidden rounded-3xl bg-primary px-7 py-14 text-primary-foreground sm:px-14 sm:py-20">
          <div
            aria-hidden
            className="pointer-events-none absolute -top-24 -right-24 -z-10 size-80 rounded-full bg-[radial-gradient(closest-side,rgba(255,255,255,0.16),transparent)]"
          />

          <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <h2 id={SECTION_TITLE_ID} className="text-3xl leading-[1.08] font-medium tracking-tight sm:text-5xl">
                Ready to hand off the operational weight?
              </h2>
              <p className="mt-4 text-base leading-relaxed text-primary-foreground/85 sm:text-lg">
                Talk to our managed services team about running your AWS environment day-to-day — monitoring, security, patching, backups,
                and optimization included.
              </p>
            </div>

            <Link
              to="/contact"
              className="group inline-flex h-12 w-fit shrink-0 items-center gap-2 rounded-full bg-white px-7 text-sm font-semibold text-primary transition-colors hover:bg-white/90 sm:text-base"
            >
              Get Started
              <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
