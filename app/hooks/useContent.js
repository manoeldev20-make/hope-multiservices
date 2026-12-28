import { useLocale } from "~/hooks/useLocale";

/**
 * Contenu d'une page dans la langue courante.
 * Les fichiers de app/content exportent { fr: {...}, en: {...} } :
 * const c = useContent(careClean) → careClean.fr ou careClean.en.
 */
export function useContent(content) {
  const locale = useLocale();
  return content[locale] ?? content.fr;
}

/** Petite valeur bilingue { fr, en } → texte dans la langue voulue, en français s'il n'est pas traduit (sinon la valeur telle quelle). */
export function tr(value, locale) {
  if (value && typeof value === "object" && "fr" in value) return value[locale] || value.fr;
  return value;
}
