import {useEffect} from "react";
import {QueryClientProvider} from "@tanstack/react-query";
import {HeadContent, Outlet, Scripts, createRootRouteWithContext} from "@tanstack/react-router";
import {TanStackRouterDevtoolsPanel} from "@tanstack/react-router-devtools";
import {TanStackDevtools} from "@tanstack/react-devtools";
import {FestiveGiftBadge} from "#/components/festive/festive-gift-badge.tsx";
import {NavigationBar} from "#/components/layout/navigation-bar.tsx";
import {SiteFooter} from "#/components/layout/site-footer.tsx";
import {useFestiveGift} from "#/hooks/use-festive-gift.ts";

import TanStackQueryDevtools from "../integrations/tanstack-query/devtools";

import appCss from "../styles.css?url";

import type {QueryClient} from "@tanstack/react-query";

interface MyRouterContext {
  queryClient: QueryClient;
}

export const Route = createRootRouteWithContext<MyRouterContext>()({
  head: () => ({
    meta: [
      {
        charSet: "utf-8",
      },
      {
        name: "viewport",
        content: "width=device-width, initial-scale=1",
      },
      {
        title: "Arthurite Integrated",
      },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
    ],
  }),
  component: RootComponent,
  shellComponent: RootDocument,
});

function RootComponent() {
  const {showGift} = useFestiveGift();

  return (
    <>
      <NavigationBar />
      <Outlet />
      <FestiveGiftBadge visible={showGift} />
      <SiteFooter />
    </>
  );
}

function RootDocument({children}: {children: React.ReactNode}) {
  const {queryClient} = Route.useRouteContext();

  useEffect(() => {
    window.localStorage.removeItem("theme");
  }, []);

  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body className="font-sans antialiased [overflow-wrap:anywhere] selection:bg-[rgba(0,103,89,0.24)]">
        <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
        <TanStackDevtools
          config={{
            position: "bottom-right",
          }}
          plugins={[
            {
              name: "Tanstack Router",
              render: <TanStackRouterDevtoolsPanel />,
            },
            TanStackQueryDevtools,
          ]}
        />
        <Scripts />
      </body>
    </html>
  );
}
