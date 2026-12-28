import { Fragment, useEffect, useState } from "react";
import { ArrowRight, ArrowUpRight, CalendarDays, Check, Clock, Compass, MapPin, Music, Sparkles, Sun } from "lucide-react";
import { Link } from "react-router";

import wavigoLogo from "~/assets/brand/wavigo-logo.png";
import { WhatsAppIcon } from "~/components/icons/WhatsAppIcon";
import { Img } from "~/components/ui/Img";
import { iconFor } from "~/components/ui/icons";
import { FaqList, scrollToId } from "~/components/ui/Page";
import { fcfaWithEuro } from "~/config/pricing";
import { site } from "~/config/site";
import { BUILD_TIME, eventEnd, eventsInOrder, eventStart, eventStatus, tourismView, visibleSections } from "~/config/tourism";
import { tourismContent } from "~/content/tourism";
import { ARENA_PHOTOS, formatHours, programLabels, PROGRAM_DAYS, VIP_SHOP } from "~/content/vodunProgram";
import { OFFICIAL_SITE, SERVICE_STYLE, vodunDaysContent, vodunImages, WAVIGO_VODUN } from "~/content/vodunDays";
import { tr, useContent } from "~/hooks/useContent";
import { useLocale } from "~/hooks/useLocale";
import { cx } from "~/lib/cx";
import { greeting } from "~/lib/forms";
import { localePath, whatsappUrl } from "~/lib/links";

/*
  Page Tourisme (/tourisme), gérée depuis le tableau de bord (Contenus, Tourisme).
  Habillage selon la date et les réglages (config/tourism.js) : un événement à la une, avec son bandeau, ses couleurs,
  ses temps forts et son programme, sinon le bandeau « Vacances d'été » ou « Le Bénin toute l'année ».
  Puis les sections communes, dans l'ordre choisi : agenda culturel, séjours, guide, galerie, services, FAQ, appel final.
  Composants du site (cartes arrondies, boutons pilule, filets dorés), dans un univers traditionnel et local :
  couleurs vd-*, ambiances (data-ambiance) et motifs vd-pattern / vd-weave dans app.css.
*/

const fadeUp = (ms) => ({ style: { animationDelay: `${ms}ms` } });

/**
 * Date du jour et aperçu demandé (?apercu=…) : au pré-rendu, la date de construction,
 * puis celle du navigateur (pas de décalage à l'hydratation).
 */
function useMoment() {
  const [moment, setMoment] = useState({ now: BUILD_TIME, preview: null });
  useEffect(() => setMoment({ now: Date.now(), preview: new URLSearchParams(window.location.search).get("apercu") }), []);
  return moment;
}

/** Lien WhatsApp avec message pré-rempli, dans la langue de la page. */
function useWa() {
  const locale = useLocale();
  return (message) => whatsappUrl(site.contact.whatsapp, `${greeting(locale)}${message}.`);
}

/* Bouton pilule de la page : or (principal), verre (sur photo), latérite ou indigo */
const pill = {
  gold: "bg-vd-gold text-vd-night hover:bg-vd-gold-light",
  glass: "bg-white/10 text-white ring-1 ring-white/30 backdrop-blur-md hover:bg-white/20",
  laterite: "bg-vd-laterite text-white hover:bg-vd-laterite-dark",
  night: "bg-vd-night text-white hover:bg-vd-indigo",
  outline: "bg-white text-vd-night ring-1 ring-vd-sand hover:ring-vd-gold",
};
function Pill({ href, to, variant = "gold", icon: Icon, arrow = true, external, className, children, ...props }) {
  const classes = cx(
    "group inline-flex items-center justify-center gap-3 rounded-full py-1.5 text-[15px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vd-gold",
    arrow ? "pr-1.5 pl-6" : "px-6 py-3",
    pill[variant],
    className,
  );
  const inner = (
    <>
      {Icon && <Icon className="size-5" />}
      <span className={arrow ? "py-1.5" : undefined}>{children}</span>
      {arrow && (
        <span className={cx("grid size-10 place-items-center rounded-full", variant === "gold" || variant === "outline" ? "bg-vd-night text-vd-gold-light" : "bg-white text-vd-night")}>
          {external ? (
            <ArrowUpRight className="size-[18px]" aria-hidden="true" />
          ) : (
            <ArrowRight className="size-[18px] transition-transform duration-300 group-hover:translate-x-0.5" aria-hidden="true" />
          )}
        </span>
      )}
    </>
  );
  if (to) {
    return (
      <Link to={to} className={classes} {...props}>
        {inner}
      </Link>
    );
  }
  return (
    <a href={href} className={classes} {...(external || href?.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})} {...props}>
      {inner}
    </a>
  );
}

/* En-tête de section de la page (ligne d'intro latérite, titre indigo, fin en or ou latérite) */
function VdHeading({ id, eyebrow, title, highlight, text, align = "center", dark = false }) {
  const center = align === "center";
  return (
    <div className={cx(center && "mx-auto max-w-2xl text-center")}>
      <p className={cx("flex items-center gap-3 text-[11px] font-bold tracking-[0.22em] uppercase sm:text-xs", center && "justify-center", dark ? "text-vd-gold-light" : "text-vd-laterite")}>
        <span aria-hidden="true" className="size-1.5 rotate-45 bg-current" />
        {eyebrow}
        <span aria-hidden="true" className="size-1.5 rotate-45 bg-current" />
      </p>
      <h2 id={id} className={cx("mt-4 text-[2rem] leading-[1.1] font-bold tracking-[-0.03em] sm:text-[2.75rem]", dark ? "text-white" : "text-vd-night")}>
        {title} <span className={dark ? "text-vd-gold-light" : "text-vd-laterite"}>{highlight}</span>
      </h2>
      {text && <p className={cx("mt-5 text-base leading-relaxed sm:text-lg", dark ? "text-white/80" : "text-vd-night/70")}>{text}</p>}
      <span aria-hidden="true" className={cx("vd-weave mt-7 block h-2 w-24 rounded-full", center && "mx-auto")} />
    </div>
  );
}

