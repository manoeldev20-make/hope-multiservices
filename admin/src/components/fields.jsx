import { ArrowDown, ArrowUp, ChevronDown, Eye, EyeOff, Plus, RotateCcw, Trash2 } from "lucide-react";
import { useId, useState } from "react";
import { formatDay } from "~/lib/format";
import { PhotoGrid } from "./PhotoGrid";
import { PhotoPicker, PhotoThumb } from "./PhotoPicker";
import { PriceField } from "./PriceField";
import { Badge, Button, Check, Field, GrowingTextarea, Input, NumberInput, Select, cx } from "./ui";

/*
  Champs du contenu du site, décrits par le serveur (backend/database/contenus/pages) ou par data/eventFields.js :
    { label, type, hint?, optional?, options? }   type : text, long, lines, number, date, bool, select, multi, image, url, price, list
  Un champ bilingue (i18n) a pour valeur { fr, en }.
*/

const LANGS = [["fr", "Français"], ["en", "Anglais"]];

function Control({ field, value, onChange, ...props }) {
  const text = { value: value ?? "", onChange: (e) => onChange(e.target.value), ...props };
  switch (field.type) {
    case "long": return <GrowingTextarea {...text} />;
    case "lines": return <GrowingTextarea {...text} value={(value ?? []).join("\n")} onChange={(e) => onChange(e.target.value.split("\n"))} />;
    case "number": return <NumberInput value={value} onValue={onChange} {...props} />;
    case "date": return <Input type="date" {...text} />;
    case "url": return <Input type="url" placeholder="https://" {...text} />;
    case "select": return <Select options={field.options} placeholder={field.optional ? "Aucun" : undefined} {...text} onChange={(e) => onChange(e.target.value || null)} />;
    default: return <Input {...text} />;
  }
}

/** Une ligne du formulaire. onReset : affiche « Remettre l'original ». */
export function FieldRow({ field, value, onChange, onReset }) {
  const hint = field.hint ?? (field.type === "lines" ? "Un élément par ligne." : undefined);
  const reset = onReset && <button type="button" onClick={onReset} className="inline-flex min-h-9 items-center gap-1.5 text-xs font-semibold text-brand hover:underline"><RotateCcw className="size-3.5" aria-hidden="true" />Remettre l'original<span className="sr-only"> : {field.label}</span></button>;

  if (field.type === "list" && field.fields[0].key === "src") return <PhotoGrid field={field} photos={value ?? []} onChange={onChange} reset={reset} />;
  if (field.type === "price") return <PriceField field={field} value={value} onChange={onChange} reset={reset} />;
  if (field.type === "list") return <ListField field={field} items={value ?? []} onChange={onChange} reset={reset} />;
  if (field.type === "image") return <PhotoField field={field} value={value} onChange={onChange} reset={reset} />;
  if (field.type === "bool") return <div className="flex flex-wrap items-center justify-between gap-2"><Check label={field.label} checked={Boolean(value)} onChange={(e) => onChange(e.target.checked)} />{reset}{hint && <p className="w-full text-xs text-muted">{hint}</p>}</div>;
  if (field.type === "multi") {
    const chosen = value ?? [];
    return (
      <fieldset>
        <legend className="font-semibold">{field.label}</legend>
        <div className="flex flex-wrap gap-x-6">
          {field.options.map((o) => <Check key={o.value} label={o.label} checked={chosen.includes(o.value)} onChange={(e) => onChange(field.options.map((x) => x.value).filter((v) => (v === o.value ? e.target.checked : chosen.includes(v))))} />)}
        </div>
        {reset}
      </fieldset>
    );
  }
  const title = <div className="flex min-h-9 flex-wrap items-center justify-between gap-x-4"><span className="font-semibold">{field.label}{field.optional && <span className="font-normal text-muted"> (facultatif)</span>}</span>{reset}</div>;
  if (!field.i18n && !field.keys) {
    return <div>{title}<Control field={field} value={value} onChange={onChange} aria-label={field.label} className={["number", "date", "select"].includes(field.type) ? "max-w-xs" : undefined} />{hint && <p className="mt-1 text-xs text-muted">{hint}</p>}</div>;
  }
  return (
    <div>
      {title}
      <div className="grid gap-3 md:grid-cols-2">
        {LANGS.map(([lang, name]) => (
          <label key={lang} className="grid content-start gap-1">
            <span className="text-xs text-muted">{name}</span>
            <Control field={field} value={value?.[lang]} lang={lang} aria-label={`${field.label}, ${name.toLowerCase()}`} onChange={(v) => onChange({ ...value, [lang]: v })} />
          </label>
        ))}
      </div>
      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
    </div>
  );
}

