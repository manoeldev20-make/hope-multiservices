import FichePage, { ficheMeta } from "~/components/pages/FichePage";
import { pageTags } from "~/lib/meta";

export function meta({ location, params }) {
  const fiche = ficheMeta(params.slug, location.pathname.startsWith("/en") ? "en" : "fr");
  return fiche ? pageTags(`${fiche.title} · Hope Conciergerie`, fiche.meta) : [{ title: "Hope Conciergerie" }];
}

/** Page détaillée d'un logement ou d'un véhicule (FR et EN). Contenu : le produit dans app/content/conciergerie.js */
export default function ConciergerieFiche() {
  return <FichePage />;
}
