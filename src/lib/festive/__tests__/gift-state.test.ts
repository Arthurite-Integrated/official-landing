import {beforeEach, describe, expect, it, vi} from "vite-plus/test";

import {
  hasVisitedAllRequiredPages,
  isCampaignActive,
  isTrackedRoute,
  markGiftClaimed,
  markGiftUnlocked,
  readFestiveState,
  recordVisitedPage,
  resetVisitedPages,
  shouldTriggerLuckySpawn,
} from "#/lib/festive/gift-state.ts";

describe("isTrackedRoute", () => {
  it("tracks only home, services, about, and join us (/careers)", () => {
    expect(isTrackedRoute("/")).toBe(true);
    expect(isTrackedRoute("/services")).toBe(true);
    expect(isTrackedRoute("/about")).toBe(true);
    expect(isTrackedRoute("/about/")).toBe(true);
    expect(isTrackedRoute("/careers")).toBe(true);
  });

  it("ignores all other routes", () => {
    expect(isTrackedRoute("/events")).toBe(false);
    expect(isTrackedRoute("/blog")).toBe(false);
    expect(isTrackedRoute("/contact")).toBe(false);
    expect(isTrackedRoute("/festive-win")).toBe(false);
  });
});

describe("isCampaignActive", () => {
  const start = "2026-12-01T00:00:00Z";
  const end = "2026-12-31T23:59:59Z";

  it("returns true when now is within the campaign window", () => {
    expect(isCampaignActive(new Date("2026-12-15T12:00:00Z"), start, end)).toBe(true);
  });

  it("returns false before start, after end, or when env dates are missing", () => {
    expect(isCampaignActive(new Date("2026-11-30T23:59:59Z"), start, end)).toBe(false);
    expect(isCampaignActive(new Date("2027-01-01T00:00:00Z"), start, end)).toBe(false);
    expect(isCampaignActive(new Date("2026-12-15T12:00:00Z"), undefined, end)).toBe(false);
    expect(isCampaignActive(new Date("2026-12-15T12:00:00Z"), start, undefined)).toBe(false);
    expect(isCampaignActive(new Date("2026-12-15T12:00:00Z"), "invalid-date", end)).toBe(false);
    expect(isCampaignActive(new Date("2026-12-15T12:00:00Z"), start, "invalid-date")).toBe(false);
  });
});

describe("hasVisitedAllRequiredPages", () => {
  it("returns false until all 4 required pages are visited", () => {
    expect(hasVisitedAllRequiredPages(["/", "/services", "/about"])).toBe(false);
    expect(hasVisitedAllRequiredPages(["/careers", "/services", "/about", "/"])).toBe(true);
  });
});

describe("festive sessionStorage persistence", () => {
  beforeEach(() => {
    window.sessionStorage.clear();
  });

  it("records only the 4 allowed routes without adding other pages", () => {
    recordVisitedPage("/events");
    recordVisitedPage("/blog");
    recordVisitedPage("/about/");
    recordVisitedPage("/about");
    const state = recordVisitedPage("/services");

    expect(state.visitedPages).toEqual(["/about", "/services"]);
  });

  it("persists unlocked and claimed flags", () => {
    markGiftUnlocked();
    expect(readFestiveState().giftUnlocked).toBe(true);
    expect(readFestiveState().giftClaimed).toBe(false);

    markGiftClaimed();
    expect(readFestiveState().giftClaimed).toBe(true);
  });

  it("clears visited pages when resetVisitedPages is called", () => {
    recordVisitedPage("/");
    recordVisitedPage("/about");
    resetVisitedPages();

    expect(readFestiveState().visitedPages).toEqual([]);
  });

  it("returns empty visitedPages when sessionStorage contains malformed or non-array data", () => {
    window.sessionStorage.setItem("visited_pages", "{bad-json");
    expect(readFestiveState().visitedPages).toEqual([]);

    window.sessionStorage.setItem("visited_pages", JSON.stringify({not: "an-array"}));
    expect(readFestiveState().visitedPages).toEqual([]);
  });

  it("returns empty state when window is undefined (SSR)", () => {
    vi.stubGlobal("window", undefined);
    try {
      expect(readFestiveState()).toEqual({visitedPages: [], giftUnlocked: false, giftClaimed: false});
      expect(recordVisitedPage("/")).toEqual({visitedPages: [], giftUnlocked: false, giftClaimed: false});
    } finally {
      vi.unstubAllGlobals();
    }
  });
});

describe("shouldTriggerLuckySpawn", () => {
  it("triggers with 1% probability based on the random roll", () => {
    expect(shouldTriggerLuckySpawn(0)).toBe(true);
    expect(shouldTriggerLuckySpawn(0.009)).toBe(true);
    expect(shouldTriggerLuckySpawn(0.01)).toBe(false);
    expect(shouldTriggerLuckySpawn(0.99)).toBe(false);
  });
});
