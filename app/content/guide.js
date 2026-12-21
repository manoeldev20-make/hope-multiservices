/*
  « Réserver un guide local » · Vodun Days 2027 (sous-page de /vodun-days), repris de la version v3.
  Pas de paiement en ligne : la demande part par WhatsApp (ou par l'API si site.apiBaseUrl est renseignée).
  À VALIDER : distances, conseil Hope Conciergerie, tarif.
  Les profils de guides de v3 restent masqués (photos et identités à fournir).
*/
import abomey from "~/assets/images/lieu-abomey.webp";
import grandPopo from "~/assets/images/lieu-grand-popo.webp";
import portoNovo from "~/assets/images/lieu-porto-novo-mosquee.webp";
import tanougou from "~/assets/images/lieu-tanougou.webp";
import possotome from "~/assets/images/lieu-possotome.webp";
import amazone from "~/assets/images/vodun/amazone.webp";
import egungunBeach from "~/assets/images/vodun/egungun-beach.webp";
import ganvie from "~/assets/images/vodun/ganvie.webp";

/** Lieux : identifiant, photo (null = « Photo à venir »), distance depuis Ouidah. */
export const GUIDE_PLACES = [
  { id: "ouidah", image: egungunBeach, distance: "0 km" },
  { id: "ganvie", image: ganvie, distance: "38 km" },
  { id: "abomey", image: abomey, distance: "110 km" },
  { id: "grandpopo", image: grandPopo, distance: "45 km" },
  { id: "portonovo", image: portoNovo, distance: "75 km" },
  { id: "cotonou", image: amazone, distance: "40 km" },
  { id: "possotome", image: possotome, distance: "60 km" },
  { id: "pendjari", image: tanougou, distance: "580 km" },
];

/** Jours des Vodun Days (janvier 2027) ; le 1er janvier 2027 est un vendredi. */
export const VODUN_DAYS = [2, 3, 4, 5, 6, 7, 8, 9];
export const JANUARY_OFFSET = 4; // lundi 28 → jeudi 31 décembre avant le vendredi 1er janvier

