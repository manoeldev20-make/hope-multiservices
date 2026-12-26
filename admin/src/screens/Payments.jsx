import { Copy, Plus } from "lucide-react";
import { useState } from "react";
import { useSearchParams } from "react-router";
import { useToast } from "~/components/feedback";
import { Badge, Button, Cell, DataTable, Facts, Field, Filter, Filters, FormModal, Input, Modal, NumberInput, PageHeader, Panel, Select, Tabs, useForm } from "~/components/ui";
import { fcfa, fold, formatStamp } from "~/lib/format";
import { LINK_STATUS, METHODS, PAYMENT_STATUS, options } from "~/lib/labels";
import { customerName, customerOf, customerOptions } from "~/lib/lookup";
import { useStore } from "~/store/StoreProvider";

const VIEWS = { recu: "Paiements reçus", a_verifier: "À vérifier", echoue: "Échoués", liens: "Liens envoyés" };

export function Payments() {
  const { db, act, can } = useStore();
  const toast = useToast();
  const [params, setParams] = useSearchParams();
  const view = VIEWS[params.get("vue")] ? params.get("vue") : "recu";
  const [search, setSearch] = useState("");
  const [method, setMethod] = useState("");
  const [modal, setModal] = useState(null);
  const edit = can("payments.edit");
  const match = (x) => fold(`${x.label} ${x.ref ?? ""} ${x.invoiceNo ?? ""} ${x.kkiapayRef ?? ""} ${customerName(db, x.customerId)}`).includes(fold(search));
  const count = (key) => (key === "liens" ? db.links.filter((l) => l.status !== "paye").length : db.payments.filter((p) => p.status === key).length);
  const links = db.links.filter((l) => l.status !== "paye" && match(l)).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const payments = db.payments.filter((p) => p.status === view && (!method || p.method === method) && match(p)).sort((a, b) => b.at.localeCompare(a.at));

  const copy = async (link) => {
    try {
      await navigator.clipboard.writeText(`https://exemple.invalid/pay/${link.token}`);
      toast("Lien de démonstration copié.");
    } catch {
      toast("Le navigateur a bloqué la copie.", "error");
    }
  };

  return (
    <>
      <PageHeader title="Paiements" text={edit ? "Liens KkiaPay et paiements reçus, en ligne ou hors ligne." : "Consultation seule."}>
        {edit && <Button icon={Plus} onClick={() => setModal({ type: "link" })}>Créer un lien de paiement</Button>}
      </PageHeader>
      <Tabs label="Paiements affichés" value={view} onChange={(vue) => setParams({ vue })} items={Object.entries(VIEWS).map(([value, label]) => ({ value, label, count: count(value) }))} />
      <Panel flush>
        <Filters search={search} onSearch={setSearch} placeholder="Client, objet ou référence">
          {view !== "liens" && <Filter aria-label="Moyen de paiement" placeholder="Tous les moyens" options={options(METHODS)} value={method} onChange={(e) => setMethod(e.target.value)} />}
        </Filters>
        {view === "liens" ? (
          <DataTable key="liens" rows={links} empty="Aucun lien en attente." columns={[
            { label: "Objet", render: (l) => <Cell title={l.label} sub={customerName(db, l.customerId)} /> },
            { label: "Montant", align: "right", render: (l) => fcfa(l.amount) },
            { label: "Date limite", render: (l) => formatStamp(l.expiresAt) },
            { label: "Envois", render: (l) => l.sentCount },
            { label: "Statut", render: (l) => <Badge {...LINK_STATUS[l.status]} /> },
            ...(edit ? [{ label: "Actions", actions: true, render: (l) => <>
              {l.status === "envoye" && <Button small variant="ghost" icon={Copy} onClick={() => copy(l)}>Copier</Button>}
              <Button small variant="ghost" onClick={() => act("linkResend", { id: l.id }, "Lien renvoyé (simulation).")}>Renvoyer</Button>
              {l.status === "envoye" && <Button small variant="secondary" onClick={() => setModal({ type: "offline", link: l })}>Payé hors ligne</Button>}
            </> }] : []),
          ]} />
        ) : (
          <DataTable key={view} rows={payments} empty="Aucun paiement dans cette liste." columns={[
            { label: "Paiement", render: (p) => <Cell title={p.label} sub={`${customerName(db, p.customerId)} · ${p.ref}`} /> },
            { label: "Date", render: (p) => formatStamp(p.at) },
            { label: "Moyen", render: (p) => <Cell title={<span className="font-medium">{METHODS[p.method]}</span>} sub={p.online ? p.kkiapayRef : "Hors ligne"} /> },
            { label: "Montant", align: "right", render: (p) => <b>{fcfa(p.amount)}</b> },
            { label: "Frais du client", align: "right", render: (p) => fcfa(p.fee) },
            { label: "Statut", render: (p) => <Badge {...PAYMENT_STATUS[p.status]} /> },
            { label: "Actions", actions: true, render: (p) => <>
              {p.invoiceNo && <Button small variant="ghost" onClick={() => setModal({ type: "invoice", number: p.invoiceNo })}>Facture</Button>}
              {p.status === "a_verifier" && edit && <Button small variant="secondary" onClick={() => act("paymentVerify", { id: p.id }, "Paiement confirmé (simulation).")}>Vérifier auprès de KkiaPay</Button>}
            </> },
          ]} />
        )}
      </Panel>
      {modal?.type === "link" && <LinkForm onClose={() => setModal(null)} />}
      {modal?.type === "offline" && <OfflineForm link={modal.link} onClose={() => setModal(null)} />}
      {modal?.type === "invoice" && <InvoiceModal number={modal.number} onClose={() => setModal(null)} />}
    </>
  );
}

