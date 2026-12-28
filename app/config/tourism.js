/**
 * Page Tourisme (/tourisme) : ce qui s'affiche selon la date et les réglages du tableau de bord.
 *
 *  - Un événement « à la une » habille la page (bandeau, couleurs, temps forts, programme),
 *    de `lead` jours avant son début jusqu'à sa fin.
 *  - Sinon, l'été (SUMMER), le bandeau « Vacances d'été » ; le reste de l'année, « Le Bénin toute l'année ».
 *  - Le réglage `mode` peut imposer un affichage : « year », « summer » ou l'identifiant d'un événement.
 * Tous les événements apparaissent dans l'agenda culturel, avec leurs dates quand elles sont connues.
 * Événements de départ : content/tourismEvents.js.
 */
import { DEFAULT_EVENTS } from "~/content/tourismEvents";
import { editable } from "~/lib/editable";

/* global __BUILD_TIME__ */

/** Été : vacances scolaires et retour de la diaspora (mois 1-12, jour inclus). */
const SUMMER = { from: [6, 1], to: [9, 15] };

/** Sections de la page, dans l'ordre. « highlights » et « program » : seulement avec un événement à la une. */
export const SECTIONS = ["highlights", "program", "calendar", "stays", "guide", "gallery", "offers", "faq", "cta"];

const { events, settings } = editable("tourisme", {
  events: DEFAULT_EVENTS,
  settings: { mode: "auto", sections: SECTIONS.map((id) => ({ id, on: true })) },
});
export const TOURISM_EVENTS = events;

const DAY = 86400000;
/** Début du premier jour et fin du dernier, à l'heure du Bénin (UTC+1). */
export const eventStart = (e) => (e.start ? Date.parse(`${e.start}T00:00:00+01:00`) : null);
export const eventEnd = (e) => (e.start ? Date.parse(`${e.end || e.start}T23:59:59+01:00`) : null);
const monthOf = (e) => (e.start ? Number(e.start.slice(5, 7)) : e.month);

/** Statut d'un événement à une date : "live", "soon" (dates connues, à venir), "tba" (dates à annoncer), "past". */
export function eventStatus(event, now) {
  const start = eventStart(event);
  if (start === null) return "tba";
  if (now > eventEnd(event)) return "past";
  return now >= start ? "live" : "soon";
}

/** Saison du bandeau quand aucun événement n'est à la une : "summer" ou "year". */
function season(now) {
  const d = new Date(now);
  const day = (d.getUTCMonth() + 1) * 100 + d.getUTCDate();
  return day >= SUMMER.from[0] * 100 + SUMMER.from[1] && day <= SUMMER.to[0] * 100 + SUMMER.to[1] ? "summer" : "year";
}

/**
 * Affichage de la page : { event, season }. event : événement à la une, ou null.
 * preview (?apercu=… dans l'adresse) : essaie un affichage sans rien changer pour les visiteurs.
 */
export function tourismView(now, preview) {
  const mode = preview || settings.mode;
  if (mode === "year" || mode === "summer") return { event: null, season: mode };
  const chosen = events.find((e) => e.id === mode);
  if (chosen) return { event: chosen, season: season(now) };
  // Plusieurs événements possibles : celui en cours, sinon le plus proche
  const [event = null] = events
    .filter((e) => e.featured && e.start && now >= eventStart(e) - (e.lead ?? 0) * DAY && now <= eventEnd(e))
    .sort((a, b) => (eventStatus(b, now) === "live") - (eventStatus(a, now) === "live") || eventStart(a) - eventStart(b));
  return { event, season: season(now) };
}

/** Événement à la une à cette date, ou null. */
export const featuredEvent = (now) => tourismView(now).event;

/** Sections à afficher, dans l'ordre choisi (une section ajoutée au site depuis s'affiche à la fin). */
export function visibleSections() {
  const known = settings.sections.filter((s) => SECTIONS.includes(s.id));
  const added = SECTIONS.filter((id) => !known.some((s) => s.id === id));
  return [...known.filter((s) => s.on).map((s) => s.id), ...added];
}

/** Événements dans l'ordre de l'année, en commençant par le mois en cours (les événements passés vont à la fin). */
export function eventsInOrder(now) {
  const month = new Date(now).getUTCMonth() + 1;
  // Rang = nombre de mois à venir (jour du mois en fraction ; milieu de mois si la date n'est pas connue)
  const rank = (e) => {
    const status = eventStatus(e, now);
    if (status === "live") return -1;
    const delta = (monthOf(e) - month + 12) % 12;
    if (status === "soon") return delta + Number(e.start.slice(8, 10)) / 32;
    return status === "past" ? delta + 12.5 : delta + 0.5;
  };
  return [...events].sort((a, b) => rank(a) - rank(b));
}

/** Jours de festival connus ("AAAA-MM-JJ" → événement), pour le calendrier du guide. */
export function festivalDays() {
  const days = {};
  for (const e of events) {
    if (!e.start) continue;
    for (let t = eventStart(e); t <= eventEnd(e); t += DAY) {
      days[new Date(t + 3600000).toISOString().slice(0, 10)] = e;
    }
  }
  return days;
}

/**
 * Date de construction du site : la page est pré-rendue à cette date, puis le navigateur
 * recalcule avec la date du jour (pas de décalage au chargement).
 */
export const BUILD_TIME = typeof __BUILD_TIME__ !== "undefined" ? Number(__BUILD_TIME__) : Date.now();
