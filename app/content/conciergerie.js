/*
  Hope Conciergerie : catalogue (logements, véhicules) et textes de la page, en français et en anglais.
  Repris de la version v3.
  - Catalogue et prix : valeurs de départ, modifiables dans le tableau de bord (écrans Logements, Véhicules et Tarifs).
  - Tarifs INDICATIFS en FCFA (par nuit ou par jour), à confirmer par HOPE Groupe (config/pricing.js).
  - example: true = offre d'exemple ajoutée dans v3 pour montrer la grille, avec une photo d'illustration
    (banque gratuite) : à remplacer par le catalogue réel. SHOW_EXAMPLES = false les masque toutes.
  - page: true = le produit a sa page détaillée (content/fiches.js), sinon la carte ouvre le formulaire.
*/
import appartementFidjrosse from "~/assets/images/log-appartement-fidjrosse.webp";
import appartementGanhi from "~/assets/images/log-appartement-ganhi.webp";
import attiqueLittoral from "~/assets/images/log-attique-littoral.webp";
import duplexCadjehoun from "~/assets/images/log-duplex-cadjehoun.webp";
import duplexExecutif from "~/assets/images/log-duplex-executif.webp";
import residencePalmeraie from "~/assets/images/log-residence-palmeraie.webp";
import studioCocotiers from "~/assets/images/log-studio-cocotiers.webp";
import studioHaieVive from "~/assets/images/log-studio-haie-vive.webp";
import villaDuplex from "~/assets/images/log-villa-duplex-haie-vive.webp";
import villaOliviers from "~/assets/images/log-villa-les-oliviers.webp";
import villaOlympe from "~/assets/images/log-villa-olympe.webp";
import hyundaiTucson from "~/assets/images/veh-hyundai-tucson.webp";
import mercedesClasseE from "~/assets/images/veh-mercedes-classe-e.webp";
import peugeot3008 from "~/assets/images/veh-peugeot-3008.webp";
import toyotaCamry from "~/assets/images/veh-toyota-camry.webp";
import toyotaCorolla from "~/assets/images/veh-toyota-corolla.webp";
import toyotaHiace from "~/assets/images/veh-toyota-hiace.webp";
import toyotaHilux from "~/assets/images/veh-toyota-hilux.webp";
import toyotaLandCruiser from "~/assets/images/veh-toyota-land-cruiser-v8.webp";
import toyotaPrado from "~/assets/images/veh-toyota-prado.webp";
import toyotaRav4 from "~/assets/images/veh-toyota-rav4.webp";
import keys from "~/assets/images/vodun/keys.webp";
import { DETAILS } from "~/content/fiches";
import { editable } from "~/lib/editable";

/** Afficher les offres d'exemple (photos d'illustration) de la version v3. */
export const SHOW_EXAMPLES = true;

export const conciergerieImages = { hero: villaDuplex, arrival: keys };

/** Types (clé → libellé par langue). */
export const LODGING_TYPES = {
  villa: { fr: "Villa", en: "Villa" },
  appartement: { fr: "Appartement", en: "Apartment" },
  duplex: { fr: "Duplex", en: "Duplex" },
};
export const VEHICLE_TYPES = {
  suv: { fr: "SUV", en: "SUV" },
  berline: { fr: "Berline", en: "Saloon" },
  "4x4": { fr: "4x4", en: "4x4" },
  minibus: { fr: "Minibus", en: "Minibus" },
};
export const GUEST_OPTIONS = [
  { value: "2", label: { fr: "1 à 2 voyageurs", en: "1–2 guests" } },
  { value: "4", label: { fr: "3 à 4 voyageurs", en: "3–4 guests" } },
  { value: "6", label: { fr: "5 à 6 voyageurs", en: "5–6 guests" } },
  { value: "8", label: { fr: "7 voyageurs et plus", en: "7+ guests" } },
];
export const DRIVER_OPTIONS = [
  { value: "avec", label: { fr: "Avec chauffeur", en: "With driver" } },
  { value: "sans", label: { fr: "Sans chauffeur", en: "Self-drive" } },
];

const L = (fr, en = fr) => ({ fr, en });

