/**
 * Toutes les actions du tableau de bord, une fonction par action.
 * Aujourd'hui elles modifient des données locales de démonstration ; pour brancher le serveur, il suffit de
 * remplacer chaque fonction par l'appel API indiqué (chemins du cahier des charges, §6).
 *
 * Signature : (db, données, ctx) => résultat. db est une copie modifiable ; ctx = { user, now, id, log }.
 * Une erreur levée annule toute l'action et son message s'affiche à l'écran.
 */
import { addDays, digits, fcfa, formatDay, toDay } from "../lib/format.js";
import { APPLICATION_STATUS, BOOKING_STATUS, METHODS, REQUEST_STATUS, SUBSCRIPTION_STATUS } from "../lib/labels.js";
import { can, canMove, canSeeRequest, freeVehicles, hoursUntil, itemFree, lodgingFree, nextDue, quote, refundFor, statement, vehicleFree } from "../lib/rules.js";

const H = 3600000;
const need = (ctx, right) => {
  if (!can(ctx.user.role, right)) throw new Error("Votre rôle ne permet pas cette action.");
};
const find = (list, id) => {
  const found = list.find((x) => x.id === id);
  if (!found) throw new Error("Cet élément n'existe plus.");
  return found;
};
const itemOf = (db, kind, id) => find(kind === "logement" ? db.listings : db.categories, id);
const stampOf = (ctx) => new Date(ctx.now).toISOString();
const trace = (target, ctx, text) => target.history.push({ at: stampOf(ctx), by: ctx.user.name, text });

function move(db, booking, status, ctx, action, text = action) {
  if (!canMove(booking.status, status))
    throw new Error(`Passage impossible de « ${BOOKING_STATUS[booking.status].label} » à « ${BOOKING_STATUS[status].label} ».`);
  ctx.log(action, `Réservation ${booking.ref}`, BOOKING_STATUS[booking.status].label, BOOKING_STATUS[status].label);
  booking.status = status;
  trace(booking, ctx, text);
}

function newLink(db, ctx, data, hours = db.settings.linkHours) {
  const id = ctx.id("l");
  const link = { id, token: `demo-${id}`, bookingId: null, dueId: null, status: "envoye", sentCount: 1, createdAt: stampOf(ctx), expiresAt: new Date(ctx.now + hours * H).toISOString(), ...data };
  db.links.push(link);
  return link;
}

const expireLinks = (db, bookingId) =>
  db.links.filter((l) => l.bookingId === bookingId && l.status === "envoye").forEach((l) => (l.status = "expire"));

/** Un paiement reçu : solde le lien, émet la facture et fait avancer la réservation ou l'échéance. */
function settle(db, payment, ctx) {
  payment.status = "recu";
  const link = db.links.find((l) => l.id === payment.linkId);
  if (link) link.status = "paye";
  const last = db.invoices.reduce((max, i) => Math.max(max, Number(i.number.split("-")[2])), 0);
  const booking = db.bookings.find((b) => b.id === payment.bookingId);
  const ht = Math.round(payment.amount / (1 + db.settings.vatPct / 100));
  payment.invoiceNo = `FAC-${toDay(ctx.now).slice(0, 4)}-${String(last + 1).padStart(4, "0")}`;
  db.invoices.push({
    number: payment.invoiceNo, paymentId: payment.id, customerId: payment.customerId, at: stampOf(ctx), label: payment.label,
    ttc: payment.amount, ht, vat: payment.amount - ht, vatPct: db.settings.vatPct, total: booking?.price.total ?? payment.amount,
    remaining: booking ? Math.max(0, booking.price.total - paidOn(db, booking.id)) : 0,
  });
  if (booking) {
    trace(booking, ctx, `${payment.label} reçu (${METHODS[payment.method]})`);
    if (payment.object === "acompte" && booking.status === "attente_acompte") move(db, booking, "confirmee", ctx, "Acompte reçu, réservation confirmée");
  }
  if (payment.dueId) {
    const subscription = db.subscriptions.find((s) => s.dues.some((d) => d.id === payment.dueId));
    const due = subscription.dues.find((d) => d.id === payment.dueId);
    due.status = "payee";
    if (subscription.status === "actif" && !subscription.dues.some((d) => d.date > due.date))
      subscription.dues.push({ id: ctx.id("due"), date: nextDue(due.date, subscription.frequency), amount: subscription.amount, status: "a_venir" });
  }
}

export const paidOn = (db, bookingId) => db.payments.filter((p) => p.bookingId === bookingId && p.status === "recu").reduce((sum, p) => sum + p.amount, 0);

/** Champ obligatoire vide → message clair. */
const required = (data, labels) => {
  for (const [key, label] of Object.entries(labels)) if (!String(data[key] ?? "").trim()) throw new Error(`Renseignez « ${label} ».`);
};

