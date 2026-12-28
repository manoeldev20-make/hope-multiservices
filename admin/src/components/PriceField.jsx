import { useState } from "react";
import { eur, fcfa } from "~/lib/format";
import { Check, Input, NumberInput, Select } from "./ui";

const MODES = [{ value: "none", label: "Sans prix" }, { value: "price", label: "Un montant" }, { value: "text", label: "Un texte libre" }];
const modeOf = (value) => (value?.text ? "text" : value?.price != null ? "price" : "none");

/** Prix d'une prestation : { price, unit, from : « À partir de », text : { fr, en } à la place du montant }. */
export function PriceField({ field, value, onChange, reset }) {
  const [chosen, setChosen] = useState(null); // choix en cours, tant que rien n'est écrit
  const mode = chosen ?? modeOf(value);
  const set = (changes) => onChange({ price: null, unit: null, from: true, text: null, ...value, ...changes });
  const choose = (next) => {
    setChosen(next);
    set({ price: next === "price" ? value?.price ?? null : null, text: next === "text" ? value?.text ?? { fr: "", en: "" } : null });
  };
  const unit = field.units.find((u) => u.value === value?.unit)?.label.replace("par ", "/ ");
  const shown = mode === "price" && value?.price > 0 ? [value.from && "À partir de", fcfa(value.price), unit].filter(Boolean).join(" ") : mode === "text" ? value?.text?.fr : null;
  return (
    <div className="grid gap-2 border-t border-line pt-4 first:border-0 first:pt-0">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <p className="font-semibold">{field.label}</p>
        {reset}
      </div>
      <div className="grid items-center gap-2 sm:grid-cols-[11rem_minmax(0,1fr)]">
        <Select aria-label={`${field.label} : affichage`} options={MODES} value={mode} onChange={(e) => choose(e.target.value)} />
        {mode === "price" && (
          <div className="flex flex-wrap items-center gap-2">
            <NumberInput aria-label={`${field.label} : prix en FCFA`} placeholder="Montant en FCFA" className="max-w-44" value={value?.price} onValue={(v) => set({ price: Number.isNaN(v) ? null : v })} />
            <Select aria-label={`${field.label} : unité`} placeholder="Sans unité" options={field.units} className="max-w-44" value={value?.unit ?? ""} onChange={(e) => set({ unit: e.target.value || null })} />
            <Check label="« À partir de »" checked={value?.from ?? true} onChange={(e) => set({ from: e.target.checked })} />
          </div>
        )}
        {mode === "text" && (
          <div className="grid gap-2 md:grid-cols-2">
            {[["fr", "français"], ["en", "anglais"]].map(([lang, name]) => (
              <Input key={lang} lang={lang} aria-label={`${field.label} : texte, ${name}`} placeholder={`En ${name}`} value={value?.text?.[lang] ?? ""} onChange={(e) => set({ text: { ...value?.text, [lang]: e.target.value } })} />
            ))}
          </div>
        )}
      </div>
      <p className="text-xs text-muted">Sur le site : {shown ? <b className="text-brand">{shown}</b> : field.without}{mode === "price" && value?.price > 0 && `, ${eur(value.price)}`}</p>
    </div>
  );
}