export const LODGINGS = [
  { id: "villa-duplex-haie-vive", title: L("Villa duplex avec piscine", "Duplex villa with pool"), area: "Haie Vive", type: "villa", details: L("3 chambres · Piscine privée · Groupe électrogène", "3 bedrooms · Private pool · Generator"), guests: 6, price: 120000, unit: "nuit", image: villaDuplex, alt: L("Villa blanche avec piscine et jardin", "White villa with pool and garden"), page: true, ...DETAILS["villa-duplex-haie-vive"] },
  { id: "villa-olympe", title: L("Villa Olympe"), area: "Haie Vive", type: "villa", details: L("4 chambres · Piscine privée · Fibre optique", "4 bedrooms · Private pool · Fibre internet"), guests: 8, price: 150000, unit: "nuit", image: villaOlympe, alt: L("Villa contemporaine blanche avec piscine", "Contemporary white villa with pool") },
  { id: "attique-littoral", title: L("Attique Littoral", "Littoral Penthouse"), area: "Fidjrossè", type: "appartement", details: L("2 chambres · Vue mer · Terrasse", "2 bedrooms · Sea view · Terrace"), guests: 4, price: 65000, unit: "nuit", image: attiqueLittoral, alt: L("Résidence blanche entourée de jardins", "White residence surrounded by gardens") },
  { id: "duplex-executif", title: L("Duplex Exécutif", "Executive Duplex"), area: "Haie Vive", type: "duplex", details: L("3 chambres · Bureau · Ménage inclus", "3 bedrooms · Study · Cleaning included"), guests: 6, price: 95000, unit: "nuit", image: duplexExecutif, alt: L("Façade moderne d'un duplex sur deux niveaux", "Modern two-storey duplex facade") },
  { id: "residence-palmeraie", title: L("Résidence Palmeraie", "Palmeraie Residence"), area: "Haie Vive", type: "villa", details: L("4 chambres · Jardin · Gardiennage", "4 bedrooms · Garden · Security"), guests: 8, price: 135000, unit: "nuit", image: residencePalmeraie, alt: L("Villa avec jardin tropical et palmiers", "Villa with tropical garden and palm trees") },
  { id: "villa-les-oliviers", title: L("Villa Les Oliviers"), area: "Cadjehoun", type: "villa", details: L("3 chambres · Proche aéroport", "3 bedrooms · Near the airport"), guests: 6, price: 110000, unit: "nuit", image: villaOliviers, alt: L("Terrasse ombragée et table dressée dans un jardin", "Shaded terrace with a table set in a garden") },
  { id: "appartement-fidjrosse", title: L("Appartement Fidjrossè Plage", "Fidjrossè Beach Apartment"), area: "Fidjrossè", type: "appartement", details: L("2 chambres · À deux pas de la plage", "2 bedrooms · Steps from the beach"), guests: 4, price: 55000, unit: "nuit", image: appartementFidjrosse, alt: L("Séjour lumineux avec canapé en cuir et plantes vertes", "Bright living room with leather sofa and green plants"), example: true },
  { id: "duplex-cadjehoun", title: L("Duplex Cadjehoun"), area: "Cadjehoun", type: "duplex", details: L("3 chambres · Climatisation · Parking", "3 bedrooms · Air conditioning · Parking"), guests: 6, price: 85000, unit: "nuit", image: duplexCadjehoun, alt: L("Séjour de duplex avec escalier en bois vers l'étage", "Duplex living room with wooden stairs to the upper floor"), example: true },
  { id: "appartement-ganhi", title: L("Appartement Ganhi", "Ganhi Apartment"), area: "Ganhi", type: "appartement", details: L("1 chambre · Centre-ville · Wi-Fi", "1 bedroom · City centre · Wi-Fi"), guests: 2, price: 40000, unit: "nuit", image: appartementGanhi, alt: L("Séjour avec cuisine ouverte et fauteuil rouge", "Living room with open kitchen and red armchair"), example: true },
  { id: "studio-haie-vive", title: L("Studio Haie Vive"), area: "Haie Vive", type: "appartement", details: L("Studio · Coin bureau · Wi-Fi", "Studio · Work corner · Wi-Fi"), guests: 2, price: 35000, unit: "nuit", image: studioHaieVive, alt: L("Studio avec canapé, plantes et coin bureau", "Studio with sofa, plants and a work corner"), example: true },
  { id: "studio-cocotiers", title: L("Studio Les Cocotiers"), area: "Cocotiers", type: "appartement", details: L("Studio · Calme · Climatisation", "Studio · Quiet · Air conditioning"), guests: 2, price: 30000, unit: "nuit", image: studioCocotiers, alt: L("Studio avec lit double, table et cuisine équipée", "Studio with double bed, table and fitted kitchen"), example: true },
].filter((item) => SHOW_EXAMPLES || !item.example);

