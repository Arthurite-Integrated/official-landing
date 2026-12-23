import {createFileRoute} from "@tanstack/react-router";

import {ManagedServicesPageView} from "#/components/managed-services/managed-services-page-view.tsx";

export const Route = createFileRoute("/aws-managed-services")({
  head: () => ({
    meta: [
      {title: "AWS Managed Services | Arthurite Integrated"},
      {
        name: "description",
        content:
          "End-to-end AWS Managed Services built and run by Arthurite Integrated: 24/7 monitoring, security operations, automated patching, backups, and ongoing optimization.",
      },
    ],
  }),
  component: AwsManagedServicesPage,
});

function AwsManagedServicesPage() {
  return <ManagedServicesPageView />;
}
