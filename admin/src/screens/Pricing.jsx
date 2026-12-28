import { useState } from "react";
import { useSearchParams } from "react-router";
import { PublishBar } from "~/components/fields";
import { PhotoThumb } from "~/components/PhotoPicker";
import { Cell, DataTable, NumberInput, PageHeader, Panel, Resource, Tabs } from "~/components/ui";
import { useAction } from "~/hooks/useAction";
import { useResource } from "~/hooks/useResource";
import { api } from "~/lib/api";
import { useDraft } from "~/lib/draft";
import { eur } from "~/lib/format";
import { ContentEditor, SiteLink } from "./Contents";
import { PricingRules } from "./PricingRules";

const VIEWS = [
  { value: "logements", label: "Logements" },
  { value: "vehicules", label: "Véhicules" },
  { value: "prestations", label: "Prestations" },
  { value: "offres", label: "Offres du moment" },
  { value: "affichage", label: "Affichage des prix" },
  { value: "regles", label: "Saisons et règles" },
];
/** Sections de la page « tarifs » (backend/database/contenus/pages) montrées dans chaque onglet. */
const SECTIONS = {
  prestations: ["Cartes de l'accueil", "Care & Clean", "Conciergerie", "Hope Welcome", "Guide touristique"],
  offres: ["Offres du moment"],
  affichage: ["Affichage des prix"],
};

/** Tous les prix du site, au même endroit. */
export function Pricing() {
  const [params, setParams] = useSearchParams();
  const view = VIEWS.some((v) => v.value === params.get("vue")) ? params.get("vue") : "logements";
  const page = useResource("/pages/tarifs");
  return (
    <>
      <PageHeader title="Tarifs" text="Tous les prix affichés sur le site. Un prix publié est visible tout de suite.">
        {page.data && <SiteLink href={page.data.data.site}>Voir le site</SiteLink>}
      </PageHeader>
      <Tabs label="Prix à modifier" value={view} onChange={(vue) => setParams({ vue })} items={VIEWS} />
      {view === "regles" ? <PricingRules /> : SECTIONS[view] ? (
        <Resource {...page}>{page.data && <ContentEditor key={view} page={page.data.data} onSaved={page.setData} only={SECTIONS[view]} />}</Resource>
      ) : <ProductPrices key={view} kind={view} />}
    </>
  );
}

function ProductPrices({ kind }) {
  const lodging = kind === "logements";
  const list = useResource(`/lists/${kind}`);
  const run = useAction();
  const [edits, update, clear] = useDraft(`prices:${kind}`, {}); // { identifiant : { price, driverPrice } }
  const [busy, setBusy] = useState(false);
  const saved = list.data?.data ?? [];
  const value = (p, key) => (edits[p.id] && key in edits[p.id] ? edits[p.id][key] : p[key]);
  const set = (p, key, v) => {
    const mine = { ...edits[p.id], [key]: Number.isNaN(v) ? null : v };
    if (mine[key] === (p[key] ?? null)) delete mine[key];
    const next = { ...edits, [p.id]: mine };
    if (!Object.keys(mine).length) delete next[p.id];
    if (Object.keys(next).length) update(next);
    else clear({});
  };
  const count = Object.values(edits).reduce((n, e) => n + Object.keys(e).length, 0);
  const publish = async () => {
    setBusy(true);
    const result = await run(() => api(`/lists/${kind}/prices`, { method: "PATCH", body: { prices: edits } }), "Prix publiés sur le site.");
    setBusy(false);
    if (!result.ok) return;
    clear({});
    list.setData({ ...list.data, data: result.data.data });
  };
  const cell = (p, key, label) => (
    <span className="inline-grid justify-items-end gap-1">
      <NumberInput aria-label={`${label}, ${p.title.fr}`} placeholder={key === "driverPrice" ? "Même prix" : "Sur demande"} step="500" className={`w-36 text-right tabular-nums ${edits[p.id] && key in edits[p.id] ? "border-gold-dark bg-gold-soft" : ""}`} value={value(p, key)} onValue={(v) => set(p, key, v)} />
      <span className="text-xs text-muted">{value(p, key) > 0 ? eur(value(p, key)) : "\u00a0"}</span>
    </span>
  );
  return (
    <>
      <Panel flush>
        <Resource {...list}>
          <DataTable size={100} rows={saved} empty="Rien dans cette liste." columns={[
            { label: lodging ? "Logement" : "Véhicule", render: (p) => <div className="flex items-center gap-3"><PhotoThumb value={p.image} contain={p.contain} className="h-11 w-16" /><Cell to={`/${kind}/${p.id}`} title={p.title.fr} sub={p.off ? "Masqué sur le site" : p.area} /></div> },
            { label: lodging ? "Prix par nuit (FCFA)" : "Prix par jour (FCFA)", align: "right", render: (p) => cell(p, "price", lodging ? "Prix par nuit" : "Prix par jour") },
            ...(lodging ? [] : [{ label: "Avec chauffeur (FCFA)", align: "right", render: (p) => (p.driver.length === 2 ? cell(p, "driverPrice", "Prix avec chauffeur") : <span className="text-muted">{p.driver[0] === "avec" ? "Chauffeur compris" : "—"}</span>) }]),
          ]} />
        </Resource>
      </Panel>
      <p className="mt-3 text-muted">Un prix vide s'affiche « Tarif sur demande ».{!lodging && " Sans prix avec chauffeur, le même prix vaut pour les deux formules."}</p>
      {count > 0 && <PublishBar text={count === 1 ? "1 prix à publier" : `${count} prix à publier`} busy={busy} onCancel={() => clear({})} onSave={publish} />}
    </>
  );
}
