import { editable } from "~/lib/editable";

/**
 * Informations générales du site.
 * Coordonnées reprises de la version v3 (maquettes) : À VALIDER par HOPE Groupe, puis à modifier
 * dans le tableau de bord (Contenus, Coordonnées et mentions).
 * Les valeurs à null ne s'affichent pas tant qu'elles ne sont pas renseignées.
 */
export const site = editable("site", {
  name: "Hope Multiservices",
  // Adresse publique du site, sans / final : à changer avec le vrai nom de domaine
  url: "https://hope-multiservices.vercel.app",
  // Image des partages WhatsApp et Facebook (dossier public/, 1200 × 630)
  shareImage: "/partage-hope-multiservices.png",
  // Accroche principale de l'accueil (TDR §1.2)
  headline: "Nous nous occupons de tout.",
  // Promesse (TDR §1.2)
  promise: "Du quotidien à l'exceptionnel, Hope Multiservices vous accompagne.",
  // Signature du logo, utilisée avec le logo (pied de page, partages)
  logoTagline: "Le service qui vous facilite la vie.",
  group: {
    name: "HOPE Groupe",
    url: "https://www.hope-groupe.com",
  },
  contact: {
    phone: "+229 01 48 64 79 09", // À VALIDER
    whatsapp: "2290148647909", // À VALIDER : numéro international sans +
    email: "contact@hope-groupe.com", // À VALIDER
    address: null, // à fournir (la carte de la page Contact apparaît une fois renseignée)
    hours: { fr: null, en: null }, // à fournir
    city: { fr: "Cotonou, Bénin", en: "Cotonou, Benin" },
    responseTime: { fr: "2 h ouvrées", en: "2 business hours" },
  },
  /**
   * Adresse de l'API (backend/), lue dans le fichier .env du site : VITE_API_URL.
   * Renseignée : le serveur enregistre les envois et les adresse à la boîte mail de l'entreprise (lib/forms.js).
   * Vide : la messagerie du visiteur s'ouvre avec un e-mail prêt à partir vers contact.email.
   */
  apiBaseUrl: (import.meta.env.VITE_API_URL ?? "").replace(/\/$/, ""),
  locales: ["fr", "en"],
  defaultLocale: "fr",
});
