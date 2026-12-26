import { Download, FileText, Mail, MessageCircle, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { useNavigate, useParams } from "react-router";
import { Message } from "~/App";
import { useConfirm } from "~/components/feedback";
import { Badge, Button, Cell, DataTable, Facts, Field, Filter, Filters, FormModal, Input, Notes, PageHeader, Panel, Select, Split, Switch, Tabs, Textarea, useForm } from "~/components/ui";
import { addDays, fold, formatDay, formatStamp, toDay } from "~/lib/format";
import { APPLICATION_STATUS, SOURCES, options } from "~/lib/labels";
import { waLink } from "~/lib/lookup";
import { useStore } from "~/store/StoreProvider";

const LINK = "inline-flex h-9 items-center gap-2 rounded-lg border border-[#c5cad4] px-3 text-[13px] font-semibold text-brand hover:bg-brand-soft";
const jobTitle = (db, id) => db.jobs.find((j) => j.id === id)?.title ?? "Candidature spontanée";

export function Jobs() {
  const { db, act } = useStore();
  const [view, setView] = useState("candidatures");
  const [search, setSearch] = useState("");
  const [f, setF] = useState({ jobId: "", status: "" });
  const [modal, setModal] = useState(null);
  const rows = db.applications
    .filter((a) => (!f.jobId || a.jobId === f.jobId) && (!f.status || a.status === f.status) && fold(`${a.name} ${a.phone} ${a.city}`).includes(fold(search)))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const people = view === "candidatures";
  return (
    <>
      <PageHeader title="Recrutement">
        {people && <Button variant="secondary" to="/exports">Exporter</Button>}
        <Button icon={Plus} onClick={() => setModal(people ? "application" : {})}>{people ? "Saisir une candidature" : "Créer un poste"}</Button>
      </PageHeader>
      <Tabs label="Candidatures ou postes" value={view} onChange={setView} items={[{ value: "candidatures", label: "Candidatures", count: db.applications.length }, { value: "postes", label: "Postes", count: db.jobs.length }]} />
      <Panel flush>
        {people ? <>
          <Filters search={search} onSearch={setSearch} placeholder="Nom, téléphone ou ville">
            <Filter aria-label="Poste" placeholder="Tous les postes" options={db.jobs.map((j) => ({ value: j.id, label: j.title }))} value={f.jobId} onChange={(e) => setF({ ...f, jobId: e.target.value })} />
            <Filter aria-label="Statut" placeholder="Tous les statuts" options={options(APPLICATION_STATUS)} value={f.status} onChange={(e) => setF({ ...f, status: e.target.value })} />
          </Filters>
          <DataTable rows={rows} empty="Aucune candidature ne correspond." columns={[
            { label: "Candidat", render: (a) => <Cell to={`/recrutement/${a.id}`} title={a.name} sub={`${a.city} · ${a.phone}`} /> },
            { label: "Poste", render: (a) => jobTitle(db, a.jobId) },
            { label: "Expérience", render: (a) => a.experience || "—" },
            { label: "CV", render: (a) => (a.cv ? "Joint" : <span className="text-muted">Sans CV</span>) },
            { label: "Reçue le", render: (a) => formatDay(toDay(a.createdAt)) },
            { label: "Statut", render: (a) => <Badge {...APPLICATION_STATUS[a.status]} /> },
          ]} />
        </> : (
          <DataTable key="postes" rows={db.jobs} columns={[
            { label: "Poste", render: (j) => <Cell title={j.title} sub={`${j.place} · ${j.contract}`} /> },
            { label: "Date limite", render: (j) => formatDay(j.deadline) },
            { label: "Candidatures", align: "right", render: (j) => db.applications.filter((a) => a.jobId === j.id).length },
            { label: "Ouvert", render: (j) => <Switch hideLabel label={`${j.title} : ouvert`} checked={j.open} onChange={(open) => act("jobSave", { ...j, open }, open ? "Poste publié." : "Poste fermé.")} /> },
            { label: "Actions", actions: true, render: (j) => <Button small variant="ghost" onClick={() => setModal(j)}>Modifier</Button> },
          ]} />
        )}
      </Panel>
      {modal === "application" && <ApplicationForm onClose={() => setModal(null)} />}
      {modal && modal !== "application" && <JobForm job={modal} onClose={() => setModal(null)} />}
    </>
  );
}

function JobForm({ job, onClose }) {
  const { act } = useStore();
  const f = useForm({ title: "", trade: "", place: "Cotonou", contract: "CDD", missions: "", profile: "", deadline: addDays(toDay(), 30), open: true, ...job });
  return (
    <FormModal title={job.id ? "Modifier le poste" : "Créer un poste"} onClose={onClose} onSubmit={() => act("jobSave", f.values, "Poste enregistré.")}>
      <Field label="Intitulé" wide><Input {...f.bind("title")} /></Field>
      <Field label="Métier"><Input {...f.bind("trade")} /></Field>
      <Field label="Lieu"><Input {...f.bind("place")} /></Field>
      <Field label="Type de contrat"><Input {...f.bind("contract")} /></Field>
      <Field label="Date limite"><Input type="date" {...f.bind("deadline")} /></Field>
      <Field label="Missions" wide><Textarea {...f.bind("missions")} /></Field>
      <Field label="Profil recherché" wide><Textarea {...f.bind("profile")} /></Field>
      <Switch label="Publié sur le site" checked={f.values.open} onChange={(v) => f.set("open", v)} />
    </FormModal>
  );
}

function ApplicationForm({ onClose }) {
  const { db, act } = useStore();
  const f = useForm({ name: "", phone: "+229 ", city: "", jobId: "", experience: "Débutant", languages: "", availability: "" });
  return (
    <FormModal title="Saisir une candidature" onClose={onClose} onSubmit={() => act("applicationSave", f.values, "Candidature enregistrée.")}>
      <Field label="Nom et prénom"><Input {...f.bind("name")} /></Field>
      <Field label="Téléphone WhatsApp"><Input type="tel" {...f.bind("phone")} /></Field>
      <Field label="Poste"><Select placeholder="Choisir" options={[...db.jobs.map((j) => ({ value: j.id, label: j.title })), { value: "autre", label: "Candidature spontanée" }]} {...f.bind("jobId")} /></Field>
      <Field label="Quartier ou ville"><Input {...f.bind("city")} /></Field>
      <Field label="Expérience"><Select options={["Débutant", "1–2 ans", "3–5 ans", "Plus de 5 ans"].map((x) => ({ value: x, label: x }))} {...f.bind("experience")} /></Field>
      <Field label="Langues parlées"><Input {...f.bind("languages")} /></Field>
      <Field label="Disponibilités" wide><Input {...f.bind("availability")} /></Field>
    </FormModal>
  );
}

export function ApplicationDetail() {
  const { id } = useParams();
  const { db, act } = useStore();
  const confirm = useConfirm();
  const navigate = useNavigate();
  const a = db.applications.find((x) => x.id === id);
  if (!a) return <Message title="Candidature introuvable" text="Elle a été supprimée ou n'existe pas." />;
  const remove = async () => {
    if (await confirm({ title: "Supprimer cette candidature ?", text: `Les réponses, le CV et les commentaires de ${a.name} seront effacés définitivement.`, action: "Supprimer", danger: true }) && (await act("applicationRemove", { id }, "Candidature supprimée.")).ok) navigate("/recrutement");
  };
  return (
    <>
      <PageHeader title={a.name} text={jobTitle(db, a.jobId)} badge={APPLICATION_STATUS[a.status]} back={{ to: "/recrutement", label: "Recrutement" }}><Button variant="quietDanger" icon={Trash2} onClick={remove}>Supprimer</Button></PageHeader>
      <Split
        main={<>
          <Panel title="Candidature">
            <Facts items={[["Téléphone", a.phone], ["E-mail", a.email], ["Quartier ou ville", a.city], ["Expérience", a.experience], ["Langues", a.languages], ["Disponibilités", a.availability], a.licence && ["Permis de conduire", a.licence], ["Source", SOURCES[a.source]]]} />
            {a.message && <div className="mt-4 border-t border-line pt-4"><p className="text-xs text-muted">Message</p><p className="mt-0.5 leading-relaxed break-words whitespace-pre-line">{a.message}</p></div>}
          </Panel>
          <Panel title="Commentaires"><Notes notes={a.comments} label="Ajouter un commentaire" onAdd={(text) => act("applicationComment", { id, text })} /></Panel>
        </>}
        side={<>
          <Panel title="Suivi">
            <Field label="Statut"><Select options={options(APPLICATION_STATUS)} value={a.status} onChange={(e) => act("applicationStatus", { id, status: e.target.value }, "Statut modifié.")} /></Field>
            <div className="mt-4 flex flex-wrap gap-2">
              <a className={LINK} href={waLink(a.phone, `Bonjour ${a.name}, Hope Multiservices au sujet de votre candidature.`)} target="_blank" rel="noreferrer"><MessageCircle className="size-4" aria-hidden="true" />WhatsApp</a>
              {a.email && <a className={LINK} href={`mailto:${a.email}`}><Mail className="size-4" aria-hidden="true" />E-mail</a>}
            </div>
          </Panel>
          <Panel title="CV">
            {a.cv ? <>
              <p className="flex items-start gap-2.5 break-all"><FileText className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden="true" /><b>{a.cv}</b></p>
              {/* Lien valable 5 minutes, renouvelé chaque minute avec la liste ; chaque ouverture est inscrite au journal */}
              <a className={`mt-3 ${LINK}`} href={a.cvUrl} download><Download className="size-4" aria-hidden="true" />Télécharger le CV</a>
            </> : <p className="text-muted">Candidature envoyée sans CV.</p>}
          </Panel>
          <Panel title="Conservation"><p>Dernier contact le {formatStamp(a.lastContact)}.</p><p className="mt-1 text-muted">Suppression automatique le {formatDay(addDays(toDay(a.lastContact), 365))}.</p></Panel>
        </>}
      />
    </>
  );
}
