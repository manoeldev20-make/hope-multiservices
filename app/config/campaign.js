import { mainNav } from "~/config/navigation";

/**
 * Campagne Vodun Days 2027 (Ouidah, 2-9 janvier 2027) — TDR §1.3 et §5.
 * active = true : entrée « Vodun Days 2027 » du menu (point doré), bandeaux de l'accueil
 * et de Care & Clean, page /vodun-days.
 * Comme dans la version v3, tout se masque automatiquement après `end` (10 janvier 2027).
 * Passera dans le back-office (Paramètres) en phase back-office.
 */
export const vodunDays = {
  active: true,
  path: "/vodun-days",
  end: "2027-01-10T00:00:00+01:00",
};

export function isVodunActive(now = new Date()) {
  return vodunDays.active && now < new Date(vodunDays.end);
}

/** Menu principal sans les entrées de campagne terminées. */
export function visibleNav() {
  const active = isVodunActive();
  return mainNav.filter((item) => !item.campaign || active);
}
