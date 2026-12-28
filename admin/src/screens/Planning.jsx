import { CalendarSearch, ChevronLeft, ChevronRight, Phone, Plus, Undo2, X } from "lucide-react";
import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { useToast } from "~/components/feedback";
import { Button, Empty, Field, Filter, FormModal, Input, PageHeader, Panel, Resource, Textarea, cx, useForm } from "~/components/ui";
import { useAction } from "~/hooks/useAction";
import { useResource } from "~/hooks/useResource";
import { api } from "~/lib/api";
import { addDays, addMonths, daysBetween, fcfa, formatDay, formatMonth, toDay } from "~/lib/format";
import { conflict, KINDS, length, moved, period, place, range, rowsOf, titleOf, TYPES } from "~/lib/planning";

const ZOOMS = [{ value: 96, label: "Semaine" }, { value: 44, label: "Mois" }, { value: 20, label: "Trimestre" }]; // largeur d'un jour, en pixels
const CHUNK = 60; // jours ajoutés quand on arrive au bord
const LIMIT = 760; // jours gardés à l'écran (le serveur en donne 800 au plus)
const WEEKDAY = new Intl.DateTimeFormat("fr-FR", { weekday: "short", timeZone: "UTC" });
const weekday = (d) => WEEKDAY.format(new Date(`${d}T00:00:00Z`)).slice(0, 2);
const isWeekend = (d) => [0, 6].includes(new Date(`${d}T00:00:00Z`).getUTCDay());
const NONE = { start: "", end: "" };

/**
 * Frise continue : elle défile sans fin, à la souris ou au doigt.
 * Glisser sur une ligne vide prend des dates ; glisser un bloc le déplace, ses bords l'allongent ou le raccourcissent.
 */
