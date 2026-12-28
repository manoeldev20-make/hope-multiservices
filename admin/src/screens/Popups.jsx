import { ArrowDown, ArrowUp, Plus } from "lucide-react";
import { useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router";
import { useConfirm } from "~/components/feedback";
import { FieldRow, PublishBar, SectionedForm } from "~/components/fields";
import { PhotoThumb } from "~/components/PhotoPicker";
import { Badge, Button, Cell, DataTable, Field, Message, PageHeader, Panel, Resource, Select, Switch } from "~/components/ui";
import { useAction } from "~/hooks/useAction";
import { useResource } from "~/hooks/useResource";
import { api } from "~/lib/api";
import { hasDraft, same, useDraft } from "~/lib/draft";
import { datesOf, fromEvent, STATUS, statusOf } from "~/lib/popups";
import { SiteLink } from "./Contents";

const SECTIONS = [
  { label: "Textes", keys: ["title", "eyebrow", "text", "until"] },
  { label: "Photos et présentation", keys: ["photos", "every", "layout", "ambiance"] },
  { label: "Boutons", keys: ["cta", "target", "cta2", "target2", "url", "message"] },
  { label: "Où et quand", keys: ["from", "to", "pages", "repeat", "delay"] },
];
const leadsTo = (form, target) => form.target === target || form.target2 === target;
/** Champs montrés seulement s'ils servent. */
const WHEN = { url: (f) => leadsTo(f, "url"), message: (f) => leadsTo(f, "whatsapp"), every: (f) => f.photos.length > 1 };
const previewUrl = (data, id) => `${data.site}/?popup=${id}`;

export function Popups() {
  const list = useResource("/lists/popups");
  const run = useAction();
  const confirm = useConfirm();
  const data = list.data;
  const all = data?.data ?? [];
  const send = async (path, method, body, message) => {
    const result = await run(() => api(`/lists/popups${path}`, { method, body }), message);
    if (result.ok) list.setData({ ...data, data: result.data.data });
  };
  const move = (i, step) => {
    const ids = all.map((p) => p.id);
    [ids[i], ids[i + step]] = [ids[i + step], ids[i]];
    send("/order", "PUT", { ids });
  };
  const remove = async (p) => {
    if (await confirm({ title: `Supprimer « ${p.title.fr} » ?`, text: "Ses textes et ses réglages seront effacés. Pour l'arrêter sans le perdre, désactivez-le.", action: "Supprimer", danger: true })) send(`/items/${p.id}`, "DELETE", undefined, "Pop-up supprimé.");
  };
  const nameOf = (key, value) => data.fields.find((f) => f.key === key).options.find((o) => o.value === value)?.label;
  const arrow = "grid size-9 place-items-center rounded-lg text-muted hover:bg-surface hover:text-brand disabled:opacity-30";
  return (
    <>
      <PageHeader title="Pop-up du site" text="La fenêtre qui s'ouvre à l'arrivée d'un visiteur. Un seul s'ouvre à la fois : le premier de la liste qui convient à la page et à la date.">
        <Button icon={Plus} to="/pop-up/nouveau">Ajouter un pop-up</Button>
      </PageHeader>
      <Panel flush>
        <Resource {...list}>
          {data && <DataTable size={100} rows={all} empty="Aucun pop-up : rien ne s'ouvre sur le site." columns={[
            { label: "Pop-up", render: (p) => <div className="flex items-center gap-3"><PhotoThumb value={p.photos?.[0]?.src} className="h-12 w-16" /><Cell to={`/pop-up/${p.id}`} title={p.title.fr} sub={p.photos?.length > 1 ? `Carrousel de ${p.photos.length} photos` : p.photos?.length ? "1 photo" : "Sans photo"} /></div> },
            { label: "État", render: (p) => <span className="inline-flex flex-wrap justify-end gap-1.5 md:justify-start"><Badge {...STATUS[statusOf(p, all)]} />{hasDraft(`popup:${p.id}`) && <Badge tone="gold" label="À publier" />}</span> },
            { label: "Dates", render: datesOf },
            { label: "Pages", render: (p) => <span className="whitespace-nowrap" title={p.pages.map((x) => nameOf("pages", x)).join(", ")}>{p.pages.length > 2 ? `${p.pages.length} pages` : p.pages.map((x) => nameOf("pages", x)).join(", ")}</span> },
            { label: "Activé", render: (p) => <Switch hideLabel label={`${p.title.fr} : activé`} checked={!p.off} onChange={(on) => send("/visibility", "PATCH", { ids: [p.id], off: !on }, on ? "Pop-up activé." : "Pop-up désactivé.")} /> },
            { label: "Actions", actions: true, render: (p) => <>
              {all.length > 1 && <span className="flex">
                <button type="button" aria-label={`Monter « ${p.title.fr} »`} disabled={p === all[0]} onClick={() => move(all.indexOf(p), -1)} className={arrow}><ArrowUp className="size-4" /></button>
                <button type="button" aria-label={`Descendre « ${p.title.fr} »`} disabled={p === all.at(-1)} onClick={() => move(all.indexOf(p), 1)} className={arrow}><ArrowDown className="size-4" /></button>
              </span>}
              <Button small variant="secondary" to={`/pop-up/${p.id}`}>Modifier</Button>
              <Button small variant="ghost" to={`/pop-up/nouveau?copie=${p.id}`}>Dupliquer</Button>
              <Button small variant="quietDanger" onClick={() => remove(p)}>Supprimer</Button>
            </> },
          ]} />}
        </Resource>
      </Panel>
    </>
  );
}

export function PopupEdit() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const list = useResource("/lists/popups");
  const copy = params.get("copie");
  if (!list.data) return <Resource {...list} />;
  const isNew = id === "nouveau";
  const saved = list.data.data.find((p) => p.id === (isNew ? copy : id));
  if (!isNew && !saved) return <Message title="Pop-up introuvable" text="Il a été supprimé ou n'existe pas." />;
  const base = { ...structuredClone(list.data.blank), off: isNew, ...structuredClone(saved ?? {}) };
  const initial = isNew && saved ? { ...base, off: true, title: { fr: `${saved.title.fr} (copie)`, en: saved.title.en ?? "" } } : base;
  return <Editor key={`${id}-${copy}-${isNew ? "" : JSON.stringify(saved)}`} data={list.data} setData={list.setData} initial={initial} saved={isNew ? null : saved} draftKey={`popup:${isNew ? `nouveau-${copy ?? ""}` : id}`} />;
}