/** Ajout (sans id) ou modification dans une liste, avec trace. */
function upsert(list, data, ctx, prefix, name) {
  if (data.id) {
    Object.assign(find(list, data.id), data);
    ctx.log("Modification", name);
    return data.id;
  }
  const id = ctx.id(prefix);
  list.push({ ...data, id });
  ctx.log("Création", name);
  return id;
}

/* ---------- Demandes : /admin/requests ---------- */

const requestFor = (db, id, ctx) => {
  const request = find(db.requests, id);
  if (!canSeeRequest(ctx.user.role, request)) throw new Error("Votre rôle ne permet pas d'ouvrir cette demande.");
  return request;
};
export function requestStatus(db, { id, status }, ctx) {
  const r = requestFor(db, id, ctx);
  ctx.log("Statut de la demande modifié", `Demande ${r.ref}`, REQUEST_STATUS[r.status].label, REQUEST_STATUS[status].label);
  r.status = status;
  trace(r, ctx, `Statut : ${REQUEST_STATUS[status].label}`);
}
export function requestTake(db, { id }, ctx) {
  const r = requestFor(db, id, ctx);
  ctx.log("Demande prise en charge", `Demande ${r.ref}`, r.assignedTo, ctx.user.name);
  r.assignedTo = ctx.user.name;
  if (r.status === "nouvelle") r.status = "en_cours";
  trace(r, ctx, "Prise en charge");
}
export function requestNote(db, { id, text }, ctx) {
  requestFor(db, id, ctx).notes.push({ by: ctx.user.name, at: stampOf(ctx), text });
}

/* ---------- Réservations : /admin/bookings ---------- */

export function bookingCreate(db, data, ctx) {
  need(ctx, "bookings.edit");
  required(data, { customerId: "Client", itemId: "Bien ou catégorie", from: "Arrivée", to: "Départ" });
  const item = itemOf(db, data.kind, data.itemId);
  if (data.from < toDay(ctx.now)) throw new Error("La date d'arrivée est déjà passée.");
  const q = quote({ ...data, item }, db);
  if (!q) throw new Error("Le départ doit être après l'arrivée.");
  if (q.units < q.minStay) throw new Error(`Durée minimum sur cette période : ${q.minStay} ${data.kind === "logement" ? "nuits" : "jours"}.`);
  if (data.kind === "logement" && data.guests > item.guests) throw new Error(`Ce logement accueille ${item.guests} personnes au maximum.`);
  if (!itemFree(db, data.kind, data.itemId, data)) throw new Error("Ces dates ne sont pas disponibles.");
  const id = ctx.id("b");
  const { units, minStay, ...price } = q;
  const terms = db.terms.at(-1);
  const booking = {
    id, ref: `HMS-${1000 + db.seq}`, customerId: data.customerId, kind: data.kind, itemId: data.itemId, vehicleId: null, from: data.from, to: data.to,
    fromTime: data.kind === "logement" ? db.settings.checkIn : "09:00", toTime: data.kind === "logement" ? db.settings.checkOut : "09:00",
    guests: data.guests, withDriver: data.kind === "vehicule" && data.withDriver, delivery: data.kind === "vehicule" && data.delivery, price,
    status: "a_confirmer", createdAt: stampOf(ctx), termsVersion: terms.number, termsAt: null, linkDeadline: null, cautionState: null, cautionRetained: 0, cautionReason: "",
    proposal: null, source: "equipe", notes: [], history: [],
  };
  trace(booking, ctx, "Réservation saisie par l'équipe");
  db.bookings.push(booking);
  ctx.log("Réservation saisie", `Réservation ${booking.ref}`);
  return id;
}

export function bookingAssign(db, { id, vehicleId }, ctx) {
  need(ctx, "bookings.edit");
  const b = find(db.bookings, id);
  if (!["a_confirmer", "attente_acompte", "confirmee"].includes(b.status)) throw new Error("Le véhicule ne peut plus être changé à cette étape.");
  if (!freeVehicles(db, b.itemId, b, b.id).some((v) => v.id === vehicleId)) throw new Error("Ce véhicule n'est pas libre à ces dates.");
  const vehicle = find(db.vehicles, vehicleId);
  const before = db.vehicles.find((v) => v.id === b.vehicleId);
  b.vehicleId = vehicleId;
  trace(b, ctx, `Véhicule attribué : ${vehicle.model} (${vehicle.plate})`);
  ctx.log("Véhicule attribué", `Réservation ${b.ref}`, before?.model ?? "", vehicle.model);
}

export function bookingConfirm(db, { id }, ctx) {
  need(ctx, "bookings.edit");
  const b = find(db.bookings, id);
  if (b.kind === "vehicule" && !b.vehicleId) throw new Error("Attribuez d'abord un véhicule.");
  const free = b.kind === "logement" ? lodgingFree(db, b.itemId, b, b.id) : vehicleFree(db, b.vehicleId, b, b.id);
  if (!free) throw new Error("Ces dates ne sont plus disponibles. Proposez autre chose au client.");
  move(db, b, "attente_acompte", ctx, "Réservation confirmée", "Réservation confirmée, lien d'acompte envoyé");
  b.linkDeadline = newLink(db, ctx, { bookingId: b.id, customerId: b.customerId, object: "acompte", label: `Acompte ${b.ref}`, amount: b.price.deposit }).expiresAt;
}

