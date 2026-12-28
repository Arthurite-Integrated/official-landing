import {render, screen} from "@testing-library/react";
import {describe, expect, it, vi} from "vite-plus/test";

import {ManagedServicesPageView} from "#/components/managed-services/managed-services-page-view.tsx";

vi.mock("@tanstack/react-router", async () => {
  const React = await import("react");

  return {
    Link: ({
      children,
      className,
      params,
      to,
    }: {
      readonly children: React.ReactNode;
      readonly className?: string;
      readonly params?: {readonly slug?: string};
      readonly to: string;
    }) => {
      const href = params?.slug ? to.replace("$slug", params.slug) : to;
      return React.createElement("a", {className, href}, children);
    },
  };
});

describe("ManagedServicesPageView", () => {
  it("renders the hero headline, partner eyebrow, and hero CTAs", () => {
    render(<ManagedServicesPageView />);

    expect(screen.getByRole("heading", {level: 1})).toHaveTextContent("AWS Managed Services, Built and Run by Arthurite Integrated");
    expect(screen.getAllByText(/AWS Advanced Tier Partner/i).length).toBeGreaterThan(0);
    expect(screen.queryByText(/AWS Service Delivery Program/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/AWS Select Tier Partner/i)).not.toBeInTheDocument();
    expect(screen.getByText("See Our Work").closest("a")).toHaveAttribute("href", "#case-studies");
    expect(screen.getByText("Talk to Our Managed Services Team").closest("a")).toHaveAttribute("href", "/contact");
  });

  it("renders all six managed services practice pillars", () => {
    render(<ManagedServicesPageView />);

    expect(screen.getByText("24/7 Monitoring & Incident Response")).toBeInTheDocument();
    expect(screen.getByText("Automated Patch & Configuration Management")).toBeInTheDocument();
    expect(screen.getByText("Backup, Disaster Recovery & Business Continuity")).toBeInTheDocument();
    expect(screen.getByText("Security Operations")).toBeInTheDocument();
    expect(screen.getByText("Cloud Financial Management")).toBeInTheDocument();
    expect(screen.getByText("Release & Change Management")).toBeInTheDocument();
  });

  it("renders all eight case studies with valid post links", () => {
    render(<ManagedServicesPageView />);

    const expectedSlugs = [
      "/the-3-am-phone-call-that-never-came-how-jerkin-services-stopped-losing-business-to-a-broken-booking-sheet",
      "/the-500000-waiting-on-a-spreadsheet-how-zeroincidencecrew-turned-compliance-into-its-biggest-sales-asset",
      "/the-exhibition-that-almost-didnt-happen-how-muzart-ventures-went-global-without-leaving-africa-behind",
      "/500000-customers-and-counting-how-oldnavi-rebuilt-its-booking-platform-to-stop-outgrowing-itself",
      "/engineering-the-future-of-conversational-banking-how-spark-combines-amazon-bedrock-vector-rag-and-meta-cloud-api-on-aws",
      "/restoring-trust-in-digital-elections-how-votexpert-leverages-aws-cryptographic-security-and-atomic-writes-for-verifiable-e-voting",
      "/zero-friction-ticketing-at-scale-how-tavern-central-handles-registration-surges-with-aws-serverless-architecture",
      "/scaling-digital-academies-inside-hive-saass-video-protection-and-high-concurrency-architecture-on-aws",
    ];

    const links = screen.getAllByRole("link").map((el) => el.getAttribute("href"));
    for (const slug of expectedSlugs) {
      expect(links).toContain(slug);
    }
  });

  it("renders the final CTA linking to contact", () => {
    render(<ManagedServicesPageView />);

    expect(screen.getByText(/Ready to hand off the operational weight\?/i)).toBeInTheDocument();
    expect(screen.getByText(/Get Started/i).closest("a")).toHaveAttribute("href", "/contact");
  });
});
