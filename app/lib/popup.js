/*
  Choix de la fenêtre à ouvrir (contenu : content/popups.js). Fonctions sans affichage, chargées sur toutes les pages ;
  la fenêtre elle-même (components/popup/EventPopup.jsx) n'est chargée que si elle doit s'ouvrir.
*/
import { POPUPS } from "~/content/popups";
import { publishedList } from "~/lib/editable";
import { stripLocale } from "~/lib/links";

/** Où mène un bouton. « whatsapp » et « url » : voir EventPopup. */
export const TARGETS = {
  tourisme: "/tourisme",
  guide: "/tourisme/reserver-un-guide",
  conciergerie: "/conciergerie",
  logements: "/conciergerie#logements",
  vehicules: "/conciergerie#vehicules",
  "care-clean": "/care-clean",
  "hotesses-accueil": "/hotesses-accueil",
  signature: "/signature",
  entreprises: "/entreprises",
  recrutement: "/nous-rejoindre",
  devis: "/demander-un-devis",
  contact: "/contact",
};

const PAGES = [
  ["care-clean", /^\/care-clean/],
  ["conciergerie", /^\/conciergerie/],
  ["signature", /^\/signature/],
  ["hotesses-accueil", /^\/hotesses-accueil/],
  ["tourisme", /^\/tourisme/],
  ["entreprises", /^\/entreprises/],
  ["accueil", /^\/$/],
];
const pageOf = (pathname) => PAGES.find(([, pattern]) => pattern.test(stripLocale(pathname)))?.[0] ?? "autres";

/** Jour du Bénin (UTC+1), AAAA-MM-JJ. */
const today = () => new Date(Date.now() + 3600000).toISOString().slice(0, 10);

/** Une fenêtre modifiée redevient nouvelle pour les visiteurs. */
function signature(popup) {
  let hash = 0;
  for (const char of JSON.stringify(popup)) hash = (hash * 31 + char.charCodeAt(0)) | 0;
  return `${popup.id}:${hash}`;
}

const KEY = "hope-popup";
function seen(popup) {
  try {
    const mark = signature(popup);
    if (popup.repeat === "visite") return sessionStorage.getItem(KEY) === mark;
    const [last, day] = (localStorage.getItem(KEY) ?? "").split("|");
    if (popup.repeat === "jour") return last === mark && day === today();
    return popup.repeat === "une-fois" && last === mark;
  } catch {
    return false; // stockage refusé par le navigateur
  }
}

/** À appeler quand la fenêtre s'ouvre. Seul l'appareil du visiteur le retient. */
export function remember(popup) {
  try {
    const mark = signature(popup);
    if (popup.repeat === "visite") sessionStorage.setItem(KEY, mark);
    else if (popup.repeat !== "toujours") localStorage.setItem(KEY, `${mark}|${today()}`);
  } catch {
    /* stockage refusé : la fenêtre se rouvrira */
  }
}

/** Fenêtre à ouvrir sur cette page, ou undefined. */
export function popupFor(pathname) {
  const page = pageOf(pathname);
  const day = today();
  const popup = POPUPS.find((p) => !p.off && p.pages.includes(page) && (!p.from || day >= p.from) && (!p.to || day <= p.to));
  return popup && !seen(popup) ? popup : undefined;
}

/** Aperçu demandé par le tableau de bord (?popup=…) : même désactivée ou hors dates. */
export const popupPreview = (id) => (publishedList("popups:items") ?? POPUPS).find((p) => p.id === id);

/** « Dans 5 jours », « Demain », « Aujourd'hui », ou null une fois la date passée. */
export function daysLeft(until, locale) {
  if (!until) return null;
  const days = Math.round((Date.parse(until) - Date.parse(today())) / 86400000);
  if (days < 0) return null;
  const en = locale === "en";
  if (days === 0) return en ? "Today" : "Aujourd'hui";
  if (days === 1) return en ? "Tomorrow" : "Demain";
  return en ? `In ${days} days` : `Dans ${days} jours`;
}
