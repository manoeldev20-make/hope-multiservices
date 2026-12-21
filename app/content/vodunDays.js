/*
  Contenu de la page Vodun Days 2027 (repris de la version v3), en français et en anglais.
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
import porteNonRetour from "~/assets/images/vodun/porte-non-retour.webp";
import stadium from "~/assets/images/vodun/stadium.webp";
import stage from "~/assets/images/vodun/stage.webp";
import kaba from "~/assets/images/lieu-natitingou-kaba.webp";
import mosquee from "~/assets/images/lieu-porto-novo-mosquee.webp";

export const vodunImages = {
  hero, stadium, drummers, stage, ceremony, masquerade, kpasse,
  highlights: { ceremonie: ceremony, scene: stage, "ouidah-en-fete": masquerade },
  themes: { histoire: porteNonRetour, patrimoines: kpasse, nature: ganvie, art: amazone },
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
    links: { "temps-forts": "Temps forts", "decouvrir-benin": "Découvrir le Bénin", "reserver-guide": "Guide local", agenda: "Agenda", "offres-services": "Nos services", faq: "Avant de partir" },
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
  discover: {
    eyebrow: "Horizons et évasions",
    title: "Le Bénin ne s'arrête pas",
    highlight: "à Ouidah.",
    text: "Prolongez l'expérience au-delà des festivités. Du village lacustre de Ganvié aux palais royaux d'Abomey, Hope Multiservices organise vos itinéraires à travers tout le pays.",
    themes: [
      { id: "histoire", badge: "Histoire et mémoire", title: "Route des captifs et palais royaux", text: "La Porte du Non-Retour à Ouidah, les palais royaux d'Abomey classés à l'UNESCO et la mémoire du royaume du Danxomè.", places: ["Palais d'Abomey", "Route de l'Esclave", "Musées d'histoire"], alt: "Porte du Non-Retour à Ouidah face à l'océan, frise de captifs enchaînés", position: "center 45%" },
      { id: "patrimoines", badge: "Patrimoines et traditions", title: "Forêts sacrées et tata somba", text: "Couvents Vodun, forêt sacrée de Kpassè et maisons fortifiées en terre du pays Batammariba, à Natitingou.", places: ["Forêt de Kpassè", "Couvents", "Atacora"], alt: "Statue de divinité dans la forêt sacrée de Kpassè à Ouidah, au pied d'un grand arbre", position: "center 30%" },
      { id: "nature", badge: "Nature et bord de mer", title: "Ganvié, Bouche du Roy et Grand-Popo", text: "Navigation sur le lac Nokoué dans la « Venise de l'Afrique », mangroves de la Bouche du Roy et plages de Grand-Popo.", places: ["Partenaire Wavigo", "Balades en pirogue", "Écotourisme"], alt: "Piroguier glissant à l'aube entre les maisons sur pilotis de Ganvié", position: "center 42%" },
      { id: "art", badge: "Art, marchés et saveurs", title: "Esplanade de l'Amazone et Ganhi", text: "La statue monumentale de l'Amazone, l'effervescence de Ganhi, les fresques de la ville et la gastronomie béninoise.", places: ["Cotonou contemporain", "Tables d'hôtes", "Galeries d'art"], alt: "Statue monumentale de l'Amazone sur l'esplanade de Cotonou", position: "center 30%" },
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
      { id: "conciergerie", badge: "Hope Conciergerie", title: "Logement et véhicule, clés en main", text: "Appartement, chambre d'hôtel ou villa, avec le véhicule qui va avec, avec ou sans chauffeur. Vous arrivez, tout est prêt.", bullets: ["Appartements, chambres d'hôtel et villas", "Véhicule avec ou sans chauffeur", "Accueil à l'aéroport, navettes et guides locaux", "Aide aux démarches"], cta: "Composer mon séjour", message: "je souhaite composer mon séjour avec Hope Conciergerie pour les Vodun Days 2027", page: "/conciergerie", alt: "Remise de clés lors de la signature d'un contrat de location" },
      { id: "care-clean", badge: "Hope Care & Clean", title: "Maison impeccable, proches bien entourés", text: "Pendant que vous profitez de la fête, nous gardons votre logement impeccable et veillons sur les vôtres, enfants comme parents âgés.", bullets: ["Ménage et remise en état express", "Garde d'enfants à domicile ou à l'hôtel", "Accompagnement des personnes âgées", "Personnel vérifié et formé"], cta: "Demander un devis", message: "je souhaite un devis Hope Care & Clean pour les Vodun Days 2027", page: "/care-clean", alt: "Agente d'entretien souriante avec gants et seau de produits" },
      { id: "signature", badge: "Hope Signature", title: "Accueil sur mesure, en toute discrétion", text: "Délégations, invités de marque, événements privés : un majordome et une équipe dédiée, de l'arrivée au départ.", bullets: ["Accueil de délégations et de VIP", "Majordome et gouvernante", "Événements privés sur mesure", "Demande confidentielle"], cta: "Demander un devis", message: "je souhaite un devis Hope Signature pour les Vodun Days 2027", page: "/signature", alt: "Façade d'un hôtel de standing éclairée au crépuscule" },
      { id: "wavigo", badge: "Wavigo", title: "Embarquez sur les eaux du Bénin", text: "Ganvié, lac Nokoué, Cotonou, Ouidah : réservez une balade en pirogue ou une expérience nautique auprès de partenaires locaux vérifiés.", bullets: ["Balades en pirogue et sorties privées", "Ganvié, lac Nokoué, Ouidah, Grand-Popo", "Partenaires locaux vérifiés", "Réservation sur Wavigo, réponse sous 24 h"], cta: "Réserver sur Wavigo", external: true, alt: "Piroguier glissant à l'aube entre les maisons sur pilotis de Ganvié" },
    ],
  },
  faq: {
    eyebrow: "Guide pratique",
    title: "Avant",
    highlight: "de partir.",
    text: "Tout ce qu'il faut savoir pour préparer votre venue à Ouidah et voyager sereinement.",
    items: [
      { q: "Comment aller de Cotonou à Ouidah ?", a: "Ouidah est à environ 40 km de Cotonou, soit près d'une heure de route selon la circulation pendant le festival. Besoin d'un chauffeur ? Hope Conciergerie assure les allers-retours, à toute heure." },
      { q: "Quel aéroport utiliser ?", a: "L'aéroport international Cardinal Bernardin Gantin de Cotonou (Cadjèhoun), à environ 40 km de Ouidah. Hope Conciergerie organise votre accueil à la sortie et votre transfert direct." },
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
    links: { "temps-forts": "Highlights", "decouvrir-benin": "Discover Benin", "reserver-guide": "Local guide", agenda: "Dates", "offres-services": "Our services", faq: "Before you go" },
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
  discover: {
    eyebrow: "Horizons and getaways",
    title: "Benin doesn't stop",
    highlight: "at Ouidah.",
    text: "Extend the experience beyond the festival. From the lake village of Ganvié to the royal palaces of Abomey, Hope Multiservices plans your trips across the country.",
    themes: [
      { id: "histoire", badge: "History and memory", title: "Slave Route and royal palaces", text: "The Door of No Return in Ouidah, the UNESCO-listed royal palaces of Abomey and the memory of the Kingdom of Dahomey.", places: ["Abomey palaces", "Slave Route", "History museums"], alt: "The Door of No Return in Ouidah facing the ocean, frieze of chained captives", position: "center 45%" },
      { id: "patrimoines", badge: "Heritage and traditions", title: "Sacred forests and tata somba", text: "Vodun convents, the sacred forest of Kpassè and the fortified earthen houses of the Batammariba country, in Natitingou.", places: ["Kpassè forest", "Convents", "Atacora"], alt: "Statue of a deity in the Kpassè sacred forest in Ouidah, at the foot of a large tree", position: "center 30%" },
      { id: "nature", badge: "Nature and seaside", title: "Ganvié, Bouche du Roy and Grand-Popo", text: "Boat trips on Lake Nokoué in the 'Venice of Africa', the Bouche du Roy mangroves and the beaches of Grand-Popo.", places: ["Wavigo partner", "Pirogue trips", "Eco-tourism"], alt: "Boatman gliding at dawn between the stilt houses of Ganvié", position: "center 42%" },
      { id: "art", badge: "Art, markets and flavours", title: "Amazon esplanade and Ganhi", text: "The monumental Amazon statue, the bustle of Ganhi, the city's murals and Beninese cuisine.", places: ["Contemporary Cotonou", "Home dining", "Art galleries"], alt: "Monumental Amazon statue on the Cotonou esplanade", position: "center 30%" },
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
      { id: "conciergerie", badge: "Hope Conciergerie", title: "Home and vehicle, ready to go", text: "Apartment, hotel room or villa, with a vehicle to match, with or without a driver. You arrive, everything is ready.", bullets: ["Apartments, hotel rooms and villas", "Vehicle with or without a driver", "Airport welcome, shuttles and local guides", "Help with paperwork"], cta: "Plan my stay", message: "I would like to plan my Vodun Days 2027 stay with Hope Conciergerie", page: "/conciergerie", alt: "Keys handed over when signing a rental contract" },
      { id: "care-clean", badge: "Hope Care & Clean", title: "A spotless home, loved ones in good hands", text: "While you enjoy the festival, we keep your home spotless and look after your family, children and older relatives alike.", bullets: ["Express cleaning", "Childcare at home or at your hotel", "Senior care", "Vetted, trained staff"], cta: "Request a quote", message: "I would like a Hope Care & Clean quote for Vodun Days 2027", page: "/care-clean", alt: "Smiling cleaner with gloves and a bucket of products" },
      { id: "signature", badge: "Hope Signature", title: "Bespoke, discreet welcome", text: "Delegations, distinguished guests, private events: a butler and a dedicated team, from arrival to departure.", bullets: ["Welcoming delegations and VIPs", "Butler and housekeeper", "Bespoke private events", "Confidential request"], cta: "Request a quote", message: "I would like a Hope Signature quote for Vodun Days 2027", page: "/signature", alt: "Facade of an upscale hotel lit at dusk" },
      { id: "wavigo", badge: "Wavigo", title: "Set off on Benin's waters", text: "Ganvié, Lake Nokoué, Cotonou, Ouidah: book a pirogue trip or a water experience with vetted local partners.", bullets: ["Pirogue trips and private outings", "Ganvié, Lake Nokoué, Ouidah, Grand-Popo", "Vetted local partners", "Book on Wavigo, reply within 24 h"], cta: "Book on Wavigo", external: true, alt: "Boatman gliding at dawn between the stilt houses of Ganvié" },
    ],
  },
  faq: {
    eyebrow: "Practical guide",
    title: "Before",
    highlight: "you go.",
    text: "Everything you need to know to prepare your trip to Ouidah and travel with peace of mind.",
    items: [
      { q: "How do I get from Cotonou to Ouidah?", a: "Ouidah is about 40 km from Cotonou, roughly an hour's drive depending on festival traffic. Need a driver? Hope Conciergerie provides return trips at any time." },
      { q: "Which airport should I use?", a: "Cardinal Bernardin Gantin International Airport in Cotonou (Cadjèhoun), about 40 km from Ouidah. Hope Conciergerie arranges your welcome at arrivals and a direct transfer." },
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
