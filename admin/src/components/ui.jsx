import { ArrowLeft, ChevronLeft, ChevronRight, Search, X } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { Link } from "react-router";
import { fcfa, formatStamp } from "~/lib/format";

export const cx = (...parts) => parts.filter(Boolean).join(" ");

/* ---------- Boutons et repères ---------- */

const VARIANTS = {
  primary: "bg-brand text-white hover:bg-brand-dark",
  secondary: "border border-[#c5cad4] bg-white text-brand hover:bg-brand-soft",
  ghost: "text-brand hover:bg-brand-soft",
  danger: "bg-bad text-white hover:bg-[#86211a]",
  quietDanger: "text-bad hover:bg-bad-soft",
  gold: "bg-gold text-brand-deep hover:bg-[#e0be4d]",
  onDark: "text-white hover:bg-white/10",
};
export function Button({ variant = "primary", small, icon: Icon, to, className, children, ...props }) {
  const classes = cx(
    "inline-flex shrink-0 items-center justify-center gap-2 rounded-lg font-semibold whitespace-nowrap transition-colors disabled:opacity-50",
    small ? "h-9 px-3 text-[13px]" : "h-11 px-4",
    VARIANTS[variant],
    className,
  );
  const content = <>{Icon && <Icon className="size-4" aria-hidden="true" />}{children}</>;
  return to ? <Link to={to} className={classes} {...props}>{content}</Link> : <button type="button" className={classes} {...props}>{content}</button>;
}

const TONES = {
  gold: "bg-gold-soft text-gold-dark",
  blue: "bg-brand-soft text-brand",
  green: "bg-ok-soft text-ok",
  red: "bg-bad-soft text-bad",
  gray: "bg-[#eceef2] text-[#4a5060]",
};
export const Badge = ({ tone = "gray", label }) => (
  <span className={cx("inline-flex items-center rounded-md px-2 py-0.5 text-xs font-semibold whitespace-nowrap", TONES[tone])}>{label}</span>
);

/** Bloc ou écran pas encore relié au serveur. */
export const DemoBadge = () => <span className="rounded-md bg-gold-soft px-2 py-1 text-xs font-semibold whitespace-nowrap text-gold-dark">Données de démonstration</span>;

/* ---------- Mise en page ---------- */

export function PageHeader({ title, text, back, badge, children }) {
  useEffect(() => {
    document.title = `${title} · Hope Multiservices`;
  }, [title]);
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
      <div className="min-w-0">
        {back && (
          <Link to={back.to} className="mb-2 inline-flex items-center gap-1.5 font-medium text-muted hover:text-brand">
            <ArrowLeft className="size-4" aria-hidden="true" />{back.label}
          </Link>
        )}
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl tracking-tight">{title}</h1>
          {badge && <Badge {...badge} />}
        </div>
        {text && <p className="mt-1 max-w-2xl text-muted">{text}</p>}
      </div>
      {children && <div className="flex flex-wrap gap-2">{children}</div>}
    </header>
  );
}

export function Panel({ title, action, children, flush, className }) {
  return (
    <section className={cx("rounded-xl border border-line bg-white", className)}>
      {title && (
        <div className="flex min-h-14 flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-2.5 sm:px-5">
          <h2 className="text-[15px]">{title}</h2>
          {action}
        </div>
      )}
      <div className={flush ? "" : "p-4 sm:p-5"}>{children}</div>
    </section>
  );
}

/** Colonne principale et colonne latérale des fiches. */
export const Split = ({ main, side }) => (
  <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_22rem]">
    <div className="grid min-w-0 gap-5">{main}</div>
    <div className="grid min-w-0 gap-5">{side}</div>
  </div>
);

export function Tabs({ value, onChange, items, label }) {
  return (
    <div role="group" aria-label={label} className="mb-4 flex gap-1 overflow-x-auto border-b border-line">
      {items.map((item) => (
        <button
          key={item.value}
          type="button"
          aria-pressed={value === item.value}
          onClick={() => onChange(item.value)}
          className={cx("-mb-px flex h-11 shrink-0 items-center gap-2 border-b-2 px-3 font-semibold outline-offset-[-2px]", value === item.value ? "border-gold text-brand" : "border-transparent text-muted hover:text-brand")}
        >
          {item.label}
          {item.count !== undefined && <span className="rounded bg-white px-1.5 text-xs text-muted tabular-nums">{item.count}</span>}
        </button>
      ))}
    </div>
  );
}

