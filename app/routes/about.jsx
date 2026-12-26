import {
  AboutApproach,
  AboutBanner,
  AboutIntro,
  AboutNewsletter,
  AboutUnique,
} from "~/components/sections/AboutSections";
import { i18nInstances } from "~/i18n";
import { pageTags } from "~/lib/meta";

export function meta({ location }) {
  const lng = location.pathname.startsWith("/en") ? "en" : "fr";
  const t = i18nInstances[lng].t;
  return pageTags(t("meta.aboutTitle"), t("meta.aboutDescription"));
}

/** Page « À propos » (FR et EN ; adresse /qui-sommes-nous conservée). */
export default function About() {
  return (
    <>
      <AboutBanner />
      <AboutIntro />
      <AboutUnique />
      <AboutApproach />
      <AboutNewsletter />
    </>
  );
}