export function bookingRefuse(db, { id, reason }, ctx) {
  need(ctx, "bookings.edit");
  required({ reason }, { reason: "Motif" });
  move(db, find(db.bookings, id), "refusee", ctx, "Réservation refusée", `Demande refusée : ${reason}`);
}

export function bookingPropose(db, { id, itemId, from, to, text }, ctx) {
  need(ctx, "bookings.edit");
  const b = find(db.bookings, id);
  required({ itemId, from, to }, { itemId: "Bien proposé", from: "Arrivée", to: "Départ" });
  if (to <= from) throw new Error("Le départ doit être après l'arrivée.");
  if (!itemFree(db, b.kind, itemId, { from, to }, b.id)) throw new Error("Ce bien n'est pas libre à ces dates.");
  move(db, b, "proposition", ctx, "Autre proposition envoyée", "Autre proposition envoyée au client");
  b.proposal = { itemId, from, to, text, at: stampOf(ctx) };
}

/** Le client accepte : la réservation prend les nouvelles dates et un nouveau prix, puis revient « à confirmer ». */
export function bookingProposalAccepted(db, { id }, ctx) {
  need(ctx, "bookings.edit");
  const b = find(db.bookings, id);
  const { itemId, from, to } = b.proposal;
  if (!itemFree(db, b.kind, itemId, { from, to }, b.id)) throw new Error("Ce bien n'est plus libre à ces dates.");
  move(db, b, "a_confirmer", ctx, "Proposition acceptée par le client");
  const { units, minStay, ...price } = quote({ ...b, from, to, item: itemOf(db, b.kind, itemId) }, db);
  Object.assign(b, { itemId, from, to, price, vehicleId: null, proposal: null, createdAt: stampOf(ctx) });
}

export function bookingHandover(db, { id, caution }, ctx) {
  need(ctx, "bookings.edit");
  const b = find(db.bookings, id);
  if (b.price.total > paidOn(db, b.id)) throw new Error("Le solde doit être payé avant la remise des clés.");
  if (b.price.caution && !caution) throw new Error("Confirmez la réception de la caution.");
  if (b.kind === "vehicule" && !b.withDriver && !find(db.customers, b.customerId).documents.some((d) => d.type === "Permis de conduire"))
    throw new Error("Le permis de conduire est obligatoire sans chauffeur.");
  move(db, b, "en_cours", ctx, "Clés remises");
  if (b.price.caution) b.cautionState = "recue";
}

export function bookingClose(db, { id, retained, reason }, ctx) {
  need(ctx, "bookings.edit");
  const b = find(db.bookings, id);
  if (!(retained >= 0 && retained <= b.price.caution)) throw new Error(`La retenue doit être comprise entre 0 et ${fcfa(b.price.caution)}.`);
  if (retained) required({ reason }, { reason: "Motif de la retenue" });
  if (b.price.total > paidOn(db, b.id)) throw new Error("Il reste un montant à payer sur cette réservation.");
  move(db, b, "terminee", ctx, "Réservation clôturée", retained ? `Réservation clôturée, ${fcfa(retained)} retenus : ${reason}` : "Réservation clôturée");
  Object.assign(b, { cautionState: b.price.caution ? "rendue" : null, cautionRetained: retained, cautionReason: reason });
  expireLinks(db, b.id);
}

/** Lien de paiement du solde. */
export function bookingBalanceLink(db, { id }, ctx) {
  need(ctx, "payments.edit");
  const b = find(db.bookings, id);
  const amount = b.price.total - paidOn(db, b.id);
  if (amount <= 0) throw new Error("Tout est déjà payé.");
  if (db.links.some((l) => l.bookingId === id && l.status === "envoye")) throw new Error("Un lien est déjà en attente de paiement.");
  newLink(db, ctx, { bookingId: id, customerId: b.customerId, object: "solde", label: `Solde ${b.ref}`, amount });
  trace(b, ctx, "Lien de solde envoyé");
}

