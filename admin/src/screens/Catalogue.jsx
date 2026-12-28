import { ArrowDown, ArrowUp, EyeOff, Plus, X } from "lucide-react";
import { useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router";
import { useConfirm } from "~/components/feedback";
import { FieldRow, PublishBar } from "~/components/fields";
import { PhotoGrid } from "~/components/PhotoGrid";
import { PhotoThumb } from "~/components/PhotoPicker";
import { Badge, Button, Cell, Check, DataTable, Field, Filter, Filters, Input, Message, NumberInput, PageHeader, Panel, Resource, Select, Split, Switch, Textarea } from "~/components/ui";
import { AMENITIES } from "~/data/amenities";
import { useAction } from "~/hooks/useAction";
import { useResource } from "~/hooks/useResource";
import { api } from "~/lib/api";
import { hasDraft, same, useDraft } from "~/lib/draft";
import { eur, fcfa, fold } from "~/lib/format";
import { isUploaded, samePhoto } from "~/lib/photo";
import { SiteLink } from "./Contents";

/** Logements et véhicules du site : une même liste, une même fiche. */
const KINDS = {
  logements: { title: "Logements", one: "logement", add: "Ajouter un logement", none: "Aucun logement.", blank: "Nouveau logement", anchor: "#logements", perUnit: "Prix par nuit", size: (p) => `${p.guests} pers.` },
  vehicules: { title: "Véhicules", one: "véhicule", add: "Ajouter un véhicule", none: "Aucun véhicule.", blank: "Nouveau véhicule", anchor: "#vehicules", perUnit: "Prix par jour", size: (p) => `${p.seats} places` },
};
export const Lodgings = () => <Products kind="logements" />;
export const Vehicles = () => <Products kind="vehicules" />;
export const LodgingEdit = () => <ProductEdit kind="logements" />;
export const VehicleEdit = () => <ProductEdit kind="vehicules" />;

const nameOf = (options, value) => options.find((o) => o.value === value)?.label ?? "";
const typesOf = (data) => data.fields.find((f) => f.key === "type").options;
const cardUrl = (kind, data, p) => `${data.site}${p.page ? `/conciergerie/${kind}/${p.id}` : data.path + KINDS[kind].anchor}`;

function Products({ kind }) {
  const K = KINDS[kind];
  const list = useResource(`/lists/${kind}`);
  const run = useAction();
  const confirm = useConfirm();
  const [search, setSearch] = useState("");
  const [state, setState] = useState("");
  const data = list.data;
  const all = data?.data ?? [];
  const send = async (path, method, body, message) => {
    const result = await run(() => api(`/lists/${kind}${path}`, { method, body }), message);
    if (result.ok) list.setData({ ...data, data: result.data.data });
  };
  const show = (ids, off, message) => send("/visibility", "PATCH", { ids, off }, message);
  const move = (i, step) => {
    const ids = all.map((p) => p.id);
    [ids[i], ids[i + step]] = [ids[i + step], ids[i]];
    send("/order", "PUT", { ids });
  };
  const remove = async (p) => {
    if (await confirm({ title: `Supprimer « ${p.title.fr} » ?`, text: "Ses textes et ses réglages seront effacés. Pour le retirer du site sans le perdre, masquez-le.", action: "Supprimer", danger: true })) send(`/items/${p.id}`, "DELETE", undefined, "Supprimé.");
  };
  const pending = all.filter((p) => !p.off && !isUploaded(p.image));
  const hidePending = async () => {
    if (await confirm({ title: `Masquer ${pending.length} ${K.title.toLowerCase()} ?`, text: "Ce sont ceux qui n'ont encore qu'une photo d'illustration. Ils restent ici : ajoutez une vraie photo, puis publiez-les.", action: "Masquer" })) show(pending.map((p) => p.id), true, "Masqués sur le site.");
  };
  const filtered = Boolean(search || state);
  const rows = all.filter((p) => (!state || Boolean(p.off) === (state === "masque")) && fold(`${p.title.fr} ${p.area} ${p.ref ?? ""} ${p.internal.plate ?? ""} ${p.internal.partner ?? ""}`).includes(fold(search)));
  const arrow = "grid size-9 place-items-center rounded-lg text-muted hover:bg-surface hover:text-brand disabled:opacity-30";
  return (
    <>
      <PageHeader title={K.title} text="Tout ce qui est publié ici s'affiche tout de suite sur la page Hope Conciergerie du site.">
        {data && <SiteLink href={data.site + data.path + K.anchor}>Voir sur le site</SiteLink>}
        <Button icon={Plus} to={`/${kind}/nouveau`}>{K.add}</Button>
      </PageHeader>
      <Panel flush>
        <Filters search={search} onSearch={setSearch} placeholder={kind === "logements" ? "Nom, quartier ou partenaire" : "Nom, immatriculation ou partenaire"}>
          <Filter aria-label="Visibilité" placeholder="Publiés et masqués" options={[{ value: "publie", label: "Publiés" }, { value: "masque", label: "Masqués" }]} value={state} onChange={(e) => setState(e.target.value)} />
          {pending.length > 0 && <Button variant="secondary" icon={EyeOff} onClick={hidePending}>Masquer ceux sans vraie photo ({pending.length})</Button>}
        </Filters>
        <Resource {...list}>
          {data && <DataTable size={30} rows={rows} empty={filtered ? "Aucun résultat." : K.none} columns={[
            { label: K.title.slice(0, -1), render: (p) => <div className="flex items-center gap-3"><PhotoThumb value={p.image} contain={p.contain} className="h-12 w-16" /><Cell to={`/${kind}/${p.id}`} title={p.title.fr} sub={`${nameOf(typesOf(data), p.type)} · ${p.area} · ${K.size(p)}`} /></div> },
            { label: K.perUnit, align: "right", render: (p) => (p.price == null ? <span className="text-muted">Sur demande</span> : fcfa(p.price)) },
            { label: "État de la fiche", render: (p) => <span className="inline-flex flex-wrap justify-end gap-1.5 md:justify-start">{hasDraft(`${kind}:${p.id}`) && <Badge tone="gold" label="À publier" />}{!isUploaded(p.image) && <Badge label={p.image ? "Photo d'illustration" : "Sans photo"} />}{!p.page && <Badge label="Sans page détaillée" />}{!p.title.en && <Badge tone="gold" label="Anglais à traduire" />}</span> },
            { label: "Publié", render: (p) => <Switch hideLabel label={`${p.title.fr} : publié`} checked={!p.off} onChange={(on) => show([p.id], !on, on ? "Publié sur le site." : "Masqué sur le site.")} /> },
            { label: "Actions", actions: true, render: (p) => <>
              {!filtered && <span className="flex">
                <button type="button" aria-label={`Monter « ${p.title.fr} »`} disabled={p === all[0]} onClick={() => move(all.indexOf(p), -1)} className={arrow}><ArrowUp className="size-4" /></button>
                <button type="button" aria-label={`Descendre « ${p.title.fr} »`} disabled={p === all.at(-1)} onClick={() => move(all.indexOf(p), 1)} className={arrow}><ArrowDown className="size-4" /></button>
              </span>}
              <Button small variant="secondary" to={`/${kind}/${p.id}`}>Modifier</Button>
              <Button small variant="ghost" to={`/${kind}/nouveau?copie=${p.id}`}>Dupliquer</Button>
              <Button small variant="quietDanger" onClick={() => remove(p)}>Supprimer</Button>
            </> },
          ]} />}
        </Resource>
      </Panel>
    </>
  );
}

function ProductEdit({ kind }) {
  const { id } = useParams();
  const [params] = useSearchParams();
  const list = useResource(`/lists/${kind}`);
  const copy = params.get("copie");
  if (!list.data) return <Resource {...list} />;
  const find = (x) => list.data.data.find((p) => p.id === x);
  const isNew = id === "nouveau";
  const saved = isNew ? find(copy) : find(id);
  if (!isNew && !saved) return <Message title={`${kind === "logements" ? "Logement" : "Véhicule"} introuvable`} text="Il a été supprimé ou n'existe pas." />;
  const base = { ...structuredClone(list.data.blank), off: isNew, page: isNew, internal: { units: 1, plate: "", partner: "", note: "" }, ...structuredClone(saved ?? {}) };
  const initial = toForm(isNew && saved ? { ...base, title: { fr: `${saved.title.fr} (copie)`, en: saved.title.en ?? "" }, ref: "", off: true, internal: { ...base.internal, units: 1, plate: "", note: "" } } : base);
  return <ProductForm key={`${id}-${copy}-${isNew ? "" : JSON.stringify(saved)}`} kind={kind} data={list.data} setData={list.setData} initial={initial} saved={isNew ? null : saved} draftKey={`${kind}:${isNew ? `nouveau-${copy ?? ""}` : id}`} />;
}

/** Produit enregistré → formulaire : sans galerie, la photo de la carte est la première photo. */
const toForm = (product) => ({ ...product, photos: product.photos?.length ? product.photos : product.image ? [{ src: product.image, alt: product.alt, contain: product.contain }] : [] });

/** Formulaire → produit : la photo de la carte garde son cadrage et sa description. */
function fromForm(form) {
  const photos = form.photos.filter((p) => p.src);
  const card = photos.find((p) => samePhoto(p.src, form.image)) ?? photos[0];
  return { ...form, photos, image: card?.src ?? null, alt: card?.alt ?? null, contain: Boolean(card?.contain) };
}

/** Informations qu'on reprend volontiers d'une fiche à l'autre. */
const SHARED = { logements: ["highlights", "locationNote", "conditions", "options"], vehicules: ["highlights", "requirements", "requirementsNote", "conditions", "options"] };

function ProductForm({ kind, data, setData, initial, saved, draftKey }) {
  const K = KINDS[kind];
  const lodging = kind === "logements";
  const run = useAction();
  const navigate = useNavigate();
  const [form, update, clear] = useDraft(draftKey, initial);
  const [busy, setBusy] = useState(false);
  const dirty = !same(form, initial);
  const set = (changes) => {
    const next = { ...form, ...changes };
    if (saved && same(next, initial)) clear(initial);
    else update(next);
  };
  const field = (key) => data.fields.find((f) => f.key === key);
  const row = (key, more) => <FieldRow key={key} field={{ ...field(key), ...more }} value={form[key]} onChange={(v) => set({ [key]: v })} />;
  const number = (key) => ({ value: form[key], onValue: (v) => set({ [key]: Number.isNaN(v) ? null : v }) });
  const inside = (key) => ({ value: form.internal[key] ?? "", onChange: (e) => set({ internal: { ...form.internal, [key]: e.target.value } }) });
  const others = data.data.filter((p) => p.id !== saved?.id && SHARED[kind].some((key) => p[key] && !same(p[key], [])));
  const reuse = (id) => {
    const from = others.find((p) => p.id === id);
    if (from) set({ page: true, ...Object.fromEntries(SHARED[kind].filter((key) => from[key]).map((key) => [key, structuredClone(from[key])])) });
  };

  const save = async () => {
    setBusy(true);
    const result = await run(() => api(`/lists/${kind}${saved ? `/items/${saved.id}` : ""}`, { method: saved ? "PUT" : "POST", body: fromForm(form) }), form.off ? "Enregistré, masqué sur le site." : "Publié sur le site.");
    setBusy(false);
    if (!result.ok) return;
    clear(form);
    setData({ ...data, data: result.data.data });
    if (!saved) navigate(`/${kind}/${result.data.data.at(-1).id}`, { replace: true });
  };

  return (
    <>
      <PageHeader title={saved ? saved.title.fr : K.blank} badge={form.off ? { label: "Masqué" } : { tone: "green", label: "Publié" }} back={{ to: `/${kind}`, label: K.title }}>
        {saved && !saved.off && <SiteLink href={cardUrl(kind, data, saved)}>Voir sur le site</SiteLink>}
      </PageHeader>
      <Split
        main={<>
          <Panel title="Textes">
            <div className="grid gap-5">{row("title")}{row("details")}{row("description")}{row("subtitle")}</div>
          </Panel>
          <Panel>
            <PhotoGrid field={{ ...field("photos"), hint: "La photo cerclée d'or est celle de la carte, dans la liste du site. Les autres forment le carrousel de la page détaillée." }} photos={form.photos} onChange={(photos) => set({ photos })} main={form.photos.some((p) => samePhoto(p.src, form.image)) ? form.image : form.photos[0]?.src} onMain={(image) => set({ image })} />
          </Panel>
          <Panel title="Équipements"><Amenities kind={kind} items={form.amenities ?? []} onChange={(amenities) => set({ amenities })} /></Panel>
          <Panel title="Page détaillée">
            <div className="grid gap-6">
              <div className="grid items-end gap-4 sm:grid-cols-2">
                <Switch label="Ouvrir une page détaillée" checked={Boolean(form.page)} onChange={(page) => set({ page })} />
                {others.length > 0 && <Field label="Reprendre les conditions d'une autre fiche"><Select placeholder="Choisir" options={others.map((p) => ({ value: p.id, label: p.title.fr }))} value="" onChange={(e) => reuse(e.target.value)} /></Field>}
              </div>
              {!form.page && <p className="rounded-lg bg-surface p-3 text-muted">Sans page détaillée, la carte du site ouvre directement le formulaire de réservation. Les informations ci-dessous sont gardées.</p>}
              {row("facts")}
              {row("highlights")}
              {lodging ? <>{row("rooms")}{row("location")}{row("locationNote")}{row("pois")}</> : <>{row("requirements")}{row("requirementsNote")}</>}
              {row("conditions")}
              {row("options")}
              {row("pageTitle")}
              {row("meta")}
            </div>
          </Panel>
        </>}
        side={<>
          <Panel title="Visibilité">
            <div className="grid gap-1">
              <Switch label="Publié sur le site" checked={!form.off} onChange={(on) => set({ off: !on })} />
              <Check label="Mention « Exemple » sur la carte" checked={Boolean(form.example)} onChange={(e) => set({ example: e.target.checked })} />
            </div>
          </Panel>
          <Panel title="Prix (FCFA)">
            <div className="grid gap-4">
              <Field label={K.perUnit} hint={form.price > 0 ? eur(form.price) : "Vide : le site affiche « Tarif sur demande »."}><NumberInput {...number("price")} /></Field>
              {!lodging && form.driver?.length === 2 && <Field label="Prix par jour avec chauffeur" hint={form.driverPrice > 0 ? eur(form.driverPrice) : "Vide : même prix avec ou sans chauffeur."}><NumberInput {...number("driverPrice")} /></Field>}
              <p className="text-xs text-muted">Les suppléments (livraison, ménage…) se règlent dans « Options proposées à la réservation ».</p>
            </div>
          </Panel>
          <Panel title={lodging ? "Logement" : "Véhicule"}>
            <div className="grid gap-4">
              {row("type")}
              {row("area")}
              {row(lodging ? "guests" : "seats")}
              {!lodging && row("driver")}
              {row("ref")}
            </div>
          </Panel>
          <Panel title="Usage interne">
            <div className="grid gap-4">
              <p className="text-xs text-muted">Jamais affiché sur le site.</p>
              <Field label="Exemplaires" hint={lodging ? "Plusieurs logements identiques : une ligne chacun au planning." : "Plusieurs véhicules identiques : une ligne chacun au planning."}><NumberInput min="1" max="20" value={form.internal.units} onValue={(units) => set({ internal: { ...form.internal, units } })} /></Field>
              {!lodging && <Field label="Immatriculation"><Input {...inside("plate")} /></Field>}
              <Field label="Partenaire ou propriétaire"><Input {...inside("partner")} /></Field>
              <Field label="Note"><Textarea rows={3} {...inside("note")} /></Field>
            </div>
          </Panel>
        </>}
      />
      {(dirty || !saved) && <PublishBar text={saved ? "Modifications à publier" : `${K.one[0].toUpperCase()}${K.one.slice(1)} pas encore enregistré`} action={form.off ? "Enregistrer" : "Publier"} busy={busy} onCancel={() => { clear(initial); if (!saved) navigate(`/${kind}`); }} onSave={save} />}
    </>
  );
}

/** Équipements courants à cocher, et ceux qu'on ajoute soi-même. */
function Amenities({ kind, items, onChange }) {
  const [draft, setDraft] = useState({ fr: "", en: "" });
  const common = AMENITIES[kind];
  const has = (a) => items.some((x) => fold(x.label.fr) === fold(a.label.fr));
  const without = (a) => items.filter((x) => fold(x.label.fr) !== fold(a.label.fr));
  const own = items.filter((x) => !common.some((a) => fold(a.label.fr) === fold(x.label.fr)));
  const add = () => {
    const label = { fr: draft.fr.trim(), en: draft.en.trim() };
    if (label.fr && !has({ label })) onChange([...items, { icon: "CircleCheck", label }]);
    setDraft({ fr: "", en: "" });
  };
  const text = (lang) => ({ lang, value: draft[lang], onChange: (e) => setDraft({ ...draft, [lang]: e.target.value }), onKeyDown: (e) => { if (e.key === "Enter") { e.preventDefault(); add(); } } });
  return (
    <div className="grid gap-4">
      <ul className="flex flex-wrap gap-2">
        {common.map((a) => {
          const on = has(a);
          return <li key={a.label.fr}><button type="button" aria-pressed={on} onClick={() => onChange(on ? without(a) : [...items, a])} className={on ? "min-h-10 rounded-lg bg-brand px-3 font-medium text-white" : "min-h-10 rounded-lg border border-[#c5cad4] bg-white px-3 font-medium hover:bg-brand-soft"}>{a.label.fr}</button></li>;
        })}
        {own.map((a) => <li key={a.label.fr}><button type="button" aria-label={`Retirer ${a.label.fr}`} onClick={() => onChange(without(a))} className="flex min-h-10 items-center gap-2 rounded-lg bg-brand px-3 font-medium text-white hover:bg-bad">{a.label.fr}<X className="size-3.5" /></button></li>)}
      </ul>
      <div className="flex flex-wrap gap-2">
        <Input aria-label="Autre équipement, en français" placeholder="Autre équipement, ex. Barbecue" className="min-w-44 flex-1" {...text("fr")} />
        <Input aria-label="Autre équipement, en anglais" placeholder="En anglais" className="min-w-36 flex-1" {...text("en")} />
        <Button variant="secondary" onClick={add}>Ajouter</Button>
      </div>
    </div>
  );
}
