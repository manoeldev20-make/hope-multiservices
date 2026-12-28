/**
 * Prix affichés sur le site. Tout se modifie dans le tableau de bord, écran « Tarifs » :
 * montants, unités, textes, et affichage ou non des prix et de leur équivalent en euros.
 * Les prix des logements et des véhicules sont dans leur catalogue (content/conciergerie.js).
 *
 * Les montants de départ sont INDICATIFS : à confirmer par HOPE Groupe.
 */
import { editable } from "~/lib/editable";

/** Prestation sans prix pour l'instant : la carte garde son texte habituel (« Devis gratuit », « Sur devis ») ou n'affiche rien. */
const FREE = () => ({ price: null, unit: null, from: true, text: null });

export const priceSettings = editable("tarifs", {
  show: true, // false : « Tarif sur demande » à la place de tous les prix
  euros: true,
  fr: {
    onRequest: "Tarif sur demande",
    from: "À partir de",
    note: "Tarifs indicatifs en FCFA (équivalent en euros arrondi), confirmés avec votre devis.",
  },
  en: {
    onRequest: "Price on request",
    from: "From",
    note: "Indicative prices in CFA francs (rounded euro equivalent), confirmed with your quote.",
  },
  // Une ligne par endroit du site qui peut afficher un prix : { price en FCFA, unit, from : « À partir de », text : texte libre à la place du prix }
  services: {
    "accueil-care-clean": FREE(),
    "accueil-conciergerie": { price: 50000, unit: "jour", from: true, text: null },
    "accueil-signature": FREE(),
    "accueil-hotesses-accueil": FREE(),
    "care-menage": FREE(),
    "care-garde-enfants": FREE(),
    "care-cuisine": FREE(),
    "care-seniors": FREE(),
    "care-bureaux": FREE(),
    "care-industriel": FREE(),
    "care-chantier": FREE(),
    "care-remise-en-etat": FREE(),
    "care-formule-ponctuel": FREE(),
    "care-formule-abonnement": FREE(),
    "care-formule-entreprise": FREE(),
    "conciergerie-service-1": FREE(),
    "conciergerie-service-2": FREE(),
    "conciergerie-service-3": FREE(),
    "conciergerie-pack-arrivee": FREE(),
    "hotesses-entreprise": FREE(),
    "hotesses-evenement": FREE(),
    "hotesses-passage": FREE(),
    "hotesses-orientation": FREE(),
    "hotesses-formule-ponctuelle": FREE(),
    "hotesses-formule-permanente": FREE(),
    "guide-demi-journee": FREE(),
    "guide-journee": FREE(),
    "guide-multi-jours": FREE(),
  },
});

const pricing = priceSettings;

/** Taux fixe franc CFA (XOF) / euro. */
export const XOF_PER_EUR = 655.957;

/** Unités proposées dans le tableau de bord (même liste : bench/js/gen-catalogue.mjs). */
export const UNITS = {
  heure: { fr: "/ heure", en: "/ hour" },
  jour: { fr: "/ jour", en: "/ day" },
  nuit: { fr: "/ nuit", en: "/ night" },
  semaine: { fr: "/ semaine", en: "/ week" },
  mois: { fr: "/ mois", en: "/ month" },
  séjour: { fr: "/ séjour", en: "/ stay" },
  personne: { fr: "/ personne", en: "/ person" },
  prestation: { fr: "/ prestation", en: "/ service" },
  m2: { fr: "/ m²", en: "/ m²" },
};

const NBSP = "\u00a0";
const group = (n, locale) =>
  locale === "en"
    ? new Intl.NumberFormat("en-US").format(n)
    : new Intl.NumberFormat("fr-FR").format(n).replace(/[\u202f\u00a0 ]/g, NBSP);

/** Les prix sont-ils affichés ? */
export const showPrices = () => pricing.show;

/** Textes communs : « À partir de » (from), note sous les grilles (note), « Tarif sur demande » (onRequest). */
export const priceLabel = (key, locale = "fr") => pricing[locale]?.[key] || pricing.fr[key];

/** 45000 → « 45 000 FCFA » (fr) / « 45,000 FCFA » (en), ou « Tarif sur demande ». */
export function fcfa(amount, locale = "fr") {
  if (!pricing.show || typeof amount !== "number") return priceLabel("onRequest", locale);
  return `${group(amount, locale)}${NBSP}FCFA`;
}

/** Équivalent en euros arrondi : « ≈ 183 € » (fr) / « ≈ €183 » (en). Vide si les prix ou les euros sont masqués. */
export function euro(amount, locale = "fr") {
  if (!pricing.show || !pricing.euros || typeof amount !== "number") return "";
  const value = group(Math.round(amount / XOF_PER_EUR), locale);
  return locale === "en" ? `≈${NBSP}€${value}` : `≈${NBSP}${value}${NBSP}€`;
}

/** Unité (« / nuit ») : masquée quand les prix ne sont pas affichés. */
export function unit(key, locale = "fr") {
  if (!pricing.show || !key) return "";
  return UNITS[key]?.[locale] ?? key;
}

/** « 120 000 FCFA ≈ 183 € » en une chaîne (messages WhatsApp, récapitulatifs). */
export function fcfaWithEuro(amount, locale = "fr") {
  const e = euro(amount, locale);
  return e ? `${fcfa(amount, locale)} (${e})` : fcfa(amount, locale);
}

/** Supplément d'une option : « + 10 000 FCFA / jour ». Vide sans prix. */
export function extra(option, locale = "fr") {
  if (!pricing.show || typeof option.price !== "number") return "";
  return [`+${NBSP}${fcfa(option.price, locale)}`, unit(option.unit, locale)].filter(Boolean).join(" ");
}

/** Prix d'une prestation : { price, unit, from, text dans la langue }, ou null si rien n'est réglé. */
export function servicePrice(id, locale = "fr") {
  const s = pricing.services[id];
  const text = s?.text?.[locale] || s?.text?.fr;
  if (text) return { text };
  return pricing.show && typeof s?.price === "number" ? s : null;
}

/** Le même en une ligne : « À partir de 15 000 FCFA / heure », ou null. */
export function servicePriceText(id, locale = "fr") {
  const s = servicePrice(id, locale);
  if (!s) return null;
  return s.text ?? [s.from && priceLabel("from", locale), fcfa(s.price, locale), unit(s.unit, locale)].filter(Boolean).join(" ");
}