/** Nouveau prix calculé sur toute la durée ; le client paie la différence (BE-14). */
export function extensionQuote(db, b, to) {
  const next = quote({ ...b, to, item: itemOf(db, b.kind, b.itemId) }, db);
  return next && to > b.to ? { next, diff: Math.max(0, next.total - b.price.total) } : null;
}
export function bookingExtend(db, { id, to }, ctx) {
  need(ctx, "bookings.edit");
  const b = find(db.bookings, id);
  if (!["confirmee", "en_cours"].includes(b.status)) throw new Error("Seule une réservation confirmée ou en cours peut être prolongée.");
  const ext = extensionQuote(db, b, to);
  if (!ext) throw new Error("La nouvelle date doit être après le départ actuel.");
  const range = { from: b.from, to };
  if (!(b.kind === "logement" ? lodgingFree(db, b.itemId, range, b.id) : vehicleFree(db, b.vehicleId, range, b.id))) throw new Error("Le bien n'est pas libre jusqu'à cette date.");
  ctx.log("Réservation prolongée", `Réservation ${b.ref}`, formatDay(b.to), formatDay(to));
  const total = b.price.total + ext.diff;
  b.price = { ...b.price, lines: ext.next.total >= b.price.total ? ext.next.lines : b.price.lines, rental: Math.max(b.price.rental, ext.next.rental), total, balance: total - b.price.deposit };
  b.to = to;
  if (ext.diff) newLink(db, ctx, { bookingId: id, customerId: b.customerId, object: "prolongation", label: `Prolongation ${b.ref}`, amount: ext.diff });
  trace(b, ctx, `Prolongée jusqu'au ${formatDay(to)}${ext.diff ? `, lien de ${fcfa(ext.diff)} envoyé` : ""}`);
}

export function cancelPreview(db, b, now = Date.now()) {
  const paid = paidOn(db, b.id);
  return { paid, ...refundFor({ kind: b.kind, hoursBefore: hoursUntil(b.from, b.fromTime, now), paid, deposit: b.price.deposit }, db.settings) };
}
export function bookingCancel(db, { id, reason }, ctx) {
  need(ctx, "bookings.edit");
  required({ reason }, { reason: "Motif" });
  const b = find(db.bookings, id);
  const { amount, rule, paid } = cancelPreview(db, b, ctx.now);
  move(db, b, "annulee", ctx, "Réservation annulée", `Réservation annulée : ${reason}`);
  expireLinks(db, id);
  if (paid && amount) {
    const payment = db.payments.find((p) => p.bookingId === id && p.status === "recu");
    db.refunds.push({ id: ctx.id("ref"), bookingId: id, paymentId: payment.id, customerId: b.customerId, computed: amount, approved: amount, rule, reason, status: "a_valider", at: stampOf(ctx), proposedBy: ctx.user.name, validatedBy: "", executedBy: "", note: "" });
  }
}
export function bookingNote(db, { id, text }, ctx) {
  need(ctx, "bookings.edit");
  find(db.bookings, id).notes.push({ by: ctx.user.name, at: stampOf(ctx), text });
}

/* ---------- Planning : /admin/calendar ---------- */

export function blockAdd(db, data, ctx) {
  need(ctx, "planning.edit");
  required(data, { itemId: "Bien", from: "Début", to: "Fin" });
  if (data.to <= data.from) throw new Error("La fin doit être après le début.");
  const taken = data.kind === "logement" ? !lodgingFree(db, data.itemId, data) : !vehicleFree(db, data.itemId, data);
  if (taken) throw new Error("Une réservation ou un blocage occupe déjà ces dates.");
  db.blocks.push({ ...data, id: ctx.id("k") });
  ctx.log("Dates bloquées", data.name, "", `${formatDay(data.from)} → ${formatDay(data.to)}`);
}
export function blockRemove(db, { id, name }, ctx) {
  need(ctx, "planning.edit");
  const block = find(db.blocks, id);
  db.blocks = db.blocks.filter((b) => b !== block);
  ctx.log("Dates libérées", name, `${formatDay(block.from)} → ${formatDay(block.to)}`);
}

/* ---------- Paiements : /admin/payment-links, /admin/payments ---------- */

export function linkCreate(db, { customerId, label, amount, hours }, ctx) {
  need(ctx, "payments.edit");
  required({ customerId, label }, { customerId: "Client", label: "Objet" });
  if (!(Number.isInteger(amount) && amount > 0)) throw new Error("Indiquez un montant en FCFA.");
  newLink(db, ctx, { customerId, object: "libre", label, amount }, hours);
  ctx.log("Lien de paiement créé", label, "", fcfa(amount));
}
export function linkResend(db, { id }, ctx) {
  need(ctx, "payments.edit");
  const link = find(db.links, id);
  if (link.status === "paye") throw new Error("Ce lien est déjà payé.");
  const booking = db.bookings.find((b) => b.id === link.bookingId);
  if (link.status === "expire" && booking && !["attente_acompte", "confirmee", "en_cours"].includes(booking.status)) throw new Error("La réservation n'est plus active : saisissez-en une nouvelle.");
  link.sentCount += 1;
  if (link.status === "expire") Object.assign(link, { status: "envoye", expiresAt: new Date(ctx.now + db.settings.linkHours * H).toISOString() });
  ctx.log("Lien de paiement renvoyé", link.label);
}
export function paymentOffline(db, { linkId, method, reference }, ctx) {
  need(ctx, "payments.edit");
  const link = find(db.links, linkId);
  if (link.status !== "envoye") throw new Error("Ce lien n'est plus en attente de paiement.");
  const id = ctx.id("pay");
  const payment = { id, ref: `PAY-${String(db.payments.length + 1).padStart(4, "0")}`, linkId, bookingId: link.bookingId, dueId: link.dueId, customerId: link.customerId, label: link.label, object: link.object, amount: link.amount, fee: 0, method, online: false, kkiapayRef: reference, status: "recu", at: stampOf(ctx), invoiceNo: null };
  db.payments.push(payment);
  settle(db, payment, ctx);
  ctx.log("Paiement hors ligne saisi", link.label, "", `${fcfa(link.amount)} · ${METHODS[method]}`);
}
/** Démonstration : le serveur interrogera KkiaPay ; ici la vérification réussit toujours. */
export function paymentVerify(db, { id }, ctx) {
  need(ctx, "payments.edit");
  const payment = find(db.payments, id);
  if (payment.status !== "a_verifier") throw new Error("Ce paiement est déjà vérifié.");
  settle(db, payment, ctx);
  ctx.log("Paiement vérifié (simulation)", payment.label, "À vérifier", "Reçu");
}

