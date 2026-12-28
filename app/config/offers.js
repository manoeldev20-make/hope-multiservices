import { editable } from "~/lib/editable";

/**
 * « Offres du moment » de l'accueil (TDR §5), modifiables dans le tableau de bord (Contenus, Accueil).
 * Une entrée : { brand: "care-clean" | "conciergerie" | "signature" | …,
 *                title: { fr, en }, text: { fr, en }, price?: { fr, en }, from?, to? (jours inclus, "AAAA-MM-JJ") }
 * Tant que la liste est vide, la section est masquée sur le site en ligne
 * (des emplacements provisoires s'affichent seulement en développement).
 * Textes proposés le 2026-11-12, détails à confirmer par HOPE Groupe
 * (fréquences, interlocuteur unique, disponibilité Signature).
 */
export const offers = [
  {
    brand: "care-clean",
    title: { fr: "Formule Sérénité Maison", en: "Peace of Mind Home Plan" },
    text: {
      fr: "Une maison entretenue, sans y penser. Nos équipes formées et vérifiées interviennent au rythme que vous choisissez, selon un contrat clair et ajustable.",
      en: "A well-kept home, without giving it a thought. Our trained and vetted teams come at the pace you choose, under a clear, adjustable contract.",
    },
  },
  {
    brand: "conciergerie",
    title: { fr: "Formule Temps Retrouvé", en: "Time Regained Plan" },
    text: {
      fr: "Vos démarches avancent, votre temps vous appartient. Courses, formalités, coordination de vos prestataires : un interlocuteur unique s'occupe de tout, pour vous ou pour vos équipes.",
      en: "Your errands get done, your time is your own. Shopping, paperwork, coordinating your service providers: a single point of contact handles everything, for you or for your teams.",
    },
  },
  {
    brand: "signature",
    title: { fr: "Séjour Signature", en: "Signature Stay" },
    text: {
      fr: "Votre séjour, pensé dans les moindres détails. Accueil, intendance et moments privés : une équipe dédiée vous accompagne avec discrétion, sur mesure.",
      en: "Your stay, planned down to the last detail. Welcome, household management and private moments: a dedicated team looks after you, discreetly and made to measure.",
    },
  },
];

editable("offres", { items: offers });
