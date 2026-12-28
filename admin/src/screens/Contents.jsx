import { ExternalLink, RefreshCw } from "lucide-react";
import { useState } from "react";
import { useParams } from "react-router";
import { FieldRow, PublishBar, SectionedForm } from "~/components/fields";
import { useConfirm } from "~/components/feedback";
import { Badge, Button, Cell, DataTable, Filters, PageHeader, Panel, Resource } from "~/components/ui";
import { useAction } from "~/hooks/useAction";
import { useResource } from "~/hooks/useResource";
import { api } from "~/lib/api";
import { hasDraft, same, useDraft } from "~/lib/draft";
import { fold, formatStamp } from "~/lib/format";

/** Bouton vers le site public, dans un autre onglet. */
export const SiteLink = ({ href, children }) => (
  <a href={href} target="_blank" rel="noreferrer" className="inline-flex h-11 items-center gap-2 rounded-lg border border-[#c5cad4] bg-white px-4 font-semibold whitespace-nowrap text-brand hover:bg-brand-soft">
    <ExternalLink className="size-4" aria-hidden="true" />{children}
  </a>
);

export function Contents() {
  const pages = useResource("/pages");
  const run = useAction();
  const confirm = useConfirm();
  const [search, setSearch] = useState("");
  const rebuild = async () => {
    if (await confirm({ title: "Reconstruire le site ?", text: "Les visiteurs voient déjà vos modifications. La reconstruction les transmet aussi à Google et aux aperçus de liens WhatsApp. Elle dure quelques minutes, sans couper le site.", action: "Reconstruire" })) run(() => api("/pages/rebuild", { method: "POST" }), "Reconstruction lancée.");
  };
  return (
    <>
      <PageHeader title="Contenus du site" text="Textes en français et en anglais, photos et questions fréquentes. Une modification publiée est visible tout de suite sur le site. Les logements, les véhicules, les tarifs et les pop-up ont leur propre écran.">
        {pages.data?.rebuild && <Button variant="secondary" icon={RefreshCw} onClick={rebuild}>Reconstruire le site</Button>}
        {pages.data && <SiteLink href={pages.data.site}>Voir le site</SiteLink>}
      </PageHeader>
      <Panel flush>
        <Filters search={search} onSearch={setSearch} placeholder="Rechercher une page" />
        <Resource {...pages}>
          <DataTable size={30} rows={(pages.data?.data ?? []).filter((p) => fold(p.name).includes(fold(search)))} empty="Aucune page ne correspond." columns={[
            { label: "Page", render: (p) => <Cell to={`/contenus/${p.id}`} title={p.name} sub={p.hint} /> },
            { label: "Modifications", render: (p) => (hasDraft(`page:${p.id}`) ? <Badge tone="gold" label="À publier" /> : p.changed ? <Badge tone="blue" label={p.changed === 1 ? "1 élément modifié" : `${p.changed} éléments modifiés`} /> : <span className="whitespace-nowrap text-muted">Contenu d'origine</span>) },
            { label: "Dernière publication", render: (p) => (p.updatedAt ? `${formatStamp(p.updatedAt)}${p.by ? `, ${p.by}` : ""}` : "—") },
            { label: "Actions", actions: true, render: (p) => <Button small variant="secondary" to={`/contenus/${p.id}`}>Modifier</Button> },
          ]} />
        </Resource>
      </Panel>
    </>
  );
}

export function PageEdit() {
  const { id } = useParams();
  const page = useResource(`/pages/${id}`);
  return (
    <Resource {...page}>
      {page.data?.data.id === id && <>
        <PageHeader title={page.data.data.name} text={page.data.data.hint} back={{ to: "/contenus", label: "Contenus du site" }}><SiteLink href={page.data.data.site + page.data.data.path}>Voir la page</SiteLink></PageHeader>
        <ContentEditor key={id} page={page.data.data} onSaved={page.setData} />
      </>}
    </Resource>
  );
}

/** Valeurs de départ de la page : { clé: valeur }. */
function defaultsOf(page) {
  const fields = page.sections.flatMap((s) => s.fields);
  return Object.fromEntries([
    ...page.photos.map((p) => [p.key, `site:${p.file}`]),
    ...fields.flatMap((f) => (f.keys ? Object.entries(f.keys).map(([lang, key]) => [key, f.values[lang]]) : [[f.key, f.value]])),
  ]);
}

/** Questions et réponses : une liste par langue sur le site, une seule liste bilingue ici. */
const join = (fr, en, field) => Array.from({ length: Math.max(fr.length, en.length) }, (_, i) => Object.fromEntries(field.fields.map(({ key }) => [key, { fr: fr[i]?.[key] ?? "", en: en[i]?.[key] ?? "" }])));
const split = (items, lang) => items.map((item) => Object.fromEntries(Object.entries(item).map(([key, value]) => [key, value[lang]])));
const joined = (field) => ({ ...field, blank: Object.fromEntries(field.fields.map(({ key }) => [key, { fr: "", en: "" }])) });

/** Sections d'une page et bouton Publier. only : sections à montrer (écran Tarifs), toutes par défaut. */
export function ContentEditor({ page, onSaved, only }) {
  const run = useAction();
  const [edits, update, clear] = useDraft(`page:${page.id}`, {});
  const [busy, setBusy] = useState(false);
  const defaults = defaultsOf(page);
  const saved = { ...defaults, ...page.saved };
  const value = (key) => (key in edits ? edits[key] : saved[key]);
  const changed = (key) => key in edits && !same(edits[key], saved[key]);
  const set = (values) => {
    const next = { ...edits, ...values };
    for (const key of Object.keys(next)) if (same(next[key], saved[key])) delete next[key];
    if (Object.keys(next).length) update(next);
    else clear();
  };

  const photoRow = (p) => (
    <FieldRow key={p.key} field={{ type: "image", label: p.label }} value={value(p.key)} onChange={(v) => set({ [p.key]: v })} onReset={same(value(p.key), defaults[p.key]) ? undefined : () => set({ [p.key]: defaults[p.key] })} />
  );
  const row = (field) => {
    const keys = field.keys ? Object.values(field.keys) : [field.key];
    const onReset = keys.every((key) => same(value(key), defaults[key])) ? undefined : () => set(Object.fromEntries(keys.map((key) => [key, defaults[key]])));
    if (!field.keys) return <FieldRow key={field.key} field={field} value={value(field.key)} onChange={(v) => set({ [field.key]: v })} onReset={onReset} />;
    const { fr, en } = field.keys;
    if (field.type === "list") return <FieldRow key={fr} field={joined(field)} value={join(value(fr), value(en), field)} onChange={(v) => set({ [fr]: split(v, "fr"), [en]: split(v, "en") })} onReset={onReset} />;
    return <FieldRow key={fr} field={field} value={{ fr: value(fr), en: value(en) }} onChange={(v) => set({ [fr]: v.fr, [en]: v.en })} onReset={onReset} />;
  };
  /** Champs d'une section, avec un sous-titre à chaque nouveau groupe. */
  const rows = (fields) => fields.flatMap((field, i) => [
    field.group && field.group !== fields[i - 1]?.group && <h3 key={`g-${i}`} className="border-t border-line pt-5 text-sm first:border-0 first:pt-0">{field.group}</h3>,
    row(field),
  ]);
  const keysOf = (fields) => fields.flatMap((f) => (f.keys ? Object.values(f.keys) : [f.key]));
  const sections = [
    ...(page.photos.length ? [{ label: "Photos", dirty: page.photos.some((p) => changed(p.key)), content: page.photos.map(photoRow) }] : []),
    ...page.sections.filter((s) => !only || only.includes(s.label)).map((s) => ({ label: s.label, dirty: keysOf(s.fields).some(changed), content: rows(s.fields) })),
  ];

  const count = Object.keys(edits).length;
  const publish = async () => {
    setBusy(true);
    const keys = Object.keys(edits);
    const back = keys.filter((key) => same(edits[key], defaults[key]));
    const values = Object.fromEntries(keys.filter((key) => !back.includes(key)).map((key) => [key, edits[key]]));
    const result = await run(() => api(`/pages/${page.id}`, { method: "PUT", body: { values, reset: back } }), "Modifications publiées sur le site.");
    setBusy(false);
    if (!result.ok) return;
    clear({});
    onSaved(result.data);
  };
  return (
    <>
      <SectionedForm label="Sections de la page" sections={sections} />
      {count > 0 && <PublishBar text={count === 1 ? "1 modification à publier" : `${count} modifications à publier`} busy={busy} onCancel={() => clear({})} onSave={publish} />}
    </>
  );
}
