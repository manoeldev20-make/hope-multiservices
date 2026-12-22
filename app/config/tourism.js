/**
 * Page Tourisme (/tourisme) : événements culturels du Bénin et saisons touristiques.
 *
 * La page choisit seule son habillage selon la date :
 *  - un événement « à la une » (qui a son module complet, aujourd'hui les Vodun Days) s'affiche
 *    de FEATURE_LEAD_DAYS jours avant son début jusqu'à sa fin : hero, temps forts, programme ;
 *  - sinon, l'été (SUMMER), le hero « Vacances d'été » ;
 *  - le reste de l'année, le hero « Le Bénin toute l'année ».
 * Tous les événements apparaissent dans l'agenda culturel, avec leurs dates quand elles sont connues.
 *
 * image : clé de vodunImages (content/vodunDays.js) ; null = motif et pictogramme `icon` en attendant une vraie photo.
 * Pour ajouter une édition : renseigner start/end (heure du Bénin) et source quand le programme officiel sort.
 * Dates vérifiées le 22/12/2026 (sources dans les commentaires). Sans date confirmée : start = null.
 */

/* global __BUILD_TIME__ */

export const FEATURE_LEAD_DAYS = 75;

/** Été : vacances scolaires et retour de la diaspora (mois 1-12, jour inclus). */
export const SUMMER = { from: [6, 1], to: [9, 15] };

export const TOURISM_EVENTS = [
  {
    id: "vodun-days",
    month: 1,
    module: "vodun", // module complet (hero, temps forts, programme jour par jour)
    start: "2027-01-02T00:00:00+01:00",
    end: "2027-01-09T23:59:59+01:00",
    source: "https://vodundays.bj",
    image: "hero",
  },
  {
    // FInAB : édition 2026 du 20 février au 1er mars à Cotonou (africa-news-agency.com)
    id: "finab",
    month: 2,
    start: null,
    end: null,
    image: null, // photo à fournir
    icon: "Palette",
  },
  {
    // Nonvitcha : chaque année le week-end de Pentecôte à Grand-Popo (beninwebtv.bj). Pentecôte 2027 : 16 mai.
    id: "nonvitcha",
    month: 5,
    start: null,
    end: null,
    image: "grandPopo",
  },
  {
    // Festival des Masques : 3e édition les 25 et 26 juillet 2026, Bénin Tourisme et Ville de Porto-Novo (gouv.bj)
    id: "masques",
    month: 7,
    start: null,
    end: null,
    image: "masquerade",
  },
  {
    // Fête de l'igname : chaque 15 août, Savalou, Dassa-Zoumè, Bassila (gouv.bj, afrik.com)
    id: "igname",
    month: 8,
    start: "2027-08-15T00:00:00+01:00",
    end: "2027-08-15T23:59:59+01:00",
    image: null, // photo à fournir (Savalou)
    icon: "Sprout",
  },
  {
    // Gaani : dates fixées chaque année par la cour impériale de Nikki (2026 : 25-27 août, beninwebtv.com)
    id: "gaani",
    month: 8,
    start: null,
    end: null,
    image: null, // photo à fournir (Nikki)
    icon: "Drum",
  },
  {
    // Carnaval Kaleta et arts agoudas : décembre à Ouidah (routard.com)
    id: "kaleta",
    month: 12,
    start: null,
    end: null,
    image: null, // photo à fournir (Ouidah)
    icon: "Sparkles",
  },
  {
    // WeLovEya : 5e édition les 26 et 27 décembre 2026, place de l'Amazone (beninwebtv.bj)
    id: "weloveya",
    month: 12,
    start: "2026-12-26T00:00:00+01:00",
    end: "2026-12-27T23:59:59+01:00",
    image: "amazone",
  },
];

const DAY = 86400000;
const time = (iso) => (iso ? new Date(iso).getTime() : null);

/** Statut d'un événement à une date : "live", "soon" (dates connues, à venir), "tba" (dates à annoncer), "past". */
export function eventStatus(event, now) {
  const start = time(event.start);
  const end = time(event.end);
  if (start === null) return "tba";
  if (now > end) return "past";
  if (now >= start) return "live";
  return "soon";
}

/** Événement à la une (avec module complet) à cette date, ou null. */
export function featuredEvent(now) {
  return (
    TOURISM_EVENTS.find((e) => {
      if (!e.module || !e.start) return false;
      return now >= time(e.start) - FEATURE_LEAD_DAYS * DAY && now <= time(e.end);
    }) ?? null
  );
}

/** Saison du hero quand aucun événement n'est à la une : "summer" ou "year". */
export function season(now) {
  const d = new Date(now);
  const md = (d.getUTCMonth() + 1) * 100 + d.getUTCDate();
  const from = SUMMER.from[0] * 100 + SUMMER.from[1];
  const to = SUMMER.to[0] * 100 + SUMMER.to[1];
  return md >= from && md <= to ? "summer" : "year";
}

/** Événements dans l'ordre de l'année, en commençant par le mois en cours (les événements passés vont à la fin). */
export function eventsInOrder(now) {
  const month = new Date(now).getUTCMonth() + 1;
  // Rang = nombre de mois à venir (jour du mois en fraction ; milieu de mois si la date n'est pas connue)
  const rank = (e) => {
    const status = eventStatus(e, now);
    if (status === "live") return -1;
    const delta = (e.month - month + 12) % 12;
    if (status === "soon") return delta + new Date(time(e.start) + 3600000).getUTCDate() / 32;
    return status === "past" ? delta + 12.5 : delta + 0.5;
  };
  return [...TOURISM_EVENTS].sort((a, b) => rank(a) - rank(b));
}

/** Jours de festival connus ("AAAA-MM-JJ" → id d'événement), pour le calendrier du guide. */
export function festivalDays() {
  const days = {};
  for (const e of TOURISM_EVENTS) {
    if (!e.start) continue;
    for (let t = time(e.start); t <= time(e.end); t += DAY) {
      const d = new Date(t + 3600000); // heure du Bénin (UTC+1)
      days[d.toISOString().slice(0, 10)] = e.id;
    }
  }
  return days;
}

/**
 * Date de construction du site : la page est pré-rendue à cette date, puis le navigateur
 * recalcule avec la date du jour (pas de décalage au chargement).
 */
export const BUILD_TIME = typeof __BUILD_TIME__ !== "undefined" ? Number(__BUILD_TIME__) : Date.now();
