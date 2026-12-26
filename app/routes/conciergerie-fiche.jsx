import FichePage from "~/components/pages/FichePage";
import { FICHES } from "~/content/fiches";
import { pageTags } from "~/lib/meta";

export function meta({ location, params }) {
  const lng = location.pathname.startsWith("/en") ? "en" : "fr";
  const fiche = FICHES[params.slug];
  if (!fiche) return [{ title: "Hope Conciergerie" }];
  const f = fiche[lng];
  return pageTags(`${f.title} · Hope Conciergerie`, f.meta);
}

/** Fiche détaillée d'un logement ou d'un véhicule (FR et EN). Contenu : app/content/fiches.js */
export default function ConciergerieFiche() {
  return <FichePage />;
}
