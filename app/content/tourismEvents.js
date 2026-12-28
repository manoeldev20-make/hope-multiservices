/*
  Événements du tourisme (page /tourisme) : valeurs de départ, en français et en anglais.
  Ils se gèrent ensuite dans le tableau de bord (Contenus, Tourisme) : dès que le serveur répond,
  sa liste remplace celle-ci (lib/editable.js). Dates vérifiées le 22/12/2026, sources en commentaire.

  Un événement :
   - start / end : jours inclus, heure du Bénin ; null = « dates à annoncer », classé selon `month` ;
   - featured : passe « à la une » lead jours avant son début, jusqu'à sa fin (bandeau, temps forts, programme) ;
   - ambiance : couleurs de la page quand il est à la une (app.css) : vodun, ocean, savane ou scene ;
   - hero : textes et photo du bandeau ; vides, ils reprennent le nom, le texte et la photo de l'événement ;
   - image : null = motif tissé et pictogramme `icon`, en attendant une vraie photo de l'événement.
*/
import amazone from "~/assets/images/vodun/amazone.webp";
import ceremony from "~/assets/images/vodun/ceremony.webp";
import vodunHero from "~/assets/images/vodun/hero.webp";
import masquerade from "~/assets/images/vodun/masquerade.webp";
import stage from "~/assets/images/vodun/stage.webp";
import grandPopo from "~/assets/images/lieu-grand-popo.webp";

const L = (fr, en = fr) => ({ fr, en });

