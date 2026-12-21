/*
  Programme officiel des Vodun Days 2027 (Ouidah, 2–9 janvier 2027), repris du document
  « Vodun Days 2027 · Programme officiel » fourni par Manoel le 21/12/2026.
  Toute modification du programme officiel se fait ici, une seule fois pour le français et l'anglais.

  Horaires : [matin, après-midi, soirée] ; null = rien sur ce créneau.
  Un horaire « 16h – 23h » couvre l'après-midi et la soirée : il est mis sur l'après-midi avec `span: true`.
*/

/** Places du festival (le programme change chaque jour). */
const MARO = "maro";
const FORT = "fort";
const NINSOUXWE = "ninsouxwe";
const KPASSE = "kpasse";

const EGUNGUN = { place: MARO, act: "egungun" };
const ZANGBETO = { place: FORT, act: "zangbeto" };
const KPASSE_ACT = { place: KPASSE, act: "kpasse" };

const full = ["10h – 12h30", "16h – 18h30", null];
const pmOnly = [null, "16h – 18h30", null];
const kpasseDay = ["9h – 13h", "15h – 18h", null];
const kpasseLate = ["9h – 13h", "15h – 23h", null];
const fortLate = ["10h – 12h30", "16h – 23h", null];
const night = (time) => [null, null, time];

/**
 * Photo du spectacle de l'Arène, par jour (clé de vodunImages, app/content/vodunDays.js).
 * Pas encore de photo propre à Sakpata (Terre sacrée) ni à Xeviosso (Feu du ciel) : photos d'ambiance en attendant.
 */
export const ARENA_PHOTOS = {
  sunset: { key: "stage", position: "center 22%" }, // scène d'ouverture
  terre: { key: "drummers", position: "center 45%" }, // en attendant une photo Sakpata
  feu: { key: "stadium", position: "75% 40%" }, // en attendant une photo Xeviosso
  gardiens: { key: "hero", position: "center 55%" }, // Zangbéto dans l'arène
  ancetres: { key: "masquerade", position: "center 35%" }, // Egungun
  ceremonie: { key: "ceremony", position: "center 30%" }, // grande cérémonie
  apotheose: { key: "stadium", position: "75% 40%" }, // tribunes pleines
  none: { key: "kpasse", position: "center 30%" }, // 6 janvier, sans spectacle : forêt de Kpassè ouverte jusqu'à 23h
};

