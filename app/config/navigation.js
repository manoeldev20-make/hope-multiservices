/**
 * Navigation du site. Les chemins sont ceux de la version française ;
 * localePath() (app/lib/links.js) ajoute /en pour la version anglaise.
 */

/**
 * Menu principal (repris de la version v3, adapté) :
 * Nos services ▾ · Entreprises · Tourisme · À propos · Nous rejoindre · Contact.
 * Le logo mène à l'accueil. « services » ouvre la liste des marques (config/brands.js).
 * highlight : point doré. Pour « Tourisme », il s'allume quand un événement est à la une (config/tourism.js).
 */
export const mainNav = [
  { key: "services" },
  { key: "business", path: "/entreprises" },
  { key: "tourism", path: "/tourisme", highlight: "event" },
  { key: "about", path: "/qui-sommes-nous" },
  { key: "careers", path: "/nous-rejoindre" },
  { key: "contact", path: "/contact" },
];

/** Page « Demander un devis » : aiguille vers le bon formulaire (repris de la version v3). */
export const QUOTE_PATH = "/demander-un-devis";

export const brandPath = (brand) => `/${brand.slug}`;
