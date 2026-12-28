/*
  Page « Questions fréquentes » (/faq), en français et en anglais.
  Elle réunit les questions déjà publiées sur les autres pages (components/pages/FaqPage.jsx) : une réponse modifiée
  sur Care & Clean, Conciergerie, Tourisme, Nous rejoindre ou l'accueil l'est aussi ici.
  Ce fichier contient le reste : questions générales, Hope Signature et Hope Welcome. Réponses tirées des textes du site.
*/
import { careZones } from "~/content/careClean";
import { editable } from "~/lib/editable";

const zones = [...careZones.quartiers, ...careZones.communes].join(", ");

const fr = {
  meta: {
    title: "Questions fréquentes · Hope Multiservices",
    description:
      "Devis, délais, paiement, personnel, logements, véhicules, hôtesses, séjours au Bénin et recrutement : les réponses de Hope Multiservices.",
  },
  header: {
    eyebrow: "FAQ",
    title: "Questions",
    highlight: "fréquentes.",
    text: "Toutes les réponses, service par service. Cherchez un mot ou choisissez un thème.",
    search: "Rechercher une question",
    placeholder: "Devis, caution, chauffeur, visa…",
    all: "Tous les thèmes",
    results: { one: "1 réponse", many: "{{count}} réponses" },
    none: "Aucune réponse ne contient ces mots. Essayez un autre mot, ou posez-nous la question.",
    clear: "Effacer la recherche",
  },
  groups: { general: "Questions générales", more: "Voir la page" },
  general: {
    items: [
      { q: "Sous quel délai répondez-vous ?", a: "Nous répondons sous 2 h ouvrées aux demandes envoyées par nos formulaires. Pour une question rapide, écrivez-nous sur WhatsApp ou appelez-nous." },
      { q: "Dans quelles zones intervenez-vous ?", a: `Nous intervenons à Cotonou et dans les environs : ${zones}. Votre quartier n'est pas dans la liste ? Demandez-nous. Nos chauffeurs, eux, couvrent tout le Bénin.` },
      { q: "Je vis à l'étranger : puis-je faire appel à vous ?", a: "Oui. Entretien de votre maison, aide à vos proches, démarches, préparation de vos séjours : tout se règle à distance, par WhatsApp, avec un contrat clair." },
      { q: "Que faites-vous de mes informations personnelles ?", a: "Elles servent uniquement à répondre à votre demande et à réaliser la prestation. Vous pouvez demander à les consulter, à les corriger ou à les faire supprimer : tout est expliqué dans notre politique de confidentialité." },
    ],
  },
  signature: {
    items: [
      { q: "Quels services propose Hope Signature ?", a: "Conciergerie privée, majordome et gouvernante, accueil de délégations et de VIP, événements privés. Chaque demande est étudiée avec vous et pensée sur mesure." },
      { q: "Pourquoi les prix ne sont-ils pas affichés ?", a: "Parce que chaque demande est étudiée au cas par cas. Le tarif vous est communiqué personnellement, dans un devis établi en toute confidentialité." },
      { q: "Faut-il choisir une formule ?", a: "Non. Aucune formule n'est imposée : la prestation est construite autour de vos besoins, de votre agenda et de vos attentes." },
    ],
  },
  welcome: {
    items: [
      { q: "Où vos hôtesses et agents d'accueil peuvent-ils intervenir ?", a: "En entreprise, dans les salons, conférences, séminaires, galas et cérémonies, et dans les lieux de passage : aéroports, hôtels, centres commerciaux, gares et espaces d'accueil du public." },
      { q: "Peut-on demander une prestation ponctuelle ou permanente ?", a: "Les deux. Ponctuelle, pour un salon, une conférence ou un lancement de produit ; permanente, pour l'accueil quotidien d'une entreprise, d'un hôtel ou d'un lieu public." },
      { q: "Comment les profils sont-ils choisis ?", a: "Nous mettons à disposition des profils sélectionnés, présentables, dynamiques et professionnels, formés aux exigences de l'accueil et de la relation client." },
    ],
  },
  cta: {
    title: "Vous ne trouvez pas",
    highlight: "votre réponse ?",
    text: "Posez-nous la question : une personne de l'équipe vous répond.",
    whatsapp: "Écrire sur WhatsApp",
    message: "j'ai une question que je ne trouve pas dans la FAQ de votre site",
    contact: "Nous contacter",
  },
};

const en = {
  meta: {
    title: "Frequently asked questions · Hope Multiservices",
    description:
      "Quotes, response times, payment, staff, homes, vehicles, hostesses, stays in Benin and careers: answers from Hope Multiservices.",
  },
  header: {
    eyebrow: "FAQ",
    title: "Frequently asked",
    highlight: "questions.",
    text: "Every answer, service by service. Search for a word or choose a topic.",
    search: "Search for a question",
    placeholder: "Quote, deposit, driver, visa…",
    all: "All topics",
    results: { one: "1 answer", many: "{{count}} answers" },
    none: "No answer contains these words. Try another word, or ask us the question.",
    clear: "Clear the search",
  },
  groups: { general: "General questions", more: "See the page" },
  general: {
    items: [
      { q: "How quickly do you reply?", a: "We reply within 2 business hours to requests sent through our forms. For a quick question, message us on WhatsApp or call us." },
      { q: "Which areas do you cover?", a: `We work in Cotonou and the surrounding area: ${zones}. Your neighbourhood is not on the list? Ask us. Our drivers cover the whole of Benin.` },
      { q: "I live abroad: can I use your services?", a: "Yes. Looking after your home, helping your relatives, running errands, preparing your stays: everything is arranged remotely, on WhatsApp, with a clear contract." },
      { q: "What do you do with my personal information?", a: "It is only used to answer your request and provide the service. You can ask to see it, correct it or have it deleted: everything is explained in our privacy policy." },
    ],
  },
  signature: {
    items: [
      { q: "What services does Hope Signature offer?", a: "Private concierge, butler and housekeeper, welcoming delegations and VIPs, private events. Every request is reviewed with you and designed to measure." },
      { q: "Why are prices not displayed?", a: "Because every request is reviewed individually. The price is given to you personally, in a strictly confidential quote." },
      { q: "Do I have to choose a package?", a: "No. There is no set package: the service is built around your needs, your schedule and your expectations." },
    ],
  },
  welcome: {
    items: [
      { q: "Where can your hostesses and welcome staff work?", a: "In companies, at trade shows, conferences, seminars, galas and ceremonies, and in busy places: airports, hotels, shopping centres, stations and public reception areas." },
      { q: "Can I ask for one-off or permanent staff?", a: "Both. One-off, for a trade show, a conference or a product launch; permanent, for the daily reception of a company, a hotel or a public place." },
      { q: "How are the profiles chosen?", a: "We provide selected, well-presented, energetic and professional staff, trained in hospitality and customer relations." },
    ],
  },
  cta: {
    title: "Can't find",
    highlight: "your answer?",
    text: "Ask us: a member of the team will reply.",
    whatsapp: "Message us on WhatsApp",
    message: "I have a question that I cannot find in your website's FAQ",
    contact: "Contact us",
  },
};

export const faqContent = editable("faq", { fr, en });
