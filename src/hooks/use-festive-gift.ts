import {useEffect, useState} from "react";
import {useLocation} from "@tanstack/react-router";

import {
  hasVisitedAllRequiredPages,
  isTrackedRoute,
  normalizePathname,
  recordVisitedPage,
  resetVisitedPages,
  shouldTriggerLuckySpawn,
} from "#/lib/festive/gift-state.ts";

const LAST_PAGE_DWELL_MS = 5_000;
const INTERACTION_EVENTS = ["scroll", "pointerdown", "mousemove", "keydown", "touchstart"] as const;

export function useFestiveGift() {
  const {pathname} = useLocation();
  const [readyPath, setReadyPath] = useState<string | null>(null);

  useEffect(() => {
    if (!isTrackedRoute(pathname)) {
      if (normalizePathname(pathname) !== "/festive-win") {
        resetVisitedPages();
      }
      return;
    }

    const updated = recordVisitedPage(pathname);
    if (updated.giftClaimed || (!updated.giftUnlocked && !hasVisitedAllRequiredPages(updated.visitedPages))) {
      return;
    }

    if (!updated.giftUnlocked && !shouldTriggerLuckySpawn(Math.random())) {
      return;
    }

    let minTimeElapsed = false;
    let hasInteracted = false;

    const tryReveal = () => {
      if (minTimeElapsed && hasInteracted) {
        setReadyPath(pathname);
        for (const eventName of INTERACTION_EVENTS) {
          window.removeEventListener(eventName, onInteract);
        }
      }
    };

    const onInteract = () => {
      hasInteracted = true;
      tryReveal();
    };

    const timer = window.setTimeout(() => {
      minTimeElapsed = true;
      tryReveal();
    }, LAST_PAGE_DWELL_MS);

    for (const eventName of INTERACTION_EVENTS) {
      window.addEventListener(eventName, onInteract, {passive: true});
    }

    return () => {
      window.clearTimeout(timer);
      for (const eventName of INTERACTION_EVENTS) {
        window.removeEventListener(eventName, onInteract);
      }
    };
  }, [pathname]);

  return {showGift: readyPath === pathname && isTrackedRoute(pathname)};
}
