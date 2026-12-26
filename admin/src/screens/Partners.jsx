import { Pencil, Plus } from "lucide-react";
import { useState } from "react";
import { useParams } from "react-router";
import { Message } from "~/App";
import { useConfirm, useToast } from "~/components/feedback";
import { Badge, Button, Cell, DataTable, Empty, Facts, Field, FormModal, Input, NumberInput, PageHeader, Panel, Select, Split, Textarea, useForm } from "~/components/ui";
import { download } from "~/lib/export";
import { addMonths, fcfa, formatDay, formatMonth, formatStamp, toDay } from "~/lib/format";
import { METHODS, options } from "~/lib/labels";
import { itemName } from "~/lib/lookup";
import { statement } from "~/lib/rules";
import { useStore } from "~/store/StoreProvider";

const assets = (db, p) => [
  ...db.listings.filter((l) => l.partnerId === p.id).map((l) => ({ id: l.id, name: l.title.fr, type: "Logement", active: l.published, off: "Masqué", on: "Publié" })),
  ...db.vehicles.filter((v) => v.partnerId === p.id).map((v) => ({ id: v.id, name: `${v.model} · ${v.plate}`, type: "Véhicule", active: v.available, off: "Indisponible", on: "Disponible" })),
];

export function Partners() {
  const { db, can } = useStore();
  const [adding, setAdding] = useState(false);
  const month = toDay().slice(0, 7);
  return (
    <>
      <PageHeader title="Partenaires" text="Propriétaires des logements et des véhicules confiés à Hope Multiservices.">{can("partners.edit") && <Button icon={Plus} onClick={() => setAdding(true)}>Ajouter un partenaire</Button>}</PageHeader>
      <Panel flush>
        <DataTable rows={db.partners} columns={[
          { label: "Partenaire", render: (p) => <Cell to={`/partenaires/${p.id}`} title={p.name} sub={p.contact} /> },
          { label: "Téléphone", render: (p) => p.phone || "—" },
          { label: "Biens confiés", align: "right", render: (p) => assets(db, p).length },
          { label: "Commission", align: "right", render: (p) => `${p.commission} %` },
          { label: `Part due, ${formatMonth(month)}`, align: "right", render: (p) => fcfa(statement(db, p, month).due) },
        ]} />
      </Panel>
      {adding && <PartnerForm onClose={() => setAdding(false)} />}
    </>
  );
}

function PartnerForm({ partner, onClose }) {
  const { act } = useStore();
  const f = useForm(partner ?? { name: "", contact: "", phone: "+229 ", email: "", commission: 20, payoutMethod: "virement", payoutAccount: "", notes: "" });
  return (
    <FormModal title={partner ? "Modifier le partenaire" : "Ajouter un partenaire"} onClose={onClose} onSubmit={() => act("partnerSave", f.values, "Partenaire enregistré.")}>
      <Field label="Nom ou société"><Input {...f.bind("name")} /></Field>
      <Field label="Contact"><Input {...f.bind("contact")} /></Field>
      <Field label="Téléphone"><Input type="tel" {...f.bind("phone")} /></Field>
      <Field label="E-mail"><Input type="email" {...f.bind("email")} /></Field>
      <Field label="Commission de Hope (%)"><NumberInput max="100" {...f.number("commission")} /></Field>
      <Field label="Moyen de reversement"><Select options={options(METHODS).filter((o) => o.value !== "carte")} {...f.bind("payoutMethod")} /></Field>
      <Field label="Coordonnées de reversement" wide><Input {...f.bind("payoutAccount")} /></Field>
      <Field label="Notes" wide><Textarea {...f.bind("notes")} /></Field>
    </FormModal>
  );
}