export function Planning() {
  const today = toDay();
  const { state: request } = useLocation(); // demande reçue par le site : { name, phone, reference }
  const navigate = useNavigate();
  const [span, setSpan] = useState(() => ({ from: addDays(today, -30), to: addDays(today, 120) }));
  const [day, setDay] = useState(44);
  const [filter, setFilter] = useState({ kind: "", search: "", free: NONE });
  const [form, setForm] = useState(() => (request?.name ? { ...NONE, type: "reservation", start: today, end: addDays(today, 1), ...request } : null));
  const [undo, setUndo] = useState(null); // dernière modification : { text, back }
  const planning = useResource("/planning", { params: span, every: 60000 });
  const run = useAction();
  const toast = useToast();
  const [pending, setPending] = useState([]); // blocs déplacés, montrés à leur place en attendant le serveur

  const products = planning.data?.products;
  const entries = useMemo(() => {
    const list = planning.data?.data ?? [];
    return pending.length ? list.map((e) => pending.find((p) => p.id === e.id) ?? e) : list;
  }, [planning.data, pending]);
  const rows = useMemo(() => (products ? rowsOf(products, entries, filter) : []), [products, entries, filter]);
  const named = (e) => products?.find((p) => p.kind === e.kind && p.id === e.product)?.name ?? "";

  const { reload } = planning;
  const put = useCallback(async (entry, before) => {
    setPending((list) => [...list.filter((e) => e.id !== entry.id), entry]);
    const result = await run(() => api(`/planning/${entry.id}`, { method: "PUT", body: entry }));
    await reload();
    setPending((list) => list.filter((e) => e !== entry));
    if (result.ok && before) setUndo({ text: `${titleOf(entry)} : ${period(entry)}`, back: before });
    return result;
  }, [run, reload]);

  /** Fin d'un geste sur la frise. */
  const onDrop = useCallback((draft, original) => {
    if (conflict(entries, draft)) {
      const taken = conflict(entries, draft);
      toast(`Dates déjà prises : ${titleOf(taken)}, ${period(taken)}`, "error");
      return;
    }
    if (original) put(draft, original);
    else setForm({ type: "reservation", ...draft });
  }, [entries, put, toast]);

  const save = async (entry) => {
    const result = await run(() => api(entry.id ? `/planning/${entry.id}` : "/planning", { method: entry.id ? "PUT" : "POST", body: entry }), entry.id ? "Dates modifiées." : "Dates prises.");
    if (result.ok) await reload();
    return result;
  };
  const release = async (entry) => {
    const result = await run(() => api(`/planning/${entry.id}`, { method: "DELETE" }), "Dates libérées.");
    if (!result.ok) return;
    setForm(null);
    reload();
  };
  const setFree = (changes) => setFilter((f) => ({ ...f, free: { ...f.free, ...changes } }));
  const searching = Boolean(filter.free.start && filter.free.end);

  return (
    <>
      <PageHeader title="Planning" text={<><span className="pointer-coarse:hidden">Glissez sur une ligne pour prendre des dates. Déplacez un bloc pour changer ses dates ou son logement, tirez ses bords pour l'allonger.</span><span className="hidden pointer-coarse:inline">Touchez un jour libre pour prendre des dates, ou un bloc pour l'ouvrir.</span></>}>
        <Button icon={Plus} onClick={() => setForm({ type: "reservation", start: today, end: addDays(today, 1) })}>Ajouter</Button>
      </PageHeader>
      <Panel flush>
        <div className="flex flex-wrap items-end gap-2 border-b border-line p-3 sm:px-5">
          <Filter aria-label="Logements ou véhicules" placeholder="Tout" options={Object.entries(KINDS).map(([value, label]) => ({ value, label }))} value={filter.kind} onChange={(e) => setFilter({ ...filter, kind: e.target.value })} />
          <Input type="search" aria-label="Rechercher un bien" placeholder="Nom, quartier, plaque" value={filter.search} onChange={(e) => setFilter({ ...filter, search: e.target.value })} className="min-w-40 flex-1 sm:max-w-64" />
          <fieldset className="flex flex-wrap items-center gap-2">
            <legend className="sr-only">Biens libres entre deux dates</legend>
            <span className="flex items-center gap-1.5 font-semibold text-brand"><CalendarSearch className="size-4" aria-hidden="true" />Libres du</span>
            <Input type="date" aria-label="Libres du" className="w-auto" value={filter.free.start} onChange={(e) => setFree({ start: e.target.value, end: filter.free.end && filter.free.end > e.target.value ? filter.free.end : e.target.value && addDays(e.target.value, 1) })} />
            <span className="font-semibold text-brand">au</span>
            <Input type="date" aria-label="Libres au" className="w-auto" min={filter.free.start} value={filter.free.end} onChange={(e) => setFree({ end: e.target.value })} />
            {(filter.free.start || filter.free.end) && <button type="button" aria-label="Effacer les dates" onClick={() => setFree(NONE)} className="grid size-10 place-items-center rounded-lg text-muted hover:bg-surface"><X className="size-4" /></button>}
          </fieldset>
        </div>
        <div role="status">
          {searching && <p className="border-b border-line bg-surface px-4 py-2 font-medium sm:px-5">{rows.length} bien{rows.length > 1 ? "s" : ""} libre{rows.length > 1 ? "s" : ""} du {formatDay(filter.free.start)} au {formatDay(filter.free.end)}</p>}
          {undo && (
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-line bg-surface px-4 py-1.5 sm:px-5">
              <span className="font-medium">{undo.text}</span>
              <span className="flex gap-1"><Button small variant="ghost" icon={Undo2} onClick={() => { put(undo.back); setUndo(null); }}>Annuler ce changement</Button><button type="button" aria-label="Fermer" onClick={() => setUndo(null)} className="grid size-9 place-items-center rounded-lg text-muted hover:bg-white"><X className="size-4" /></button></span>
            </div>
          )}
        </div>
        <Resource {...planning} loading={false}>
          {products && <Timeline rows={rows} entries={entries} span={span} setSpan={setSpan} day={day} setDay={setDay} today={today} goTo={filter.free.start} onDrop={onDrop} onOpen={setForm} />}
        </Resource>
      </Panel>
      {form && products && <EntryForm initial={form} products={products} entries={entries} named={named} onSave={save} onRelease={release} onClose={() => { setForm(null); if (request) navigate("/planning", { replace: true, state: null }); }} />}
    </>
  );
}

