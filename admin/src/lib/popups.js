/** Pop-up du site : mêmes règles que le site (site : app/lib/popup.js). */
import { formatDay, formatDayShort, toDay } from "./format.js";

export const STATUS = {
  shown: { label: "Affiché en ce moment", tone: "green" },
  later: { label: "Programmé", tone: "blue" },
  over: { label: "Terminé", tone: "gray" },
  off: { label: "Désactivé", tone: "gray" },
  waiting: { label: "En attente d'un autre", tone: "gold" },
};

const open = (p, today) => !p.off && (!p.from || today >= p.from) && (!p.to || today <= p.to);

/** Un seul pop-up par page : le premier de la liste l'emporte. « waiting » : toutes ses pages sont déjà prises. */
export function statusOf(popup, popups, today = toDay()) {
  if (popup.off) return "off";
  if (popup.to && today > popup.to) return "over";
  if (popup.from && today < popup.from) return "later";
  const before = popups.slice(0, popups.indexOf(popup)).filter((p) => open(p, today));
  return popup.pages.every((page) => before.some((p) => p.pages.includes(page))) ? "waiting" : "shown";
}

export function datesOf({ from, to }) {
  if (from && to) return `${formatDayShort(from)} → ${formatDay(to)}`;
  if (from) return `dès le ${formatDay(from)}`;
  return to ? `jusqu'au ${formatDay(to)}` : "Sans limite";
}

/** Champs du pop-up tirés d'un événement de la page Tourisme. */
export function fromEvent(event) {
  const text = (value) => ({ fr: value?.fr ?? "", en: value?.en ?? "" });
  const photos = [event.hero?.image, event.image, ...(event.highlights?.items ?? []).map((x) => x.image), ...(event.gallery ?? [])].filter(Boolean);
  const files = photos.map((src) => src.split("#")[0]);
  const place = (lang) => [event.place?.[lang], event.period?.[lang]].filter(Boolean).join(" · ");
  return {
    title: text(event.name),
    eyebrow: { fr: place("fr"), en: place("en") },
    text: text(event.text),
    photos: photos.filter((src, i) => files.indexOf(src.split("#")[0]) === i).slice(0, 6).map((src) => ({ src, alt: { fr: "", en: "" } })),
    ambiance: event.ambiance ?? "hope",
    until: event.start ?? null,
    to: event.end || event.start || null,
    cta: { fr: "Organiser mon séjour", en: "Plan my stay" },
    target: "tourisme",
  };
}
