/*
  Contenu de la page Hope Care & Clean (repris de la version v3), en français et en anglais.
  Pour modifier un texte, une prestation, une formule ou une question : c'est ici.
  Les photos sont dans app/assets/images ; une prestation sans photo affiche « Photo à venir ».
*/
import chantier from "~/assets/images/care-chantier.webp";
import cuisine from "~/assets/images/care-cuisine.webp";
import gardeEnfants from "~/assets/images/care-garde-enfants.webp";
import hero from "~/assets/images/care-hero.webp";
import industriel from "~/assets/images/care-industriel.webp";
import seniors from "~/assets/images/care-seniors.webp";
import remiseEnEtat from "~/assets/images/about-approach.webp";
import bureaux from "~/assets/images/hero-care-clean-960.webp";
import equipe from "~/assets/images/why-team.webp";
import menage from "~/assets/images/why-field.webp";
import { editable } from "~/lib/editable";

/** Photos de la page (une prestation sans photo affiche « Photo à venir »). */
export const careImages = {
  hero,
  equipe,
  services: {
    menage,
    "garde-enfants": gardeEnfants,
    cuisine,
    seniors,
    bureaux,
    industriel,
    chantier,
    "remise-en-etat": remiseEnEtat,
  },
};

/** Prestations : identifiant, onglet, pictogramme (noms Lucide). */
export const careServices = [
  { id: "menage", group: "maison", icon: "House" },
  { id: "garde-enfants", group: "maison", icon: "Baby" },
  { id: "cuisine", group: "maison", icon: "ChefHat" },
  { id: "seniors", group: "maison", icon: "HeartHandshake" },
  { id: "bureaux", group: "entreprise", icon: "Building2" },
  { id: "industriel", group: "entreprise", icon: "Factory" },
  { id: "chantier", group: "entreprise", icon: "HardHat" },
  { id: "remise-en-etat", group: "entreprise", icon: "Sparkles" },
];

/** Zones couvertes (noms propres : identiques dans les deux langues). */
export const careZones = {
  quartiers: ["Haie Vive", "Cocotiers", "Cadjèhoun", "Ganhi", "Akpakpa", "Fidjrossè"],
  communes: ["Abomey-Calavi"],
};

