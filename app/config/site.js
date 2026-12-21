/**
 * Informations générales du site.
 * Coordonnées reprises de la version v3 (maquettes) : À VALIDER par HOPE Groupe.
 * Les valeurs à null ne s'affichent pas tant qu'elles ne sont pas renseignées.
 */
export const site = {
  name: "Hope Multiservices",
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
    hours: null, // à fournir
    city: { fr: "Cotonou, Bénin", en: "Cotonou, Benin" },
    responseTime: { fr: "2 h ouvrées", en: "2 business hours" },
  },
  /**
   * Envoi des formulaires (lib/forms.js).
   * Vide : la demande s'ouvre dans WhatsApp avec un message récapitulatif.
   * Renseignée : POST JSON sur `${apiBaseUrl}/demandes` (back-office à venir).
   */
  apiBaseUrl: "",
  locales: ["fr", "en"],
  defaultLocale: "fr",
};