export function PartnerDetail() {
  const { id } = useParams();
  const { db, act, can } = useStore();
  const confirm = useConfirm();
  const toast = useToast();
  const [month, setMonth] = useState(toDay().slice(0, 7));
  const [editing, setEditing] = useState(false);
  const p = db.partners.find((x) => x.id === id);
  if (!p) return <Message title="Partenaire introuvable" text="Il n'existe pas ou a été supprimé." />;
  const s = statement(db, p, month);
  const payout = db.payouts.find((x) => x.partnerId === id && x.month === month);
  const months = Array.from({ length: 12 }, (_, i) => addMonths(toDay().slice(0, 7), -i));
  const asset = (b) => (b.kind === "logement" ? itemName(db, b.kind, b.itemId) : db.vehicles.find((v) => v.id === b.vehicleId).model);

  const exportStatement = async (format) => {
    try {
      await download(format, `releve-${p.id}-${month}`, [
        { label: "Réservation", value: (r) => r.booking.ref }, { label: "Bien", value: (r) => asset(r.booking) },
        { label: "Début", value: (r) => r.booking.from }, { label: "Fin", value: (r) => r.booking.to },
        { label: "Location (FCFA)", value: (r) => r.rental }, { label: `Commission ${p.commission} % (FCFA)`, value: (r) => r.commission }, { label: "Part due (FCFA)", value: (r) => r.due },
      ], s.rows);
      toast("Relevé téléchargé.");
    } catch {
      toast("Le téléchargement a échoué. Réessayez.", "error");
    }
  };
  const markPaid = async () => {
    if (await confirm({ title: "Marquer ce mois reversé ?", text: `${fcfa(s.due)} à ${p.name} pour ${formatMonth(month)}. Le virement est fait hors du site.`, action: "Marquer reversé" })) act("payoutMark", { partnerId: id, month }, "Reversement enregistré.");
  };

  return (
    <>
      <PageHeader title={p.name} text={`Commission de Hope : ${p.commission} %`} back={{ to: "/partenaires", label: "Partenaires" }}>{can("partners.edit") && <Button variant="secondary" icon={Pencil} onClick={() => setEditing(true)}>Modifier</Button>}</PageHeader>
      <Split
        main={
          <Panel title="Relevé du mois" flush action={<Select aria-label="Mois du relevé" className="w-auto capitalize" options={months.map((m) => ({ value: m, label: formatMonth(m) }))} value={month} onChange={(e) => setMonth(e.target.value)} />}>
            <DataTable key={month} rows={s.rows} rowKey={(r) => r.booking.id} empty="Aucune location clôturée ce mois-ci." columns={[
              { label: "Bien", render: (r) => <Cell title={asset(r.booking)} sub={`${r.booking.ref} · fin le ${formatDay(r.booking.to)}`} /> },
              { label: "Location", align: "right", render: (r) => fcfa(r.rental) },
              { label: "Commission", align: "right", render: (r) => fcfa(r.commission) },
              { label: "Part due", align: "right", render: (r) => <b>{fcfa(r.due)}</b> },
            ]} />
            {s.rows.length > 0 && (
              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line p-4 sm:px-5">
                <div><p className="text-xs text-muted">Total à reverser</p><p className="text-xl font-bold text-brand tabular-nums">{fcfa(payout?.amount ?? s.due)}</p>{payout && <p className="text-xs text-ok">Reversé le {formatStamp(payout.paidAt)} par {payout.by}</p>}</div>
                <div className="flex flex-wrap gap-2">
                  <Button variant="secondary" onClick={() => exportStatement("xlsx")}>Excel</Button><Button variant="secondary" onClick={() => exportStatement("csv")}>CSV</Button>
                  {!payout && can("partners.edit") && <Button onClick={markPaid}>Marquer reversé</Button>}
                </div>
              </div>
            )}
          </Panel>
        }
        side={<>
          <Panel title="Contact"><Facts items={[["Personne", p.contact], ["Téléphone", p.phone], ["E-mail", p.email], ["Reversement", METHODS[p.payoutMethod]], ["Coordonnées", p.payoutAccount]]} />{p.notes && <p className="mt-4 rounded-lg bg-surface p-3">{p.notes}</p>}</Panel>
          <Panel title="Biens confiés">
            {assets(db, p).length ? <ul className="grid gap-3">{assets(db, p).map((a) => <li key={a.id} className="flex items-center justify-between gap-3"><div><p className="font-semibold">{a.name}</p><p className="text-xs text-muted">{a.type}</p></div><Badge tone={a.active ? "green" : "gray"} label={a.active ? a.on : a.off} /></li>)}</ul> : <Empty>Aucun bien pour le moment.</Empty>}
          </Panel>
        </>}
      />
      {editing && <PartnerForm partner={p} onClose={() => setEditing(false)} />}
    </>
  );
}