function Editor({ data, setData, initial, saved, draftKey }) {
  const run = useAction();
  const confirm = useConfirm();
  const navigate = useNavigate();
  const tourism = useResource("/tourism");
  const [form, update, clear] = useDraft(draftKey, initial);
  const [busy, setBusy] = useState(false);
  const dirty = !same(form, initial);
  const set = (changes) => {
    const next = { ...form, ...changes };
    if (saved && same(next, initial)) clear(initial);
    else update(next);
  };
  const save = async () => {
    setBusy(true);
    const body = { ...form, every: form.every || 0, delay: form.delay || 0, photos: form.photos.filter((p) => p.src) };
    const result = await run(() => api(`/lists/popups${saved ? `/items/${saved.id}` : ""}`, { method: saved ? "PUT" : "POST", body }), form.off ? "Enregistré. Le pop-up reste désactivé." : "Pop-up publié sur le site.");
    setBusy(false);
    if (!result.ok) return;
    clear(form);
    setData({ ...data, data: result.data.data });
    if (!saved) navigate(`/pop-up/${result.data.data.at(-1).id}`, { replace: true });
  };
  const events = tourism.data?.data ?? [];
  const reuse = async (key) => {
    const event = events.find((e) => String(e.key) === key);
    if (event && (!form.title.fr || (await confirm({ title: `Reprendre « ${event.name.fr} » ?`, text: "Le titre, le texte, les photos, les couleurs et les dates de l'événement remplacent ceux du pop-up. Vous pourrez encore tout modifier.", action: "Reprendre" })))) set(fromEvent(event));
  };
  const sections = SECTIONS.map(({ label, keys }) => ({
    label,
    dirty: Boolean(saved) && keys.some((key) => !same(form[key], initial[key])),
    content: [
      label === "Textes" && events.length > 0 && <Field key="event" label="Partir d'un événement de la page Tourisme"><Select placeholder="Choisir un événement" options={events.map((e) => ({ value: e.key, label: e.name.fr }))} value="" onChange={(e) => reuse(e.target.value)} /></Field>,
      ...keys.filter((key) => !WHEN[key] || WHEN[key](form)).map((key) => <FieldRow key={key} field={data.fields.find((f) => f.key === key)} value={form[key]} onChange={(value) => set({ [key]: value })} />),
    ],
  }));
  return (
    <>
      <PageHeader title={saved ? saved.title.fr : "Nouveau pop-up"} badge={form.off ? { label: "Désactivé" } : { tone: "green", label: "Activé" }} back={{ to: "/pop-up", label: "Pop-up du site" }} text={dirty && saved ? "L'aperçu montre la dernière version enregistrée." : undefined}>
        <span className="flex h-11 items-center rounded-lg border border-line bg-white px-4"><Switch label="Activé sur le site" checked={!form.off} onChange={(on) => set({ off: !on })} /></span>
        {saved && <SiteLink href={previewUrl(data, saved.id)}>Aperçu</SiteLink>}
      </PageHeader>
      <SectionedForm label="Sections du pop-up" sections={sections} />
      {(dirty || !saved) && <PublishBar text={saved ? "Modifications à publier" : "Pop-up pas encore enregistré"} action={form.off ? "Enregistrer" : "Publier"} busy={busy} onCancel={() => { clear(initial); if (!saved) navigate("/pop-up"); }} onSave={save} />}
    </>
  );
}
