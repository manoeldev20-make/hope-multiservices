/** Champs d'un événement de la page Tourisme. key : chemin dans l'événement (backend : SaveTourismEvent). */
const MONTHS = ["Janvier", "Février", "Mars", "Avril", "Mai", "Juin", "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"].map((label, i) => ({ value: i + 1, label }));

/** Pictogrammes connus du site (site : app/components/ui/icons.js). */
const ICONS = [["Drum", "Tambour"], ["Music", "Musique"], ["Landmark", "Monument"], ["Palette", "Art"], ["Sprout", "Récolte"], ["Waves", "Mer et lagune"], ["Trees", "Nature"], ["Sun", "Soleil"], ["Star", "Étoile"], ["Sparkles", "Éclat"], ["Ticket", "Billet"], ["Camera", "Photo"], ["ChefHat", "Cuisine"], ["Shirt", "Mode et tenues"], ["Users", "Public"], ["MapPin", "Lieu"], ["Award", "Prix"], ["CalendarDays", "Calendrier"]].map(([value, label]) => ({ value, label }));

export const AMBIANCES = [{ value: "vodun", label: "Traditions : indigo et latérite" }, { value: "ocean", label: "Lagune : bleu et vert d'eau" }, { value: "savane", label: "Savane : vert et ocre" }, { value: "scene", label: "Scène : prune et corail" }];

const text = (key, label, more) => ({ key, label, type: "text", i18n: true, optional: true, ...more });
const long = (key, label, more) => text(key, label, { type: "long", ...more });
const icon = (more) => ({ key: "icon", label: "Pictogramme", type: "select", options: ICONS, ...more });
const photo = (key, label, more) => ({ key, label, type: "image", removable: true, ...more });

export const EVENT_SECTIONS = [
  { label: "Événement", fields: [
    text("name", "Nom", { optional: false }),
    text("place", "Lieu", { optional: false }),
    { key: "start", label: "Premier jour", type: "date", hint: "Laissez vide tant que les dates ne sont pas annoncées." },
    { key: "end", label: "Dernier jour", type: "date", hint: "Vide : l'événement dure un jour." },
    { key: "month", label: "Mois habituel", type: "select", options: MONTHS, when: (e) => !e.start, hint: "Range l'événement dans l'agenda en attendant ses dates." },
    text("period", "Période affichée", { hint: "Ex. « Fin février, début mars ». Sans texte, le site écrit les dates." }),
    long("text", "Présentation courte", { optional: false }),
    photo("image", "Photo dans l'agenda", { hint: "Sans photo, le site affiche un motif et le pictogramme." }),
    icon(),
    { key: "source", label: "Site officiel", type: "url", optional: true },
    { key: "visible", label: "Visible sur le site", type: "bool" },
  ] },
  { label: "Mise à la une", fields: [
    { key: "featured", label: "Cet événement peut habiller la page Tourisme", type: "bool", hint: "Bandeau, couleurs, temps forts et programme prennent alors la place de l'affichage habituel." },
    { key: "lead", label: "Combien de jours avant le début ?", type: "number" },
    { key: "ambiance", label: "Couleurs de la page", type: "select", options: AMBIANCES },
    photo("hero.image", "Photo du bandeau", { hint: "Sans photo, le bandeau reprend celle de l'agenda." }),
    text("hero.badge", "Étiquette au-dessus du titre", { hint: "Sans texte : lieu et période." }),
    text("hero.title", "Titre", { hint: "Sans texte : nom de l'événement." }),
    text("hero.highlight", "Titre, partie en couleur"),
    long("hero.text", "Texte", { hint: "Sans texte : présentation courte." }),
    text("hero.cta", "Bouton"),
    text("hero.message", "Message WhatsApp du bouton", { hint: "Commence après « Bonjour Hope Multiservices, »." }),
    { key: "hero.countdown", label: "Afficher le compte à rebours", type: "bool" },
    text("hero.countdownLabel", "Texte du compte à rebours"),
    text("hero.live", "Texte pendant l'événement"),
    text("hero.alt", "Description de la photo", { hint: "Lue aux personnes qui ne voient pas la photo." }),
  ] },
  { label: "Temps forts", fields: [
    text("highlights.eyebrow", "Petite ligne au-dessus du titre"),
    text("highlights.title", "Titre"),
    text("highlights.highlight", "Titre, partie en couleur"),
    { key: "highlights.items", label: "Temps forts", type: "list", item: "un temps fort", title: "title", photo: "image", hint: "Trois ou quatre donnent le meilleur rendu. Sans temps fort, la section n'apparaît pas.",
      fields: [text("title", "Titre", { optional: false }), long("text", "Texte", { optional: false }), photo("image", "Photo"), icon(), text("tag", "Étiquette sur la photo"), text("place", "Lieu"), text("alt", "Description de la photo")],
      blank: { title: { fr: "", en: "" }, text: { fr: "", en: "" }, image: null, icon: "Star" } },
    text("highlights.link", "Texte du lien vers le site officiel"),
  ] },
  { label: "Programme", fields: [
    { key: "program.days", label: "Jours", type: "list", item: "un jour", title: "date", hint: "Sans jour, la section n'apparaît pas.",
      fields: [
        { key: "date", label: "Date", type: "date" },
        { key: "items", label: "Rendez-vous", type: "list", item: "un rendez-vous", title: "title",
          fields: [{ key: "time", label: "Horaire", type: "text", hint: "Ex. « 18 h » ou « Toute la journée »." }, text("title", "Titre", { optional: false }), text("place", "Lieu"), long("text", "Précisions")],
          blank: { time: "", title: { fr: "", en: "" }, place: { fr: "", en: "" }, text: { fr: "", en: "" } } },
      ],
      blank: { date: "", items: [] } },
    text("program.eyebrow", "Petite ligne au-dessus du titre"),
    text("program.title", "Titre"),
    text("program.highlight", "Titre, partie en couleur"),
    long("program.text", "Texte"),
  ] },
  { label: "Galerie", fields: [
    { key: "gallery", label: "Photos de l'événement", type: "list", hint: "Elles remplacent la galerie de la page quand l'événement est à la une. La première s'affiche en grand.",
      fields: [{ key: "src", label: "Photo", type: "image" }], blank: { src: null } },
  ] },
];

export const blankEvent = () => ({
  name: { fr: "", en: "" }, place: { fr: "", en: "" }, period: { fr: "", en: "" }, text: { fr: "", en: "" },
  visible: true, featured: false, month: new Date().getMonth() + 1, start: null, end: null, lead: 60, source: null, image: null, icon: "Star", ambiance: "vodun",
  hero: { countdown: true }, highlights: { items: [] }, program: { days: [] }, gallery: [],
});
