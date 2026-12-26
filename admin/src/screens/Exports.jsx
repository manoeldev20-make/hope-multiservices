import { useState } from "react";
import { Button, DemoBadge, Field, Input, PageHeader, Panel } from "~/components/ui";
import { useAction } from "~/hooks/useAction";
import { useResource } from "~/hooks/useResource";
import { api } from "~/lib/api";
import { download } from "~/lib/export";
import { fcfa, formatExport, toDay } from "~/lib/format";
import { APPLICATION_STATUS, BRANDS, METHODS, REQUEST_STATUS, REQUEST_TYPES, SOURCES } from "~/lib/labels";
import { customerOf } from "~/lib/lookup";
import { useStore } from "~/store/StoreProvider";

/**
 * Trois exports, chacun réservé à certains rôles. path : lignes demandées au serveur au moment du téléchargement,
 * qui est noté dans le journal des actions. Sans path : données de démonstration.
 */
const sources = (db) => [
  {
    id: "comptabilite", right: "exports.accounting", title: "Comptabilité", text: "Paiements reçus et remboursements exécutés (montants négatifs).",
    rows: [
      ...db.payments.filter((p) => p.status === "recu").map((p) => ({ ...p, sign: 1 })),
      ...db.refunds.filter((r) => r.status === "execute").map((r) => {
        const p = db.payments.find((x) => x.id === r.paymentId);
        return { ...p, at: r.executedAt, label: `Remboursement ${p.label}`, amount: -r.approved, fee: 0 };
      }),
    ].sort((a, b) => a.at.localeCompare(b.at)),
    date: (r) => r.at,
    total: (rows) => fcfa(rows.reduce((s, r) => s + r.amount, 0)),
    columns: [
      { label: "Date", value: (r) => formatExport(r.at) }, { label: "Facture", value: (r) => r.invoiceNo }, { label: "Objet", value: (r) => r.label },
      { label: "Client", value: (r) => customerOf(db, r.customerId).company || customerOf(db, r.customerId).name }, { label: "IFU", value: (r) => customerOf(db, r.customerId).ifu },
      { label: "Montant TTC (FCFA)", value: (r) => r.amount }, { label: "Frais du client (FCFA)", value: (r) => r.fee }, { label: "Moyen", value: (r) => METHODS[r.method] },
      { label: "Référence KkiaPay", value: (r) => r.kkiapayRef }, { label: "Référence", value: (r) => r.ref },
    ],
  },
  {
    id: "demandes", right: "exports.requests", title: "Demandes", text: "Formulaires reçus, avec marque, source et statut.",
    path: "/exports/requests",
    columns: [
      { label: "Référence", value: (r) => r.ref }, { label: "Date", value: (r) => formatExport(r.createdAt) }, { label: "Marque", value: (r) => BRANDS[r.brand] }, { label: "Type", value: (r) => REQUEST_TYPES[r.type] },
      { label: "Nom", value: (r) => r.name }, { label: "Entreprise", value: (r) => r.company }, { label: "Téléphone", value: (r) => r.phone }, { label: "E-mail", value: (r) => r.email }, { label: "Source", value: (r) => SOURCES[r.source] }, { label: "UTM", value: (r) => r.utm },
      { label: "Statut", value: (r) => REQUEST_STATUS[r.status].label }, { label: "Suivie par", value: (r) => r.assignedTo?.name }, { label: "Réponses", value: (r) => r.answers.map((a) => `${a.label} : ${a.value}`).join(" | ") },
    ],
  },
  {
    id: "candidatures", right: "exports.applications", title: "Candidatures", text: "Candidats, poste et statut, sans les CV.",
    path: "/exports/applications", rows: db.applications, date: (a) => a.createdAt,
    columns: [
      { label: "Date", value: (a) => formatExport(a.createdAt) }, { label: "Nom", value: (a) => a.name }, { label: "Téléphone", value: (a) => a.phone }, { label: "Ville", value: (a) => a.city },
      { label: "Poste", value: (a) => db.jobs.find((j) => j.id === a.jobId)?.title ?? "Candidature spontanée" }, { label: "Expérience", value: (a) => a.experience }, { label: "Langues", value: (a) => a.languages },
      { label: "CV", value: (a) => (a.cv ? "Oui" : "Non") }, { label: "Statut", value: (a) => APPLICATION_STATUS[a.status].label },
    ],
  },
];

export function Exports() {
  const { db, can } = useStore();
  const act = useAction();
  const today = toDay();
  const [from, setFrom] = useState(`${today.slice(0, 7)}-01`);
  const [to, setTo] = useState(today);
  const requests = useResource(can("exports.requests") ? "/requests" : null, { params: { from, to } });
  const run = (s, rows, format) => act(async () => {
    const lines = s.path ? (await api(s.path, { params: { from, to } })).data : rows;
    await download(format, `${s.id}-${from || "debut"}-${to || today}`, s.columns, lines);
  }, "Fichier téléchargé.");
  return (
    <>
      <PageHeader title="Exports" text="Choisissez la période, puis le format." />
      <div className="mb-5 flex flex-wrap gap-4"><Field label="Du"><Input type="date" value={from} max={to} onChange={(e) => setFrom(e.target.value)} /></Field><Field label="Au (inclus)"><Input type="date" value={to} min={from} onChange={(e) => setTo(e.target.value)} /></Field></div>
      <Panel flush><ul className="divide-y divide-line">
        {sources(db).filter((s) => can(s.right)).map((s) => {
          const rows = s.rows?.filter((r) => { const day = toDay(s.date(r)); return (!from || day >= from) && (!to || day <= to); });
          const count = rows ? rows.length : requests.data?.meta.total ?? 0;
          return (
            <li key={s.id} className="flex flex-wrap items-center justify-between gap-4 p-4 sm:p-5">
              <div><h2 className="flex flex-wrap items-center gap-2 text-base">{s.title}{!s.path && <DemoBadge />}</h2><p className="text-muted">{s.text}</p><p className="mt-1 font-semibold tabular-nums">{count} ligne{count > 1 ? "s" : ""}{s.total && `, total ${s.total(rows)}`}</p></div>
              <div className="flex gap-2"><Button disabled={!count} onClick={() => run(s, rows, "xlsx")}>Excel</Button><Button variant="secondary" disabled={!count} onClick={() => run(s, rows, "csv")}>CSV</Button></div>
            </li>
          );
        })}
      </ul></Panel>
    </>
  );
}
