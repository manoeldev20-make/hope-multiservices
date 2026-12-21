/**
 * Affichage des prix (repris de la version v3).
 *
 * Les montants sont INDICATIFS (repris des maquettes ou estimés) : ils seront remplacés par les
 * tarifs du back-office. Passer SHOW_DRAFT_PRICES à false affiche « Tarif sur demande » partout.
 * L'équivalent en euros est calculé au taux fixe du franc CFA.
 */
export const SHOW_DRAFT_PRICES = true;

/** Taux fixe franc CFA (XOF) / euro. */
export const XOF_PER_EUR = 655.957;

const LABELS = {
  onRequest: { fr: "Tarif sur demande", en: "Price on request" },
  from: { fr: "À partir de", en: "From" },
  note: {
    fr: "Tarifs indicatifs en FCFA (équivalent en euros arrondi), confirmés avec votre devis.",
    en: "Indicative prices in CFA francs (rounded euro equivalent), confirmed with your quote.",
  },
  units: {
    nuit: { fr: "/ nuit", en: "/ night" },
    jour: { fr: "/ jour", en: "/ day" },
    mois: { fr: "/ mois", en: "/ month" },
    séjour: { fr: "/ séjour", en: "/ stay" },
    personne: { fr: "/ personne", en: "/ person" },
  },
};

const NBSP = "\u00a0";
const group = (n, locale) =>
  locale === "en"
    ? new Intl.NumberFormat("en-US").format(n)
    : new Intl.NumberFormat("fr-FR").format(n).replace(/[\u202f\u00a0 ]/g, NBSP);

export const priceLabel = (key, locale = "fr") => LABELS[key]?.[locale] ?? LABELS[key]?.fr;

/** 45000 → « 45 000 FCFA » (fr) / « 45,000 FCFA » (en), ou « Tarif sur demande ». */
export function fcfa(amount, locale = "fr") {
  if (!SHOW_DRAFT_PRICES || typeof amount !== "number") return priceLabel("onRequest", locale);
  return `${group(amount, locale)}${NBSP}FCFA`;
}

/** Équivalent en euros arrondi : « ≈ 183 € » (fr) / « ≈ €183 » (en). Vide si prix masqués. */
export function euro(amount, locale = "fr") {
  if (!SHOW_DRAFT_PRICES || typeof amount !== "number") return "";
  const value = group(Math.round(amount / XOF_PER_EUR), locale);
  return locale === "en" ? `≈${NBSP}€${value}` : `≈${NBSP}${value}${NBSP}€`;
}

/** Unité (« / nuit ») : masquée tant que les prix ne sont pas affichés. */
export function unit(key, locale = "fr") {
  if (!SHOW_DRAFT_PRICES || !key) return "";
  return LABELS.units[key]?.[locale] ?? key;
}

/** « 120 000 FCFA ≈ 183 € » en une chaîne (messages WhatsApp, récapitulatifs). */
export function fcfaWithEuro(amount, locale = "fr") {
  const e = euro(amount, locale);
  return e ? `${fcfa(amount, locale)} (${e})` : fcfa(amount, locale);
}
