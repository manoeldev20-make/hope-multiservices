import { BusinessSection } from "~/components/sections/BusinessSection";
import { CareersBand } from "~/components/sections/CareersBand";
import { DiasporaSection } from "~/components/sections/DiasporaSection";
import { FaqSection } from "~/components/sections/FaqSection";
import { FinalCta } from "~/components/sections/FinalCta";
import { HomeHero } from "~/components/sections/HomeHero";
import { HowItWorksSection } from "~/components/sections/HowItWorksSection";
import { OffersSection } from "~/components/sections/OffersSection";
import { PartnersMarquee } from "~/components/sections/PartnersMarquee";
import { ServicesSection } from "~/components/sections/ServicesSection";
import { VodunDaysBanner } from "~/components/sections/VodunDaysBanner";
import { WavigoBlock } from "~/components/sections/WavigoBlock";
import { WhyUsSection } from "~/components/sections/WhyUsSection";
import { i18nInstances } from "~/i18n";

export function meta({ location }) {
  const lng = location.pathname.startsWith("/en") ? "en" : "fr";
  const t = i18nInstances[lng].t;
  return [
    { title: t("meta.homeTitle") },
    { name: "description", content: t("meta.homeDescription") },
  ];
}

export default function Home() {
  return (
    <>
      <HomeHero />
      <PartnersMarquee />
      <ServicesSection />
      <DiasporaSection />
      <WhyUsSection />
      <HowItWorksSection />
      <WavigoBlock />
      <OffersSection />
      <VodunDaysBanner />
      <BusinessSection />
      <CareersBand />
      <FaqSection />
      <FinalCta />
    </>
  );
}