/* ---------- Remboursements : /admin/refunds ---------- */

export function refundPropose(db, { paymentId, amount, reason }, ctx) {
  need(ctx, "refunds.propose");
  const payment = find(db.payments, paymentId);
  required({ reason }, { reason: "Motif" });
  const already = db.refunds.filter((r) => r.paymentId === paymentId && r.status !== "refuse").reduce((s, r) => s + r.approved, 0);
  if (!(Number.isInteger(amount) && amount > 0 && amount <= payment.amount - already)) throw new Error(`Montant possible : jusqu'à ${fcfa(payment.amount - already)}.`);
  db.refunds.push({ id: ctx.id("ref"), bookingId: payment.bookingId, paymentId, customerId: payment.customerId, computed: amount, approved: amount, rule: "Montant proposé par l'équipe", reason, status: "a_valider", at: stampOf(ctx), proposedBy: ctx.user.name, validatedBy: "", executedBy: "", note: "" });
  ctx.log("Remboursement proposé", payment.label, "", fcfa(amount));
}
export function refundDecide(db, { id, approve, amount, note }, ctx) {
  need(ctx, "refunds.validate");
  const r = find(db.refunds, id);
  if (r.status !== "a_valider") throw new Error("Ce remboursement est déjà traité.");
  if (approve && !(Number.isInteger(amount) && amount > 0 && amount <= r.computed)) throw new Error(`Le montant validé doit être compris entre 1 et ${fcfa(r.computed)}.`);
  if (!approve) required({ note }, { note: "Motif du refus" });
  Object.assign(r, { status: approve ? "a_executer" : "refuse", validatedBy: ctx.user.name, note, approved: approve ? amount : r.approved });
  ctx.log(approve ? "Remboursement validé" : "Remboursement refusé", find(db.payments, r.paymentId).label, "À valider", approve ? fcfa(amount) : "Refusé");
}
export function refundExecute(db, { id }, ctx) {
  need(ctx, "refunds.execute");
  const r = find(db.refunds, id);
  if (r.status !== "a_executer") throw new Error("Ce remboursement n'est pas à exécuter.");
  Object.assign(r, { status: "execute", executedBy: ctx.user.name, executedAt: stampOf(ctx) });
  ctx.log("Remboursement exécuté", find(db.payments, r.paymentId).label, "Validé", fcfa(r.approved));
}

/* ---------- Clients : /admin/customers ---------- */

export function customerSave(db, data, ctx) {
  need(ctx, "customers.edit");
  required(data, { name: "Nom", phone: "Téléphone WhatsApp", email: "E-mail" });
  if (!/^\S+@\S+\.\S+$/.test(data.email)) throw new Error("L'adresse e-mail n'est pas valide.");
  if (digits(data.phone).length < 8) throw new Error("Le numéro de téléphone est trop court.");
  if (data.kind === "entreprise") required(data, { company: "Raison sociale" });
  if (db.customers.some((c) => c.id !== data.id && c.email.toLowerCase() === data.email.toLowerCase())) throw new Error("Un client utilise déjà cette adresse e-mail.");
  if (data.id) return upsert(db.customers, data, ctx, "c", data.name);
  return upsert(db.customers, { ...data, emailVerified: false, activated: false, createdAt: stampOf(ctx), documents: [], notes: [], consents: [] }, ctx, "c", data.name);
}
export function customerNote(db, { id, text }, ctx) {
  need(ctx, "customers.edit");
  find(db.customers, id).notes.push({ by: ctx.user.name, at: stampOf(ctx), text });
}
/** L'ouverture d'une pièce est tracée. */
export function documentOpen(db, { id, documentId }, ctx) {
  need(ctx, "customers.edit");
  const c = find(db.customers, id);
  ctx.log("Pièce ouverte", `${c.name} · ${find(c.documents, documentId).type}`);
}

/* ---------- Abonnements : /admin/subscriptions ---------- */