/** Programme jour par jour. `arena` : spectacle à l'Arène (null le 6 janvier) ; vip : prix d'une place VIP en FCFA. */
export const PROGRAM_DAYS = [
  {
    day: 2,
    arena: { id: "sunset", time: { fr: "dès 17h30", en: "from 5:30 pm" }, vip: 20000 },
    rows: [
      { ...EGUNGUN, times: full },
      { place: MARO, act: "drums", times: night("21h – 23h") },
      { ...ZANGBETO, times: ["10h – 12h30", "16h – 18h30", "21h – 23h"] },
      { place: NINSOUXWE, act: "dances", times: night("21h – 23h") },
      { ...KPASSE_ACT, times: kpasseDay },
    ],
    dj: "19h – 23h",
  },
  {
    day: 3,
    arena: { id: "terre", time: { fr: "17h30 – 18h30", en: "5:30 – 6:30 pm" }, vip: 10000 },
    rows: [
      { ...EGUNGUN, times: full },
      { ...ZANGBETO, times: fortLate, span: true },
      { ...KPASSE_ACT, times: kpasseDay },
    ],
    dj: "19h – 23h",
  },
  {
    day: 4,
    arena: { id: "feu", time: { fr: "17h30 – 18h30", en: "5:30 – 6:30 pm" }, vip: 10000 },
    rows: [
      { ...EGUNGUN, times: pmOnly },
      { ...ZANGBETO, times: pmOnly },
      { place: FORT, act: "music", times: night("21h – 23h") },
      { ...KPASSE_ACT, times: kpasseDay },
    ],
    dj: "19h – 23h",
  },
  {
    day: 5,
    arena: { id: "gardiens", time: { fr: "17h30 – 19h", en: "5:30 – 7 pm" }, vip: 10000 },
    rows: [
      { ...EGUNGUN, times: pmOnly },
      { ...ZANGBETO, times: pmOnly },
      { place: FORT, act: "music", times: night("21h – 23h") },
      { ...KPASSE_ACT, times: kpasseDay },
    ],
    dj: "19h – 23h",
  },
  {
    day: 6,
    arena: null,
    rows: [
      { ...EGUNGUN, times: pmOnly },
      { ...ZANGBETO, times: pmOnly },
      { place: FORT, act: "music", times: night("21h – 23h") },
      { ...KPASSE_ACT, times: kpasseLate, span: true },
    ],
    dj: "19h – 23h",
  },
  {
    day: 7,
    arena: { id: "ancetres", time: { fr: "19h – 21h", en: "7 – 9 pm" }, vip: 20000 },
    rows: [
      { ...EGUNGUN, times: full },
      { place: MARO, act: "drums", times: night("19h – 23h") },
      { ...ZANGBETO, times: fortLate, span: true },
      { place: NINSOUXWE, act: "dances", times: night("21h – 23h") },
      { ...KPASSE_ACT, times: kpasseLate, span: true },
      { place: "pythons", act: "bourian", times: night("21h – 23h") },
    ],
    dj: "21h – 23h",
  },
  {
    day: 8,
    arena: { id: "ceremonie", time: { fr: "dès 19h", en: "from 7 pm" }, vip: 10000 },
    rows: [
      { ...EGUNGUN, times: full },
      { ...ZANGBETO, times: full },
      { ...KPASSE_ACT, times: kpasseDay },
    ],
    dj: { fr: "dès 22h", en: "from 10 pm" },
  },
  {
    day: 9,
    arena: { id: "apotheose", time: { fr: "dès 16h", en: "from 4 pm" }, vip: 20000 },
    rows: [
      { ...EGUNGUN, times: full },
      { ...ZANGBETO, times: full },
      { place: NINSOUXWE, act: "dances", times: night("21h – 23h") },
      { ...KPASSE_ACT, times: kpasseDay },
    ],
    dj: "19h – 23h",
    closing: true,
  },
];

/** Les 6 lieux ouverts tous les jours, du 2 au 9 janvier. */
export const DAILY_PLACES = ["maro", "fort", "kpasse", "mamidan", "sakpata", "pythons"];

/** Liens officiels. */
export const VIP_SHOP = "https://boutique.vodundays.bj";
export const PYTHON_TEMPLE_PRICE = 2000;

