import { useEffect, useState } from "react";
import { ArrowRight, ArrowUpRight, CalendarDays, Check, Clock, Compass, MapPin, Music, Sparkles, Sun } from "lucide-react";
import { Link } from "react-router";

import wavigoLogo from "~/assets/brand/wavigo-logo.png";
import { WhatsAppIcon } from "~/components/icons/WhatsAppIcon";
import { iconFor } from "~/components/ui/icons";
import { FaqList, scrollToId } from "~/components/ui/Page";
import { fcfaWithEuro } from "~/config/pricing";
import { site } from "~/config/site";
import { BUILD_TIME, eventsInOrder, eventStatus, featuredEvent, season } from "~/config/tourism";
import { tourismContent } from "~/content/tourism";
import { ARENA_PHOTOS, formatHours, programLabels, PROGRAM_DAYS, VIP_SHOP } from "~/content/vodunProgram";
import { OFFICIAL_SITE, SERVICE_STYLE, VODUN_DATES, vodunDaysContent, vodunImages, WAVIGO_VODUN } from "~/content/vodunDays";
import { useContent } from "~/hooks/useContent";
import { useLocale } from "~/hooks/useLocale";
import { cx } from "~/lib/cx";
import { greeting } from "~/lib/forms";
import { localePath, whatsappUrl } from "~/lib/links";

/*
  Page Tourisme (/tourisme), anciennement « Vodun Days 2027 ».
  Habillage selon la date (config/tourism.js) : un événement à la une (aujourd'hui les Vodun Days,
  avec hero, temps forts et programme), sinon le hero « Vacances d'été » ou « Le Bénin toute l'année ».
  Puis, toute l'année : agenda culturel, séjours hors festivals, découvrir le Bénin, guide, services, FAQ.
  Composants du site (cartes arrondies, boutons pilule, filets dorés), dans un univers traditionnel et local :
  indigo nuit, latérite, or, vert palme, fond kaolin, filigrane géométrique et bande tissée
  (couleurs vd-* et motifs vd-pattern / vd-weave dans app.css).
*/

const fadeUp = (ms) => ({ style: { animationDelay: `${ms}ms` } });

