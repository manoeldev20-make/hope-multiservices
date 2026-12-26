/**
 * Données de DÉMONSTRATION : personnes, plaques, commissions et paiements fictifs.
 * Le catalogue et les prix indicatifs viennent du site public (app/content/conciergerie.js).
 * Les dates sont calculées à partir d'aujourd'hui pour que la démo reste vivante.
 */
import { addDays, toDay } from "../lib/format.js";
import { quote } from "../lib/rules.js";

const MIN = 60000, H = 3600000, D = 24 * H;

export function createSeed(now = Date.now()) {
  const today = toDay(now);
  const d = (n) => addDays(today, n);
  const at = (msAgo) => new Date(now - msAgo).toISOString();

  const users = [
    { id: "u1", name: "Awa Démo", email: "gestionnaire@example.com", role: "gestionnaire", active: true, twoFactor: true, lastLogin: at(1 * H) },
    { id: "u2", name: "Marc Démo", email: "responsable@example.com", role: "responsable", active: true, twoFactor: true, lastLogin: at(3 * H) },
    { id: "u3", name: "Inès Démo", email: "rh@example.com", role: "rh", active: true, twoFactor: true, lastLogin: at(20 * H) },
    { id: "u4", name: "Paul Démo", email: "comptabilite@example.com", role: "comptabilite", active: true, twoFactor: true, lastLogin: at(26 * H) },
    { id: "u5", name: "Léa Démo", email: "admin@example.com", role: "administrateur", active: true, twoFactor: true, lastLogin: at(2 * D) },
  ];

  const settings = {
    depositPct: 30, linkHours: 24, confirmHours: 2, docsDays: 30, usdRate: 600, vatPct: 18,
    checkIn: "14:00", checkOut: "11:00", pickupFrom: "08:00", pickupTo: "20:00",
    lodgingFullDays: 7, lodgingPartialHours: 48, partialPct: 50, vehicleFullHours: 48,
  };
  const contact = {
    phone: "+229 01 48 64 79 09", whatsapp: "2290148647909", email: "contact@hope-groupe.com", address: "", hours: "",
    alertRequests: "gestionnaire@example.com", alertBookings: "gestionnaire@example.com, responsable@example.com",
    alertPayments: "comptabilite@example.com", alertJobs: "rh@example.com",
  };

  const partner = (id, name, contactName, n, commission, payoutMethod, notes = "") => ({
    id, name, contact: contactName, phone: `+229 01 00 00 01 0${n}`, email: `partenaire${n}@example.com`, commission, payoutMethod,
    payoutAccount: `Compte fictif n° ${n}`, notes,
  });
  const partners = [
    partner("p1", "SCI Les Palmes", "Rodrigue A.", 1, 20, "virement", "Préfère être prévenu avant tout séjour de plus de 14 nuits."),
    partner("p2", "Résidences du Littoral", "Clarisse D.", 2, 18, "virement"),
    partner("p3", "Auto Prestige Cotonou", "Serge H.", 3, 15, "mtn"),
    partner("p4", "Famille Gbédji", "Estelle G.", 4, 20, "moov"),
  ];

  const listing = (id, partnerId, fr, en, type, area, guests, bedrooms, price, amenities, photo) => ({
    id, partnerId, title: { fr, en }, description: { fr: `${fr}, logement meublé à Cotonou (${area}).`, en: `${en}, furnished home in Cotonou (${area}).` },
    type, area, city: "Cotonou", guests, bedrooms, amenities, photos: photo ? [`/photos/${photo}.webp`] : [], price, caution: 150000,
    cleaningFee: price >= 90000 ? 15000 : 10000, extraGuestFee: 5000, includedGuests: Math.max(2, guests - 2), published: Boolean(photo),
  });
  const listings = [
    listing("villa-duplex-haie-vive", "p1", "Villa duplex avec piscine", "Duplex villa with pool", "villa", "Haie Vive", 6, 3, 120000, ["Piscine privée", "Groupe électrogène", "Wi-Fi", "Climatisation"], "log-villa-duplex-haie-vive"),
    listing("villa-olympe", "p1", "Villa Olympe", "Villa Olympe", "villa", "Haie Vive", 8, 4, 150000, ["Piscine privée", "Fibre optique", "Climatisation"], "log-villa-olympe"),
    listing("attique-littoral", "p2", "Attique Littoral", "Littoral Penthouse", "appartement", "Fidjrossè", 4, 2, 65000, ["Vue mer", "Terrasse", "Wi-Fi"], "log-attique-littoral"),
    listing("duplex-executif", "p2", "Duplex Exécutif", "Executive Duplex", "duplex", "Haie Vive", 6, 3, 95000, ["Bureau", "Wi-Fi", "Climatisation"], "log-duplex-executif"),
    listing("residence-palmeraie", "p4", "Résidence Palmeraie", "Palmeraie Residence", "villa", "Haie Vive", 8, 4, 135000, ["Jardin", "Gardiennage", "Parking"], "log-residence-palmeraie"),
    listing("villa-les-oliviers", "p4", "Villa Les Oliviers", "Villa Les Oliviers", "villa", "Cadjèhoun", 6, 3, 110000, ["Terrasse", "Parking", "Wi-Fi"], "log-villa-les-oliviers"),
    listing("studio-haie-vive", "p2", "Studio Haie Vive", "Studio Haie Vive", "appartement", "Haie Vive", 2, 1, 35000, ["Coin bureau", "Wi-Fi"], null),
  ];

  const category = (id, name, photo, seats, gearbox, fuel, price, drivers) => ({
    id, name, photo: photo && `/photos/${photo}.webp`, seats, gearbox, fuel, price, driverPrice: 15000, deliveryFee: 10000, caution: 150000, drivers,
  });
  const categories = [
    category("suv", "SUV", "veh-toyota-rav4", 5, "Automatique", "Essence", 50000, ["avec", "sans"]),
    category("berline", "Berline", null, 5, "Automatique", "Essence", 35000, ["avec", "sans"]),
    category("berline-premium", "Berline premium", "veh-mercedes-classe-e", 4, "Automatique", "Essence", 90000, ["avec"]),
    category("4x4", "4x4", "veh-toyota-prado", 7, "Automatique", "Diesel", 75000, ["avec"]),
    category("minibus", "Minibus", null, 14, "Manuelle", "Diesel", 85000, ["avec"]),
  ];
  const vehicle = (n, categoryId, partnerId, model, available = true) => ({ id: `v${n}`, categoryId, partnerId, model, plate: `DEMO ${String(n).padStart(3, "0")}`, available });
  const vehicles = [
    vehicle(1, "suv", "p3", "Toyota RAV4"), vehicle(2, "suv", "p3", "Hyundai Tucson"), vehicle(3, "suv", "p4", "Peugeot 3008"),
    vehicle(4, "berline", "p3", "Toyota Corolla"), vehicle(5, "berline", "p3", "Toyota Camry", false),
    vehicle(6, "berline-premium", "p3", "Mercedes-Benz Classe E"), vehicle(7, "4x4", "p3", "Toyota Land Cruiser Prado"), vehicle(8, "minibus", "p4", "Toyota Hiace"),
  ];

  // Haute saison autour des Vodun Days (prix fictifs, à remplacer dans « Tarifs et règles »)
  const seasonYear = Number(today.slice(0, 4)) + (today.slice(5) > "01-15" ? 1 : 0);
  const season = (n, kind, targetId, price, minStay) => ({ id: `s${n}`, label: "Vodun Days", kind, targetId, from: `${seasonYear}-01-02`, to: `${seasonYear}-01-09`, price, minStay });
  const seasons = [
    season(1, "logement", "villa-duplex-haie-vive", 170000, 3), season(2, "logement", "villa-olympe", 210000, 3),
    season(3, "logement", "attique-littoral", 90000, 2), season(4, "vehicule", "suv", 65000, 2), season(5, "vehicule", "4x4", 100000, 2),
  ];
  const reductions = [
    { id: "r1", kind: "logement", targetId: "", days: 7, pct: 10 }, { id: "r2", kind: "logement", targetId: "", days: 30, pct: 20 },
    { id: "r3", kind: "vehicule", targetId: "", days: 7, pct: 10 }, { id: "r4", kind: "vehicule", targetId: "", days: 30, pct: 20 },
  ];

  const customer = (n, name, country, extra = {}) => ({
    id: `c${n}`, name, phone: `+229 01 00 00 02 ${String(n).padStart(2, "0")}`, email: `client${n}@example.com`, emailVerified: true, country,
    kind: "particulier", company: "", ifu: "", createdAt: at((60 - n * 3) * D), activated: true, notes: [],
    documents: [{ id: `doc${n}`, type: "Pièce d'identité", addedAt: at(6 * D), deleteOn: d(30) }],
    consents: [{ label: "Politique de confidentialité", at: at((60 - n * 3) * D) }], ...extra,
  });
  const licence = (n) => [
    { id: `doc${n}`, type: "Pièce d'identité", addedAt: at(6 * D), deleteOn: d(30) },
    { id: `doc${n}b`, type: "Permis de conduire", addedAt: at(6 * D), deleteOn: d(30) },
  ];
  const customers = [
    customer(1, "Koffi Adjovi", "France"), customer(2, "Mariam Soulé", "Bénin", { documents: licence(2) }),
    customer(3, "Nadège Hounsou", "Belgique"), customer(4, "Thomas Keller", "Allemagne", { documents: licence(4) }),
    customer(5, "Délali Mensah", "Togo"), customer(6, "Société Exemple SARL", "Bénin", { kind: "entreprise", company: "Société Exemple SARL", ifu: "0000000000000" }),
    customer(7, "Grâce Ahouansou", "Bénin"), customer(8, "Yannick Dossa", "Canada", { documents: licence(8), notes: [{ by: "Awa Démo", at: at(5 * D), text: "Arrive souvent par le vol du soir : prévoir une remise des clés tardive." }] }),
    customer(9, "Fatou Diallo", "Sénégal"), customer(10, "Bureau Modèle SA", "Bénin", { kind: "entreprise", company: "Bureau Modèle SA", ifu: "0000000000001" }),
    customer(11, "Aurore Kiki", "France", { documents: [] }), customer(12, "Samuel Tossou", "Bénin", { documents: licence(12) }),
  ];

  /* ---- Réservations, et les liens, paiements et factures qui en découlent ---- */
  const bookings = [], links = [], payments = [], invoices = [];
  const year = today.slice(0, 4);
  let nLink = 0;
  const methods = ["mtn", "carte", "moov", "celtiis"];

  const addPayment = ({ link, status = "recu", msAgo, method, online = true }) => {
    const n = payments.length + 1;
    const m = method ?? methods[n % methods.length];
    payments.push({
      id: `pay${n}`, ref: `PAY-${String(n).padStart(4, "0")}`, linkId: link.id, bookingId: link.bookingId, customerId: link.customerId, dueId: link.dueId ?? null,
      label: link.label, object: link.object, amount: link.amount, fee: online ? Math.round(link.amount * (m === "carte" ? 0.03 : 0.019)) : 0,
      method: m, online, kkiapayRef: online ? `DEMO-${10000 + n * 37}` : "", status, at: at(msAgo), invoiceNo: null,
    });
    if (status === "recu") link.status = "paye";
  };
  const addLink = ({ msAgo, hours = settings.linkHours, ...rest }) => {
    nLink += 1;
    const link = { id: `l${nLink}`, token: `demo-${nLink}`, bookingId: null, dueId: null, status: "envoye", sentCount: 1, createdAt: at(msAgo), expiresAt: new Date(now - msAgo + hours * H).toISOString(), ...rest };
    links.push(link);
    return link;
  };

  const addBooking = (n, customerId, kind, itemId, from, to, status, msAgo, extra = {}) => {
    const item = (kind === "logement" ? listings : categories).find((i) => i.id === itemId);
    const input = { kind, item, from: d(from), to: d(to), guests: 2, withDriver: item.drivers?.includes("sans") === false, delivery: false, ...extra };
    const { lines, total, deposit, balance, caution, rental } = quote(input, { seasons, reductions, settings });
    const booking = {
      id: `b${n}`, ref: `HMS-${String(1040 + n)}`, customerId, kind, itemId, vehicleId: extra.vehicleId ?? null, from: d(from), to: d(to),
      fromTime: kind === "logement" ? settings.checkIn : "09:00", toTime: kind === "logement" ? settings.checkOut : "09:00",
      guests: input.guests, withDriver: kind === "vehicule" && input.withDriver, delivery: input.delivery,
      price: { lines, total, deposit, balance, caution, rental }, status, createdAt: at(msAgo), termsVersion: "1.0", termsAt: at(msAgo),
      linkDeadline: null, cautionState: null, cautionRetained: 0, cautionReason: "", proposal: null, source: extra.source ?? "google",
      notes: [], history: [{ at: at(msAgo), by: "Client", text: "Demande de réservation envoyée" }],
    };
    bookings.push(booking);
    const deposited = ["confirmee", "en_cours", "terminee"].includes(status) || (status === "annulee" && extra.paid);
    if (status === "attente_acompte" || deposited || status === "expiree") {
      const confirmedAgo = extra.confirmedAgo ?? Math.max(0, msAgo - 1 * H);
      booking.history.push({ at: at(confirmedAgo), by: "Awa Démo", text: "Réservation confirmée, lien d'acompte envoyé" });
      const link = addLink({ bookingId: booking.id, customerId, object: "acompte", label: `Acompte ${booking.ref}`, amount: deposit, msAgo: confirmedAgo });
      booking.linkDeadline = link.expiresAt;
      if (status === "expiree") link.status = "expire";
      if (deposited) {
        addPayment({ link, msAgo: Math.max(0, confirmedAgo - 3 * H) });
        booking.history.push({ at: at(Math.max(0, confirmedAgo - 3 * H)), by: "KkiaPay", text: "Acompte reçu" });
      }
    }
    if (["en_cours", "terminee"].includes(status)) {
      const link = addLink({ bookingId: booking.id, customerId, object: "solde", label: `Solde ${booking.ref}`, amount: balance, msAgo: -from * D + 5 * H });
      addPayment({ link, msAgo: -from * D + 2 * H, method: n % 2 ? "especes" : undefined, online: n % 2 === 0 });
      booking.cautionState = caution ? (status === "terminee" ? "rendue" : "recue") : null;
      booking.history.push({ at: at(-from * D), by: "Awa Démo", text: "Clés remises" });
      if (status === "terminee") booking.history.push({ at: at(-to * D), by: "Awa Démo", text: "Réservation clôturée" });
    }
    return booking;
  };

  addBooking(1, "c1", "logement", "villa-duplex-haie-vive", 9, 16, "a_confirmer", 38 * MIN, { guests: 5, source: "facebook" });
  addBooking(2, "c2", "vehicule", "suv", 5, 8, "a_confirmer", 95 * MIN, { withDriver: false });
  addBooking(3, "c3", "logement", "attique-littoral", 6, 10, "a_confirmer", 2 * H + 25 * MIN, { guests: 3, source: "instagram" });
  addBooking(4, "c4", "vehicule", "suv", 1, 5, "confirmee", 4 * D, { withDriver: false, vehicleId: "v1" });
  addBooking(5, "c5", "logement", "villa-olympe", 0, 4, "confirmee", 6 * D, { guests: 7 });
  addBooking(6, "c7", "logement", "duplex-executif", -5, 0, "en_cours", 15 * D, { guests: 4, source: "whatsapp" });
  addBooking(7, "c8", "vehicule", "4x4", -3, 1, "en_cours", 9 * D, { vehicleId: "v7" });
  addBooking(8, "c9", "logement", "residence-palmeraie", 12, 19, "attente_acompte", 9 * H, { guests: 6, confirmedAgo: 8 * H });
  addBooking(9, "c6", "vehicule", "berline-premium", 3, 6, "attente_acompte", 22 * H, { vehicleId: "v6", confirmedAgo: 21 * H, source: "direct" });
  addBooking(10, "c11", "logement", "villa-les-oliviers", 8, 13, "proposition", 5 * H, { guests: 4 });
  addBooking(11, "c12", "vehicule", "berline", -9, -5, "terminee", 14 * D, { withDriver: false, vehicleId: "v4" });
  addBooking(12, "c1", "logement", "villa-duplex-haie-vive", -17, -9, "terminee", 25 * D, { guests: 4 });
  addBooking(13, "c3", "logement", "attique-littoral", -12, -8, "terminee", 20 * D, { source: "facebook" });
  addBooking(14, "c10", "vehicule", "minibus", -8, -6, "terminee", 12 * D, { vehicleId: "v8", source: "direct" });
  addBooking(15, "c5", "logement", "villa-les-oliviers", 5, 8, "annulee", 7 * D, { paid: true });
  addBooking(16, "c9", "vehicule", "suv", 15, 18, "expiree", 3 * D, { withDriver: false, vehicleId: "v2" });
  addBooking(17, "c8", "logement", "residence-palmeraie", 4, 7, "annulee", 10 * D, { paid: true });
  addBooking(18, "c2", "logement", "duplex-executif", 20, 23, "refusee", 2 * D);
  const b = (n) => bookings.find((x) => x.id === `b${n}`);
  b(10).proposal = { itemId: "villa-les-oliviers", from: b(10).from, to: b(10).to, text: "La Villa Olympe est prise à ces dates : nous vous proposons la Villa Les Oliviers.", at: at(4 * H) };
  b(10).history.push({ at: at(4 * H), by: "Awa Démo", text: "Autre proposition envoyée au client" });
  b(16).history.push({ at: at(2 * D), by: "Système", text: "Acompte non payé dans le délai : dates libérées" });
  b(18).history.push({ at: at(2 * D - H), by: "Awa Démo", text: "Demande refusée : logement en entretien" });
  for (const n of [15, 17]) b(n).history.push({ at: at(n === 15 ? 5 * H : 2 * D), by: "Client", text: "Réservation annulée" });

  // Un paiement que KkiaPay n'a pas encore confirmé, et un échec
  addPayment({ link: links.find((l) => l.bookingId === "b8"), status: "a_verifier", msAgo: 25 * MIN, method: "mtn" });
  addPayment({ link: links.find((l) => l.bookingId === "b9"), status: "echoue", msAgo: 3 * H, method: "carte" });
  addLink({ customerId: "c6", object: "libre", label: "Décoration de réception (devis accepté)", amount: 180000, msAgo: 5 * H, hours: 72 });

  const deposit = (n) => payments.find((p) => p.bookingId === `b${n}` && p.object === "acompte" && p.status === "recu");
  const refunds = [
    { id: "ref1", bookingId: "b15", paymentId: deposit(15).id, customerId: "c5", computed: Math.round(deposit(15).amount / 2), approved: Math.round(deposit(15).amount / 2), rule: "50 % de l'acompte remboursé", reason: "Voyage reporté", status: "a_valider", at: at(5 * H), proposedBy: "Awa Démo", validatedBy: "", executedBy: "", note: "" },
    { id: "ref2", bookingId: "b17", paymentId: deposit(17).id, customerId: "c8", computed: Math.round(deposit(17).amount / 2), approved: Math.round(deposit(17).amount / 2), rule: "50 % de l'acompte remboursé", reason: "Changement de programme", status: "a_executer", at: at(2 * D), proposedBy: "Awa Démo", validatedBy: "Marc Démo", executedBy: "", note: "" },
  ];

  /* ---- Abonnements Care & Clean ---- */
  const subscription = (n, customerId, service, frequency, amount, status, dues) => ({
    id: `sub${n}`, customerId, service, frequency, amount, status, startedAt: d(-90),
    dues: dues.map(([offset, dueStatus], i) => ({ id: `due${n}-${i + 1}`, date: d(offset), amount, status: dueStatus })),
  });
  const subscriptions = [
    subscription(1, "c7", "Ménage à domicile, 2 passages par semaine", "mensuelle", 80000, "actif", [[-28, "payee"], [2, "lien_envoye"]]),
    subscription(2, "c10", "Entretien de bureaux, 5 jours sur 7", "mensuelle", 250000, "actif", [[-34, "payee"], [-4, "impayee"]]),
    subscription(3, "c12", "Ménage à domicile, 1 passage par semaine", "hebdomadaire", 15000, "actif", [[-2, "payee"], [5, "a_venir"]]),
    subscription(4, "c2", "Garde d'enfants, mercredi", "mensuelle", 60000, "suspendu", [[-20, "payee"]]),
  ];
  for (const s of subscriptions)
    for (const due of s.dues) {
      if (due.status === "a_venir") continue;
      const offset = Math.round((new Date(due.date) - new Date(today)) / D);
      const link = addLink({ customerId: s.customerId, object: "echeance", dueId: due.id, label: `Échéance · ${s.service}`, amount: due.amount, msAgo: (3 - offset) * D - 2 * H, hours: 24 * 14 });
      if (due.status === "payee") addPayment({ link, msAgo: -offset * D + 6 * H });
    }

  // Factures : numérotation continue, dans l'ordre des paiements reçus
  payments.filter((p) => p.status === "recu").sort((a, z) => a.at.localeCompare(z.at)).forEach((p, i) => {
    p.invoiceNo = `FAC-${year}-${String(i + 1).padStart(4, "0")}`;
    const booking = bookings.find((x) => x.id === p.bookingId);
    const ht = Math.round(p.amount / (1 + settings.vatPct / 100));
    invoices.push({
      number: p.invoiceNo, paymentId: p.id, customerId: p.customerId, at: p.at, label: p.label, ttc: p.amount, ht, vat: p.amount - ht, vatPct: settings.vatPct,
      total: booking?.price.total ?? p.amount, remaining: booking && p.object === "acompte" ? booking.price.balance : 0,
    });
  });

  /* ---- Demandes ---- */
  const request = (n, type, brand, name, msAgo, status, answers, extra = {}) => ({
    id: `d${n}`, ref: `DEM-${String(210 + n)}`, type, brand, name, phone: `+229 01 00 00 03 ${String(n).padStart(2, "0")}`, email: `demande${n}@example.com`, answers,
    page: extra.page ?? "/contact", source: extra.source ?? "google", utm: extra.utm ?? "", status, assignedTo: extra.assignedTo ?? "", createdAt: at(msAgo), notes: extra.notes ?? [],
    history: [{ at: at(msAgo), by: "Site", text: "Demande reçue" }],
  });
  const requests = [
    request(1, "devis-care-clean", "care-clean", "Prisca Zinsou", 22 * MIN, "nouvelle", [["Prestation", "Ménage à domicile"], ["Quartier", "Fidjrossè"], ["Fréquence", "2 fois par semaine"], ["Message", "Maison de 4 pièces, deux enfants. Disponible en semaine."]], { page: "/care-clean", source: "facebook", utm: "utm_source=facebook · utm_campaign=menage-decembre" }),
    request(2, "vodun-days", "vodun-days", "Julien Morel", 70 * MIN, "nouvelle", [["Séjour", "Pack Vodun Days"], ["Personnes", "4"], ["Dates", "Du 6 au 11 janvier"], ["Message", "Nous cherchons aussi un guide à Ouidah."]], { page: "/tourisme", source: "instagram" }),
    request(3, "signature", "signature", "Demande confidentielle", 2 * H, "nouvelle", [["Prestation", "Réception privée"], ["Personnes", "30"], ["Discrétion", "Contact par téléphone uniquement"]], { page: "/signature", source: "direct" }),
    request(4, "conciergerie", "conciergerie", "Hervé Lokossou", 5 * H, "en_cours", [["Service", "Accueil à l'aéroport"], ["Arrivée", "Vol du soir, 3 passagers"]], { page: "/conciergerie", assignedTo: "Awa Démo", notes: [{ by: "Awa Démo", at: at(4 * H), text: "Appelé. Attend le numéro de vol." }] }),
    request(5, "entreprise", "care-clean", "Cabinet Modèle", 1 * D, "devis_envoye", [["Prestation", "Entretien de bureaux"], ["Surface", "350 m²"], ["Fréquence", "Tous les jours"]], { page: "/entreprises", assignedTo: "Awa Démo" }),
    request(6, "contact", "general", "Odile Kpadé", 2 * D, "en_cours", [["Sujet", "Horaires"], ["Message", "Intervenez-vous le dimanche à Abomey-Calavi ?"]], { assignedTo: "Marc Démo", source: "direct" }),
    request(7, "devis-care-clean", "care-clean", "Rachel Bio", 4 * D, "gagnee", [["Prestation", "Aide aux seniors"], ["Quartier", "Cadjèhoun"]], { page: "/care-clean", assignedTo: "Awa Démo" }),
    request(8, "conciergerie", "conciergerie", "Peter Olsen", 6 * D, "perdue", [["Service", "Location longue durée"], ["Budget", "Non précisé"]], { page: "/conciergerie", assignedTo: "Awa Démo" }),
    request(9, "vodun-days", "vodun-days", "Association Exemple", 8 * D, "gagnee", [["Séjour", "Minibus et guide"], ["Personnes", "12"]], { page: "/tourisme", source: "whatsapp", assignedTo: "Awa Démo" }),
  ];

  /* ---- Recrutement ---- */
  const job = (id, title, trade, place, contract, missions, open = true) => ({ id, title, trade, place, contract, missions, profile: "Ponctualité, discrétion et sens du service.", deadline: d(30), open });
  const jobs = [
    job("menage", "Agent(e) d'entretien / ménage", "Entretien", "Cotonou & Calavi", "Prestation ou CDD", "Assurer la propreté des résidences et des bureaux partenaires."),
    job("domicile", "Aide à domicile / garde d'enfants", "Aide à domicile", "Cotonou", "Prestation ou CDD", "Accompagner les familles au quotidien."),
    job("cuisine", "Cuisinier(ère) à domicile", "Cuisine", "Cotonou & Ouidah", "Prestation", "Préparer des repas pour des résidences et des événements."),
    job("concierge", "Concierge / assistant(e) de conciergerie", "Conciergerie", "Cotonou (Haie Vive)", "CDD", "Accueil, coordination des prestataires et assistance aux résidents."),
    job("chauffeur", "Chauffeur", "Chauffeur", "Cotonou & littoral", "Prestation ou CDD", "Conduite de véhicules de standing et transferts aéroport.", false),
  ];
  const application = (n, jobId, name, city, experience, msAgo, status, cv, comments = []) => ({
    id: `a${n}`, jobId, name, phone: `+229 01 00 00 04 ${String(n).padStart(2, "0")}`, city, experience, languages: "Français, Fon", availability: "Lun à Ven, journée complète",
    cv: cv ? `cv-demo-${n}.pdf` : "", status, comments, source: n % 2 ? "facebook" : "direct", createdAt: at(msAgo), lastContact: at(msAgo),
  });
  const applications = [
    application(1, "menage", "Sylvie Akplogan", "Godomey", "3–5 ans", 3 * H, "nouvelle", true),
    application(2, "chauffeur", "Ibrahim Orou", "Akpakpa", "Plus de 5 ans", 9 * H, "nouvelle", false),
    application(3, "cuisine", "Bénédicte Houéto", "Ouidah", "3–5 ans", 2 * D, "contactee", true, [{ by: "Inès Démo", at: at(1 * D), text: "Très bon premier échange, rendez-vous à fixer." }]),
    application(4, "domicile", "Carine Assogba", "Cadjèhoun", "1–2 ans", 5 * D, "entretien", true),
    application(5, "concierge", "Wilfried Sossa", "Haie Vive", "3–5 ans", 11 * D, "retenue", true),
    application(6, "menage", "Pascal Dègbé", "Calavi", "Débutant", 16 * D, "refusee", false),
    application(7, "menage", "Ruth Vodounon", "Fidjrossè", "1–2 ans", 340 * D, "contactee", true),
  ];

  /* ---- Contenus du site ---- */
  const block = (id, label, fr, en) => ({ id, label, fr, en });
  const pages = [
    { id: "accueil", name: "Accueil", published: true, updatedAt: at(9 * D), blocks: [block("titre", "Titre", "Nous nous occupons de tout.", "We take care of everything."), block("promesse", "Promesse", "Du quotidien à l'exceptionnel, Hope Multiservices vous accompagne.", "From the everyday to the exceptional, Hope Multiservices is by your side.")] },
    { id: "care-clean", name: "Care & Clean", published: true, updatedAt: at(12 * D), blocks: [block("titre", "Titre", "Un intérieur impeccable, l'esprit serein.", "A spotless home, peace of mind."), block("intro", "Introduction", "Des professionnels formés et de confiance pour l'entretien de votre maison et de vos locaux professionnels à Cotonou.", "Trained, trusted professionals to look after your home and workplace in Cotonou.")] },
    { id: "conciergerie", name: "Conciergerie", published: true, updatedAt: at(7 * D), blocks: [block("titre", "Titre", "Logement, voiture, accueil : votre séjour organisé.", "Home, car, welcome: your stay, organised."), block("intro", "Introduction", "Appartements, villas, véhicules avec ou sans chauffeur et accueil à l'aéroport : une seule équipe à Cotonou.", "")] },
  ];
  const offers = [
    { id: "o1", brand: "care-clean", title: { fr: "Formule Sérénité Maison", en: "Peace of Mind Home Plan" }, text: { fr: "Une maison entretenue, sans y penser.", en: "A well-kept home, without giving it a thought." }, from: d(-40), to: d(60), featured: true, vodun: false, active: true },
    { id: "o2", brand: "conciergerie", title: { fr: "Formule Temps Retrouvé", en: "Time Regained Plan" }, text: { fr: "Vos démarches avancent, votre temps vous appartient.", en: "Your errands get done, your time is your own." }, from: d(-40), to: d(60), featured: false, vodun: false, active: true },
    { id: "o3", brand: "signature", title: { fr: "Séjour Signature", en: "Signature Stay" }, text: { fr: "Votre séjour, pensé dans les moindres détails.", en: "Your stay, planned down to the last detail." }, from: d(-40), to: d(20), featured: false, vodun: true, active: false },
  ];
  const faq = [
    { id: "f1", brand: "conciergerie", question: { fr: "Quand ma réservation est-elle confirmée ?", en: "When is my booking confirmed?" }, answer: { fr: "Dès que notre équipe a vérifié la disponibilité et que l'acompte est payé.", en: "Once our team has checked availability and the deposit is paid." } },
    { id: "f2", brand: "conciergerie", question: { fr: "Puis-je annuler ?", en: "Can I cancel?" }, answer: { fr: "Oui. Le remboursement dépend du délai avant votre arrivée.", en: "Yes. The refund depends on how long before arrival you cancel." } },
    { id: "f3", brand: "care-clean", question: { fr: "Le devis est-il gratuit ?", en: "Is the quote free?" }, answer: { fr: "Oui, et nous répondons sous 2 h ouvrées.", en: "Yes, and we reply within 2 business hours." } },
  ];

  const log = [
    { id: "j1", at: at(4 * H), by: "Awa Démo", action: "Autre proposition envoyée", object: "Réservation HMS-1050", before: "À confirmer", after: "Proposition envoyée" },
    { id: "j2", at: at(5 * H), by: "Awa Démo", action: "Remboursement proposé", object: "Réservation HMS-1055", before: "", after: "À valider" },
    { id: "j3", at: at(2 * D), by: "Marc Démo", action: "Remboursement validé", object: "Réservation HMS-1057", before: "À valider", after: "Validé, à exécuter" },
    { id: "j4", at: at(3 * D), by: "Marc Démo", action: "Tarif modifié", object: "Villa Olympe", before: "140 000 FCFA", after: "150 000 FCFA" },
  ];

  return {
    seededOn: today, seq: 100, users, customers, partners, listings, categories, vehicles, seasons, reductions, settings, scheduled: [], contact,
    blocks: [
      { id: "k1", kind: "logement", itemId: "studio-haie-vive", from: d(2), to: d(6), reason: "entretien", note: "Peinture" },
      { id: "k2", kind: "logement", itemId: "attique-littoral", from: d(14), to: d(18), reason: "partenaire", note: "Occupé par le propriétaire" },
      { id: "k3", kind: "vehicule", itemId: "v3", from: d(0), to: d(4), reason: "entretien", note: "Révision" },
    ],
    requests, bookings, links, payments, invoices, refunds, subscriptions,
    payouts: [],
    jobs, applications, pages, offers, faq, vodunPage: true,
    terms: [{ number: "1.0", date: d(-30), text: "Version de démonstration. Le texte des CGV est fourni par HOPE Groupe." }],
    log,
  };
}
