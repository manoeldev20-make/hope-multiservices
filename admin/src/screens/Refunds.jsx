import { Plus } from "lucide-react";
import { useState } from "react";
import { useSearchParams } from "react-router";
import { useConfirm } from "~/components/feedback";
import { Badge, Button, Cell, DataTable, Field, FormModal, Input, NumberInput, PageHeader, Panel, Select, Tabs, useForm } from "~/components/ui";
import { fcfa, formatStamp } from "~/lib/format";
import { REFUND_STATUS } from "~/lib/labels";
import { customerName } from "~/lib/lookup";
import { useStore } from "~/store/StoreProvider";

const VIEWS = { a_valider: ["À valider", ["a_valider"]], a_executer: ["Validés, à exécuter", ["a_executer"]], historique: ["Historique", ["execute", "refuse"]] };

/** Trois mains différentes : le gestionnaire propose, le responsable valide, la comptabilité exécute. */
export function Refunds() {
  const { db, act, can } = useStore();
  const confirm = useConfirm();
  const [params, setParams] = useSearchParams();
  const [modal, setModal] = useState(null);
  const view = VIEWS[params.get("vue")] ? params.get("vue") : can("refunds.validate") || !can("refunds.execute") ? "a_valider" : "a_executer";
  const rows = db.refunds.filter((r) => VIEWS[view][1].includes(r.status)).sort((a, b) => b.at.localeCompare(a.at));
  const refOf = (r) => db.bookings.find((b) => b.id === r.bookingId)?.ref ?? db.payments.find((p) => p.id === r.paymentId).label;

  const execute = async (r) => {
    if (await confirm({ title: "Marquer ce remboursement exécuté ?", text: `${fcfa(r.approved)} à ${customerName(db, r.customerId)}. Confirmez seulement si le remboursement a bien été fait dans KkiaPay ou par virement.`, action: "Marquer exécuté" })) act("refundExecute", { id: r.id }, "Remboursement marqué exécuté.");
  };

  return (
    <>
      <PageHeader title="Remboursements" text="Le gestionnaire propose, le responsable valide, la comptabilité exécute.">
        {can("refunds.propose") && <Button icon={Plus} onClick={() => setModal({ type: "propose" })}>Proposer un remboursement</Button>}
      </PageHeader>
      <Tabs label="Remboursements affichés" value={view} onChange={(vue) => setParams({ vue })} items={Object.entries(VIEWS).map(([value, [label, statuses]]) => ({ value, label, count: db.refunds.filter((r) => statuses.includes(r.status)).length }))} />
      <Panel flush>
        <DataTable key={view} rows={rows} empty="Aucun remboursement dans cette liste." columns={[
          { label: "Client", render: (r) => <Cell to={can("bookings.edit") && r.bookingId ? `/reservations/${r.bookingId}` : undefined} title={customerName(db, r.customerId)} sub={refOf(r)} /> },
          { label: "Règle et motif", render: (r) => <Cell title={<span className="font-medium">{r.rule}</span>} sub={r.note ? `${r.reason} · ${r.note}` : r.reason} /> },
          { label: "Suivi", render: (r) => <Cell title={<span className="font-medium">{formatStamp(r.at)}</span>} sub={[`Proposé par ${r.proposedBy}`, r.validatedBy && `${r.status === "refuse" ? "refusé" : "validé"} par ${r.validatedBy}`, r.executedBy && `exécuté par ${r.executedBy}`].filter(Boolean).join(", ")} /> },
          { label: "Montant", align: "right", render: (r) => <b>{fcfa(r.approved)}</b> },
          { label: "Statut", render: (r) => <Badge {...REFUND_STATUS[r.status]} /> },
          { label: "Actions", actions: true, render: (r) => <>
            {r.status === "a_valider" && can("refunds.validate") && <>
              <Button small onClick={() => setModal({ type: "approve", refund: r })}>Valider</Button>
              <Button small variant="quietDanger" onClick={() => setModal({ type: "refuse", refund: r })}>Refuser</Button>
            </>}
            {r.status === "a_executer" && can("refunds.execute") && <Button small onClick={() => execute(r)}>Marquer exécuté</Button>}
          </> },
        ]} />
      </Panel>
      {modal?.type === "propose" && <ProposeForm onClose={() => setModal(null)} />}
      {["approve", "refuse"].includes(modal?.type) && <DecideForm refund={modal.refund} approve={modal.type === "approve"} onClose={() => setModal(null)} />}
    </>
  );
}

function ProposeForm({ onClose }) {
  const { db, act } = useStore();
  const f = useForm({ paymentId: "", amount: NaN, reason: "" });
  const payments = db.payments.filter((p) => p.status === "recu").sort((a, b) => b.at.localeCompare(a.at));
  return (
    <FormModal title="Proposer un remboursement" action="Envoyer au responsable" onClose={onClose} onSubmit={() => act("refundPropose", f.values, "Proposition envoyée au responsable.")}>
      <Field label="Paiement" wide hint="Pour une annulation, passez par la réservation : le montant est calculé selon la règle."><Select placeholder="Choisir un paiement" options={payments.map((p) => ({ value: p.id, label: `${p.label} · ${customerName(db, p.customerId)} · ${fcfa(p.amount)}` }))} {...f.bind("paymentId")} /></Field>
      <Field label="Montant (FCFA)"><NumberInput {...f.number("amount")} /></Field>
      <Field label="Motif"><Input {...f.bind("reason")} /></Field>
    </FormModal>
  );
}

function DecideForm({ refund: r, approve, onClose }) {
  const { db, act } = useStore();
  const f = useForm({ amount: r.computed, note: "" });
  return (
    <FormModal title={approve ? "Valider le remboursement" : "Refuser le remboursement"} action={approve ? "Valider" : "Refuser"} danger={!approve} onClose={onClose} onSubmit={() => act("refundDecide", { id: r.id, approve, ...f.values }, approve ? "Validé : la comptabilité peut l'exécuter." : "Remboursement refusé.")}>
      <p className="text-muted sm:col-span-2">{customerName(db, r.customerId)} · {r.rule} · montant calculé : {fcfa(r.computed)}</p>
      {approve && <Field label="Montant validé (FCFA)"><NumberInput max={r.computed} {...f.number("amount")} /></Field>}
      <Field label={approve ? "Remarque (facultatif)" : "Motif du refus"}><Input {...f.bind("note")} /></Field>
    </FormModal>
  );
}