export const VEHICLES = [
  { id: "toyota-rav4", title: L("Toyota RAV4"), area: "Cotonou", type: "suv", details: L("Boîte auto · Climatisation · CarPlay", "Automatic · Air conditioning · CarPlay"), seats: 5, driver: ["avec", "sans"], price: 50000, unit: "jour", image: toyotaRav4, alt: L("Toyota RAV4 blanc", "White Toyota RAV4"), contain: true, page: true, ...DETAILS["toyota-rav4"] },
  { id: "toyota-prado", title: L("Toyota Land Cruiser Prado"), area: "Cotonou", type: "4x4", details: L("7 places · Climatisation · Longs trajets", "7 seats · Air conditioning · Long journeys"), seats: 7, driver: ["avec"], price: 75000, unit: "jour", image: toyotaPrado, alt: L("Toyota Land Cruiser Prado blanc", "White Toyota Land Cruiser Prado") },
  { id: "mercedes-classe-e", title: L("Mercedes-Benz Classe E", "Mercedes-Benz E-Class"), area: "Cotonou", type: "berline", details: L("Intérieur cuir · Avec chauffeur", "Leather interior · With driver"), seats: 4, driver: ["avec"], price: 90000, unit: "jour", image: mercedesClasseE, alt: L("Mercedes Classe E noire", "Black Mercedes E-Class") },
  { id: "hyundai-tucson", title: L("Hyundai Tucson"), area: "Cotonou", type: "suv", details: L("Boîte auto · Climatisation · Essence", "Automatic · Air conditioning · Petrol"), seats: 5, driver: ["avec", "sans"], price: 50000, unit: "jour", image: hyundaiTucson, alt: L("Hyundai Tucson gris", "Grey Hyundai Tucson") },
  { id: "peugeot-3008", title: L("Peugeot 3008"), area: "Cotonou", type: "suv", details: L("Boîte auto · Climatisation · Essence", "Automatic · Air conditioning · Petrol"), seats: 5, driver: ["avec", "sans"], price: 55000, unit: "jour", image: peugeot3008, alt: L("Peugeot 3008 bleu sur la route", "Blue Peugeot 3008 on the road") },
  { id: "toyota-corolla", title: L("Toyota Corolla"), area: "Cotonou", type: "berline", details: L("Boîte auto · Climatisation · Économique", "Automatic · Air conditioning · Economical"), seats: 5, driver: ["avec", "sans"], price: 35000, unit: "jour", image: toyotaCorolla, alt: L("Toyota Corolla blanche garée au bord de la mer", "White Toyota Corolla parked by the sea"), example: true },
  { id: "toyota-camry", title: L("Toyota Camry"), area: "Cotonou", type: "berline", details: L("Boîte auto · Climatisation · Confort", "Automatic · Air conditioning · Comfort"), seats: 5, driver: ["avec", "sans"], price: 45000, unit: "jour", image: toyotaCamry, alt: L("Toyota Camry grise", "Grey Toyota Camry"), example: true },
  { id: "toyota-hilux", title: L("Toyota Hilux"), area: "Cotonou", type: "4x4", details: L("Double cabine · Pistes et chantiers", "Double cab · Tracks and sites"), seats: 5, driver: ["avec", "sans"], price: 60000, unit: "jour", image: toyotaHilux, alt: L("Toyota Hilux blanc à double cabine sur une piste", "White double-cab Toyota Hilux on a dirt track"), example: true },
  { id: "toyota-land-cruiser-v8", title: L("Toyota Land Cruiser V8"), area: "Cotonou", type: "4x4", details: L("7 places · Délégations · Longs trajets", "7 seats · Delegations · Long journeys"), seats: 7, driver: ["avec"], price: 100000, unit: "jour", image: toyotaLandCruiser, alt: L("Toyota Land Cruiser V8 gris foncé", "Dark grey Toyota Land Cruiser V8"), example: true },
  { id: "toyota-hiace", title: L("Toyota Hiace"), area: "Cotonou", type: "minibus", details: L("14 places · Groupes et transferts", "14 seats · Groups and transfers"), seats: 14, driver: ["avec"], price: 85000, unit: "jour", image: toyotaHiace, alt: L("Minibus Toyota Hiace gris argent", "Silver Toyota Hiace minibus"), example: true },
].filter((item) => SHOW_EXAMPLES || !item.example);

