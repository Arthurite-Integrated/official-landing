import {Link} from "@tanstack/react-router";

import atrLogo from "@/assets/atr-logo-full.svg";
import {NavLinks} from "#/components/layout/nav-links.tsx";
import {MobileNav} from "#/components/layout/mobile-nav.tsx";
import {Button} from "#/components/ui/button.tsx";

export const NavigationBar = () => {
  return (
    <nav data-state="solid" className="fixed top-0 left-0 z-50 w-full bg-background">
      <div className="mx-auto w-full px-6 pt-3 sm:px-10">
        <div data-slot="nav-content" className="flex items-center justify-between border-b border-primary/18 pb-3">
          <Link to="/" className="flex items-center">
            <img src={atrLogo} alt="Arthurite Logo" className="h-8" />
          </Link>
          <div className="flex items-center gap-3 sm:gap-8">
            <NavLinks solid />
            <Link to="/contact">
              <Button className="hidden h-10 rounded-full bg-primary px-5 text-sm font-semibold text-white shadow-none hover:bg-primary/90 sm:inline-flex">
                Book Free
              </Button>
            </Link>
            <MobileNav solid />
          </div>
        </div>
      </div>
    </nav>
  );
};
