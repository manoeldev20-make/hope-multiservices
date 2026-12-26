import { ArrowDown, ArrowUp, Plus } from "lucide-react";
import { useState } from "react";
import { useConfirm } from "~/components/feedback";
import { Badge, Button, Cell, Check, DataTable, Empty, Field, FormModal, Input, PageHeader, Panel, Select, Switch, Tabs, Textarea, useForm } from "~/components/ui";
import { addDays, formatDayShort, formatStamp, toDay } from "~/lib/format";
import { BRANDS, options } from "~/lib/labels";
import { useStore } from "~/store/StoreProvider";

export function Contents() {
  const { db, act } = useStore();
  const confirm = useConfirm();
  const [view, setView] = useState("pages");
  const [editing, setEditing] = useState(null);
  const toggleVodun = async (on) => {
    if (await confirm({ title: on ? "Activer la page Tourisme ?" : "Désactiver la page Tourisme ?", text: on ? "La page et ses liens seront visibles sur le site." : "La page et ses liens ne seront plus visibles sur le site.", action: on ? "Activer" : "Désactiver" })) act("vodunToggle", { on }, on ? "Page activée." : "Page désactivée.");
  };
  const removeQuestion = async (q) => {
    if (await confirm({ title: "Supprimer cette question ?", text: q.question.fr, action: "Supprimer", danger: true })) act("faqRemove", { id: q.id }, "Question supprimée.");
  };
  const add = { offres: "Ajouter une offre", faq: "Ajouter une question" }[view];
  return (
    <>
      <PageHeader title="Contenus" text="Textes du site en français et en anglais.">{add && <Button icon={Plus} onClick={() => setEditing({})}>{add}</Button>}</PageHeader>
      <Tabs label="Contenus affichés" value={view} onChange={setView} items={[{ value: "pages", label: "Pages" }, { value: "offres", label: "Offres du moment", count: db.offers.length }, { value: "faq", label: "Questions fréquentes", count: db.faq.length }, { value: "vodun", label: "Tourisme" }]} />
      {view === "pages" && (
        <Panel flush><DataTable rows={db.pages} columns={[
          { label: "Page", render: (p) => <Cell title={p.name} sub={`${p.blocks.length} textes`} /> },
          { label: "Modifiée le", render: (p) => formatStamp(p.updatedAt) },
          { label: "Anglais", render: (p) => <Badge {...(p.blocks.every((b) => b.en) ? { tone: "green", label: "Complet" } : { tone: "gold", label: "À traduire" })} /> },
          { label: "État", render: (p) => <Badge {...(p.published ? { tone: "green", label: "Publiée" } : { tone: "gold", label: "Brouillon" })} /> },
          { label: "Actions", actions: true, render: (p) => <Button small variant="secondary" onClick={() => setEditing(p)}>Modifier</Button> },
        ]} /></Panel>
      )}
      {view === "offres" && (
        <Panel flush><DataTable key="o" rows={db.offers} empty="Aucune offre." columns={[
          { label: "Offre", render: (o) => <Cell title={o.title.fr} sub={BRANDS[o.brand]} /> },
          { label: "Dates", render: (o) => `${formatDayShort(o.from)} → ${formatDayShort(o.to)}` },
          { label: "Repères", render: (o) => <span className="inline-flex flex-wrap gap-1">{o.featured && <Badge tone="blue" label="Mise en avant" />}{o.vodun && <Badge tone="gold" label="Tourisme" />}{!o.featured && !o.vodun && "—"}</span> },
          { label: "Active", render: (o) => <Switch hideLabel label={`${o.title.fr} : active`} checked={o.active} onChange={(active) => act("offerSave", { ...o, active }, active ? "Offre activée." : "Offre désactivée.")} /> },
          { label: "Actions", actions: true, render: (o) => <Button small variant="ghost" onClick={() => setEditing(o)}>Modifier</Button> },
        ]} /></Panel>
      )}
      {view === "faq" && (
        <div className="grid gap-5">
          {!db.faq.length && <Panel><Empty>Aucune question.</Empty></Panel>}
          {Object.entries(BRANDS).map(([brand, name]) => {
            const list = db.faq.filter((q) => q.brand === brand);
            return list.length > 0 && (
              <Panel key={brand} title={name} flush><ol className="divide-y divide-line">{list.map((q, i) => (
                <li key={q.id} className="flex flex-wrap items-center gap-3 px-4 py-3 sm:px-5">
                  <span className="flex">
                    <button type="button" aria-label={`Monter « ${q.question.fr} »`} disabled={!i} onClick={() => act("faqMove", { id: q.id, step: -1 })} className="grid size-9 place-items-center rounded-lg text-muted hover:bg-surface disabled:opacity-30"><ArrowUp className="size-4" /></button>
                    <button type="button" aria-label={`Descendre « ${q.question.fr} »`} disabled={i === list.length - 1} onClick={() => act("faqMove", { id: q.id, step: 1 })} className="grid size-9 place-items-center rounded-lg text-muted hover:bg-surface disabled:opacity-30"><ArrowDown className="size-4" /></button>
                  </span>
                  <div className="min-w-52 flex-1"><p className="font-semibold">{q.question.fr}</p><p className="text-muted">{q.answer.fr}</p></div>
                  <Button small variant="ghost" onClick={() => setEditing(q)}>Modifier</Button><Button small variant="quietDanger" onClick={() => removeQuestion(q)}>Supprimer</Button>
                </li>
              ))}</ol></Panel>
            );
          })}
        </div>
      )}
      {view === "vodun" && <Panel title="Page Tourisme"><Switch label={db.vodunPage ? "Visible sur le site" : "Masquée"} checked={db.vodunPage} onChange={toggleVodun} /><p className="mt-2 max-w-xl text-muted">Désactivée, la page et ses liens disparaissent du site. Les textes sont conservés.</p></Panel>}
      {editing && view === "pages" && <PageForm page={editing} onClose={() => setEditing(null)} />}
      {editing && view === "offres" && <OfferForm offer={editing} onClose={() => setEditing(null)} />}
      {editing && view === "faq" && <FaqForm item={editing} onClose={() => setEditing(null)} />}
    </>
  );
}