editable("catalogue", { logements: LODGINGS, vehicules: VEHICLES });

/** Quartiers des logements affichés, pour le filtre. */
export const lodgingAreas = () => [...new Set(LODGINGS.map((l) => l.area))].sort();

/** Produit qui a sa page détaillée : { item, kind }. Masqué ou supprimé : la page n'est plus proposée. */
export function productPage(id) {
  const named = (item) => item.page && item.id === id;
  const lodging = LODGINGS.find(named);
  if (lodging) return { item: lodging, kind: "logement" };
  const vehicle = VEHICLES.find(named);
  return vehicle ? { item: vehicle, kind: "vehicule" } : null;
}

/** Adresse de la page détaillée d'un produit, ou null : la carte ouvre alors le formulaire. */
export const productPath = (item, kind) => (item.page ? `/conciergerie/${kind === "vehicule" ? "vehicules" : "logements"}/${item.id}` : null);

const fr = {
  meta: {
    title: "Hope Conciergerie · Logements, véhicules et intendance à Cotonou",
    description:
      "Location d'appartements, de villas et de véhicules avec ou sans chauffeur, intendance et démarches à Cotonou.",
  },
  breadcrumb: { services: "Nos services", page: "Hope Conciergerie", lodgings: "Logements", vehicles: "Véhicules" },
  hero: {
    eyebrow: "Hope Conciergerie",
    title: "Logement, voiture, accueil :",
    highlight: "votre séjour organisé.",
    text: "Appartements, villas, véhicules avec ou sans chauffeur et accueil à l'aéroport : une seule équipe à Cotonou.",
    cta: "Voir les logements",
    whatsapp: "Écrire sur WhatsApp",
    whatsappMessage: "je souhaite des informations sur Hope Conciergerie (logement, véhicule ou conciergerie)",
    alt: "Villa blanche avec piscine et jardin à Cotonou",
    trust: ["Logements meublés", "Avec ou sans chauffeur", "Accueil à l'aéroport", "Groupe HOPE"],
  },
  search: {
    label: "Que cherchez-vous ?",
    tabs: { logement: "Logements", vehicule: "Véhicules" },
    lodgingType: "Type de logement",
    allTypes: "Tous les types",
    area: "Quartier",
    allAreas: "Tous les quartiers",
    guests: "Voyageurs",
    any: "Indifférent",
    category: "Catégorie",
    allCategories: "Toutes les catégories",
    driver: "Chauffeur",
    results: (n) => `Voir ${n > 1 ? `les ${n} résultats` : n === 1 ? "le résultat" : "les résultats"}`,
    reset: "Réinitialiser",
  },
  lodgings: {
    eyebrow: "Logements",
    title: "Appartements",
    highlight: "et villas.",
    text: "Des logements meublés à Cotonou, pour un court ou un long séjour.",
    all: "Tous",
    label: "logements",
  },
  vehicles: {
    eyebrow: "Véhicules",
    title: "Véhicules avec ou",
    highlight: "sans chauffeur.",
    text: "SUV, berlines, 4x4 et minibus, à la journée ou pour toute la durée de votre séjour.",
    all: "Toutes",
    label: "véhicules",
  },
  grid: {
    empty: "Aucun résultat pour ces critères.",
    reset: "Réinitialiser les filtres",
    more: (label, n) => `Voir tous les ${label} (${n})`,
    less: (label) => `Afficher moins de ${label}`,
  },
  card: {
    guests: (n) => `${n} voyageurs`,
    seats: (n) => `${n} places`,
    both: "Avec ou sans chauffeur",
    with: "Avec chauffeur",
    without: "Sans chauffeur",
    see: "Voir la fiche",
    book: "Réserver",
    example: "Exemple",
  },
  services: {
    eyebrow: "Conciergerie",
    title: "Nos services",
    highlight: "de conciergerie.",
    text: "Pour les particuliers comme pour les entreprises.",
    items: [
      { icon: "ConciergeBell", title: "Intendance", text: "Gestion de votre logement et de votre quotidien, pour les particuliers comme pour les entreprises." },
      { icon: "FileText", title: "Démarches", text: "Assistance personnelle et gestion de vos démarches et demandes." },
      { icon: "Route", title: "Coordination", text: "Organisation et coordination de prestations : accueil, transport, services à domicile." },
    ],
    cta: "Demander un service de conciergerie",
  },
  arrival: {
    eyebrow: "Pack arrivée",
    title: "Vous arrivez",
    highlight: "au Bénin ?",
    text: "Logement, véhicule avec chauffeur et accueil à l'aéroport, réunis dans une seule demande.",
    items: ["Chauffeur à la sortie de l'aéroport", "Logement prêt à votre arrivée", "Carte SIM locale", "Courses de première nécessité"],
    cta: "Composer mon séjour",
  },
  steps: {
    eyebrow: "Comment ça marche",
    title: "Votre séjour préparé",
    highlight: "avant votre arrivée.",
    items: [
      { icon: "KeyRound", title: "Vous choisissez", text: "Logement, véhicule avec ou sans chauffeur, options d'accueil." },
      { icon: "PhoneCall", title: "Nous confirmons", text: "Notre équipe à Cotonou vérifie la disponibilité avec vous." },
      { icon: "FileText", title: "Vous validez", text: "Un devis clair, que vous validez avant toute réservation." },
      { icon: "Luggage", title: "Nous vous accueillons", text: "Remise des clés et véhicule prêt à votre arrivée." },
    ],
  },
  form: {
    eyebrow: "Réservation",
    title: "Exprimez votre besoin",
    text: "Sans paiement en ligne : notre équipe vous recontacte pour confirmer la disponibilité.",
    need: "Besoin",
    tabs: { logement: "Logement", vehicule: "Véhicule", conciergerie: "Service de conciergerie" },
    tabsShort: { conciergerie: "Conciergerie" }, // libellé court sur mobile
    specifics: { logement: "Votre logement", vehicule: "Votre véhicule", conciergerie: "Votre service" },
    fields: {
      lodgingType: { label: "Type de logement", options: ["Villa", "Appartement meublé", "Duplex exécutif", "Résidence avec piscine"] },
      people: { label: "Nombre de personnes", options: ["1 à 2 personnes", "3 à 4 personnes", "5 à 8 personnes", "Plus de 8 personnes"] },
      district: { label: "Quartier souhaité", options: ["Haie Vive", "Fidjrossè", "Les Cocotiers", "Ganhi", "Cadjèhoun", "Autre"] },
      vehicleType: { label: "Catégorie de véhicule", options: ["Berline", "SUV", "4x4 (Land Cruiser Prado)", "Minibus"] },
      driver: { label: "Option chauffeur", options: ["Avec chauffeur", "Sans chauffeur"] },
      pickup: { label: "Lieu de prise en charge", options: ["Aéroport de Cotonou", "Résidence ou hôtel", "Autre"] },
      service: { label: "Prestation principale", options: ["Accueil à l'aéroport", "Intendance et gestion de résidence", "Chef cuisinier à domicile", "Démarches et assistance", "Pack complet"] },
      profile: { label: "Profil", options: ["Particulier / diaspora", "Entreprise ou délégation", "Touriste"] },
      name: "Nom complet",
      phone: "Numéro WhatsApp (avec indicatif)",
      email: "Adresse e-mail",
      dates: "Dates souhaitées (arrivée et fin)",
      datesPlaceholder: "ex. du 12 au 26 janvier 2027",
      message: "Message et besoins particuliers",
      messagePlaceholder: "Précisez vos attentes : quartier, modèle de véhicule, accueil…",
      interested: (choice) => `Je suis intéressé(e) par : ${choice}.`,
    },
    submit: "Envoyer ma demande",
    note: "Réponse de l'équipe par WhatsApp ou par e-mail.",
    mailTitle: (tab) => `je souhaite faire une demande Hope Conciergerie (${tab})`,
    success: { title: "Demande bien transmise", text: "Notre équipe vous recontacte pour confirmer la disponibilité." },
  },
  faq: {
    eyebrow: "Questions fréquentes",
    title: "Vos questions",
    highlight: "sur la Conciergerie.",
    items: [
      { q: "Comment se passe le paiement, notamment depuis l'étranger ?", a: "Aucun paiement n'est demandé sur le site. Une fois votre demande confirmée, notre équipe vous envoie un lien de paiement sécurisé (carte bancaire ou Mobile Money). Modalités à confirmer." },
      { q: "Les logements disposent-ils d'un groupe électrogène et de la fibre ?", a: "Chaque fiche précise les équipements du logement (connexion internet, solution de secours électrique…). Posez-nous la question pour un bien précis." },
      { q: "Puis-je réserver un chauffeur pour des déplacements hors de Cotonou ?", a: "Oui. Nos chauffeurs couvrent l'ensemble du territoire béninois (Porto-Novo, Ouidah, Abomey, Parakou…)." },
      { q: "Proposez-vous des factures conformes pour les entreprises et les ONG ?", a: "Oui, Hope Multiservices délivre des factures normalisées avec IFU pour vos notes de frais et vos missions." },
      { q: "Que se passe-t-il si mon vol a du retard ?", a: "Nous suivons votre numéro de vol. Votre chauffeur et votre concierge vous attendent sans frais supplémentaires, quelle que soit l'heure d'atterrissage." },
    ],
  },
};

