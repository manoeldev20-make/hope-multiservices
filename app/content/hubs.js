/*
  Pages d'orientation reprises de la version v3 : « Nos services », « Demander un devis »,
  pages d'attente (« Bientôt disponible ») et page introuvable. Français et anglais.
*/
import careClean from "~/assets/images/hero-care-clean-960.webp";
import conciergerie from "~/assets/images/log-villa-duplex-haie-vive.webp";
import signature from "~/assets/images/hero-signature-960.webp";
import wavigo from "~/assets/images/hero-wavigo-960.webp";
import hotesses from "~/assets/images/hotesses-960.webp";
import offices from "~/assets/images/b2b-concierge.webp";

export const hubImages = { "care-clean": careClean, conciergerie, signature, "hotesses-accueil": hotesses, wavigo, offices };

/** Cadrage des photos dont le sujet n'est pas au centre. */
export const hubPositions = { "hotesses-accueil": "center 14%" };

const fr = {
  services: {
    meta: {
      title: "Nos services · Hope Multiservices",
      description: "Hope Care & Clean, Hope Conciergerie, Hope Signature, Hope Welcome et notre partenaire Wavigo : un seul interlocuteur pour tous vos besoins.",
    },
    eyebrow: "Nos services",
    title: "Un seul interlocuteur",
    highlight: "pour tous vos besoins.",
    text: "Du quotidien à l'exceptionnel : quatre marques Hope Multiservices et notre partenaire nautique Wavigo.",
    discover: "Découvrir",
    brands: {
      "care-clean": {
        points: ["Ménage à domicile", "Garde d'enfants et aide à domicile", "Cuisine à domicile", "Bureaux, industrie, après chantier"],
        links: [{ label: "Demander un devis", to: "/care-clean#devis" }],
      },
      conciergerie: {
        points: ["Intendance et assistance personnelle", "Démarches et coordination de prestations", "Appartements et villas", "Véhicules avec ou sans chauffeur"],
        links: [
          { label: "Logements", to: "/conciergerie#logements" },
          { label: "Véhicules", to: "/conciergerie#vehicules" },
        ],
      },
      signature: {
        points: ["Conciergerie privée", "Majordome et gouvernante", "Accueil de délégations et de VIP", "Événements privés sur mesure"],
        links: [{ label: "Demande confidentielle", to: "/contact?service=signature#formulaire" }],
      },
      "hotesses-accueil": {
        points: ["Hôtesses d'accueil en entreprise", "Hôtesses événementielles", "Points de passage et espaces publics", "Personnel d'accueil et d'orientation"],
        links: [{ label: "Demander un devis", to: "/hotesses-accueil#devis" }],
      },
    },
    wavigo: {
      eyebrow: "Partenaire",
      title: "Le Bénin se raconte",
      highlight: "au fil de l'eau.",
      text: "Pirogues et activités nautiques à Ganvié, sur le lac Nokoué, à Grand-Popo et Ouidah.",
      cta: "Explorer les expériences",
    },
    business: { title: "Vous êtes une entreprise ?", text: "Entretien des locaux, conciergerie d'entreprise, location longue durée : une offre dédiée.", cta: "Voir l'offre Entreprises" },
  },
  quote: {
    meta: {
      title: "Demander un devis · Hope Multiservices",
      description: "Choisissez votre service : le bon formulaire de devis s'ouvre, déjà pré-rempli. Réponse sous 2 h ouvrées.",
    },
    breadcrumb: "Demander un devis",
    eyebrow: "Devis gratuit",
    title: "De quoi avez-vous",
    highlight: "besoin ?",
    text: "Choisissez votre service : le bon formulaire s'ouvre, déjà pré-rempli. Réponse sous 2 h ouvrées.",
    groups: [
      {
        id: "care-clean",
        brand: "Hope Care & Clean",
        choices: [
          { icon: "Sparkles", title: "Ménage et entretien", to: "/care-clean?service=menage#devis" },
          { icon: "Baby", title: "Garde d'enfants, aide à domicile", to: "/care-clean?service=garde-enfants#devis" },
          { icon: "ChefHat", title: "Cuisine à domicile", to: "/care-clean?service=cuisine#devis" },
          { icon: "Building2", title: "Bureaux, industrie, chantier", to: "/care-clean?service=bureaux#devis" },
        ],
      },
      {
        id: "conciergerie",
        brand: "Hope Conciergerie",
        choices: [
          { icon: "House", title: "Logement", to: "/conciergerie?type=logement#reservation" },
          { icon: "Car", title: "Véhicule, avec ou sans chauffeur", to: "/conciergerie?type=vehicule#reservation" },
          { icon: "ConciergeBell", title: "Conciergerie et démarches", to: "/conciergerie?type=conciergerie#reservation" },
          { icon: "Compass", title: "Guide local au Bénin", to: "/tourisme/reserver-un-guide" },
        ],
      },
      {
        id: "signature",
        brand: "Hope Signature · Entreprises",
        alsoFor: ["entreprises"],
        choices: [
          { icon: "Gem", title: "Demande confidentielle Signature", to: "/contact?service=signature#formulaire" },
          { icon: "Briefcase", title: "Offre entreprise", to: "/entreprises#devis-entreprise" },
        ],
      },
      {
        id: "hotesses-accueil",
        brand: "Hope Welcome · Hôtesses et accueil",
        choices: [
          { icon: "Building2", title: "Hôtesses en entreprise", to: "/hotesses-accueil?service=entreprise#devis" },
          { icon: "CalendarDays", title: "Hôtesses événementielles", to: "/hotesses-accueil?service=evenement#devis" },
          { icon: "Plane", title: "Points de passage, espaces publics", to: "/hotesses-accueil?service=passage#devis" },
          { icon: "Compass", title: "Personnel d'accueil et d'orientation", to: "/hotesses-accueil?service=orientation#devis" },
        ],
      },
    ],
    wavigo: { title: "Pirogue, activité nautique", text: "Sur la plateforme partenaire Wavigo ↗" },
    other: "Un autre besoin ?",
    whatsappMessage: "je souhaite un devis.",
  },
  soon: {
    badge: "Bientôt disponible",
    pages: {
      "/faq": {
        eyebrow: "FAQ",
        title: "Questions fréquentes",
        text: "La FAQ générale, regroupée par marque, arrive bientôt. Les réponses existent déjà sur chaque page :",
        links: [
          { label: "FAQ Hope Care & Clean", to: "/care-clean#faq", icon: "Sparkles" },
          { label: "FAQ Hope Conciergerie", to: "/conciergerie#faq", icon: "ConciergeBell" },
          { label: "Hope Signature", to: "/signature", icon: "Gem" },
          { label: "Tourisme : avant de partir", to: "/tourisme#faq", icon: "Drum" },
          { label: "Recrutement", to: "/nous-rejoindre#candidature", icon: "Briefcase" },
        ],
      },
      "/mentions-legales": {
        eyebrow: "Informations légales",
        title: "Mentions légales",
        text: "Les mentions légales seront publiées ici (textes fournis par HOPE Groupe).",
        links: [{ label: "Nous contacter", to: "/contact", icon: "MessageSquareText" }],
      },
      "/cgv": {
        eyebrow: "Informations légales",
        title: "Conditions générales de vente",
        text: "Les conditions générales de vente seront publiées ici (textes fournis par HOPE Groupe).",
        links: [{ label: "Nous contacter", to: "/contact", icon: "MessageSquareText" }],
      },
      "/confidentialite": {
        eyebrow: "Informations légales",
        title: "Politique de confidentialité",
        text: "La politique de confidentialité sera publiée ici (texte fourni par HOPE Groupe). Vos informations ne sont utilisées que pour répondre à vos demandes.",
        links: [{ label: "Nous contacter", to: "/contact", icon: "MessageSquareText" }],
      },
    },
    whatsapp: "Écrire sur WhatsApp",
    home: "Retour à l'accueil",
  },
  notFound: {
    title: "Cette page n'existe pas (ou plus).",
    text: "Le lien est peut-être ancien. Voici les pages principales du site :",
    home: "Retour à l'accueil",
  },
};

