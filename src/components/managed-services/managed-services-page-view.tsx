import {DifferentiatedExpertise} from "#/components/managed-services/differentiated-expertise.tsx";
import {ManagedCaseStudies} from "#/components/managed-services/managed-case-studies.tsx";
import {ManagedServicesCta} from "#/components/managed-services/managed-services-cta.tsx";
import {ManagedServicesHero} from "#/components/managed-services/managed-services-hero.tsx";
import {ManagedServicesPractice} from "#/components/managed-services/managed-services-practice.tsx";
import {WhyChooseManagedServices} from "#/components/managed-services/why-choose-managed-services.tsx";

export function ManagedServicesPageView() {
  return (
    <main className="bg-background">
      <ManagedServicesHero />
      <ManagedServicesPractice />
      <DifferentiatedExpertise />
      <ManagedCaseStudies />
      <WhyChooseManagedServices />
      <ManagedServicesCta />
    </main>
  );
}
