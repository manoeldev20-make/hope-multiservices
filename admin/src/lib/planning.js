/** Planning des logements et des véhicules : mêmes règles que le serveur (backend : PlanningEntry, SavePlanningEntry). */
import { addDays, daysBetween, fold, formatDayShort } from "./format.js";

export const TYPES = {
  reservation: { label: "Réservation", color: "bg-brand text-white" },
  option: { label: "Option", color: "border border-dashed border-gold-dark bg-gold-soft text-gold-dark" },
  indisponible: { label: "Indisponible", color: "bg-[repeating-linear-gradient(135deg,#c9ced8_0_6px,#dfe2e8_6px_12px)] text-ink" },
};
export const KINDS = { logements: "Logements", vehicules: "Véhicules" };

/** Logement : compté en nuits, le jour du départ est libre. Véhicule : compté en jours, retour inclus. */
const byNight = (kind) => kind === "logements";

const sameItem = (a, b) => a.kind === b.kind && a.product === b.product && a.unit === b.unit;
export const overlaps = (a, b) => (byNight(a.kind) ? a.start < b.end && b.start < a.end : a.start <= b.end && b.start <= a.end);

/** Dates déjà prises qui gênent cette entrée (elle-même exceptée), ou undefined. */
export const conflict = (entries, entry) => entries.find((e) => e.id !== entry.id && sameItem(e, entry) && overlaps(e, entry));

/** Une ligne par exemplaire. Un exemplaire retiré du catalogue reste visible tant qu'il a des dates. */
export function rowsOf(products, entries, { kind, search, free } = {}) {
  return products.filter((p) => (!kind || p.kind === kind) && fold(`${p.name} ${p.area} ${p.plate ?? ""}`).includes(fold(search ?? ""))).flatMap((p) => {
    const used = entries.filter((e) => e.kind === p.kind && e.product === p.id).map((e) => e.unit);
    const count = Math.max(p.units, 1, ...used);
    return Array.from({ length: count }, (_, i) => ({ key: `${p.kind}:${p.id}:${i + 1}`, kind: p.kind, product: p.id, unit: i + 1, label: count > 1 ? `${p.name} n° ${i + 1}` : p.name, item: p }));
  }).filter((row) => !free?.start || !free.end || free.end < free.start || !conflict(entries, range(row, free.start, free.end)));
}

/** Dates choisies dans une ligne, dans l'ordre et d'au moins une nuit ou un jour. */
export function range({ kind, product, unit }, a, b) {
  const [start, last] = a <= b ? [a, b] : [b, a];
  return { kind, product, unit, start, end: byNight(kind) && last === start ? addDays(start, 1) : last };
}

/** Entrée déplacée (move) ou étirée (start, end) de n jours, posée sur la ligne donnée. */
export function moved(entry, mode, n, row = entry) {
  const place = { ...entry, kind: row.kind, product: row.product, unit: row.unit };
  const least = byNight(entry.kind) ? 1 : 0;
  if (mode === "move") return { ...place, start: addDays(entry.start, n), end: addDays(entry.end, n) };
  if (mode === "start") return { ...place, start: addDays(entry.start, Math.min(n, daysBetween(entry.start, entry.end) - least)) };
  return { ...place, end: addDays(entry.end, Math.max(n, least - daysBetween(entry.start, entry.end))) };
}

/** Position dans la frise, en jours depuis origin. Logement : de midi à midi, deux séjours se touchent le même jour. */
export function place(entry, origin) {
  const from = daysBetween(origin, entry.start), to = daysBetween(origin, entry.end);
  return byNight(entry.kind) ? { left: from + 0.5, width: to - from } : { left: from, width: to - from + 1 };
}

export function length({ kind, start, end }) {
  const n = daysBetween(start, end) + (byNight(kind) ? 0 : 1);
  return { n, text: `${n} ${byNight(kind) ? "nuit" : "jour"}${n > 1 ? "s" : ""}` };
}
export const period = (e) => (e.start === e.end ? formatDayShort(e.start) : `${formatDayShort(e.start)} → ${formatDayShort(e.end)}`);
export const titleOf = (e) => e.name || TYPES[e.type].label;
