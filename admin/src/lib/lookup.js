/** Noms affichés à partir des identifiants. */
export const customerOf = (db, id) => db.customers.find((c) => c.id === id);
export const customerName = (db, id) => customerOf(db, id)?.name ?? "—";
export const itemName = (db, kind, id) =>
  kind === "logement" ? db.listings.find((l) => l.id === id)?.title.fr ?? "—" : db.categories.find((c) => c.id === id)?.name ?? "—";
export const partnerName = (db, id) => db.partners.find((p) => p.id === id)?.name ?? "—";
export const vehicleName = (db, id) => {
  const v = db.vehicles.find((x) => x.id === id);
  return v ? `${v.model} · ${v.plate}` : "";
};
export const customerOptions = (db) => db.customers.map((c) => ({ value: c.id, label: `${c.name} · ${c.phone}` }));
export const partnerOptions = (db) => db.partners.map((p) => ({ value: p.id, label: p.name }));
export const itemOptions = (db, kind) =>
  kind === "logement" ? db.listings.map((l) => ({ value: l.id, label: l.title.fr })) : db.categories.map((c) => ({ value: c.id, label: c.name }));
export const waLink = (phone, text = "") => `https://wa.me/${phone.replace(/\D/g, "")}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