export const Facts = ({ items }) => (
  <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
    {items.filter(Boolean).map(([label, value]) => (
      <div key={label} className="min-w-0">
        <dt className="text-xs text-muted">{label}</dt>
        <dd className="mt-0.5 font-medium break-words">{value || "—"}</dd>
      </div>
    ))}
  </dl>
);

export const Loading = () => <p role="status" className="px-4 py-10 text-center text-muted">Chargement…</p>;

/** Page courte : accès refusé, élément introuvable. */
export const Message = ({ title, text }) => (
  <>
    <PageHeader title={title} text={text} />
    <Button to="/" variant="secondary">Retour à l'accueil</Button>
  </>
);

/** Affiche children une fois les données lues (hooks/useResource) ; sinon le chargement ou l'erreur. */
export function Resource({ data, error, loading, reload, children }) {
  if (error && !data) {
    return (
      <div className="grid justify-items-center gap-3 px-4 py-10 text-center">
        <p className="text-bad">{error.message}</p>
        <Button small variant="secondary" onClick={reload}>Réessayer</Button>
      </div>
    );
  }
  if (!data) return <Loading />;
  return <div aria-busy={loading} className={cx("transition-opacity", loading && "opacity-60")}>{children}</div>;
}

export const Empty = ({ children }) => <p className="px-4 py-10 text-center text-muted">{children}</p>;

export const Timeline = ({ items }) => (
  <ol className="grid gap-4">
    {[...items].sort((a, b) => b.at.localeCompare(a.at)).map((h, i) => (
      <li key={i} className="border-l-2 border-line pl-3">
        <p className="font-medium">{h.text}</p>
        <p className="text-xs text-muted">{h.by} · {formatStamp(h.at)}</p>
      </li>
    ))}
  </ol>
);

/** Notes internes : liste et ajout. onAdd(texte) renvoie { ok }, tout de suite ou après la réponse du serveur. */
export function Notes({ notes, onAdd, label = "Ajouter une note" }) {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    setBusy(true);
    if ((await onAdd(text.trim())).ok) setText("");
    setBusy(false);
  };
  return (
    <div className="grid gap-4">
      {notes.map((n, i) => (
        <div key={i} className="rounded-lg bg-surface p-3">
          <p className="whitespace-pre-line">{n.text}</p>
          <p className="mt-1 text-xs text-muted">{n.by} · {formatStamp(n.at)}</p>
        </div>
      ))}
      <form className="grid gap-2" onSubmit={submit}>
        <Textarea aria-label={label} placeholder={label} rows={2} value={text} onChange={(e) => setText(e.target.value)} />
        <Button type="submit" variant="secondary" small className="justify-self-start" disabled={busy || !text.trim()}>Enregistrer la note</Button>
      </form>
    </div>
  );
}

export const PriceLines = ({ price }) => (
  <dl className="grid gap-2 tabular-nums">
    {price.lines.map((l) => (
      <div key={l.label} className="flex justify-between gap-4"><dt className="text-muted">{l.label}</dt><dd>{fcfa(l.amount)}</dd></div>
    ))}
    <div className="flex justify-between gap-4 border-t border-line pt-2 text-base font-bold text-brand"><dt>Total</dt><dd>{fcfa(price.total)}</dd></div>
    <div className="flex justify-between gap-4"><dt className="text-muted">Acompte</dt><dd>{fcfa(price.deposit)}</dd></div>
    <div className="flex justify-between gap-4"><dt className="text-muted">Solde</dt><dd>{fcfa(price.balance)}</dd></div>
    <div className="flex justify-between gap-4"><dt className="text-muted">Caution, en plus</dt><dd>{price.caution ? fcfa(price.caution) : "Aucune"}</dd></div>
  </dl>
);

/* ---------- Champs ---------- */

