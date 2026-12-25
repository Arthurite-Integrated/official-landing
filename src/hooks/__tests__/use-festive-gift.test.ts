import {act, renderHook} from "@testing-library/react";
import {afterEach, beforeEach, describe, expect, it, vi} from "vite-plus/test";

import {useFestiveGift} from "#/hooks/use-festive-gift.ts";

let currentPathname = "/about";

vi.mock("@tanstack/react-router", () => ({
  useLocation: () => ({pathname: currentPathname}),
}));

describe("useFestiveGift", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    window.sessionStorage.clear();
    currentPathname = "/about";
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("resets visited pages when visiting an ineligible route like /events", () => {
    window.sessionStorage.setItem("visited_pages", JSON.stringify(["/", "/services", "/about"]));
    currentPathname = "/events";
    const {result} = renderHook(() => useFestiveGift());

    act(() => {
      vi.advanceTimersByTime(5_000);
    });

    expect(result.current.showGift).toBe(false);
    expect(window.sessionStorage.getItem("visited_pages")).toBeNull();
  });

  it("waits for both 5s and user interaction on the 4th page when the 1% luck roll succeeds", () => {
    vi.spyOn(Math, "random").mockReturnValue(0.005);
    window.sessionStorage.setItem("visited_pages", JSON.stringify(["/", "/services", "/careers"]));
    currentPathname = "/about";
    const {result} = renderHook(() => useFestiveGift());

    expect(JSON.parse(window.sessionStorage.getItem("visited_pages") ?? "[]")).toHaveLength(4);
    expect(result.current.showGift).toBe(false);

    act(() => {
      window.dispatchEvent(new Event("scroll"));
      vi.advanceTimersByTime(4_900);
    });
    expect(result.current.showGift).toBe(false);

    act(() => {
      vi.advanceTimersByTime(100);
    });
    expect(result.current.showGift).toBe(true);
  });

  it("does not show the popup on the 4th page when the 60% luck roll misses", () => {
    vi.spyOn(Math, "random").mockReturnValue(0.65);
    window.sessionStorage.setItem("visited_pages", JSON.stringify(["/", "/services", "/careers"]));
    currentPathname = "/about";
    const {result} = renderHook(() => useFestiveGift());

    act(() => {
      window.dispatchEvent(new Event("scroll"));
      vi.advanceTimersByTime(5_000);
    });

    expect(result.current.showGift).toBe(false);
  });

  it("never shows the gift when already claimed", () => {
    window.sessionStorage.setItem("gift_claimed", "true");
    window.sessionStorage.setItem("visited_pages", JSON.stringify(["/", "/services", "/careers"]));
    const {result} = renderHook(() => useFestiveGift());

    act(() => {
      window.dispatchEvent(new Event("scroll"));
      vi.advanceTimersByTime(5_000);
    });

    expect(result.current.showGift).toBe(false);
  });
});
