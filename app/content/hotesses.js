/*
  Contenu de la page Hope Welcome, « Hôtesses & Services d'accueil » (demande de HOPE Groupe, 26/12/2026),
  en français et en anglais. Les prestations, l'engagement et la phrase de conclusion reprennent
  le texte du client. Pour modifier un texte ou une prestation : c'est ici.
  Photos provisoires libres de droits (Pexels, crédits dans docs/FICHE_REFERENCE.md).
*/
import entreprise from "~/assets/images/hotesses-entreprise.webp";
import evenement from "~/assets/images/hotesses-evenement.webp";
import hero from "~/assets/images/hotesses-hero.webp";
import orientation from "~/assets/images/hotesses-orientation.webp";
import passage from "~/assets/images/hotesses-passage.webp";
import { editable } from "~/lib/editable";

export const hostessImages = { hero, services: { entreprise, evenement, passage, orientation } };

/** Prestations : identifiant (?service=… et formulaire) et pictogramme (noms Lucide). */
export const hostessServices = [
  { id: "entreprise", icon: "Building2" },
  { id: "evenement", icon: "CalendarDays" },
  { id: "passage", icon: "Plane" },
  { id: "orientation", icon: "Compass" },
];

/** Formules : prestation ponctuelle ou permanente (?formule=…). */
export const hostessPlans = [
  { id: "ponctuelle", icon: "Ticket" },
  { id: "permanente", icon: "Repeat" },
];

const fr = {
  meta: {
    title: "Hope Welcome · Hôtesses & Services d'accueil à Cotonou",
    description:
      "Mise à disposition d'hôtesses et d'agents d'accueil qualifiés pour les entreprises, les événements et les lieux recevant du public. Prestations ponctuelles ou permanentes, sur devis.",
  },
  breadcrumb: "Hope Welcome",
  hero: {
    eyebrow: "Hope Multiservices",
    title: "Hope Welcome",
    highlight: "Hôtesses & Services d'accueil",
    text: "Hope Multiservices propose désormais des solutions de mise à disposition d'hôtesses et d'agents d'accueil qualifiés pour accompagner les entreprises, les institutions, les organisateurs d'événements et les établissements recevant du public.",
    cta: "Demander un devis",
    whatsapp: "Écrire sur WhatsApp",
    whatsappMessage: "je souhaite des informations sur Hope Welcome (hôtesses et services d'accueil)",
    alt: "Deux hôtesses d'accueil souriantes, en tailleur, badge autour du cou",
    badge: { title: "Ponctuel ou permanent", text: "Selon vos besoins" },
    trust: ["Profils sélectionnés", "Formés à l'accueil", "Relation client"],
  },
  services: {
    eyebrow: "Nos prestations",
    title: "Un accueil professionnel,",
    highlight: "partout où vous recevez.",
    cta: "Demander un devis",
    items: {
      entreprise: {
        title: "Hôtesses d'accueil en entreprise",
        points: [
          "Accueil et orientation des visiteurs",
          "Gestion de l'accueil physique",
          "Information et accompagnement des clients",
          "Gestion des espaces de réception",
        ],
        alt: "Hôtesse et visiteuse remplissant une fiche au comptoir d'accueil",
      },
      evenement: {
        title: "Hôtesses événementielles",
        points: [
          "Salons professionnels et foires",
          "Conférences, séminaires et forums",
          "Galas, cérémonies et soirées privées",
          "Lancements de produits et événements institutionnels",
          "Accueil et accompagnement des invités VIP",
        ],
        alt: "Femme et homme souriants, badge autour du cou, lors d'une conférence",
      },
      passage: {
        title: "Hôtesses pour points de passage et espaces publics",
        points: [
          "Aéroports et espaces de transit",
          "Hôtels et établissements touristiques",
          "Centres commerciaux et espaces commerciaux",
          "Gares, terminaux et espaces de transport",
          "Points d'information et espaces d'accueil du public",
        ],
        alt: "Hôtesse en manteau camel, badge autour du cou, devant un immeuble moderne",
      },
      orientation: {
        title: "Personnel d'accueil et d'orientation",
        points: [
          "Agents d'accueil",
          "Personnel d'information",
          "Gestion des flux de visiteurs",
          "Orientation et assistance du public",
        ],
        alt: "Agente d'accueil en veste claire consultant une tablette dans un hall",
      },
    },
  },
  commitment: {
    title: "Notre",
    highlight: "engagement",
    text: "Hope Multiservices met à disposition des profils sélectionnés, présentables, dynamiques, professionnels et formés aux exigences de l'accueil et de la relation client.",
    plansText: "Nous proposons des prestations ponctuelles ou permanentes, adaptées aux besoins de chaque client.",
    plans: {
      ponctuelle: { title: "Prestation ponctuelle", text: "Pour un salon, une conférence, une cérémonie ou un lancement de produit." },
      permanente: { title: "Prestation permanente", text: "Pour l'accueil au quotidien d'une entreprise, d'un hôtel ou d'un lieu public." },
    },
    choose: "Demander un devis",
    closing: "Hope Multiservices – Votre partenaire pour un accueil professionnel et une expérience client de qualité.",
  },
  quote: {
    eyebrow: "Devis",
    title: "Demandez votre devis",
    text: "Entreprises, institutions, organisateurs d'événements : décrivez votre besoin, nous vous répondons sous 2 h ouvrées.",
    points: ["Une offre adaptée à votre besoin", "Prestation ponctuelle ou permanente", "Réponse sous 2 h ouvrées"],
    fields: {
      service: "Prestation",
      several: "Plusieurs prestations",
      plan: "Formule",
      company: "Entreprise ou organisation",
      name: "Nom du contact",
      phone: "Téléphone (WhatsApp)",
      phonePlaceholder: "+229 01 00 00 00 00",
      email: "E-mail",
      place: "Lieu de la prestation",
      placePlaceholder: "Ville, salle, site…",
      count: "Nombre de personnes souhaité",
      start: "Date de début",
      end: "Date de fin",
      message: "Précisions",
      messagePlaceholder: "Horaires, langues parlées, tenue souhaitée…",
    },
    plans: { ponctuelle: "Ponctuelle", permanente: "Permanente" },
    errors: { service: "Choisissez une prestation.", end: "La date de fin doit suivre la date de début." },
    submit: "Envoyer ma demande",
    mailTitle: "je souhaite un devis Hope Welcome (hôtesses et services d'accueil)",
    success: { title: "Demande bien reçue", text: "Nous vous répondons sous 2 h ouvrées." },
  },
  more: [
    { icon: "Gem", title: "Un accueil VIP sur mesure ?", text: "Hope Signature organise l'accueil de vos délégations et invités de marque.", cta: "Découvrir Hope Signature", to: "/signature" },
    { icon: "Briefcase", title: "Vous êtes hôtesse ou agent d'accueil ?", text: "Envoyez-nous votre candidature.", cta: "Nous rejoindre", to: "/nous-rejoindre#candidature" },
  ],
};

