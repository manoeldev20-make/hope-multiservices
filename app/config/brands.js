import { ConciergeBell, Gem, IdCardLanyard, Sailboat, Sparkles } from "lucide-react";

/**
 * Marques commerciales de Hope Multiservices (source : TDR §1.2) et partenaire Wavigo.
 * La filiale s'appelle toujours « Hope Multiservices » ; ces noms sont des marques.
 * Depuis le 18/12/2026, la location de logements et de véhicules fait partie de
 * Hope Conciergerie (présentation reprise de la version v3) : plus de marque Hope Location.
 *
 * - slug : segment d'URL de la page de la marque
 * - premium : traitement visuel plus sobre (Hope Signature)
 * - showPrices : Signature n'affiche aucun prix (TDR §5)
 * - priceFrom / priceUnit : tarif indicatif « à partir de », en FCFA (config/pricing.js)
 * - freeQuote : prix sur devis gratuit (aucun prix factice affiché)
 * - external : Wavigo est une plateforme partenaire : le site renvoie vers elle (nouvel onglet)
 */
export const brands = [
  {
    id: "care-clean",
    name: "Hope Care & Clean",
    slug: "care-clean",
    icon: Sparkles,
    premium: false,
    showPrices: true,
    freeQuote: true,
  },
  {
    id: "conciergerie",
    name: "Hope Conciergerie",
    slug: "conciergerie",
    icon: ConciergeBell,
    premium: false,
    showPrices: true,
    priceFrom: 50000, // INDICATIF : véhicule le moins cher du catalogue (content/conciergerie.js)
    priceUnit: "jour",
  },
  {
    id: "signature",
    name: "Hope Signature",
    slug: "signature",
    icon: Gem,
    premium: true,
    showPrices: false,
  },
  {
    // Hôtesses & Services d'accueil, demandé par HOPE Groupe le 26/12/2026. Nom de marque proposé
    // par Manoel, À VALIDER par HOPE Groupe. L'adresse garde les mots recherchés sur Google.
    id: "hotesses-accueil",
    name: "Hope Welcome",
    slug: "hotesses-accueil",
    icon: IdCardLanyard,
    premium: false,
    showPrices: false,
  },
  {
    id: "wavigo",
    name: "Wavigo",
    slug: "wavigo",
    icon: Sailboat,
    premium: false,
    showPrices: false,
    external: true,
    partner: true,
    // Plateforme Wavigo (en ligne) : le site Hope Multiservices présente et renvoie
    externalUrl: { fr: "https://wavigo-africa.com/", en: "https://wavigo-africa.com/en" },
  },
];

export const getBrand = (id) => brands.find((b) => b.id === id);

/**
 * Sous-liens du menu « Nos services » (colonne de gauche), par marque.
 * label : clé de traduction « menu.<label> » ; to : chemin français (localePath ajoute /en).
 */
export const brandMenuLinks = {
  "care-clean": [
    { label: "home", to: "/care-clean#prestations" },
    { label: "business", to: "/care-clean?onglet=entreprise#prestations" },
    { label: "plans", to: "/care-clean#formules" },
    { label: "careQuote", to: "/care-clean#devis" },
  ],
  conciergerie: [
    { label: "lodgings", to: "/conciergerie#logements" },
    { label: "vehicles", to: "/conciergerie#vehicules" },
    { label: "arrival", to: "/conciergerie#pack-arrivee" },
    { label: "booking", to: "/conciergerie#reservation" },
  ],
  signature: [
    { label: "signatureServices", to: "/signature#prestations" },
    { label: "confidential", to: "/contact?service=signature#formulaire" },
  ],
  "hotesses-accueil": [
    { label: "signatureServices", to: "/hotesses-accueil#prestations" },
    { label: "commitment", to: "/hotesses-accueil#engagement" },
    { label: "quote", to: "/hotesses-accueil#devis" },
  ],
};

/** Charte du partenaire Wavigo (wavigo-africa.com) : bleu pétrole et vagues dorées. */
export const wavigoTheme = {
  deep: "#0B2A38",
  petrol: "#1D3A47",
  sea: "#284450",
  gold: "#E8A33D",
  foam: "#F4F5F6",
  mist: "#A8B3B8",
};
