import { Banknote, Briefcase, Building2, CalendarCheck, CalendarDays, Car, ChevronDown, Compass, Download, FileText, Handshake, House, Inbox, LogOut, Megaphone, Menu, Repeat, RotateCcw, Search, Settings, Tags, Undo2, Users, X } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router";
import logo from "~/assets/logo-hope-multiservices-blanc.svg";
import { digits, fold, formatDayShort, initials } from "~/lib/format";
import { ROLES } from "~/lib/rules";
import { useTodo } from "~/lib/useTodo";
import { useResource } from "~/hooks/useResource";
import { useStore } from "~/store/StoreProvider";
import { DEMO_SCREENS } from "~/store/server";
import { useSession } from "./SessionProvider";
import { DemoBadge, cx } from "./ui";

const NAV = [
  { items: [{ to: "/", label: "Accueil", icon: House, right: "home" }] },
  { title: "Activité", items: [
    { to: "/demandes", label: "Demandes", icon: Inbox, right: "requests.edit", todo: "requests" },
    { to: "/reservations", label: "Réservations", icon: CalendarCheck, right: "bookings.edit", todo: "bookings" },
    { to: "/planning", label: "Planning", icon: CalendarDays, right: "planning.edit" },
    { to: "/clients", label: "Clients", icon: Users, right: "customers.edit" },
    { to: "/abonnements", label: "Abonnements", icon: Repeat, right: "subscriptions.edit" },
  ] },
  { title: "Argent", items: [
    { to: "/paiements", label: "Paiements", icon: Banknote, right: "payments.view", todo: "payments" },
    { to: "/remboursements", label: "Remboursements", icon: Undo2, right: "refunds.view", todo: "refunds" },
    { to: "/partenaires", label: "Partenaires", icon: Handshake, right: "partners.view" },
  ] },
  { title: "Catalogue et site", items: [
    { to: "/logements", label: "Logements", icon: Building2, right: "listings.edit" },
    { to: "/vehicules", label: "Véhicules", icon: Car, right: "vehicles.edit" },
    { to: "/tarifs", label: "Tarifs", icon: Tags, right: "pricing.edit" },
    { to: "/contenus", label: "Contenus du site", icon: FileText, right: "content.edit" },
    { to: "/tourisme", label: "Page Tourisme", icon: Compass, right: "content.edit" },
    { to: "/pop-up", label: "Pop-up du site", icon: Megaphone, right: "content.edit" },
  ] },
  { title: "Gestion", items: [
    { to: "/recrutement", label: "Recrutement", icon: Briefcase, right: "jobs.edit", todo: "applications" },
    { to: "/exports", label: "Exports", icon: Download, right: "exports.view" },
    { to: "/administration", label: "Administration", icon: Settings, right: "admin.edit" },
  ] },
];

