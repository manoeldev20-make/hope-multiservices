/**
 * Clients et partenaires affichés dans la bande « Ils nous font confiance » (accueil).
 *
 * Pour ajouter un logo :
 *   1. déposer le fichier (SVG de préférence, sinon PNG à fond transparent) dans app/assets/partners/
 *   2. l'importer ici et ajouter une entrée : { name, logo, url?, tall? }
 *
 * Les logos sont en noir (fournis le 09/12/2026, convertis en noir sur fond transparent).
 * `tall` : logo presque carré, affiché plus haut pour garder un poids visuel équilibré.
 *
 * N'ajouter QUE des organisations ayant donné leur accord pour être citées.
 * Tant que la liste est vide, la section est masquée sur le site en ligne
 * (des emplacements provisoires s'affichent seulement en développement).
 */

import africaInvestHouse from "~/assets/partners/africa-invest-house.png";
import dClic from "~/assets/partners/d-clic.png";
import elyomTech from "~/assets/partners/elyom-tech.png";
import finab from "~/assets/partners/finab.png";
import hopeAcademy from "~/assets/partners/hope-academy.png";
import hopeGroupe from "~/assets/partners/hope-groupe.png";
import hopeTech from "~/assets/partners/hope-tech.png";
import iheTunis from "~/assets/partners/ihe-tunis.png";
import juridoc from "~/assets/partners/juridoc.png";
import laCasaCielo from "~/assets/partners/la-casa-cielo.png";
import liamPartners from "~/assets/partners/liam-partners.png";
import odara from "~/assets/partners/odara.png";
import partenaireS from "~/assets/partners/partenaire-s.png";
import revia from "~/assets/partners/revia.png";
import tabc from "~/assets/partners/tabc.png";
import tawalaAdvisory from "~/assets/partners/tawala-advisory.png";
import wegalSpace from "~/assets/partners/wegal-space.png";

export const partners = [
  { name: "Tawala Advisory", logo: tawalaAdvisory },
  { name: "TABC – Tunisia-Africa Business Council", logo: tabc, tall: true },
  // TODO : nom de l'organisation à confirmer (logo « S » seul)
  { name: "Partenaire", logo: partenaireS, tall: true },
  { name: "REVIA", logo: revia },
  { name: "Odara", logo: odara },
  { name: "Wegal Space", logo: wegalSpace, tall: true },
  { name: "Hope Academy", logo: hopeAcademy },
  { name: "Liam Partners", logo: liamPartners },
  { name: "Juridoc", logo: juridoc },
  { name: "IHE Tunis", logo: iheTunis, tall: true },
  { name: "Hope Tech", logo: hopeTech },
  { name: "HOPE Groupe", logo: hopeGroupe, tall: true },
  { name: "FINAB – Festival International des Arts du Bénin", logo: finab, tall: true },
  { name: "Elyom Tech", logo: elyomTech },
  { name: "D-CLIC", logo: dClic },
  { name: "Hôtel La Casa Cielo", logo: laCasaCielo },
  { name: "Africa Invest House", logo: africaInvestHouse },
];
