/*
  Contenu de la page Tourisme (/tourisme) : sections communes (découvrir, guide, galerie, services, FAQ)
  et module de l'événement Vodun Days 2027 (hero, temps forts, programme), en français et en anglais.
  Textes propres à la page Tourisme (hero hors événement, agenda culturel, séjours) : content/tourism.js.
  Les boutons d'action ouvrent WhatsApp avec un message pré-rempli (champ `message`).
  Photos : app/assets/images/vodun.
*/
import amazone from "~/assets/images/vodun/amazone.webp";
import ceremony from "~/assets/images/vodun/ceremony.webp";
import cleaning from "~/assets/images/vodun/cleaning.webp";
import drummers from "~/assets/images/vodun/drummers.webp";
import egungunBeach from "~/assets/images/vodun/egungun-beach.webp";
import fresque from "~/assets/images/vodun/fresque.webp";
import ganvie from "~/assets/images/vodun/ganvie.webp";
import hero from "~/assets/images/vodun/hero.webp";
import hotel from "~/assets/images/vodun/hotel.webp";
import keys from "~/assets/images/vodun/keys.webp";
import kpasse from "~/assets/images/vodun/kpasse.webp";
import masquerade from "~/assets/images/vodun/masquerade.webp";
import stadium from "~/assets/images/vodun/stadium.webp";
import stage from "~/assets/images/vodun/stage.webp";
import abomey from "~/assets/images/lieu-abomey.webp";
import grandPopo from "~/assets/images/lieu-grand-popo.webp";
import kaba from "~/assets/images/lieu-natitingou-kaba.webp";
import mosquee from "~/assets/images/lieu-porto-novo-mosquee.webp";
import possotome from "~/assets/images/lieu-possotome.webp";
import tanougou from "~/assets/images/lieu-tanougou.webp";

export const vodunImages = {
  hero, stadium, drummers, stage, ceremony, masquerade, kpasse, ganvie, amazone, fresque, grandPopo, possotome, tanougou, abomey,
  highlights: { ceremonie: ceremony, scene: stage, "ouidah-en-fete": masquerade },
  gallery: [
    { src: egungunBeach, shape: "tall", position: "center 50%" },
    { src: stadium, shape: "feature", position: "center 50%" },
    { src: mosquee, shape: "tall", position: "center 45%" },
    { src: hero, shape: "feature", position: "center 55%" },
    { src: fresque, shape: "square", position: "center 50%" },
    { src: kaba, shape: "square", position: "center 45%" },
    { src: masquerade, shape: "square", position: "center 38%" },
    { src: ceremony, shape: "square", position: "center 32%" },
  ],
  services: { conciergerie: keys, "care-clean": cleaning, signature: hotel, wavigo: ganvie },
};

/** Dates du festival (heure du Bénin) : compte à rebours et statut de l'agenda. */
export const VODUN_DATES = {
  start: "2027-01-02T00:00:00+01:00",
  end: "2027-01-09T23:59:59+01:00",
};

export const OFFICIAL_SITE = "https://vodundays.bj";
export const WAVIGO_VODUN = "https://wavigo-africa.com/vodun-days";

/** Habillage des cartes d'offres (palette de la page ; Wavigo garde sa charte). */
export const SERVICE_STYLE = {
  conciergerie: "indigo",
  "care-clean": "palm",
  signature: "night",
  wavigo: "wavigo",
};