function Navigation({ requests, onNavigate }) {
  const { can } = useStore();
  const todo = useTodo();
  const count = (key) => (key === "requests" ? requests : todo[key]?.length) ?? 0;
  return (
    <nav aria-label="Menu principal" className="grid gap-5 px-3 pb-6">
      {NAV.map((group, i) => {
        const items = group.items.filter((item) => can(item.right));
        if (!items.length) return null;
        return (
          <div key={i}>
            {group.title && <p className="mb-1 px-3 text-xs text-white/65">{group.title}</p>}
            <ul className="grid gap-0.5">
              {items.map(({ to, label, icon: Icon, todo: key }) => (
                <li key={to}>
                  <NavLink to={to} end={to === "/"} onClick={onNavigate} className={({ isActive }) => cx("flex h-10 items-center gap-3 rounded-lg px-3 font-medium transition-colors focus-visible:outline-white", isActive ? "bg-white text-brand" : "text-white/85 hover:bg-white/10 hover:text-white")}>
                    <Icon className="size-[18px] shrink-0" aria-hidden="true" />
                    <span className="flex-1">{label}</span>
                    {count(key) > 0 && <span className="rounded bg-gold px-1.5 text-xs font-bold text-brand-deep tabular-nums">{count(key)}<span className="sr-only"> à traiter</span></span>}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </nav>
  );
}

/** Recherche globale : client, téléphone, référence de réservation. */
function GlobalSearch() {
  const { db } = useStore();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const id = useId();
  const q = fold(query.trim());
  const phone = digits(query);
  const results = q.length < 2 ? [] : [
    ...db.bookings.filter((b) => fold(b.ref).includes(q)).map((b) => ({ to: `/reservations/${b.id}`, title: b.ref, sub: `Réservation · ${db.customers.find((c) => c.id === b.customerId).name} · ${formatDayShort(b.from)}` })),
    ...db.customers.filter((c) => fold(`${c.name} ${c.company}`).includes(q) || (phone.length > 3 && digits(c.phone).includes(phone))).map((c) => ({ to: `/clients/${c.id}`, title: c.name, sub: `Client · ${c.phone}` })),
  ].slice(0, 8);
  const go = (r) => { setQuery(""); navigate(r.to); };
  const open = q.length >= 2;
  return (
    <div className="relative w-full max-w-md" onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setQuery(""); }}>
      <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" aria-hidden="true" />
      <input
        role="combobox" aria-expanded={open} aria-controls={id} aria-activedescendant={results[active] ? `${id}-${active}` : undefined} aria-label="Rechercher un client, un téléphone ou une réservation"
        placeholder="Client, téléphone, réservation" autoComplete="off" value={query} className="control bg-surface pl-9"
        onChange={(e) => { setQuery(e.target.value); setActive(0); }}
        onKeyDown={(e) => {
          if (e.key === "Escape") setQuery("");
          if (e.key === "Enter" && results[active]) go(results[active]);
          if (["ArrowDown", "ArrowUp"].includes(e.key) && results.length) {
            e.preventDefault();
            setActive((active + (e.key === "ArrowDown" ? 1 : results.length - 1)) % results.length);
          }
        }}
      />
      {open && (
        <ul id={id} role="listbox" aria-label="Résultats" className="absolute inset-x-0 top-full z-30 mt-1.5 overflow-hidden rounded-xl border border-line bg-white p-1.5 shadow-xl">
          {results.length ? results.map((r, i) => (
            <li key={r.to} id={`${id}-${i}`} role="option" aria-selected={i === active} onMouseDown={(e) => { e.preventDefault(); go(r); }} onMouseEnter={() => setActive(i)} className={cx("cursor-pointer rounded-lg px-3 py-2", i === active && "bg-brand-soft")}>
              <p className="font-semibold text-brand">{r.title}</p><p className="text-xs text-muted">{r.sub}</p>
            </li>
          )) : <li className="px-3 py-3 text-muted">Aucun client ni réservation trouvés.</li>}
        </ul>
      )}
    </div>
  );
}

function UserMenu() {
  const { user, logout } = useSession();
  const { reset } = useStore();
  const item = "flex h-10 w-full items-center gap-2.5 rounded-lg px-3 text-left font-medium hover:bg-brand-soft";
  const ref = useRef(null);
  const location = useLocation();
  useEffect(() => { ref.current.open = false; }, [location]);
  return (
    <details ref={ref} className="relative" onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) e.currentTarget.open = false; }}>
      <summary className="flex h-11 list-none items-center gap-2.5 rounded-lg px-1.5 hover:bg-surface [&::-webkit-details-marker]:hidden">
        <span className="grid size-9 place-items-center rounded-lg bg-brand text-xs font-bold text-white" aria-hidden="true">{initials(user.name)}</span>
        <span className="hidden text-left leading-tight lg:block"><span className="block font-semibold">{user.name}</span><span className="block text-xs text-muted">{ROLES[user.role]}</span></span>
        <ChevronDown className="size-4 text-muted" aria-hidden="true" /><span className="sr-only">Ouvrir le menu du compte</span>
      </summary>
      <div tabIndex={-1} className="absolute top-full right-0 z-30 mt-1.5 w-64 rounded-xl border border-line bg-white p-1.5 shadow-xl">
        <p className="border-b border-line px-3 pt-2 pb-2.5"><span className="block font-semibold lg:hidden">{user.name}</span><span className="block text-xs break-all text-muted">{user.email}</span></p>
        <button type="button" className={cx(item, "mt-1.5")} onClick={() => { reset(); ref.current.open = false; }}><RotateCcw className="size-4" aria-hidden="true" />Réinitialiser la démo</button>
        <button type="button" className={item} onClick={logout}><LogOut className="size-4" aria-hidden="true" />Se déconnecter</button>
      </div>
    </details>
  );
}

export function Layout() {
  const { can } = useStore();
  // Demandes nouvelles, relues chaque minute sans recharger la page
  const dashboard = useResource("/dashboard", { every: 60000 });
  const requests = dashboard.data?.requests.total;
  const drawer = useRef(null);
  const main = useRef(null);
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  const close = () => drawer.current.close();
  return (
    <div className="lg:pl-60">
      <a href="#contenu" onClick={(e) => { e.preventDefault(); main.current.focus(); }} className="sr-only z-50 rounded-lg bg-white p-3 font-semibold focus:not-sr-only focus:fixed focus:top-2 focus:left-2">Aller au contenu</a>
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-60 overflow-y-auto bg-brand-deep [scrollbar-color:rgb(255_255_255/0.25)_transparent] lg:block">
        <img src={logo} alt="Hope Multiservices" className="mx-6 my-6 w-36" />
        <Navigation requests={requests} />
      </aside>
      <dialog ref={drawer} aria-label="Menu" onClick={(e) => e.target === drawer.current && close()} className="m-0 h-dvh max-h-none w-72 max-w-[85vw] overflow-y-auto bg-brand-deep text-white lg:hidden">
        <div className="flex items-center justify-between py-4 pr-3 pl-6">
          <img src={logo} alt="Hope Multiservices" className="w-32" />
          <button type="button" aria-label="Fermer le menu" onClick={close} className="grid size-11 place-items-center rounded-lg hover:bg-white/10"><X className="size-5" /></button>
        </div>
        <Navigation requests={requests} onNavigate={close} />
      </dialog>
      <header className="sticky top-0 z-10 flex h-16 items-center gap-3 border-b border-line bg-white px-3 sm:px-6">
        <button type="button" aria-label="Ouvrir le menu" onClick={() => drawer.current.showModal()} className="grid size-11 shrink-0 place-items-center rounded-lg text-brand hover:bg-surface lg:hidden"><Menu className="size-6" /></button>
        <div className="flex flex-1">{can("customers.edit") && <GlobalSearch />}</div>
        {DEMO_SCREENS.some((path) => pathname.startsWith(path)) && <DemoBadge />}
        <UserMenu />
      </header>
      <main ref={main} id="contenu" tabIndex={-1} className="mx-auto max-w-[1360px] px-4 py-6 outline-none sm:px-6 sm:py-8"><Outlet context={dashboard} /></main>
    </div>
  );
}
