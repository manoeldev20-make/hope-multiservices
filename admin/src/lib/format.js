/** Formats d'affichage : FCFA entiers, dates stockées en UTC et affichées à l'heure du Bénin (cahier des charges §4). */
const TZ = "Africa/Porto-Novo";
export const XOF_PER_EUR = 655.957;

const number = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 });
/** Espace insécable normale : l'espace fine est presque invisible avec Plus Jakarta Sans. */
const group = (n) => number.format(n).replace(/\u202f/g, "\u00a0");
const day = new Intl.DateTimeFormat("fr-FR", { timeZone: "UTC", day: "numeric", month: "short", year: "numeric" });
const dayShort = new Intl.DateTimeFormat("fr-FR", { timeZone: "UTC", day: "numeric", month: "short" });
const stamp = new Intl.DateTimeFormat("fr-FR", { timeZone: TZ, day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
const isoDay = new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" });
const month = new Intl.DateTimeFormat("fr-FR", { timeZone: "UTC", month: "long", year: "numeric" });

export const fcfa = (n) => `${group(n ?? 0)}\u00a0FCFA`;
export const eur = (n) => `≈\u00a0${group(Math.round((n ?? 0) / XOF_PER_EUR))}\u00a0€`;
export const usd = (n, rate) => `≈\u00a0${group(Math.round((n ?? 0) / rate))}\u00a0$`;

/** Jour du Bénin (AAAA-MM-JJ) d'un instant. */
export const toDay = (value = Date.now()) => isoDay.format(new Date(value));
const utc = (d) => new Date(`${d}T00:00:00Z`);
export const formatDay = (d) => (d ? day.format(utc(d)) : "—");
export const formatDayShort = (d) => (d ? dayShort.format(utc(d)) : "—");
export const formatStamp = (t) => (t ? stamp.format(new Date(t)) : "—");
/** Date et heure complètes, pour les exports : 24/12/2026 19:30. */
const full = new Intl.DateTimeFormat("fr-FR", { timeZone: TZ, day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });
export const formatExport = (t) => (t ? full.format(new Date(t)) : "");
export const formatMonth = (ym) => month.format(utc(`${ym}-01`));

export const addDays = (d, n) => new Date(utc(d).getTime() + n * 86400000).toISOString().slice(0, 10);
export const daysBetween = (a, b) => Math.round((utc(b) - utc(a)) / 86400000);
/** Mois suivant ou précédent : addMonths("2026-12", 1) → "2027-01". */
export function addMonths(ym, n) {
  const [y, m] = ym.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1 + n, 1)).toISOString().slice(0, 7);
}

/** Durée restante lisible : « 1 h 12 », « 8 min ». */
export function duration(ms) {
  const min = Math.max(0, Math.round(Math.abs(ms) / 60000));
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  if (h >= 48) return `${Math.floor(h / 24)} j`;
  return min % 60 ? `${h} h ${String(min % 60).padStart(2, "0")}` : `${h} h`;
}

/** Texte comparable : sans accents ni majuscules (recherche). */
export const fold = (s) => String(s ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
export const digits = (s) => String(s ?? "").replace(/\D/g, "");
export const initials = (name) => name.split(/\s+/).slice(0, 2).map((p) => p[0]).join("").toUpperCase();
