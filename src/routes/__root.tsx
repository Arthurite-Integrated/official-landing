import {useEffect} from "react";
import {QueryClientProvider} from "@tanstack/react-query";
import {HeadContent, Scripts, createRootRouteWithContext} from "@tanstack/react-router";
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
  shellComponent: RootDocument,
});

function RootDocument({children}: {children: React.ReactNode}) {
  const {queryClient} = Route.useRouteContext();
  const {showGift} = useFestiveGift();

  useEffect(() => {
    window.localStorage.removeItem("theme");
  }, []);

  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body className="font-sans antialiased [overflow-wrap:anywhere] selection:bg-[rgba(0,103,89,0.24)]">
        <NavigationBar />
        <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
        <FestiveGiftBadge visible={showGift} />
        <SiteFooter />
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
