import { ChevronRight, ImageOff, Plus } from "lucide-react";
import { Link } from "react-router";
import { useTranslation } from "react-i18next";

import { Img } from "~/components/ui/Img";
import { useLocale } from "~/hooks/useLocale";
import { cx } from "~/lib/cx";
import { localePath } from "~/lib/links";

/*
  Briques communes des pages reconstruites (Care & Clean, Conciergerie, Vodun Days,
  Nous rejoindre, Services, Devis…), dans le système visuel du site :
  grandes cartes blanches arrondies posées sur le fond gris, filet doré, titres
  Plus Jakarta Sans serrés dont la fin passe en bleu.
*/

// Apparition progressive (désactivée si l'utilisateur limite les animations)
export const fadeUp = (ms) => ({ style: { animationDelay: `${ms}ms` } });

/* ───────────── Section : carte arrondie pleine largeur ───────────── */

const TONES = {
  white: "bg-white",
  surface: "bg-surface",
  brand: "bg-brand text-white",
  gold: "bg-gold-soft",
  mist: "bg-mist",
  none: "",
};

/**
 * Section en carte (4 px de marge, coins 28/34 px), contenu centré sur 72 rem.
 * `tone` : white | surface | brand | gold | mist | none. `wide` : contenu plus large.
 */
export function Section({ id, labelledBy, tone = "white", className, inner, wide, children }) {
  return (
    <section id={id} aria-labelledby={labelledBy} className="scroll-mt-24 px-1 pt-1">
      <div
        className={cx(
          "rounded-[28px] px-5 py-16 sm:px-10 sm:py-20 lg:px-12 xl:rounded-[34px] xl:py-24",
          TONES[tone],
          className,
        )}
      >
        <div className={cx("mx-auto", wide ? "max-w-7xl" : "max-w-6xl", inner)}>{children}</div>
      </div>
    </section>
  );
}

/* ───────────── Fil d'Ariane ───────────── */