function Timeline({ rows, entries, span, setSpan, day, setDay, today, goTo, onDrop, onOpen }) {
  const box = useRef(null);
  const anchor = useRef({ date: addDays(today, -2), smooth: false }); // jour à placer au bord gauche après un changement
  const [visible, setVisible] = useState(today);
  const [drag, setDrag] = useState(null); // { mode, entry, draft, bad }
  const gesture = useRef(null);
  const count = daysBetween(span.from, span.to);
  const days = useMemo(() => Array.from({ length: count }, (_, i) => addDays(span.from, i)), [span.from, count]);
  const months = useMemo(() => {
    const list = [];
    for (let m = span.from.slice(0, 7); `${m}-01` < span.to; m = addMonths(m, 1)) {
      const start = Math.max(0, daysBetween(span.from, `${m}-01`));
      list.push({ m, start, width: Math.min(count, daysBetween(span.from, `${addMonths(m, 1)}-01`)) - start });
    }
    return list;
  }, [span.from, span.to, count]);

  /** Montre un jour, en agrandissant la frise s'il est au-delà. */
  const show = useCallback((date, smooth = true) => {
    anchor.current = { date, smooth };
    setSpan((s) => {
      if (date >= addDays(s.from, 10) && date <= addDays(s.to, -40)) return { ...s };
      const from = addDays(date, -CHUNK) < s.from ? addDays(date, -CHUNK) : s.from;
      const to = addDays(date, 2 * CHUNK) > s.to ? addDays(date, 2 * CHUNK) : s.to;
      return daysBetween(from, to) > LIMIT ? { from: addDays(date, -CHUNK), to: addDays(date, 2 * CHUNK) } : { from, to };
    });
  }, [setSpan]);
  useLayoutEffect(() => {
    if (!anchor.current) return;
    const { date, smooth } = anchor.current;
    box.current.scrollTo({ left: daysBetween(span.from, date) * day, behavior: smooth ? "smooth" : "instant" });
    anchor.current = null;
  }, [span, day]);
  useEffect(() => { if (goTo) show(addDays(goTo, -2)); }, [goTo, show]);

  const leftDate = () => addDays(span.from, Math.floor(box.current.scrollLeft / day));
  const onScroll = () => {
    const el = box.current;
    setVisible(addDays(leftDate(), 3));
    if (anchor.current || gesture.current) return;
    const before = el.scrollLeft < 8 * day;
    const after = el.scrollLeft + el.clientWidth > el.scrollWidth - 8 * day;
    if (!before && !after) return;
    // On garde sous les yeux le même jour, au pixel près
    const exact = el.scrollLeft;
    setSpan((s) => {
      const next = before ? { from: addDays(s.from, -CHUNK), to: s.to } : { from: s.from, to: addDays(s.to, CHUNK) };
      if (daysBetween(next.from, next.to) > LIMIT) before ? (next.to = addDays(next.from, LIMIT)) : (next.from = addDays(next.to, -LIMIT));
      const shift = daysBetween(next.from, s.from) * day;
      if (shift) requestAnimationFrame(() => el.scrollTo({ left: exact + shift, behavior: "instant" }));
      return next;
    });
  };
  const zoom = (value) => {
    anchor.current = { date: leftDate(), smooth: false };
    setDay(value);
  };
  const page = (step) => show(addDays(leftDate(), step * Math.max(5, Math.floor((box.current.clientWidth - 176) / day) - 2)));

  /* ---------- Gestes (souris et stylet ; au doigt, la frise défile et un appui ouvre le formulaire) ---------- */
  const pointer = useRef("mouse"); // le dernier appui : souris, stylet ou doigt
  const dayAt = (x, track) => addDays(span.from, Math.floor((x - track.getBoundingClientRect().left) / day));
  const start = (e, mode, row, entry) => {
    pointer.current = e.pointerType;
    if (e.button !== 0 || e.pointerType === "touch") return;
    e.preventDefault();
    e.stopPropagation();
    const track = e.currentTarget.closest("[data-row]").querySelector("[data-track]");
    gesture.current = { mode, row, entry, track, x: e.clientX, left: box.current.scrollLeft, from: dayAt(e.clientX, track), last: e, moved: false };
    const follow = () => {
      const g = gesture.current;
      if (!g) return;
      // Près d'un bord, la frise avance toute seule
      const rect = box.current.getBoundingClientRect();
      const edge = g.last.clientX > rect.right - 48 ? 14 : g.last.clientX < rect.left + 224 ? -14 : 0;
      if (g.moved && edge) {
        box.current.scrollLeft += edge;
        update(g.last);
      }
      g.frame = requestAnimationFrame(follow);
    };
    gesture.current.frame = requestAnimationFrame(follow);
    window.addEventListener("pointermove", update);
    window.addEventListener("pointerup", finish);
    window.addEventListener("pointercancel", cancel);
    window.addEventListener("keydown", escape);
  };
  const rowsRef = useRef(rows);
  rowsRef.current = rows;
  const entriesRef = useRef(entries);
  entriesRef.current = entries;
  const draftRef = useRef(null);
  const update = (e) => {
    const g = gesture.current;
    if (!g) return;
    g.last = e;
    const distance = e.clientX - g.x + box.current.scrollLeft - g.left;
    if (!g.moved && Math.abs(distance) < 5 && !(g.mode === "move" && document.elementFromPoint(e.clientX, e.clientY)?.closest("[data-row]")?.dataset.row !== g.row.key)) return;
    g.moved = true;
    let draft;
    if (g.mode === "new") draft = range(g.row, g.from, dayAt(e.clientX, g.track));
    else {
      const key = g.mode === "move" && document.elementFromPoint(e.clientX, e.clientY)?.closest("[data-row]")?.dataset.row;
      const target = rowsRef.current.find((r) => r.key === key);
      draft = moved(g.entry, g.mode, Math.round(distance / day), target?.kind === g.entry.kind ? target : g.row);
    }
    draftRef.current = draft;
    setDrag({ mode: g.mode, id: g.entry?.id, draft, bad: Boolean(conflict(entriesRef.current, draft)) });
  };
  const stop = () => {
    const g = gesture.current;
    cancelAnimationFrame(g?.frame);
    window.removeEventListener("pointermove", update);
    window.removeEventListener("pointerup", finish);
    window.removeEventListener("pointercancel", cancel);
    window.removeEventListener("keydown", escape);
    gesture.current = null;
    setDrag(null);
    return g;
  };
  const cancel = () => { stop(); };
  const escape = (e) => { if (e.key === "Escape") stop(); };
  const finish = () => {
    const g = stop();
    if (!g) return;
    if (!g.moved) {
      if (g.entry) onOpen(g.entry);
      else onDrop(range(g.row, g.from, g.from));
      return;
    }
    const draft = draftRef.current;
    if (g.entry && draft.start === g.entry.start && draft.end === g.entry.end && draft.product === g.entry.product && draft.unit === g.entry.unit) return;
    onDrop(draft, g.entry);
  };
  // Les fonctions d'un geste doivent rester les mêmes entre deux rendus : on garde celles du premier
  const live = useRef({});
  live.current = {
    start,
    tap: (e, row) => {
      const date = dayAt(e.clientX, e.currentTarget);
      if (pointer.current === "touch") onDrop(range(row, date, date));
    },
    // Au clavier et au doigt ; à la souris, finish() a déjà ouvert le bloc
    open: (e, entry) => {
      if (e.detail === 0 || pointer.current === "touch") onOpen(entry);
    },
  };

  const width = count * day;
  const todayAt = daysBetween(span.from, today);
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-3 py-2 sm:px-5">
        <div className="flex items-center gap-1">
          <button type="button" aria-label="Reculer" onClick={() => page(-1)} className="grid size-10 place-items-center rounded-lg hover:bg-surface"><ChevronLeft className="size-5" /></button>
          <Button small variant="secondary" onClick={() => show(addDays(today, -2))}>Aujourd'hui</Button>
          <button type="button" aria-label="Avancer" onClick={() => page(1)} className="grid size-10 place-items-center rounded-lg hover:bg-surface"><ChevronRight className="size-5" /></button>
          <h2 aria-live="polite" className="ml-2 text-base capitalize">{formatMonth(visible.slice(0, 7))}</h2>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <ul className="hidden gap-3 text-xs text-muted lg:flex">{Object.entries(TYPES).map(([key, t]) => <li key={key} className="flex items-center gap-1.5"><span className={cx("size-3.5 rounded", t.color)} />{t.label}</li>)}</ul>
          <label className="flex items-center gap-2 text-[13px] font-semibold text-muted">Aller au<Input type="date" aria-label="Aller à une date" className="h-9 w-auto" value="" onChange={(e) => e.target.value && show(addDays(e.target.value, -2))} /></label>
          <div role="group" aria-label="Échelle" className="flex rounded-lg border border-line p-0.5">
            {ZOOMS.map((z) => <button key={z.value} type="button" aria-pressed={day === z.value} onClick={() => zoom(z.value)} className={cx("h-8 rounded-md px-2.5 text-[13px] font-semibold", day === z.value ? "bg-brand text-white" : "text-muted hover:text-brand")}>{z.label}</button>)}
          </div>
        </div>
      </div>
      <div ref={box} onScroll={onScroll} tabIndex={0} role="region" aria-label="Planning, défilable" className={cx("relative max-h-[max(24rem,calc(100dvh-19rem))] overflow-auto overscroll-x-contain [--col:7.5rem] sm:[--col:12rem]", drag && "cursor-grabbing select-none")}>
        <div className="relative" style={{ width: `calc(var(--col) + ${width}px)` }}>
          <div className="sticky top-0 z-[6] flex border-b border-line bg-white text-xs">
            <div className="sticky left-0 z-[1] w-(--col) shrink-0 border-r border-line bg-white" />
            <div className="relative h-13" style={{ width }}>
              {months.map(({ m, start: at, width: n }) => <div key={m} className="absolute top-0 h-6 border-l border-line" style={{ left: at * day, width: n * day }}><span className="sticky left-(--col) inline-block px-2 pt-1 font-semibold whitespace-nowrap text-brand capitalize">{formatMonth(m)}</span></div>)}
              <div className="absolute inset-x-0 bottom-0 flex h-7">
                {days.map((d) => (
                  <span key={d} style={{ width: day }} className={cx("flex shrink-0 items-center justify-center gap-1 tabular-nums", d === today ? "rounded-t-md bg-gold font-bold text-brand-deep" : isWeekend(d) ? "text-muted/80" : "text-ink")}>
                    {day >= 40 && <span className={cx("text-[11px]", d !== today && "text-muted")}>{weekday(d)}</span>}{(day >= 40 || d === today || d.endsWith("-01") || ["1", "6"].includes(d.at(-1))) && Number(d.slice(8))}
                  </span>
                ))}
              </div>
            </div>
          </div>
          <div className="relative">
            <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-(--col)" style={{ width, backgroundImage: "linear-gradient(90deg, var(--color-line) 1px, transparent 1px)", backgroundSize: `${day}px 100%` }}>
              {days.map((d, i) => isWeekend(d) && <span key={d} className="absolute inset-y-0 bg-surface/90" style={{ left: i * day + 1, width: day - 1 }} />)}
              <span className="absolute inset-y-0 bg-gold/15" style={{ left: todayAt * day, width: day }} />
            </div>
            {!rows.length && <div className="sticky left-0 w-[min(100%,calc(100vw-4rem))]"><Empty>Aucun bien ne correspond à cette recherche.</Empty></div>}
            {rows.map((row, i) => (
              <div key={row.key}>
                {row.kind !== rows[i - 1]?.kind && <h3 className="relative z-[3] border-b border-line bg-[#eef1f6] text-[13px]"><span className="sticky left-0 inline-block px-3 py-1.5 sm:px-5">{KINDS[row.kind]}</span></h3>}
                <Row row={row} entries={entries} origin={span.from} day={day} width={width} live={live} drag={drag && (drag.draft.kind === row.kind && drag.draft.product === row.product && drag.draft.unit === row.unit ? drag : entries.some((e) => e.id === drag.id && e.kind === row.kind && e.product === row.product && e.unit === row.unit) ? { id: drag.id } : null)} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}

const Row = memo(function Row({ row, entries, origin, day, width, live, drag }) {
  const mine = entries.filter((e) => e.kind === row.kind && e.product === row.product && e.unit === row.unit);
  const box = (e) => {
    const p = place(e, origin);
    return { left: p.left * day + 2, width: p.width * day - 4 };
  };
  return (
    <div data-row={row.key} className="flex h-13 border-b border-line">
      <div className="sticky left-0 z-[4] flex w-(--col) shrink-0 flex-col justify-center border-r border-line bg-white px-3 leading-tight sm:pl-5">
        <p className={cx("truncate font-semibold", row.item.off && "text-muted")} title={row.label}>{row.label}</p>
        <p className="truncate text-xs text-muted">{row.item.off ? "Masqué sur le site" : row.item.plate || row.item.area}</p>
      </div>
      <div data-track className="relative cursor-cell" style={{ width }} onPointerDown={(e) => live.current.start(e, "new", row)} onClick={(e) => live.current.tap(e, row)}>
        {mine.map((e) => {
          const info = `${TYPES[e.type].label}${e.name ? ` · ${e.name}` : ""} · ${formatDay(e.start)} au ${formatDay(e.end)}, ${length(e).text}${e.note ? ` · ${e.note}` : ""}`;
          return (
            <button
              key={e.id}
              type="button"
              title={info}
              aria-label={`${row.label}, ${info}`}
              onPointerDown={(ev) => live.current.start(ev, "move", row, e)}
              onClick={(ev) => { ev.stopPropagation(); live.current.open(ev, e); }}
              style={box(e)}
              className={cx("absolute top-2 z-[2] flex h-9 cursor-grab items-center overflow-clip rounded-md px-2.5 text-xs font-semibold transition-[box-shadow,opacity] hover:shadow-md", TYPES[e.type].color, drag?.id === e.id && "opacity-30")}
            >
              <span aria-hidden="true" onPointerDown={(ev) => live.current.start(ev, "start", row, e)} className="absolute inset-y-0 left-0 w-2 cursor-ew-resize" />
              <span className="sticky left-[calc(var(--col)+0.625rem)] min-w-0 truncate">{titleOf(e)}</span>
              <span aria-hidden="true" onPointerDown={(ev) => live.current.start(ev, "end", row, e)} className="absolute inset-y-0 right-0 w-2 cursor-ew-resize" />
            </button>
          );
        })}
        {drag?.draft && (
          <div className={cx("pointer-events-none absolute top-2 z-[3] flex h-9 items-center rounded-md px-2.5 text-xs font-semibold shadow-lg ring-2", drag.bad ? "bg-bad text-white ring-bad" : "bg-gold text-brand-deep ring-gold-dark")} style={box(drag.draft)}>
            <span className="rounded-md bg-inherit pr-2 whitespace-nowrap">{drag.bad ? "Déjà pris" : `${period(drag.draft)} · ${length(drag.draft).text}`}</span>
          </div>
        )}
      </div>
    </div>
  );
});

function EntryForm({ initial, products, entries, named, onSave, onRelease, onClose }) {
  const f = useForm({ kind: "", product: "", unit: 1, name: "", phone: "", reference: "", note: "", ...initial });
  const [releasing, setReleasing] = useState(false);
  const v = f.values;
  const product = products.find((p) => p.kind === v.kind && p.id === v.product);
  const lodging = v.kind === "logements";
  const ready = product && v.start && v.end && (lodging ? v.end > v.start : v.end >= v.start);
  const taken = ready && conflict(entries, v);
  const size = ready && length(v);
  const pick = (value) => {
    const [kind, id] = value.split(":");
    f.setAll({ ...v, kind, product: id ?? "", unit: 1 });
  };
  return (
    <FormModal
      title={v.id ? `${titleOf(initial)}, ${named(initial)}` : "Prendre des dates"}
      action={v.id ? "Enregistrer" : "Prendre ces dates"}
      onClose={onClose}
      onSubmit={() => onSave({ ...v, name: v.name || null })}
      aside={v.id && (releasing ? <Button variant="danger" onClick={() => onRelease(v)}>Confirmer : libérer</Button> : <Button variant="quietDanger" onClick={() => setReleasing(true)}>Libérer les dates</Button>)}
    >
      <div role="group" aria-label="Type" className="flex flex-wrap gap-2 sm:col-span-2">
        {Object.entries(TYPES).map(([key, t]) => <button key={key} type="button" aria-pressed={v.type === key} onClick={() => f.set("type", key)} className={cx("h-10 flex-1 rounded-lg px-3 font-semibold", v.type === key ? "bg-brand text-white" : "border border-[#c5cad4] hover:bg-brand-soft")}>{t.label}</button>)}
      </div>
      <Field label="Logement ou véhicule" wide={!(product?.units > 1)}>
        <select className="control pr-8" value={v.product ? `${v.kind}:${v.product}` : ""} onChange={(e) => pick(e.target.value)}>
          <option value="">Choisir</option>
          {Object.entries(KINDS).map(([kind, label]) => <optgroup key={kind} label={label}>{products.filter((p) => p.kind === kind).map((p) => <option key={p.id} value={`${kind}:${p.id}`}>{p.name}{p.plate ? ` · ${p.plate}` : ""}</option>)}</optgroup>)}
        </select>
      </Field>
      {product?.units > 1 && <Field label="Exemplaire"><select className="control pr-8" value={v.unit} onChange={(e) => f.set("unit", Number(e.target.value))}>{Array.from({ length: product.units }, (_, i) => <option key={i} value={i + 1}>N° {i + 1}</option>)}</select></Field>}
      <Field label={lodging ? "Arrivée" : "Du"}><Input type="date" value={v.start} onChange={(e) => f.setAll({ ...v, start: e.target.value, end: v.end > e.target.value ? v.end : e.target.value && addDays(e.target.value, 1) })} /></Field>
      <Field label={lodging ? "Départ" : "Au"} hint={lodging ? "Libre dès ce jour pour une autre arrivée." : v.kind ? "Ce jour compte encore." : undefined}><Input type="date" min={v.start} {...f.bind("end")} /></Field>
      {ready && <p className={cx("rounded-lg px-3 py-2.5 font-medium sm:col-span-2", taken ? "bg-bad-soft text-bad" : "bg-surface")}>{taken ? `Déjà pris : ${titleOf(taken)}, ${period(taken)}` : `Libre. ${size.text}${product.price && v.type !== "indisponible" ? `, ${fcfa(size.n * product.price)} au prix affiché sur le site` : ""}.`}</p>}
      <Field label={v.type === "indisponible" ? "Motif" : "Client"}><Input placeholder={v.type === "indisponible" ? "Ex. Entretien" : undefined} {...f.bind("name")} value={v.name ?? ""} /></Field>
      {v.type !== "indisponible" && <Field label="Téléphone"><Input type="tel" {...f.bind("phone")} value={v.phone ?? ""} /></Field>}
      {v.type !== "indisponible" && <Field label="Demande reçue (facultatif)"><Input placeholder="Ex. HM-2027-0001" {...f.bind("reference")} value={v.reference ?? ""} /></Field>}
      <Field label="Note (facultatif)" wide><Textarea rows={2} {...f.bind("note")} value={v.note ?? ""} /></Field>
      {v.id && (
        <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted sm:col-span-2">
          {v.by && <span>Saisi par {v.by}</span>}
          {v.phone && <a href={`tel:${v.phone.replace(/\s/g, "")}`} className="inline-flex items-center gap-1.5 font-semibold text-brand hover:underline"><Phone className="size-3.5" aria-hidden="true" />Appeler</a>}
        </p>
      )}
    </FormModal>
  );
}
