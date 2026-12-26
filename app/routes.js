import { index, route } from "@react-router/dev/routes";

/**
 * Toutes les pages existent en français (sans préfixe) et en anglais (sous /en),
 * avec le même fichier de route : la langue est déduite de l'URL (hooks/useLocale).
 */
const localized = (path, file) => [
  route(path, file, { id: `fr/${path}` }),
  route(`en/${path}`, file, { id: `en/${path}` }),
];

export default [
  index("routes/home.jsx", { id: "fr/home" }),
  route("en", "routes/home.jsx", { id: "en/home" }),

  // Pages reprises du modèle Hope-Multiservices
  ...localized("signature", "routes/signature.jsx"),
  // Aperçu des deux versions de Signature (non indexé) : /signature/nuit et /signature/classique
  ...localized("signature/:theme", "routes/signature.jsx"),
  ...localized("entreprises", "routes/business.jsx"),
  ...localized("qui-sommes-nous", "routes/about.jsx"),
  ...localized("contact", "routes/contact.jsx"),

  // Pages reconstruites à partir de la version v3
  ...localized("services", "routes/services.jsx"),
  ...localized("care-clean", "routes/care-clean.jsx"),
  ...localized("conciergerie", "routes/conciergerie.jsx"),
  ...localized("conciergerie/logements/:slug", "routes/conciergerie-fiche.jsx"),
  ...localized("conciergerie/vehicules/:slug", "routes/conciergerie-fiche.jsx"),
  ...localized("hotesses-accueil", "routes/hotesses-accueil.jsx"),
  ...localized("tourisme", "routes/tourisme.jsx"),
  ...localized("tourisme/reserver-un-guide", "routes/guide.jsx"),
  ...localized("nous-rejoindre", "routes/careers.jsx"),
  ...localized("demander-un-devis", "routes/quote.jsx"),

  // Pages légales (textes à faire valider : app/content/legal.js, app/config/legal.js)
  ...localized("cgv", "routes/legal.jsx"),
  ...localized("confidentialite", "routes/legal.jsx"),
  ...localized("mentions-legales", "routes/legal.jsx"),

  // Pages « Bientôt disponible » (contenus à fournir par HOPE Groupe)
  ...localized("faq", "routes/coming-soon.jsx"),

  // Page introuvable
  route("*", "routes/not-found.jsx", { id: "not-found" }),
];
