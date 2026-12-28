import { editable } from "~/lib/editable";

/**
 * Textes des pages « Mentions légales » (/mentions-legales), « Conditions générales de vente » (/cgv)
 * et « Politique de confidentialité » (/confidentialite).
 *
 * PROJET À FAIRE VALIDER PAR UN JURISTE avant la mise en ligne (rédigé le 18/12/2026).
 * Références : loi n° 2017-20 du 20 avril 2018 portant Code du numérique en République du Bénin (livre V,
 * protection des données à caractère personnel), Autorité de protection des données personnelles (APDP, apdp.bj),
 * loi n° 2007-21 du 16 octobre 2007 portant protection du consommateur en République du Bénin.
 * Les conditions de location reprennent celles des fiches (app/content/fiches.js) : les garder identiques.
 *
 * Écriture : chaque section a un id (ancre), un titre et des blocs.
 *  - une chaîne = un paragraphe ;
 *  - { list: [...] } = une liste à puces.
 * Les jetons {companyName}, {privacyEmail}, {phone}, {email} (et {rccm}, {ifu}, {address}, {legalForm}, {director},
 * {apdpDeclaration}, {host} une fois renseignés) sont remplacés par app/config/legal.js et app/config/site.js.
 * Un paragraphe dont une valeur manque n'est pas affiché (choix du 21/12/2026 : on retire ce qui manque).
 * Version provisoire du 21/12/2026 : HOPE Groupe se porte garant de sa filiale. À faire confirmer par HOPE Groupe.
 */