/* Section en carte (fond kaolin à filigrane, ou blanc, ou indigo nuit) */
function VdSection({ id, labelledBy, tone = "kaolin", className, children }) {
  return (
    <section id={id} aria-labelledby={labelledBy} className="scroll-mt-36 px-1 pt-1">
      <div
        className={cx(
          "rounded-[28px] px-5 py-16 sm:px-10 sm:py-20 lg:px-12 xl:rounded-[34px] xl:py-24",
          tone === "kaolin" && "vd-pattern bg-vd-kaolin",
          tone === "white" && "bg-white",
          tone === "night" && "vd-pattern-dark bg-vd-night text-white",
          className,
        )}
      >
        <div className="mx-auto max-w-6xl">{children}</div>
      </div>
    </section>
  );
}

/** Période d'un événement : le texte de l'équipe, sinon ses dates. */
function periodOf(event, locale) {
  const text = tr(event.period, locale);
  if (text || !event.start) return text;
  const format = new Intl.DateTimeFormat(locale === "en" ? "en-GB" : "fr-FR", { timeZone: "Africa/Porto-Novo", day: "numeric", month: "long", year: "numeric" });
  return format.formatRange(eventStart(event), eventEnd(event));
}

/** Temps forts et programme : affichés s'ils sont remplis pour l'événement à la une. */
const hasHighlights = (event) => Boolean(event?.highlights?.items?.length);
const hasProgram = (event) => Boolean(event?.program?.official || event?.program?.days?.length);

export default function TourismPage() {
  const c = useContent(vodunDaysContent);
  const t = useContent(tourismContent);
  const { now, preview } = useMoment();
  const { event, season } = tourismView(now, preview);
  const sections = {
    highlights: hasHighlights(event) && <Highlights event={event} t={t.highlights} />,
    program: hasProgram(event) && (event.program.official && !event.program.days?.length ? <OfficialProgram event={event} /> : <EventProgram event={event} t={t} now={now} />),
    calendar: <EventCalendar t={t} now={now} featured={event} />,
    stays: <Stays t={t} />,
    guide: <GuideBanner c={c.guide} />,
    gallery: <Gallery c={c.gallery} event={event} />,
    offers: <Offers c={c.offers} event={event} />,
    faq: (
      <VdSection id="faq" labelledBy="vd-faq-title" tone="white">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:gap-16">
          <VdHeading id="vd-faq-title" align="left" eyebrow={c.faq.eyebrow} title={c.faq.title} highlight={c.faq.highlight} text={c.faq.text} />
          <FaqList items={c.faq.items} />
        </div>
      </VdSection>
    ),
    cta: <FinalCta c={c} t={t} />,
  };
  const shown = visibleSections().filter((id) => sections[id]);
  return (
    <div data-ambiance={event?.ambiance}>
      <Hero c={c} t={t} event={event} season={season} />
      <Subnav c={c.subnav} t={t.subnav} shown={shown} />
      {shown.map((id) => (
        <Fragment key={id}>{sections[id]}</Fragment>
      ))}
    </div>
  );
}

/* ───────────── 1. Bandeau ───────────── */

const SEASON_PHOTOS = { year: vodunImages.ganvie, summer: vodunImages.grandPopo };

/** Textes du bandeau : ceux de l'événement à la une (à défaut, son nom, son texte et sa photo), sinon ceux de la saison. */
function heroContent({ t, event, season, locale }) {
  const { cta, whatsapp } = t.heroes;
  if (!event) {
    return { ...t.heroes[season], cta, whatsapp, image: SEASON_PHOTOS[season], slot: `bandeau-${season}`, plan: season === "summer" ? t.stays.summer.message : t.messages.plan, info: t.messages.info };
  }
  const h = event.hero ?? {};
  const text = (key, fallback) => tr(h[key], locale) || fallback;
  const name = tr(event.name, locale);
  return {
    badge: `${t.heroes.featured} · ${text("badge", [tr(event.place, locale), periodOf(event, locale)].filter(Boolean).join(" · "))}`,
    title: text("title", name),
    highlight: text("highlight", t.heroes.year.highlight),
    text: text("text", tr(event.text, locale)),
    alt: text("alt", name),
    cta: text("cta", cta),
    whatsapp,
    image: h.image || event.image || SEASON_PHOTOS[season],
    plan: text("message", t.messages.event(name)),
    info: t.messages.eventInfo(name),
  };
}

