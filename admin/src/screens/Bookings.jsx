import { Plus } from "lucide-react";
import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { Badge, Button, Cell, Check, DataTable, Field, Filter, Filters, FormModal, Input, NumberInput, PageHeader, Panel, PriceLines, Select, Tabs, useForm } from "~/components/ui";
import { fcfa, fold, formatDayShort, toDay } from "~/lib/format";
import { BOOKING_STATUS, options } from "~/lib/labels";
import { customerName, customerOptions, itemName, itemOptions, vehicleName } from "~/lib/lookup";
import { itemFree, quote } from "~/lib/rules";
import { useStore } from "~/store/StoreProvider";
import { Countdown } from "./Home";

export const KINDS = [{ value: "logement", label: "Logement" }, { value: "vehicule", label: "Véhicule" }];
const VIEWS = {
  a_traiter: { label: "À traiter", in: ["a_confirmer", "proposition", "attente_acompte"] },
  actives: { label: "Confirmées et en cours", in: ["confirmee", "en_cours"] },
  closes: { label: "Closes", in: ["terminee", "refusee", "expiree", "annulee"] },
  toutes: { label: "Toutes", in: Object.keys(BOOKING_STATUS) },
};

export function Bookings() {
  const { db } = useStore();
  const [params, setParams] = useSearchParams();
  const [search, setSearch] = useState("");
  const [kind, setKind] = useState("");
  const [status, setStatus] = useState("");
  const view = VIEWS[params.get("vue")] ? params.get("vue") : "a_traiter";
  const rows = db.bookings
    .filter((b) => VIEWS[view].in.includes(b.status) && (!kind || b.kind === kind) && (!status || b.status === status))
    .filter((b) => fold(`${b.ref} ${customerName(db, b.customerId)} ${itemName(db, b.kind, b.itemId)}`).includes(fold(search)))
    .sort((a, b) => (view === "a_traiter" ? VIEWS.a_traiter.in.indexOf(a.status) - VIEWS.a_traiter.in.indexOf(b.status) || a.createdAt.localeCompare(b.createdAt) : view === "actives" ? a.from.localeCompare(b.from) : b.from.localeCompare(a.from)));
  return (
    <>
      <PageHeader title="Réservations"><Button icon={Plus} onClick={() => setParams({ vue: view, nouvelle: "1" })}>Saisir une réservation</Button></PageHeader>
      <Tabs label="Réservations affichées" value={view} onChange={(v) => { setStatus(""); setParams({ vue: v }); }} items={Object.entries(VIEWS).map(([value, v]) => ({ value, label: v.label, count: db.bookings.filter((b) => v.in.includes(b.status)).length }))} />
      <Panel flush>
        <Filters search={search} onSearch={setSearch} placeholder="Référence, client ou bien">
          <Filter aria-label="Type de bien" placeholder="Logements et véhicules" options={KINDS} value={kind} onChange={(e) => setKind(e.target.value)} />
          <Filter aria-label="Statut" placeholder="Tous les statuts" options={options(BOOKING_STATUS).filter((o) => VIEWS[view].in.includes(o.value))} value={status} onChange={(e) => setStatus(e.target.value)} />
        </Filters>
        <DataTable
          key={view}
          rows={rows}
          empty="Aucune réservation dans cette liste."
          columns={[
            { label: "Réservation", render: (b) => <Cell to={`/reservations/${b.id}`} title={customerName(db, b.customerId)} sub={b.ref} /> },
            { label: "Bien", render: (b) => <Cell title={<span className="font-medium">{itemName(db, b.kind, b.itemId)}</span>} sub={vehicleName(db, b.vehicleId)} /> },
            { label: "Dates", render: (b) => <span className="whitespace-nowrap">{formatDayShort(b.from)} → {formatDayShort(b.to)}</span> },
            { label: "Total", align: "right", render: (b) => fcfa(b.price.total) },
            { label: "Statut", render: (b) => <span className="inline-flex flex-wrap justify-end gap-1.5 md:justify-start"><Badge {...BOOKING_STATUS[b.status]} />{b.status === "a_confirmer" && <Countdown since={b.createdAt} hours={db.settings.confirmHours} />}</span> },
          ]}
        />
      </Panel>
      {params.get("nouvelle") && <BookingForm customerId={params.get("client") ?? ""} onClose={() => setParams({ vue: view }, { replace: true })} />}
    </>
  );
}

function BookingForm({ customerId, onClose }) {
  const { db, act } = useStore();
  const navigate = useNavigate();
  const f = useForm({ customerId, kind: "logement", itemId: "", from: "", to: "", guests: 2, withDriver: true, delivery: false });
  const v = f.values;
  const item = (v.kind === "logement" ? db.listings : db.categories).find((i) => i.id === v.itemId);
  const price = item && v.from && v.to ? quote({ ...v, item }, db) : null;
  const free = price && itemFree(db, v.kind, v.itemId, v);
  const chooseItem = (id) => {
    const category = db.categories.find((c) => c.id === id);
    f.setAll({ ...v, itemId: id, withDriver: category ? category.drivers.includes("avec") : true });
  };
  return (
    <FormModal title="Saisir une réservation" size="lg" action="Enregistrer la réservation" onClose={onClose} onSubmit={() => {
      const result = act("bookingCreate", v, "Réservation enregistrée.");
      // FormModal retire d'abord les paramètres d'adresse ; on ouvre la fiche juste après
      if (result.ok) setTimeout(() => navigate(`/reservations/${result.result}`));
      return result;
    }}>
      <Field label="Client" wide hint="Client absent de la liste ? Créez-le d'abord dans « Clients »."><Select placeholder="Choisir un client" options={customerOptions(db)} {...f.bind("customerId")} /></Field>
      <Field label="Type"><Select options={KINDS} value={v.kind} onChange={(e) => f.setAll({ ...v, kind: e.target.value, itemId: "" })} /></Field>
      <Field label={v.kind === "logement" ? "Logement" : "Catégorie de véhicule"}><Select placeholder="Choisir" options={itemOptions(db, v.kind)} value={v.itemId} onChange={(e) => chooseItem(e.target.value)} /></Field>
      <Field label={v.kind === "logement" ? "Arrivée" : "Prise en charge"}><Input type="date" min={toDay()} {...f.bind("from")} /></Field>
      <Field label={v.kind === "logement" ? "Départ" : "Restitution"}><Input type="date" min={v.from || toDay()} {...f.bind("to")} /></Field>
      {v.kind === "logement" ? (
        <Field label="Voyageurs" hint={item && `${item.guests} au maximum, ${item.includedGuests} inclus dans le prix`}><NumberInput {...f.number("guests")} min="1" max={item?.guests} /></Field>
      ) : (
        <div className="sm:col-span-2 sm:flex sm:gap-6">
          <Check label="Avec chauffeur" disabled={item?.drivers.length === 1} {...f.check("withDriver")} />
          <Check label="Livraison du véhicule" {...f.check("delivery")} />
        </div>
      )}
      {price && (
        <div className="rounded-xl bg-surface p-4 sm:col-span-2">
          <div className="mb-3"><Badge {...(!free ? { tone: "red", label: "Dates déjà prises" } : price.units < price.minStay ? { tone: "gold", label: `Durée minimum : ${price.minStay}` } : { tone: "green", label: "Disponible" })} /></div>
          <PriceLines price={price} />
        </div>
      )}
    </FormModal>
  );
}