export function Field({ label, hint, wide, children }) {
  return (
    <label className={cx("grid content-start gap-1.5", wide && "sm:col-span-2")}>
      <span className="font-semibold">{label}</span>
      {children}
      {hint && <span className="text-xs text-muted">{hint}</span>}
    </label>
  );
}
export const Input = ({ className, ...props }) => <input className={cx("control", className)} {...props} />;
export const Textarea = ({ className, ...props }) => <textarea className={cx("control h-auto min-h-20 py-2.5 leading-relaxed", className)} {...props} />;
export const Select = ({ options, placeholder, className, ...props }) => (
  <select className={cx("control pr-8", className)} {...props}>
    {placeholder !== undefined && <option value="">{placeholder}</option>}
    {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
  </select>
);
/** Hauteur du texte saisi. */
export const GrowingTextarea = (props) => <Textarea rows={2} className="field-sizing-content" {...props} />;
/** Nombre entier (FCFA, personnes…). onValue reçoit un nombre, ou NaN si le champ est vide. */
export const NumberInput = ({ value, onValue, ...props }) => (
  <Input type="number" inputMode="numeric" min="0" value={value == null || Number.isNaN(value) ? "" : value} onChange={(e) => onValue(e.target.valueAsNumber)} {...props} />
);
export const Check = ({ label, className, ...props }) => (
  <label className={cx("flex min-h-11 items-center gap-2.5 font-medium", className)}>
    <input type="checkbox" className="size-5 shrink-0 accent-brand" {...props} />{label}
  </label>
);
export function Switch({ checked, onChange, label, hideLabel }) {
  return (
    <button type="button" role="switch" aria-checked={checked} aria-label={label} onClick={() => onChange(!checked)} className="inline-flex min-h-9 items-center gap-2.5 font-medium">
      <span className={cx("relative h-6 w-10 shrink-0 rounded-full transition-colors", checked ? "bg-ok" : "bg-[#9aa1af]")}>
        <span className={cx("absolute top-0.5 left-0.5 size-5 rounded-full bg-white transition-transform", checked && "translate-x-4")} />
      </span>
      {!hideLabel && label}
    </button>
  );
}

/** État d'un formulaire : const f = useForm({…}) ; <Input {...f.bind("name")} /> */
export function useForm(initial) {
  const [values, setValues] = useState(initial);
  const set = (key, value) => setValues((v) => ({ ...v, [key]: value }));
  return {
    values,
    set,
    setAll: setValues,
    bind: (key) => ({ value: values[key], onChange: (e) => set(key, e.target.value) }),
    number: (key) => ({ value: values[key], onValue: (v) => set(key, v) }),
    check: (key) => ({ checked: values[key], onChange: (e) => set(key, e.target.checked) }),
  };
}

/* ---------- Fenêtres ---------- */

export function Modal({ title, onClose, children, size = "md" }) {
  const ref = useRef(null);
  const id = useId();
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog.open) dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-labelledby={id}
      onCancel={(e) => { e.preventDefault(); onClose(); }}
      className={cx("m-auto max-h-[calc(100dvh-1.5rem)] w-[calc(100vw-1.5rem)] overflow-y-auto rounded-2xl bg-white p-5 text-ink shadow-2xl sm:p-6", { sm: "max-w-md", md: "max-w-xl", lg: "max-w-3xl" }[size])}
    >
      <div className="mb-4 flex items-start justify-between gap-4">
        <h2 id={id} className="text-lg">{title}</h2>
        <button type="button" onClick={onClose} aria-label="Fermer" className="no-print -mt-2 -mr-2 grid size-11 shrink-0 place-items-center rounded-lg text-muted hover:bg-surface"><X className="size-5" /></button>
      </div>
      {children}
    </dialog>
  );
}

/** Fenêtre avec formulaire. onSubmit renvoie { ok, error } : elle se ferme si l'action réussit. aside : autre bouton, à gauche. */
export function FormModal({ title, onClose, onSubmit, action = "Enregistrer", danger, size, aside, children }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <Modal title={title} onClose={onClose} size={size}>
      <form
        noValidate
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          const result = await onSubmit();
          setBusy(false);
          if (result?.ok) onClose();
          else setError(result?.error ?? "");
        }}
      >
        <div className="grid gap-4 sm:grid-cols-2">{children}</div>
        {error && <p role="alert" className="mt-4 rounded-lg bg-bad-soft px-3 py-2.5 font-medium text-bad">{error}</p>}
        <div className="mt-6 flex flex-wrap justify-end gap-2">
          {aside && <span className="mr-auto">{aside}</span>}
          <Button variant="secondary" onClick={onClose}>Annuler</Button>
          <Button type="submit" disabled={busy} variant={danger ? "danger" : "primary"}>{action}</Button>
        </div>
      </form>
    </Modal>
  );
}

/* ---------- Listes ---------- */