const fr = {
  meta: {
    title: "Vodun Days 2027 · Votre séjour clé en main · Hope Multiservices",
    description:
      "Vodun Days 2027 à Ouidah, du 2 au 9 janvier : logement, véhicule, accueil, guide et services à domicile avec Hope Multiservices.",
  },
  hero: {
    badge: "4e édition · Ouidah · du 2 au 9 janvier 2027",
    title: "Venez vivre les Vodun Days.",
    highlight: "Hope s'occupe du reste.",
    text: "Logement, véhicule, guide local : réservez dès maintenant votre séjour pour vivre le festival sereinement.",
    alt: "Zangbéto de raphia jaune au centre de l'arène des Vodun Days, tribunes pleines tout autour",
    cta: "J'organise mon séjour",
    whatsapp: "WhatsApp Hope",
    countdown: { label: "Début du festival dans", days: "jours", hours: "heures", minutes: "min", seconds: "s", live: "Les Vodun Days ont commencé : bon festival !" },
  },
  messages: {
    plan: "je souhaite organiser mon séjour pour les Vodun Days 2027",
    info: "je souhaite des informations sur vos offres Vodun Days 2027",
    program: "je souhaite organiser mon séjour pendant les Vodun Days 2027",
  },
  trust: {
    items: [
      { icon: "Users", title: "Un interlocuteur dédié", text: "Logement, véhicule, accueil, ménage : tout passe par une seule équipe." },
      { icon: "Plane", title: "Accueil dès l'aéroport", text: "Transfert direct et accueil prioritaire à votre arrivée à Cotonou." },
      { icon: "ShieldCheck", title: "Personnel vérifié et formé", text: "Des équipes de confiance, pour votre logement comme pour vos proches." },
      { icon: "Compass", title: "Guides locaux", text: "Un guide à vos côtés dès la demi-journée, aux dates et lieux de votre choix." },
    ],
    group: "Filiale de HOPE Groupe",
    partner: "Partenaire",
  },
  subnav: {
    label: "Sur cette page",
    links: { "temps-forts": "Temps forts", "reserver-guide": "Guide local", agenda: "Agenda", "offres-services": "Nos services", faq: "Avant de partir" },
    cta: "Réserver un guide",
  },
  highlights: {
    eyebrow: "Immersion et célébrations",
    title: "Les temps forts",
    highlight: "des Vodun Days.",
    link: "Voir le programme officiel sur vodundays.bj",
    items: [
      { id: "ceremonie", tag: "Cérémonie sacrée", title: "La grande cérémonie Vodun", text: "Un moment solennel, en présence de hauts dignitaires et des gardiens des traditions.", place: "Ouidah sacré", icon: "Landmark", alt: "Danseuse Vodun en tenue bleu ciel bordée de rose, parée de perles", position: "center 30%" },
      { id: "scene", tag: "Spectacles et musique", title: "La scène artistique", text: "Chaque soir à l'Arène, du Vodun Sunset d'ouverture à l'Apothéose de clôture, et des percussions traditionnelles sur les places.", place: "L'Arène, chaque soir", icon: "Music", alt: "Artiste sur scène, turban orange et tenue brodée noire, micro à la main", position: "center 22%" },
      { id: "ouidah-en-fete", tag: "Traditions vivantes", title: "Ouidah en fête", text: "Places historiques animées, sorties des couvents, Zangbétos protecteurs et Egungun ancestraux.", place: "Cœur historique", icon: "Drum", alt: "Egungun géant, grande cape brune et rouge, dansant devant le public", position: "center 40%" },
    ],
  },
  guide: {
    eyebrow: "Guide local",
    title: "Un guide à vos côtés,",
    highlight: "dès la demi-journée.",
    text: "Choisissez votre date et les lieux à visiter. Votre guide vous accompagne dans le respect des lieux et des traditions.",
    chips: ["Demi-journée minimum", "Vous choisissez la date", "Vous choisissez les lieux"],
    cta: "Réserver un guide",
    badge: "Guides locaux",
    alt: "Jeunes tambourinaires en bleu et orange jouant devant les tribunes pleines",
  },
  gallery: {
    eyebrow: "Tourisme au Bénin",
    title: "Le Bénin",
    highlight: "en images.",
    alts: [
      "Costume Egungun à paillettes dressé sur la plage, palmiers en arrière-plan",
      "Homme en tenue blanche devant les tribunes ornées de bannières Vodun Days",
      "Grande mosquée de Porto-Novo, façade afro-brésilienne jaune et ocre",
      "Zangbéto de raphia jaune au centre de l'arène des Vodun Days",
      "Fresque murale colorée : tambourinaires, vendeuse d'ananas et danseurs sur échasses",
      "Monument Kaba à Natitingou, tours rondes de terre ocre",
      "Egungun géant, grande cape brune et rouge, dansant devant le public",
      "Danseuse Vodun en tenue bleu ciel bordée de rose",
    ],
  },
  offers: {
    eyebrow: "Nos services",
    title: "Hope facilite",
    highlight: "votre séjour.",
    text: "Choisissez votre service, nous nous occupons du reste.",
    more: "En savoir plus",
    items: [
      { id: "conciergerie", badge: "Hope Conciergerie", title: "Logement et véhicule, clés en main", text: "Appartement, chambre d'hôtel ou villa, avec le véhicule qui va avec, avec ou sans chauffeur. Vous arrivez, tout est prêt.", bullets: ["Appartements, chambres d'hôtel et villas", "Véhicule avec ou sans chauffeur", "Accueil à l'aéroport, navettes et guides locaux", "Aide aux démarches"], cta: "Composer mon séjour", message: "je souhaite composer mon séjour au Bénin avec Hope Conciergerie", page: "/conciergerie", alt: "Remise de clés lors de la signature d'un contrat de location" },
      { id: "care-clean", badge: "Hope Care & Clean", title: "Maison impeccable, proches bien entourés", text: "Pendant que vous profitez de votre séjour, nous gardons votre logement impeccable et veillons sur les vôtres, enfants comme parents âgés.", bullets: ["Ménage et remise en état express", "Garde d'enfants à domicile ou à l'hôtel", "Accompagnement des personnes âgées", "Personnel vérifié et formé"], cta: "Demander un devis", message: "je souhaite un devis Hope Care & Clean pour mon séjour au Bénin", page: "/care-clean", alt: "Agente d'entretien souriante avec gants et seau de produits" },
      { id: "signature", badge: "Hope Signature", title: "Accueil sur mesure, en toute discrétion", text: "Délégations, invités de marque, événements privés : un majordome et une équipe dédiée, de l'arrivée au départ.", bullets: ["Accueil de délégations et de VIP", "Majordome et gouvernante", "Événements privés sur mesure", "Demande confidentielle"], cta: "Demander un devis", message: "je souhaite un devis Hope Signature pour un séjour au Bénin", page: "/signature", alt: "Façade d'un hôtel de standing éclairée au crépuscule" },
      { id: "wavigo", badge: "Wavigo", title: "Embarquez sur les eaux du Bénin", text: "Ganvié, lac Nokoué, Cotonou, Ouidah : réservez une balade en pirogue ou une expérience nautique auprès de partenaires locaux vérifiés.", bullets: ["Balades en pirogue et sorties privées", "Ganvié, lac Nokoué, Ouidah, Grand-Popo", "Partenaires locaux vérifiés", "Réservation sur Wavigo, réponse sous 24 h"], cta: "Réserver sur Wavigo", external: true, alt: "Piroguier glissant à l'aube entre les maisons sur pilotis de Ganvié" },
    ],
  },
  faq: {
    eyebrow: "Guide pratique",
    title: "Avant",
    highlight: "de partir.",
    text: "Tout ce qu'il faut savoir pour préparer votre venue au Bénin et voyager sereinement.",
    items: [
      { q: "Quand venir au Bénin ?", a: "Toute l'année. La saison sèche, de novembre à mars environ, est la plus agréable pour les circuits ; juillet et août sont la période des vacances d'été et de grandes fêtes traditionnelles (Festival des Masques, fête de l'igname, Gaani)." },
      { q: "Quel aéroport utiliser ?", a: "L'aéroport international Cardinal Bernardin Gantin de Cotonou (Cadjèhoun). Hope Conciergerie organise votre accueil à la sortie et votre transfert direct, vers Cotonou, Ouidah ou ailleurs." },
      { q: "Comment se déplacer ?", a: "Ouidah est à environ 40 km de Cotonou, Grand-Popo à environ 80 km, Abomey à environ 140 km. Hope Conciergerie met à votre disposition un véhicule, avec ou sans chauffeur, pour toute la durée du séjour." },
      { q: "Comment obtenir un visa ?", a: "Le Bénin délivre un e-visa en ligne en quelques minutes : vérifiez les conditions et faites votre demande sur evisa.bj. Notre conciergerie peut aussi vous orienter pour vos formalités." },
      { q: "Comment réserver avec Hope ?", a: "Écrivez-nous sur WhatsApp ou remplissez nos formulaires : un interlocuteur dédié organise votre séjour, du logement au guide." },
    ],
  },
  cta: {
    title: "Nous nous occupons",
    highlight: "de tout.",
    text: "Une question avant de réserver, ou un séjour à organiser de A à Z ? Dites-nous simplement quand vous arrivez.",
    primary: "Organiser mon séjour",
    secondary: "Demander des informations",
  },
};

