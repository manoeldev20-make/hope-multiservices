import { editable } from "~/lib/editable";

/**
 * Informations légales de l'entreprise, affichées dans les CGV et la politique de confidentialité.
 * Tant qu'une valeur vaut null, la ligne qui l'utilise n'est pas affichée (et une section vide est masquée).
 * Les textes (app/content/legal.js) sont un projet : à faire valider par un juriste avant la mise en ligne.
 */
export const legal = editable("legal", {
  companyName: "Hope Multiservices", // raison sociale exacte (ex. « Hope Multiservices SARL »)
  legalForm: null, // forme juridique et capital (ex. « SARL au capital de 1 000 000 FCFA »)
  rccm: null, // n° RCCM (ex. « RB/COT/26 B 00000 »)
  ifu: null, // n° IFU
  address: null, // siège social
  director: null, // représentant légal / directeur de la publication
  privacyEmail: "contact@hope-groupe.com", // adresse pour exercer ses droits (une adresse dédiée est conseillée)
  apdpDeclaration: null, // n° de déclaration ou d'autorisation APDP, s'il y en a un
  host: "Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723 (vercel.com)", // hébergeur du site
  updatedAt: "2026-12-22", // date de dernière mise à jour des textes
});
