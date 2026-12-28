import { ArrowRight } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useOutletContext } from "react-router";
import { Badge, DemoBadge, Empty, PageHeader, Panel, Resource, cx } from "~/components/ui";
import { useResource } from "~/hooks/useResource";
import { addDays, duration, fcfa, formatDay, formatMonth, formatStamp, toDay } from "~/lib/format";
import { BRANDS, METHODS, REFUND_STATUS, REQUEST_TYPES } from "~/lib/labels";
import { customerName, itemName } from "~/lib/lookup";
import { useTodo } from "~/lib/useTodo";
import { useStore } from "~/store/StoreProvider";

/** Temps restant pour confirmer (2 h par défaut), mis à jour chaque demi-minute. */
export function Countdown({ since, hours }) {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(timer);
  }, []);
  const left = new Date(since).getTime() + hours * 3600000 - now;
  const late = left < 0;
  return <Badge tone={late ? "red" : left < 1800000 ? "gold" : "blue"} label={late ? `En retard de ${duration(left)}` : `Reste ${duration(left)}`} />;
}

const Row = ({ to, title, sub, aside }) => (
  <li>
    <Link to={to} className="group flex min-h-16 items-center gap-3 px-4 py-3 outline-offset-[-2px] hover:bg-surface sm:px-5">
      <span className="min-w-0 flex-1"><span className="block font-semibold text-brand">{title}</span><span className="block text-muted">{sub}</span></span>
      {aside}
      <ArrowRight className="hidden size-4 shrink-0 text-muted transition-transform group-hover:translate-x-0.5 sm:block" aria-hidden="true" />
    </Link>
  </li>
);

const Group = ({ title, rows, total = rows.length, demo, render }) => rows.length > 0 && (
  <section className="border-b border-line last:border-0">
    <h3 className="flex flex-wrap items-center gap-2 bg-surface px-4 py-2 text-[13px] text-ink sm:px-5">{title} <span className="font-medium text-muted tabular-nums">{total}</span>{demo && <DemoBadge />}</h3>
    <ul className="divide-y divide-line">{rows.map(render)}</ul>
  </section>
);

/** Arrivées et départs du planning. Une demande encore en option n'est pas une arrivée. */
function Movements({ day, title, planning }) {
  const rows = planning.data.filter((e) => e.type === "reservation").flatMap((e) => [e.start === day && { e, type: "Arrivée" }, e.end === day && { e, type: "Départ" }].filter(Boolean));
  const name = (e) => planning.products.find((p) => p.kind === e.kind && p.id === e.product)?.name ?? "";
  return (
    <div>
      <h3 className="px-4 pt-4 pb-1 text-[13px] sm:px-5">{title} <span className="font-medium text-muted">· {formatDay(day)}</span></h3>
      {rows.length ? (
        <ul className="divide-y divide-line">
          {rows.map(({ e, type }) => <Row key={type + e.id} to="/planning" title={e.name || "Client à préciser"} sub={name(e)} aside={<span className={cx("text-xs font-semibold", type === "Arrivée" ? "text-ok" : "text-gold-dark")}>{type}</span>} />)}
        </ul>
      ) : <p className="px-4 pb-4 text-muted sm:px-5">Aucune arrivée ni départ.</p>}
    </div>
  );
}

function Today() {
  const today = toDay();
  const tomorrow = addDays(today, 1);
  const planning = useResource("/planning", { params: { from: today, to: tomorrow } });
  return (
    <Panel title="Arrivées et départs" action={<Link to="/planning" className="font-semibold text-brand hover:underline">Planning</Link>} flush>
      <Resource {...planning}>
        {planning.data && <>
          <Movements day={today} title="Aujourd'hui" planning={planning.data} />
          <div className="border-t border-line"><Movements day={tomorrow} title="Demain" planning={planning.data} /></div>
        </>}
      </Resource>
    </Panel>
  );
}