const fr = {
  meta: {
    title: "Réserver un guide local · Vodun Days 2027 · Hope Multiservices",
    description:
      "Réservez un guide local pour les Vodun Days 2027 : durée, date, lieux à visiter (Ouidah, Ganvié, Abomey…) et langue. Sans paiement en ligne.",
  },
  breadcrumb: { vodun: "Vodun Days 2027", page: "Réserver un guide" },
  header: {
    eyebrow: "Vodun Days 2027 · Ouidah",
    title: "Réservez un",
    highlight: "guide local.",
    text: "Une demi-journée minimum. Choisissez la date et les lieux : votre guide vous accompagne dans le respect des lieux et des traditions.",
  },
  steps: ["Durée", "Dates", "Lieux", "Contact"],
  duration: {
    title: "Choisissez la durée",
    note: "Pas d'option à l'heure",
    options: {
      "demi-journee": { label: "Demi-journée", time: "Environ 4 h", hint: "Ouidah et alentours", summary: "Demi-journée (environ 4 h)" },
      journee: { label: "Journée", time: "Environ 8 h", hint: "Immersion complète", summary: "Journée entière (environ 8 h)" },
      "multi-jours": { label: "2 jours ou plus", time: "Circuit et festival", hint: "Grand tour du Bénin", summary: "2 jours ou plus" },
    },
    slotLabel: "Créneau de la demi-journée :",
    slots: { matin: "Matin (8 h 30 – 12 h 30)", aprem: "Après-midi (14 h – 18 h)" },
    fullDay: "Journée complète (9 h – 17 h 30)",
    multi: "Circuit sur mesure de plusieurs jours",
  },
  date: {
    title: "Dates de visite · janvier 2027",
    hint: "Touchez une ou plusieurs dates ; touchez à nouveau pour en retirer une.",
    required: "Choisissez au moins une date pour votre visite.",
    note: "Période Vodun Days",
    month: "Janvier 2027",
    legend: "2 au 9 janvier : Vodun Days",
    weekdays: ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"],
    chosen: "Choisi",
  },
  places: {
    title: "Lieux à visiter",
    counter: (n) => `${n} sélectionné${n > 1 ? "s" : ""}`,
    text: "Choisissez les étapes souhaitées. Les distances sont calculées depuis le village du festival, à Ouidah.",
    items: {
      ouidah: { name: "Ouidah", full: "Ouidah (cœur du festival)", text: "Route de l'Esclave, Porte du Non-Retour", tag: "Cœur des Vodun Days", alt: "Costume Egungun sur la plage de Ouidah" },
      ganvie: { name: "Ganvié et lac Nokoué", full: "Ganvié et lac Nokoué", text: "Cité lacustre, marché flottant", tag: "Pirogue avec Wavigo", alt: "Piroguier entre les maisons sur pilotis de Ganvié" },
      abomey: { name: "Abomey", full: "Abomey (palais royaux, UNESCO)", text: "Palais royaux du Danxomè, UNESCO", tag: "Histoire royale", alt: "Entrée décorée des palais royaux d'Abomey" },
      grandpopo: { name: "Grand-Popo", full: "Grand-Popo et Bouche du Roy", text: "Plages, mangroves de la Bouche du Roy", tag: "Estuaire et détente", alt: "Plage de Grand-Popo sous les palmiers" },
      portonovo: { name: "Porto-Novo", full: "Porto-Novo (capitale historique)", text: "Musée Honmè, architecture afro-brésilienne", tag: "Musées et royauté", alt: "Grande mosquée de Porto-Novo, façade afro-brésilienne" },
      cotonou: { name: "Cotonou", full: "Cotonou (Dantokpa et galeries)", text: "Marché Dantokpa, statue de l'Amazone, galeries", tag: "Ville et créativité", alt: "Statue de l'Amazone à Cotonou" },
      possotome: { name: "Possotomè", full: "Possotomè (lac Ahémé)", text: "Lac Ahémé, forêt sacrée, traditions", tag: "Écotourisme", alt: "Rive du lac Ahémé à Possotomè" },
      pendjari: { name: "Pendjari et Tata Somba", full: "Pendjari et pays Tata Somba", text: "Monts de l'Atacora, faune du Nord", tag: "Séjour de plusieurs jours", alt: "Cascade de Tanougou, dans l'Atacora" },
    },
    advice: "Conseil Hope Conciergerie : une demi-journée permet de voir 1 à 2 lieux proches (Ouidah, Ganvié). Prévoyez une journée entière pour Abomey ou Porto-Novo.",
    adviceLead: "Conseil",
    custom: "Un autre lieu en tête ?",
    customPlaceholder: "Ex. forêt sacrée de Kpassè, temple des Pythons, Dassa-Zoumè…",
  },
  contact: {
    title: "Vous et votre guide",
    note: "Confidentialité garantie",
    travelers: "Nombre de personnes",
    travelerLabel: (n) => (n === 1 ? "Solo" : n === 2 ? "Couple ou duo" : n <= 5 ? "Famille ou amis" : "Groupe ou délégation"),
    less: "Une personne de moins",
    more: "Une personne de plus",
    language: "Langue du guide",
    languages: ["Français", "English", "Fongbé"],
    driver: "Ajouter un véhicule avec chauffeur",
    driverText: "Service Hope Conciergerie (berline ou 4x4 climatisé)",
    name: "Nom complet",
    phone: "Téléphone (WhatsApp)",
    phoneError: "Précisez l'indicatif du pays (ex. +229 pour le Bénin).",
    email: "Adresse e-mail",
    message: "Message ou souhait particulier",
    messagePlaceholder: "Ex. visite axée sur les couvents et l'artisanat…",
    consent: "J'accepte d'être recontacté(e) par WhatsApp ou par téléphone par l'équipe Hope Conciergerie pour convenir du guide et des détails.",
    submit: "Envoyer ma demande",
    sentTitle: "Demande envoyée",
    sentText: "Nous vous recontactons sur WhatsApp pour vous présenter votre guide et confirmer le récapitulatif.",
  },
  summary: {
    eyebrow: "Récapitulatif",
    title: "Votre demande",
    duration: "Durée",
    dates: (n) => (n > 1 ? `Dates (${n})` : "Date"),
    noDate: "Aucune date choisie",
    vodun: "Période Vodun Days",
    places: "Lieux",
    stops: (n) => `${n} étape${n > 1 ? "s" : ""}`,
    none: "Aucun lieu sélectionné",
    remove: (name) => `Retirer ${name}`,
    special: "lieu à préciser",
    travelers: "Voyageurs",
    people: (n) => `${n} personne${n > 1 ? "s" : ""}`,
    language: "Langue",
    transport: "Transport",
    withDriver: "Véhicule avec chauffeur",
    withoutDriver: "Non inclus (sur place)",
    price: "Tarif",
    priceValue: "Communiqué avec la confirmation",
    noPayment: "Pas de paiement en ligne.",
    noPaymentText: "L'équipe Hope confirme la disponibilité et le tarif sur WhatsApp, selon vos étapes.",
    whatsapp: "Écrire sur WhatsApp",
    whatsappMessage: "je souhaite réserver un guide local pour les Vodun Days 2027.",
  },
  labels: { duration: "Durée", slot: "Créneau", date: "Date(s)", places: "Lieux", people: "Personnes", language: "Langue", driver: "Véhicule avec chauffeur", yes: "Oui", no: "Non", name: "Nom", phone: "WhatsApp", email: "E-mail", wish: "Souhait" },
  waTitle: "je souhaite réserver un guide local pour les Vodun Days 2027",
  bar: {
    label: "Ma demande",
    sub: (d, p) => `${d} date${d > 1 ? "s" : ""} · ${p} lieu${p > 1 ? "x" : ""}`,
  },
  dateLocale: "fr-FR",
};

