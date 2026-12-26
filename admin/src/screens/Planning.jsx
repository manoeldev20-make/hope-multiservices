import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { useConfirm } from "~/components/feedback";
import { Button, Field, FormModal, Input, PageHeader, Panel, Select, cx, useForm } from "~/components/ui";
import { addDays, addMonths, daysBetween, formatDay, formatMonth, toDay } from "~/lib/format";
import { BLOCK_REASONS, BOOKING_STATUS, options } from "~/lib/labels";
import { customerName } from "~/lib/lookup";
import { HOLDING } from "~/lib/rules";
import { useStore } from "~/store/StoreProvider";
import { KINDS } from "./Bookings";

const COLORS = {
  pending: "border border-dashed border-gold-dark bg-gold-soft text-gold-dark",
  confirmed: "bg-brand text-white",
  running: "bg-ok text-white",
  block: "bg-[repeating-linear-gradient(135deg,#c9ced8_0_6px,#dfe2e8_6px_12px)] text-ink",
};
const colorOf = (status) => (status === "confirmee" ? "confirmed" : status === "en_cours" ? "running" : status === "terminee" ? "done" : "pending");
COLORS.done = "bg-[#dde1e8] text-ink";
const LEGEND = [["pending", "En attente"], ["confirmed", "Confirmée"], ["running", "En cours"], ["done", "Terminée"], ["block", "Bloqué"]];