function Month() {
  const { db } = useStore();
  const ym = toDay().slice(0, 7);
  const received = db.payments.filter((p) => p.status === "recu" && toDay(p.at).startsWith(ym));
  const total = received.reduce((sum, p) => sum + p.amount, 0);
  const byMethod = Object.entries(METHODS).map(([key, label]) => [label, received.filter((p) => p.method === key).reduce((s, p) => s + p.amount, 0)]).filter(([, n]) => n).sort((a, b) => b[1] - a[1]);
  return (
    <Panel title={`Encaissé en ${formatMonth(ym)}`} action={<span className="flex items-center gap-3"><DemoBadge /><Link to="/paiements" className="font-semibold text-brand hover:underline">Paiements</Link></span>}>
      <p className="text-2xl font-bold tracking-tight text-brand tabular-nums">{fcfa(total)}</p>
      <p className="mt-0.5 text-muted">{received.length} paiement{received.length > 1 ? "s" : ""}, hors frais KkiaPay</p>
      <dl className="mt-4 grid gap-2 border-t border-line pt-4 tabular-nums">
        {byMethod.map(([label, n]) => <div key={label} className="flex justify-between gap-4"><dt className="text-muted">{label}</dt><dd className="font-medium">{fcfa(n)}</dd></div>)}
      </dl>
    </Panel>
  );
}

export function Home() {
  const { db, user, can } = useStore();
  const todo = useTodo();
  const { total, items } = useOutletContext().data?.requests ?? { total: 0, items: [] };
  const count = Object.values(todo).reduce((sum, list) => sum + list.length, total);
  const side = can("planning.edit") || can("payments.view");
  return (
    <>
      <PageHeader title={`Bonjour ${user.name.split(" ")[0]}`} text={count ? `${count} élément${count > 1 ? "s" : ""} à traiter.` : "Tout est à jour."} />
      <div className={cx("grid items-start gap-5", side && "xl:grid-cols-[minmax(0,1fr)_24rem]")}>
        <Panel title="À traiter" flush>
          {!count && <Empty>Rien à traiter pour le moment.</Empty>}
          <Group demo title="Réservations à confirmer" rows={todo.bookings} render={(b) => (
            <Row key={b.id} to={`/reservations/${b.id}`} title={`${itemName(db, b.kind, b.itemId)} · ${customerName(db, b.customerId)}`} sub={`${b.ref} · ${formatDay(b.from)} au ${formatDay(b.to)}`} aside={<Countdown since={b.createdAt} hours={db.settings.confirmHours} />} />
          )} />
          <Group title="Demandes nouvelles" rows={items} total={total} render={(r) => (
            <Row key={r.id} to={`/demandes/${r.id}`} title={`${r.name} · ${REQUEST_TYPES[r.type]}`} sub={`${BRANDS[r.brand]} · reçue le ${formatStamp(r.createdAt)}`} />
          )} />
          <Group demo title="Paiements à vérifier" rows={todo.payments} render={(p) => (
            <Row key={p.id} to="/paiements?vue=a_verifier" title={`${p.label} · ${customerName(db, p.customerId)}`} sub={`${METHODS[p.method]} · ${formatStamp(p.at)}`} aside={<b className="tabular-nums">{fcfa(p.amount)}</b>} />
          )} />
          <Group demo title="Remboursements" rows={todo.refunds} render={(r) => (
            <Row key={r.id} to={`/remboursements?vue=${r.status}`} title={customerName(db, r.customerId)} sub={`${REFUND_STATUS[r.status].label} · ${r.reason}`} aside={<b className="tabular-nums">{fcfa(r.approved)}</b>} />
          )} />
          <Group title="Candidatures nouvelles" rows={todo.applications} render={(a) => (
            <Row key={a.id} to={`/recrutement/${a.id}`} title={a.name} sub={`${db.jobs.find((j) => j.id === a.jobId)?.title ?? "Candidature spontanée"} · ${a.city}`} aside={a.cv && <Badge label="CV joint" />} />
          )} />
        </Panel>
        {side && (
          <div className="grid gap-5">
            {can("planning.edit") && <Today />}
            {can("payments.view") && <Month />}
          </div>
        )}
      </div>
    </>
  );
}
