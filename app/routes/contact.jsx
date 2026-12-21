import { ContactHero, ContactMain, ContactMap } from "~/components/sections/ContactSections";
import { i18nInstances } from "~/i18n";

export function meta({ location }) {
  const lng = location.pathname.startsWith("/en") ? "en" : "fr";
  const t = i18nInstances[lng].t;
  return [
    { title: t("meta.contactTitle") },
    { name: "description", content: t("meta.contactDescription") },
  ];
}

/** Page Contact : coordonnées, formulaire de devis (vers WhatsApp) et carte. FR et EN (TDR §6.2). */
export default function Contact() {
  return (
    <>
      <ContactHero />
      <ContactMain />
      <ContactMap />
    </>
  );
}
