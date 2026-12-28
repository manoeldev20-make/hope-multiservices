/*
  Fenêtre qui s'ouvre sur le site (pop-up), pour annoncer un événement, une offre ou une information.
  Tout se règle dans le tableau de bord, écran « Pop-up » : textes, photos en carrousel, dates, pages, fréquence,
  marche ou arrêt. Plusieurs fenêtres peuvent être préparées : la première de la liste qui convient au jour
  et à la page s'affiche, jamais deux à la fois.

  - off: true : désactivée ; from / to : jours inclus, heure du Bénin (vides : sans limite) ;
  - layout : « cote » (photos à côté du texte) ou « affiche » (visuel déjà mis en page, montré en entier) ;
  - ambiance : « hope » (bleu et or) ou une ambiance de la page Tourisme (app.css) ;
  - every : secondes entre deux photos (0 : le visiteur les fait défiler) ; delay : secondes avant l'ouverture ;
  - until : affiche « Dans 5 jours » jusqu'à cette date ; repeat : visite, jour, une-fois ou toujours.
*/
import beach from "~/assets/images/vodun/egungun-beach.webp";
import ceremony from "~/assets/images/vodun/ceremony.webp";
import vodunHero from "~/assets/images/vodun/hero.webp";
import stage from "~/assets/images/vodun/stage.webp";
import { editable } from "~/lib/editable";

const L = (fr, en = fr) => ({ fr, en });

export const { items: POPUPS } = editable("popups", {
  items: [
    {
      id: "vodun-days-2027",
      layout: "cote",
      ambiance: "vodun",
      photos: [
        { src: `${vodunHero}#50,55`, alt: L("Zangbéto de raphia jaune au centre de l'arène des Vodun Days", "Yellow raffia Zangbeto in the centre of the Vodun Days arena") },
        { src: `${ceremony}#50,30`, alt: L("Danseuse Vodun en tenue bleu ciel, parée de perles", "Vodun dancer in sky-blue dress, adorned with beads") },
        { src: `${stage}#50,22`, alt: L("Artiste sur scène, turban orange, micro à la main", "Artist on stage in an orange turban, holding a microphone") },
        { src: beach, alt: L("Egungun en costume coloré sur la plage de Ouidah", "Egungun in colourful costume on Ouidah beach") },
      ],
      every: 5,
      eyebrow: L("Ouidah · du 2 au 9 janvier 2027", "Ouidah · 2–9 January 2027"),
      title: L("Vivez les Vodun Days avec Hope", "Experience Vodun Days with Hope"),
      text: L("Logement, véhicule et guide local : nous préparons votre séjour, vous profitez du festival.", "Home, vehicle and local guide: we plan your stay, you enjoy the festival."),
      until: "2027-01-02",
      cta: L("Organiser mon séjour", "Plan my stay"),
      target: "tourisme",
      url: null,
      message: null,
      cta2: L("Réserver un guide", "Book a guide"),
      target2: "guide",
      from: null,
      to: "2027-01-09",
      pages: ["accueil", "care-clean", "conciergerie", "entreprises", "autres"],
      repeat: "jour",
      delay: 4,
    },
  ],
});
