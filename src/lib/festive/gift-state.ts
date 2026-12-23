const REQUIRED_PAGES = ["/", "/services", "/about", "/careers"] as const;
const TRACKED_ROUTES = new Set<string>(REQUIRED_PAGES);
const LUCKY_SPAWN_CHANCE = 0.01;

const VISITED_PAGES_KEY = "visited_pages";
const GIFT_UNLOCKED_KEY = "gift_unlocked";
const GIFT_CLAIMED_KEY = "gift_claimed";

export type FestiveState = {
  readonly visitedPages: readonly string[];
  readonly giftUnlocked: boolean;
  readonly giftClaimed: boolean;
};

const EMPTY_STATE: FestiveState = {
  visitedPages: [],
  giftUnlocked: false,
  giftClaimed: false,
};

export function normalizePathname(pathname: string): string {
  if (pathname === "/" || !pathname.endsWith("/")) {
    return pathname;
  }
  return pathname.replace(/\/+$/, "") || "/";
}

export function isTrackedRoute(pathname: string): boolean {
  return TRACKED_ROUTES.has(normalizePathname(pathname));
}

export function isCampaignActive(now: Date, start?: string, end?: string): boolean {
  if (!start || !end) {
    return false;
  }
  const startMs = Date.parse(start);
  const endMs = Date.parse(end);
  if (Number.isNaN(startMs) || Number.isNaN(endMs)) {
    return false;
  }
  const nowMs = now.getTime();
  return nowMs >= startMs && nowMs <= endMs;
}

export function hasVisitedAllRequiredPages(visitedPages: readonly string[]): boolean {
  return REQUIRED_PAGES.every((page) => visitedPages.includes(page));
}

export function shouldTriggerLuckySpawn(randomRoll: number): boolean {
  return randomRoll < LUCKY_SPAWN_CHANCE;
}

function getStorage(): Storage | null {
  return typeof window === "undefined" ? null : window.sessionStorage;
}

function readVisitedPages(storage: Storage): string[] {
  const raw = storage.getItem(VISITED_PAGES_KEY);
  if (raw === null) {
    return [];
  }
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === "string" && isTrackedRoute(item)) : [];
  } catch {
    return [];
  }
}

export function readFestiveState(): FestiveState {
  const storage = getStorage();
  if (storage === null) {
    return EMPTY_STATE;
  }
  return {
    visitedPages: readVisitedPages(storage),
    giftUnlocked: storage.getItem(GIFT_UNLOCKED_KEY) === "true",
    giftClaimed: storage.getItem(GIFT_CLAIMED_KEY) === "true",
  };
}

export function recordVisitedPage(pathname: string): FestiveState {
  const storage = getStorage();
  if (storage === null) {
    return EMPTY_STATE;
  }
  const normalized = normalizePathname(pathname);
  if (!isTrackedRoute(normalized)) {
    return readFestiveState();
  }
  const current = readVisitedPages(storage);
  if (!current.includes(normalized)) {
    storage.setItem(VISITED_PAGES_KEY, JSON.stringify([...current, normalized]));
  }
  return readFestiveState();
}

export function markGiftUnlocked(): void {
  getStorage()?.setItem(GIFT_UNLOCKED_KEY, "true");
}

export function markGiftClaimed(): void {
  getStorage()?.setItem(GIFT_CLAIMED_KEY, "true");
}

export function resetVisitedPages(): void {
  getStorage()?.removeItem(VISITED_PAGES_KEY);
}
