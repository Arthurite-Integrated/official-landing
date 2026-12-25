import {Link} from "@tanstack/react-router";
import {ArrowDown, ArrowUpRight} from "lucide-react";

const PILL =
  "inline-flex h-11 w-full items-center justify-center gap-2 rounded-full px-6 text-sm font-semibold transition-colors duration-150 sm:w-auto md:h-12 md:px-7 md:text-base";

export function ManagedServicesHero() {
  return (
    <section className="relative isolate overflow-hidden px-5 pt-32 pb-20 sm:px-8 lg:pt-44 lg:pb-28">
      <div
        aria-hidden
        className="absolute -top-32 left-1/2 -z-10 h-96 w-[52rem] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(0,103,89,0.14),transparent)] blur-2xl"
      />

      <div className="mx-auto max-w-4xl text-center">
        <p className="inline-flex items-center rounded-full border border-primary/20 bg-primary/8 px-4 py-1.5 text-xs font-semibold tracking-[0.18em] text-primary uppercase">
          AWS Advanced Tier Partner · AWS Service Delivery Program
        </p>

        <h1 className="mt-7 text-4xl leading-[1.04] font-medium tracking-tighter text-balance text-foreground sm:text-6xl lg:text-7xl">
          AWS Managed Services, Built and Run by Arthurite Integrated
        </h1>

        <p className="mx-auto mt-7 max-w-2xl text-base leading-relaxed text-foreground/70 sm:text-lg md:text-xl">
          We don&apos;t just migrate you to AWS — we run it for you. Arthurite Integrated is a Lagos-based AWS Select Tier Partner
          delivering end-to-end managed services: we design the architecture, build it, and then operate it around the clock so your team
          never has to.
        </p>

        <div className="mt-10 flex flex-col items-center justify-center gap-3.5 sm:flex-row">
          <a href="#case-studies" className={`${PILL} bg-foreground/5 text-foreground hover:bg-foreground/10`}>
            See Our Work
            <ArrowDown className="size-4" aria-hidden />
          </a>

          <Link to="/contact" className={`${PILL} bg-primary text-white hover:bg-primary/90`}>
            Talk to Our Managed Services Team
            <ArrowUpRight className="size-4" aria-hidden />
          </Link>
        </div>
      </div>
    </section>
  );
}
