import { FileLock2, MessageCircle, Pencil, Plus } from "lucide-react";
import { useState } from "react";
import { useParams } from "react-router";
import { Message } from "~/App";
import { Badge, Button, Cell, DataTable, Empty, Facts, Field, Filter, Filters, FormModal, Input, Modal, Notes, PageHeader, Panel, Select, Split, useForm } from "~/components/ui";
import { digits, fcfa, fold, formatDay, formatDayShort, formatStamp } from "~/lib/format";
import { BOOKING_STATUS } from "~/lib/labels";
import { itemName, waLink } from "~/lib/lookup";
import { useStore } from "~/store/StoreProvider";
import { InvoiceModal } from "./Payments";

const KINDS = [{ value: "particulier", label: "Particulier" }, { value: "entreprise", label: "Entreprise" }];

export function Customers() {
  const { db } = useStore();
  const [search, setSearch] = useState("");
  const [kind, setKind] = useState("");
  const [adding, setAdding] = useState(false);
  const phone = digits(search);
  const rows = db.customers.filter((c) => (!kind || c.kind === kind) && (fold(`${c.name} ${c.email} ${c.country}`).includes(fold(search)) || (phone.length > 3 && digits(c.phone).includes(phone))));
  const spent = (c) => db.payments.filter((p) => p.customerId === c.id && p.status === "recu").reduce((s, p) => s + p.amount, 0);
  return (
    <>
      <PageHeader title="Clients"><Button icon={Plus} onClick={() => setAdding(true)}>Créer un client</Button></PageHeader>
      <Panel flush>
        <Filters search={search} onSearch={setSearch} placeholder="Nom, téléphone ou e-mail"><Filter aria-label="Type de client" placeholder="Tous les clients" options={KINDS} value={kind} onChange={(e) => setKind(e.target.value)} /></Filters>
        <DataTable rows={rows} empty="Aucun client trouvé." columns={[
          { label: "Client", render: (c) => <Cell to={`/clients/${c.id}`} title={c.name} sub={c.email} /> },
          { label: "Téléphone", render: (c) => <span className="whitespace-nowrap">{c.phone}</span> },
          { label: "Pays", render: (c) => c.country || "—" },
          { label: "Réservations", align: "right", render: (c) => db.bookings.filter((b) => b.customerId === c.id).length },
          { label: "Total payé", align: "right", render: (c) => fcfa(spent(c)) },
          { label: "Compte", render: (c) => <Badge {...(c.activated ? { tone: "green", label: "Activé" } : { tone: "gold", label: "Invitation envoyée" })} /> },
        ]} />
      </Panel>
      {adding && <CustomerForm onClose={() => setAdding(false)} />}
    </>
  );
}

function CustomerForm({ customer, onClose }) {
  const { act } = useStore();
  const { id, name, phone, email, country, kind, company, ifu } = customer ?? {};
  const f = useForm({ name: name ?? "", phone: phone ?? "+229 ", email: email ?? "", country: country ?? "Bénin", kind: kind ?? "particulier", company: company ?? "", ifu: ifu ?? "", ...(id && { id }) });
  return (
    <FormModal title={id ? "Modifier le client" : "Créer un client"} action={id ? "Enregistrer" : "Créer et inviter"} onClose={onClose} onSubmit={() => act("customerSave", f.values, id ? "Client modifié." : "Client créé, lien d'activation envoyé (simulation).")}>
      <Field label="Nom complet"><Input {...f.bind("name")} /></Field>
      <Field label="Type"><Select options={KINDS} {...f.bind("kind")} /></Field>
      <Field label="Téléphone WhatsApp"><Input type="tel" {...f.bind("phone")} /></Field>
      <Field label="E-mail"><Input type="email" {...f.bind("email")} /></Field>
      <Field label="Pays"><Input {...f.bind("country")} /></Field>
      {f.values.kind === "entreprise" && <><Field label="Raison sociale"><Input {...f.bind("company")} /></Field><Field label="IFU"><Input {...f.bind("ifu")} /></Field></>}
    </FormModal>
  );
}

