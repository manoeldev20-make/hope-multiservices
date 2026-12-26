/**
 * Règles métier du tableau de bord (fonctions pures, testées dans test/rules.test.js).
 * Elles servent à l'affichage et à la démonstration : en production, le serveur recalcule et contrôle tout.
 */
import { addDays, daysBetween } from "./format.js";

/* ---------- Rôles et droits (cahier des charges §7) ---------- */

export const ROLES = {
  gestionnaire: "Gestionnaire",
  responsable: "Responsable",
  rh: "Responsable RH",
  comptabilite: "Comptabilité",
  administrateur: "Administrateur",
};

const G = "gestionnaire", R = "responsable", RH = "rh", C = "comptabilite";

/** L'administrateur a tous les droits : il n'est pas répété ici. */
const RIGHTS = {
  home: [G, R, RH, C],
  "requests.edit": [G, R],
  "requests.signature": [R], // à confirmer : le cahier dit seulement « rôles autorisés » (BE-07)
  "bookings.edit": [G, R],
  "planning.edit": [G, R],
  "payments.view": [G, R, C],
  "payments.edit": [G, R],
  "refunds.view": [G, R, C],
  "refunds.propose": [G],
  "refunds.validate": [R],
  "refunds.execute": [C],
  "customers.edit": [G, R],
  "subscriptions.edit": [G, R],
  "listings.edit": [G, R],
  "vehicles.edit": [G, R],
  "pricing.edit": [R],
  "partners.view": [R, C],
  "partners.edit": [R],
  "jobs.edit": [RH],
  "content.edit": [R],
  "exports.view": [C, R, RH],
  "exports.accounting": [C, R],
  "exports.requests": [R],
  "exports.applications": [RH],
  "admin.edit": [],
};

export const can = (role, right) => role === "administrateur" || Boolean(RIGHTS[right]?.includes(role));

/** Une demande Signature n'est visible que des rôles autorisés. */
export const canSeeRequest = (role, request) =>
  can(role, "requests.edit") && (request.brand !== "signature" || can(role, "requests.signature"));

/* ---------- Réservations : seules ces transitions sont acceptées (BE-11) ---------- */

export const BOOKING_FLOW = {
  a_confirmer: ["attente_acompte", "proposition", "refusee", "annulee"],
  proposition: ["a_confirmer", "refusee", "annulee"],
  attente_acompte: ["confirmee", "expiree", "annulee"],
  confirmee: ["en_cours", "annulee"],
  en_cours: ["terminee"],
  terminee: [],
  refusee: [],
  expiree: [],
  annulee: [],
};
export const canMove = (from, to) => BOOKING_FLOW[from]?.includes(to) ?? false;

/** Statuts qui occupent le calendrier : les dates sont bloquées dès la demande (BE-12). */
export const HOLDING = ["a_confirmer", "proposition", "attente_acompte", "confirmee", "en_cours"];

/* ---------- Prix (BE-09) ---------- */

/**
 * Prix détaillé. item : logement ou catégorie de véhicule. La haute saison remplace le prix de base
 * nuit par nuit ; la réduction de durée la plus forte s'applique à la location seule, jamais aux frais.
 */
export function quote({ kind, item, from, to, guests = 1, withDriver = false, delivery = false }, { seasons, reductions, settings }) {
  const units = daysBetween(from, to);
  if (!(units > 0)) return null;
  const unit = kind === "logement" ? "nuit" : "jour";
  const plural = (n) => `${n} ${unit}${n > 1 ? "s" : ""}`;
  const mine = seasons.filter((s) => s.kind === kind && s.targetId === item.id);

  const groups = new Map();
  let minStay = 1;
  for (let i = 0; i < units; i++) {
    const date = addDays(from, i);
    const season = mine.find((s) => date >= s.from && date <= s.to);
    if (season) minStay = Math.max(minStay, season.minStay);
    const key = season ? season.id : "base";
    const group = groups.get(key) ?? { label: season ? season.label : "Tarif de base", price: season ? season.price : item.price, count: 0 };
    group.count += 1;
    groups.set(key, group);
  }
  const lines = [...groups.values()].map((g) => ({ label: `${g.label} · ${plural(g.count)}`, amount: g.price * g.count }));
  const gross = lines.reduce((sum, l) => sum + l.amount, 0);

  const pct = reductions
    .filter((r) => r.kind === kind && (!r.targetId || r.targetId === item.id) && units >= r.days)
    .reduce((max, r) => Math.max(max, r.pct), 0);
  const discount = Math.round((gross * pct) / 100);
  if (discount) lines.push({ label: `Réduction de durée (${pct} %)`, amount: -discount });

  if (kind === "logement") {
    if (item.cleaningFee) lines.push({ label: "Frais de ménage", amount: item.cleaningFee });
    const extra = Math.max(0, guests - item.includedGuests);
    if (extra && item.extraGuestFee)
      lines.push({ label: `${extra} pers. en plus · ${plural(units)}`, amount: extra * item.extraGuestFee * units });
  } else {
    if (withDriver && item.driverPrice) lines.push({ label: `Chauffeur · ${plural(units)}`, amount: item.driverPrice * units });
    if (delivery && item.deliveryFee) lines.push({ label: "Livraison du véhicule", amount: item.deliveryFee });
  }

  const total = lines.reduce((sum, l) => sum + l.amount, 0);
  const deposit = Math.round((total * settings.depositPct) / 100);
  return {
    units, lines, total, deposit, minStay,
    rental: gross - discount,
    balance: total - deposit,
    // Pas de caution pour un véhicule avec chauffeur (CGV)
    caution: kind === "vehicule" && withDriver ? 0 : item.caution,
  };
}

