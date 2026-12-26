import { useCallback } from "react";
import { useLocation } from "react-router";

import { brands } from "~/config/brands";
import { QUOTE_PATH } from "~/config/navigation";
import { useLocale } from "~/hooks/useLocale";
import { localePath, stripLocale } from "~/lib/links";

/**
 * Parcours devis raccourci (18/12/2026) : un bouton « Demander un devis » lié à une marque
 * mène directement au formulaire de cette marque, déjà présélectionné.
 * Sans marque connue : page « Demander un devis », qui aiguille vers le bon formulaire.
 */
const DIRECT_FORMS = {
  "care-clean": "/care-clean#devis",
  conciergerie: "/conciergerie#reservation",
  signature: "/contact?service=signature#formulaire",
  "hotesses-accueil": "/hotesses-accueil#devis",
  entreprises: "/entreprises#devis-entreprise",
  tourisme: "/tourisme/reserver-un-guide",
};

/** Identifiant de service à partir d'un id, d'un nom de marque ou d'un libellé « Entreprises ». */
function serviceId(service) {
  if (!service) return null;
  if (DIRECT_FORMS[service]) return service;
  const brand = brands.find((b) => b.id === service || b.name === service);
  if (brand) return brand.id;
  return /entreprise|business/i.test(service) ? "entreprises" : null;
}

/** Service correspondant à la page affichée (pour le bouton de l'en-tête et la barre mobile). */
export function serviceFromPath(pathname) {
  const path = stripLocale(pathname);
  const found = Object.keys(DIRECT_FORMS).find((id) => path === `/${id}` || path.startsWith(`/${id}/`));
  return found ?? null;
}

/** quote() ou quote("Hope Signature") / quote("signature") → props du lien ({ to }). */
export function useQuoteLink() {
  const locale = useLocale();
  return useCallback(
    (service) => {
      const id = serviceId(service);
      return { to: localePath(DIRECT_FORMS[id] ?? QUOTE_PATH, locale) };
    },
    [locale],
  );
}

/** Lien devis adapté à la page en cours : formulaire de la marque, sinon page d'aiguillage. */
export function useContextQuote() {
  const quote = useQuoteLink();
  const { pathname } = useLocation();
  // Fiche logement / véhicule : la carte de réservation de la fiche
  if (/^\/(en\/)?conciergerie\/(logements|vehicules)\/[^/]+\/?$/.test(pathname)) {
    return { to: `${pathname.replace(/\/$/, "")}#reserver` };
  }
  return quote(serviceFromPath(pathname));
}