export function subscriptionCreate(db, data, ctx) {
  need(ctx, "subscriptions.edit");
  required(data, { customerId: "Client", service: "Prestation", start: "Première échéance" });
  if (!(Number.isInteger(data.amount) && data.amount > 0)) throw new Error("Indiquez un montant en FCFA.");
  const { start, ...rest } = data;
  db.subscriptions.push({ ...rest, id: ctx.id("sub"), status: "actif", startedAt: toDay(ctx.now), dues: [{ id: ctx.id("due"), date: start, amount: data.amount, status: "a_venir" }] });
  ctx.log("Abonnement créé", data.service, "", fcfa(data.amount));
}
export function subscriptionStatus(db, { id, status }, ctx) {
  need(ctx, "subscriptions.edit");
  const s = find(db.subscriptions, id);
  if (s.status === "resilie") throw new Error("Cet abonnement est résilié.");
  ctx.log("Abonnement modifié", s.service, SUBSCRIPTION_STATUS[s.status].label, SUBSCRIPTION_STATUS[status].label);
  s.status = status;
  if (status === "actif" && !s.dues.some((d) => d.status !== "payee")) {
    let date = s.dues.at(-1).date;
    while (date <= toDay(ctx.now)) date = nextDue(date, s.frequency);
    s.dues.push({ id: ctx.id("due"), date, amount: s.amount, status: "a_venir" });
  }
}
export function subscriptionRemind(db, { id, dueId }, ctx) {
  need(ctx, "subscriptions.edit");
  const s = find(db.subscriptions, id);
  const due = find(s.dues, dueId);
  const link = db.links.find((l) => l.dueId === dueId && l.status !== "paye");
  if (link) {
    link.sentCount += 1;
    if (link.status === "expire") Object.assign(link, { status: "envoye", expiresAt: new Date(ctx.now + 72 * H).toISOString() });
  } else newLink(db, ctx, { customerId: s.customerId, dueId, object: "echeance", label: `Échéance · ${s.service}`, amount: due.amount }, 72);
  if (due.status === "a_venir") due.status = "lien_envoye";
  ctx.log("Échéance relancée", s.service, "", formatDay(due.date));
}

/* ---------- Catalogue : /admin/listings, /admin/vehicle-categories, /admin/vehicles ---------- */

const positive = (data, labels) => {
  for (const [key, label] of Object.entries(labels)) if (!(Number.isInteger(data[key]) && data[key] >= 0)) throw new Error(`« ${label} » doit être un nombre entier positif.`);
};
export function listingSave(db, data, ctx) {
  need(ctx, "listings.edit");
  required({ title: data.title.fr, area: data.area, partnerId: data.partnerId }, { title: "Titre français", area: "Quartier", partnerId: "Partenaire" });
  positive(data, { price: "Prix par nuit", caution: "Caution", cleaningFee: "Frais de ménage", extraGuestFee: "Personne en plus", guests: "Capacité", includedGuests: "Personnes incluses", bedrooms: "Chambres" });
  if (!data.price || !data.guests) throw new Error("Le prix et la capacité doivent être supérieurs à 0.");
  if (data.published && !data.photos.length) throw new Error("Ajoutez au moins une photo avant de publier.");
  return upsert(db.listings, data, ctx, "log", data.title.fr);
}
export function listingPublish(db, { id, published }, ctx) {
  need(ctx, "listings.edit");
  const l = find(db.listings, id);
  if (published && !l.photos.length) throw new Error("Ajoutez au moins une photo avant de publier.");
  l.published = published;
  ctx.log(published ? "Logement publié" : "Logement masqué", l.title.fr);
}
export function categorySave(db, data, ctx) {
  need(ctx, "vehicles.edit");
  required(data, { name: "Nom" });
  positive(data, { price: "Prix par jour", driverPrice: "Prix du chauffeur", deliveryFee: "Livraison", caution: "Caution", seats: "Places" });
  if (!data.drivers.length) throw new Error("Choisissez au moins une option : avec ou sans chauffeur.");
  upsert(db.categories, data, ctx, "cat", data.name);
}
export function vehicleSave(db, data, ctx) {
  need(ctx, "vehicles.edit");
  required(data, { model: "Modèle", plate: "Immatriculation", categoryId: "Catégorie", partnerId: "Partenaire" });
  upsert(db.vehicles, data, ctx, "v", data.model);
}
export function vehicleAvailable(db, { id, available }, ctx) {
  need(ctx, "vehicles.edit");
  const v = find(db.vehicles, id);
  v.available = available;
  ctx.log(available ? "Véhicule disponible" : "Véhicule indisponible", `${v.model} (${v.plate})`);
}

/* ---------- Tarifs et règles : /admin/pricing ---------- */