/** items : [{ label, to? }] ; le premier est l'accueil, ajouté automatiquement. */
export function Breadcrumbs({ items, dark = false, className }) {
  const { t } = useTranslation();
  const locale = useLocale();
  const all = [{ label: t("pages.home"), to: "/" }, ...items];
  return (
    <nav aria-label={t("breadcrumbs", { defaultValue: "Fil d'Ariane" })} className={className}>
      <ol
        className={cx(
          "flex flex-wrap items-center gap-1.5 text-[13px] font-medium",
          dark ? "text-white/70" : "text-muted",
        )}
      >
        {all.map((item, i) => (
          <li key={item.label} className="flex items-center gap-1.5">
            {i > 0 && <ChevronRight className="size-3.5 opacity-60" aria-hidden="true" />}
            {item.to && i < all.length - 1 ? (
              <Link
                to={localePath(item.to, locale)}
                className={cx("transition-colors", dark ? "hover:text-white" : "hover:text-brand")}
              >
                {item.label}
              </Link>
            ) : (
              <span aria-current="page" className={dark ? "text-white" : "text-ink"}>
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

/* ───────────── Ligne d'introduction en capitales espacées ───────────── */

export function Eyebrow({ children, dark = false, line = true, className }) {
  return (
    <p
      className={cx(
        "flex items-center gap-4 text-[11px] font-semibold tracking-[0.2em] uppercase sm:text-xs sm:tracking-[0.24em]",
        dark ? "text-white/75" : "text-muted",
        className,
      )}
    >
      {children}
      {line && <span className="h-px w-10 shrink-0 bg-gold sm:w-16" aria-hidden="true" />}
    </p>
  );
}

/* ───────────── Bandeau d'une page intérieure ───────────── */

/**
 * Bandeau des pages reconstruites (composition de l'accueil du modèle) :
 * texte à gauche sur fond blanc cassé, photo fondue à droite (ordinateur),
 * photo en carte sous le texte (mobile).
 * - title / highlight : titre sur deux lignes, la seconde en bleu
 * - shortFade : fondu plus court, quand le sujet de la photo est près du texte
 * - actions : boutons ; trust : [{ icon, label }] ; badge : carte flottante sur la photo
 */
export function PageHero({
  id = "page-title",
  breadcrumbs,
  eyebrow,
  title,
  highlight,
  text,
  image,
  imageAlt = "",
  imagePosition = "center",
  imageClassName,
  shortFade = false,
  actions,
  note,
  trust,
  badge,
}) {
  return (
    <section aria-labelledby={id} className="px-1 pt-1">
      <div className="relative overflow-hidden rounded-[28px] bg-white lg:flex lg:min-h-[min(78vh,680px)] lg:items-center lg:bg-mist xl:rounded-[34px]">
        <div className="relative z-10 px-6 pt-8 pb-8 sm:px-10 sm:pt-10 lg:w-[52%] lg:py-16 lg:pr-0 lg:pl-14 xl:pl-16 2xl:pl-20">
          {breadcrumbs && <Breadcrumbs items={breadcrumbs} className="mb-8 lg:mb-10" />}
          {eyebrow && (
            <Eyebrow className="motion-safe:animate-fade-up" {...fadeUp(60)}>
              {eyebrow}
            </Eyebrow>
          )}
          <h1
            id={id}
            {...fadeUp(140)}
            className="mt-5 text-[2.3rem] leading-[1.06] font-bold tracking-[-0.035em] text-ink motion-safe:animate-fade-up sm:text-[3.25rem] lg:text-[clamp(2.6rem,4vw,4.4rem)]"
          >
            <span className="block">{title}</span>
            {highlight && <span className="block text-brand">{highlight}</span>}
          </h1>
          {text && (
            <p
              {...fadeUp(220)}
              className="mt-6 max-w-[32rem] text-base leading-relaxed text-ink/70 motion-safe:animate-fade-up sm:text-lg"
            >
              {text}
            </p>
          )}
          {actions && (
            <div
              {...fadeUp(300)}
              className="relative z-20 mt-8 flex flex-col gap-3 motion-safe:animate-fade-up sm:flex-row sm:flex-wrap sm:items-center sm:gap-5"
            >
              {actions}
            </div>
          )}
          {note && (
            <p {...fadeUp(340)} className="mt-4 text-sm text-muted motion-safe:animate-fade-up">
              {note}
            </p>
          )}
          {trust?.length > 0 && (
            <ul
              {...fadeUp(400)}
              className="mt-10 grid grid-cols-2 gap-x-4 gap-y-4 border-t border-line pt-6 motion-safe:animate-fade-up sm:flex sm:flex-wrap sm:gap-x-0 lg:border-0 lg:pt-0"
            >
              {trust.map(({ icon: Icon, label }) => (
                <li
                  key={label}
                  className="flex items-center gap-2.5 border-line text-sm font-semibold text-ink sm:pr-6 sm:not-first:border-l sm:not-first:pl-6"
                >
                  <Icon className="size-5 shrink-0 text-gold" strokeWidth={1.75} aria-hidden="true" />
                  {label}
                </li>
              ))}
            </ul>
          )}
        </div>

        <figure className="relative mx-6 mb-6 aspect-[4/3] overflow-hidden rounded-2xl bg-surface sm:mx-10 sm:mb-10 lg:absolute lg:inset-y-0 lg:right-0 lg:m-0 lg:aspect-auto lg:w-[60%] lg:rounded-none lg:bg-transparent">
          {image ? (
            <Img
              slot="bandeau"
              src={image}
              alt={imageAlt}
              fetchPriority="high"
              style={{ objectPosition: imagePosition }}
              className={cx("size-full object-cover motion-safe:animate-hero-zoom", imageClassName)}
            />
          ) : (
            <PhotoSoon />
          )}
          <div
            aria-hidden="true"
            className={cx(
              "absolute inset-0 hidden lg:block",
              shortFade
                ? "bg-[linear-gradient(90deg,#f2f2ef_0%,#f2f2ef_10%,rgba(242,242,239,0.85)_20%,rgba(242,242,239,0)_40%)]"
                : "bg-[linear-gradient(90deg,#f2f2ef_0%,#f2f2ef_16%,rgba(242,242,239,0.88)_34%,rgba(242,242,239,0)_62%)]",
            )}
          />
          {badge && (
            <figcaption className="absolute right-3 bottom-3 z-20 flex items-center gap-3 rounded-2xl bg-white/92 py-3 pr-5 pl-3 shadow-[0_12px_32px_-12px_rgba(1,49,131,0.35)] backdrop-blur-md lg:right-8 lg:bottom-8">
              <span className="grid size-10 place-items-center rounded-xl bg-brand text-gold">
                <badge.icon className="size-5" aria-hidden="true" />
              </span>
              <span className="leading-tight">
                <span className="block text-sm font-bold text-ink">{badge.title}</span>
                {badge.text && <span className="block text-xs text-muted">{badge.text}</span>}
              </span>
            </figcaption>
          )}
        </figure>
      </div>
    </section>
  );
}

/* ───────────── En-tête de section ───────────── */

/**
 * Variante de SectionHeading utilisée par les pages reconstruites (mêmes styles).
 * title / highlight : la fin du titre passe en bleu (ou en or sur fond bleu).
 */
export function Heading({
  id,
  eyebrow,
  title,
  highlight,
  text,
  align = "center",
  dark = false,
  as: Tag = "h2",
  className,
}) {
  const center = align === "center";
  return (
    <div className={cx(center && "mx-auto max-w-2xl text-center", className)}>
      {eyebrow && (
        <p
          className={cx(
            "text-[11px] font-semibold tracking-[0.2em] uppercase sm:text-xs sm:tracking-[0.24em]",
            dark ? "text-white/70" : "text-muted",
          )}
        >
          {eyebrow}
        </p>
      )}
      <Tag
        id={id}
        className={cx(
          "mt-4 text-[2rem] leading-[1.1] font-bold tracking-[-0.03em] sm:text-[2.75rem]",
          dark ? "text-white" : "text-ink",
        )}
      >
        {title}
        {highlight && (
          <>
            {" "}
            <span className={dark ? "text-gold" : "text-brand"}>{highlight}</span>
          </>
        )}
      </Tag>
      {text && (
        <p
          className={cx(
            "mt-5 text-base leading-relaxed sm:text-lg",
            dark ? "text-white/80" : "text-ink/70",
          )}
        >
          {text}
        </p>
      )}
      <span
        aria-hidden="true"
        className={cx("mt-7 block h-[3px] w-14 rounded-full bg-gold", center && "mx-auto")}
      />
    </div>
  );
}

/* ───────────── Photos ───────────── */

/** Emplacement « Photo à venir » (photo non fournie). */
export function PhotoSoon({ className, label }) {
  const { t } = useTranslation();
  return (
    <span
      className={cx(
        "flex size-full flex-col items-center justify-center gap-2 bg-[repeating-linear-gradient(135deg,#eef2f9_0_14px,#e7ecf6_14px_28px)] text-center text-xs font-semibold text-brand/60",
        className,
      )}
    >
      <ImageOff className="size-6" strokeWidth={1.5} aria-hidden="true" />
      {label ?? t("photoSoon", { defaultValue: "Photo à venir" })}
    </span>
  );
}

/** Image recadrée qui remplit son cadre, ou « Photo à venir » si `src` est vide. */
export function Photo({ src, alt = "", position, className, eager = false }) {
  if (!src) return <PhotoSoon className={className} />;
  return (
    <Img
      src={src}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      style={position ? { objectPosition: position } : undefined}
      className={cx("size-full object-cover", className)}
    />
  );
}

/* ───────────── FAQ (accordéon natif) ───────────── */

/** items : [{ q, a }]. Accordéon <details> : accessible, sans JavaScript. */
export function FaqList({ items, className }) {
  return (
    <div className={cx("grid gap-3", className)}>
      {items.map((item) => (
        <details
          key={item.q}
          className="group rounded-2xl bg-white px-6 shadow-[0_16px_32px_-28px_rgba(1,49,131,0.35)] ring-1 ring-line/70 open:shadow-[0_24px_48px_-32px_rgba(1,49,131,0.35)]"
        >
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 font-semibold text-ink [&::-webkit-details-marker]:hidden">
            {item.q}
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-brand-soft text-brand transition-transform duration-300 group-open:rotate-45">
              <Plus className="size-4" strokeWidth={2.25} aria-hidden="true" />
            </span>
          </summary>
          <p className="pb-6 text-[15px] leading-relaxed text-ink/70">{item.a}</p>
        </details>
      ))}
    </div>
  );
}

/* ───────────── Pastilles ───────────── */

export function Chip({ children, className, icon: Icon }) {
  return (
    <span
      className={cx(
        "inline-flex items-center gap-1.5 rounded-full bg-surface px-3.5 py-1.5 text-sm font-medium text-ink/80 ring-1 ring-line",
        className,
      )}
    >
      {Icon && <Icon className="size-3.5 text-gold-dark" aria-hidden="true" />}
      {children}
    </span>
  );
}

/** Défilement doux vers une ancre de la page (ex. le formulaire). */
export function scrollToId(id) {
  if (typeof document === "undefined") return;
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
}