export const legalPages = editable("textes-legaux", {
  fr: {
    updated: "Dernière mise à jour :",
    toc: "Sommaire",
    missing: "à compléter",
    questions: "Une question sur ce texte ?",
    questionsText: "Écrivez-nous ou appelez-nous, nous vous répondons sous 2 h ouvrées.",
    contact: "Nous contacter",
    whatsapp: "Écrire sur WhatsApp",
    pageNames: { "mentions-legales": "Mentions légales", cgv: "Conditions générales de vente", confidentialite: "Politique de confidentialité" },
    pages: {
      "mentions-legales": {
        eyebrow: "Informations légales",
        title: "Mentions",
        highlight: "légales",
        intro: "Les informations ci-dessous présentent l'éditeur du site, son hébergeur et les règles qui encadrent son utilisation.",
        sections: [
          {
            id: "editeur",
            title: "1. Éditeur du site",
            blocks: [
              "Le site est édité par {companyName}, filiale de HOPE Groupe, holding panafricaine basée à Cotonou (Bénin). HOPE Groupe se porte garant des engagements de sa filiale.",
              "Forme juridique : {legalForm}.",
              "RCCM : {rccm} · IFU : {ifu}.",
              "Siège social : {address}.",
              "Téléphone et WhatsApp : {phone} · E-mail : {email}.",
            ],
          },
          {
            id: "publication",
            title: "2. Directeur de la publication",
            blocks: ["{director}, en qualité de représentant légal de {companyName}."],
          },
          {
            id: "hebergement",
            title: "3. Hébergement",
            blocks: ["Le site est hébergé aux États-Unis par {host}."],
          },
          {
            id: "propriete",
            title: "4. Propriété intellectuelle",
            blocks: [
              "Les textes, visuels, logos et la présentation du site sont la propriété de {companyName} et de HOPE Groupe, ou sont utilisés avec l'accord de leurs auteurs. Les marques Hope Multiservices, Hope Care & Clean, Hope Conciergerie et Hope Signature appartiennent à HOPE Groupe.",
              "Les logos des clients et partenaires, ainsi que la marque Wavigo, restent la propriété de leurs titulaires. Le programme des Vodun Days est repris du programme officiel publié par les organisateurs (vodundays.bj).",
              "Photo de la forêt sacrée de Kpassè (Ouidah) : « Une des statues à la Forêt Sacrée de Kpassè », Rachad Sanoussi, Wikimedia Commons, licence CC BY-SA 4.0 (creativecommons.org/licenses/by-sa/4.0), image recadrée.",
              "Photo du minibus Toyota Hiace (Hope Conciergerie) : « Toyota Hiace 3.0 Commuter 2020 », Ethan Llamas, Wikimedia Commons, licence CC BY-SA 4.0 (creativecommons.org/licenses/by-sa/4.0), image recadrée, plaque effacée.",
              "Toute reproduction, totale ou partielle, sans autorisation écrite préalable est interdite.",
            ],
          },
          {
            id: "informations",
            title: "5. Informations publiées",
            blocks: [
              "Les prix affichés sont indicatifs, en francs CFA, avec leur équivalent en euros donné pour information. Seul le devis ou la confirmation écrite fait foi.",
              "Le programme des Vodun Days est donné sous réserve de modification par les organisateurs. Hope Multiservices met à jour le site dès qu'elle a connaissance d'un changement.",
            ],
          },
          {
            id: "liens",
            title: "6. Liens externes",
            blocks: [
              "Le site renvoie vers des services tiers (WhatsApp, la plateforme partenaire Wavigo, le site officiel des Vodun Days). Hope Multiservices n'est pas responsable de leur contenu ni de leurs conditions d'utilisation.",
            ],
          },
          {
            id: "donnees",
            title: "7. Données personnelles",
            blocks: [
              "Les informations transmises par les formulaires ou par WhatsApp sont traitées selon notre politique de confidentialité, conformément au Code du numérique (loi n° 2017-20). Pour exercer vos droits : {privacyEmail}. Vous pouvez aussi saisir l'Autorité de protection des données personnelles (APDP), www.apdp.bj.",
              "Le site n'utilise que les éléments techniques nécessaires à son fonctionnement et ne dépose pas de cookie publicitaire.",
            ],
          },
          {
            id: "droit",
            title: "8. Droit applicable",
            blocks: [
              "Le site et les présentes mentions sont soumis au droit béninois. En cas de litige, et à défaut de solution amiable, les tribunaux compétents de Cotonou sont seuls compétents.",
            ],
          },
        ],
      },
      cgv: {
        eyebrow: "Informations légales",
        title: "Conditions générales",
        highlight: "de vente",
        intro:
          "Ces conditions s'appliquent à toutes les prestations de Hope Multiservices : Hope Care & Clean, Hope Conciergerie (logements, véhicules, Pack arrivée), Hope Signature et la réservation de guides pour les Vodun Days.",
        sections: [
          {
            id: "prestataire",
            title: "1. Qui sommes-nous",
            blocks: [
              "Les prestations sont fournies par {companyName}, filiale de HOPE Groupe. HOPE Groupe se porte garant de la bonne exécution des engagements de sa filiale.",
              "Contact : {phone} · {email}.",
            ],
          },
          {
            id: "champ",
            title: "2. Champ d'application",
            blocks: [
              "Les présentes conditions générales de vente (CGV) encadrent les relations entre Hope Multiservices et ses clients, particuliers comme entreprises et institutions. Toute demande de prestation vaut acceptation des CGV en vigueur à la date de la demande.",
              "Un devis, un contrat ou des conditions particulières signés par les deux parties priment sur les présentes CGV en cas de différence.",
            ],
          },
          {
            id: "demande",
            title: "3. Demande, devis et confirmation",
            blocks: [
              "Les demandes se font par les formulaires du site, par WhatsApp, par téléphone ou par e-mail. Aucun paiement n'est demandé sur le site.",
              "Une demande n'engage ni le client ni Hope Multiservices. La prestation est réservée lorsque Hope Multiservices a confirmé la disponibilité et que le client a accepté le devis ou la proposition écrite (e-mail ou WhatsApp), puis réglé l'éventuel acompte demandé.",
              "Les devis sont gratuits et valables 30 jours, sauf mention contraire.",
            ],
          },
          {
            id: "prix",
            title: "4. Prix",
            blocks: [
              "Les prix affichés sur le site sont indicatifs (« à partir de ») et exprimés en francs CFA (FCFA). L'équivalent en euros est donné pour information, au taux fixe de 1 € = 655,957 FCFA.",
              "Le prix ferme est celui du devis ou de la confirmation écrite. Il dépend notamment de la durée, du lieu, du nombre de personnes et des options choisies.",
              "Les prestations Hope Signature ne sont pas affichées : elles font l'objet d'un devis personnalisé et confidentiel.",
            ],
          },
          {
            id: "paiement",
            title: "5. Paiement",
            blocks: [
              "Après confirmation, Hope Multiservices transmet les modalités de paiement : lien de paiement sécurisé par carte bancaire, Mobile Money, virement ou espèces contre reçu, selon la prestation.",
              "Un acompte peut être demandé à la réservation, son montant figure sur le devis. Le solde est réglé au plus tard le jour de la prestation, sauf accord écrit (facturation mensuelle des entreprises, par exemple).",
              "En cas de retard de paiement d'un client professionnel, Hope Multiservices peut suspendre les prestations en cours après une relance restée sans réponse.",
            ],
          },
          {
            id: "annulation",
            title: "6. Modification et annulation",
            blocks: [
              "Toute modification ou annulation doit être signalée par écrit (e-mail ou WhatsApp). Sauf conditions particulières indiquées sur la fiche ou le devis :",
              {
                list: [
                  "Logements : annulation sans frais et remboursement intégral jusqu'à 7 jours avant l'arrivée ; remboursement de 50 % de l'acompte pour une annulation jusqu'à 48 h avant l'arrivée ; au-delà, l'acompte reste acquis.",
                  "Véhicules : annulation sans frais et remboursement intégral jusqu'à 48 h avant la prise en charge. En cas de retard de vol attesté, la réservation est reportée sans pénalité.",
                  "Ménage, garde d'enfants, aide à domicile et autres prestations : annulation sans frais jusqu'à 24 h avant l'intervention ; en deçà, un déplacement peut être facturé.",
                  "Hope Signature, événements et accueils de délégations : conditions fixées dans le devis.",
                ],
              },
              "Si Hope Multiservices doit annuler une prestation, le client est prévenu au plus vite et se voit proposer un report, une solution équivalente ou le remboursement intégral des sommes versées.",
            ],
          },
          {
            id: "logements",
            title: "7. Location de logements",
            blocks: [
              "Les logements sont loués meublés, pour un séjour de courte ou moyenne durée, à usage d'habitation uniquement. Le nombre d'occupants ne peut dépasser celui indiqué sur la fiche.",
              "Une empreinte bancaire de garantie de 150 000 FCFA (≈ 229 €), non débitée, est enregistrée à l'arrivée. Elle est libérée sous 24 à 48 h après la restitution des clés et l'état des lieux de départ, déduction faite des éventuels dégâts constatés.",
              "Un état des lieux est réalisé à l'arrivée et au départ. Le client s'engage à respecter le logement, le voisinage et le règlement intérieur remis à l'arrivée.",
            ],
          },
          {
            id: "vehicules",
            title: "8. Location de véhicules",
            blocks: [
              "Les véhicules sont loués avec ou sans chauffeur. La catégorie est garantie ; le modèle exact peut être remplacé par un véhicule équivalent.",
              {
                list: [
                  "Sans chauffeur : permis de conduire valide depuis au moins 2 ans, pièce d'identité ou passeport, âge minimum de 21 ans.",
                  "Caution de 150 000 FCFA (≈ 229 €) pour la location sans chauffeur, bloquée par pré-autorisation bancaire ou par Mobile Money, sans être débitée, et libérée après l'état des lieux de retour.",
                  "Carburant : le véhicule est remis avec le plein et doit être rendu au même niveau (plein à plein).",
                  "Retard : une tolérance de 60 minutes est accordée ; toute prolongation doit être demandée au moins 3 h avant l'échéance.",
                  "Zone : circulation sur tout le réseau routier du Bénin ; tout trajet hors du Bénin demande l'accord écrit préalable de Hope Conciergerie.",
                ],
              },
              "Le conducteur est responsable des infractions commises pendant la location. L'assurance tous risques passagers et tiers est incluse ; une franchise peut rester à la charge du client en cas de sinistre dont il est responsable.",
            ],
          },
          {
            id: "domicile",
            title: "9. Prestations à domicile et en entreprise",
            blocks: [
              "Pour le ménage, la garde d'enfants, l'aide à domicile et le nettoyage professionnel, le client donne accès aux lieux à l'heure convenue et signale tout objet fragile, de valeur ou toute consigne particulière.",
              "Le personnel est formé et encadré par Hope Multiservices. Le client s'interdit de recruter directement un intervenant présenté par Hope Multiservices pendant la mission et les 12 mois qui suivent, sauf accord écrit.",
            ],
          },
          {
            id: "responsabilite",
            title: "10. Responsabilité et assurance",
            blocks: [
              "Hope Multiservices est assurée pour sa responsabilité civile professionnelle. Elle répond des dommages directs causés par son personnel dans le cadre de la prestation, dans la limite de son assurance.",
              "Sa responsabilité ne peut être engagée en cas de force majeure, de faute du client ou d'un tiers, ni pour les objets de valeur non signalés avant l'intervention.",
            ],
          },
          {
            id: "wavigo",
            title: "11. Wavigo",
            blocks: [
              "Wavigo est une plateforme partenaire, indépendante de Hope Multiservices. Les réservations faites sur Wavigo relèvent des conditions de Wavigo ; Hope Multiservices n'en est pas responsable.",
            ],
          },
          {
            id: "reclamations",
            title: "12. Réclamations",
            blocks: [
              "Toute réclamation est à adresser par écrit à {email} ou par WhatsApp, si possible dans les 48 h suivant la prestation, avec photos à l'appui le cas échéant. Hope Multiservices s'engage à répondre sous 5 jours ouvrés.",
            ],
          },
          {
            id: "donnees",
            title: "13. Données personnelles",
            blocks: [
              "Les informations transmises pour une demande ou une réservation sont traitées selon notre politique de confidentialité.",
            ],
          },
          {
            id: "droit",
            title: "14. Droit applicable et litiges",
            blocks: [
              "Les présentes CGV sont soumises au droit béninois, notamment à la loi n° 2007-21 du 16 octobre 2007 portant protection du consommateur en République du Bénin. En cas de litige, les parties recherchent d'abord une solution amiable. À défaut, les tribunaux compétents de Cotonou sont seuls compétents, sous réserve des règles protectrices du consommateur.",
            ],
          },
        ],
      },
      confidentialite: {
        eyebrow: "Informations légales",
        title: "Politique de",
        highlight: "confidentialité",
        intro:
          "Cette politique explique quelles informations nous recueillons quand vous utilisez le site ou nous contactez, pourquoi, combien de temps nous les gardons et comment exercer vos droits.",
        sections: [
          {
            id: "responsable",
            title: "1. Responsable du traitement",
            blocks: [
              "Le responsable du traitement est {companyName}, filiale de HOPE Groupe, qui en est garante.",
              "Pour toute question sur vos données : {privacyEmail}.",
            ],
          },
          {
            id: "donnees",
            title: "2. Les informations que nous recueillons",
            blocks: [
              "Uniquement celles que vous nous donnez :",
              {
                list: [
                  "Demande de devis, de réservation ou de contact : nom, téléphone, e-mail, ville, service souhaité, dates, nombre de personnes, message.",
                  "Location de véhicule ou de logement : pièce d'identité ou passeport, permis de conduire, informations de vol si vous les donnez.",
                  "Candidature (Nous rejoindre) : nom, téléphone, e-mail, ville, poste visé, expérience et disponibilités, CV si vous le joignez.",
                  "Inscription à nos offres (page À propos) : prénom et e-mail.",
                  "Échanges par WhatsApp, téléphone ou e-mail : le contenu de vos messages.",
                ],
              },
              "Nous ne recueillons pas de coordonnées bancaires sur le site : aucun paiement n'y est effectué.",
            ],
          },
          {
            id: "finalites",
            title: "3. Pourquoi nous les utilisons",
            blocks: [
              {
                list: [
                  "Répondre à votre demande, établir un devis et organiser la prestation (exécution du contrat ou mesures préalables à sa demande).",
                  "Vérifier les conditions de location et gérer la caution (exécution du contrat).",
                  "Étudier une candidature (votre consentement, donné dans le formulaire).",
                  "Tenir notre comptabilité et répondre à nos obligations légales (obligation légale).",
                  "Vous envoyer des informations sur nos services, seulement si vous l'avez accepté (consentement, retirable à tout moment).",
                ],
              },
            ],
          },
          {
            id: "destinataires",
            title: "4. Qui y a accès",
            blocks: [
              "Vos informations sont lues par l'équipe Hope Multiservices chargée de votre demande, et le cas échéant par l'intervenant ou le chauffeur affecté à votre prestation. Elles peuvent être partagées au sein de HOPE Groupe pour le traitement de votre demande.",
              "Elles ne sont jamais vendues. Elles peuvent être transmises à nos prestataires techniques (hébergement du site, messagerie) et aux autorités lorsque la loi l'exige.",
            ],
          },
          {
            id: "whatsapp",
            title: "5. WhatsApp et transferts hors du Bénin",
            blocks: [
              "Quand vous envoyez une demande par WhatsApp, le message passe par les serveurs de WhatsApp (Meta), qui peuvent être situés hors du Bénin. L'hébergement du site peut également se trouver à l'étranger.",
              "Ces transferts se font dans le respect du Code du numérique ; vous pouvez aussi nous contacter par téléphone ou par e-mail si vous préférez ne pas utiliser WhatsApp.",
            ],
          },
          {
            id: "durees",
            title: "6. Combien de temps nous les gardons",
            blocks: [
              {
                list: [
                  "Demandes sans suite : 12 mois après le dernier échange.",
                  "Clients : pendant la relation, puis 3 ans après la dernière prestation pour le suivi commercial.",
                  "Copies de pièces d'identité et de permis : jusqu'à la fin de la location et la libération de la caution, sauf litige en cours.",
                  "Candidatures : 12 mois après le dernier contact, puis suppression.",
                  "Factures et pièces comptables : durée exigée par la loi.",
                ],
              },
            ],
          },
          {
            id: "droits",
            title: "7. Vos droits",
            blocks: [
              "Conformément au Code du numérique (loi n° 2017-20), vous pouvez demander à accéder à vos données, à les faire corriger ou supprimer, vous opposer à leur utilisation pour un motif légitime ou à toute prospection, et retirer votre consentement à tout moment.",
              "Écrivez-nous à {privacyEmail} en précisant votre demande ; une pièce d'identité peut vous être demandée. Nous répondons dans un délai d'un mois au plus.",
              "Si vous estimez que vos droits ne sont pas respectés, vous pouvez saisir l'Autorité de protection des données personnelles (APDP), www.apdp.bj.",
            ],
          },
          {
            id: "securite",
            title: "8. Sécurité",
            blocks: [
              "Nous limitons l'accès à vos informations aux personnes qui en ont besoin et utilisons des outils protégés (connexion chiffrée HTTPS, comptes nominatifs). Les pièces d'identité ne sont pas conservées au-delà du nécessaire.",
            ],
          },
          {
            id: "cookies",
            title: "9. Cookies et mesure d'audience",
            blocks: [
              "Le site n'utilise que les éléments techniques nécessaires à son fonctionnement (par exemple la mémorisation de la langue). Il ne dépose pas de cookie publicitaire.",
              "Si un outil de mesure d'audience est ajouté, il ne sera activé qu'avec votre accord, recueilli par un bandeau, et vous pourrez le retirer à tout moment.",
            ],
          },
          {
            id: "modifications",
            title: "10. Modifications",
            blocks: [
              "Cette politique peut évoluer. La date de dernière mise à jour figure en haut de la page.",
            ],
          },
        ],
      },
    },
  },
  en: {
    updated: "Last updated:",
    toc: "Contents",
    missing: "to be completed",
    questions: "A question about this text?",
    questionsText: "Write to us or call us, we reply within 2 business hours.",
    contact: "Contact us",
    whatsapp: "Message us on WhatsApp",
    pageNames: { "mentions-legales": "Legal notice", cgv: "Terms and conditions of sale", confidentialite: "Privacy policy" },
    pages: {
      "mentions-legales": {
        eyebrow: "Legal information",
        title: "Legal",
        highlight: "notice",
        intro: "The information below sets out who publishes this website, who hosts it and the rules governing its use.",
        sections: [
          {
            id: "editeur",
            title: "1. Publisher",
            blocks: [
              "This website is published by {companyName}, a subsidiary of HOPE Groupe, a pan-African holding company based in Cotonou (Benin). HOPE Groupe guarantees its subsidiary's commitments.",
              "Legal form: {legalForm}.",
              "RCCM: {rccm} · IFU: {ifu}.",
              "Registered office: {address}.",
              "Phone and WhatsApp: {phone} · Email: {email}.",
            ],
          },
          {
            id: "publication",
            title: "2. Publication director",
            blocks: ["{director}, as legal representative of {companyName}."],
          },
          {
            id: "hebergement",
            title: "3. Hosting",
            blocks: ["The website is hosted in the United States by {host}."],
          },
          {
            id: "propriete",
            title: "4. Intellectual property",
            blocks: [
              "The texts, images, logos and layout of this website belong to {companyName} and HOPE Groupe, or are used with their authors' consent. The Hope Multiservices, Hope Care & Clean, Hope Conciergerie and Hope Signature brands belong to HOPE Groupe.",
              "Client and partner logos, and the Wavigo brand, remain the property of their owners. The Vodun Days programme is taken from the official programme published by the organisers (vodundays.bj).",
              "Photo of the Kpassè sacred forest (Ouidah): \"Une des statues à la Forêt Sacrée de Kpassè\", Rachad Sanoussi, Wikimedia Commons, CC BY-SA 4.0 licence (creativecommons.org/licenses/by-sa/4.0), cropped.",
              "Photo of the Toyota Hiace minibus (Hope Conciergerie): \"Toyota Hiace 3.0 Commuter 2020\", Ethan Llamas, Wikimedia Commons, CC BY-SA 4.0 licence (creativecommons.org/licenses/by-sa/4.0), cropped, number plate removed.",
              "Any full or partial reproduction without prior written permission is prohibited.",
            ],
          },
          {
            id: "informations",
            title: "5. Published information",
            blocks: [
              "Prices shown are indicative, in CFA francs, with a euro equivalent for information. Only the quote or written confirmation is binding.",
              "The Vodun Days programme is subject to change by the organisers. Hope Multiservices updates the website as soon as it learns of a change.",
            ],
          },
          {
            id: "liens",
            title: "6. External links",
            blocks: [
              "The website links to third-party services (WhatsApp, the partner platform Wavigo, the official Vodun Days website). Hope Multiservices is not responsible for their content or terms of use.",
            ],
          },
          {
            id: "donnees",
            title: "7. Personal data",
            blocks: [
              "Information sent through the forms or WhatsApp is handled under our privacy policy, in line with the Digital Code (Law no. 2017-20). To exercise your rights: {privacyEmail}. You can also contact the Personal Data Protection Authority (APDP), www.apdp.bj.",
              "The website only uses the technical elements it needs to work and does not set advertising cookies.",
            ],
          },
          {
            id: "droit",
            title: "8. Governing law",
            blocks: [
              "This website and this notice are governed by the law of Benin. In the event of a dispute, and failing an amicable solution, the competent courts of Cotonou have sole jurisdiction.",
            ],
          },
        ],
      },
      cgv: {
        eyebrow: "Legal information",
        title: "Terms and conditions",
        highlight: "of sale",
        intro:
          "These terms apply to all Hope Multiservices services: Hope Care & Clean, Hope Conciergerie (homes, vehicles, Arrival pack), Hope Signature and guide bookings for Vodun Days.",
        sections: [
          {
            id: "prestataire",
            title: "1. Who we are",
            blocks: [
              "Services are provided by {companyName}, a subsidiary of HOPE Groupe. HOPE Groupe guarantees that its subsidiary fulfils its commitments.",
              "Contact: {phone} · {email}.",
            ],
          },
          {
            id: "champ",
            title: "2. Scope",
            blocks: [
              "These general terms and conditions of sale govern the relationship between Hope Multiservices and its customers, whether individuals, businesses or institutions. Any service request implies acceptance of the terms in force on the date of the request.",
              "A quote, contract or specific terms signed by both parties take precedence over these terms where they differ.",
            ],
          },
          {
            id: "demande",
            title: "3. Request, quote and confirmation",
            blocks: [
              "Requests are made through the website forms, WhatsApp, phone or email. No payment is taken on the website.",
              "A request does not commit either the customer or Hope Multiservices. A service is booked once Hope Multiservices has confirmed availability and the customer has accepted the quote or written proposal (email or WhatsApp) and paid any deposit requested.",
              "Quotes are free and valid for 30 days, unless stated otherwise.",
            ],
          },
          {
            id: "prix",
            title: "4. Prices",
            blocks: [
              "Prices shown on the website are indicative (“from”) and expressed in CFA francs (FCFA). The euro equivalent is given for information, at the fixed rate of €1 = 655.957 FCFA.",
              "The firm price is the one in the quote or written confirmation. It depends in particular on duration, location, number of people and options chosen.",
              "Hope Signature services are not priced on the website: they are subject to a personalised, confidential quote.",
            ],
          },
          {
            id: "paiement",
            title: "5. Payment",
            blocks: [
              "After confirmation, Hope Multiservices sends the payment details: secure card payment link, Mobile Money, bank transfer or cash against receipt, depending on the service.",
              "A deposit may be requested when booking; its amount is stated in the quote. The balance is paid no later than the day of the service, unless agreed otherwise in writing (monthly invoicing for businesses, for example).",
              "If a business customer pays late, Hope Multiservices may suspend ongoing services after an unanswered reminder.",
            ],
          },
          {
            id: "annulation",
            title: "6. Changes and cancellation",
            blocks: [
              "Any change or cancellation must be notified in writing (email or WhatsApp). Unless specific terms appear on the listing or quote:",
              {
                list: [
                  "Homes: free cancellation and full refund up to 7 days before arrival; 50% of the deposit refunded for cancellations up to 48 hours before arrival; after that, the deposit is kept.",
                  "Vehicles: free cancellation and full refund up to 48 hours before pick-up. If your flight is delayed (with proof), the booking is moved without penalty.",
                  "Cleaning, childcare, home help and other services: free cancellation up to 24 hours before the visit; after that, a call-out fee may be charged.",
                  "Hope Signature, events and delegation services: terms set in the quote.",
                ],
              },
              "If Hope Multiservices has to cancel a service, the customer is informed as soon as possible and offered a new date, an equivalent solution or a full refund of the sums paid.",
            ],
          },
          {
            id: "logements",
            title: "7. Home rentals",
            blocks: [
              "Homes are rented furnished, for short or medium stays, for residential use only. The number of occupants may not exceed the number stated on the listing.",
              "A card guarantee of 150,000 FCFA (≈ €229), not debited, is registered on arrival. It is released within 24 to 48 hours after the keys are returned and the check-out inspection is done, less any damage found.",
              "An inspection is carried out on arrival and departure. The customer agrees to respect the home, the neighbours and the house rules handed over on arrival.",
            ],
          },
          {
            id: "vehicules",
            title: "8. Vehicle rentals",
            blocks: [
              "Vehicles are rented with or without a driver. The category is guaranteed; the exact model may be replaced by an equivalent vehicle.",
              {
                list: [
                  "Self-drive: driving licence held for at least 2 years, ID card or passport, minimum age 21.",
                  "Deposit of 150,000 FCFA (≈ €229) for self-drive rentals, held by card pre-authorisation or Mobile Money without being debited, and released after the return inspection.",
                  "Fuel: the vehicle is handed over with a full tank and must be returned at the same level (full to full).",
                  "Late return: a 60-minute grace period applies; any extension must be requested at least 3 hours before the end of the rental.",
                  "Area: driving allowed on the whole road network of Benin; any trip outside Benin requires the prior written consent of Hope Conciergerie.",
                ],
              },
              "The driver is responsible for any offences committed during the rental. Comprehensive passenger and third-party insurance is included; an excess may remain payable by the customer for any incident for which they are responsible.",
            ],
          },
          {
            id: "domicile",
            title: "9. Home and business services",
            blocks: [
              "For cleaning, childcare, home help and professional cleaning, the customer provides access to the premises at the agreed time and points out any fragile or valuable items and any specific instructions.",
              "Staff are trained and supervised by Hope Multiservices. The customer agrees not to hire directly any staff member introduced by Hope Multiservices during the assignment and for 12 months afterwards, unless agreed in writing.",
            ],
          },
          {
            id: "responsabilite",
            title: "10. Liability and insurance",
            blocks: [
              "Hope Multiservices holds professional liability insurance. It is liable for direct damage caused by its staff while providing the service, within the limits of its insurance.",
              "It cannot be held liable in cases of force majeure, fault of the customer or a third party, or for valuables not declared before the service.",
            ],
          },
          {
            id: "wavigo",
            title: "11. Wavigo",
            blocks: [
              "Wavigo is a partner platform, independent of Hope Multiservices. Bookings made on Wavigo are subject to Wavigo's terms; Hope Multiservices is not responsible for them.",
            ],
          },
          {
            id: "reclamations",
            title: "12. Complaints",
            blocks: [
              "Complaints should be sent in writing to {email} or by WhatsApp, ideally within 48 hours of the service, with photos where relevant. Hope Multiservices undertakes to reply within 5 business days.",
            ],
          },
          {
            id: "donnees",
            title: "13. Personal data",
            blocks: ["Information provided for a request or booking is handled in line with our privacy policy."],
          },
          {
            id: "droit",
            title: "14. Governing law and disputes",
            blocks: [
              "These terms are governed by the law of Benin, in particular Law no. 2007-21 of 16 October 2007 on consumer protection in the Republic of Benin. In the event of a dispute, the parties will first seek an amicable solution. Failing that, the competent courts of Cotonou have sole jurisdiction, subject to consumer protection rules.",
            ],
          },
        ],
      },
      confidentialite: {
        eyebrow: "Legal information",
        title: "Privacy",
        highlight: "policy",
        intro:
          "This policy explains what information we collect when you use the website or contact us, why, how long we keep it and how to exercise your rights.",
        sections: [
          {
            id: "responsable",
            title: "1. Data controller",
            blocks: [
              "The data controller is {companyName}, a subsidiary of HOPE Groupe, which acts as its guarantor.",
              "For any question about your data: {privacyEmail}.",
            ],
          },
          {
            id: "donnees",
            title: "2. The information we collect",
            blocks: [
              "Only what you give us:",
              {
                list: [
                  "Quote, booking or contact request: name, phone, email, city, service requested, dates, number of people, message.",
                  "Vehicle or home rental: ID card or passport, driving licence, flight details if you provide them.",
                  "Job application (Join us): name, phone, email, city, position, experience and availability, and your CV if you attach it.",
                  "Sign-up for our offers (About page): first name and email.",
                  "Exchanges by WhatsApp, phone or email: the content of your messages.",
                ],
              },
              "We do not collect bank details on the website: no payment is made there.",
            ],
          },
          {
            id: "finalites",
            title: "3. Why we use it",
            blocks: [
              {
                list: [
                  "To answer your request, prepare a quote and organise the service (performance of a contract or steps taken at your request before one).",
                  "To check rental conditions and manage the deposit (performance of a contract).",
                  "To review a job application (your consent, given in the form).",
                  "To keep our accounts and meet our legal obligations (legal obligation).",
                  "To send you news about our services, only if you agreed (consent, which you can withdraw at any time).",
                ],
              },
            ],
          },
          {
            id: "destinataires",
            title: "4. Who has access",
            blocks: [
              "Your information is read by the Hope Multiservices team handling your request and, where relevant, by the staff member or driver assigned to your service. It may be shared within HOPE Groupe to handle your request.",
              "It is never sold. It may be passed to our technical providers (website hosting, messaging) and to the authorities where the law requires.",
            ],
          },
          {
            id: "whatsapp",
            title: "5. WhatsApp and transfers outside Benin",
            blocks: [
              "When you send a request by WhatsApp, the message goes through WhatsApp's (Meta) servers, which may be located outside Benin. The website hosting may also be abroad.",
              "These transfers comply with the Digital Code; you can also contact us by phone or email if you prefer not to use WhatsApp.",
            ],
          },
          {
            id: "durees",
            title: "6. How long we keep it",
            blocks: [
              {
                list: [
                  "Requests that do not lead to a service: 12 months after the last exchange.",
                  "Customers: for the duration of the relationship, then 3 years after the last service for customer follow-up.",
                  "Copies of ID documents and licences: until the end of the rental and the release of the deposit, unless a dispute is ongoing.",
                  "Job applications: 12 months after the last contact, then deleted.",
                  "Invoices and accounting records: as long as the law requires.",
                ],
              },
            ],
          },
          {
            id: "droits",
            title: "7. Your rights",
            blocks: [
              "Under the Digital Code (Law no. 2017-20), you can ask to access your data, have it corrected or deleted, object to its use on legitimate grounds or to any marketing, and withdraw your consent at any time.",
              "Write to {privacyEmail} stating your request; we may ask for proof of identity. We reply within one month at most.",
              "If you believe your rights are not respected, you can contact the Personal Data Protection Authority (APDP), www.apdp.bj.",
            ],
          },
          {
            id: "securite",
            title: "8. Security",
            blocks: [
              "We limit access to your information to the people who need it and use protected tools (encrypted HTTPS connection, named accounts). ID documents are not kept longer than necessary.",
            ],
          },
          {
            id: "cookies",
            title: "9. Cookies and audience measurement",
            blocks: [
              "The website only uses the technical elements it needs to work (for example remembering your language). It does not set advertising cookies.",
              "If an audience measurement tool is added, it will only be activated with your consent, collected through a banner, and you will be able to withdraw it at any time.",
            ],
          },
          {
            id: "modifications",
            title: "10. Changes",
            blocks: ["This policy may change. The date of the last update appears at the top of the page."],
          },
        ],
      },
    },
  },
});
