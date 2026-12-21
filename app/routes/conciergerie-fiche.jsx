import FichePage from "~/components/pages/FichePage";
import { FICHES } from "~/content/fiches";

export function meta({ location, params }) {
  const lng = location.pathname.startsWith("/en") ? "en" : "fr";
  const fiche = FICHES[params.slug];
  if (!fiche) return [{ title: "Hope Conciergerie" }];
  const f = fiche[lng];
  return [
    { title: `${f.title} · Hope Conciergerie` },
    { name: "description", content: f.meta },
    { property: "og:title", content: `${f.title} · Hope Conciergerie` },
    { property: "og:description", content: f.meta },
  ];
}

/** Fiche détaillée d'un logement ou d'un véhicule (FR et EN). Contenu : app/content/fiches.js */
export default function ConciergerieFiche() {
  return <FichePage />;
}
