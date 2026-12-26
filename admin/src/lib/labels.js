/** Libellés et couleurs des statuts, avec les valeurs du serveur (backend/app/Enums). tone : voir Badge dans components/ui.jsx. */
export const BRANDS = {
  "care-clean": "Care & Clean",
  conciergerie: "Conciergerie",
  signature: "Signature",
  "hotesses-accueil": "Hope Welcome",
  tourisme: "Tourisme",
  general: "Hope Multiservices",
};
export const REQUEST_TYPES = {
  "devis-care-clean": "Devis Care & Clean",
  conciergerie: "Conciergerie",
  signature: "Signature confidentielle",
  "hotesses-accueil": "Hôtesses et accueil",
  entreprise: "Entreprise",
  tourisme: "Guide et tourisme",
  contact: "Contact",
};
export const SOURCES = { google: "Google", facebook: "Facebook", instagram: "Instagram", whatsapp: "WhatsApp", direct: "Accès direct", autre: "Autre site", equipe: "Saisie par l'équipe" };

export const REQUEST_STATUS = {
  nouvelle: { label: "Nouvelle", tone: "gold" },
  en_cours: { label: "En cours", tone: "blue" },
  devis_envoye: { label: "Devis envoyé", tone: "blue" },
  gagnee: { label: "Gagnée", tone: "green" },
  perdue: { label: "Perdue", tone: "gray" },
};
export const BOOKING_STATUS = {
  a_confirmer: { label: "À confirmer", tone: "gold" },
  proposition: { label: "Proposition envoyée", tone: "gold" },
  attente_acompte: { label: "En attente d'acompte", tone: "gold" },
  confirmee: { label: "Confirmée", tone: "blue" },
  en_cours: { label: "En cours", tone: "green" },
  terminee: { label: "Terminée", tone: "gray" },
  refusee: { label: "Refusée", tone: "red" },
  expiree: { label: "Expirée", tone: "red" },
  annulee: { label: "Annulée", tone: "red" },
};
export const LINK_STATUS = {
  envoye: { label: "Envoyé", tone: "gold" },
  paye: { label: "Payé", tone: "green" },
  expire: { label: "Expiré", tone: "red" },
};
export const PAYMENT_STATUS = {
  recu: { label: "Reçu", tone: "green" },
  a_verifier: { label: "À vérifier", tone: "gold" },
  echoue: { label: "Échoué", tone: "red" },
};
export const REFUND_STATUS = {
  a_valider: { label: "À valider", tone: "gold" },
  a_executer: { label: "Validé, à exécuter", tone: "blue" },
  execute: { label: "Exécuté", tone: "green" },
  refuse: { label: "Refusé", tone: "red" },
};
export const SUBSCRIPTION_STATUS = {
  actif: { label: "Actif", tone: "green" },
  suspendu: { label: "Suspendu", tone: "gold" },
  resilie: { label: "Résilié", tone: "gray" },
};
export const DUE_STATUS = {
  a_venir: { label: "À venir", tone: "gray" },
  lien_envoye: { label: "Lien envoyé", tone: "blue" },
  payee: { label: "Payée", tone: "green" },
  impayee: { label: "Impayée", tone: "red" },
};
export const APPLICATION_STATUS = {
  nouvelle: { label: "Nouvelle", tone: "gold" },
  contactee: { label: "Contactée", tone: "blue" },
  entretien: { label: "Entretien", tone: "blue" },
  retenue: { label: "Retenue", tone: "green" },
  refusee: { label: "Refusée", tone: "red" },
};
export const METHODS = { mtn: "MTN MoMo", moov: "Moov Money", celtiis: "Celtiis Cash", carte: "Carte bancaire", especes: "Espèces", virement: "Virement" };
export const ONLINE_METHODS = ["mtn", "moov", "celtiis", "carte"];
export const LODGING_TYPES = { villa: "Villa", appartement: "Appartement", duplex: "Duplex" };
export const BLOCK_REASONS = { partenaire: "Partenaire", entretien: "Entretien" };
export const FREQUENCIES = { hebdomadaire: "Chaque semaine", mensuelle: "Chaque mois", trimestrielle: "Chaque trimestre" };

/** { a: "A" } ou { a: { label: "A" } } → options d'un <select>. */
export const options = (map) => Object.entries(map).map(([value, v]) => ({ value, label: v.label ?? v }));
