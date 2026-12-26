/*
  Fiches détaillées de Hope Conciergerie (modèle commun : components/pages/FichePage.jsx),
  en français et en anglais. Textes repris de la version v3.
  À VALIDER : équipements, conditions (caution, annulation…), distances.
  Galerie : une photo à null n'est pas affichée (PHOTO À FOURNIR, voir le nom de fichier en commentaire).
  Ajouter une fiche : une entrée ici, son chemin dans FICHE_PATHS (content/conciergerie.js)
  et dans FICHES de react-router.config.js (pré-rendu).
*/
import villaDuplex from "~/assets/images/log-villa-duplex-haie-vive.webp";
import toyotaRav4 from "~/assets/images/veh-toyota-rav4.webp";
import rav4Coffre from "~/assets/images/rav4-coffre.webp";
import rav4Interieur from "~/assets/images/rav4-interieur.webp";
import rav4Profil from "~/assets/images/rav4-profil.webp";
import rav4Residence from "~/assets/images/rav4-residence.webp";
import rav4Tableau from "~/assets/images/rav4-tableau-de-bord.webp";
import villaCuisine from "~/assets/images/villa-hv-cuisine.webp";
import villaPiscine from "~/assets/images/villa-hv-piscine.webp";

const villaGallery = [
  { src: villaDuplex, alt: { fr: "Villa duplex blanche avec piscine privée et jardin", en: "White duplex villa with private pool and garden" } },
  { src: villaPiscine, alt: { fr: "Piscine, terrasse en bois et transats sous les palmiers", en: "Pool, wooden deck and sun loungers under palm trees" } },
  { src: villaCuisine, alt: { fr: "Cuisine équipée avec îlot, ouverte sur le séjour", en: "Fitted kitchen with island, open to the living room" } },
  { src: null, alt: { fr: "Grand séjour ouvert sur la terrasse", en: "Large living room opening onto the terrace" } }, // villa-hv-sejour (à fournir)
  { src: null, alt: { fr: "Chambre principale", en: "Main bedroom" } }, // villa-hv-chambre (à fournir)
];

const rav4Gallery = [
  { src: rav4Residence, alt: { fr: "Toyota RAV4 blanc garé devant une résidence Hope", en: "White Toyota RAV4 parked in front of a Hope residence" } },
  { src: rav4Profil, alt: { fr: "Toyota RAV4 de profil dans une rue de Cotonou", en: "Side view of the Toyota RAV4 in a Cotonou street" } },
  { src: rav4Interieur, alt: { fr: "Intérieur cuir et console centrale", en: "Leather interior and centre console" } },
  { src: rav4Tableau, alt: { fr: "Tableau de bord et écran multimédia avec navigation", en: "Dashboard and multimedia screen with navigation" } },
  { src: rav4Coffre, alt: { fr: "Coffre ouvert avec trois valises", en: "Open boot with three suitcases" } },
  { src: toyotaRav4, alt: { fr: "Toyota RAV4 blanc", en: "White Toyota RAV4" }, contain: true },
];

