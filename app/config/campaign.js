import { mainNav } from "~/config/navigation";
import { featuredEvent } from "~/config/tourism";

/**
 * Campagne Vodun Days 2027 (Ouidah, 2-9 janvier 2027) — TDR §1.3 et §5.
 * active = true : bandeaux de l'accueil et de Care & Clean et lien du pied de page, vers la page Tourisme
 * (/tourisme), qui met les Vodun Days à la une.
 * Comme dans la version v3, tout se masque automatiquement après `end` (10 janvier 2027).
 * Passera dans le back-office (Paramètres) en phase back-office.
 */
export const vodunDays = {
  active: true,
  path: "/tourisme",
  end: "2027-01-10T00:00:00+01:00",
};

export function isVodunActive(now = new Date()) {
  return vodunDays.active && now < new Date(vodunDays.end);
}

/** Menu principal : point doré sur « Tourisme » quand un événement est à la une. */
export function visibleNav(now = Date.now()) {
  const event = Boolean(featuredEvent(now));
  return mainNav.map((item) => (item.highlight === "event" ? { ...item, highlight: event } : item));
}
