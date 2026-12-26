import { Plus } from "lucide-react";
import { useState } from "react";
import { useConfirm } from "~/components/feedback";
import { useSession } from "~/components/SessionProvider";
import { Badge, Button, Cell, DataTable, DemoBadge, Field, Filter, Filters, FormModal, Input, PageHeader, Panel, Resource, Select, Switch, Tabs, Textarea, useForm } from "~/components/ui";
import { useAction } from "~/hooks/useAction";
import { useDebounced } from "~/hooks/useDebounced";
import { useResource } from "~/hooks/useResource";
import { api } from "~/lib/api";
import { formatDay, formatStamp } from "~/lib/format";
import { options } from "~/lib/labels";
import { ROLES } from "~/lib/rules";
import { useStore } from "~/store/StoreProvider";

export function Admin() {
  const { db } = useStore();
  const [view, setView] = useState("equipe");
  const [modal, setModal] = useState(null);
  const team = useResource("/users");
  return (
    <>
      <PageHeader title="Administration">
        {(view === "reglages" || view === "cgv") && <DemoBadge />}
        {view === "equipe" && <Button icon={Plus} onClick={() => setModal({})}>Ajouter une personne</Button>}
        {view === "cgv" && <Button icon={Plus} onClick={() => setModal({})}>Publier une version</Button>}
      </PageHeader>
      <Tabs label="Administration" value={view} onChange={setView} items={[{ value: "equipe", label: "Équipe et rôles", count: team.data?.data.length }, { value: "reglages", label: "Coordonnées et alertes" }, { value: "cgv", label: "CGV", count: db.terms.length }, { value: "journal", label: "Journal des actions" }]} />
      {view === "equipe" && <Team team={team} person={modal} onPerson={setModal} />}
      {view === "reglages" && <ContactForm />}
      {view === "cgv" && (
        <Panel flush><DataTable key="t" rows={[...db.terms].reverse()} rowKey={(t) => t.number} columns={[
          { label: "Version", render: (t) => <Cell title={`Version ${t.number}`} sub={`Publiée le ${formatDay(t.date)}`} /> },
          { label: "Texte", render: (t) => <span className="line-clamp-2 max-w-xl">{t.text}</span> },
          { label: "Réservations", align: "right", render: (t) => db.bookings.filter((b) => b.termsVersion === t.number).length },
          { label: "État", render: (t) => <Badge {...(t === db.terms.at(-1) ? { tone: "green", label: "En vigueur" } : { label: "Archivée" })} /> },
        ]} /></Panel>
      )}
      {view === "journal" && <AuditLog />}
      {modal && view === "cgv" && <TermsForm onClose={() => setModal(null)} />}
    </>
  );
}

const invitationMessage = (done) => ({ sent }) => (sent ? done : "L'e-mail n'a pas pu partir : vérifiez les réglages d'envoi du serveur, puis renvoyez le lien.");