export const FICHES = {
  "villa-duplex-haie-vive": {
    id: "villa-duplex-haie-vive",
    kind: "logement",
    ref: "HC-L012",
    gallery: villaGallery,
    booking: { price: 120000, unit: "nuit", driverChoice: false, options: ["transfer", "cleaning"] },
    fr: {
      category: "Villa",
      title: "Villa duplex avec piscine – Haie Vive",
      subtitle: "Haie Vive, Cotonou",
      meta: "Villa duplex à Haie Vive, Cotonou : équipements, conditions et demande de réservation.",
      facts: [
        { icon: "BedDouble", label: "3 chambres" },
        { icon: "Users", label: "6 voyageurs" },
        { icon: "Bath", label: "3 salles de bain" },
        { icon: "House", label: "250 m²" },
        { icon: "Sparkles", label: "Meublé" },
      ],
      highlightsTitle: "Les atouts du logement",
      highlights: [
        { icon: "Zap", title: "Groupe électrogène et eau chaude continue", text: "Relais automatique sans coupure, stabilisateur de tension et surpresseur avec eau filtrée." },
        { icon: "ShieldCheck", title: "Gardiennage 24 h/24", text: "Poste de garde à l'entrée de la propriété, vigile jour et nuit, clôture électrifiée et vidéophone." },
        { icon: "KeyRound", title: "Accueil personnalisé à votre arrivée", text: "Un concierge Hope sur place pour la remise des clés, l'état des lieux et la présentation des équipements." },
      ],
      description: [
        "Au cœur de la zone résidentielle de la Haie Vive, cette villa contemporaine en duplex allie raffinement et calme. Pensée pour les délégations et les cadres, elle offre des volumes généreux et lumineux, avec de larges baies vitrées ouvrant sur une terrasse ombragée et une piscine privée.",
        "Le rez-de-chaussée comprend une vaste pièce de vie, un espace repas pour 8 personnes et une cuisine indépendante très bien équipée. À l'étage, trois chambres décorées dans un style contemporain, rehaussé de touches artisanales béninoises.",
        "Le jardin privé, clos de murs végétalisés, se trouve à quelques minutes à pied de bonnes tables, de supermarchés et des ambassades.",
      ],
      rooms: [
        { icon: "BedDouble", title: "Suite parentale", items: ["1 lit king size (180 × 200)", "Salle de bain attenante", "Dressing et coffre-fort"] },
        { icon: "BedDouble", title: "Chambre exécutive", items: ["1 lit queen size (160 × 200)", "Espace bureau", "Grandes armoires à miroir"] },
        { icon: "BedDouble", title: "Chambre twin", items: ["2 lits simples (90 × 190)", "Idéale pour accompagnants ou enfants", "Rangements intégrés"] },
      ],
      amenitiesTitle: "Équipements",
      amenities: [
        { icon: "Snowflake", label: "Climatisation" },
        { icon: "Wifi", label: "Wi-Fi fibre optique" },
        { icon: "Zap", label: "Groupe électrogène automatique" },
        { icon: "Waves", label: "Piscine privée" },
        { icon: "Car", label: "Garage fermé (2 véhicules)" },
        { icon: "UtensilsCrossed", label: "Cuisine équipée" },
        { icon: "Shirt", label: "Lave-linge" },
        { icon: "Star", label: "Smart TV" },
        { icon: "Sun", label: "Eau chaude continue" },
        { icon: "ShieldCheck", label: "Gardiennage 24 h/24" },
      ],
      location: {
        text: "Haie Vive, Cotonou – à environ 10 min de l'aéroport international Cardinal Bernardin Gantin.",
        note: "L'adresse exacte est transmise dès la validation de votre réservation.",
        pois: [
          { icon: "Plane", label: "Aéroport de Cotonou", detail: "10 min" },
          { icon: "Waves", label: "Plage et boulevard de la Marina", detail: "6 min" },
          { icon: "Briefcase", label: "Supermarché", detail: "3 min" },
        ],
      },
      conditions: [
        { icon: "Clock", title: "Arrivée et départ", text: "Arrivée à partir de 15 h, départ jusqu'à 11 h. Un concierge Hope vous attend sur place à l'heure convenue pour la remise des clés et la présentation de la résidence. Arrivée anticipée ou départ tardif selon disponibilité." },
        { icon: "ShieldCheck", title: "Caution", text: "Une empreinte bancaire de garantie non débitée de 150 000 FCFA (≈ 229 €) est enregistrée à l'arrivée. Elle est libérée sous 24 à 48 h après la restitution des clés et l'état des lieux de départ." },
        { icon: "Repeat", title: "Annulation et remboursement", text: "Annulation sans frais avec remboursement intégral jusqu'à 7 jours avant l'arrivée. Remboursement de 50 % de l'acompte pour toute annulation jusqu'à 48 h avant l'arrivée." },
        { icon: "FileText", title: "Règlement intérieur", text: "Logement non-fumeur à l'intérieur (espace fumeur en terrasse). Animaux non admis. Fêtes et rassemblements bruyants interdits, pour préserver le calme du quartier." },
      ],
      options: { transfer: "Transfert aéroport (aller-retour)", cleaning: "Ménage quotidien Care & Clean" },
      startLabel: "Arrivée",
      endLabel: "Départ",
      similar: "Logements similaires",
      all: "Tous les logements",
    },
    en: {
      category: "Villa",
      title: "Duplex villa with pool – Haie Vive",
      subtitle: "Haie Vive, Cotonou",
      meta: "Duplex villa in Haie Vive, Cotonou: amenities, terms and booking request.",
      facts: [
        { icon: "BedDouble", label: "3 bedrooms" },
        { icon: "Users", label: "6 guests" },
        { icon: "Bath", label: "3 bathrooms" },
        { icon: "House", label: "250 m²" },
        { icon: "Sparkles", label: "Furnished" },
      ],
      highlightsTitle: "Why you'll like it",
      highlights: [
        { icon: "Zap", title: "Generator and constant hot water", text: "Automatic switchover with no power cut, voltage stabiliser and booster pump with filtered water." },
        { icon: "ShieldCheck", title: "24/7 security", text: "Guard post at the entrance, security guard day and night, electric fence and video intercom." },
        { icon: "KeyRound", title: "Personal welcome", text: "A Hope concierge on site to hand over the keys, check the property with you and show you the equipment." },
      ],
      description: [
        "In the heart of the Haie Vive residential area, this contemporary duplex villa combines elegance and calm. Designed for delegations and executives, it offers generous, light-filled spaces, with large bay windows opening onto a shaded terrace and a private pool.",
        "The ground floor has a large living area, a dining space for 8 and a separate, well-equipped kitchen. Upstairs, three bedrooms are decorated in a contemporary style with touches of Beninese craftsmanship.",
        "The private walled garden is a few minutes' walk from good restaurants, supermarkets and embassies.",
      ],
      rooms: [
        { icon: "BedDouble", title: "Master suite", items: ["1 king-size bed (180 × 200)", "En-suite bathroom", "Dressing room and safe"] },
        { icon: "BedDouble", title: "Executive bedroom", items: ["1 queen-size bed (160 × 200)", "Work desk", "Large mirrored wardrobes"] },
        { icon: "BedDouble", title: "Twin bedroom", items: ["2 single beds (90 × 190)", "Ideal for companions or children", "Built-in storage"] },
      ],
      amenitiesTitle: "Amenities",
      amenities: [
        { icon: "Snowflake", label: "Air conditioning" },
        { icon: "Wifi", label: "Fibre Wi-Fi" },
        { icon: "Zap", label: "Automatic generator" },
        { icon: "Waves", label: "Private pool" },
        { icon: "Car", label: "Closed garage (2 cars)" },
        { icon: "UtensilsCrossed", label: "Fitted kitchen" },
        { icon: "Shirt", label: "Washing machine" },
        { icon: "Star", label: "Smart TV" },
        { icon: "Sun", label: "Constant hot water" },
        { icon: "ShieldCheck", label: "24/7 security" },
      ],
      location: {
        text: "Haie Vive, Cotonou – about 10 min from Cardinal Bernardin Gantin International Airport.",
        note: "The exact address is sent once your booking is confirmed.",
        pois: [
          { icon: "Plane", label: "Cotonou airport", detail: "10 min" },
          { icon: "Waves", label: "Beach and Marina boulevard", detail: "6 min" },
          { icon: "Briefcase", label: "Supermarket", detail: "3 min" },
        ],
      },
      conditions: [
        { icon: "Clock", title: "Check-in and check-out", text: "Check-in from 3 pm, check-out by 11 am. A Hope concierge meets you on site at the agreed time to hand over the keys and show you around. Early check-in or late check-out subject to availability." },
        { icon: "ShieldCheck", title: "Deposit", text: "A non-debited card pre-authorisation of 150,000 FCFA (≈ €229) is taken on arrival. It is released within 24 to 48 hours after the keys are returned and the check-out inspection is done." },
        { icon: "Repeat", title: "Cancellation and refund", text: "Free cancellation with a full refund up to 7 days before arrival. 50% of the deposit is refunded for cancellations up to 48 hours before arrival." },
        { icon: "FileText", title: "House rules", text: "No smoking indoors (smoking area on the terrace). No pets. No parties or noisy gatherings, to keep the neighbourhood quiet." },
      ],
      options: { transfer: "Airport transfer (return)", cleaning: "Daily cleaning by Care & Clean" },
      startLabel: "Arrival",
      endLabel: "Departure",
      similar: "Similar homes",
      all: "All homes",
    },
  },

  "toyota-rav4": {
    id: "toyota-rav4",
    kind: "vehicule",
    ref: "HC-V007",
    gallery: rav4Gallery,
    booking: { price: 50000, unit: "jour", driverChoice: true, options: ["child-seat", "second-driver", "delivery", "region"] },
    fr: {
      category: "SUV",
      title: "Toyota RAV4",
      subtitle: "ou véhicule similaire de la même catégorie",
      meta: "Toyota RAV4 en location à Cotonou, avec ou sans chauffeur : options, conditions et demande de réservation.",
      facts: [
        { icon: "Users", label: "5 places" },
        { icon: "Gauge", label: "Boîte automatique" },
        { icon: "Snowflake", label: "Climatisation" },
        { icon: "Fuel", label: "Essence" },
        { icon: "Luggage", label: "3 valises" },
        { icon: "Car", label: "4 portes" },
      ],
      highlightsTitle: "Inclus dans la location",
      highlights: [
        { icon: "BadgeCheck", title: "Assurance tous risques passagers et tiers incluse" },
        { icon: "BadgeCheck", title: "Entretien et désinfection complète avant la remise des clés" },
        { icon: "BadgeCheck", title: "Assistance dépannage 24 h/24 et 7 j/7 partout au Bénin" },
        { icon: "BadgeCheck", title: "200 km par jour inclus, cumulables sur tout le séjour" },
      ],
      requirements: {
        title: "Pièces à fournir",
        items: ["Permis de conduire valide (2 ans d'ancienneté)", "Pièce d'identité ou passeport", "Âge minimum : 21 ans"],
        note: "Avec chauffeur, aucun permis n'est demandé.",
      },
      conditions: [
        { icon: "ShieldCheck", title: "Caution", text: "Une caution de 150 000 FCFA (≈ 229 €) est demandée pour les locations sans chauffeur. Elle est bloquée par pré-autorisation bancaire ou par Mobile Money, sans être débitée, et libérée à la restitution du véhicule après l'état des lieux." },
        { icon: "Fuel", title: "Carburant (plein à plein)", text: "Le véhicule est remis avec le plein et doit être rendu au même niveau. Une station-service partenaire se trouve à 300 mètres de l'aéroport." },
        { icon: "Clock", title: "Retard et prolongation", text: "Une tolérance de 60 minutes est accordée pour la restitution. Toute prolongation doit être signalée au moins 3 heures avant l'échéance." },
        { icon: "Repeat", title: "Annulation et remboursement", text: "Annulation sans frais et remboursement intégral jusqu'à 48 heures avant la prise en charge. En cas de retard de vol attesté, le report se fait sans pénalité." },
        { icon: "MapPin", title: "Zone de circulation", text: "Le véhicule peut circuler sur tout le réseau routier du Bénin. Tout trajet hors du Bénin demande un accord écrit préalable de Hope Conciergerie." },
      ],
      options: { "child-seat": "Siège enfant (ISOFIX)", "second-driver": "Conducteur additionnel", delivery: "Livraison à l'aéroport ou à domicile", region: "Extension hors Cotonou" },
      startLabel: "Prise en charge",
      endLabel: "Restitution",
      similar: "Autres véhicules",
      all: "Tous les véhicules",
    },
    en: {
      category: "SUV",
      title: "Toyota RAV4",
      subtitle: "or similar vehicle in the same category",
      meta: "Toyota RAV4 for rent in Cotonou, with or without a driver: options, terms and booking request.",
      facts: [
        { icon: "Users", label: "5 seats" },
        { icon: "Gauge", label: "Automatic" },
        { icon: "Snowflake", label: "Air conditioning" },
        { icon: "Fuel", label: "Petrol" },
        { icon: "Luggage", label: "3 suitcases" },
        { icon: "Car", label: "4 doors" },
      ],
      highlightsTitle: "Included in the rental",
      highlights: [
        { icon: "BadgeCheck", title: "Comprehensive passenger and third-party insurance included" },
        { icon: "BadgeCheck", title: "Servicing and full disinfection before handover" },
        { icon: "BadgeCheck", title: "24/7 breakdown assistance anywhere in Benin" },
        { icon: "BadgeCheck", title: "200 km per day included, cumulative over your stay" },
      ],
      requirements: {
        title: "Documents required",
        items: ["Valid driving licence (held for 2 years)", "ID card or passport", "Minimum age: 21"],
        note: "With a driver, no licence is needed.",
      },
      conditions: [
        { icon: "ShieldCheck", title: "Deposit", text: "A 150,000 FCFA (≈ €229) deposit is required for self-drive rentals. It is held by card pre-authorisation or Mobile Money, without being debited, and released when the vehicle is returned and inspected." },
        { icon: "Fuel", title: "Fuel (full to full)", text: "The vehicle is handed over with a full tank and must be returned at the same level. A partner petrol station is 300 metres from the airport." },
        { icon: "Clock", title: "Late return and extension", text: "A 60-minute grace period applies on return. Any extension must be requested at least 3 hours before the end of the rental." },
        { icon: "Repeat", title: "Cancellation and refund", text: "Free cancellation and full refund up to 48 hours before pick-up. If your flight is delayed (with proof), the booking is moved without penalty." },
        { icon: "MapPin", title: "Driving area", text: "The vehicle may be driven anywhere on Benin's road network. Any trip outside Benin requires prior written approval from Hope Conciergerie." },
      ],
      options: { "child-seat": "Child seat (ISOFIX)", "second-driver": "Additional driver", delivery: "Delivery to the airport or your home", region: "Travel outside Cotonou" },
      startLabel: "Pick-up",
      endLabel: "Return",
      similar: "Other vehicles",
      all: "All vehicles",
    },
  },
};