export function Filters({ search, onSearch, placeholder = "Rechercher", children }) {
  return (
    <div className="flex flex-wrap gap-2 border-b border-line p-3 sm:px-5">
      {onSearch && (
        <div className="relative min-w-48 flex-1 basis-56">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" aria-hidden="true" />
          <Input type="search" aria-label={placeholder} placeholder={placeholder} value={search} onChange={(e) => onSearch(e.target.value)} className="pl-9" />
        </div>
      )}
      {children}
    </div>
  );
}
export const Filter = (props) => <Select className="w-auto min-w-36 flex-1 sm:flex-none" {...props} />;

const PAGE = 12;
/**
 * Tableau sur grand écran, cartes sur téléphone.
 * columns : [{ label, render(ligne), align?: "right", actions?: true }] ; la première colonne sert de titre aux cartes.
 * Pages : découpées ici (size lignes), ou par le serveur si meta et onPage sont donnés.
 */
export function DataTable({ columns, rows, empty = "Aucun résultat.", rowKey = (r) => r.id, size: rowsPerPage = PAGE, meta, onPage }) {
  const [page, setPage] = useState(0);
  const { total, per_page: size, last_page: pages } = meta ?? { total: rows.length, per_page: rowsPerPage, last_page: Math.max(1, Math.ceil(rows.length / rowsPerPage)) };
  const at = meta ? meta.current_page - 1 : Math.min(page, pages - 1);
  const visible = meta ? rows : rows.slice(at * size, (at + 1) * size);
  const go = meta ? (n) => onPage(n + 1) : setPage;
  if (!rows.length) return <Empty>{empty}</Empty>;
  const [first, ...rest] = columns;
  return (
    <>
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-line bg-surface text-xs text-muted">
              {columns.map((c) => <th key={c.label} scope="col" className={cx("px-3 py-2.5 font-semibold first:pl-5 last:pr-5", c.align === "right" && "text-right")}>{c.actions ? <span className="sr-only">{c.label}</span> : c.label}</th>)}
            </tr>
          </thead>
          <tbody>
            {visible.map((r) => (
              <tr key={rowKey(r)} className="border-b border-line last:border-0 hover:bg-surface/70">
                {columns.map((c) => (
                  <td key={c.label} className={cx("px-3 py-3 align-middle first:pl-5 last:pr-5", c.align === "right" && "text-right whitespace-nowrap tabular-nums")}>
                    {c.actions ? <div className="flex justify-end gap-1">{c.render(r)}</div> : c.render(r)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ul className="divide-y divide-line md:hidden">
        {visible.map((r) => (
          <li key={rowKey(r)} className="grid gap-2 p-4">
            <div>{first.render(r)}</div>
            <dl className="grid gap-1.5">
              {rest.filter((c) => !c.actions).map((c) => (
                <div key={c.label} className="flex items-center justify-between gap-4"><dt className="text-xs text-muted">{c.label}</dt><dd className="min-w-0 text-right">{c.render(r)}</dd></div>
              ))}
            </dl>
            {rest.filter((c) => c.actions).map((c) => <div key={c.label} className="flex flex-wrap gap-2">{c.render(r)}</div>)}
          </li>
        ))}
      </ul>
      {pages > 1 && (
        <nav aria-label="Pages" className="flex items-center justify-end gap-3 border-t border-line px-4 py-2">
          <span className="text-muted tabular-nums">{at * size + 1} à {Math.min(total, (at + 1) * size)} sur {total}</span>
          <button type="button" aria-label="Page précédente" disabled={!at} onClick={() => go(at - 1)} className="grid size-10 place-items-center rounded-lg hover:bg-surface disabled:opacity-40"><ChevronLeft className="size-4" /></button>
          <button type="button" aria-label="Page suivante" disabled={at === pages - 1} onClick={() => go(at + 1)} className="grid size-10 place-items-center rounded-lg hover:bg-surface disabled:opacity-40"><ChevronRight className="size-4" /></button>
        </nav>
      )}
    </>
  );
}

/** Lien principal d'une ligne, avec une précision en dessous. */
export const Cell = ({ to, title, sub }) => (
  <div className="min-w-0">
    {to ? <Link to={to} className="font-semibold text-brand hover:underline">{title}</Link> : <span className="font-semibold">{title}</span>}
    {sub && <p className="text-xs text-muted">{sub}</p>}
  </div>
);
