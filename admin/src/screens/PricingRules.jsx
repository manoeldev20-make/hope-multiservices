import { Plus } from "lucide-react";
import { useState } from "react";
import { useConfirm } from "~/components/feedback";
import { Button, Cell, DataTable, DemoBadge, Field, FormModal, Input, NumberInput, Panel, Select, Tabs, useForm } from "~/components/ui";
import { fcfa, formatDay, toDay } from "~/lib/format";
import { itemName, itemOptions } from "~/lib/lookup";
import { useStore } from "~/store/StoreProvider";
import { KINDS } from "./Bookings";

const RULES = [
  ["Paiement", [["depositPct", "Acompte (%)"], ["linkHours", "Validité d'un lien de paiement (heures)"], ["usdRate", "Taux du dollar (FCFA pour 1 $)"], ["vatPct", "TVA (%)"]]],
  ["Délais", [["confirmHours", "Confirmer une réservation sous (heures)"], ["docsDays", "Conservation des pièces (jours)"]]],
  ["Horaires", [["checkIn", "Arrivée dans un logement"], ["checkOut", "Départ d'un logement"], ["pickupFrom", "Remise des véhicules, à partir de"], ["pickupTo", "Remise des véhicules, jusqu'à"]]],
  ["Annulation", [["lodgingFullDays", "Logement : intégral jusqu'à (jours avant)"], ["lodgingPartialHours", "Logement : partiel jusqu'à (heures avant)"], ["partialPct", "Part de l'acompte remboursée (%)"], ["vehicleFullHours", "Véhicule : intégral jusqu'à (heures avant)"]]],
];
const LABELS = Object.fromEntries(RULES.flatMap(([, rows]) => rows));

/** Haute saison, réductions et règles de réservation : encore des données de démonstration, elles servent à l'écran Réservations. */
export function PricingRules() {
  const { db, act } = useStore();
  const confirm = useConfirm();
  const [view, setView] = useState("periodes");
  const [editing, setEditing] = useState(null);
  const target = (x) => (x.targetId ? itemName(db, x.kind, x.targetId) : x.kind === "logement" ? "Tous les logements" : "Toutes les catégories");
  const remove = async (name, action, id) => {
    if (await confirm({ title: `Supprimer ${name} ?`, text: "Les réservations déjà confirmées gardent leur prix.", action: "Supprimer", danger: true })) act(action, { id }, "Supprimé.");
  };
  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="flex flex-wrap items-center gap-2 text-muted"><DemoBadge />Sans effet sur le site. Ces règles serviront aux réservations payées en ligne.</p>
        {view !== "regles" && <Button small icon={Plus} onClick={() => setEditing({})}>{view === "periodes" ? "Ajouter une période" : "Ajouter une réduction"}</Button>}
      </div>
      <Tabs label="Périodes, réductions ou règles" value={view} onChange={setView} items={[{ value: "periodes", label: "Haute saison", count: db.seasons.length }, { value: "reductions", label: "Réductions de durée", count: db.reductions.length }, { value: "regles", label: "Règles générales" }]} />
      {view === "periodes" && (
        <Panel flush><DataTable rows={[...db.seasons].sort((a, b) => a.from.localeCompare(b.from))} empty="Aucune période." columns={[
          { label: "Période", render: (s) => <Cell title={s.label} sub={target(s)} /> },
          { label: "Dates", render: (s) => `${formatDay(s.from)} au ${formatDay(s.to)}` },
          { label: "Prix", align: "right", render: (s) => fcfa(s.price) },
          { label: "Durée minimum", align: "right", render: (s) => `${s.minStay} ${s.kind === "logement" ? "nuit" : "jour"}${s.minStay > 1 ? "s" : ""}` },
          { label: "Actions", actions: true, render: (s) => <><Button small variant="ghost" onClick={() => setEditing(s)}>Modifier</Button><Button small variant="quietDanger" onClick={() => remove("cette période", "seasonRemove", s.id)}>Supprimer</Button></> },
        ]} /></Panel>
      )}
      {view === "reductions" && (
        <Panel flush><DataTable rows={db.reductions} empty="Aucune réduction." columns={[
          { label: "S'applique à", render: (r) => <Cell title={target(r)} /> },
          { label: "À partir de", render: (r) => `${r.days} ${r.kind === "logement" ? "nuits" : "jours"}` },
          { label: "Réduction", align: "right", render: (r) => `${r.pct} %` },
          { label: "Actions", actions: true, render: (r) => <><Button small variant="ghost" onClick={() => setEditing(r)}>Modifier</Button><Button small variant="quietDanger" onClick={() => remove("cette réduction", "reductionRemove", r.id)}>Supprimer</Button></> },
        ]} /></Panel>
      )}
      {view === "regles" && <Rules key={JSON.stringify(db.settings)} />}
      {editing && view === "periodes" && <SeasonForm season={editing} onClose={() => setEditing(null)} />}
      {editing && view === "reductions" && <ReductionForm reduction={editing} onClose={() => setEditing(null)} />}
    </>
  );
}

