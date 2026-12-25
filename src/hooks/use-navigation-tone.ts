import {useEffect, useState} from "react";
import {useLocation} from "@tanstack/react-router";

const SOLID_NAV_OFFSET = 80;

export const HERO_SCROLL_BOUNDARY_ID = "home-hero-scroll-boundary";

const OVERLAY_PATHS: readonly string[] = ["/", "/events"];

function normalizePathname(pathname: string): string {
  if (pathname === "/" || !pathname.endsWith("/")) {
    return pathname;
  }
  return pathname.replace(/\/+$/, "") || "/";
}

function isPastHeroBoundary(): boolean {
  const boundary = document.getElementById(HERO_SCROLL_BOUNDARY_ID);
  if (boundary === null) {
    return true;
  }
  return boundary.getBoundingClientRect().top <= SOLID_NAV_OFFSET;
}

export function useNavigationTone() {
  const {pathname} = useLocation();
  const normalizedPath = normalizePathname(pathname);
  const isOverlayRoute = OVERLAY_PATHS.includes(normalizedPath);
  const [scrolledPath, setScrolledPath] = useState<string | null>(null);

  useEffect(() => {
    if (!isOverlayRoute) {
      return;
    }

    const updateTone = () => {
      setScrolledPath(isPastHeroBoundary() ? normalizedPath : null);
    };

    const frame = requestAnimationFrame(updateTone);
    window.addEventListener("scroll", updateTone, {passive: true});
    window.addEventListener("resize", updateTone);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", updateTone);
      window.removeEventListener("resize", updateTone);
    };
  }, [isOverlayRoute, normalizedPath]);

  return !isOverlayRoute || scrolledPath === normalizedPath;
}