function PageForm({ page, onClose }) {
  const { act } = useStore();
  const [blocks, setBlocks] = useState(page.blocks);
  const [published, setPublished] = useState(true);
  const edit = (id, lang) => (e) => setBlocks(blocks.map((b) => (b.id === id ? { ...b, [lang]: e.target.value } : b)));
  return (
    <FormModal title={`Page ${page.name}`} size="lg" action={published ? "Publier" : "Enregistrer le brouillon"} onClose={onClose} onSubmit={() => act("pageSave", { id: page.id, blocks, published }, published ? "Page publiée." : "Brouillon enregistré.")}>
      {blocks.flatMap((b) => [
        <Field key={`${b.id}-fr`} label={`${b.label}, français`}><Textarea value={b.fr} onChange={edit(b.id, "fr")} /></Field>,
        <Field key={`${b.id}-en`} label={`${b.label}, anglais`}><Textarea lang="en" value={b.en} onChange={edit(b.id, "en")} /></Field>,
      ])}
      <Switch label="Publier tout de suite" checked={published} onChange={setPublished} />
    </FormModal>
  );
}

/** Champ français et anglais d'un même texte. */
const both = (f, key) => (lang) => ({ value: f.values[key][lang], onChange: (e) => f.set(key, { ...f.values[key], [lang]: e.target.value }) });

function OfferForm({ offer, onClose }) {
  const { act } = useStore();
  const f = useForm({ brand: "care-clean", title: { fr: "", en: "" }, text: { fr: "", en: "" }, from: toDay(), to: addDays(toDay(), 30), featured: false, vodun: false, active: true, ...offer });
  const title = both(f, "title"), text = both(f, "text");
  return (
    <FormModal title={offer.id ? "Modifier l'offre" : "Ajouter une offre"} size="lg" onClose={onClose} onSubmit={() => act("offerSave", f.values, "Offre enregistrée.")}>
      <Field label="Marque" wide><Select options={options(BRANDS)} {...f.bind("brand")} /></Field>
      <Field label="Titre en français"><Input {...title("fr")} /></Field>
      <Field label="Titre en anglais"><Input lang="en" {...title("en")} /></Field>
      <Field label="Description en français"><Textarea {...text("fr")} /></Field>
      <Field label="Description en anglais"><Textarea lang="en" {...text("en")} /></Field>
      <Field label="Du"><Input type="date" {...f.bind("from")} /></Field>
      <Field label="Au"><Input type="date" min={f.values.from} {...f.bind("to")} /></Field>
      <Check label="Mettre en avant sur l'accueil" {...f.check("featured")} />
      <Check label="Afficher sur la page Tourisme" {...f.check("vodun")} />
    </FormModal>
  );
}

function FaqForm({ item, onClose }) {
  const { act } = useStore();
  const f = useForm({ brand: "conciergerie", question: { fr: "", en: "" }, answer: { fr: "", en: "" }, ...item });
  const question = both(f, "question"), answer = both(f, "answer");
  return (
    <FormModal title={item.id ? "Modifier la question" : "Ajouter une question"} size="lg" onClose={onClose} onSubmit={() => act("faqSave", f.values, "Question enregistrée.")}>
      <Field label="Marque" wide><Select options={options(BRANDS)} {...f.bind("brand")} /></Field>
      <Field label="Question en français"><Input {...question("fr")} /></Field>
      <Field label="Question en anglais"><Input lang="en" {...question("en")} /></Field>
      <Field label="Réponse en français"><Textarea {...answer("fr")} /></Field>
      <Field label="Réponse en anglais"><Textarea lang="en" {...answer("en")} /></Field>
    </FormModal>
  );
}
