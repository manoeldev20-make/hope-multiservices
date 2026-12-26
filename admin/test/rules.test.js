import assert from "node:assert/strict";
import { test } from "node:test";
import { createSeed } from "../src/data/seed.js";
import { toCsv } from "../src/lib/export.js";
import { addDays, toDay } from "../src/lib/format.js";
import { BOOKING_FLOW, HOLDING, can, canSeeRequest, itemFree, lodgingFree, nextDue, quote, refundFor, vehicleFree } from "../src/lib/rules.js";
import * as m from "../src/store/mutations.js";

const setup = (role = "administrateur") => {
  const db = createSeed();
  const ctx = { user: { id: "t", name: "Test", role }, now: Date.now(), id: (p) => `${p}-${(db.seq += 1)}`, log: (action, object) => db.log.push({ action, object, by: "Test" }) };
  return { db, ctx, get: (id) => db.bookings.find((b) => b.id === id) };
};
const settings = createSeed().settings;

test("prix : haute saison, réduction et frais", () => {
  const item = { id: "x", price: 100, cleaningFee: 50, extraGuestFee: 10, includedGuests: 2, caution: 500 };
  const rules = {
    settings,
    seasons: [{ id: "s", kind: "logement", targetId: "x", label: "Fête", from: "2027-01-06", to: "2027-01-09", price: 200, minStay: 3 }],
    reductions: [{ kind: "logement", targetId: "", days: 7, pct: 10 }],
  };
  // 5 nuits à 100 + 3 nuits à 200 = 1100 ; -10 % = 990 ; ménage 50 ; 1 personne en plus × 8 nuits × 10 = 80
  const q = quote({ kind: "logement", item, from: "2027-01-01", to: "2027-01-09", guests: 3 }, rules);
  assert.deepEqual([q.units, q.rental, q.total, q.deposit, q.balance, q.minStay], [8, 990, 1120, 336, 784, 3]);
  assert.equal(quote({ kind: "logement", item, from: "2027-01-09", to: "2027-01-09" }, rules), null);
});

test("véhicule : pas de caution avec chauffeur", () => {
  const db = createSeed();
  const item = db.categories[0];
  const base = { kind: "vehicule", item, from: "2026-06-01", to: "2026-06-03" };
  assert.equal(quote({ ...base, withDriver: true }, db).caution, 0);
  assert.equal(quote({ ...base, withDriver: false }, db).caution, 150000);
});

test("annulation : trois paliers", () => {
  const r = (kind, hoursBefore, paid = 300) => refundFor({ kind, hoursBefore, paid, deposit: 300 }, settings).amount;
  assert.deepEqual([r("logement", 168), r("logement", 167), r("logement", 48), r("logement", 47)], [300, 150, 150, 0]);
  assert.deepEqual([r("vehicule", 48), r("vehicule", 47)], [300, 0]);
  assert.equal(r("logement", 10, 1000), 700);
});

test("droits par rôle", () => {
  assert.ok(!can("rh", "bookings.edit") && can("rh", "jobs.edit") && can("rh", "exports.applications"));
  assert.ok(can("gestionnaire", "refunds.propose") && !can("gestionnaire", "refunds.validate") && !can("comptabilite", "payments.edit"));
  assert.ok(!canSeeRequest("gestionnaire", { brand: "signature" }) && canSeeRequest("responsable", { brand: "signature" }));
  const { db, ctx } = setup("comptabilite");
  assert.throws(() => m.bookingConfirm(db, { id: "b1" }, ctx), /rôle/);
});

test("données de démo sans double réservation, chaque statut existe", () => {
  const db = createSeed();
  for (const b of db.bookings.filter((x) => HOLDING.includes(x.status))) {
    assert.ok(b.kind === "logement" ? lodgingFree(db, b.itemId, b, b.id) : !b.vehicleId || vehicleFree(db, b.vehicleId, b, b.id), b.ref);
    assert.ok(BOOKING_FLOW[b.status]);
  }
});

