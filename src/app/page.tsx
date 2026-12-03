import { HeroSection } from "@/components/components-landing-page/hero-section";
import { InteractiveBenefitsPreview } from "@/components/components-landing-page/interactive-benefits-preview";
import { ProcessSection } from "@/components/components-landing-page/process-section";
import { PackagesSection } from "@/components/components-landing-page/packages-section";
import { CtaSection } from "@/components/components-landing-page/cta-section";
import { FooterLanding } from "@/components/components-landing-page/footer-landing";

export default function Home() {
  return (
    <main id="contenido-principal" className="landing-atelier">
      <HeroSection />
      <InteractiveBenefitsPreview />
      <ProcessSection />
      <PackagesSection />
      <CtaSection />
      <FooterLanding />
    </main>
  );
}