export function settingsSave(db, { changes, effective }, ctx) {
  need(ctx, "pricing.edit");
  for (const [key, value] of Object.entries(changes)) {
    if (typeof db.settings[key] === "number" && !(Number.isFinite(value) && value >= 0)) throw new Error("Les valeurs doivent être des nombres positifs.");
    if (key.endsWith("Pct") && value > 100) throw new Error("Un pourcentage ne peut pas dépasser 100.");
    if (key === "usdRate" && !value) throw new Error("Le taux du dollar doit être supérieur à 0.");
    if (typeof db.settings[key] === "string" && !value) throw new Error("Une heure est vide.");
  }
  const later = effective > toDay(ctx.now);
  for (const [key, value] of Object.entries(changes)) {
    ctx.log(later ? "Règle programmée" : "Règle modifiée", key, String(db.settings[key]), later ? `${value} (le ${formatDay(effective)})` : String(value));
    if (later) db.scheduled.push({ id: ctx.id("sch"), key, value, effective });
    else db.settings[key] = value;
  }
}
export function scheduledCancel(db, { id }, ctx) {
  need(ctx, "pricing.edit");
  const s = find(db.scheduled, id);
  db.scheduled = db.scheduled.filter((x) => x !== s);
  ctx.log("Règle programmée annulée", s.key, String(s.value));
}
export function seasonSave(db, data, ctx) {
  need(ctx, "pricing.edit");
  required(data, { label: "Nom", targetId: "Bien ou catégorie", from: "Début", to: "Fin" });
  positive(data, { price: "Prix", minStay: "Durée minimum" });
  if (data.to < data.from) throw new Error("La fin doit être après le début.");
  if (db.seasons.some((s) => s.id !== data.id && s.kind === data.kind && s.targetId === data.targetId && s.from <= data.to && data.from <= s.to)) throw new Error("Une autre période couvre déjà ces dates pour ce bien.");
  upsert(db.seasons, data, ctx, "s", `Période « ${data.label} »`);
}
export function seasonRemove(db, { id }, ctx) {
  need(ctx, "pricing.edit");
  ctx.log("Période supprimée", find(db.seasons, id).label);
  db.seasons = db.seasons.filter((s) => s.id !== id);
}
export function reductionSave(db, data, ctx) {
  need(ctx, "pricing.edit");
  if (!(data.pct > 0 && data.pct <= 100)) throw new Error("Le pourcentage doit être compris entre 1 et 100.");
  upsert(db.reductions, data, ctx, "r", `Réduction ${data.days} jours`);
}
export function reductionRemove(db, { id }, ctx) {
  need(ctx, "pricing.edit");
  ctx.log("Réduction supprimée", `${find(db.reductions, id).days} jours`);
  db.reductions = db.reductions.filter((r) => r.id !== id);
}

/* ---------- Partenaires : /admin/partners, /admin/statements ---------- */

export function partnerSave(db, data, ctx) {
  need(ctx, "partners.edit");
  required(data, { name: "Nom", contact: "Contact" });
  if (!(data.commission >= 0 && data.commission <= 100)) throw new Error("La commission doit être comprise entre 0 et 100 %.");
  return upsert(db.partners, data, ctx, "p", data.name);
}
export function payoutMark(db, { partnerId, month }, ctx) {
  need(ctx, "partners.edit");
  const partner = find(db.partners, partnerId);
  if (db.payouts.some((p) => p.partnerId === partnerId && p.month === month)) throw new Error("Ce mois est déjà marqué reversé.");
  const { due } = statement(db, partner, month);
  db.payouts.push({ id: ctx.id("po"), partnerId, month, amount: due, paidAt: stampOf(ctx), by: ctx.user.name });
  ctx.log("Reversement marqué payé", `${partner.name} · ${month}`, "", fcfa(due));
}

/* ---------- Recrutement : /admin/jobs, /admin/applications ---------- */

export function jobSave(db, data, ctx) {
  need(ctx, "jobs.edit");
  required(data, { title: "Intitulé", place: "Lieu", contract: "Type de contrat" });
  upsert(db.jobs, data, ctx, "job", data.title);
}
export function applicationSave(db, data, ctx) {
  need(ctx, "jobs.edit");
  required(data, { name: "Nom", phone: "Téléphone", jobId: "Poste" });
  const twin = db.applications.find((a) => a.jobId === data.jobId && digits(a.phone) === digits(data.phone));
  if (twin) throw new Error(`Cette personne a déjà postulé à ce poste (${twin.name}).`);
  return upsert(db.applications, { ...data, cv: "", status: "nouvelle", comments: [], source: "equipe", createdAt: stampOf(ctx), lastContact: stampOf(ctx) }, ctx, "a", `Candidature ${data.name}`);
}
export function applicationStatus(db, { id, status }, ctx) {
  need(ctx, "jobs.edit");
  const a = find(db.applications, id);
  ctx.log("Statut de la candidature modifié", a.name, APPLICATION_STATUS[a.status].label, APPLICATION_STATUS[status].label);
  Object.assign(a, { status, lastContact: stampOf(ctx) });
}
export function applicationComment(db, { id, text }, ctx) {
  need(ctx, "jobs.edit");
  find(db.applications, id).comments.push({ by: ctx.user.name, at: stampOf(ctx), text });
}
/** Le journal ne garde pas le nom de la personne supprimée. */
export function applicationRemove(db, { id }, ctx) {
  need(ctx, "jobs.edit");
  const a = find(db.applications, id);
  db.applications = db.applications.filter((x) => x !== a);
  db.log = db.log.map((l) => (l.object.includes(a.name) ? { ...l, object: "Candidature supprimée" } : l));
  ctx.log("Candidature supprimée", `Candidature ${id}`);
}

