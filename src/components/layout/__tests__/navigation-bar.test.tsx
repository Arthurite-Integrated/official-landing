import {render, screen} from "@testing-library/react";
import {afterEach, describe, expect, it, vi} from "vite-plus/test";

import {NavigationBar} from "#/components/layout/navigation-bar.tsx";

const HERO_SCROLL_BOUNDARY_ID = "home-hero-scroll-boundary";

const locationState = {pathname: "/"};

vi.mock("@tanstack/react-router", async () => {
  const React = await import("react");

  return {
    Link: ({
      activeProps: _activeProps,
      children,
      className,
      to,
      ...props
    }: {
      readonly activeProps?: unknown;
      readonly children: React.ReactNode;
      readonly className?: string;
      readonly to: string;
    }) =>
      React.createElement(
        "a",
        {
          className,
          href: to,
          ...props,
        },
        children
      ),
    useLocation: () => locationState,
  };
});

describe("NavigationBar", () => {
  afterEach(() => {
    document.getElementById(HERO_SCROLL_BOUNDARY_ID)?.remove();
    locationState.pathname = "/";
  });

  it("renders a solid background and primary-colored links on the home route", () => {
    render(<NavigationBar />);
    const nav = screen.getByRole("navigation");
    const navContent = nav.querySelector('[data-slot="nav-content"]') as HTMLElement;

    expect(nav).toHaveAttribute("data-state", "solid");
    expect(nav).toHaveClass("bg-background");
    expect(navContent).toHaveClass("border-primary/18");
    expect(screen.getAllByRole("link")[1]).toHaveClass("text-primary");
    expect(screen.getByRole("button", {name: "Book Free"})).toHaveClass("bg-primary");
  });

  it("remains solid on non-home routes including /aws-managed-services", () => {
    locationState.pathname = "/aws-managed-services";

    render(<NavigationBar />);
    const nav = screen.getByRole("navigation");

    expect(nav).toHaveAttribute("data-state", "solid");
    expect(nav).toHaveClass("bg-background");
    expect(screen.getAllByRole("link")[1]).toHaveClass("text-primary");
    expect(screen.getByRole("button", {name: "Book Free"})).toHaveClass("bg-primary");
  });
});