function Rules() {
  const { db, act } = useStore();
  const f = useForm(db.settings);
  const [effective, setEffective] = useState(toDay());
  const changes = Object.fromEntries(Object.entries(f.values).filter(([key, value]) => !Object.is(value, db.settings[key])));
  const count = Object.keys(changes).length;
  const save = (e) => {
    e.preventDefault();
    const later = effective > toDay();
    if (act("settingsSave", { changes, effective }, later ? `Changement programmé pour le ${formatDay(effective)}.` : "Règles modifiées.").ok && later) f.setAll(db.settings);
  };
  return (
    <form onSubmit={save} noValidate className="grid gap-5">
      {db.scheduled.length > 0 && (
        <Panel title="Changements programmés"><ul className="grid gap-2">{db.scheduled.map((s) => (
          <li key={s.id} className="flex flex-wrap items-center justify-between gap-2"><span><b>{LABELS[s.key]}</b> : {db.settings[s.key]} → {s.value}, le {formatDay(s.effective)}</span><Button small variant="quietDanger" onClick={() => act("scheduledCancel", { id: s.id }, "Changement annulé.")}>Annuler</Button></li>
        ))}</ul></Panel>
      )}
      <div className="grid gap-5 lg:grid-cols-2">
        {RULES.map(([title, rows]) => (
          <Panel key={title} title={title}><div className="grid gap-4 sm:grid-cols-2">
            {rows.map(([key, label]) => <Field key={key} label={label}>{typeof db.settings[key] === "number" ? <NumberInput {...f.number(key)} /> : <Input type="time" {...f.bind(key)} />}</Field>)}
          </div></Panel>
        ))}
      </div>
      <div className="flex flex-wrap items-end gap-3 rounded-xl border border-line bg-white p-4 sm:p-5">
        <Field label="Date d'effet"><Input type="date" min={toDay()} value={effective} onChange={(e) => setEffective(e.target.value)} /></Field>
        <Button type="submit" disabled={!count || !effective}>{count ? `Enregistrer ${count} changement${count > 1 ? "s" : ""}` : "Aucun changement"}</Button>
      </div>
    </form>
  );
}

function SeasonForm({ season, onClose }) {
  const { db, act } = useStore();
  const f = useForm({ label: "", kind: "logement", targetId: "", from: "", to: "", price: NaN, minStay: 1, ...season });
  const v = f.values;
  return (
    <FormModal title={season.id ? "Modifier la période" : "Ajouter une période"} onClose={onClose} onSubmit={() => act("seasonSave", v, "Période enregistrée.")}>
      <Field label="Nom" wide><Input placeholder="Ex. Vodun Days" {...f.bind("label")} /></Field>
      <Field label="Type"><Select options={KINDS} value={v.kind} onChange={(e) => f.setAll({ ...v, kind: e.target.value, targetId: "" })} /></Field>
      <Field label={v.kind === "logement" ? "Logement" : "Catégorie"}><Select placeholder="Choisir" options={itemOptions(db, v.kind)} {...f.bind("targetId")} /></Field>
      <Field label="Du"><Input type="date" {...f.bind("from")} /></Field>
      <Field label="Au (inclus)"><Input type="date" min={v.from} {...f.bind("to")} /></Field>
      <Field label={v.kind === "logement" ? "Prix par nuit (FCFA)" : "Prix par jour (FCFA)"}><NumberInput {...f.number("price")} /></Field>
      <Field label="Durée minimum"><NumberInput {...f.number("minStay")} /></Field>
    </FormModal>
  );
}

function ReductionForm({ reduction, onClose }) {
  const { db, act } = useStore();
  const f = useForm({ kind: "logement", targetId: "", days: 7, pct: 10, ...reduction });
  const v = f.values;
  return (
    <FormModal title={reduction.id ? "Modifier la réduction" : "Ajouter une réduction"} onClose={onClose} onSubmit={() => act("reductionSave", v, "Réduction enregistrée.")}>
      <Field label="Type"><Select options={KINDS} value={v.kind} onChange={(e) => f.setAll({ ...v, kind: e.target.value, targetId: "" })} /></Field>
      <Field label="S'applique à"><Select placeholder="Tous" options={itemOptions(db, v.kind)} {...f.bind("targetId")} /></Field>
      <Field label="À partir de"><Select options={[{ value: 7, label: "7 jours" }, { value: 30, label: "30 jours" }]} value={v.days} onChange={(e) => f.set("days", Number(e.target.value))} /></Field>
      <Field label="Réduction (%)"><NumberInput max="100" {...f.number("pct")} /></Field>
    </FormModal>
  );
}
