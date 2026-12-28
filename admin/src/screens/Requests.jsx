import { CalendarDays, Mail, MessageCircle, UserCheck } from "lucide-react";
import { useState } from "react";
import { useOutletContext, useParams } from "react-router";
import { useSession } from "~/components/SessionProvider";
import { Badge, Button, Cell, DataTable, DemoBadge, Facts, Field, Filter, Filters, Input, Loading, Message, Notes, PageHeader, Panel, Resource, Select, Split, Timeline } from "~/components/ui";
import { useAction } from "~/hooks/useAction";
import { useDebounced } from "~/hooks/useDebounced";
import { useResource } from "~/hooks/useResource";
import { api } from "~/lib/api";
import { formatStamp } from "~/lib/format";
import { BRANDS, REQUEST_STATUS, REQUEST_TYPES, SOURCES, options } from "~/lib/labels";
import { waLink } from "~/lib/lookup";
import { LinkForm } from "./Payments";

export function Requests() {
  const [filters, setFilters] = useState({ search: "", brand: "", type: "", status: "", source: "", from: "", page: 1 });
  const set = (key, value) => setFilters((f) => ({ ...f, page: 1, [key]: value }));
  const bind = (key) => ({ value: filters[key], onChange: (e) => set(key, e.target.value) });
  const search = useDebounced(filters.search);
  const list = useResource("/requests", { params: { ...filters, search } });
  return (
    <>
      <PageHeader title="Demandes" text="Tous les formulaires du site : devis, conciergerie, hôtesses, entreprises, tourisme et contact." />
      <Panel flush>
        <Filters search={filters.search} onSearch={(value) => set("search", value)} placeholder="Nom, téléphone ou référence">
          <Filter aria-label="Marque" placeholder="Toutes les marques" options={options(BRANDS)} {...bind("brand")} />
          <Filter aria-label="Type" placeholder="Tous les types" options={options(REQUEST_TYPES)} {...bind("type")} />
          <Filter aria-label="Statut" placeholder="Tous les statuts" options={options(REQUEST_STATUS)} {...bind("status")} />
          <Filter aria-label="Source" placeholder="Toutes les sources" options={options(SOURCES)} {...bind("source")} />
          <label className="flex items-center gap-2 text-muted">Depuis le <Input type="date" className="w-40" {...bind("from")} /></label>
        </Filters>
        <Resource {...list}>
          <DataTable
            rows={list.data?.data ?? []}
            meta={list.data?.meta}
            onPage={(page) => setFilters((f) => ({ ...f, page }))}
            empty="Aucune demande ne correspond à ces critères."
            columns={[
              { label: "Demande", render: (r) => <Cell to={`/demandes/${r.id}`} title={r.name} sub={`${r.ref} · ${r.phone}`} /> },
              { label: "Type", render: (r) => <Cell title={<span className="font-medium">{REQUEST_TYPES[r.type]}</span>} sub={BRANDS[r.brand]} /> },
              { label: "Source", render: (r) => SOURCES[r.source] },
              { label: "Suivie par", render: (r) => r.assignedTo?.name ?? <span className="text-muted">Personne</span> },
              { label: "Reçue le", render: (r) => formatStamp(r.createdAt) },
              { label: "Statut", render: (r) => <Badge {...REQUEST_STATUS[r.status]} /> },
            ]}
          />
        </Resource>
      </Panel>
    </>
  );
}

const contactLink = "inline-flex h-9 items-center gap-2 rounded-lg border border-[#c5cad4] px-3 text-[13px] font-semibold text-brand hover:bg-brand-soft";

export function RequestDetail() {
  const { id } = useParams();
  const { user, can } = useSession();
  const run = useAction();
  const dashboard = useOutletContext();
  const { data, error, setData } = useResource(`/requests/${id}`);
  const [linking, setLinking] = useState(false);
  if (error) return <Message title={error.status === 404 ? "Demande introuvable" : "Demande non chargée"} text={error.message} />;
  if (!data) return <Loading />;
  const r = data.data;

  /** Le serveur renvoie la demande à jour ; le compteur du menu est relu dans la foulée. */
  const change = async (path, method, body, success) => {
    const result = await run(() => api(`/requests/${id}${path}`, { method, body }), success);
    if (result.ok) {
      setData(result.data);
      dashboard.reload();
    }
    return result;
  };
  const hello = r.locale === "en" ? `Hello, this is Hope Multiservices about your request ${r.ref}.` : `Bonjour, Hope Multiservices au sujet de votre demande ${r.ref}.`;
  return (
    <>
      <PageHeader title={r.name} text={`${r.ref} · ${REQUEST_TYPES[r.type]} · reçue le ${formatStamp(r.createdAt)}`} badge={REQUEST_STATUS[r.status]} back={{ to: "/demandes", label: "Demandes" }}>
        {r.assignedTo?.id !== user.id && <Button icon={UserCheck} onClick={() => change("/take", "POST", undefined, "Demande prise en charge.")}>Prendre en charge</Button>}
        {r.type === "conciergerie" && can("planning.edit") && <Button variant="secondary" icon={CalendarDays} to="/planning" state={{ name: r.name, phone: r.phone, reference: r.ref }}>Placer au planning</Button>}
        <Button variant="secondary" onClick={() => setLinking(true)}>Créer un lien de paiement</Button>
        <span className="self-center"><DemoBadge /></span>
      </PageHeader>
      <Split
        main={<>
          <Panel title="Réponses au formulaire">{r.answers.length ? <Facts items={r.answers.map((a) => [a.label, a.value])} /> : <p className="text-muted">Seules les coordonnées ont été remplies.</p>}</Panel>
          <Panel title="Notes internes"><Notes notes={r.notes} onAdd={(text) => change("/notes", "POST", { text })} /></Panel>
        </>}
        side={<>
          <Panel title="Suivi">
            <Field label="Statut"><Select options={options(REQUEST_STATUS)} value={r.status} onChange={(e) => change("", "PATCH", { status: e.target.value }, "Statut modifié.")} /></Field>
            <p className="mt-3 text-muted">{r.assignedTo ? `Suivie par ${r.assignedTo.name}` : "Personne ne suit encore cette demande."}</p>
          </Panel>
          <Panel title="Contact">
            <Facts items={[["Téléphone", r.phone], ["E-mail", r.email], r.company && ["Entreprise", r.company], ["Langue du site", r.locale === "en" ? "Anglais" : "Français"]]} />
            <div className="mt-4 flex flex-wrap gap-2">
              <a className={contactLink} href={waLink(r.phone, hello)} target="_blank" rel="noreferrer"><MessageCircle className="size-4" aria-hidden="true" />WhatsApp</a>
              {r.email && <a className={contactLink} href={`mailto:${r.email}`}><Mail className="size-4" aria-hidden="true" />E-mail</a>}
            </div>
          </Panel>
          <Panel title="Origine"><Facts items={[["Source", SOURCES[r.source]], ["Page", r.page], r.utm && ["Campagne", r.utm]]} /></Panel>
          <Panel title="Historique"><Timeline items={r.history} /></Panel>
        </>}
      />
      {linking && <LinkForm label={`Demande ${r.ref}`} onClose={() => setLinking(false)} />}
    </>
  );
}