const fr = {
  meta: {
    title: "Hope Care & Clean · Ménage, garde d'enfants et nettoyage à Cotonou",
    description:
      "Ménage à domicile, garde d'enfants, aide aux seniors, nettoyage de bureaux et de chantiers à Cotonou. Devis gratuit.",
  },
  breadcrumb: "Hope Care & Clean",
  hero: {
    eyebrow: "Hope Care & Clean",
    title: "Un intérieur impeccable,",
    highlight: "l'esprit serein.",
    text: "Des professionnels formés et de confiance pour l'entretien de votre maison et de vos locaux professionnels à Cotonou.",
    cta: "Demander un devis",
    whatsapp: "Écrire sur WhatsApp",
    whatsappMessage: "je souhaite des informations sur vos prestations Hope Care & Clean",
    note: "Devis gratuit · réponse sous 2 h ouvrées",
    alt: "Agente d'entretien souriante en polo bleu, gants et seau de produits, dans une cuisine lumineuse",
    badge: { title: "Réponse sous 2 h ouvrées", text: "Devis gratuit et sur mesure" },
    trust: ["Personnel formé", "Contrat clair", "Assurance complète", "Groupe HOPE"],
  },
  services: {
    eyebrow: "Nos prestations",
    title: "Des prestations",
    highlight: "dédiées.",
    text: "Des interventions calibrées avec rigueur pour les particuliers et les entreprises, à Cotonou et ses environs.",
    tabs: { maison: "Maison & famille", entreprise: "Entreprises & chantiers" },
    freeQuote: "Devis gratuit",
    cta: "Demander un devis",
    items: {
      menage: { title: "Ménage à domicile", text: "Entretien complet, régulier ou ponctuel, de vos pièces de vie.", alt: "Intervenante nettoyant une table dans un intérieur lumineux" },
      "garde-enfants": { title: "Garde d'enfants", text: "Nounous attentionnées et rigoureusement sélectionnées pour vos petits.", alt: "Nounou souriante jouant avec deux enfants autour d'un jeu en bois" },
      cuisine: { title: "Cuisine et aide à domicile", text: "Préparation de repas équilibrés et gestion soignée des tâches du quotidien.", alt: "Cuisinier en tenue préparant des légumes frais" },
      seniors: { title: "Accompagnement des personnes âgées", text: "Présence bienveillante, écoute et aide personnalisée aux seniors.", alt: "Aide à domicile accompagnant une personne âgée avec son déambulateur" },
      bureaux: { title: "Nettoyage de bureaux", text: "Espaces de travail nets et accueillants pour vos collaborateurs et vos clients.", alt: "Agent d'entretien passant l'aspirateur dans un bureau" },
      industriel: { title: "Nettoyage industriel", text: "Protocoles d'hygiène stricts, adaptés aux sites exigeants et aux dépôts.", alt: "Nettoyage à haute pression d'un équipement industriel, en tenue de protection jaune" },
      chantier: { title: "Nettoyage après chantier", text: "Élimination minutieuse des poussières, gravats et résidus de travaux.", alt: "Agent en salopette rouge nettoyant une baie vitrée" },
      "remise-en-etat": { title: "Remise en état", text: "Nettoyage en profondeur avant un emménagement ou la restitution d'un bail.", alt: "Gouvernante préparant un lit dans une chambre remise à neuf" },
    },
    reassurance: {
      title: "Pour vos proches, une sélection rigoureuse",
      text: "Garde d'enfants, aide à domicile, accompagnement des seniors : vous nous confiez des personnes et votre foyer, nous prenons cette responsabilité très au sérieux.",
      bullets: [
        "Intervenants rigoureusement sélectionnés",
        "Vérification des antécédents",
        "Formation aux gestes professionnels",
        "Couverts par notre assurance responsabilité civile",
      ],
    },
  },
  plans: {
    eyebrow: "Nos formules",
    title: "Des formules",
    highlight: "adaptées.",
    text: "De l'intervention unique d'urgence au contrat d'entretien régulier pour les entreprises.",
    items: [
      {
        id: "ponctuel",
        icon: "Zap",
        title: "Ponctuel",
        text: "Pour un besoin immédiat ou occasionnel, sans engagement.",
        bullets: ["Intervention rapide sous 24 h / 48 h", "Devis gratuit sur mesure", "Personnel dédié et équipé"],
        cta: "Choisir la formule ponctuelle",
      },
      {
        id: "abonnement",
        icon: "Repeat",
        title: "Abonnement",
        badge: "Le plus choisi",
        highlighted: true,
        text: "Pour une régularité parfaite et un intérieur toujours soigné.",
        bullets: ["Intervenant attitré et fidèle", "Planning flexible selon vos besoins", "Tarifs préférentiels mensuels"],
        cta: "Souscrire à l'abonnement",
      },
      {
        id: "entreprise",
        icon: "Building2",
        title: "Entreprise (sur devis)",
        text: "Solutions complètes et cahier des charges sur mesure pour les professionnels.",
        bullets: ["Contrat-cadre B2B", "Supervision et contrôle qualité réguliers", "Facturation entreprise conforme"],
        cta: "Demander une offre B2B",
      },
    ],
  },
  process: {
    eyebrow: "Déroulement",
    title: "Comment se déroule",
    highlight: "une intervention ?",
    text: "De votre demande au contrôle qualité final, tout est organisé avec rigueur.",
    steps: [
      { icon: "MessageSquareText", title: "Vous demandez un devis", text: "Remplissez le formulaire en 2 minutes ou écrivez-nous sur WhatsApp.", timing: "Réponse sous 2 h ouvrées" },
      { icon: "PhoneCall", title: "Nous confirmons la prestation", text: "Un échange téléphonique pour cerner vos besoins et fixer la date." },
      { icon: "Sparkles", title: "Une équipe formée intervient", text: "Nos agents, en tenue et équipés, réalisent la mission avec soin.", timing: "Sous 24 h / 48 h en formule ponctuelle" },
      { icon: "CircleCheck", title: "Vous validez la qualité", text: "Un contrôle de fin d'intervention, pour votre totale satisfaction." },
    ],
    cta: "Demander mon devis",
  },
  why: {
    eyebrow: "Nos engagements",
    title: "Pourquoi nous faire",
    highlight: "confiance ?",
    alt: "Équipe d'agents d'entretien en tenue de travail",
    caption: "Équipes formées et équipées",
    pillars: [
      { icon: "GraduationCap", title: "Formation professionnelle", text: "Tous nos intervenants suivent un cursus d'hygiène, de sécurité et de savoir-être." },
      { icon: "FileText", title: "Contrat transparent", text: "Des engagements clairs, un cahier des charges précis et le respect des horaires." },
      { icon: "ShieldCheck", title: "Assurance responsabilité civile", text: "Vos biens et votre espace sont couverts pendant toute la prestation." },
      { icon: "Building", title: "Appartenance au Groupe HOPE", text: "La solidité et l'exigence d'un groupe panafricain ancré à Cotonou." },
    ],
  },
  quote: {
    eyebrow: "Devis gratuit",
    title: "Demandez votre devis",
    text: "Cinq informations suffisent. Nous vous répondons sous 2 h ouvrées.",
    points: ["Devis gratuit et sur mesure", "Réponse sous 2 h ouvrées", "Un appel pour confirmer vos besoins"],
    fields: {
      name: "Nom complet",
      phone: "Téléphone (WhatsApp)",
      phonePlaceholder: "+229 01 00 00 00 00",
      service: "Prestation",
      plan: "Formule",
      district: "Quartier ou commune",
      districtOther: "Précisez votre quartier",
      other: "Autre quartier",
      date: "Date souhaitée",
      message: "Précisions",
    },
    planChosen: "Formule choisie :",
    remove: "Retirer",
    errors: { service: "Choisissez une prestation.", districtOther: "Précisez votre quartier." },
    submit: "Envoyer ma demande",
    title_wa: "je souhaite un devis Hope Care & Clean",
    success: { title: "Demande bien reçue", text: "Nous vous répondons sous 2 h ouvrées." },
  },
  faq: {
    eyebrow: "Questions fréquentes",
    title: "Tout savoir avant",
    highlight: "de réserver.",
    zonesTitle: "Où intervenons-nous ?",
    zonesText: "Sur toute la métropole de Cotonou et la commune voisine d'Abomey-Calavi.",
    zonesOther: "Votre quartier n'est pas listé ?",
    zonesCta: "Écrivez-nous",
    zonesMessage: "je voudrais savoir si vous intervenez dans mon quartier",
    items: [
      { q: "Quels sont les services proposés par Hope Care & Clean ?", a: "L'entretien de la maison, la garde d'enfants, la cuisine à domicile, l'aide aux seniors, ainsi que le nettoyage professionnel de bureaux, de chantiers et de locaux industriels." },
      { q: "Comment obtenir un devis personnalisé ?", a: "Complétez le formulaire en ligne ou laissez-nous un message WhatsApp. Nous étudions votre besoin et vous transmettons une offre sous 2 h ouvrées." },
      { q: "Comment sont fixés les prix ?", a: "Chaque prestation fait l'objet d'un devis gratuit, établi selon vos besoins. L'abonnement bénéficie de tarifs préférentiels lissés au mois." },
      { q: "Puis-je souscrire un abonnement régulier ?", a: "Oui : la formule abonnement vous attribue un intervenant dédié, avec un planning hebdomadaire sur mesure et des tarifs préférentiels." },
      { q: "Puis-je demander une intervention en urgence ?", a: "La formule ponctuelle est pensée pour les besoins immédiats : intervention rapide sous 24 h / 48 h." },
      { q: "Votre personnel est-il formé et assuré ?", a: "Oui. Nos agents sont sélectionnés avec vérification des antécédents, formés aux gestes professionnels et couverts par notre assurance responsabilité civile." },
      { q: "Mes biens sont-ils protégés pendant l'intervention ?", a: "Oui. Notre assurance responsabilité civile couvre vos biens et votre espace pendant toute la prestation." },
      { q: "Proposez-vous des contrats pour les entreprises ?", a: "Oui : contrat-cadre B2B, supervision et contrôle qualité réguliers, et facturation entreprise conforme. Demandez une offre sur mesure via le formulaire." },
    ],
  },
  vodun: {
    titleStart: "Vous venez pour",
    titleHighlight: "les Vodun Days ?",
    text: "Ménage et remise en état express, garde d'enfants à domicile ou à l'hôtel, accompagnement des personnes âgées : nous nous occupons de votre séjour.",
    cta: "Découvrir l'offre Vodun Days",
  },
};