export const programLabels = {
  fr: {
    eyebrow: "Programme officiel",
    title: "Le programme",
    highlight: "jour par jour.",
    text: "Du samedi 2 au samedi 9 janvier 2027 à Ouidah. Choisissez un jour pour voir le spectacle du soir et les animations des places.",
    source: "Programme officiel des Vodun Days 2027, sous réserve de modification par les organisateurs.",
    dayTab: (d) => `${d}`,
    dayOf: (n) => `Jour ${n} sur 8`,
    weekdays: { 2: "Sam.", 3: "Dim.", 4: "Lun.", 5: "Mar.", 6: "Mer.", 7: "Jeu.", 8: "Ven.", 9: "Sam." },
    longDays: { 2: "Samedi 2 janvier", 3: "Dimanche 3 janvier", 4: "Lundi 4 janvier", 5: "Mardi 5 janvier", 6: "Mercredi 6 janvier", 7: "Jeudi 7 janvier", 8: "Vendredi 8 janvier", 9: "Samedi 9 janvier" },
    arena: "Ce soir à l'Arène",
    noArena: "Pas de spectacle à l'Arène ce jour-là : profitez des places, des couvents et du village.",
    freeEntry: "Accès libre",
    vip: (price) => `Place VIP ${price}`,
    vipLink: "Réserver une place VIP",
    places: "Sur les places",
    slots: ["Matin", "Après-midi", "Soirée"],
    untilNight: "jusqu'en soirée",
    village: "Village des festivités",
    villageText: (dj, closing) => `Ouvert dès 10h · ${closing ? "Soirée de clôture, set DJ" : "Set DJ"} ${dj}`,
    daily: {
      title: "Ouverts tous les jours",
      text: "Du 2 au 9 janvier, ces 6 lieux vous accueillent chaque jour. Les animations des places changent selon le jour : voir le programme ci-dessus.",
    },
    access: {
      title: "Accès et tarifs",
      free: "Entrée libre",
      freeText: "Les Vodun Days sont gratuits et ouverts à tous, du 2 au 9 janvier 2027.",
      python: "Temple des Pythons",
      pythonText: (price) => `Seule entrée payante : ${price}. Visite et médiation de 8h à 19h.`,
      vipTitle: "Places VIP à l'Arène",
      vipText: "Les spectacles de l'Arène sont gratuits dans la limite des places disponibles. Pour les vivre au plus près :",
      vipRows: (high, low) => [`${high} : Vodun Sunset, Esprits des ancêtres, Apothéose`, `${low} : Terre sacrée, Feu du ciel, Gardiens de la nuit, Grande cérémonie Vodun`],
    },
    guideCta: "Réserver un guide pour ce jour",
    staysCta: "Organiser mon séjour",
    placesNames: {
      maro: "Place Maro",
      fort: "Esplanade du Fort Français",
      ninsouxwe: "Place Ninsouxwé",
      kpasse: "Forêt sacrée de Kpassè",
      mamidan: "Couvent Mami-Dan de Toligbé",
      sakpata: "Couvent Sakpata de Zoungbodji",
      pythons: "Temple des Pythons",
    },
    acts: {
      egungun: "Animations Vodun : Egungun",
      drums: "Percussions Gbon et Gangan",
      zangbeto: "Animations Vodun : Zangbéto, Wuru, Atara",
      dances: "Danses traditionnelles (Akonhoun, Adja, Agbotchébou…)",
      music: "Animations musicales",
      kpasse: "Animations Vodun : Xeviosso, Hunvè, Kanbada, Koku, Gù",
      bourian: "Animations Bourian",
    },
    dailyPlaces: {
      maro: { what: "Egungun", hours: "Animations l'après-midi, et le matin certains jours" },
      fort: { what: "Zangbéto, Wuru, Atara", hours: "Animations l'après-midi, et le matin certains jours" },
      kpasse: { what: "Xeviosso, Hunvè, Kanbada, Koku, Gù", hours: "9h – 13h et à partir de 15h" },
      mamidan: { what: "Visite et médiation, animations Mami-Dan", hours: "Visite 10h – 18h30 · animations 10h – 12h30 et 16h – 18h30" },
      sakpata: { what: "Visite et médiation, animations Sakpata et Dan", hours: "Visite 10h – 18h30 · animations 10h – 12h30 et 16h – 18h30" },
      pythons: { what: "Visite et médiation (entrée payante)", hours: "8h – 19h" },
    },
    shows: {
      sunset: { title: "Vodun Sunset", text: "Spectacle d'ouverture" },
      terre: { title: "Terre sacrée", text: "Sakpata, Dawetin et Kanbada" },
      feu: { title: "Feu du ciel", text: "Xeviosso" },
      gardiens: { title: "Gardiens de la nuit", text: "Koku, Zangbéto" },
      ancetres: { title: "Esprits des ancêtres", text: "Egungun" },
      ceremonie: { title: "Grande cérémonie Vodun", text: "Suivie du spectacle Les Voix du Patrimoine" },
      apotheose: { title: "Apothéose", text: "Grand spectacle de clôture" },
    },
  },
  en: {
    eyebrow: "Official programme",
    title: "The programme",
    highlight: "day by day.",
    text: "From Saturday 2 to Saturday 9 January 2027 in Ouidah. Pick a day to see the evening show and what's on in the squares.",
    source: "Official Vodun Days 2027 programme, subject to change by the organisers.",
    dayTab: (d) => `${d}`,
    dayOf: (n) => `Day ${n} of 8`,
    weekdays: { 2: "Sat", 3: "Sun", 4: "Mon", 5: "Tue", 6: "Wed", 7: "Thu", 8: "Fri", 9: "Sat" },
    longDays: { 2: "Saturday 2 January", 3: "Sunday 3 January", 4: "Monday 4 January", 5: "Tuesday 5 January", 6: "Wednesday 6 January", 7: "Thursday 7 January", 8: "Friday 8 January", 9: "Saturday 9 January" },
    arena: "Tonight at the Arena",
    noArena: "No show at the Arena that day: enjoy the squares, the convents and the festival village.",
    freeEntry: "Free entry",
    vip: (price) => `VIP seat ${price}`,
    vipLink: "Book a VIP seat",
    places: "In the squares",
    slots: ["Morning", "Afternoon", "Evening"],
    untilNight: "into the evening",
    village: "Festival village",
    villageText: (dj, closing) => `Open from 10 am · ${closing ? "Closing night, DJ set" : "DJ set"} ${dj}`,
    daily: {
      title: "Open every day",
      text: "From 2 to 9 January, these 6 sites welcome you every day. What's on in the squares changes from day to day: see the programme above.",
    },
    access: {
      title: "Access and prices",
      free: "Free entry",
      freeText: "Vodun Days are free and open to all, from 2 to 9 January 2027.",
      python: "Python Temple",
      pythonText: (price) => `The only paid entry: ${price}. Visit and guided mediation from 8 am to 7 pm.`,
      vipTitle: "VIP seats at the Arena",
      vipText: "Arena shows are free, subject to available seats. To enjoy them up close:",
      vipRows: (high, low) => [`${high}: Vodun Sunset, Esprits des ancêtres, Apothéose`, `${low}: Terre sacrée, Feu du ciel, Gardiens de la nuit, Grande cérémonie Vodun`],
    },
    guideCta: "Book a guide for this day",
    staysCta: "Plan my stay",
    placesNames: {
      maro: "Place Maro",
      fort: "French Fort esplanade",
      ninsouxwe: "Place Ninsouxwé",
      kpasse: "Kpassè sacred forest",
      mamidan: "Mami-Dan convent, Toligbé",
      sakpata: "Sakpata convent, Zoungbodji",
      pythons: "Python Temple",
    },
    acts: {
      egungun: "Vodun performances: Egungun",
      drums: "Gbon and Gangan drumming",
      zangbeto: "Vodun performances: Zangbéto, Wuru, Atara",
      dances: "Traditional dances (Akonhoun, Adja, Agbotchébou…)",
      music: "Live music",
      kpasse: "Vodun performances: Xeviosso, Hunvè, Kanbada, Koku, Gù",
      bourian: "Bourian performances",
    },
    dailyPlaces: {
      maro: { what: "Egungun", hours: "Performances in the afternoon, and some mornings" },
      fort: { what: "Zangbéto, Wuru, Atara", hours: "Performances in the afternoon, and some mornings" },
      kpasse: { what: "Xeviosso, Hunvè, Kanbada, Koku, Gù", hours: "9 am – 1 pm and from 3 pm" },
      mamidan: { what: "Visit and mediation, Mami-Dan performances", hours: "Visit 10 am – 6:30 pm · performances 10 am – 12:30 pm and 4 – 6:30 pm" },
      sakpata: { what: "Visit and mediation, Sakpata and Dan performances", hours: "Visit 10 am – 6:30 pm · performances 10 am – 12:30 pm and 4 – 6:30 pm" },
      pythons: { what: "Visit and mediation (paid entry)", hours: "8 am – 7 pm" },
    },
    shows: {
      sunset: { title: "Vodun Sunset", text: "Opening show" },
      terre: { title: "Terre sacrée", text: "Sacred Earth · Sakpata, Dawetin and Kanbada" },
      feu: { title: "Feu du ciel", text: "Fire from the Sky · Xeviosso" },
      gardiens: { title: "Gardiens de la nuit", text: "Guardians of the Night · Koku, Zangbéto" },
      ancetres: { title: "Esprits des ancêtres", text: "Spirits of the Ancestors · Egungun" },
      ceremonie: { title: "Grande cérémonie Vodun", text: "Great Vodun Ceremony, followed by the show Les Voix du Patrimoine" },
      apotheose: { title: "Apothéose", text: "Grand closing show" },
    },
  },
};

/** « 10h – 12h30 » → « 10am–12:30pm » en anglais (compact pour les cases du programme) ; inchangé en français. */
export function formatHours(text, locale) {
  if (!text || locale !== "en") return text;
  return text
    .replace(/(\d{1,2})h(\d{2})?/g, (_, h, m) => {
      const hour = Number(h);
      const suffix = hour >= 12 ? "pm" : "am";
      const h12 = hour % 12 === 0 ? 12 : hour % 12;
      return `${h12}${m ? `:${m}` : ""}${suffix}`;
    })
    .replace(/(\d(?:am|pm)) – (\d)/g, "$1–$2");
}