/** Libellés communs aux fiches. */
export const ficheLabels = {
  fr: {
    ref: "Réf.",
    about: "À propos",
    readMore: "Lire la suite",
    readLess: "Réduire",
    rooms: "Les chambres",
    location: "Emplacement",
    conditions: "Conditions",
    photo: (n) => `Voir la photo ${n}`,
    booking: {
      listing: "Fiche",
      formula: "Formule",
      withDriver: "Avec chauffeur",
      withoutDriver: "Sans chauffeur",
      options: "Options",
      submit: "Demander cette réservation",
      note: "Sans paiement en ligne · notre équipe confirme la disponibilité.",
      sent: "Merci ! Votre demande a bien été transmise.",
      question: "Une question ? Écrivez-nous",
      questionMessage: (title, ref) => `j'ai une question sur ${title} (réf. ${ref}).`,
      mailTitle: (title, ref) => `je souhaite réserver : ${title} (réf. ${ref})`,
    },
    bar: "Réserver",
    barFrom: "dès",
    notFound: "Cette fiche n'existe pas ou plus.",
    back: "Retour à la Conciergerie",
  },
  en: {
    ref: "Ref.",
    about: "About",
    readMore: "Read more",
    readLess: "Show less",
    rooms: "Bedrooms",
    location: "Location",
    conditions: "Terms",
    photo: (n) => `View photo ${n}`,
    booking: {
      listing: "Listing",
      formula: "Option",
      withDriver: "With driver",
      withoutDriver: "Self-drive",
      options: "Extras",
      submit: "Request this booking",
      note: "No online payment · our team confirms availability.",
      sent: "Thank you! Your request has been sent.",
      question: "A question? Message us",
      questionMessage: (title, ref) => `I have a question about ${title} (ref. ${ref}).`,
      mailTitle: (title, ref) => `I would like to book: ${title} (ref. ${ref})`,
    },
    bar: "Book",
    barFrom: "from",
    notFound: "This listing doesn't exist or is no longer available.",
    back: "Back to Hope Conciergerie",
  },
};