/** Date du jour : celle de la construction au pré-rendu, puis celle du navigateur (pas de décalage à l'hydratation). */
function useNow() {
  const [now, setNow] = useState(BUILD_TIME);
  useEffect(() => setNow(Date.now()), []);
  return now;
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

export default function TourismPage() {
  const c = useContent(vodunDaysContent);
  const t = useContent(tourismContent);
  const now = useNow();
  const featured = featuredEvent(now);
  return (
    <div>
      <Hero c={c} t={t} featured={featured} seasonKey={season(now)} />
      <Subnav c={c.subnav} t={t.subnav} featured={featured} />
      {featured?.module === "vodun" && (
        <>
          <Highlights c={c.highlights} />
          <Agenda c={c} />
        </>
      )}
      <EventCalendar t={t} now={now} />
      <Stays t={t} />
      <GuideBanner c={c.guide} />
      <Gallery c={c.gallery} />
      <Offers c={c.offers} />
      <VdSection id="faq" labelledBy="vd-faq-title" tone="white">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:gap-16">
          <VdHeading id="vd-faq-title" align="left" eyebrow={c.faq.eyebrow} title={c.faq.title} highlight={c.faq.highlight} text={c.faq.text} />
          <FaqList items={c.faq.items} />
        </div>
      </VdSection>
      <FinalCta c={c} t={t} />
    </div>
  );
}

/* ───────────── 1. Bandeau ───────────── */

function Hero({ c, t, featured, seasonKey }) {
  const wa = useWa();
  // Événement à la une : textes et photo de l'événement ; sinon hero de saison
  const event = featured?.module === "vodun";
  const h = event ? c.hero : { ...t.heroes[seasonKey], cta: t.heroes.cta, whatsapp: t.heroes.whatsapp };
  const image = event ? vodunImages.hero : seasonKey === "summer" ? vodunImages.grandPopo : vodunImages.ganvie;
  const plan = event ? c.messages.plan : seasonKey === "summer" ? t.stays.summer.message : t.messages.plan;
  const info = event ? c.messages.info : t.messages.info;
  return (
    <section aria-labelledby="vodun-title" className="px-1 pt-1">
      <div className="relative isolate overflow-hidden rounded-[28px] bg-vd-night xl:rounded-[34px]">
        <img
          key={image}
          src={image}
          alt={h.alt}
          fetchPriority="high"
          style={{ objectPosition: event ? "center 55%" : "center 50%" }}
          className="absolute inset-0 -z-20 size-full object-cover motion-safe:animate-hero-zoom"
        />
        <span aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-vd-night via-vd-night/55 to-vd-night/30" />

        <div className="flex min-h-[640px] flex-col items-center justify-center px-6 pt-16 pb-14 text-center text-white sm:px-10 lg:min-h-[min(88vh,820px)]">
          <p {...fadeUp(100)} className="inline-flex items-center gap-2 rounded-full bg-vd-gold px-4 py-1.5 text-sm font-bold text-vd-night motion-safe:animate-fade-up">
            {event ? <Sparkles className="size-4" aria-hidden="true" /> : seasonKey === "summer" ? <Sun className="size-4" aria-hidden="true" /> : <MapPin className="size-4" aria-hidden="true" />}
            {event ? `${t.heroes.featured} · ${h.badge}` : h.badge}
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
            <Pill href={wa(plan)} variant="gold" external data-track="whatsapp_click" data-service="tourisme">
              {h.cta}
            </Pill>
            <Pill href={wa(info)} variant="glass" icon={WhatsAppIcon} arrow={false} data-track="whatsapp_click">
              {h.whatsapp}
            </Pill>
          </div>
          {event && <Countdown c={c.hero.countdown} />}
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
function Countdown({ c }) {
  const [now, setNow] = useState(null);
  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  if (now === null) return <div className="mt-12 h-[88px]" aria-hidden="true" />;
  const start = new Date(VODUN_DATES.start).getTime();
  const end = new Date(VODUN_DATES.end).getTime();
  if (now > end) return null;
  if (now >= start) {
    return <p className="mt-12 rounded-full bg-white/10 px-5 py-2.5 text-sm font-semibold text-vd-gold-light ring-1 ring-white/20">{c.live}</p>;
  }
  const s = Math.floor((start - now) / 1000);
  const parts = [
    [Math.floor(s / 86400), c.days],
    [Math.floor((s % 86400) / 3600), c.hours],
    [Math.floor((s % 3600) / 60), c.minutes],
    [s % 60, c.seconds],
  ];
  return (
    <div className="mt-12" role="timer" aria-label={`${c.label} ${parts[0][0]} ${c.days}`}>
      <p className="text-xs font-semibold tracking-[0.2em] text-white/70 uppercase">{c.label}</p>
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

function Subnav({ c, t, featured }) {
  const locale = useLocale();
  const links = [
    ...(featured ? [["temps-forts", t.featured]] : []),
    ["agenda-culturel", t.agenda],
    ["sejours", t.stays],
    ...Object.entries(c.links).filter(([id]) => id !== "temps-forts" && id !== "agenda"),
  ];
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

function Highlights({ c }) {
  return (
    <VdSection id="temps-forts" labelledBy="vd-highlights-title">
      <VdHeading id="vd-highlights-title" eyebrow={c.eyebrow} title={c.title} highlight={c.highlight} />
      <ul className="mt-14 grid gap-5 md:grid-cols-3 md:gap-6">
        {c.items.map((item) => {
          const Icon = iconFor(item.icon);
          return (
            <li key={item.id} className="group flex flex-col overflow-hidden rounded-3xl bg-white shadow-[0_24px_48px_-32px_rgba(10,27,68,0.35)] ring-1 ring-vd-sand transition duration-300 hover:-translate-y-1.5">
              <div className="relative h-64 overflow-hidden">
                <img src={vodunImages.highlights[item.id]} alt={item.alt} loading="lazy" style={{ objectPosition: item.position }} className="size-full object-cover transition-transform duration-500 group-hover:scale-105" />
                <span className="absolute top-3 left-3 rounded-full bg-vd-night/85 px-3 py-1 text-xs font-semibold text-vd-gold-light backdrop-blur-md">{item.tag}</span>
              </div>
              <div className="flex flex-1 flex-col p-6">
                <h3 className="text-xl font-bold tracking-[-0.015em] text-vd-night">{item.title}</h3>
                <p className="mt-2 flex-1 text-[15px] leading-relaxed text-muted">{item.text}</p>
                <p className="mt-5 flex items-center gap-2 border-t border-vd-sand pt-4 text-xs font-semibold text-vd-laterite">
                  <Icon className="size-4" aria-hidden="true" />
                  {item.place}
                </p>
              </div>
            </li>
          );
        })}
      </ul>
      <p className="mt-10 text-center">
        <a href={OFFICIAL_SITE} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 border-b border-vd-night/25 pb-1 font-semibold text-vd-night transition-colors hover:text-vd-laterite">
          {c.link}
          <ArrowUpRight className="size-4" aria-hidden="true" />
        </a>
      </p>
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

function EventCalendar({ t, now }) {
  const wa = useWa();
  const k = t.calendar;
  return (
    <VdSection id="agenda-culturel" labelledBy="vd-calendar-title" tone="white">
      <VdHeading id="vd-calendar-title" eyebrow={k.eyebrow} title={k.title} highlight={k.highlight} text={k.text} />
      <ul className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {eventsInOrder(now).map((e) => {
          const ev = t.events[e.id];
          const status = eventStatus(e, now);
          const featuredNow = e.module && featuredEvent(now)?.id === e.id;
          return (
            <li key={e.id} className="group flex flex-col overflow-hidden rounded-3xl bg-vd-kaolin ring-1 ring-vd-sand transition duration-300 hover:-translate-y-1 hover:ring-vd-gold">
              <div className="relative h-40 overflow-hidden">
                {e.image ? (
                  <img src={vodunImages[e.image]} alt="" loading="lazy" className="size-full object-cover transition-transform duration-700 group-hover:scale-105" />
                ) : (
                  <EventPlaceholder icon={e.icon} />
                )}
                <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-vd-night/60 to-transparent" />
                <span className={cx("absolute top-3 left-3 rounded-full px-3 py-1 text-xs font-bold", STATUS_STYLE[status])}>{k.status[status]}</span>
                <span className="absolute bottom-3 left-4 flex items-center gap-1.5 text-sm font-semibold text-white">
                  <CalendarDays className="size-4 text-vd-gold-light" aria-hidden="true" />
                  {ev.period}
                </span>
              </div>
              <div className="flex flex-1 flex-col p-5">
                <h3 className="text-lg leading-snug font-bold text-vd-night">{ev.name}</h3>
                <p className="mt-1 flex items-center gap-1.5 text-sm font-medium text-vd-laterite">
                  <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
                  {ev.place}
                </p>
                <p className="mt-3 flex-1 text-sm leading-relaxed text-ink/75">{ev.text}</p>
                <div className="mt-5 grid gap-2">
                  {featuredNow && (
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
                    href={wa(t.messages.event(ev.name))}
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
              <img src={vodunImages[item.image]} alt={item.alt} loading="lazy" className="absolute inset-0 size-full object-cover transition-transform duration-700 group-hover:scale-105" />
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
          <img src={vodunImages.drummers} alt={c.alt} loading="lazy" className="size-full object-cover" />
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

function Gallery({ c }) {
  return (
    <VdSection labelledBy="vd-gallery-title">
      <VdHeading id="vd-gallery-title" eyebrow={c.eyebrow} title={c.title} highlight={c.highlight} />
      <ul className="mt-14 grid auto-rows-[150px] grid-cols-2 gap-3 sm:auto-rows-[180px] sm:gap-4 lg:grid-cols-4 [grid-auto-flow:dense]">
        {vodunImages.gallery.map((img, i) => (
          <li key={i} className={cx("overflow-hidden rounded-3xl", SHAPES[img.shape])}>
            <img src={img.src} alt={c.alts[i]} loading="lazy" style={{ objectPosition: img.position }} className="size-full object-cover transition-transform duration-700 hover:scale-105" />
          </li>
        ))}
      </ul>
    </VdSection>
  );
}

/* ───────────── 6. Agenda : programme officiel jour par jour ───────────── */

const SLOT_STYLE = "rounded-lg px-1 py-1.5 text-center text-[12px] font-semibold whitespace-nowrap tabular-nums sm:px-2 sm:text-[13px]";

function Agenda({ c }) {
  const wa = useWa();
  const locale = useLocale();
  const p = useContent(programLabels);
  const [day, setDay] = useState(2);
  // Pendant le festival, le jour du jour est sélectionné d'office
  useEffect(() => {
    const now = Date.now();
    if (now >= new Date(VODUN_DATES.start).getTime() && now <= new Date(VODUN_DATES.end).getTime()) {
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
            <img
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
            <Pill href={wa(c.messages.program)} variant="outline" external data-track="whatsapp_click">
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

/* ───────────── 7. Offres « Hope facilite votre séjour » ───────────── */

const OFFER_STYLES = {
  indigo: { card: "bg-white ring-1 ring-vd-sand", badge: "bg-vd-indigo text-white", title: "text-vd-night", text: "text-muted", check: "text-vd-indigo", cta: "night", link: "text-vd-indigo" },
  palm: { card: "bg-white ring-1 ring-vd-sand", badge: "bg-vd-palm text-white", title: "text-vd-night", text: "text-muted", check: "text-vd-palm", cta: "night", link: "text-vd-palm" },
  night: { card: "bg-vd-night text-white", badge: "bg-white/10 text-vd-gold-light ring-1 ring-vd-gold/40", title: "text-vd-gold-light", text: "text-white/75", check: "text-vd-gold", cta: "gold", link: "text-vd-gold-light" },
  wavigo: { card: "bg-[#0B2A38] text-white", badge: "bg-[#E8A33D] text-[#0B2A38]", title: "text-white", text: "text-[#C9D3D7]", check: "text-[#E8A33D]", cta: "wavigo", link: "text-[#E8A33D]" },
};

function Offers({ c }) {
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
                <img src={vodunImages.services[item.id]} alt={item.alt} loading="lazy" className="size-full object-cover" />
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
                      href={WAVIGO_VODUN}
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
        <img src={vodunImages.stadium} alt="" loading="lazy" style={{ objectPosition: "50% 22%" }} className="absolute inset-0 -z-20 size-full object-cover opacity-35" />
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