const en = {
  services: {
    meta: {
      title: "Our services · Hope Multiservices",
      description: "Hope Care & Clean, Hope Conciergerie, Hope Signature, Hope Welcome and our partner Wavigo: one contact for all your needs.",
    },
    eyebrow: "Our services",
    title: "One contact",
    highlight: "for all your needs.",
    text: "From everyday to exceptional: four Hope Multiservices brands and our water-activities partner Wavigo.",
    discover: "Discover",
    brands: {
      "care-clean": {
        points: ["Home cleaning", "Childcare and home help", "Home cooking", "Offices, industrial, post-construction"],
        links: [{ label: "Request a quote", to: "/care-clean#devis" }],
      },
      conciergerie: {
        points: ["Household management and personal assistance", "Errands and service coordination", "Apartments and villas", "Vehicles with or without a driver"],
        links: [
          { label: "Homes", to: "/conciergerie#logements" },
          { label: "Vehicles", to: "/conciergerie#vehicules" },
        ],
      },
      signature: {
        points: ["Private concierge", "Butler and housekeeper", "Welcoming delegations and VIPs", "Bespoke private events"],
        links: [{ label: "Confidential request", to: "/contact?service=signature#formulaire" }],
      },
      "hotesses-accueil": {
        points: ["Corporate hostesses", "Event hostesses", "Transit points and public spaces", "Reception and guidance staff"],
        links: [{ label: "Request a quote", to: "/hotesses-accueil#devis" }],
      },
    },
    wavigo: {
      eyebrow: "Partner",
      title: "Benin's story,",
      highlight: "told on the water.",
      text: "Pirogues and water activities in Ganvié, on Lake Nokoué, in Grand-Popo and Ouidah.",
      cta: "Explore the experiences",
    },
    business: { title: "Are you a business?", text: "Office cleaning, corporate concierge, long-term rental: a dedicated offer.", cta: "See our business offer" },
  },
  quote: {
    meta: {
      title: "Request a quote · Hope Multiservices",
      description: "Choose your service: the right quote form opens, already filled in. Reply within 2 business hours.",
    },
    breadcrumb: "Request a quote",
    eyebrow: "Free quote",
    title: "What do you",
    highlight: "need?",
    text: "Choose your service: the right form opens, already filled in. Reply within 2 business hours.",
    groups: [
      {
        id: "care-clean",
        brand: "Hope Care & Clean",
        choices: [
          { icon: "Sparkles", title: "Cleaning and upkeep", to: "/care-clean?service=menage#devis" },
          { icon: "Baby", title: "Childcare, home help", to: "/care-clean?service=garde-enfants#devis" },
          { icon: "ChefHat", title: "Home cooking", to: "/care-clean?service=cuisine#devis" },
          { icon: "Building2", title: "Offices, industrial, building sites", to: "/care-clean?service=bureaux#devis" },
        ],
      },
      {
        id: "conciergerie",
        brand: "Hope Conciergerie",
        choices: [
          { icon: "House", title: "Accommodation", to: "/conciergerie?type=logement#reservation" },
          { icon: "Car", title: "Vehicle, with or without a driver", to: "/conciergerie?type=vehicule#reservation" },
          { icon: "ConciergeBell", title: "Concierge and errands", to: "/conciergerie?type=conciergerie#reservation" },
          { icon: "Compass", title: "Local guide in Benin", to: "/tourisme/reserver-un-guide" },
        ],
      },
      {
        id: "signature",
        brand: "Hope Signature · Businesses",
        alsoFor: ["entreprises"],
        choices: [
          { icon: "Gem", title: "Confidential Signature request", to: "/contact?service=signature#formulaire" },
          { icon: "Briefcase", title: "Business offer", to: "/entreprises#devis-entreprise" },
        ],
      },
      {
        id: "hotesses-accueil",
        brand: "Hope Welcome · Hostesses and reception",
        choices: [
          { icon: "Building2", title: "Corporate hostesses", to: "/hotesses-accueil?service=entreprise#devis" },
          { icon: "CalendarDays", title: "Event hostesses", to: "/hotesses-accueil?service=evenement#devis" },
          { icon: "Plane", title: "Transit points, public spaces", to: "/hotesses-accueil?service=passage#devis" },
          { icon: "Compass", title: "Reception and guidance staff", to: "/hotesses-accueil?service=orientation#devis" },
        ],
      },
    ],
    wavigo: { title: "Pirogues, water activities", text: "On our partner platform Wavigo ↗" },
    other: "Something else?",
    whatsappMessage: "I would like a quote.",
  },
  soon: {
    badge: "Coming soon",
    pages: {
      "/faq": {
        eyebrow: "FAQ",
        title: "Frequently asked questions",
        text: "The general FAQ, organised by brand, is coming soon. Answers are already on each page:",
        links: [
          { label: "Hope Care & Clean FAQ", to: "/care-clean#faq", icon: "Sparkles" },
          { label: "Hope Conciergerie FAQ", to: "/conciergerie#faq", icon: "ConciergeBell" },
          { label: "Hope Signature", to: "/signature", icon: "Gem" },
          { label: "Tourism: before you go", to: "/tourisme#faq", icon: "Drum" },
          { label: "Careers", to: "/nous-rejoindre#candidature", icon: "Briefcase" },
        ],
      },
      "/mentions-legales": {
        eyebrow: "Legal information",
        title: "Legal notice",
        text: "The legal notice will be published here (texts provided by HOPE Group).",
        links: [{ label: "Contact us", to: "/contact", icon: "MessageSquareText" }],
      },
      "/cgv": {
        eyebrow: "Legal information",
        title: "Terms of sale",
        text: "The general terms of sale will be published here (texts provided by HOPE Group).",
        links: [{ label: "Contact us", to: "/contact", icon: "MessageSquareText" }],
      },
      "/confidentialite": {
        eyebrow: "Legal information",
        title: "Privacy policy",
        text: "The privacy policy will be published here (text provided by HOPE Group). Your information is only used to answer your requests.",
        links: [{ label: "Contact us", to: "/contact", icon: "MessageSquareText" }],
      },
    },
    whatsapp: "Chat on WhatsApp",
    home: "Back to home",
  },
  notFound: {
    title: "This page doesn't exist (any more).",
    text: "The link may be out of date. Here are the main pages of the site:",
    home: "Back to home",
  },
};

export const hubs = { fr, en };
