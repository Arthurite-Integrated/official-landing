import {createFileRoute} from "@tanstack/react-router";

import {FestiveWinView} from "#/components/festive/festive-win-view.tsx";

export const Route = createFileRoute("/festive-win")({
  head: () => ({
    meta: [{title: "Festive Gift | Arthurite Integrated"}, {name: "robots", content: "noindex, nofollow"}],
  }),
  component: FestiveWinView,
});
