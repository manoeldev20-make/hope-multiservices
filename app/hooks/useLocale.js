import { useLocation } from "react-router";

/** Langue de la page courante, déduite de l'URL : /en/... → "en", sinon "fr". */
export function useLocale() {
  const { pathname } = useLocation();
  return pathname === "/en" || pathname.startsWith("/en/") ? "en" : "fr";
}