const en = {
  meta: {
    title: "Hope Conciergerie · Homes, vehicles and household management in Cotonou",
    description:
      "Apartments, villas and vehicles to rent with or without a driver, household management and errands in Cotonou.",
  },
  breadcrumb: { services: "Our services", page: "Hope Conciergerie", lodgings: "Homes", vehicles: "Vehicles" },
  hero: {
    eyebrow: "Hope Conciergerie",
    title: "Home, car, welcome:",
    highlight: "your stay, organised.",
    text: "Apartments, villas, vehicles with or without a driver and airport welcome: one team in Cotonou.",
    cta: "See our homes",
    whatsapp: "Chat on WhatsApp",
    whatsappMessage: "I would like some information about Hope Conciergerie (home, vehicle or concierge service)",
    alt: "White villa with pool and garden in Cotonou",
    trust: ["Furnished homes", "With or without a driver", "Airport welcome", "HOPE Group"],
  },
  search: {
    label: "What are you looking for?",
    tabs: { logement: "Homes", vehicule: "Vehicles" },
    lodgingType: "Type of home",
    allTypes: "All types",
    area: "Neighbourhood",
    allAreas: "All neighbourhoods",
    guests: "Guests",
    any: "Any",
    category: "Category",
    allCategories: "All categories",
    driver: "Driver",
    results: (n) => (n === 1 ? "See the result" : `See ${n} results`),
    reset: "Reset",
  },
  lodgings: {
    eyebrow: "Homes",
    title: "Apartments",
    highlight: "and villas.",
    text: "Furnished homes in Cotonou, for short or long stays.",
    all: "All",
    label: "homes",
  },
  vehicles: {
    eyebrow: "Vehicles",
    title: "Vehicles with or",
    highlight: "without a driver.",
    text: "SUVs, saloons, 4x4s and minibuses, by the day or for your whole stay.",
    all: "All",
    label: "vehicles",
  },
  grid: {
    empty: "No results for these criteria.",
    reset: "Reset filters",
    more: (label, n) => `See all ${label} (${n})`,
    less: (label) => `Show fewer ${label}`,
  },
  card: {
    guests: (n) => `${n} guests`,
    seats: (n) => `${n} seats`,
    both: "With or without a driver",
    with: "With driver",
    without: "Self-drive",
    see: "View details",
    book: "Book",
    example: "Example",
  },
  services: {
    eyebrow: "Concierge",
    title: "Our concierge",
    highlight: "services.",
    text: "For individuals and businesses alike.",
    items: [
      { icon: "ConciergeBell", title: "Household management", text: "Looking after your home and your daily life, for individuals and businesses." },
      { icon: "FileText", title: "Errands and paperwork", text: "Personal assistance and handling of your errands and requests." },
      { icon: "Route", title: "Coordination", text: "Organising and coordinating services: welcome, transport, home services." },
    ],
    cta: "Request a concierge service",
  },
  arrival: {
    eyebrow: "Arrival pack",
    title: "Arriving",
    highlight: "in Benin?",
    text: "A home, a car with driver and an airport welcome, all in one request.",
    items: ["Driver waiting at the airport", "Home ready when you arrive", "Local SIM card", "Essential groceries"],
    cta: "Plan my stay",
  },
  steps: {
    eyebrow: "How it works",
    title: "Your stay, ready",
    highlight: "before you land.",
    items: [
      { icon: "KeyRound", title: "You choose", text: "A home, a vehicle with or without a driver, welcome options." },
      { icon: "PhoneCall", title: "We confirm", text: "Our team in Cotonou checks availability with you." },
      { icon: "FileText", title: "You approve", text: "A clear quote, which you approve before any booking." },
      { icon: "Luggage", title: "We welcome you", text: "Keys handed over and vehicle ready when you arrive." },
    ],
  },
  form: {
    eyebrow: "Booking",
    title: "Tell us what you need",
    text: "No online payment: our team contacts you to confirm availability.",
    need: "Need",
    tabs: { logement: "Home", vehicule: "Vehicle", conciergerie: "Concierge service" },
    tabsShort: { conciergerie: "Concierge" },
    specifics: { logement: "Your home", vehicule: "Your vehicle", conciergerie: "Your service" },
    fields: {
      lodgingType: { label: "Type of home", options: ["Villa", "Furnished apartment", "Executive duplex", "Residence with pool"] },
      people: { label: "Number of people", options: ["1–2 people", "3–4 people", "5–8 people", "More than 8 people"] },
      district: { label: "Preferred neighbourhood", options: ["Haie Vive", "Fidjrossè", "Les Cocotiers", "Ganhi", "Cadjèhoun", "Other"] },
      vehicleType: { label: "Vehicle category", options: ["Saloon", "SUV", "4x4 (Land Cruiser Prado)", "Minibus"] },
      driver: { label: "Driver option", options: ["With driver", "Self-drive"] },
      pickup: { label: "Pick-up location", options: ["Cotonou airport", "Residence or hotel", "Other"] },
      service: { label: "Main service", options: ["Airport welcome", "Household and residence management", "Private chef", "Errands and assistance", "Full package"] },
      profile: { label: "Profile", options: ["Individual / diaspora", "Business or delegation", "Tourist"] },
      name: "Full name",
      phone: "WhatsApp number (with country code)",
      email: "Email address",
      dates: "Preferred dates (arrival and end)",
      datesPlaceholder: "e.g. 12 to 26 January 2027",
      message: "Message and special requests",
      messagePlaceholder: "Tell us what you expect: neighbourhood, vehicle model, welcome…",
      interested: (choice) => `I am interested in: ${choice}.`,
    },
    submit: "Send my request",
    note: "Our team replies by WhatsApp or email.",
    mailTitle: (tab) => `I would like to make a Hope Conciergerie request (${tab})`,
    success: { title: "Request sent", text: "Our team will contact you to confirm availability." },
  },
  faq: {
    eyebrow: "Frequently asked questions",
    title: "Your questions",
    highlight: "about our concierge.",
    items: [
      { q: "How does payment work, especially from abroad?", a: "No payment is taken on the website. Once your request is confirmed, our team sends you a secure payment link (bank card or Mobile Money). Terms to be confirmed." },
      { q: "Do the homes have a generator and fibre internet?", a: "Each listing details the home's equipment (internet connection, back-up power…). Ask us about a specific property." },
      { q: "Can I book a driver for trips outside Cotonou?", a: "Yes. Our drivers cover the whole of Benin (Porto-Novo, Ouidah, Abomey, Parakou…)." },
      { q: "Do you issue compliant invoices for businesses and NGOs?", a: "Yes, Hope Multiservices issues standard invoices with a tax ID (IFU) for your expense claims and assignments." },
      { q: "What if my flight is delayed?", a: "We track your flight number. Your driver and concierge wait for you at no extra cost, whatever time you land." },
    ],
  },
};

export const conciergerie = editable("conciergerie", { fr, en });