export function PhotoField({ field, value, onChange, reset }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex items-center gap-4">
      <PhotoThumb value={value} contain={field.contain} className="h-20 w-28 sm:h-24 sm:w-36" />
      <div className="min-w-0 flex-1">
        <p className="font-semibold">{field.label}</p>
        {field.hint && <p className="text-xs text-muted">{field.hint}</p>}
        <div className="mt-1.5 flex flex-wrap items-center gap-2">
          <Button small variant="secondary" onClick={() => setOpen(true)}>{value ? "Changer ou recadrer" : "Choisir une photo"}<span className="sr-only"> : {field.label}</span></Button>
          {field.removable && value && <Button small variant="quietDanger" onClick={() => onChange(null)}>Retirer</Button>}
          {reset}
        </div>
      </div>
      {open && <PhotoPicker label={field.label} value={value} contain={field.contain} onChange={onChange} onClose={() => setOpen(false)} />}
    </div>
  );
}

const titleOf = (field, item) => {
  const value = item[field.title];
  if (field.fields.find((f) => f.key === field.title)?.type === "date") return value ? formatDay(value) : "Date à choisir";
  return (typeof value === "object" ? value?.fr : value) || "Sans titre";
};

/** Liste : ajouter, ordonner, masquer, supprimer ; « Modifier » ouvre les champs d'un élément. */
function ListField({ field, items, onChange, reset }) {
  const id = useId();
  const [open, setOpen] = useState(null);
  const canHide = field.fields.some((f) => f.key === "off");
  const edit = (i, next) => onChange(items.map((item, j) => (j === i ? next : item)));
  const move = (i, step) => {
    const next = [...items];
    [next[i], next[i + step]] = [next[i + step], next[i]];
    onChange(next);
    if (open === i) setOpen(i + step);
    else if (open === i + step) setOpen(i);
  };
  const add = () => {
    onChange([...items, { ...structuredClone(field.blank), ...("id" in field.blank && { id: crypto.randomUUID().slice(0, 8) }) }]);
    setOpen(items.length);
  };
  const icon = "grid size-10 place-items-center rounded-lg text-muted hover:bg-surface hover:text-brand disabled:opacity-30";
  return (
    <div>
      <div className="mb-2 flex min-h-9 flex-wrap items-center justify-between gap-2">
        <p className="font-semibold">{field.label} <span className="font-normal text-muted">({items.length})</span></p>
        <div className="flex flex-wrap items-center gap-3">
          {reset}
          <Button small icon={Plus} variant="secondary" onClick={add}>Ajouter {field.item}</Button>
        </div>
      </div>
      {field.hint && <p className="mb-2 text-xs text-muted">{field.hint}</p>}
      {items.length > 0 && (
        <ol className="divide-y divide-line rounded-xl border border-line">
          {items.map((item, i) => {
            const title = titleOf(field, item);
            const expanded = open === i;
            return (
              <li key={i}>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 px-3 py-2">
                  {field.photo && <PhotoThumb value={item[field.photo]} contain={item.contain || field.fields.find((f) => f.key === field.photo)?.contain} className="h-12 w-16" />}
                  <button type="button" aria-expanded={expanded} aria-controls={`${id}-${i}`} onClick={() => setOpen(expanded ? null : i)} className="flex min-h-11 min-w-40 flex-1 items-center gap-2 text-left font-semibold hover:text-brand">
                    <ChevronDown className={cx("size-4 shrink-0 text-muted transition-transform", !expanded && "-rotate-90")} aria-hidden="true" />
                    <span className={cx("min-w-0 break-words", item.off && "text-muted")}>{title}</span>
                  </button>
                  {item.off && <Badge label="Masqué" />}
                  <span className="flex">
                    {canHide && <button type="button" aria-label={`${item.off ? "Afficher" : "Masquer"} « ${title} »`} onClick={() => edit(i, { ...item, off: !item.off })} className={icon}>{item.off ? <EyeOff className="size-4" /> : <Eye className="size-4" />}</button>}
                    <button type="button" aria-label={`Monter « ${title} »`} disabled={!i} onClick={() => move(i, -1)} className={icon}><ArrowUp className="size-4" /></button>
                    <button type="button" aria-label={`Descendre « ${title} »`} disabled={i === items.length - 1} onClick={() => move(i, 1)} className={icon}><ArrowDown className="size-4" /></button>
                    <button type="button" aria-label={`Supprimer « ${title} »`} onClick={() => { onChange(items.filter((_, j) => j !== i)); setOpen(null); }} className={cx(icon, "hover:text-bad")}><Trash2 className="size-4" /></button>
                  </span>
                </div>
                {expanded && (
                  <div id={`${id}-${i}`} className="grid gap-5 border-t border-line bg-surface/60 p-4">
                    {field.fields.map((sub) => <FieldRow key={sub.key} field={sub} value={item[sub.key]} onChange={(v) => edit(i, { ...item, [sub.key]: v })} />)}
                  </div>
                )}
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}

/**
 * Formulaire long : sommaire à gauche (liste déroulante sur téléphone), une section affichée à la fois.
 * sections : [{ label, dirty, content }]
 */
export function SectionedForm({ sections, label }) {
  const [at, setAt] = useState(0);
  if (sections.length === 1) return <section className="grid gap-6 rounded-xl border border-line bg-white p-4 sm:p-5">{sections[0].content}</section>;
  return (
    <div className="grid items-start gap-5 xl:grid-cols-[15rem_minmax(0,1fr)]">
      <div className="xl:hidden"><Field label={label}><Select value={at} onChange={(e) => setAt(Number(e.target.value))} options={sections.map((s, i) => ({ value: i, label: s.dirty ? `${s.label} (modifié)` : s.label }))} /></Field></div>
      <nav aria-label={label} className="sticky top-24 hidden max-h-[calc(100dvh-12rem)] overflow-y-auto rounded-xl border border-line bg-white p-1.5 xl:block">
        {sections.map((s, i) => (
          <button key={i} type="button" aria-current={at === i || undefined} onClick={() => setAt(i)} className={cx("flex min-h-10 w-full items-center gap-2 rounded-lg px-3 py-1.5 text-left font-medium", at === i ? "bg-brand-soft text-brand" : "hover:bg-surface")}>
            <span className="flex-1">{s.label}</span>
            {s.dirty && <span className="size-2 rounded-full bg-gold"><span className="sr-only">modifié</span></span>}
          </button>
        ))}
      </nav>
      <section key={at} className="min-w-0 rounded-xl border border-line bg-white">
        <h2 className="border-b border-line px-4 py-4 text-[15px] sm:px-5">{sections[at].label}</h2>
        <div className="grid gap-6 p-4 sm:p-5">{sections[at].content}</div>
      </section>
    </div>
  );
}

/** Barre du bas : modifications à publier. */
export function PublishBar({ text, action = "Publier", busy, onCancel, onSave }) {
  return (
    <div role="region" aria-label="Modifications à publier" className="publish-bar sticky bottom-3 z-10 mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-ink px-4 py-3 text-white shadow-xl">
      <p className="font-medium">{text}</p>
      <div className="flex gap-2">
        <Button small variant="onDark" disabled={busy} onClick={onCancel}>Annuler</Button>
        <Button small variant="gold" disabled={busy} onClick={onSave}>{busy ? "Publication…" : action}</Button>
      </div>
    </div>
  );
}
