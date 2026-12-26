import { Plus } from "lucide-react";
import { useState } from "react";
import { useConfirm } from "~/components/feedback";
import { Badge, Button, Cell, DataTable, Field, FormModal, Input, NumberInput, PageHeader, Panel, Select, Tabs, useForm } from "~/components/ui";
import { addDays, fcfa, formatDay, toDay } from "~/lib/format";
import { DUE_STATUS, FREQUENCIES, SUBSCRIPTION_STATUS, options } from "~/lib/labels";
import { customerName, customerOptions } from "~/lib/lookup";
import { useStore } from "~/store/StoreProvider";
import { OfflineForm } from "./Payments";

export function Subscriptions() {
  const { db, act } = useStore();
  const confirm = useConfirm();
  const [view, setView] = useState("abonnements");
  const [adding, setAdding] = useState(false);
  const [paying, setPaying] = useState(null);
  const dues = db.subscriptions.flatMap((s) => s.dues.map((d) => ({ ...d, subscription: s }))).sort((a, b) => b.date.localeCompare(a.date));
  const unpaid = dues.filter((d) => d.status === "impayee");

  const change = async (s, status) => {
    const words = { suspendu: ["Suspendre", "Aucune nouvelle échéance ne sera créée."], resilie: ["Résilier", "Cette action est définitive. Les échéances déjà dues restent à payer."], actif: ["Reprendre", "Les échéances reprennent au prochain terme."] }[status];
    if (await confirm({ title: `${words[0]} cet abonnement ?`, text: `${customerName(db, s.customerId)} · ${s.service}. ${words[1]}`, action: words[0], danger: status === "resilie" })) act("subscriptionStatus", { id: s.id, status }, "Abonnement modifié.");
  };
  const linkOf = (d) => db.links.find((l) => l.dueId === d.id && l.status === "envoye");
  const dueColumns = [
    { label: "Client", render: (d) => <Cell to={`/clients/${d.subscription.customerId}`} title={customerName(db, d.subscription.customerId)} sub={d.subscription.service} /> },
    { label: "Échéance", render: (d) => formatDay(d.date) },
    { label: "Montant", align: "right", render: (d) => fcfa(d.amount) },
    { label: "Statut", render: (d) => <Badge {...DUE_STATUS[d.status]} /> },
    { label: "Actions", actions: true, render: (d) => d.status !== "payee" && <>
      <Button small variant={d.status === "impayee" ? "primary" : "ghost"} onClick={() => act("subscriptionRemind", { id: d.subscription.id, dueId: d.id }, "Lien envoyé au client (simulation).")}>{d.status === "a_venir" ? "Envoyer le lien" : "Relancer"}</Button>
      {linkOf(d) && <Button small variant="ghost" onClick={() => setPaying(linkOf(d))}>Payé hors ligne</Button>}
    </> },
  ];
  return (
    <>
      <PageHeader title="Abonnements" text="Contrats Care & Clean. Un lien de paiement part 3 jours avant chaque échéance."><Button icon={Plus} onClick={() => setAdding(true)}>Créer un abonnement</Button></PageHeader>
      <Tabs label="Abonnements affichés" value={view} onChange={setView} items={[{ value: "abonnements", label: "Abonnements", count: db.subscriptions.length }, { value: "echeances", label: "Échéances", count: dues.length }, { value: "impayes", label: "Impayés", count: unpaid.length }]} />
      <Panel flush>
        {view === "abonnements" ? (
          <DataTable key="a" rows={db.subscriptions} columns={[
            { label: "Client", render: (s) => <Cell to={`/clients/${s.customerId}`} title={customerName(db, s.customerId)} sub={s.service} /> },
            { label: "Fréquence", render: (s) => FREQUENCIES[s.frequency] },
            { label: "Montant", align: "right", render: (s) => fcfa(s.amount) },
            { label: "Prochaine échéance", render: (s) => formatDay(s.dues.find((d) => d.status !== "payee")?.date) },
            { label: "Statut", render: (s) => <Badge {...SUBSCRIPTION_STATUS[s.status]} /> },
            { label: "Actions", actions: true, render: (s) => s.status !== "resilie" && <>
              {s.status === "actif" ? <Button small variant="ghost" onClick={() => change(s, "suspendu")}>Suspendre</Button> : <Button small variant="secondary" onClick={() => change(s, "actif")}>Reprendre</Button>}
              <Button small variant="quietDanger" onClick={() => change(s, "resilie")}>Résilier</Button>
            </> },
          ]} />
        ) : <DataTable key={view} rows={view === "impayes" ? unpaid : dues} empty="Aucun impayé." columns={dueColumns} />}
      </Panel>
      {adding && <SubscriptionForm onClose={() => setAdding(false)} />}
      {paying && <OfflineForm link={paying} onClose={() => setPaying(null)} />}
    </>
  );
}

function SubscriptionForm({ onClose }) {
  const { db, act } = useStore();
  const f = useForm({ customerId: "", service: "", frequency: "mensuelle", amount: NaN, start: addDays(toDay(), 7) });
  return (
    <FormModal title="Créer un abonnement" action="Créer l'abonnement" onClose={onClose} onSubmit={() => act("subscriptionCreate", f.values, "Abonnement créé.")}>
      <Field label="Client" wide><Select placeholder="Choisir un client" options={customerOptions(db)} {...f.bind("customerId")} /></Field>
      <Field label="Prestation" wide><Input placeholder="Ex. Ménage à domicile, 2 passages par semaine" {...f.bind("service")} /></Field>
      <Field label="Fréquence de paiement"><Select options={options(FREQUENCIES)} {...f.bind("frequency")} /></Field>
      <Field label="Montant par échéance (FCFA)"><NumberInput {...f.number("amount")} /></Field>
      <Field label="Première échéance"><Input type="date" min={toDay()} {...f.bind("start")} /></Field>
    </FormModal>
  );
}