function Hero({ c, t, event, season }) {
  const wa = useWa();
  const locale = useLocale();
  const h = heroContent({ t, event, season, locale });
  const BadgeIcon = event ? Sparkles : season === "summer" ? Sun : MapPin;
  return (
    <section aria-labelledby="vodun-title" className="px-1 pt-1">
      <div className="relative isolate overflow-hidden rounded-[28px] bg-vd-night xl:rounded-[34px]">
        <Img
          key={h.image}
          src={h.image}
          slot={h.slot}
          alt={h.alt}
          fetchPriority="high"
          className="absolute inset-0 -z-20 size-full object-cover motion-safe:animate-hero-zoom"
        />
        <span aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-vd-night via-vd-night/55 to-vd-night/30" />

        <div className="flex min-h-[640px] flex-col items-center justify-center px-6 pt-16 pb-14 text-center text-white sm:px-10 lg:min-h-[min(88vh,820px)]">
          <p {...fadeUp(100)} className="inline-flex items-center gap-2 rounded-full bg-vd-gold px-4 py-1.5 text-sm font-bold text-vd-night motion-safe:animate-fade-up">
            <BadgeIcon className="size-4" aria-hidden="true" />
            {h.badge}
          </p>
          <h1
            id="vodun-title"
            {...fadeUp(160)}
            className="mt-7 max-w-4xl text-[2.4rem] text-white leading-[1.06] font-bold tracking-[-0.035em] [text-shadow:0_2px_24px_rgba(0,0,0,0.35)] motion-safe:animate-fade-up sm:text-6xl lg:text-[4.5rem]"
          >
            <span className="block">{h.title}</span>
            <span className="block text-vd-gold-light italic">{h.highlight}</span>
          </h1>
          <p {...fadeUp(240)} className="mt-6 max-w-2xl text-base leading-relaxed text-white/85 motion-safe:animate-fade-up sm:text-lg">
            {h.text}
          </p>
          <div {...fadeUp(320)} className="mt-9 flex w-full flex-col gap-3 motion-safe:animate-fade-up sm:w-auto sm:flex-row sm:gap-4">
            <Pill href={wa(h.plan)} variant="gold" external data-track="whatsapp_click" data-service="tourisme">
              {h.cta}
            </Pill>
            <Pill href={wa(h.info)} variant="glass" icon={WhatsAppIcon} arrow={false} data-track="whatsapp_click">
              {h.whatsapp}
            </Pill>
          </div>
          {event?.start && event.hero?.countdown !== false && <Countdown event={event} c={t.heroes.countdown} />}
        </div>
        <span aria-hidden="true" className="vd-weave absolute inset-x-0 bottom-0 h-2.5" />
      </div>

      {/* Bande de confiance */}
      <div className="rounded-[28px] bg-white px-5 py-8 sm:px-10 lg:px-12 xl:rounded-[34px] mt-1">
        <ul className="mx-auto grid max-w-6xl gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {c.trust.items.map((item) => {
            const Icon = iconFor(item.icon);
            return (
              <li key={item.title} className="flex items-start gap-4">
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-vd-gold/15 text-vd-laterite">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <span>
                  <span className="block font-bold text-vd-night">{item.title}</span>
                  <span className="mt-1 block text-sm leading-relaxed text-muted">{item.text}</span>
                </span>
              </li>
            );
          })}
        </ul>
        <p className="mx-auto mt-6 flex max-w-6xl flex-wrap items-center justify-center gap-x-6 gap-y-2 border-t border-line pt-5 text-xs font-semibold text-muted">
          <a href={site.group.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:text-vd-night">
            <span aria-hidden="true" className="size-1.5 rotate-45 bg-vd-gold" />
            {c.trust.group}
          </a>
          <a href="https://wavigo-africa.com/" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:text-vd-night">
            {c.trust.partner}
            <img src={wavigoLogo} alt="WaviGo" className="h-6 w-auto rounded-md" />
          </a>
        </p>
      </div>
    </section>
  );
}