export function Planning() {
  const { db, act } = useStore();
  const confirm = useConfirm();
  const today = toDay();
  const [month, setMonth] = useState(today.slice(0, 7));
  const [adding, setAdding] = useState(null);
  const scroller = useRef(null);
  // Petit écran : le mois en cours s'ouvre sur aujourd'hui, les autres sur le 1er
  useEffect(() => {
    const el = scroller.current;
    const now = toDay();
    const dayWidth = (el.scrollWidth - 176) / 31;
    el.scrollLeft = month === now.slice(0, 7) ? dayWidth * (Number(now.slice(8)) - 2) : 0;
  }, [month]);
  const first = `${month}-01`;
  const next = `${addMonths(month, 1)}-01`;
  const count = daysBetween(first, next);
  const days = Array.from({ length: count }, (_, i) => addDays(first, i));

  const groups = [
    { kind: "logement", title: "Logements", rows: db.listings.map((l) => ({ id: l.id, name: l.title.fr, sub: l.area })) },
    { kind: "vehicule", title: "Véhicules", rows: db.vehicles.map((v) => ({ id: v.id, name: v.model, sub: v.available ? v.plate : "Indisponible" })) },
  ];
  const unassigned = db.bookings.filter((b) => b.kind === "vehicule" && !b.vehicleId && HOLDING.includes(b.status) && b.from < next && b.to > first);

  const eventsOf = (kind, id) => [
    ...db.bookings.filter((b) => b.kind === kind && (kind === "logement" ? b.itemId : b.vehicleId) === id && [...HOLDING, "terminee"].includes(b.status))
      .map((b) => ({ id: b.id, from: b.from, to: b.to, color: colorOf(b.status), label: customerName(db, b.customerId), title: `${b.ref} · ${customerName(db, b.customerId)} · ${BOOKING_STATUS[b.status].label} · ${formatDay(b.from)} au ${formatDay(b.to)}`, link: `/reservations/${b.id}` })),
    ...db.blocks.filter((b) => b.kind === kind && b.itemId === id)
      .map((b) => ({ id: b.id, from: b.from, to: b.to, color: "block", label: BLOCK_REASONS[b.reason], title: `Bloqué · ${BLOCK_REASONS[b.reason]}${b.note ? ` · ${b.note}` : ""} · ${formatDay(b.from)} au ${formatDay(b.to)}`, block: b })),
  ].filter((e) => e.from < next && e.to > first);

  const release = async (block, name) => {
    if (await confirm({ title: "Libérer ces dates ?", text: `${name}, du ${formatDay(block.from)} au ${formatDay(block.to)}${block.note ? ` (${block.note})` : ""}.`, action: "Libérer les dates" })) act("blockRemove", { id: block.id, name }, "Dates libérées.");
  };

  return (
    <>
      <PageHeader title="Planning"><Button icon={Plus} onClick={() => setAdding({ kind: "logement", itemId: "", from: today, to: addDays(today, 1) })}>Bloquer des dates</Button></PageHeader>
      <Panel flush>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line p-3 sm:px-5">
          <div className="flex items-center gap-1">
            <button type="button" aria-label="Mois précédent" onClick={() => setMonth(addMonths(month, -1))} className="grid size-11 place-items-center rounded-lg hover:bg-surface"><ChevronLeft className="size-5" /></button>
            <h2 aria-live="polite" className="min-w-36 text-center text-base capitalize">{formatMonth(month)}</h2>
            <button type="button" aria-label="Mois suivant" onClick={() => setMonth(addMonths(month, 1))} className="grid size-11 place-items-center rounded-lg hover:bg-surface"><ChevronRight className="size-5" /></button>
            {month !== today.slice(0, 7) && <Button small variant="ghost" onClick={() => setMonth(today.slice(0, 7))}>Aujourd'hui</Button>}
          </div>
          <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">{LEGEND.map(([key, label]) => <li key={key} className="flex items-center gap-1.5"><span className={cx("size-3.5 rounded", COLORS[key])} />{label}</li>)}</ul>
        </div>
        {unassigned.length > 0 && (
          <p className="border-b border-line bg-gold-soft px-4 py-2.5 text-gold-dark sm:px-5">Véhicule à attribuer : {unassigned.map((b, i) => <span key={b.id}>{i > 0 && ", "}<Link className="font-semibold underline" to={`/reservations/${b.id}`}>{b.ref}</Link></span>)}</p>
        )}
        <div ref={scroller} className="overflow-x-auto" tabIndex={0} role="region" aria-label="Calendrier du mois, défilable">
          <div style={{ "--n": count }} className="min-w-[1080px]">
            {groups.map((g) => (
              <div key={g.kind}>
                <div className="grid grid-cols-[11rem_repeat(var(--n),minmax(0,1fr))] border-b border-line bg-surface text-center text-xs text-muted">
                  <h3 className="sticky left-0 z-[3] bg-surface px-3 py-2 text-left text-[13px]">{g.title}</h3>
                  {days.map((d) => <span key={d} className={cx("py-2 tabular-nums", d === today && "bg-gold font-bold text-brand-deep")}>{Number(d.slice(8))}</span>)}
                </div>
                {g.rows.map((row) => (
                  <div key={row.id} className="relative grid h-14 grid-cols-[11rem_repeat(var(--n),minmax(0,1fr))] border-b border-line">
                    <div className="sticky left-0 z-[3] border-r border-line bg-white px-3 py-2 leading-tight"><p className="truncate font-semibold" title={row.name}>{row.name}</p><p className="truncate text-xs text-muted">{row.sub}</p></div>
                    {days.map((d) => (
                      <button key={d} type="button" tabIndex={-1} aria-label={`Bloquer ${row.name} le ${formatDay(d)}`} onClick={() => setAdding({ kind: g.kind, itemId: row.id, from: d, to: addDays(d, 1) })} className={cx("border-r border-line/70 hover:bg-brand-soft", d === today && "bg-gold-soft")} />
                    ))}
                    <div className="pointer-events-none absolute inset-y-0 right-0 left-[11rem]">
                      {eventsOf(g.kind, row.id).map((e) => {
                        // De midi le jour d'arrivée à midi le jour de départ
                        const start = Math.max(0, daysBetween(first, e.from) + 0.5);
                        const end = Math.min(count, daysBetween(first, e.to) + 0.5);
                        const props = { title: e.title, "aria-label": e.title, style: { left: `${(start / count) * 100}%`, width: `calc(${((end - start) / count) * 100}% - 3px)` }, className: cx("pointer-events-auto absolute top-2.5 z-[2] flex h-9 items-center rounded-md px-2 text-xs font-semibold", COLORS[e.color]) };
                        const label = <span className="truncate">{e.label}</span>;
                        return e.link ? <Link key={e.id} to={e.link} {...props}>{label}</Link> : <button key={e.id} type="button" onClick={() => release(e.block, row.name)} {...props}>{label}</button>;
                      })}
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </Panel>
      <p className="mt-3 text-muted">Cliquez sur un jour libre pour le bloquer, sur un blocage pour le libérer, ou sur une réservation pour l'ouvrir.</p>
      {adding && <BlockForm initial={adding} onClose={() => setAdding(null)} />}
    </>
  );
}

function BlockForm({ initial, onClose }) {
  const { db, act } = useStore();
  const f = useForm({ ...initial, reason: "partenaire", note: "" });
  const v = f.values;
  const items = v.kind === "logement" ? db.listings.map((l) => ({ value: l.id, label: l.title.fr })) : db.vehicles.map((x) => ({ value: x.id, label: `${x.model} · ${x.plate}` }));
  return (
    <FormModal title="Bloquer des dates" action="Bloquer" onClose={onClose} onSubmit={() => act("blockAdd", { ...v, name: items.find((i) => i.value === v.itemId)?.label }, "Dates bloquées.")}>
      <Field label="Type"><Select options={KINDS} value={v.kind} onChange={(e) => f.setAll({ ...v, kind: e.target.value, itemId: "" })} /></Field>
      <Field label="Bien"><Select placeholder="Choisir" options={items} {...f.bind("itemId")} /></Field>
      <Field label="Du"><Input type="date" {...f.bind("from")} /></Field>
      <Field label="Au" hint="Ce jour redevient libre"><Input type="date" min={v.from} {...f.bind("to")} /></Field>
      <Field label="Motif"><Select options={options(BLOCK_REASONS)} {...f.bind("reason")} /></Field>
      <Field label="Précision (facultatif)"><Input {...f.bind("note")} /></Field>
    </FormModal>
  );
}