const en = {
  meta: {
    title: "Hope Care & Clean · Housekeeping, childcare and cleaning in Cotonou",
    description:
      "Home cleaning, childcare, senior care, office and post-construction cleaning in Cotonou. Free quote.",
  },
  breadcrumb: "Hope Care & Clean",
  hero: {
    eyebrow: "Hope Care & Clean",
    title: "A spotless home,",
    highlight: "peace of mind.",
    text: "Trained, trustworthy professionals to look after your home and your business premises in Cotonou.",
    cta: "Request a quote",
    whatsapp: "Chat on WhatsApp",
    whatsappMessage: "I would like some information about your Hope Care & Clean services",
    note: "Free quote · reply within 2 business hours",
    alt: "Smiling cleaner in a blue polo shirt with gloves and a bucket of products, in a bright kitchen",
    badge: { title: "Reply within 2 business hours", text: "Free, tailored quote" },
    trust: ["Trained staff", "Clear contract", "Fully insured", "HOPE Group"],
  },
  services: {
    eyebrow: "Our services",
    title: "Dedicated",
    highlight: "services.",
    text: "Carefully planned work for households and businesses in Cotonou and the surrounding area.",
    tabs: { maison: "Home & family", entreprise: "Businesses & sites" },
    freeQuote: "Free quote",
    cta: "Request a quote",
    items: {
      menage: { title: "Home cleaning", text: "Thorough cleaning of your living spaces, on a regular or one-off basis.", alt: "Cleaner wiping a table in a bright home" },
      "garde-enfants": { title: "Childcare", text: "Caring nannies, carefully selected to look after your little ones.", alt: "Smiling nanny playing with two children and a wooden puzzle" },
      cuisine: { title: "Cooking and home help", text: "Balanced home-cooked meals and careful help with everyday tasks.", alt: "Chef in whites preparing fresh vegetables" },
      seniors: { title: "Senior care", text: "A caring presence, a listening ear and personalised help for older people.", alt: "Home carer helping an elderly woman with her walker" },
      bureaux: { title: "Office cleaning", text: "Clean, welcoming workspaces for your staff and your clients.", alt: "Cleaner vacuuming an office" },
      industriel: { title: "Industrial cleaning", text: "Strict hygiene protocols for demanding sites and warehouses.", alt: "High-pressure cleaning of industrial equipment, in yellow protective gear" },
      chantier: { title: "Post-construction cleaning", text: "Meticulous removal of dust, debris and building residue.", alt: "Staff member in red overalls cleaning a large window" },
      "remise-en-etat": { title: "Deep cleaning", text: "In-depth cleaning before moving in or handing back a lease.", alt: "Housekeeper making a bed in a refreshed bedroom" },
    },
    reassurance: {
      title: "For your loved ones, careful selection",
      text: "Childcare, home help, senior care: you entrust us with people and your home, and we take that responsibility very seriously.",
      bullets: [
        "Carefully selected staff",
        "Background checks",
        "Professional training",
        "Covered by our liability insurance",
      ],
    },
  },
  plans: {
    eyebrow: "Our plans",
    title: "Plans that",
    highlight: "fit you.",
    text: "From a one-off emergency visit to a regular cleaning contract for businesses.",
    items: [
      {
        id: "ponctuel",
        icon: "Zap",
        title: "One-off",
        text: "For an immediate or occasional need, with no commitment.",
        bullets: ["Quick visit within 24–48 h", "Free, tailored quote", "Dedicated, equipped staff"],
        cta: "Choose a one-off visit",
      },
      {
        id: "abonnement",
        icon: "Repeat",
        title: "Subscription",
        badge: "Most popular",
        highlighted: true,
        text: "For perfect regularity and a home that always looks its best.",
        bullets: ["Your own regular carer", "Flexible schedule", "Preferential monthly rates"],
        cta: "Subscribe",
      },
      {
        id: "entreprise",
        icon: "Building2",
        title: "Business (on quote)",
        text: "Complete solutions and tailored specifications for professionals.",
        bullets: ["B2B framework contract", "Regular supervision and quality checks", "Compliant business invoicing"],
        cta: "Request a B2B offer",
      },
    ],
  },
  process: {
    eyebrow: "How it works",
    title: "How does",
    highlight: "a visit work?",
    text: "From your request to the final quality check, everything is carefully organised.",
    steps: [
      { icon: "MessageSquareText", title: "You request a quote", text: "Fill in the form in 2 minutes or message us on WhatsApp.", timing: "Reply within 2 business hours" },
      { icon: "PhoneCall", title: "We confirm the service", text: "A quick call to understand your needs and set the date." },
      { icon: "Sparkles", title: "A trained team steps in", text: "Our uniformed, fully equipped staff carry out the job with care.", timing: "Within 24–48 h for one-off visits" },
      { icon: "CircleCheck", title: "You check the quality", text: "An end-of-visit check, for your complete satisfaction." },
    ],
    cta: "Request my quote",
  },
  why: {
    eyebrow: "Our commitments",
    title: "Why",
    highlight: "trust us?",
    alt: "Team of cleaners in work uniforms",
    caption: "Trained, equipped teams",
    pillars: [
      { icon: "GraduationCap", title: "Professional training", text: "All our staff follow a course in hygiene, safety and professional conduct." },
      { icon: "FileText", title: "A transparent contract", text: "Clear commitments, precise specifications and punctuality." },
      { icon: "ShieldCheck", title: "Liability insurance", text: "Your property and your home are covered throughout the service." },
      { icon: "Building", title: "Part of the HOPE Group", text: "The strength and standards of a pan-African group based in Cotonou." },
    ],
  },
  quote: {
    eyebrow: "Free quote",
    title: "Request your quote",
    text: "Five details are enough. We reply within 2 business hours.",
    points: ["Free, tailored quote", "Reply within 2 business hours", "A call to confirm your needs"],
    fields: {
      name: "Full name",
      phone: "Phone (WhatsApp)",
      phonePlaceholder: "+229 01 00 00 00 00",
      service: "Service",
      plan: "Plan",
      district: "Neighbourhood or town",
      districtOther: "Your neighbourhood",
      other: "Other neighbourhood",
      date: "Preferred date",
      message: "Details",
    },
    planChosen: "Chosen plan:",
    remove: "Remove",
    errors: { service: "Please choose a service.", districtOther: "Please tell us your neighbourhood." },
    submit: "Send my request",
    title_wa: "I would like a Hope Care & Clean quote",
    success: { title: "Request received", text: "We reply within 2 business hours." },
  },
  faq: {
    eyebrow: "Frequently asked questions",
    title: "Everything to know",
    highlight: "before booking.",
    zonesTitle: "Where do we work?",
    zonesText: "Across the Cotonou metropolitan area and neighbouring Abomey-Calavi.",
    zonesOther: "Your neighbourhood isn't listed?",
    zonesCta: "Message us",
    zonesMessage: "I would like to know if you work in my neighbourhood",
    items: [
      { q: "What services does Hope Care & Clean offer?", a: "Home cleaning, childcare, home cooking and senior care, as well as professional cleaning of offices, building sites and industrial premises." },
      { q: "How do I get a personalised quote?", a: "Fill in the online form or send us a WhatsApp message. We review your needs and send you an offer within 2 business hours." },
      { q: "How are prices set?", a: "Every service comes with a free quote, based on your needs. Subscriptions benefit from preferential monthly rates." },
      { q: "Can I take out a regular subscription?", a: "Yes: the subscription gives you a dedicated carer, a tailored weekly schedule and preferential rates." },
      { q: "Can I book an emergency visit?", a: "The one-off plan is designed for immediate needs: a quick visit within 24–48 hours." },
      { q: "Are your staff trained and insured?", a: "Yes. Our staff are selected after background checks, professionally trained and covered by our liability insurance." },
      { q: "Is my property protected during the visit?", a: "Yes. Our liability insurance covers your property and your home throughout the service." },
      { q: "Do you offer contracts for businesses?", a: "Yes: a B2B framework contract, regular supervision and quality checks, and compliant business invoicing. Request a tailored offer with the form." },
    ],
  },
  vodun: {
    titleStart: "Coming for",
    titleHighlight: "Vodun Days?",
    text: "Express cleaning, childcare at home or at your hotel, senior care: we take care of your stay.",
    cta: "See the Vodun Days offer",
  },
};

export const careClean = editable("care-clean", { fr, en });
