import {render, screen} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {beforeEach, describe, expect, it, vi} from "vite-plus/test";

import {FestiveWinView} from "#/components/festive/festive-win-view.tsx";

const claimFestiveGiftMock = vi.fn();

vi.mock("@tanstack/react-router", async () => {
  const React = await import("react");
  return {
    Link: ({children, className, to}: {readonly children: React.ReactNode; readonly className?: string; readonly to: string}) =>
      React.createElement("a", {className, href: to}, children),
  };
});

vi.mock("#/lib/api/endpoints.ts", () => ({
  claimFestiveGift: (...args: unknown[]) => claimFestiveGiftMock(...args),
}));

describe("FestiveWinView", () => {
  beforeEach(() => {
    claimFestiveGiftMock.mockReset();
    window.sessionStorage.clear();
  });

  it("renders a playful locked state when gift_unlocked is false", async () => {
    render(<FestiveWinView />);

    expect(await screen.findByText(/explore a few pages/i)).toBeInTheDocument();
  });

  it("renders the already claimed state when gift_claimed is true", async () => {
    window.sessionStorage.setItem("gift_unlocked", "true");
    window.sessionStorage.setItem("gift_claimed", "true");

    render(<FestiveWinView />);

    expect(await screen.findByText(/already claimed/i)).toBeInTheDocument();
  });

  it("submits the claim form, persists gift_claimed, and shows confirmation", async () => {
    const user = userEvent.setup({delay: null});
    window.sessionStorage.setItem("gift_unlocked", "true");
    claimFestiveGiftMock.mockResolvedValue({
      message: "Your festive gift has been sent to your email!",
      prizeType: "merch",
    });

    render(<FestiveWinView />);

    expect(await screen.findByRole("img", {name: /arthurite festive gift/i})).toHaveAttribute("src", "/festive/festive-win-hero.webp");
    expect(screen.getByText(/take a screenshot of this page and share/i)).toBeInTheDocument();

    await user.type(screen.getByLabelText(/email/i), "ada@example.com");
    await user.type(screen.getByLabelText(/full name/i), "Ada Okafor");
    await user.selectOptions(screen.getByLabelText(/social media platform/i), "Instagram");
    await user.type(screen.getByLabelText(/instagram username/i), "@adaokafor");
    await user.click(screen.getByRole("button", {name: /claim/i}));

    expect(claimFestiveGiftMock).toHaveBeenCalledWith({
      email: "ada@example.com",
      name: "Ada Okafor",
      socialPlatform: "Instagram",
      socialHandle: "@adaokafor",
      captchaToken: "",
    });
    expect(await screen.findByText(/you're in/i)).toBeInTheDocument();
    expect(window.sessionStorage.getItem("gift_claimed")).toBe("true");
  });

  it("displays an error message when the API rejects the claim", async () => {
    const user = userEvent.setup({delay: null});
    window.sessionStorage.setItem("gift_unlocked", "true");
    claimFestiveGiftMock.mockRejectedValue(new Error("This email has already claimed a festive gift."));

    render(<FestiveWinView />);

    expect(await screen.findByRole("img", {name: /arthurite festive gift/i})).toHaveAttribute("src", "/festive/festive-win-hero.webp");
    expect(screen.getByText(/take a screenshot of this page and share/i)).toBeInTheDocument();

    await user.type(screen.getByLabelText(/email/i), "ada@example.com");
    await user.selectOptions(screen.getByLabelText(/social media platform/i), "X (Twitter)");
    await user.type(screen.getByLabelText(/username/i), "@ada");
    await user.click(screen.getByRole("button", {name: /claim/i}));

    expect(await screen.findByRole("alert")).toHaveTextContent(/already claimed/i);
  });
});
