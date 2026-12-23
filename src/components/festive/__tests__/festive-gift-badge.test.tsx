import {render, screen} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {beforeEach, describe, expect, it, vi} from "vite-plus/test";

import {FestiveGiftBadge} from "#/components/festive/festive-gift-badge.tsx";

const navigateMock = vi.fn();

vi.mock("@tanstack/react-router", () => ({
  useNavigate: () => navigateMock,
}));

describe("FestiveGiftBadge", () => {
  beforeEach(() => {
    navigateMock.mockReset();
    window.sessionStorage.clear();
  });

  it("does not render when visible is false", () => {
    render(<FestiveGiftBadge visible={false} />);

    expect(screen.queryByRole("button", {name: /hidden festive gift box/i})).not.toBeInTheDocument();
  });

  it("renders the small hidden box first and opens the celebration popup on click", async () => {
    const user = userEvent.setup();
    render(<FestiveGiftBadge visible={true} />);

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", {name: /hidden festive gift box/i}));

    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  it("unlocks the gift and navigates to /festive-win when claiming from the popup", async () => {
    const user = userEvent.setup();
    render(<FestiveGiftBadge visible={true} />);

    await user.click(screen.getByRole("button", {name: /hidden festive gift box/i}));
    await user.click(screen.getByRole("button", {name: /open festive gift/i}));

    expect(window.sessionStorage.getItem("gift_unlocked")).toBe("true");
    expect(navigateMock).toHaveBeenCalledWith({to: "/festive-win"});
  });

  it("can be dismissed with the close button", async () => {
    const user = userEvent.setup();
    render(<FestiveGiftBadge visible={true} />);

    await user.click(screen.getByRole("button", {name: /hidden festive gift box/i}));
    await user.click(screen.getByRole("button", {name: /close festive popup/i}));

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
