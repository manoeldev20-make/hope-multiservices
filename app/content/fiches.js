/*
  Pages détaillées de Hope Conciergerie (modèle commun : components/pages/FichePage.jsx),
  en français et en anglais. Textes repris de la version v3.
  À VALIDER : équipements, conditions (caution, annulation…), distances.

  Ces détails sont attachés aux produits du catalogue (content/conciergerie.js). Ce sont des valeurs de départ :
  dans le tableau de bord, les écrans Logements et Véhicules modifient tout le produit, page détaillée comprise.
  Toute information absente (chambres, équipements, conditions…) est simplement masquée.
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
import { editable } from "~/lib/editable";

const L = (fr, en = fr) => ({ fr, en });

/** Page détaillée de départ, par identifiant de produit. */
export const DETAILS = {
  "villa-duplex-haie-vive": {
    ref: "HC-L012",
    pageTitle: L("Villa duplex avec piscine – Haie Vive", "Duplex villa with pool – Haie Vive"),
    subtitle: L("Haie Vive, Cotonou"),
    meta: L("Villa duplex à Haie Vive, Cotonou : équipements, conditions et demande de réservation.", "Duplex villa in Haie Vive, Cotonou: amenities, terms and booking request."),
    photos: [
      { src: villaDuplex, alt: L("Villa duplex blanche avec piscine privée et jardin", "White duplex villa with private pool and garden") },
      { src: villaPiscine, alt: L("Piscine, terrasse en bois et transats sous les palmiers", "Pool, wooden deck and sun loungers under palm trees") },
      { src: villaCuisine, alt: L("Cuisine équipée avec îlot, ouverte sur le séjour", "Fitted kitchen with island, open to the living room") },
    ],
    facts: [
      { icon: "BedDouble", label: L("3 chambres", "3 bedrooms") },
      { icon: "Users", label: L("6 voyageurs", "6 guests") },
      { icon: "Bath", label: L("3 salles de bain", "3 bathrooms") },
      { icon: "House", label: L("250 m²") },
      { icon: "Sparkles", label: L("Meublé", "Furnished") },
    ],
    description: L(
      "Au cœur de la zone résidentielle de la Haie Vive, cette villa contemporaine en duplex allie raffinement et calme. Pensée pour les délégations et les cadres, elle offre des volumes généreux et lumineux, avec de larges baies vitrées ouvrant sur une terrasse ombragée et une piscine privée.\n\nLe rez-de-chaussée comprend une vaste pièce de vie, un espace repas pour 8 personnes et une cuisine indépendante très bien équipée. À l'étage, trois chambres décorées dans un style contemporain, rehaussé de touches artisanales béninoises.\n\nLe jardin privé, clos de murs végétalisés, se trouve à quelques minutes à pied de bonnes tables, de supermarchés et des ambassades.",
      "In the heart of the Haie Vive residential area, this contemporary duplex villa combines elegance and calm. Designed for delegations and executives, it offers generous, light-filled spaces, with large bay windows opening onto a shaded terrace and a private pool.\n\nThe ground floor has a large living area, a dining space for 8 and a separate, well-equipped kitchen. Upstairs, three bedrooms are decorated in a contemporary style with touches of Beninese craftsmanship.\n\nThe private walled garden is a few minutes' walk from good restaurants, supermarkets and embassies.",
    ),
    highlights: [
      { icon: "Zap", title: L("Groupe électrogène et eau chaude continue", "Generator and constant hot water"), text: L("Relais automatique sans coupure, stabilisateur de tension et surpresseur avec eau filtrée.", "Automatic switchover with no power cut, voltage stabiliser and booster pump with filtered water.") },
      { icon: "ShieldCheck", title: L("Gardiennage 24 h/24", "24/7 security"), text: L("Poste de garde à l'entrée de la propriété, vigile jour et nuit, clôture électrifiée et vidéophone.", "Guard post at the entrance, security guard day and night, electric fence and video intercom.") },
      { icon: "KeyRound", title: L("Accueil personnalisé à votre arrivée", "Personal welcome"), text: L("Un concierge Hope sur place pour la remise des clés, l'état des lieux et la présentation des équipements.", "A Hope concierge on site to hand over the keys, check the property with you and show you the equipment.") },
    ],
    rooms: [
      { icon: "BedDouble", title: L("Suite parentale", "Master suite"), items: { fr: ["1 lit king size (180 × 200)","Salle de bain attenante","Dressing et coffre-fort"], en: ["1 king-size bed (180 × 200)","En-suite bathroom","Dressing room and safe"] } },
      { icon: "BedDouble", title: L("Chambre exécutive", "Executive bedroom"), items: { fr: ["1 lit queen size (160 × 200)","Espace bureau","Grandes armoires à miroir"], en: ["1 queen-size bed (160 × 200)","Work desk","Large mirrored wardrobes"] } },
      { icon: "BedDouble", title: L("Chambre twin", "Twin bedroom"), items: { fr: ["2 lits simples (90 × 190)","Idéale pour accompagnants ou enfants","Rangements intégrés"], en: ["2 single beds (90 × 190)","Ideal for companions or children","Built-in storage"] } },
    ],
    amenities: [
      { icon: "Snowflake", label: L("Climatisation", "Air conditioning") },
      { icon: "Wifi", label: L("Wi-Fi fibre optique", "Fibre Wi-Fi") },
      { icon: "Zap", label: L("Groupe électrogène automatique", "Automatic generator") },
      { icon: "Waves", label: L("Piscine privée", "Private pool") },
      { icon: "Car", label: L("Garage fermé (2 véhicules)", "Closed garage (2 cars)") },
      { icon: "UtensilsCrossed", label: L("Cuisine équipée", "Fitted kitchen") },
      { icon: "Shirt", label: L("Lave-linge", "Washing machine") },
      { icon: "Star", label: L("Smart TV") },
      { icon: "Sun", label: L("Eau chaude continue", "Constant hot water") },
      { icon: "ShieldCheck", label: L("Gardiennage 24 h/24", "24/7 security") },
    ],
    location: L("Haie Vive, Cotonou – à environ 10 min de l'aéroport international Cardinal Bernardin Gantin.", "Haie Vive, Cotonou – about 10 min from Cardinal Bernardin Gantin International Airport."),
    locationNote: L("L'adresse exacte est transmise dès la validation de votre réservation.", "The exact address is sent once your booking is confirmed."),
    pois: [
      { icon: "Plane", label: L("Aéroport de Cotonou", "Cotonou airport"), detail: L("10 min") },
      { icon: "Waves", label: L("Plage et boulevard de la Marina", "Beach and Marina boulevard"), detail: L("6 min") },
      { icon: "Briefcase", label: L("Supermarché", "Supermarket"), detail: L("3 min") },
    ],
    conditions: [
      { icon: "Clock", title: L("Arrivée et départ", "Check-in and check-out"), text: L("Arrivée à partir de 15 h, départ jusqu'à 11 h. Un concierge Hope vous attend sur place à l'heure convenue pour la remise des clés et la présentation de la résidence. Arrivée anticipée ou départ tardif selon disponibilité.", "Check-in from 3 pm, check-out by 11 am. A Hope concierge meets you on site at the agreed time to hand over the keys and show you around. Early check-in or late check-out subject to availability.") },
      { icon: "ShieldCheck", title: L("Caution", "Deposit"), text: L("Une empreinte bancaire de garantie non débitée de 150 000 FCFA (≈ 229 €) est enregistrée à l'arrivée. Elle est libérée sous 24 à 48 h après la restitution des clés et l'état des lieux de départ.", "A non-debited card pre-authorisation of 150,000 FCFA (≈ €229) is taken on arrival. It is released within 24 to 48 hours after the keys are returned and the check-out inspection is done.") },
      { icon: "Repeat", title: L("Annulation et remboursement", "Cancellation and refund"), text: L("Annulation sans frais avec remboursement intégral jusqu'à 7 jours avant l'arrivée. Remboursement de 50 % de l'acompte pour toute annulation jusqu'à 48 h avant l'arrivée.", "Free cancellation with a full refund up to 7 days before arrival. 50% of the deposit is refunded for cancellations up to 48 hours before arrival.") },
      { icon: "FileText", title: L("Règlement intérieur", "House rules"), text: L("Logement non-fumeur à l'intérieur (espace fumeur en terrasse). Animaux non admis. Fêtes et rassemblements bruyants interdits, pour préserver le calme du quartier.", "No smoking indoors (smoking area on the terrace). No pets. No parties or noisy gatherings, to keep the neighbourhood quiet.") },
    ],
    options: [
      { id: "transfer", label: L("Transfert aéroport (aller-retour)", "Airport transfer (return)") },
      { id: "cleaning", label: L("Ménage quotidien Care & Clean", "Daily cleaning by Care & Clean") },
    ],
  },

  "toyota-rav4": {
    ref: "HC-V007",
    pageTitle: L("Toyota RAV4"),
    subtitle: L("ou véhicule similaire de la même catégorie", "or similar vehicle in the same category"),
    meta: L("Toyota RAV4 en location à Cotonou, avec ou sans chauffeur : options, conditions et demande de réservation.", "Toyota RAV4 for rent in Cotonou, with or without a driver: options, terms and booking request."),
    photos: [
      { src: rav4Residence, alt: L("Toyota RAV4 blanc garé devant une résidence Hope", "White Toyota RAV4 parked in front of a Hope residence") },
      { src: rav4Profil, alt: L("Toyota RAV4 de profil dans une rue de Cotonou", "Side view of the Toyota RAV4 in a Cotonou street") },
      { src: rav4Interieur, alt: L("Intérieur cuir et console centrale", "Leather interior and centre console") },
      { src: rav4Tableau, alt: L("Tableau de bord et écran multimédia avec navigation", "Dashboard and multimedia screen with navigation") },
      { src: rav4Coffre, alt: L("Coffre ouvert avec trois valises", "Open boot with three suitcases") },
      { src: toyotaRav4, alt: L("Toyota RAV4 blanc", "White Toyota RAV4"), contain: true },
    ],
    facts: [
      { icon: "Users", label: L("5 places", "5 seats") },
      { icon: "Gauge", label: L("Boîte automatique", "Automatic") },
      { icon: "Snowflake", label: L("Climatisation", "Air conditioning") },
      { icon: "Fuel", label: L("Essence", "Petrol") },
      { icon: "Luggage", label: L("3 valises", "3 suitcases") },
      { icon: "Car", label: L("4 portes", "4 doors") },
    ],
    highlights: [
      { icon: "BadgeCheck", title: L("Assurance tous risques passagers et tiers incluse", "Comprehensive passenger and third-party insurance included") },
      { icon: "BadgeCheck", title: L("Entretien et désinfection complète avant la remise des clés", "Servicing and full disinfection before handover") },
      { icon: "BadgeCheck", title: L("Assistance dépannage 24 h/24 et 7 j/7 partout au Bénin", "24/7 breakdown assistance anywhere in Benin") },
      { icon: "BadgeCheck", title: L("200 km par jour inclus, cumulables sur tout le séjour", "200 km per day included, cumulative over your stay") },
    ],
    requirements: { fr: ["Permis de conduire valide (2 ans d'ancienneté)","Pièce d'identité ou passeport","Âge minimum : 21 ans"], en: ["Valid driving licence (held for 2 years)","ID card or passport","Minimum age: 21"] },
    requirementsNote: L("Avec chauffeur, aucun permis n'est demandé.", "With a driver, no licence is needed."),
    conditions: [
      { icon: "ShieldCheck", title: L("Caution", "Deposit"), text: L("Une caution de 150 000 FCFA (≈ 229 €) est demandée pour les locations sans chauffeur. Elle est bloquée par pré-autorisation bancaire ou par Mobile Money, sans être débitée, et libérée à la restitution du véhicule après l'état des lieux.", "A 150,000 FCFA (≈ €229) deposit is required for self-drive rentals. It is held by card pre-authorisation or Mobile Money, without being debited, and released when the vehicle is returned and inspected.") },
      { icon: "Fuel", title: L("Carburant (plein à plein)", "Fuel (full to full)"), text: L("Le véhicule est remis avec le plein et doit être rendu au même niveau. Une station-service partenaire se trouve à 300 mètres de l'aéroport.", "The vehicle is handed over with a full tank and must be returned at the same level. A partner petrol station is 300 metres from the airport.") },
      { icon: "Clock", title: L("Retard et prolongation", "Late return and extension"), text: L("Une tolérance de 60 minutes est accordée pour la restitution. Toute prolongation doit être signalée au moins 3 heures avant l'échéance.", "A 60-minute grace period applies on return. Any extension must be requested at least 3 hours before the end of the rental.") },
      { icon: "Repeat", title: L("Annulation et remboursement", "Cancellation and refund"), text: L("Annulation sans frais et remboursement intégral jusqu'à 48 heures avant la prise en charge. En cas de retard de vol attesté, le report se fait sans pénalité.", "Free cancellation and full refund up to 48 hours before pick-up. If your flight is delayed (with proof), the booking is moved without penalty.") },
      { icon: "MapPin", title: L("Zone de circulation", "Driving area"), text: L("Le véhicule peut circuler sur tout le réseau routier du Bénin. Tout trajet hors du Bénin demande un accord écrit préalable de Hope Conciergerie.", "The vehicle may be driven anywhere on Benin's road network. Any trip outside Benin requires prior written approval from Hope Conciergerie.") },
    ],
    options: [
      { id: "child-seat", label: L("Siège enfant (ISOFIX)", "Child seat (ISOFIX)") },
      { id: "second-driver", label: L("Conducteur additionnel", "Additional driver") },
      { id: "delivery", label: L("Livraison à l'aéroport ou à domicile", "Delivery to the airport or your home") },
      { id: "region", label: L("Extension hors Cotonou", "Travel outside Cotonou") },
    ],
  },
};