/* ---------- Annulation : trois paliers (CGV §6, BE-22) ---------- */

/** hoursBefore : heures entre l'annulation et l'arrivée. paid : montant payé ; deposit : acompte. */
export function refundFor({ kind, hoursBefore, paid, deposit }, settings) {
  const fullHours = kind === "logement" ? settings.lodgingFullDays * 24 : settings.vehicleFullHours;
  if (hoursBefore >= fullHours) return { amount: paid, rule: "Remboursement intégral" };
  // Au-delà de l'acompte, ce qui a déjà été payé est toujours rendu : seul l'acompte peut rester acquis.
  const extra = Math.max(0, paid - deposit);
  const held = Math.min(paid, deposit);
  if (kind === "logement" && hoursBefore >= settings.lodgingPartialHours)
    return { amount: extra + Math.round((held * settings.partialPct) / 100), rule: `${settings.partialPct} % de l'acompte remboursé` };
  return { amount: extra, rule: "Acompte acquis" };
}

/** Heures avant l'arrivée (heure du Bénin, UTC+1). */
export const hoursUntil = (date, time, now = Date.now()) => (new Date(`${date}T${time}:00+01:00`).getTime() - now) / 3600000;

/* ---------- Disponibilité (BE-10) ---------- */

/** Le jour de départ est libre pour l'arrivée suivante. */
const overlaps = (a, b) => a.from < b.to && b.from < a.to;

export const lodgingFree = (db, id, range, ignore) =>
  !db.bookings.some((b) => b.id !== ignore && b.kind === "logement" && b.itemId === id && HOLDING.includes(b.status) && overlaps(b, range)) &&
  !db.blocks.some((b) => b.kind === "logement" && b.itemId === id && overlaps(b, range));

export const vehicleFree = (db, id, range, ignore) =>
  db.vehicles.some((v) => v.id === id && v.available) &&
  !db.bookings.some((b) => b.id !== ignore && b.vehicleId === id && HOLDING.includes(b.status) && overlaps(b, range)) &&
  !db.blocks.some((b) => b.kind === "vehicule" && b.itemId === id && overlaps(b, range));

export const freeVehicles = (db, categoryId, range, ignore) =>
  db.vehicles.filter((v) => v.categoryId === categoryId && vehicleFree(db, v.id, range, ignore));

/** Une catégorie est libre s'il reste plus de véhicules libres que de réservations encore sans véhicule. */
export function itemFree(db, kind, itemId, range, ignore) {
  if (kind === "logement") return lodgingFree(db, itemId, range, ignore);
  const waiting = db.bookings.filter(
    (b) => b.id !== ignore && b.kind === "vehicule" && b.itemId === itemId && !b.vehicleId && HOLDING.includes(b.status) && overlaps(b, range),
  ).length;
  return freeVehicles(db, itemId, range, ignore).length > waiting;
}

/* ---------- Partenaires (BE-30) ---------- */

/** Relevé du mois : locations clôturées, hors frais, chauffeur et livraison. Règle à confirmer (point ouvert n° 10). */
export function statement(db, partner, ym) {
  const rows = db.bookings
    .filter((b) => b.status === "terminee" && b.to.startsWith(ym))
    .filter((b) => {
      const owned = b.kind === "logement" ? db.listings.find((l) => l.id === b.itemId) : db.vehicles.find((v) => v.id === b.vehicleId);
      return owned?.partnerId === partner.id;
    })
    .map((b) => {
      const commission = Math.round((b.price.rental * partner.commission) / 100);
      return { booking: b, rental: b.price.rental, commission, due: b.price.rental - commission };
    });
  const sum = (key) => rows.reduce((total, r) => total + r[key], 0);
  return { rows, rental: sum("rental"), commission: sum("commission"), due: sum("due") };
}

/** Prochaine échéance d'un abonnement. */
export function nextDue(date, frequency) {
  if (frequency === "hebdomadaire") return addDays(date, 7);
  const [y, m, d] = date.split("-").map(Number);
  const step = frequency === "trimestrielle" ? 3 : 1;
  const last = new Date(Date.UTC(y, m - 1 + step + 1, 0)).getUTCDate();
  return new Date(Date.UTC(y, m - 1 + step, Math.min(d, last))).toISOString().slice(0, 10);
}