/* Compte à rebours (calculé dans le navigateur, heure du Bénin) */
function Countdown({ event, c }) {
  const locale = useLocale();
  const [now, setNow] = useState(null);
  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  if (now === null) return <div className="mt-12 h-[88px]" aria-hidden="true" />;
  const start = eventStart(event);
  if (now > eventEnd(event)) return null;
  if (now >= start) {
    return <p className="mt-12 rounded-full bg-white/10 px-5 py-2.5 text-sm font-semibold text-vd-gold-light ring-1 ring-white/20">{tr(event.hero?.live, locale) || c.live}</p>;
  }
  const label = tr(event.hero?.countdownLabel, locale) || c.label;
  const s = Math.floor((start - now) / 1000);
  const parts = [
    [Math.floor(s / 86400), c.days],
    [Math.floor((s % 86400) / 3600), c.hours],
    [Math.floor((s % 3600) / 60), c.minutes],
    [s % 60, c.seconds],
  ];
  return (
    <div className="mt-12" role="timer" aria-label={`${label} ${parts[0][0]} ${c.days}`}>
      <p className="text-xs font-semibold tracking-[0.2em] text-white/70 uppercase">{label}</p>
      <ul className="mt-3 flex justify-center gap-2 sm:gap-3">
        {parts.map(([value, label]) => (
          <li key={label} className="w-16 rounded-2xl bg-white/10 py-2.5 ring-1 ring-white/20 backdrop-blur-md sm:w-20">
            <span className="block text-2xl font-bold tabular-nums sm:text-3xl">{String(value).padStart(2, "0")}</span>
            <span className="block text-[11px] text-white/70">{label}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ───────────── Sous-navigation collante ───────────── */

function Subnav({ c, t, shown }) {
  const locale = useLocale();
  const LINKS = {
    highlights: ["temps-forts", t.featured],
    calendar: ["agenda-culturel", t.agenda],
    stays: ["sejours", t.stays],
    guide: ["reserver-guide", c.links["reserver-guide"]],
    offers: ["offres-services", c.links["offres-services"]],
    faq: ["faq", c.links.faq],
  };
  const links = shown.map((id) => LINKS[id]).filter(Boolean);
  return (
    <nav aria-label={c.label} className="sticky top-[72px] z-30 px-1 pt-1">
      <div className="flex items-center gap-3 rounded-2xl bg-vd-night px-3 py-2 shadow-[0_12px_32px_-16px_rgba(10,27,68,0.5)] sm:px-5">
        <ul className="flex flex-1 gap-1 overflow-x-auto [scrollbar-width:none]">
          {links.map(([id, label]) => (
            <li key={id}>
              <a
                href={`#${id}`}
                onClick={(e) => {
                  e.preventDefault();
                  scrollToId(id);
                }}
                className="block rounded-full px-3.5 py-2 text-sm font-medium whitespace-nowrap text-white/80 transition-colors hover:bg-white/10 hover:text-vd-gold-light"
              >
                {label}
              </a>
            </li>
          ))}
        </ul>
        <Link
          to={localePath("/tourisme/reserver-un-guide", locale)}
          className="hidden shrink-0 items-center gap-1.5 rounded-full bg-vd-gold px-4 py-2 text-sm font-bold text-vd-night transition-colors hover:bg-vd-gold-light sm:inline-flex"
        >
          <Compass className="size-4" aria-hidden="true" />
          {c.cta}
        </Link>
      </div>
    </nav>
  );
}

/* ───────────── 2. Temps forts ───────────── */

const COLUMNS = { 1: "mx-auto max-w-xl", 2: "md:grid-cols-2", 4: "sm:grid-cols-2 lg:grid-cols-4" };

function Highlights({ event, t }) {
  const locale = useLocale();
  const { items, ...texts } = event.highlights;
  const text = (key) => tr(texts[key], locale) || t[key];
  return (
    <VdSection id="temps-forts" labelledBy="vd-highlights-title">
      <VdHeading id="vd-highlights-title" eyebrow={text("eyebrow")} title={text("title")} highlight={text("highlight")} />
      <ul className={cx("mt-14 grid gap-5 md:gap-6", COLUMNS[items.length] ?? "md:grid-cols-3")}>
        {items.map((item, i) => {
          const Icon = iconFor(item.icon);
          const title = tr(item.title, locale);
          const tag = tr(item.tag, locale);
          const place = tr(item.place, locale);
          return (
            <li key={i} className="group flex flex-col overflow-hidden rounded-3xl bg-white shadow-[0_24px_48px_-32px_rgba(10,27,68,0.35)] ring-1 ring-vd-sand transition duration-300 hover:-translate-y-1.5">
              <div className="relative h-64 overflow-hidden">
                {item.image ? (
                  <Img src={item.image} alt={tr(item.alt, locale) || title} loading="lazy" className="size-full object-cover transition-transform duration-500 group-hover:scale-105" />
                ) : (
                  <EventPlaceholder icon={item.icon} />
                )}
                {tag && <span className="absolute top-3 left-3 rounded-full bg-vd-night/85 px-3 py-1 text-xs font-semibold text-vd-gold-light backdrop-blur-md">{tag}</span>}
              </div>
              <div className="flex flex-1 flex-col p-6">
                <h3 className="text-xl font-bold tracking-[-0.015em] text-vd-night">{title}</h3>
                <p className="mt-2 flex-1 text-[15px] leading-relaxed text-muted">{tr(item.text, locale)}</p>
                {place && (
                  <p className="mt-5 flex items-center gap-2 border-t border-vd-sand pt-4 text-xs font-semibold text-vd-laterite">
                    <Icon className="size-4" aria-hidden="true" />
                    {place}
                  </p>
                )}
              </div>
            </li>
          );
        })}
      </ul>
      {event.source && (
        <p className="mt-10 text-center">
          <a href={event.source} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 border-b border-vd-night/25 pb-1 font-semibold text-vd-night transition-colors hover:text-vd-laterite">
            {text("link")}
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </a>
        </p>
      )}
    </VdSection>
  );
}

/* ───────────── Agenda culturel : tous les grands rendez-vous de l'année ───────────── */

const STATUS_STYLE = {
  live: "bg-vd-palm text-white",
  soon: "bg-vd-gold text-vd-night",
  tba: "bg-white/90 text-vd-night",
  past: "bg-white/90 text-muted",
};

/** En attendant une photo de l'événement : motif tissé et pictogramme (jamais une photo d'un autre événement). */
function EventPlaceholder({ icon }) {
  const Icon = iconFor(icon);
  return (
    <div className="vd-pattern-dark grid size-full place-items-center bg-vd-indigo">
      <span className="grid size-16 place-items-center rounded-2xl bg-vd-gold/15 text-vd-gold-light ring-1 ring-vd-gold/40">
        <Icon className="size-8" strokeWidth={1.5} aria-hidden="true" />
      </span>
    </div>
  );
}

function EventCalendar({ t, now, featured }) {
  const wa = useWa();
  const locale = useLocale();
  const k = t.calendar;
  return (
    <VdSection id="agenda-culturel" labelledBy="vd-calendar-title" tone="white">
      <VdHeading id="vd-calendar-title" eyebrow={k.eyebrow} title={k.title} highlight={k.highlight} text={k.text} />
      <ul className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {eventsInOrder(now).map((e) => {
          const name = tr(e.name, locale);
          const status = eventStatus(e, now);
          return (
            <li key={e.id} className="group flex flex-col overflow-hidden rounded-3xl bg-vd-kaolin ring-1 ring-vd-sand transition duration-300 hover:-translate-y-1 hover:ring-vd-gold">
              <div className="relative h-40 overflow-hidden">
                {e.image ? (
                  <Img src={e.image} alt="" loading="lazy" className="size-full object-cover transition-transform duration-700 group-hover:scale-105" />
                ) : (
                  <EventPlaceholder icon={e.icon} />
                )}
                <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-vd-night/60 to-transparent" />
                <span className={cx("absolute top-3 left-3 rounded-full px-3 py-1 text-xs font-bold", STATUS_STYLE[status])}>{k.status[status]}</span>
                <span className="absolute bottom-3 left-4 flex items-center gap-1.5 text-sm font-semibold text-white">
                  <CalendarDays className="size-4 text-vd-gold-light" aria-hidden="true" />
                  {periodOf(e, locale)}
                </span>
              </div>
              <div className="flex flex-1 flex-col p-5">
                <h3 className="text-lg leading-snug font-bold text-vd-night">{name}</h3>
                <p className="mt-1 flex items-center gap-1.5 text-sm font-medium text-vd-laterite">
                  <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
                  {tr(e.place, locale)}
                </p>
                <p className="mt-3 flex-1 text-sm leading-relaxed text-ink/75">{tr(e.text, locale)}</p>
                <div className="mt-5 grid gap-2">
                  {featured === e && hasProgram(e) && (
                    <button
                      type="button"
                      onClick={() => scrollToId("agenda")}
                      className="flex items-center justify-between gap-2 rounded-full bg-vd-night px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-vd-indigo"
                    >
                      {k.program}
                      <ArrowRight className="size-4 text-vd-gold-light" aria-hidden="true" />
                    </button>
                  )}
                  <a
                    href={wa(t.messages.event(name))}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-track="whatsapp_click"
                    data-service={`tourisme-${e.id}`}
                    className="flex items-center justify-between gap-2 rounded-full bg-white px-4 py-2.5 text-sm font-semibold text-vd-night ring-1 ring-vd-sand transition hover:ring-vd-gold"
                  >
                    {k.cta}
                    <WhatsAppIcon className="size-4 text-vd-palm" aria-hidden="true" />
                  </a>
                  {e.source && (
                    <a href={e.source} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 px-1 text-xs font-semibold text-vd-indigo hover:underline">
                      {k.official}
                      <ArrowUpRight className="size-3" aria-hidden="true" />
                    </a>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ul>
      <p className="mt-8 text-center text-xs text-muted">{k.note}</p>
    </VdSection>
  );
}

/* ───────────── Séjours et vacances, hors festivals ───────────── */

function Stays({ t }) {
  const wa = useWa();
  const k = t.stays;
  return (
    <VdSection id="sejours" labelledBy="vd-stays-title">
      <VdHeading id="vd-stays-title" eyebrow={k.eyebrow} title={k.title} highlight={k.highlight} text={k.text} />
      <ul className="mt-14 grid gap-5 md:grid-cols-2">
        {k.items.map((item) => (
          <li key={item.id} className="group grid overflow-hidden rounded-3xl bg-white shadow-[0_24px_48px_-32px_rgba(10,27,68,0.35)] ring-1 ring-vd-sand sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
            <div className="relative h-48 overflow-hidden sm:h-full sm:min-h-64">
              <Img src={vodunImages[item.image]} slot={`sejour-${item.id}`} alt={item.alt} loading="lazy" className="absolute inset-0 size-full object-cover transition-transform duration-700 group-hover:scale-105" />
              <span className="absolute top-3 left-3 rounded-full bg-vd-night/85 px-3 py-1 text-xs font-bold text-vd-gold-light backdrop-blur-md">{item.badge}</span>
            </div>
            <div className="flex flex-col p-6">
              <h3 className="text-xl font-bold tracking-[-0.02em] text-vd-night">{item.title}</h3>
              <p className="mt-2 flex-1 text-[15px] leading-relaxed text-ink/75">{item.text}</p>
              <ul className="mt-4 flex flex-wrap gap-1.5">
                {item.tags.map((tag) => (
                  <li key={tag} className="rounded-full bg-vd-kaolin px-3 py-1 text-xs font-semibold text-vd-night ring-1 ring-vd-sand">
                    {tag}
                  </li>
                ))}
              </ul>
              <a
                href={wa(t.messages.stay(item.title))}
                target="_blank"
                rel="noopener noreferrer"
                data-track="whatsapp_click"
                data-service={`sejour-${item.id}`}
                className="mt-5 inline-flex w-fit items-center gap-2 text-sm font-bold text-vd-laterite hover:text-vd-night"
              >
                {k.cta}
                <ArrowRight className="size-4" aria-hidden="true" />
              </a>
            </div>
          </li>
        ))}
      </ul>

      {/* Vacances d'été : réserver tôt */}
      <div className="vd-pattern-dark mt-8 flex flex-col gap-6 rounded-3xl bg-vd-night p-7 text-white sm:p-9 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-start gap-4">
          <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-vd-gold text-vd-night">
            <Sun className="size-6" aria-hidden="true" />
          </span>
          <div>
            <h3 className="text-xl font-bold text-white sm:text-2xl">{k.summer.title}</h3>
            <p className="mt-1.5 max-w-2xl text-[15px] text-white/80">{k.summer.text}</p>
          </div>
        </div>
        <Pill href={wa(k.summer.message)} variant="gold" external className="shrink-0" data-track="whatsapp_click" data-service="sejour-ete">
          {k.summer.cta}
        </Pill>
      </div>
    </VdSection>
  );
}

/* ───────────── 4. Bandeau « Réserver un guide » ───────────── */

function GuideBanner({ c }) {
  const locale = useLocale();
  return (
    <section id="reserver-guide" aria-labelledby="vd-guide-title" className="scroll-mt-36 px-1 pt-1">
      <div className="vd-pattern-dark grid overflow-hidden rounded-[28px] bg-vd-laterite lg:grid-cols-2 xl:rounded-[34px]">
        <div className="px-7 py-14 text-white sm:px-12 lg:px-16 lg:py-20">
          <p className="flex items-center gap-3 text-xs font-bold tracking-[0.22em] text-vd-gold-light uppercase">
            <Compass className="size-4" aria-hidden="true" />
            {c.eyebrow}
          </p>
          <h2 id="vd-guide-title" className="mt-5 text-[2rem] text-white leading-[1.1] font-bold tracking-[-0.03em] sm:text-[2.6rem]">
            {c.title} <span className="text-vd-gold-light">{c.highlight}</span>
          </h2>
          <p className="mt-5 max-w-lg text-base leading-relaxed text-white/85 sm:text-[17px]">{c.text}</p>
          <ul className="mt-7 flex flex-wrap gap-2">
            {c.chips.map((chip) => (
              <li key={chip} className="flex items-center gap-1.5 rounded-full bg-white/12 px-3.5 py-1.5 text-sm font-medium ring-1 ring-white/25">
                <Check className="size-3.5 text-vd-gold-light" strokeWidth={3} aria-hidden="true" />
                {chip}
              </li>
            ))}
          </ul>
          <Pill to={localePath("/tourisme/reserver-un-guide", locale)} variant="gold" className="mt-9">
            {c.cta}
          </Pill>
        </div>
        <figure className="relative h-72 sm:h-96 lg:h-auto">
          <Img src={vodunImages.drummers} slot="guide" alt={c.alt} loading="lazy" className="size-full object-cover" />
          <figcaption className="absolute bottom-4 left-4 rounded-full bg-vd-night/85 px-4 py-2 text-sm font-semibold text-vd-gold-light backdrop-blur-md">
            {c.badge}
          </figcaption>
        </figure>
      </div>
    </section>
  );
}

/* ───────────── 5. Le Bénin en images ───────────── */

const SHAPES = { tall: "row-span-2", feature: "col-span-2 row-span-2", square: "" };

/** Photos de l'événement à la une (la première en grand), sinon celles de la page. */
function Gallery({ c, event }) {
  const locale = useLocale();
  const photos = event?.gallery?.length
    ? event.gallery.map((src, i) => ({ src, shape: i ? "square" : "feature", alt: tr(event.name, locale) }))
    : vodunImages.gallery.map((img, i) => ({ ...img, slot: `galerie-${i + 1}`, alt: c.alts[i] }));
  return (
    <VdSection labelledBy="vd-gallery-title">
      <VdHeading id="vd-gallery-title" eyebrow={c.eyebrow} title={c.title} highlight={c.highlight} />
      <ul className="mt-14 grid auto-rows-[150px] grid-cols-2 gap-3 sm:auto-rows-[180px] sm:gap-4 lg:grid-cols-4 [grid-auto-flow:dense]">
        {photos.map((img, i) => (
          <li key={i} className={cx("overflow-hidden rounded-3xl", SHAPES[img.shape])}>
            <Img src={img.src} slot={img.slot} alt={img.alt} loading="lazy" style={{ objectPosition: img.position }} className="size-full object-cover transition-transform duration-700 hover:scale-105" />
          </li>
        ))}
      </ul>
    </VdSection>
  );
}

/* ───────────── 6. Programme officiel des Vodun Days 2027 (content/vodunProgram.js) ───────────── */

const SLOT_STYLE = "rounded-lg px-1 py-1.5 text-center text-[12px] font-semibold whitespace-nowrap tabular-nums sm:px-2 sm:text-[13px]";

function OfficialProgram({ event }) {
  const wa = useWa();
  const locale = useLocale();
  const p = useContent(programLabels);
  const [day, setDay] = useState(2);
  // Pendant le festival, le jour du jour est sélectionné d'office
  useEffect(() => {
    const now = Date.now();
    if (now >= eventStart(event) && now <= eventEnd(event)) {
      const today = new Date(new Date().toLocaleString("en-US", { timeZone: "Africa/Porto-Novo" })).getDate();
      if (PROGRAM_DAYS.some((d) => d.day === today)) setDay(today);
    }
  }, []);
  const current = PROGRAM_DAYS.find((d) => d.day === day) ?? PROGRAM_DAYS[0];
  const index = PROGRAM_DAYS.indexOf(current);
  const show = current.arena ? p.shows[current.arena.id] : null;
  const photo = ARENA_PHOTOS[current.arena?.id ?? "none"];
  const hours = (text) => formatHours(typeof text === "string" ? text : text?.[locale], locale);

  return (
    <VdSection id="agenda" labelledBy="vd-agenda-title" tone="white">
      <VdHeading id="vd-agenda-title" eyebrow={p.eyebrow} title={p.title} highlight={p.highlight} text={p.text} />

      {/* Jours */}
      <div role="tablist" aria-label={p.title} className="mt-12 -mx-5 flex gap-2 overflow-x-auto px-5 pb-2 [scrollbar-width:none] sm:mx-0 sm:justify-center sm:px-0">
        {PROGRAM_DAYS.map((d) => {
          const selected = d.day === current.day;
          return (
            <button
              key={d.day}
              type="button"
              role="tab"
              id={`vd-day-${d.day}`}
              aria-selected={selected}
              aria-controls="vd-day-panel"
              onClick={() => setDay(d.day)}
              className={cx(
                "flex min-w-[4.25rem] shrink-0 flex-col items-center rounded-2xl px-3 py-2.5 transition",
                selected ? "bg-vd-night text-white ring-2 ring-vd-gold" : "bg-vd-kaolin text-vd-night ring-1 ring-vd-sand hover:ring-vd-gold",
              )}
            >
              <span className={cx("text-[11px] font-semibold uppercase", selected ? "text-vd-gold-light" : "text-vd-laterite")}>{p.weekdays[d.day]}</span>
              <span className="text-xl leading-tight font-bold">{d.day}</span>
            </button>
          );
        })}
      </div>

      <div id="vd-day-panel" role="tabpanel" aria-labelledby={`vd-day-${current.day}`} className="mt-6 grid gap-5 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        {/* Spectacle du soir à l'Arène */}
        <article className="flex flex-col overflow-hidden rounded-3xl bg-vd-night text-white shadow-[0_32px_64px_-32px_rgba(10,27,68,0.6)]">
          <div className="relative h-44 sm:h-52 lg:h-auto lg:min-h-52 lg:flex-1">
            <Img
              key={current.day}
              src={vodunImages[photo.key]}
              alt=""
              loading="lazy"
              style={{ objectPosition: photo.position }}
              className="absolute inset-0 size-full object-cover motion-safe:animate-fade-up"
            />
            <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-vd-night via-vd-night/30 to-transparent" />
            <p className="absolute bottom-4 left-6 text-sm font-semibold text-vd-gold-light">
              {p.longDays[current.day]} · {p.dayOf(index + 1)}
            </p>
          </div>
          <div className="vd-pattern-dark flex flex-col px-6 pt-2 pb-7 sm:px-8">
            <p className="text-[11px] font-bold tracking-[0.2em] text-vd-gold uppercase">{p.arena}</p>
            {show ? (
              <>
                <h3 className="mt-2 text-2xl font-bold tracking-[-0.02em] text-white sm:text-[1.75rem]">{show.title}</h3>
                <p className="mt-1.5 text-[15px] text-white/75">{show.text}</p>
                <p className="mt-4 flex items-center gap-2 text-sm font-semibold text-white">
                  <Clock className="size-4 text-vd-gold" aria-hidden="true" />
                  {hours(current.arena.time)}
                </p>
                <div className="mt-4 flex flex-wrap gap-2 text-xs font-semibold">
                  <span className="rounded-full bg-white/10 px-3 py-1 ring-1 ring-white/15">{p.freeEntry}</span>
                  <span className="rounded-full bg-vd-gold/15 px-3 py-1 text-vd-gold-light ring-1 ring-vd-gold/40">{p.vip(fcfaWithEuro(current.arena.vip, locale))}</span>
                </div>
                <a href={VIP_SHOP} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex w-fit items-center gap-1.5 text-sm font-semibold text-vd-gold-light underline decoration-vd-gold/40 underline-offset-4 hover:decoration-vd-gold">
                  {p.vipLink}
                  <ArrowUpRight className="size-3.5" aria-hidden="true" />
                </a>
              </>
            ) : (
              <p className="mt-3 text-[15px] leading-relaxed text-white/80">{p.noArena}</p>
            )}
          </div>
        </article>

        {/* Places du jour */}
        <div className="rounded-3xl bg-vd-kaolin p-5 ring-1 ring-vd-sand sm:p-7">
          <h3 className="text-lg font-bold text-vd-night">{p.places}</h3>
          <div aria-hidden="true" className="mt-4 hidden grid-cols-[minmax(0,1fr)_repeat(3,6.5rem)] gap-2 text-[11px] font-bold tracking-[0.14em] text-muted uppercase sm:grid">
            <span />
            {p.slots.map((slot) => (
              <span key={slot} className="text-center">{slot}</span>
            ))}
          </div>
          <ul className="mt-3 grid gap-3">
            {current.rows.map((row, i) => (
              <li key={i} className="grid gap-2 rounded-2xl bg-white p-3.5 ring-1 ring-vd-sand sm:grid-cols-[minmax(0,1fr)_repeat(3,6.5rem)] sm:items-center sm:p-3">
                <div className="min-w-0">
                  <p className="text-[15px] font-bold text-vd-night">{p.placesNames[row.place]}</p>
                  <p className="text-[13px] leading-snug text-muted">{p.acts[row.act]}</p>
                </div>
                <div className="grid grid-cols-3 gap-1.5 sm:contents">
                  {row.times.map((time, s) => {
                    if (row.span && s === 2) return null;
                    return (
                      <span
                        key={s}
                        className={cx(
                          SLOT_STYLE,
                          row.span && s === 1 && "col-span-2",
                          time ? "bg-vd-gold/15 text-vd-night" : "bg-vd-kaolin text-ink/30",
                        )}
                      >
                        <span className="block text-[10px] font-semibold tracking-wide text-muted uppercase sm:hidden">
                          {row.span && s === 1 ? `${p.slots[1]} · ${p.slots[2]}` : p.slots[s]}
                        </span>
                        {time ? hours(time) : "–"}
                      </span>
                    );
                  })}
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-4 flex items-start gap-2.5 rounded-2xl bg-vd-night px-4 py-3 text-sm text-white">
            <Music className="mt-0.5 size-4 shrink-0 text-vd-gold" aria-hidden="true" />
            <span>
              <strong className="font-semibold">{p.village}</strong> · {p.villageText(hours(current.dj), current.closing)}
            </span>
          </p>
          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            <Pill to={localePath(`/tourisme/reserver-un-guide?date=2027-01-${String(current.day).padStart(2, "0")}`, locale)} variant="night" data-track="guide_click">
              {p.guideCta}
            </Pill>
            <Pill href={wa(tr(event.hero.message, locale))} variant="outline" external data-track="whatsapp_click">
              {p.staysCta}
            </Pill>
          </div>
        </div>
      </div>

      <p className="mt-8 text-center text-xs text-muted">
        {p.source}{" "}
        <a href={OFFICIAL_SITE} target="_blank" rel="noopener noreferrer" className="font-semibold text-vd-indigo hover:underline">
          vodundays.bj
        </a>
      </p>
    </VdSection>
  );
}

/* ───────────── Programme d'un événement, saisi dans le tableau de bord ───────────── */

const dayFormat = (date, locale, options) => new Intl.DateTimeFormat(locale === "en" ? "en-GB" : "fr-FR", { timeZone: "UTC", ...options }).format(new Date(`${date}T00:00:00Z`));

function EventProgram({ event, t, now }) {
  const wa = useWa();
  const locale = useLocale();
  const { days, ...texts } = event.program;
  const text = (key) => tr(texts[key], locale) || t.program[key];
  const today = new Date(now + 3600000).toISOString().slice(0, 10); // jour en cours, heure du Bénin
  const [chosen, setChosen] = useState(null);
  const day = days.find((d) => d.date === chosen) ?? days.find((d) => d.date === today) ?? days[0];
  return (
    <VdSection id="agenda" labelledBy="vd-agenda-title" tone="white">
      <VdHeading id="vd-agenda-title" eyebrow={text("eyebrow")} title={text("title")} highlight={text("highlight")} text={tr(texts.text, locale)} />
      {days.length > 1 && (
        <div role="tablist" aria-label={text("title")} className="mt-12 -mx-5 flex gap-2 overflow-x-auto px-5 pb-2 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:justify-center sm:px-0">
          {days.map((d) => {
            const selected = d === day;
            return (
              <button
                key={d.date}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-controls="vd-day-panel"
                onClick={() => setChosen(d.date)}
                className={cx(
                  "flex min-w-[4.25rem] shrink-0 flex-col items-center rounded-2xl px-3 py-2.5 transition",
                  selected ? "bg-vd-night text-white ring-2 ring-vd-gold" : "bg-vd-kaolin text-vd-night ring-1 ring-vd-sand hover:ring-vd-gold",
                )}
              >
                <span className={cx("text-[11px] font-semibold uppercase", selected ? "text-vd-gold-light" : "text-vd-laterite")}>{dayFormat(d.date, locale, { weekday: "short" })}</span>
                <span className="text-xl leading-tight font-bold">{dayFormat(d.date, locale, { day: "numeric" })}</span>
                <span className={cx("text-[11px]", selected ? "text-white/70" : "text-muted")}>{dayFormat(d.date, locale, { month: "short" })}</span>
              </button>
            );
          })}
        </div>
      )}
      <div id="vd-day-panel" role={days.length > 1 ? "tabpanel" : undefined} className="mx-auto mt-8 max-w-3xl rounded-3xl bg-vd-kaolin p-5 ring-1 ring-vd-sand sm:p-7">
        <h3 className="text-lg font-bold text-vd-night first-letter:uppercase">{dayFormat(day.date, locale, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</h3>
        <ul className="mt-4 grid gap-3">
          {day.items.map((item, i) => (
            <li key={i} className="grid gap-2 rounded-2xl bg-white p-4 ring-1 ring-vd-sand sm:grid-cols-[7.5rem_minmax(0,1fr)] sm:gap-4">
              <p className="flex items-center gap-2 self-start text-sm font-bold text-vd-laterite">
                <Clock className="size-4 shrink-0" aria-hidden="true" />
                {item.time}
              </p>
              <div className="min-w-0">
                <p className="font-bold text-vd-night">{tr(item.title, locale)}</p>
                {tr(item.place, locale) && (
                  <p className="mt-0.5 flex items-center gap-1.5 text-sm text-muted">
                    <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
                    {tr(item.place, locale)}
                  </p>
                )}
                {tr(item.text, locale) && <p className="mt-1.5 text-sm leading-relaxed text-ink/75">{tr(item.text, locale)}</p>}
              </div>
            </li>
          ))}
        </ul>
        <div className="mt-5 flex flex-col gap-3 sm:flex-row">
          <Pill to={localePath(`/tourisme/reserver-un-guide?date=${day.date}`, locale)} variant="night" data-track="guide_click">
            {t.program.guide}
          </Pill>
          <Pill href={wa(tr(event.hero?.message, locale) || t.messages.event(tr(event.name, locale)))} variant="outline" external data-track="whatsapp_click">
            {t.program.stay}
          </Pill>
        </div>
      </div>
    </VdSection>
  );
}

/* ───────────── 7. Offres « Hope facilite votre séjour » ───────────── */

const OFFER_STYLES = {
  indigo: { card: "bg-white ring-1 ring-vd-sand", badge: "bg-vd-indigo text-white", title: "text-vd-night", text: "text-muted", check: "text-vd-indigo", cta: "night", link: "text-vd-indigo" },
  palm: { card: "bg-white ring-1 ring-vd-sand", badge: "bg-vd-palm text-white", title: "text-vd-night", text: "text-muted", check: "text-vd-palm", cta: "night", link: "text-vd-palm" },
  night: { card: "bg-vd-night text-white", badge: "bg-white/10 text-vd-gold-light ring-1 ring-vd-gold/40", title: "text-vd-gold-light", text: "text-white/75", check: "text-vd-gold", cta: "gold", link: "text-vd-gold-light" },
  wavigo: { card: "bg-[#0B2A38] text-white", badge: "bg-[#E8A33D] text-[#0B2A38]", title: "text-white", text: "text-[#C9D3D7]", check: "text-[#E8A33D]", cta: "wavigo", link: "text-[#E8A33D]" },
};

function Offers({ c, event }) {
  const wa = useWa();
  const locale = useLocale();
  return (
    <VdSection id="offres-services" labelledBy="vd-offers-title">
      <VdHeading id="vd-offers-title" eyebrow={c.eyebrow} title={c.title} highlight={c.highlight} text={c.text} />
      <ul className="mt-14 grid gap-5 md:grid-cols-2 md:gap-6">
        {c.items.map((item) => {
          const s = OFFER_STYLES[SERVICE_STYLE[item.id]];
          return (
            <li key={item.id} className={cx("flex flex-col overflow-hidden rounded-3xl shadow-[0_24px_48px_-32px_rgba(10,27,68,0.45)]", s.card)}>
              <div className="relative h-52 overflow-hidden">
                <Img src={vodunImages.services[item.id]} slot={`service-${item.id}`} alt={item.alt} loading="lazy" className="size-full object-cover" />
                <span className={cx("absolute top-4 left-4 flex items-center gap-2 rounded-full px-3 py-1 text-xs font-bold", s.badge)}>
                  {item.id === "wavigo" && <img src={wavigoLogo} alt="" className="h-4 w-auto" />}
                  {item.badge}
                </span>
              </div>
              <div className="flex flex-1 flex-col p-7">
                <h3 className={cx("text-xl font-bold tracking-[-0.015em]", s.title)}>{item.title}</h3>
                <p className={cx("mt-2 text-[15px] leading-relaxed", s.text)}>{item.text}</p>
                <ul className="mt-5 grid flex-1 gap-2.5">
                  {item.bullets.map((b) => (
                    <li key={b} className="flex items-start gap-2.5 text-[15px]">
                      <Check className={cx("mt-0.5 size-4 shrink-0", s.check)} strokeWidth={2.75} aria-hidden="true" />
                      {b}
                    </li>
                  ))}
                </ul>
                <div className={cx("mt-7 flex flex-wrap items-center justify-between gap-4 border-t pt-6", item.id === "signature" || item.id === "wavigo" ? "border-white/10" : "border-vd-sand")}>
                  {item.external ? (
                    <a
                      href={event?.id === "vodun-days" ? WAVIGO_VODUN : "https://wavigo-africa.com/"}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-track="wavigo_click"
                      className="inline-flex items-center gap-2 rounded-full bg-[#E8A33D] px-5 py-3 text-[15px] font-bold text-[#0B2A38] transition-colors hover:bg-[#d48f2a]"
                    >
                      {item.cta}
                      <ArrowUpRight className="size-4" aria-hidden="true" />
                    </a>
                  ) : (
                    <Pill href={wa(item.message)} variant={s.cta} external data-track="whatsapp_click" data-service={item.id}>
                      {item.cta}
                    </Pill>
                  )}
                  {item.page ? (
                    <Link to={localePath(item.page, locale)} className={cx("text-sm font-semibold underline-offset-4 hover:underline", s.link)}>
                      {c.more} →
                    </Link>
                  ) : (
                    <a href="https://wavigo-africa.com/" target="_blank" rel="noopener noreferrer" className={cx("text-sm font-semibold underline-offset-4 hover:underline", s.link)}>
                      wavigo-africa.com ↗
                    </a>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </VdSection>
  );
}

/* ───────────── 8. Appel final ───────────── */

function FinalCta({ c, t }) {
  const wa = useWa();
  return (
    <section aria-labelledby="vd-final-title" className="px-1 pt-1">
      <div className="relative isolate overflow-hidden rounded-[28px] bg-vd-night px-6 py-20 text-center text-white sm:px-12 sm:py-24 xl:rounded-[34px]">
        <Img src={vodunImages.stadium} slot="appel-final" alt="" loading="lazy" style={{ objectPosition: "50% 22%" }} className="absolute inset-0 -z-20 size-full object-cover opacity-35" />
        <span aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-b from-vd-night/70 to-vd-night" />
        <span aria-hidden="true" className="vd-weave absolute inset-x-0 top-0 h-2.5" />
        <h2 id="vd-final-title" className="mx-auto max-w-3xl text-white text-[2rem] leading-[1.1] font-bold tracking-[-0.03em] sm:text-5xl">
          {c.cta.title} <span className="text-vd-gold-light italic">{c.cta.highlight}</span>
        </h2>
        <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-white/80 sm:text-lg">{c.cta.text}</p>
        <div className="mt-9 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
          <Pill href={wa(t.messages.plan)} variant="gold" external data-track="whatsapp_click">
            {c.cta.primary}
          </Pill>
          <Pill href={wa(t.messages.info)} variant="glass" icon={WhatsAppIcon} arrow={false} data-track="whatsapp_click">
            {c.cta.secondary}
          </Pill>
        </div>
      </div>
    </section>
  );
}