/** Titres communs à toutes les pages détaillées, par type de produit. */
export const ficheTitles = editable("fiches", {
  fr: {
    logement: { highlights: "Les atouts du logement", amenities: "Équipements", requirements: "Pièces à fournir", start: "Arrivée", end: "Départ", similar: "Logements similaires", all: "Tous les logements" },
    vehicule: { highlights: "Inclus dans la location", amenities: "Équipements", requirements: "Pièces à fournir", start: "Prise en charge", end: "Restitution", similar: "Autres véhicules", all: "Tous les véhicules" },
  },
  en: {
    logement: { highlights: "Why you'll like it", amenities: "Amenities", requirements: "Documents required", start: "Arrival", end: "Departure", similar: "Similar homes", all: "All homes" },
    vehicule: { highlights: "Included in the rental", amenities: "Features", requirements: "Documents required", start: "Pick-up", end: "Return", similar: "Other vehicles", all: "All vehicles" },
  },
});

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
      questionMessage: (title, ref) => `j'ai une question sur ${title}${ref ? ` (réf. ${ref})` : ""}.`,
      mailTitle: (title, ref) => `je souhaite réserver : ${title}${ref ? ` (réf. ${ref})` : ""}`,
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
      questionMessage: (title, ref) => `I have a question about ${title}${ref ? ` (ref. ${ref})` : ""}.`,
      mailTitle: (title, ref) => `I would like to book: ${title}${ref ? ` (ref. ${ref})` : ""}`,
    },
    bar: "Book",
    barFrom: "from",
    notFound: "This listing doesn't exist or is no longer available.",
    back: "Back to Hope Conciergerie",
  },
};
