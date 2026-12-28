import { useLocation } from "react-router";

import { useContentVersion } from "~/lib/editable";

/**
 * Langue de la page courante, déduite de l'URL : /en/... → "en", sinon "fr".
 * Les composants qui affichent du texte passent tous par ici : ils se mettent aussi à jour
 * quand l'équipe publie un nouveau contenu (lib/editable.js).
 */
export function useLocale() {
  useContentVersion();
  const { pathname } = useLocation();
  return pathname === "/en" || pathname.startsWith("/en/") ? "en" : "fr";
}