const en = {
  meta: {
    title: "Hope Welcome · Hostess & Reception Services in Cotonou",
    description:
      "Qualified hostesses and reception staff for businesses, events and places open to the public. One-off or permanent services, on request.",
  },
  breadcrumb: "Hope Welcome",
  hero: {
    eyebrow: "Hope Multiservices",
    title: "Hope Welcome",
    highlight: "Hostess & Reception Services",
    text: "Hope Multiservices now provides qualified hostesses and reception staff to support businesses, institutions, event organisers and venues open to the public.",
    cta: "Request a quote",
    whatsapp: "Chat on WhatsApp",
    whatsappMessage: "I would like some information about Hope Welcome (hostess and reception services)",
    alt: "Two smiling hostesses in tailored jackets, wearing name badges",
    badge: { title: "One-off or permanent", text: "According to your needs" },
    trust: ["Selected profiles", "Trained in reception", "Customer relations"],
  },
  services: {
    eyebrow: "Our services",
    title: "A professional welcome,",
    highlight: "wherever you receive guests.",
    cta: "Request a quote",
    items: {
      entreprise: {
        title: "Corporate hostesses",
        points: [
          "Welcoming and directing visitors",
          "Front desk management",
          "Informing and assisting customers",
          "Managing reception areas",
        ],
        alt: "Hostess and visitor filling in a form at the reception desk",
      },
      evenement: {
        title: "Event hostesses",
        points: [
          "Trade shows and fairs",
          "Conferences, seminars and forums",
          "Galas, ceremonies and private parties",
          "Product launches and institutional events",
          "Welcoming and escorting VIP guests",
        ],
        alt: "Smiling woman and man wearing badges at a conference",
      },
      passage: {
        title: "Hostesses for transit points and public spaces",
        points: [
          "Airports and transit areas",
          "Hotels and tourist establishments",
          "Shopping centres and retail spaces",
          "Stations, terminals and transport hubs",
          "Information points and public reception areas",
        ],
        alt: "Hostess in a camel coat, wearing a name badge, outside a modern building",
      },
      orientation: {
        title: "Reception and guidance staff",
        points: [
          "Reception agents",
          "Information staff",
          "Visitor flow management",
          "Guidance and assistance for the public",
        ],
        alt: "Reception agent in a light jacket checking a tablet in a lobby",
      },
    },
  },
  commitment: {
    title: "Our",
    highlight: "commitment",
    text: "Hope Multiservices provides selected, well-presented, dynamic and professional staff, trained to meet the demands of reception work and customer relations.",
    plansText: "We offer one-off or permanent services, tailored to each client's needs.",
    plans: {
      ponctuelle: { title: "One-off service", text: "For a trade show, a conference, a ceremony or a product launch." },
      permanente: { title: "Permanent service", text: "For the day-to-day reception of a business, a hotel or a public place." },
    },
    choose: "Request a quote",
    closing: "Hope Multiservices – Your partner for a professional welcome and a quality customer experience.",
  },
  quote: {
    eyebrow: "Quote",
    title: "Request your quote",
    text: "Businesses, institutions, event organisers: describe your needs and we reply within 2 business hours.",
    points: ["An offer tailored to your needs", "One-off or permanent service", "Reply within 2 business hours"],
    fields: {
      service: "Service",
      several: "Several services",
      plan: "Type of service",
      company: "Company or organisation",
      name: "Contact name",
      phone: "Phone (WhatsApp)",
      phonePlaceholder: "+229 01 00 00 00 00",
      email: "Email",
      place: "Location",
      placePlaceholder: "City, venue, site…",
      count: "Number of staff needed",
      start: "Start date",
      end: "End date",
      message: "Details",
      messagePlaceholder: "Working hours, languages spoken, dress code…",
    },
    plans: { ponctuelle: "One-off", permanente: "Permanent" },
    errors: { service: "Choose a service.", end: "The end date must be after the start date." },
    submit: "Send my request",
    mailTitle: "I would like a Hope Welcome quote (hostess and reception services)",
    success: { title: "Request received", text: "We reply within 2 business hours." },
  },
  more: [
    { icon: "Gem", title: "A bespoke VIP welcome?", text: "Hope Signature organises the welcome of your delegations and distinguished guests.", cta: "Discover Hope Signature", to: "/signature" },
    { icon: "Briefcase", title: "Are you a hostess or a reception agent?", text: "Send us your application.", cta: "Join us", to: "/nous-rejoindre#candidature" },
  ],
};

export const hotesses = editable("hope-welcome", { fr, en });