export const DEFAULT_EVENTS = [
  {
    // Programme jour par jour : content/vodunProgram.js (program.official)
    id: "vodun-days",
    name: L("Vodun Days"),
    place: L("Ouidah"),
    period: L("2 au 9 janvier 2027", "2 to 9 January 2027"),
    text: L("Huit jours de célébrations du patrimoine vodun : cérémonies, spectacles à l'Arène, couvents et places en fête.", "Eight days celebrating Vodun heritage: ceremonies, shows at the Arena, convents and squares in celebration."),
    month: 1,
    start: "2027-01-02",
    end: "2027-01-09",
    source: "https://vodundays.bj",
    image: vodunHero,
    icon: "Drum",
    featured: true,
    lead: 75,
    ambiance: "vodun",
    hero: {
      image: `${vodunHero}#50,55`,
      countdown: true,
      badge: L("4e édition · Ouidah · du 2 au 9 janvier 2027", "4th edition · Ouidah · 2–9 January 2027"),
      title: L("Venez vivre les Vodun Days.", "Come and live Vodun Days."),
      highlight: L("Hope s'occupe du reste.", "Hope takes care of the rest."),
      text: L("Logement, véhicule, guide local : réservez dès maintenant votre séjour pour vivre le festival sereinement.", "Home, vehicle, local guide: book your stay now and enjoy the festival with peace of mind."),
      alt: L("Zangbéto de raphia jaune au centre de l'arène des Vodun Days, tribunes pleines tout autour", "Yellow raffia Zangbeto in the centre of the Vodun Days arena, packed stands all around"),
      cta: L("J'organise mon séjour", "Plan my stay"),
      message: L("je souhaite organiser mon séjour pour les Vodun Days 2027", "I would like to plan my stay for Vodun Days 2027"),
      countdownLabel: L("Début du festival dans", "Festival starts in"),
      live: L("Les Vodun Days ont commencé : bon festival !", "Vodun Days have begun: enjoy the festival!"),
    },
    highlights: {
      eyebrow: L("Immersion et célébrations", "Immersion and celebrations"),
      title: L("Les temps forts", "The highlights"),
      highlight: L("des Vodun Days.", "of Vodun Days."),
      link: L("Voir le programme officiel sur vodundays.bj", "See the official programme on vodundays.bj"),
      items: [
        {
          image: `${ceremony}#50,30`,
          icon: "Landmark",
          tag: L("Cérémonie sacrée", "Sacred ceremony"),
          title: L("La grande cérémonie Vodun", "The great Vodun ceremony"),
          text: L("Un moment solennel, en présence de hauts dignitaires et des gardiens des traditions.", "A solemn moment, attended by high dignitaries and the keepers of tradition."),
          place: L("Ouidah sacré", "Sacred Ouidah"),
          alt: L("Danseuse Vodun en tenue bleu ciel bordée de rose, parée de perles", "Vodun dancer in sky-blue dress trimmed with pink, adorned with beads"),
        },
        {
          image: `${stage}#50,22`,
          icon: "Music",
          tag: L("Spectacles et musique", "Shows and music"),
          title: L("La scène artistique", "The arts stage"),
          text: L("Chaque soir à l'Arène, du Vodun Sunset d'ouverture à l'Apothéose de clôture, et des percussions traditionnelles sur les places.", "Every evening at the Arena, from the opening Vodun Sunset to the closing Apotheosis, plus traditional drumming in the squares."),
          place: L("L'Arène, chaque soir", "The Arena, every evening"),
          alt: L("Artiste sur scène, turban orange et tenue brodée noire, micro à la main", "Artist on stage in an orange turban and black embroidered outfit, holding a microphone"),
        },
        {
          image: `${masquerade}#50,40`,
          icon: "Drum",
          tag: L("Traditions vivantes", "Living traditions"),
          title: L("Ouidah en fête", "Ouidah celebrates"),
          text: L("Places historiques animées, sorties des couvents, Zangbétos protecteurs et Egungun ancestraux.", "Lively historic squares, convent processions, protective Zangbetos and ancestral Egungun."),
          place: L("Cœur historique", "Historic centre"),
          alt: L("Egungun géant, grande cape brune et rouge, dansant devant le public", "Giant Egungun in a large brown and red cape, dancing in front of the crowd"),
        },
      ],
    },
    program: { official: "vodun-2027", days: [] },
  },
  {
    // FInAB : édition 2026 du 20 février au 1er mars à Cotonou (africa-news-agency.com)
    id: "finab",
    name: L("FInAB, Festival international des arts du Bénin", "FInAB, International Arts Festival of Benin"),
    place: L("Cotonou"),
    period: L("Fin février · début mars", "Late February · early March"),
    text: L("Arts de la scène, musiques et expositions : le grand rendez-vous artistique de Cotonou.", "Performing arts, music and exhibitions: Cotonou's major arts festival."),
    month: 2,
    start: null,
    end: null,
    source: null,
    image: null,
    icon: "Palette",
    featured: false,
    lead: 75,
    ambiance: "scene",
  },
  {
    // Nonvitcha : chaque année le week-end de Pentecôte à Grand-Popo (beninwebtv.bj). Pentecôte 2027 : 16 mai.
    id: "nonvitcha",
    name: L("Nonvitcha"),
    place: L("Grand-Popo"),
    period: L("Week-end de Pentecôte", "Pentecost weekend"),
    text: L("La plus ancienne fête de retrouvailles du Bénin, celle des communautés Xwla et Xwéla, au bord de l'océan.", "Benin's oldest reunion festival, of the Xwla and Xwéla communities, by the ocean."),
    month: 5,
    start: null,
    end: null,
    source: null,
    image: grandPopo,
    icon: "Waves",
    featured: false,
    lead: 75,
    ambiance: "ocean",
  },
  {
    // Festival des Masques : 3e édition les 25 et 26 juillet 2026, Bénin Tourisme et Ville de Porto-Novo (gouv.bj)
    id: "masques",
    name: L("Festival des Masques"),
    place: L("Porto-Novo"),
    period: L("Fin juillet", "Late July"),
    text: L("Deux jours autour des traditions du masque dans la capitale : Egungun, Gèlèdè, Zangbéto et invités du monde entier.", "Two days celebrating mask traditions in the capital: Egungun, Gèlèdè, Zangbéto and guests from around the world."),
    month: 7,
    start: null,
    end: null,
    source: null,
    image: masquerade,
    icon: "Sparkles",
    featured: false,
    lead: 75,
    ambiance: "vodun",
  },
  {
    // Fête de l'igname : chaque 15 août, Savalou, Dassa-Zoumè, Bassila (gouv.bj, afrik.com)
    id: "igname",
    name: L("Fête de l'igname", "Yam Festival"),
    place: L("Savalou, Dassa-Zoumè, Bassila"),
    period: L("Chaque 15 août", "Every 15 August"),
    text: L("La fête des prémices qui lance la nouvelle récolte : cérémonies royales, danses et cuisine autour de l'igname.", "The first-fruits festival that opens the new harvest: royal ceremonies, dances and yam-based cuisine."),
    month: 8,
    start: "2027-08-15",
    end: "2027-08-15",
    source: null,
    image: null,
    icon: "Sprout",
    featured: false,
    lead: 75,
    ambiance: "savane",
  },
  {
    // Gaani : dates fixées chaque année par la cour impériale de Nikki (2026 : 25-27 août, beninwebtv.com)
    id: "gaani",
    name: L("Gaani"),
    place: L("Nikki"),
    period: L("Fin août", "Late August"),
    text: L("La grande fête identitaire des Baatombu au royaume de Nikki : cavaliers, tambours sacrés et défilés royaux.", "The great identity festival of the Baatombu in the kingdom of Nikki: horsemen, sacred drums and royal parades."),
    month: 8,
    start: null,
    end: null,
    source: null,
    image: null,
    icon: "Drum",
    featured: false,
    lead: 75,
    ambiance: "savane",
  },
  {
    // Carnaval Kaleta et arts agoudas : décembre à Ouidah (routard.com)
    id: "kaleta",
    name: L("Carnaval Kaleta et arts agoudas", "Kaleta Carnival and Agouda arts"),
    place: L("Ouidah"),
    period: L("Décembre", "December"),
    text: L("Masques, costumes et défilés dans les rues de Ouidah, avec l'héritage afro-brésilien des Agoudas.", "Masks, costumes and parades in the streets of Ouidah, with the Afro-Brazilian heritage of the Agoudas."),
    month: 12,
    start: null,
    end: null,
    source: null,
    image: null,
    icon: "Sparkles",
    featured: false,
    lead: 75,
    ambiance: "vodun",
  },
  {
    // WeLovEya : 5e édition les 26 et 27 décembre 2026, place de l'Amazone (beninwebtv.bj)
    id: "weloveya",
    name: L("WeLovEya"),
    place: L("Cotonou, place de l'Amazone", "Cotonou, Place de l'Amazone"),
    period: L("26 et 27 décembre 2026", "26 and 27 December 2026"),
    text: L("Le festival des musiques urbaines et de l'afrobeat qui clôture l'année à Cotonou.", "The urban music and afrobeat festival that closes the year in Cotonou."),
    month: 12,
    start: "2026-12-26",
    end: "2026-12-27",
    source: null,
    image: amazone,
    icon: "Music",
    featured: false,
    lead: 75,
    ambiance: "scene",
  },
];