function Team({ team, person, onPerson }) {
  const { user } = useSession();
  const confirm = useConfirm();
  const run = useAction();
  const act = async (call, success) => {
    const result = await run(call, success);
    if (result.ok) team.reload();
    return result;
  };
  const save = (u, changes) => api(`/users/${u.id}`, { method: "PATCH", body: { name: u.name, email: u.email, role: u.role, ...changes } });
  const setActive = async (u, active) => {
    if (active || (await confirm({ title: `Désactiver le compte de ${u.name} ?`, text: "Cette personne est déconnectée et ne pourra plus se connecter. Son historique est conservé.", action: "Désactiver", danger: true }))) {
      act(() => save(u, { active }), active ? "Compte réactivé." : "Compte désactivé.");
    }
  };
  const resetTwoFactor = async (u) => {
    if (await confirm({ title: `Réinitialiser la double authentification de ${u.name} ?`, text: "À faire si la personne a perdu ou changé de téléphone. Elle reliera une nouvelle application à sa prochaine connexion.", action: "Réinitialiser", danger: true })) {
      act(() => api(`/users/${u.id}/two-factor`, { method: "DELETE" }), "Double authentification réinitialisée.");
    }
  };
  return (
    <>
      <Panel flush>
        <Resource {...team}>
          <DataTable rows={team.data?.data ?? []} columns={[
            { label: "Personne", render: (u) => <Cell title={u.id === user.id ? `${u.name} (vous)` : u.name} sub={u.email} /> },
            { label: "Rôle", render: (u) => ROLES[u.role] },
            { label: "Double authentification", render: (u) => <Badge {...(u.invited ? { label: "Invitation envoyée" } : u.twoFactor ? { tone: "green", label: "Active" } : { tone: "gold", label: "À configurer" })} /> },
            { label: "Dernière connexion", render: (u) => formatStamp(u.lastLogin) },
            { label: "Actif", render: (u) => <Switch hideLabel label={`Compte de ${u.name} actif`} checked={u.active} onChange={(active) => setActive(u, active)} /> },
            { label: "Actions", actions: true, render: (u) => (
              <>
                {u.invited && u.active && <Button small variant="ghost" onClick={() => act(() => api(`/users/${u.id}/invite`, { method: "POST" }), invitationMessage("Invitation renvoyée."))}>Renvoyer l'invitation</Button>}
                {u.twoFactor && u.id !== user.id && <Button small variant="ghost" onClick={() => resetTwoFactor(u)}>Téléphone perdu</Button>}
                <Button small variant="ghost" onClick={() => onPerson(u)}>Modifier</Button>
              </>
            ) },
          ]} />
        </Resource>
      </Panel>
      {person && (
        <PersonForm person={person} onClose={() => onPerson(null)} onSave={(values) => (person.id
          ? act(() => save(person, values), "Compte modifié.")
          : act(() => api("/users", { method: "POST", body: values }), invitationMessage("Compte créé, invitation envoyée par e-mail.")))} />
      )}
    </>
  );
}

function PersonForm({ person, onClose, onSave }) {
  const f = useForm({ name: person.name ?? "", email: person.email ?? "", role: person.role ?? "gestionnaire" });
  return (
    <FormModal title={person.id ? "Modifier la personne" : "Ajouter une personne"} action={person.id ? "Enregistrer" : "Créer et inviter"} onClose={onClose} onSubmit={() => onSave(f.values)}>
      <Field label="Nom"><Input {...f.bind("name")} /></Field>
      <Field label="E-mail"><Input type="email" {...f.bind("email")} /></Field>
      <Field label="Rôle" wide hint="Un compte par personne, jamais partagé."><Select options={options(ROLES)} {...f.bind("role")} /></Field>
    </FormModal>
  );
}

function AuditLog() {
  const [filters, setFilters] = useState({ search: "", author: "", page: 1 });
  const search = useDebounced(filters.search);
  const log = useResource("/audit-log", { params: { ...filters, search } });
  const authors = (log.data?.authors ?? []).map((name) => ({ value: name, label: name }));
  return (
    <Panel flush>
      <Filters search={filters.search} onSearch={(value) => setFilters((f) => ({ ...f, search: value, page: 1 }))} placeholder="Action ou objet">
        <Filter aria-label="Auteur" placeholder="Tous les auteurs" options={authors} value={filters.author} onChange={(e) => setFilters((f) => ({ ...f, author: e.target.value, page: 1 }))} />
      </Filters>
      <Resource {...log}>
        <DataTable rows={log.data?.data ?? []} meta={log.data?.meta} onPage={(page) => setFilters((f) => ({ ...f, page }))} empty="Aucune action trouvée." columns={[
          { label: "Action", render: (l) => <Cell title={l.action} sub={l.object} /> },
          { label: "Avant", render: (l) => l.before || "—" },
          { label: "Après", render: (l) => l.after || "—" },
          { label: "Par", render: (l) => l.by },
          { label: "Date", render: (l) => <span className="whitespace-nowrap">{formatStamp(l.at)}</span> },
        ]} />
      </Resource>
    </Panel>
  );
}

function ContactForm() {
  const { db, act } = useStore();
  const f = useForm(db.contact);
  const several = "Plusieurs adresses possibles, séparées par une virgule";
  return (
    <form noValidate className="grid gap-5" onSubmit={(e) => { e.preventDefault(); act("contactSave", f.values, "Réglages enregistrés."); }}>
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <Panel title="Coordonnées affichées sur le site"><div className="grid gap-4">
          <Field label="Téléphone"><Input type="tel" {...f.bind("phone")} /></Field>
          <Field label="Numéro WhatsApp" hint="Format international, sans +"><Input {...f.bind("whatsapp")} /></Field>
          <Field label="E-mail"><Input type="email" {...f.bind("email")} /></Field>
          <Field label="Adresse"><Input {...f.bind("address")} /></Field>
          <Field label="Horaires"><Input {...f.bind("hours")} /></Field>
        </div></Panel>
        <Panel title="Destinataires des alertes"><div className="grid gap-4">
          <Field label="Demandes" hint={several}><Input {...f.bind("alertRequests")} /></Field>
          <Field label="Réservations" hint={several}><Input {...f.bind("alertBookings")} /></Field>
          <Field label="Paiements" hint={several}><Input {...f.bind("alertPayments")} /></Field>
          <Field label="Candidatures" hint={several}><Input {...f.bind("alertJobs")} /></Field>
        </div></Panel>
      </div>
      <Button type="submit" className="justify-self-start">Enregistrer</Button>
    </form>
  );
}

function TermsForm({ onClose }) {
  const { act } = useStore();
  const f = useForm({ number: "", text: "" });
  return (
    <FormModal title="Publier une version des CGV" size="lg" action="Publier la version" onClose={onClose} onSubmit={() => act("termsPublish", f.values, "Nouvelle version en vigueur.")}>
      <Field label="Numéro de version"><Input placeholder="Ex. 1.1" {...f.bind("number")} /></Field>
      <Field label="Texte" wide hint="Une version publiée ne peut plus être modifiée. Les anciennes réservations gardent la leur."><Textarea rows={10} {...f.bind("text")} /></Field>
    </FormModal>
  );
}