/* ---------- Contenus : /admin/content, /admin/offers, /admin/faq ---------- */

export function pageSave(db, { id, blocks, published }, ctx) {
  need(ctx, "content.edit");
  const page = find(db.pages, id);
  Object.assign(page, { blocks, published, updatedAt: stampOf(ctx) });
  ctx.log(published ? "Page publiée" : "Brouillon enregistré", page.name);
}
export function offerSave(db, data, ctx) {
  need(ctx, "content.edit");
  required({ title: data.title.fr }, { title: "Titre français" });
  if (data.to < data.from) throw new Error("La fin doit être après le début.");
  upsert(db.offers, data, ctx, "o", data.title.fr);
}
export function faqSave(db, data, ctx) {
  need(ctx, "content.edit");
  required({ q: data.question.fr, a: data.answer.fr }, { q: "Question en français", a: "Réponse en français" });
  upsert(db.faq, data, ctx, "f", data.question.fr);
}
export function faqRemove(db, { id }, ctx) {
  need(ctx, "content.edit");
  ctx.log("Question supprimée", find(db.faq, id).question.fr);
  db.faq = db.faq.filter((f) => f.id !== id);
}
export function faqMove(db, { id, step }, ctx) {
  need(ctx, "content.edit");
  const i = db.faq.findIndex((f) => f.id === id);
  let j = i + step;
  while (db.faq[j] && db.faq[j].brand !== db.faq[i].brand) j += step;
  if (db.faq[j]) [db.faq[i], db.faq[j]] = [db.faq[j], db.faq[i]];
}
export function vodunToggle(db, { on }, ctx) {
  need(ctx, "content.edit");
  ctx.log(on ? "Page Tourisme activée" : "Page Tourisme désactivée", "Site");
  db.vodunPage = on;
}

/* ---------- Administration : /admin/users, /admin/settings, /admin/terms ---------- */

export function userSave(db, data, ctx) {
  need(ctx, "admin.edit");
  required(data, { name: "Nom", email: "E-mail" });
  if (!/^\S+@\S+\.\S+$/.test(data.email)) throw new Error("L'adresse e-mail n'est pas valide.");
  if (db.users.some((u) => u.id !== data.id && u.email.toLowerCase() === data.email.toLowerCase())) throw new Error("Cette adresse e-mail est déjà utilisée.");
  if (data.id === ctx.user.id && data.role !== ctx.user.role) throw new Error("Vous ne pouvez pas changer votre propre rôle.");
  upsert(db.users, data.id ? data : { ...data, active: true, twoFactor: false, lastLogin: null }, ctx, "u", data.name);
}
export function userActive(db, { id, active }, ctx) {
  need(ctx, "admin.edit");
  if (id === ctx.user.id) throw new Error("Vous ne pouvez pas désactiver votre propre compte.");
  const u = find(db.users, id);
  u.active = active;
  ctx.log(active ? "Compte réactivé" : "Compte désactivé", u.name);
}
export function contactSave(db, data, ctx) {
  need(ctx, "admin.edit");
  Object.assign(db.contact, data);
  ctx.log("Réglages modifiés", "Coordonnées et alertes");
}
export function termsPublish(db, { number, text }, ctx) {
  need(ctx, "admin.edit");
  required({ number, text }, { number: "Numéro de version", text: "Texte" });
  if (db.terms.some((t) => t.number === number)) throw new Error("Ce numéro de version existe déjà.");
  ctx.log("CGV publiées", "CGV", db.terms.at(-1).number, number);
  db.terms.push({ number, text, date: toDay(ctx.now) });
}

/* ---------- Horloge : ce que feront les tâches automatiques du serveur (§8) ---------- */

export function tick(db, _, ctx) {
  const now = stampOf(ctx);
  const today = toDay(ctx.now);
  for (const link of db.links) if (link.status === "envoye" && link.expiresAt < now) link.status = "expire";
  for (const b of db.bookings) {
    // Un paiement en cours de vérification suspend l'expiration
    if (b.status !== "attente_acompte" || b.linkDeadline > now || db.payments.some((p) => p.bookingId === b.id && p.status === "a_verifier")) continue;
    if (db.links.some((l) => l.bookingId === b.id && l.status === "envoye")) continue;
    move(db, b, "expiree", ctx, "Réservation expirée", "Acompte non payé dans le délai : dates libérées");
  }
  for (const s of db.scheduled.filter((x) => x.effective <= today)) db.settings[s.key] = s.value;
  db.scheduled = db.scheduled.filter((x) => x.effective > today);
  for (const s of db.subscriptions) for (const due of s.dues) if (due.status === "lien_envoye" && due.date < today) due.status = "impayee";
  // Candidatures : 12 mois après le dernier contact
  db.applications = db.applications.filter((a) => toDay(a.lastContact) > addDays(today, -365));
}
