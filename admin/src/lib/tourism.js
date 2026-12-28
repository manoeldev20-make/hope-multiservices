/** Page Tourisme : mêmes règles d'affichage que le site (site : app/config/tourism.js). */
import { addDays, formatDay, formatDayShort, toDay } from "./format.js";

export const EVENT_STATUS = {
  live: { label: "En cours", tone: "green" },
  soon: { label: "À venir", tone: "blue" },
  tba: { label: "Dates à annoncer", tone: "gray" },
  past: { label: "Passé", tone: "gray" },
};
export const MODES = { auto: "Automatique, selon les dates", year: "Le Bénin toute l'année", summer: "Vacances d'été" };
export const SECTIONS = {
  highlights: { label: "Temps forts de l'événement", event: true },
  program: { label: "Programme de l'événement", event: true },
  calendar: { label: "Agenda culturel" },
  stays: { label: "Séjours et vacances" },
  guide: { label: "Réserver un guide" },
  gallery: { label: "Galerie de photos" },
  offers: { label: "Services Hope" },
  faq: { label: "Questions fréquentes" },
  cta: { label: "Appel final" },
};
const SUMMER = ["06-01", "09-15"];

const lastDay = (e) => e.end || e.start;

export function eventStatus(event, today = toDay()) {
  if (!event.start) return "tba";
  if (today > lastDay(event)) return "past";
  return today >= event.start ? "live" : "soon";
}

export const eventDates = (e) => (!e.start ? "Dates à annoncer" : lastDay(e) === e.start ? formatDay(e.start) : `${formatDayShort(e.start)} → ${formatDay(e.end)}`);

/** Premier jour où l'événement peut habiller la page. */
export const featuredFrom = (e) => addDays(e.start, -(e.lead ?? 0));

const candidates = (events) => events.filter((e) => e.visible && e.featured && e.start);

/** Affichage de la page à une date : { event } ou { season }. */
export function displayed(events, mode, today = toDay()) {
  if (mode === "year" || mode === "summer") return { season: mode };
  const chosen = mode !== "auto" && events.find((e) => e.id === mode && e.visible);
  if (chosen) return { event: chosen };
  const [event] = candidates(events)
    .filter((e) => today >= featuredFrom(e) && today <= lastDay(e))
    .sort((a, b) => (eventStatus(b, today) === "live") - (eventStatus(a, today) === "live") || a.start.localeCompare(b.start));
  if (event) return { event };
  const day = today.slice(5);
  return { season: day >= SUMMER[0] && day <= SUMMER[1] ? "summer" : "year" };
}

/** Prochain événement qui prendra la une en mode automatique. */
export const nextFeatured = (events, today = toDay()) => candidates(events).filter((e) => featuredFrom(e) > today).sort((a, b) => a.start.localeCompare(b.start))[0];
