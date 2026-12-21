import { LegalPage } from "~/components/pages/LegalPage";
import { legalPages } from "~/content/legal";
import { stripLocale } from "~/lib/links";

export function meta({ location }) {
  const lng = location.pathname.startsWith("/en") ? "en" : "fr";
  const slug = stripLocale(location.pathname).replace(/^\/|\/$/g, "");
  const page = legalPages[lng].pages[slug] ?? legalPages[lng].pages.cgv;
  return [
    { title: `${page.title} ${page.highlight} · Hope Multiservices` },
    { name: "description", content: page.intro },
  ];
}

/** Conditions générales de vente (/cgv) et politique de confidentialité (/confidentialite), FR et EN. */
export default function Legal() {
  return <LegalPage />;
}
