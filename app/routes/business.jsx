import { useState } from "react";

import {
  BusinessHero,
  BusinessOffers,
  BusinessQuoteForm,
  BusinessSteps,
  BusinessWhy,
} from "~/components/sections/BusinessPageSections";
import { PartnersMarquee } from "~/components/sections/PartnersMarquee";
import { i18nInstances } from "~/i18n";
import { pageTags } from "~/lib/meta";

export function meta({ location }) {
  const lng = location.pathname.startsWith("/en") ? "en" : "fr";
  const t = i18nInstances[lng].t;
  return pageTags(t("meta.businessTitle"), t("meta.businessDescription"));
}

const EMPTY = {
  company: "",
  name: "",
  phone: "",
  email: "",
  service: "",
  surface: "",
  frequency: "",
  city: "",
  message: "",
};

/** Page Entreprises (B2B), français uniquement en phase 1 (TDR §6.2). */
export default function Business() {
  // Formulaire partagé : le bouton « Demander un devis » d'une offre la présélectionne
  const [values, setValues] = useState(EMPTY);
  const pick = (service) => setValues((v) => ({ ...v, service }));

  return (
    <>
      <BusinessHero />
      <BusinessOffers onPick={pick} />
      <BusinessWhy />
      <BusinessSteps />
      <PartnersMarquee />
      <BusinessQuoteForm values={values} setValues={setValues} onReset={() => setValues(EMPTY)} />
    </>
  );
}
