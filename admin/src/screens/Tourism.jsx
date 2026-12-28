import { ArrowDown, ArrowUp, Plus } from "lucide-react";
import { useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router";
import { FieldRow, PublishBar, SectionedForm } from "~/components/fields";
import { useConfirm } from "~/components/feedback";
import { PhotoThumb } from "~/components/PhotoPicker";
import { Badge, Button, Cell, DataTable, Field, Message, PageHeader, Panel, Resource, Select, Switch, Tabs } from "~/components/ui";
import { blankEvent, EVENT_SECTIONS } from "~/data/eventFields";
import { useAction } from "~/hooks/useAction";
import { useResource } from "~/hooks/useResource";
import { api } from "~/lib/api";
import { hasDraft, same, useDraft } from "~/lib/draft";
import { formatDay } from "~/lib/format";
import { options } from "~/lib/labels";
import { displayed, EVENT_STATUS, eventDates, eventStatus, featuredFrom, MODES, nextFeatured, SECTIONS } from "~/lib/tourism";
import { SiteLink } from "./Contents";

const PATH = "/tourisme";

export function Tourism() {
  const page = useResource("/tourism");
  return (
    <>
      <PageHeader title="Page Tourisme" text="La page change d'habillage au fil des événements de l'année.">
        <Button variant="secondary" to="/contenus/tourisme">Textes de la page</Button>
        {page.data && <SiteLink href={page.data.site + PATH}>Voir la page</SiteLink>}
        <Button icon={Plus} to="/tourisme/nouveau">Ajouter un événement</Button>
      </PageHeader>
      <Resource {...page}>{page.data && <Overview data={page.data} reload={page.reload} setData={page.setData} />}</Resource>
    </>
  );
}

const VIEWS = [{ value: "events", label: "Événements" }, { value: "display", label: "Affichage de la page" }];

function Overview({ data, reload, setData }) {
  const [view, setView] = useState("events");
  const events = data.data;
  const { event, season } = displayed(events, data.mode);
  const next = data.mode === "auto" && nextFeatured(events);
  return (
    <>
      <p className="mb-5 rounded-xl border border-line bg-white px-4 py-3 sm:px-5">
        En ce moment, la page affiche <b className="text-brand">{event ? event.name.fr : MODES[season]}</b>
        {event && data.mode === "auto" && ` jusqu'au ${formatDay(event.end || event.start)}`}.
        {next && <span className="text-muted"> Ensuite : {next.name.fr}, à partir du {formatDay(featuredFrom(next))}.</span>}
      </p>
      <Tabs label="Événements ou affichage" value={view} onChange={setView} items={VIEWS} />
      {view === "events" ? <Events events={events} reload={reload} /> : <Display data={data} setData={setData} />}
    </>
  );
}

function Events({ events, reload }) {
  const run = useAction();
  const confirm = useConfirm();
  const name = (e) => e.name.fr;
  const save = (e, changes, message) => run(() => api(`/tourism/events/${e.key}`, { method: "PUT", body: { ...e, ...changes } }), message).then(reload);
  const remove = async (e) => {
    if (await confirm({ title: `Supprimer « ${name(e)} » ?`, text: "Ses textes, son programme et sa mise à la une seront effacés. Pour le retirer du site sans le perdre, masquez-le.", action: "Supprimer", danger: true })) run(() => api(`/tourism/events/${e.key}`, { method: "DELETE" }), "Événement supprimé.").then(reload);
  };
  return (
    <Panel flush>
      <DataTable size={20} rowKey={(e) => e.key} rows={events} empty="Aucun événement." columns={[
        { label: "Événement", render: (e) => <div className="flex items-center gap-3"><PhotoThumb value={e.image} className="h-11 w-16" /><Cell to={`/tourisme/${e.key}`} title={name(e)} sub={e.place.fr} /></div> },
        { label: "Dates", render: (e) => <span className="inline-flex flex-wrap items-center justify-end gap-2 md:justify-start">{e.start && <span className="whitespace-nowrap">{eventDates(e)}</span>}<Badge {...EVENT_STATUS[eventStatus(e)]} /></span> },
        { label: "À la une", render: (e) => (e.featured ? <span className="whitespace-nowrap">dès le {formatDay(featuredFrom(e))}</span> : <span className="text-muted">Non</span>) },
        { label: "Visible", render: (e) => <Switch hideLabel label={`${name(e)} : visible`} checked={e.visible} onChange={(visible) => save(e, { visible }, visible ? "Événement affiché." : "Événement masqué.")} /> },
        { label: "Actions", actions: true, render: (e) => <>
          {hasDraft(`event:${e.key}`) && <Badge tone="gold" label="À publier" />}
          <Button small variant="secondary" to={`/tourisme/${e.key}`}>Modifier</Button>
          <Button small variant="ghost" to={`/tourisme/nouveau?copie=${e.key}`}>Dupliquer</Button>
          <Button small variant="quietDanger" onClick={() => remove(e)}>Supprimer</Button>
        </> },
      ]} />
    </Panel>
  );
}

/** Habillage choisi, et ordre des sections de la page. */
function Display({ data, setData }) {
  const run = useAction();
  const [mode, setMode] = useState(data.mode);
  const [sections, setSections] = useState(data.sections);
  const [busy, setBusy] = useState(false);
  const dirty = mode !== data.mode || !same(sections, data.sections);
  const move = (i, step) => {
    const list = [...sections];
    [list[i], list[i + step]] = [list[i + step], list[i]];
    setSections(list);
  };
  const save = async () => {
    setBusy(true);
    const result = await run(() => api("/tourism", { method: "PUT", body: { mode, sections } }), "Affichage publié.");
    setBusy(false);
    if (result.ok) setData(result.data);
  };
  const arrow = "grid size-10 place-items-center rounded-lg text-muted hover:bg-surface disabled:opacity-30";
  return (
    <Panel className="max-w-3xl">
      <Field label="Habillage de la page" hint="En automatique, l'événement à la une le plus proche prend la place du bandeau habituel, puis la page revient d'elle-même au bandeau de saison.">
        <Select value={mode} onChange={(e) => setMode(e.target.value)} options={[...options(MODES), ...data.data.filter((e) => e.visible).map((e) => ({ value: e.id, label: `Toujours « ${e.name.fr} »` }))]} />
      </Field>
      <h3 className="mt-6 mb-1 text-sm text-ink">Sections, dans l'ordre de la page</h3>
      <ol className="divide-y divide-line border-y border-line">
        {sections.map((s, i) => {
          const { label, event: ofEvent } = SECTIONS[s.id];
          return (
            <li key={s.id} className="flex items-center gap-1 py-1">
              <span className="min-w-0 flex-1 font-medium">{label}{ofEvent && <span className="block text-xs font-normal text-muted">Si un événement est à la une</span>}</span>
              <button type="button" aria-label={`Monter « ${label} »`} disabled={!i} onClick={() => move(i, -1)} className={arrow}><ArrowUp className="size-4" /></button>
              <button type="button" aria-label={`Descendre « ${label} »`} disabled={i === sections.length - 1} onClick={() => move(i, 1)} className={arrow}><ArrowDown className="size-4" /></button>
              <Switch hideLabel label={`${label} : affichée`} checked={s.on} onChange={(on) => setSections(sections.map((x) => (x.id === s.id ? { ...x, on } : x)))} />
            </li>
          );
        })}
      </ol>
      <Button className="mt-5" disabled={!dirty || busy} onClick={save}>Publier l'affichage</Button>
    </Panel>
  );
}

export function EventEdit() {
  const { key } = useParams();
  const [params] = useSearchParams();
  const page = useResource("/tourism");
  const find = (k) => page.data?.data.find((e) => String(e.key) === k);
  const copy = params.get("copie");
  if (!page.data) return <Resource {...page} />;
  if (key === "nouveau") return <Editor key={`nouveau-${copy}`} draftKey={`event:nouveau-${copy ?? ""}`} initial={copy && find(copy) ? nextEdition(find(copy)) : blankEvent()} site={page.data.site} reload={page.reload} />;
  const event = find(key);
  if (!event) return <Message title="Événement introuvable" text="Il a été supprimé ou n'existe pas." />;
  return <Editor key={`${key}-${event.updatedAt}`} draftKey={`event:${key}`} initial={event} event={event} site={page.data.site} reload={page.reload} />;
}

/** Copie pour la prochaine édition : les textes qui citent les dates sont à remplir ; masquée jusqu'à sa publication. */
function nextEdition({ key, id, updatedAt, ...event }) {
  const empty = { fr: "", en: "" };
  return { ...event, start: null, end: null, period: empty, featured: false, visible: false, hero: { ...event.hero, badge: empty, message: empty }, program: { ...event.program, official: null, days: [] } };
}

/* Chemins « hero.title » dans l'événement */
const read = (event, path) => path.split(".").reduce((o, k) => o?.[k], event);
function write(event, path, value) {
  const [head, ...rest] = path.split(".");
  return { ...event, [head]: rest.length ? write(event[head] ?? {}, rest.join("."), value) : value };
}
/* La galerie est une liste d'adresses ; PhotoGrid attend des objets */
const toForm = (path, value) => (path === "gallery" ? (value ?? []).map((src) => ({ src })) : value);
const fromForm = (path, value) => (path === "gallery" ? value.map((x) => x.src) : value);

function Editor({ draftKey, initial, event, site, reload }) {
  const run = useAction();
  const navigate = useNavigate();
  const [form, update, clear] = useDraft(draftKey, initial);
  const [busy, setBusy] = useState(false);
  const dirty = !same(form, initial);
  const set = (path, value) => {
    const next = write(form, path, value);
    if (event && same(next, initial)) clear(initial);
    else update(next);
  };
  const save = async () => {
    setBusy(true);
    const body = { ...form, month: Number(form.month), gallery: (form.gallery ?? []).filter(Boolean) };
    const result = await run(() => api(event ? `/tourism/events/${event.key}` : "/tourism/events", { method: event ? "PUT" : "POST", body }), form.visible ? "Événement publié sur le site." : "Événement enregistré, masqué sur le site.");
    setBusy(false);
    if (!result.ok) return;
    clear(form);
    await reload();
    if (!event) navigate(`/tourisme/${result.data.data.key}`, { replace: true });
  };
  const sections = EVENT_SECTIONS.map(({ label, fields }) => ({
    label,
    dirty: Boolean(event) && fields.some((f) => !same(read(form, f.key), read(initial, f.key))),
    content: [
      label === "Programme" && form.program?.official && <p key="official" className="rounded-lg bg-brand-soft p-3">Cet événement affiche déjà le programme officiel complet, avec les lieux et les photos. Si vous ajoutez des jours ici, ils le remplacent.</p>,
      ...fields.filter((f) => !f.when || f.when(form)).map((f) => <FieldRow key={f.key} field={f} value={toForm(f.key, read(form, f.key))} onChange={(v) => set(f.key, fromForm(f.key, v))} />),
    ],
  }));
  return (
    <>
      <PageHeader title={event ? event.name.fr : "Nouvel événement"} badge={event && EVENT_STATUS[eventStatus(event)]} back={{ to: "/tourisme", label: "Page Tourisme" }} text={event && !event.visible ? "Masqué : rendez-le visible pour voir son aperçu sur le site." : undefined}>
        {event?.visible && <SiteLink href={`${site}${PATH}?apercu=${event.id}`}>Aperçu à la une</SiteLink>}
      </PageHeader>
      <SectionedForm label="Sections de l'événement" sections={sections} />
      {(dirty || !event) && <PublishBar text={event ? "Modifications à publier" : "Événement pas encore enregistré"} action={form.visible ? "Publier" : "Enregistrer"} busy={busy} onCancel={() => { clear(initial); if (!event) navigate("/tourisme"); }} onSave={save} />}
    </>
  );
}