test("parcours complet d'un logement (T-05)", () => {
  const { db, ctx, get } = setup();
  m.bookingConfirm(db, { id: "b1" }, ctx);
  assert.equal(get("b1").status, "attente_acompte");
  const pending = () => db.links.find((l) => l.bookingId === "b1" && l.status === "envoye");
  m.paymentOffline(db, { linkId: pending().id, method: "especes", reference: "" }, ctx);
  assert.equal(get("b1").status, "confirmee");
  assert.throws(() => m.bookingHandover(db, { id: "b1", caution: true }, ctx), /solde/);
  m.bookingBalanceLink(db, { id: "b1" }, ctx);
  m.paymentOffline(db, { linkId: pending().id, method: "especes", reference: "" }, ctx);
  assert.throws(() => m.bookingHandover(db, { id: "b1", caution: false }, ctx), /caution/);
  m.bookingHandover(db, { id: "b1", caution: true }, ctx);
  assert.throws(() => m.bookingClose(db, { id: "b1", retained: 1000, reason: "" }, ctx), /Motif/);
  m.bookingClose(db, { id: "b1", retained: 0, reason: "" }, ctx);
  assert.equal(get("b1").status, "terminee");
  assert.throws(() => m.bookingConfirm(db, { id: "b1" }, ctx), /impossible/);
  const numbers = db.invoices.map((i) => Number(i.number.split("-")[2])).sort((a, b) => a - b);
  assert.deepEqual(numbers, numbers.map((_, i) => i + 1));
});

test("véhicule : attribution et permis (T-06)", () => {
  const { db, ctx, get } = setup();
  assert.throws(() => m.bookingConfirm(db, { id: "b2" }, ctx), /véhicule/);
  assert.throws(() => m.bookingAssign(db, { id: "b2", vehicleId: "v4" }, ctx), /libre/);
  m.bookingAssign(db, { id: "b2", vehicleId: "v2" }, ctx);
  m.bookingConfirm(db, { id: "b2" }, ctx);
  const pay = () => m.paymentOffline(db, { linkId: db.links.find((l) => l.bookingId === "b2" && l.status === "envoye").id, method: "especes", reference: "" }, ctx);
  pay();
  m.bookingBalanceLink(db, { id: "b2" }, ctx);
  pay();
  db.customers.find((c) => c.id === "c2").documents = [];
  assert.throws(() => m.bookingHandover(db, { id: "b2", caution: true }, ctx), /permis/);
  assert.equal(get("b2").status, "confirmee");
});

test("annulation, validation puis exécution du remboursement (T-09)", () => {
  const { db, ctx } = setup();
  m.bookingCancel(db, { id: "b4", reason: "Test" }, ctx);
  assert.ok(!db.refunds.some((r) => r.bookingId === "b4"), "moins de 48 h : acompte acquis");
  m.refundDecide(db, { id: "ref1", approve: true, amount: db.refunds[0].computed, note: "" }, ctx);
  m.refundExecute(db, { id: "ref1" }, ctx);
  assert.equal(db.refunds[0].status, "execute");
});

test("expiration du lien d'acompte (T-10) et candidatures de 12 mois (T-03)", () => {
  const { db, ctx, get } = setup();
  m.tick(db, null, { ...ctx, now: ctx.now + 30 * 86400000 });
  assert.equal(get("b9").status, "expiree");
  assert.equal(get("b8").status, "attente_acompte", "un paiement à vérifier suspend l'expiration");
  assert.ok(!db.applications.some((a) => a.id === "a7"));
});

test("prolongation : la différence est facturée (T-11)", () => {
  const { db, ctx, get } = setup();
  const b = get("b5");
  const before = b.price.total;
  m.bookingExtend(db, { id: "b5", to: addDays(b.to, 1) }, ctx);
  assert.equal(db.links.at(-1).amount, b.price.total - before);
});

test("abonnement : l'échéance payée génère la suivante (T-14)", () => {
  const { db, ctx } = setup();
  const link = db.links.find((l) => l.dueId === "due1-2");
  m.paymentOffline(db, { linkId: link.id, method: "especes", reference: "" }, ctx);
  assert.equal(db.subscriptions[0].dues.at(-1).status, "a_venir");
  assert.equal(nextDue("2027-01-31", "mensuelle"), "2027-02-28");
});

test("saisie : dates prises refusées, dates libres acceptées", () => {
  const { db, ctx } = setup();
  const data = { customerId: "c1", kind: "logement", itemId: "villa-olympe", from: toDay(), to: addDays(toDay(), 3), guests: 2 };
  assert.throws(() => m.bookingCreate(db, data, ctx), /disponibles/);
  const free = { ...data, from: addDays(toDay(), 100), to: addDays(toDay(), 103) };
  assert.ok(itemFree(db, "logement", "villa-olympe", free));
  assert.ok(m.bookingCreate(db, free, ctx));
});

test("CSV : formules neutralisées, téléphones intacts", () => {
  const csv = toCsv([{ label: "A", value: (r) => r }], ["=1+1", "+229 01 00", "+cmd", 'a;"b"', "x\n=y"]);
  assert.equal(csv, '\uFEFFA\r\n\'=1+1\r\n+229 01 00\r\n\'+cmd\r\n"a;""b"""\r\n"x\n=y"');
});