const en = {
  meta: {
    title: "Vodun Days 2027 · Your stay, taken care of · Hope Multiservices",
    description:
      "Vodun Days 2027 in Ouidah, 2–9 January: accommodation, vehicle, welcome, guide and home services with Hope Multiservices.",
  },
  hero: {
    badge: "4th edition · Ouidah · 2–9 January 2027",
    title: "Come and live Vodun Days.",
    highlight: "Hope takes care of the rest.",
    text: "Home, vehicle, local guide: book your stay now and enjoy the festival with peace of mind.",
    alt: "Yellow raffia Zangbeto in the centre of the Vodun Days arena, packed stands all around",
    cta: "Plan my stay",
    whatsapp: "WhatsApp Hope",
    countdown: { label: "Festival starts in", days: "days", hours: "hours", minutes: "min", seconds: "s", live: "Vodun Days have begun: enjoy the festival!" },
  },
  messages: {
    plan: "I would like to plan my stay for Vodun Days 2027",
    info: "I would like some information about your Vodun Days 2027 offers",
    program: "I would like to plan my stay during Vodun Days 2027",
  },
  trust: {
    items: [
      { icon: "Users", title: "One dedicated contact", text: "Home, vehicle, welcome, cleaning: one team handles everything." },
      { icon: "Plane", title: "Welcome at the airport", text: "Direct transfer and priority welcome when you land in Cotonou." },
      { icon: "ShieldCheck", title: "Vetted, trained staff", text: "Teams you can trust, for your home and your loved ones." },
      { icon: "Compass", title: "Local guides", text: "A guide by your side from half a day, on the dates and at the places you choose." },
    ],
    group: "Part of HOPE Group",
    partner: "Partner",
  },
  subnav: {
    label: "On this page",
    links: { "temps-forts": "Highlights", "reserver-guide": "Local guide", agenda: "Dates", "offres-services": "Our services", faq: "Before you go" },
    cta: "Book a guide",
  },
  highlights: {
    eyebrow: "Immersion and celebrations",
    title: "The highlights",
    highlight: "of Vodun Days.",
    link: "See the official programme on vodundays.bj",
    items: [
      { id: "ceremonie", tag: "Sacred ceremony", title: "The great Vodun ceremony", text: "A solemn moment, attended by high dignitaries and the keepers of tradition.", place: "Sacred Ouidah", icon: "Landmark", alt: "Vodun dancer in sky-blue dress trimmed with pink, adorned with beads", position: "center 30%" },
      { id: "scene", tag: "Shows and music", title: "The arts stage", text: "Every evening at the Arena, from the opening Vodun Sunset to the closing Apotheosis, plus traditional drumming in the squares.", place: "The Arena, every evening", icon: "Music", alt: "Artist on stage in an orange turban and black embroidered outfit, holding a microphone", position: "center 22%" },
      { id: "ouidah-en-fete", tag: "Living traditions", title: "Ouidah celebrates", text: "Lively historic squares, convent processions, protective Zangbetos and ancestral Egungun.", place: "Historic centre", icon: "Drum", alt: "Giant Egungun in a large brown and red cape, dancing in front of the crowd", position: "center 40%" },
    ],
  },
  guide: {
    eyebrow: "Local guide",
    title: "A guide by your side,",
    highlight: "from half a day.",
    text: "Choose your date and the places you want to visit. Your guide accompanies you with respect for the sites and traditions.",
    chips: ["Half a day minimum", "You choose the date", "You choose the places"],
    cta: "Book a guide",
    badge: "Local guides",
    alt: "Young drummers in blue and orange playing in front of packed stands",
  },
  gallery: {
    eyebrow: "Tourism in Benin",
    title: "Benin",
    highlight: "in pictures.",
    alts: [
      "Sequinned Egungun costume standing on the beach, palm trees behind",
      "Man in white in front of stands decorated with Vodun Days banners",
      "Great Mosque of Porto-Novo, yellow and ochre Afro-Brazilian façade",
      "Yellow raffia Zangbeto in the centre of the Vodun Days arena",
      "Colourful street mural: drummers, a pineapple seller and stilt dancers",
      "Kaba monument in Natitingou, round ochre earthen towers",
      "Giant Egungun in a brown and red cape, dancing in front of the crowd",
      "Vodun dancer in sky-blue dress trimmed with pink",
    ],
  },
  offers: {
    eyebrow: "Our services",
    title: "Hope makes",
    highlight: "your stay easy.",
    text: "Choose your service, we take care of the rest.",
    more: "Learn more",
    items: [
      { id: "conciergerie", badge: "Hope Conciergerie", title: "Home and vehicle, ready to go", text: "Apartment, hotel room or villa, with a vehicle to match, with or without a driver. You arrive, everything is ready.", bullets: ["Apartments, hotel rooms and villas", "Vehicle with or without a driver", "Airport welcome, shuttles and local guides", "Help with paperwork"], cta: "Plan my stay", message: "I would like to plan my stay in Benin with Hope Conciergerie", page: "/conciergerie", alt: "Keys handed over when signing a rental contract" },
      { id: "care-clean", badge: "Hope Care & Clean", title: "A spotless home, loved ones in good hands", text: "While you enjoy your stay, we keep your home spotless and look after your family, children and older relatives alike.", bullets: ["Express cleaning", "Childcare at home or at your hotel", "Senior care", "Vetted, trained staff"], cta: "Request a quote", message: "I would like a Hope Care & Clean quote for my stay in Benin", page: "/care-clean", alt: "Smiling cleaner with gloves and a bucket of products" },
      { id: "signature", badge: "Hope Signature", title: "Bespoke, discreet welcome", text: "Delegations, distinguished guests, private events: a butler and a dedicated team, from arrival to departure.", bullets: ["Welcoming delegations and VIPs", "Butler and housekeeper", "Bespoke private events", "Confidential request"], cta: "Request a quote", message: "I would like a Hope Signature quote for a stay in Benin", page: "/signature", alt: "Facade of an upscale hotel lit at dusk" },
      { id: "wavigo", badge: "Wavigo", title: "Set off on Benin's waters", text: "Ganvié, Lake Nokoué, Cotonou, Ouidah: book a pirogue trip or a water experience with vetted local partners.", bullets: ["Pirogue trips and private outings", "Ganvié, Lake Nokoué, Ouidah, Grand-Popo", "Vetted local partners", "Book on Wavigo, reply within 24 h"], cta: "Book on Wavigo", external: true, alt: "Boatman gliding at dawn between the stilt houses of Ganvié" },
    ],
  },
  faq: {
    eyebrow: "Practical guide",
    title: "Before",
    highlight: "you go.",
    text: "Everything you need to know to prepare your trip to Benin and travel with peace of mind.",
    items: [
      { q: "When should I visit Benin?", a: "All year round. The dry season, roughly from November to March, is the most pleasant for touring; July and August are the summer holidays and the time of major traditional festivals (Festival des Masques, Yam Festival, Gaani)." },
      { q: "Which airport should I use?", a: "Cardinal Bernardin Gantin International Airport in Cotonou (Cadjèhoun). Hope Conciergerie arranges your welcome at arrivals and a direct transfer to Cotonou, Ouidah or elsewhere." },
      { q: "How do I get around?", a: "Ouidah is about 40 km from Cotonou, Grand-Popo about 80 km and Abomey about 140 km. Hope Conciergerie provides a vehicle, with or without a driver, for your whole stay." },
      { q: "How do I get a visa?", a: "Benin issues e-visas online in a few minutes: check the requirements and apply on evisa.bj. Our concierge can also guide you through the formalities." },
      { q: "How do I book with Hope?", a: "Message us on WhatsApp or fill in our forms: a dedicated contact organises your stay, from accommodation to your guide." },
    ],
  },
  cta: {
    title: "We take care",
    highlight: "of everything.",
    text: "A question before booking, or a stay to organise from A to Z? Just tell us when you arrive.",
    primary: "Plan my stay",
    secondary: "Ask for information",
  },
};

export const vodunDaysContent = { fr, en };