const en = {
  meta: {
    title: "Book a local guide · Vodun Days 2027 · Hope Multiservices",
    description:
      "Book a local guide for Vodun Days 2027: duration, date, places to visit (Ouidah, Ganvié, Abomey…) and language. No online payment.",
  },
  breadcrumb: { vodun: "Vodun Days 2027", page: "Book a guide" },
  header: {
    eyebrow: "Vodun Days 2027 · Ouidah",
    title: "Book a",
    highlight: "local guide.",
    text: "Half a day minimum. Choose the date and places: your guide accompanies you with respect for the sites and traditions.",
  },
  steps: ["Duration", "Dates", "Places", "Contact"],
  duration: {
    title: "Choose the duration",
    note: "No hourly option",
    options: {
      "demi-journee": { label: "Half day", time: "About 4 h", hint: "Ouidah and surroundings", summary: "Half day (about 4 h)" },
      journee: { label: "Full day", time: "About 8 h", hint: "Full immersion", summary: "Full day (about 8 h)" },
      "multi-jours": { label: "2 days or more", time: "Tour and festival", hint: "Grand tour of Benin", summary: "2 days or more" },
    },
    slotLabel: "Half-day slot:",
    slots: { matin: "Morning (8:30 am – 12:30 pm)", aprem: "Afternoon (2 pm – 6 pm)" },
    fullDay: "Full day (9 am – 5:30 pm)",
    multi: "Tailor-made multi-day tour",
  },
  date: {
    title: "Visit dates · January 2027",
    hint: "Tap one or more dates; tap again to remove one.",
    required: "Choose at least one date for your visit.",
    note: "Vodun Days period",
    month: "January 2027",
    legend: "2–9 January: Vodun Days",
    weekdays: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    chosen: "Chosen",
  },
  places: {
    title: "Places to visit",
    counter: (n) => `${n} selected`,
    text: "Choose the stops you'd like. Distances are from the festival village in Ouidah.",
    items: {
      ouidah: { name: "Ouidah", full: "Ouidah (heart of the festival)", text: "Slave Route, Door of No Return", tag: "Heart of Vodun Days", alt: "Egungun costume on the beach in Ouidah" },
      ganvie: { name: "Ganvié and Lake Nokoué", full: "Ganvié and Lake Nokoué", text: "Lake village, floating market", tag: "Pirogue with Wavigo", alt: "Boatman between the stilt houses of Ganvié" },
      abomey: { name: "Abomey", full: "Abomey (royal palaces, UNESCO)", text: "Royal palaces of Dahomey, UNESCO", tag: "Royal history", alt: "Decorated entrance of the royal palaces of Abomey" },
      grandpopo: { name: "Grand-Popo", full: "Grand-Popo and Bouche du Roy", text: "Beaches, Bouche du Roy mangroves", tag: "Estuary and relaxation", alt: "Grand-Popo beach under palm trees" },
      portonovo: { name: "Porto-Novo", full: "Porto-Novo (historic capital)", text: "Honmè Museum, Afro-Brazilian architecture", tag: "Museums and royalty", alt: "Great Mosque of Porto-Novo, Afro-Brazilian façade" },
      cotonou: { name: "Cotonou", full: "Cotonou (Dantokpa and galleries)", text: "Dantokpa market, Amazon statue, galleries", tag: "City and creativity", alt: "Amazon statue in Cotonou" },
      possotome: { name: "Possotomè", full: "Possotomè (Lake Ahémé)", text: "Lake Ahémé, sacred forest, traditions", tag: "Eco-tourism", alt: "Shore of Lake Ahémé in Possotomè" },
      pendjari: { name: "Pendjari and Tata Somba", full: "Pendjari and Tata Somba country", text: "Atacora mountains, northern wildlife", tag: "Multi-day trip", alt: "Tanougou waterfall in the Atacora" },
    },
    advice: "Hope Conciergerie tip: half a day covers 1 or 2 nearby places (Ouidah, Ganvié). Allow a full day for Abomey or Porto-Novo.",
    adviceLead: "Tip",
    custom: "Another place in mind?",
    customPlaceholder: "E.g. Kpassè sacred forest, Python Temple, Dassa-Zoumè…",
  },
  contact: {
    title: "You and your guide",
    note: "Confidentiality guaranteed",
    travelers: "Number of people",
    travelerLabel: (n) => (n === 1 ? "Solo" : n === 2 ? "Couple or duo" : n <= 5 ? "Family or friends" : "Group or delegation"),
    less: "One person fewer",
    more: "One more person",
    language: "Guide's language",
    languages: ["Français", "English", "Fongbé"],
    driver: "Add a vehicle with driver",
    driverText: "Hope Conciergerie service (air-conditioned saloon or 4x4)",
    name: "Full name",
    phone: "Phone (WhatsApp)",
    phoneError: "Please include the country code (e.g. +229 for Benin).",
    email: "Email address",
    message: "Message or special request",
    messagePlaceholder: "E.g. a visit focused on convents and crafts…",
    consent: "I agree to be contacted by WhatsApp or phone by the Hope Conciergerie team to arrange the guide and details.",
    submit: "Send my request",
    sentTitle: "Request sent",
    sentText: "We'll contact you on WhatsApp to introduce your guide and confirm the details.",
  },
  summary: {
    eyebrow: "Summary",
    title: "Your request",
    duration: "Duration",
    dates: (n) => (n > 1 ? `Dates (${n})` : "Date"),
    noDate: "No date chosen yet",
    vodun: "Vodun Days period",
    places: "Places",
    stops: (n) => `${n} stop${n > 1 ? "s" : ""}`,
    none: "No place selected",
    remove: (name) => `Remove ${name}`,
    special: "to be specified",
    travelers: "Travellers",
    people: (n) => `${n} ${n > 1 ? "people" : "person"}`,
    language: "Language",
    transport: "Transport",
    withDriver: "Vehicle with driver",
    withoutDriver: "Not included (on site)",
    price: "Price",
    priceValue: "Given with the confirmation",
    noPayment: "No online payment.",
    noPaymentText: "The Hope team confirms availability and the price on WhatsApp, based on your stops.",
    whatsapp: "Chat on WhatsApp",
    whatsappMessage: "I would like to book a local guide for Vodun Days 2027.",
  },
  labels: { duration: "Duration", slot: "Slot", date: "Date(s)", places: "Places", people: "People", language: "Language", driver: "Vehicle with driver", yes: "Yes", no: "No", name: "Name", phone: "WhatsApp", email: "Email", wish: "Request" },
  waTitle: "I would like to book a local guide for Vodun Days 2027",
  bar: {
    label: "My request",
    sub: (d, p) => `${d} date${d === 1 ? "" : "s"} · ${p} place${p === 1 ? "" : "s"}`,
  },
  dateLocale: "en-GB",
};

export const guideContent = { fr, en };