/** Lien libre : devis accepté, prestation ponctuelle… */
export function LinkForm({ label = "", onClose }) {
  const { db, act } = useStore();
  const f = useForm({ customerId: "", label, amount: NaN, hours: 72 });
  return (
    <FormModal title="Créer un lien de paiement" action="Créer le lien" onClose={onClose} onSubmit={() => act("linkCreate", f.values, "Lien créé. Retrouvez-le dans « Liens envoyés ».")}>
      <Field label="Client" wide><Select placeholder="Choisir un client" options={customerOptions(db)} {...f.bind("customerId")} /></Field>
      <Field label="Objet" wide><Input placeholder="Ex. Décoration de réception, devis du 12 janvier" {...f.bind("label")} /></Field>
      <Field label="Montant (FCFA)"><NumberInput {...f.number("amount")} /></Field>
      <Field label="Durée de validité"><Select options={[24, 48, 72, 168].map((h) => ({ value: h, label: h < 72 ? `${h} heures` : `${h / 24} jours` }))} value={f.values.hours} onChange={(e) => f.set("hours", Number(e.target.value))} /></Field>
    </FormModal>
  );
}

export function OfflineForm({ link, onClose }) {
  const { db, act } = useStore();
  const f = useForm({ method: "especes", reference: "" });
  return (
    <FormModal title="Saisir un paiement hors ligne" action={`Enregistrer ${fcfa(link.amount)}`} onClose={onClose} onSubmit={() => act("paymentOffline", { linkId: link.id, ...f.values }, "Paiement enregistré, facture émise.")}>
      <div className="sm:col-span-2"><Facts items={[["Objet", link.label], ["Client", customerName(db, link.customerId)]]} /></div>
      <Field label="Moyen"><Select options={options(METHODS).filter((o) => o.value !== "carte")} {...f.bind("method")} /></Field>
      <Field label="Référence (facultatif)"><Input {...f.bind("reference")} /></Field>
      <p className="text-muted sm:col-span-2">La facture est émise tout de suite et ne pourra plus être modifiée.</p>
    </FormModal>
  );
}

export function InvoiceModal({ number, onClose }) {
  const { db } = useStore();
  const i = db.invoices.find((x) => x.number === number);
  const c = customerOf(db, i.customerId);
  const payment = db.payments.find((p) => p.id === i.paymentId);
  const row = (label, value, strong) => <div className={strong ? "flex justify-between border-t border-line pt-2 text-base font-bold text-brand" : "flex justify-between"}><dt>{label}</dt><dd>{value}</dd></div>;
  return (
    <Modal title={`Facture ${i.number}`} onClose={onClose}>
      <p className="mb-5 rounded-lg bg-gold-soft px-3 py-2 text-gold-dark">Aperçu de démonstration, sans valeur comptable. Le PDF définitif sera produit par le serveur.</p>
      <Facts items={[["Émise par", "Hope Multiservices"], ["Date", formatStamp(i.at)], ["Client", c.company || c.name], c.ifu && ["IFU", c.ifu], ["Moyen de paiement", METHODS[payment.method]], ["Référence", payment.ref]]} />
      <dl className="mt-6 grid gap-2 border-t border-line pt-4 tabular-nums">
        {row(i.label, fcfa(i.ttc))}
        {row("Montant HT", fcfa(i.ht))}
        {row(`TVA (${i.vatPct} %)`, fcfa(i.vat))}
        {row("Payé TTC", fcfa(i.ttc), true)}
        {row("Reste à payer", fcfa(i.remaining))}
      </dl>
      <div className="no-print mt-6 flex justify-end"><Button variant="secondary" onClick={() => window.print()}>Imprimer</Button></div>
    </Modal>
  );
}