export function CustomerDetail() {
  const { id } = useParams();
  const { db, act } = useStore();
  const [modal, setModal] = useState(null);
  const c = db.customers.find((x) => x.id === id);
  if (!c) return <Message title="Client introuvable" text="Vérifiez le nom dans la recherche." />;
  const bookings = db.bookings.filter((b) => b.customerId === id).sort((a, b) => b.from.localeCompare(a.from));
  const invoices = db.invoices.filter((i) => i.customerId === id).sort((a, b) => b.number.localeCompare(a.number));
  const open = (d) => { if (act("documentOpen", { id, documentId: d.id }).ok) setModal({ type: "document", document: d }); };
  return (
    <>
      <PageHeader title={c.name} text={`Client depuis le ${formatStamp(c.createdAt)}`} badge={c.activated ? undefined : { tone: "gold", label: "Compte non activé" }} back={{ to: "/clients", label: "Clients" }}>
        <Button to={`/reservations?nouvelle=1&client=${id}`}>Saisir une réservation</Button>
        <Button variant="secondary" icon={Pencil} onClick={() => setModal({ type: "edit" })}>Modifier</Button>
      </PageHeader>
      <Split
        main={<>
          <Panel title="Réservations" flush>
            <DataTable rows={bookings} empty="Aucune réservation." columns={[
              { label: "Réservation", render: (b) => <Cell to={`/reservations/${b.id}`} title={b.ref} sub={itemName(db, b.kind, b.itemId)} /> },
              { label: "Dates", render: (b) => `${formatDayShort(b.from)} → ${formatDayShort(b.to)}` },
              { label: "Total", align: "right", render: (b) => fcfa(b.price.total) },
              { label: "Statut", render: (b) => <Badge {...BOOKING_STATUS[b.status]} /> },
            ]} />
          </Panel>
          <Panel title="Factures" flush>
            <DataTable rows={invoices} rowKey={(i) => i.number} empty="Aucune facture." columns={[
              { label: "Facture", render: (i) => <Cell title={i.number} sub={i.label} /> },
              { label: "Date", render: (i) => formatStamp(i.at) },
              { label: "Montant", align: "right", render: (i) => fcfa(i.ttc) },
              { label: "Actions", actions: true, render: (i) => <Button small variant="ghost" onClick={() => setModal({ type: "invoice", number: i.number })}>Ouvrir</Button> },
            ]} />
          </Panel>
          <Panel title="Notes internes"><Notes notes={c.notes} onAdd={(text) => act("customerNote", { id, text })} /></Panel>
        </>}
        side={<>
          <Panel title="Coordonnées">
            <Facts items={[["Téléphone", c.phone], ["E-mail", c.email], ["Pays", c.country], ["Type", c.kind === "entreprise" ? "Entreprise" : "Particulier"], c.company && ["Raison sociale", c.company], c.ifu && ["IFU", c.ifu]]} />
            <a className="mt-4 inline-flex h-9 items-center gap-2 rounded-lg border border-[#c5cad4] px-3 text-[13px] font-semibold text-brand hover:bg-brand-soft" href={waLink(c.phone)} target="_blank" rel="noreferrer"><MessageCircle className="size-4" />WhatsApp</a>
          </Panel>
          <Panel title="Pièces">
            {c.documents.length ? (
              <ul className="grid gap-3">{c.documents.map((d) => (
                <li key={d.id} className="flex items-center justify-between gap-2"><div><p className="font-semibold">{d.type}</p><p className="text-xs text-muted">Supprimée le {formatDay(d.deleteOn)}</p></div><Button small variant="secondary" onClick={() => open(d)}>Ouvrir</Button></li>
              ))}</ul>
            ) : <Empty>Aucune pièce reçue.</Empty>}
          </Panel>
          <Panel title="Consentements">
            {c.consents.length ? <ul className="grid gap-2">{c.consents.map((x) => <li key={x.label}>{x.label}<br /><span className="text-xs text-muted">{formatStamp(x.at)}</span></li>)}</ul> : <p className="text-muted">Donnés par le client à l'activation du compte.</p>}
          </Panel>
        </>}
      />
      {modal?.type === "edit" && <CustomerForm customer={c} onClose={() => setModal(null)} />}
      {modal?.type === "invoice" && <InvoiceModal number={modal.number} onClose={() => setModal(null)} />}
      {modal?.type === "document" && (
        <Modal title={modal.document.type} onClose={() => setModal(null)}>
          <div className="grid place-items-center gap-3 rounded-xl bg-surface px-6 py-14 text-center"><FileLock2 className="size-9 text-muted" aria-hidden="true" /><p className="max-w-xs text-muted">Aucun fichier dans la démo. Le serveur affichera la pièce avec un lien valable 5 minutes.</p></div>
          <p className="mt-4 text-muted">Cette ouverture est notée dans le journal des actions.</p>
        </Modal>
      )}
    </>
  );
}
