import { useState } from "react";
import { Link, useParams } from "react-router";
import { Message } from "~/App";
import { useConfirm } from "~/components/feedback";
import { Badge, Button, Check, Empty, Facts, Field, FormModal, Input, NumberInput, Notes, PageHeader, Panel, PriceLines, Select, Split, Textarea, Timeline, useForm } from "~/components/ui";
import { addDays, eur, fcfa, formatDay, formatStamp, usd } from "~/lib/format";
import { BOOKING_STATUS, LINK_STATUS, METHODS, PAYMENT_STATUS, SOURCES } from "~/lib/labels";
import { customerOf, itemName, itemOptions, vehicleName } from "~/lib/lookup";
import { freeVehicles } from "~/lib/rules";
import { cancelPreview, extensionQuote, paidOn } from "~/store/mutations";
import { useStore } from "~/store/StoreProvider";
import { Countdown } from "./Home";
import { OfflineForm } from "./Payments";

export function BookingDetail() {
  const { id } = useParams();
  const { db, act } = useStore();
  const confirm = useConfirm();
  const [modal, setModal] = useState(null);
  const b = db.bookings.find((x) => x.id === id);
  if (!b) return <Message title="Réservation introuvable" text="Vérifiez la référence dans la recherche." />;

  const customer = customerOf(db, b.customerId);
  const lodging = b.kind === "logement";
  const paid = paidOn(db, id);
  const left = Math.max(0, b.price.total - paid);
  const links = db.links.filter((l) => l.bookingId === id);
  const payments = db.payments.filter((p) => p.bookingId === id);
  const pending = links.find((l) => l.status === "envoye");
  const owned = lodging ? db.listings.find((l) => l.id === b.itemId) : db.vehicles.find((v) => v.id === b.vehicleId);
  const partner = db.partners.find((p) => p.id === owned?.partnerId);
  const needsLicence = !lodging && !b.withDriver;
  const hasLicence = customer.documents.some((d) => d.type === "Permis de conduire");
  const close = () => setModal(null);
  const is = (...statuses) => statuses.includes(b.status);

  const onConfirm = async () => {
    if (await confirm({ title: "Confirmer cette réservation ?", text: `Le prix de ${fcfa(b.price.total)} est figé et un lien d'acompte de ${fcfa(b.price.deposit)}, valable ${db.settings.linkHours} h, est envoyé à ${customer.name}.`, action: "Confirmer la réservation" }))
      act("bookingConfirm", { id }, "Réservation confirmée, lien d'acompte créé.");
  };
  const onAccepted = async () => {
    if (await confirm({ title: "Le client accepte la proposition ?", text: "Les dates, le bien et le prix sont mis à jour. La réservation revient ensuite « À confirmer ».", action: "Mettre à jour" }))
      act("bookingProposalAccepted", { id }, "Réservation mise à jour.");
  };

  return (
    <>
      <PageHeader title={b.ref} text={`${itemName(db, b.kind, b.itemId)}, du ${formatDay(b.from)} au ${formatDay(b.to)}`} badge={BOOKING_STATUS[b.status]} back={{ to: "/reservations", label: "Réservations" }}>
        {is("a_confirmer") && <Button onClick={onConfirm}>Confirmer</Button>}
        {is("a_confirmer") && <Button variant="secondary" onClick={() => setModal("propose")}>Proposer autre chose</Button>}
        {is("proposition") && <Button onClick={onAccepted}>Le client accepte</Button>}
        {is("confirmee") && <Button onClick={() => setModal("handover")}>Remettre les clés</Button>}
        {is("en_cours") && <Button onClick={() => setModal("close")}>Clôturer</Button>}
        {is("confirmee", "en_cours") && <Button variant="secondary" onClick={() => setModal("extend")}>Prolonger</Button>}
        {is("a_confirmer", "proposition") && <Button variant="quietDanger" onClick={() => setModal("refuse")}>Refuser</Button>}
        {is("attente_acompte", "confirmee") && <Button variant="quietDanger" onClick={() => setModal("cancel")}>Annuler</Button>}
      </PageHeader>

      {is("a_confirmer") && <p className="mb-5 flex flex-wrap items-center gap-2 rounded-xl bg-gold-soft px-4 py-3 text-gold-dark"><Countdown since={b.createdAt} hours={db.settings.confirmHours} />pour répondre au client. Les dates sont bloquées en attendant.</p>}
      {is("attente_acompte") && <p className="mb-5 rounded-xl bg-gold-soft px-4 py-3 text-gold-dark">Acompte de <b>{fcfa(b.price.deposit)}</b> attendu avant le {formatStamp(b.linkDeadline)}. Sans paiement, les dates sont libérées.</p>}
      {b.proposal && <div className="mb-5 rounded-xl bg-gold-soft px-4 py-3 text-gold-dark"><b>Proposition envoyée :</b> {itemName(db, b.kind, b.proposal.itemId)}, du {formatDay(b.proposal.from)} au {formatDay(b.proposal.to)}.{b.proposal.text && <p className="mt-1">« {b.proposal.text} »</p>}</div>}

      <Split
        main={<>
          <Panel title={lodging ? "Séjour" : "Location"}>
            <Facts items={[
              [lodging ? "Logement" : "Catégorie", itemName(db, b.kind, b.itemId)],
              ["Partenaire", partner?.name],
              [lodging ? "Arrivée" : "Prise en charge", `${formatDay(b.from)} à ${b.fromTime}`],
              [lodging ? "Départ" : "Restitution", `${formatDay(b.to)} à ${b.toTime}`],
              lodging ? ["Voyageurs", b.guests] : ["Chauffeur", b.withDriver ? "Avec chauffeur" : "Sans chauffeur"],
              !lodging && ["Livraison", b.delivery ? "Oui" : "Non"],
              ["Source", SOURCES[b.source]],
              ["CGV", b.termsAt ? `Version ${b.termsVersion}, acceptées le ${formatStamp(b.termsAt)}` : `Version ${b.termsVersion}, acceptation à obtenir`],
            ]} />
            {!lodging && <VehiclePicker key={b.vehicleId} booking={b} locked={!is("a_confirmer", "attente_acompte", "confirmee")} />}
          </Panel>

          <Panel title="Paiements" action={<div className="flex flex-wrap gap-2">
            {pending && <Button small variant="secondary" onClick={() => setModal("offline")}>Saisir un paiement reçu</Button>}
            {left > 0 && !pending && is("confirmee", "en_cours") && <Button small onClick={() => act("bookingBalanceLink", { id }, "Lien de solde créé.")}>Envoyer le lien du solde</Button>}
          </div>}>
            <div className="flex flex-wrap gap-x-10 gap-y-3 tabular-nums">
              <div><p className="text-xs text-muted">Payé</p><p className="text-lg font-bold text-ok">{fcfa(paid)}</p></div>
              <div><p className="text-xs text-muted">Reste à payer</p><p className="text-lg font-bold">{fcfa(left)}</p></div>
            </div>
            {links.length || payments.length ? (
              <ul className="mt-4 divide-y divide-line border-t border-line">
                {payments.map((p) => (
                  <li key={p.id} className="flex flex-wrap items-center justify-between gap-2 py-3"><div><p className="font-semibold">{p.label}</p><p className="text-xs text-muted">{METHODS[p.method]} · {formatStamp(p.at)}{p.invoiceNo && ` · ${p.invoiceNo}`}</p></div><span className="flex items-center gap-3 tabular-nums">{fcfa(p.amount)}<Badge {...PAYMENT_STATUS[p.status]} /></span></li>
                ))}
                {links.filter((l) => l.status !== "paye").map((l) => (
                  <li key={l.id} className="flex flex-wrap items-center justify-between gap-2 py-3"><div><p className="font-semibold">Lien · {l.label}</p><p className="text-xs text-muted">Valable jusqu'au {formatStamp(l.expiresAt)}</p></div><span className="flex items-center gap-3 tabular-nums">{fcfa(l.amount)}<Badge {...LINK_STATUS[l.status]} /></span></li>
                ))}
              </ul>
            ) : <Empty>Le lien d'acompte est créé quand vous confirmez la réservation.</Empty>}
          </Panel>
          <Panel title="Notes internes"><Notes notes={b.notes} onAdd={(text) => act("bookingNote", { id, text })} /></Panel>
        </>}
        side={<>
          <Panel title="Client">
            <Link to={`/clients/${customer.id}`} className="text-base font-bold text-brand hover:underline">{customer.name}</Link>
            <p className="mt-1 text-muted">{customer.phone}<br />{customer.email}</p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {customer.documents.map((d) => <Badge key={d.id} tone="green" label={d.type} />)}
              {!customer.documents.length && <Badge tone="gold" label="Aucune pièce" />}
              {needsLicence && !hasLicence && <Badge tone="red" label="Permis manquant" />}
            </div>
          </Panel>
          <Panel title={is("a_confirmer", "proposition") ? "Prix" : "Prix figé"}>
            <PriceLines price={b.price} />
            <p className="mt-3 text-xs text-muted">{eur(b.price.total)} · {usd(b.price.total, db.settings.usdRate)}, à titre indicatif</p>
            {b.cautionState && <p className="mt-3 border-t border-line pt-3 font-medium">{b.cautionState === "recue" ? "Caution reçue" : b.cautionRetained ? `Caution rendue, ${fcfa(b.cautionRetained)} retenus : ${b.cautionReason}` : "Caution rendue en entier"}</p>}
          </Panel>
          <Panel title="Historique"><Timeline items={b.history} /></Panel>
        </>}
      />

      {modal === "refuse" && <ReasonForm title="Refuser la demande" action="Refuser la demande" text="Les dates sont libérées et le client est prévenu." onClose={close} onSubmit={(reason) => act("bookingRefuse", { id, reason }, "Demande refusée.")} />}
      {modal === "cancel" && <CancelForm booking={b} onClose={close} />}
      {modal === "propose" && <ProposeForm booking={b} onClose={close} />}
      {modal === "extend" && <ExtendForm booking={b} onClose={close} />}
      {modal === "handover" && <HandoverForm booking={b} left={left} licence={!needsLicence || hasLicence} needsLicence={needsLicence} onClose={close} />}
      {modal === "close" && <CloseForm booking={b} left={left} onClose={close} />}
      {modal === "offline" && pending && <OfflineForm link={pending} onClose={close} />}
    </>
  );
}

function VehiclePicker({ booking: b, locked }) {
  const { db, act } = useStore();
  const [vehicleId, setVehicleId] = useState(b.vehicleId ?? "");
  if (locked) return <p className="mt-5 border-t border-line pt-4"><span className="text-muted">Véhicule : </span><b>{vehicleName(db, b.vehicleId) || "non attribué"}</b></p>;
  const free = freeVehicles(db, b.itemId, b, b.id);
  return (
    <form className="mt-5 flex flex-wrap items-end gap-2 border-t border-line pt-4" onSubmit={(e) => { e.preventDefault(); act("bookingAssign", { id: b.id, vehicleId }, "Véhicule attribué."); }}>
      <div className="min-w-56 flex-1">
        <Field label="Véhicule attribué" hint={free.length ? `${free.length} libre${free.length > 1 ? "s" : ""} à ces dates` : "Aucun véhicule libre : proposez autre chose au client."}>
          <Select placeholder="Choisir un véhicule" options={free.map((v) => ({ value: v.id, label: `${v.model} · ${v.plate}` }))} value={vehicleId} onChange={(e) => setVehicleId(e.target.value)} />
        </Field>
      </div>
      <Button type="submit" variant="secondary" className="mb-[22px]" disabled={!vehicleId || vehicleId === b.vehicleId}>Attribuer</Button>
    </form>
  );
}

export function ReasonForm({ title, text, action, onSubmit, onClose }) {
  const [reason, setReason] = useState("");
  return (
    <FormModal title={title} action={action} danger onClose={onClose} onSubmit={() => onSubmit(reason)}>
      <p className="text-muted sm:col-span-2">{text}</p>
      <Field label="Motif" wide><Textarea value={reason} onChange={(e) => setReason(e.target.value)} /></Field>
    </FormModal>
  );
}

function CancelForm({ booking: b, onClose }) {
  const { db, act } = useStore();
  const { paid, amount, rule } = cancelPreview(db, b);
  const text = !paid ? "Aucun paiement reçu : rien à rembourser. Les dates sont libérées." : amount ? `${rule} : ${fcfa(amount)} sur ${fcfa(paid)} payés. Le remboursement sera proposé au responsable. Les dates sont libérées.` : `Délai dépassé : l'acompte est acquis, rien n'est remboursé sur les ${fcfa(paid)} payés. Les dates sont libérées.`;
  return <ReasonForm title={`Annuler la réservation ${b.ref}`} action="Annuler la réservation" text={text} onClose={onClose} onSubmit={(reason) => act("bookingCancel", { id: b.id, reason }, "Réservation annulée.")} />;
}

function ProposeForm({ booking: b, onClose }) {
  const { db, act } = useStore();
  const f = useForm({ itemId: b.itemId, from: b.from, to: b.to, text: "" });
  return (
    <FormModal title="Proposer autre chose" action="Envoyer la proposition" onClose={onClose} onSubmit={() => act("bookingPropose", { id: b.id, ...f.values }, "Proposition enregistrée.")}>
      <Field label={b.kind === "logement" ? "Logement proposé" : "Catégorie proposée"} wide><Select options={itemOptions(db, b.kind)} {...f.bind("itemId")} /></Field>
      <Field label="Arrivée"><Input type="date" {...f.bind("from")} /></Field>
      <Field label="Départ"><Input type="date" {...f.bind("to")} /></Field>
      <Field label="Message au client" wide><Textarea {...f.bind("text")} /></Field>
    </FormModal>
  );
}

function ExtendForm({ booking: b, onClose }) {
  const { db, act } = useStore();
  const [to, setTo] = useState(addDays(b.to, 1));
  const ext = to ? extensionQuote(db, b, to) : null;
  return (
    <FormModal title="Prolonger la réservation" action="Prolonger et envoyer le lien" onClose={onClose} onSubmit={() => act("bookingExtend", { id: b.id, to }, "Réservation prolongée.")}>
      <Field label="Nouvelle date de départ" hint={`Départ actuel : ${formatDay(b.to)}`}><Input type="date" min={addDays(b.to, 1)} value={to} onChange={(e) => setTo(e.target.value)} /></Field>
      <div><p className="font-semibold">Différence à payer</p><p className="mt-2 text-xl font-bold text-brand tabular-nums">{ext ? fcfa(ext.diff) : "—"}</p></div>
    </FormModal>
  );
}

function HandoverForm({ booking: b, left, licence, needsLicence, onClose }) {
  const { act } = useStore();
  const [caution, setCaution] = useState(false);
  return (
    <FormModal title="Remettre les clés" action="Clés remises" onClose={onClose} onSubmit={() => act("bookingHandover", { id: b.id, caution }, "Clés remises. Bonne location !")}>
      <ul className="grid gap-3 sm:col-span-2">
        <li className="flex items-center justify-between gap-3"><span>Solde</span><Badge {...(left ? { tone: "red", label: `Reste ${fcfa(left)}` } : { tone: "green", label: "Tout est payé" })} /></li>
        {needsLicence && <li className="flex items-center justify-between gap-3"><span>Permis de conduire</span><Badge {...(licence ? { tone: "green", label: "Reçu" } : { tone: "red", label: "Manquant" })} /></li>}
      </ul>
      {b.price.caution > 0 && <Check className="sm:col-span-2" label={`Caution de ${fcfa(b.price.caution)} reçue`} checked={caution} onChange={(e) => setCaution(e.target.checked)} />}
    </FormModal>
  );
}

function CloseForm({ booking: b, left, onClose }) {
  const { act } = useStore();
  const f = useForm({ retained: 0, reason: "" });
  return (
    <FormModal title="Clôturer la réservation" action="Clôturer" onClose={onClose} onSubmit={() => act("bookingClose", { id: b.id, ...f.values }, "Réservation clôturée.")}>
      {left > 0 && <p className="rounded-lg bg-bad-soft p-3 text-bad sm:col-span-2">Il reste {fcfa(left)} à payer avant de clôturer.</p>}
      {b.price.caution > 0 ? <>
        <Field label="Retenue sur la caution (FCFA)" hint={`Caution reçue : ${fcfa(b.price.caution)}. À rendre : ${fcfa(b.price.caution - (f.values.retained || 0))}`}><NumberInput {...f.number("retained")} max={b.price.caution} /></Field>
        <Field label="Motif de la retenue" hint="Obligatoire s'il y a une retenue"><Input {...f.bind("reason")} /></Field>
      </> : <p className="text-muted sm:col-span-2">Pas de caution sur cette location.</p>}
    </FormModal>
  );
}
