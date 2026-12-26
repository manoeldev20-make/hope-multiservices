import { ArrowRight, ArrowUpRight, Check, Clock, House, Phone } from "lucide-react";
import { Link, useLocation, useSearchParams } from "react-router";
import { useTranslation } from "react-i18next";

import wavigoLogo from "~/assets/brand/wavigo-logo.png";
import { WhatsAppIcon } from "~/components/icons/WhatsAppIcon";
import { ButtonLink } from "~/components/ui/Button";
import { iconFor } from "~/components/ui/icons";
import { Breadcrumbs, Photo, Section } from "~/components/ui/Page";
import { getBrand, wavigoTheme } from "~/config/brands";
import { visibleNav } from "~/config/campaign";
import { site } from "~/config/site";
import { hubImages, hubPositions, hubs } from "~/content/hubs";
import { useContent } from "~/hooks/useContent";
import { useLocale } from "~/hooks/useLocale";
import { cx } from "~/lib/cx";
import { greeting } from "~/lib/forms";
import { brandLink, localePath, stripLocale, whatsappUrl } from "~/lib/links";

/* En-tête simple des pages d'orientation (carte blanche, fil d'Ariane, titre) */
function SimpleHeader({ id, crumb, eyebrow, title, highlight, text, children }) {
  return (
    <section aria-labelledby={id} className="px-1 pt-1">
      <div className="rounded-[28px] bg-white px-5 pt-8 pb-14 sm:px-10 lg:px-12 xl:rounded-[34px] xl:pb-20">
        <div className="mx-auto max-w-6xl">
          <Breadcrumbs items={[{ label: crumb }]} />
          <div className="mx-auto mt-10 max-w-3xl text-center">
            <p className="text-[11px] font-semibold tracking-[0.2em] text-muted uppercase sm:text-xs sm:tracking-[0.24em]">{eyebrow}</p>
            <h1 id={id} className="mt-4 text-[2.3rem] leading-[1.08] font-bold tracking-[-0.035em] text-ink sm:text-[3.25rem]">
              {title} {highlight && <span className="text-brand">{highlight}</span>}
            </h1>
            {text && <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-ink/70 sm:text-lg">{text}</p>}
            <span aria-hidden="true" className="mx-auto mt-7 block h-[3px] w-14 rounded-full bg-gold" />
          </div>
          {children}
        </div>
      </div>
    </section>
  );
}

/* ───────────── Nos services ───────────── */

export function ServicesPage() {
  const c = useContent(hubs).services;
  const locale = useLocale();
  const wavigo = getBrand("wavigo");

  return (
    <>
      <SimpleHeader id="services-title" crumb={c.eyebrow} eyebrow={c.eyebrow} title={c.title} highlight={c.highlight} text={c.text}>
        <ul className="mt-14 grid gap-5 md:grid-cols-2 lg:gap-6">
          {["care-clean", "conciergerie", "signature", "hotesses-accueil"].map((id) => {
            const brand = getBrand(id);
            const detail = c.brands[id];
            const Icon = brand.icon;
            const dark = brand.premium;
            return (
              <li
                key={id}
                className={cx(
                  "flex flex-col overflow-hidden rounded-3xl shadow-[0_24px_48px_-32px_rgba(1,49,131,0.35)]",
                  dark ? "bg-brand text-white" : "bg-white ring-1 ring-line/70",
                )}
              >
                <div className="h-52 overflow-hidden bg-surface lg:h-60">
                  <Photo src={hubImages[id]} alt={brand.name} position={hubPositions[id]} />
                </div>
                <div className="flex flex-1 flex-col p-7">
                  <span className={cx("grid size-12 place-items-center rounded-xl", dark ? "bg-white/10 text-gold" : "bg-brand-soft text-brand")}>
                    <Icon className="size-6" strokeWidth={1.7} aria-hidden="true" />
                  </span>
                  <h2 className={cx("mt-5 text-2xl font-bold tracking-[-0.02em]", dark ? "text-white" : "text-ink")}>{brand.name}</h2>
                  <ul className="mt-5 grid flex-1 gap-2.5">
                    {detail.points.map((p) => (
                      <li key={p} className={cx("flex items-start gap-2.5 text-[15px]", dark ? "text-white/85" : "text-ink/80")}>
                        <Check className={cx("mt-0.5 size-4 shrink-0", dark ? "text-gold" : "text-gold-dark")} strokeWidth={2.75} aria-hidden="true" />
                        {p}
                      </li>
                    ))}
                  </ul>
                  <div className={cx("mt-7 flex flex-wrap items-center gap-x-5 gap-y-3 border-t pt-6", dark ? "border-white/10" : "border-line")}>
                    <ButtonLink {...brandLink(brand, locale)} size="sm" variant={dark ? "light" : "primary"}>
                      {c.discover}
                    </ButtonLink>
                    {detail.links.map((l) => (
                      <Link key={l.label} to={localePath(l.to, locale)} className={cx("text-sm font-semibold underline-offset-4 hover:underline", dark ? "text-gold" : "text-brand")}>
                        {l.label}
                      </Link>
                    ))}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>

        {/* Partenaire Wavigo : sa propre charte */}
        <a
          {...brandLink(wavigo, locale)}
          className="group relative isolate mt-6 flex flex-col items-center gap-5 overflow-hidden rounded-3xl px-7 py-12 text-center text-white sm:py-14"
          style={{ backgroundColor: wavigoTheme.deep }}
          data-track="wavigo_click"
        >
          <img src={hubImages.wavigo} alt="" className="absolute inset-0 -z-10 size-full object-cover opacity-25 transition-opacity group-hover:opacity-35" />
          <img src={wavigoLogo} alt="WaviGo" className="h-12 w-auto rounded-lg" />
          <span>
            <span className="block text-[11px] font-bold tracking-[0.18em] uppercase" style={{ color: wavigoTheme.gold }}>
              {c.wavigo.eyebrow}
            </span>
            <span className="mt-2 block text-2xl font-semibold sm:text-3xl">
              {c.wavigo.title}{" "}
              <em className="font-normal" style={{ color: wavigoTheme.gold }}>
                {c.wavigo.highlight}
              </em>
            </span>
            <span className="mt-2 block text-sm text-white/80">{c.wavigo.text}</span>
          </span>
          <span className="inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-bold" style={{ backgroundColor: wavigoTheme.gold, color: wavigoTheme.deep }}>
            {c.wavigo.cta}
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </span>
        </a>

        <div className="mt-6 flex flex-col items-start justify-between gap-5 rounded-3xl bg-gold-soft p-7 ring-1 ring-gold/25 sm:flex-row sm:items-center sm:p-9">
          <div>
            <h2 className="text-xl font-bold text-ink">{c.business.title}</h2>
            <p className="mt-1 text-[15px] text-ink/70">{c.business.text}</p>
          </div>
          <ButtonLink to={localePath("/entreprises", locale)} className="shrink-0">
            {c.business.cta}
          </ButtonLink>
        </div>
      </SimpleHeader>
    </>
  );
}

/* ───────────── Demander un devis ───────────── */

export function QuotePage() {
  const c = useContent(hubs).quote;
  const locale = useLocale();
  const [params] = useSearchParams();
  const focus = params.get("service");
  const wavigo = getBrand("wavigo");

  return (
    <SimpleHeader id="quote-title" crumb={c.breadcrumb} eyebrow={c.eyebrow} title={c.title} highlight={c.highlight} text={c.text}>
      <ul className="mt-14 grid gap-5 md:grid-cols-2 lg:gap-6">
        {c.groups.map((group) => {
          const active = focus && (group.id === focus || group.alsoFor?.includes(focus));
          return (
            <li
              key={group.id}
              className={cx(
                "overflow-hidden rounded-3xl bg-white shadow-[0_24px_48px_-32px_rgba(1,49,131,0.35)] ring-1 transition",
                active ? "ring-2 ring-gold" : "ring-line/70",
              )}
            >
              <div className="relative h-36 overflow-hidden">
                <Photo src={hubImages[group.id]} alt="" position={hubPositions[group.id]} />
                <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-brand-dark/85 to-transparent" />
                <h2 className="absolute inset-x-5 bottom-4 text-lg font-bold text-white">{group.brand}</h2>
              </div>
              <ul className="p-3">
                {group.choices.map((choice) => {
                  const Icon = iconFor(choice.icon);
                  return (
                    <li key={choice.title}>
                      <Link to={localePath(choice.to, locale)} className="group flex items-center gap-3 rounded-2xl px-4 py-3.5 transition-colors hover:bg-surface">
                        <Icon className="size-5 shrink-0 text-gold-dark" aria-hidden="true" />
                        <span className="flex-1 text-[15px] font-semibold text-ink">{choice.title}</span>
                        <ArrowRight className="size-4 text-muted transition group-hover:translate-x-0.5 group-hover:text-brand" aria-hidden="true" />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </li>
          );
        })}
      </ul>

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <a {...brandLink(wavigo, locale)} className="flex items-center justify-center gap-4 rounded-3xl p-6 text-center text-white transition-opacity hover:opacity-95" style={{ backgroundColor: wavigoTheme.deep }} data-track="wavigo_click">
          <img src={wavigoLogo} alt="" className="h-9 w-auto rounded-md" />
          <span className="text-left">
            <span className="block font-bold">{c.wavigo.title}</span>
            <span className="block text-sm" style={{ color: wavigoTheme.mist }}>
              {c.wavigo.text}
            </span>
          </span>
        </a>
        <div className="flex flex-col items-center justify-center gap-4 rounded-3xl bg-brand p-6 text-center text-white sm:flex-row">
          <span className="text-white/80">{c.other}</span>
          <a
            href={whatsappUrl(site.contact.whatsapp, `${greeting(locale)}${c.whatsappMessage}`)}
            target="_blank"
            rel="noopener noreferrer"
            data-track="whatsapp_click"
            className="inline-flex h-11 items-center gap-2 rounded-full bg-gold px-5 text-sm font-bold text-brand hover:bg-[#dcbb4f]"
          >
            <WhatsAppIcon className="size-5" />
            WhatsApp
          </a>
          {site.contact.phone && (
            <a href={`tel:${site.contact.phone.replace(/\s/g, "")}`} className="flex items-center gap-1.5 text-sm font-semibold text-gold" data-track="phone_click">
              <Phone className="size-4" aria-hidden="true" />
              {site.contact.phone}
            </a>
          )}
        </div>
      </div>
    </SimpleHeader>
  );
}

/* ───────────── Pages d'attente ───────────── */

export function ComingSoonPage() {
  const c = useContent(hubs).soon;
  const locale = useLocale();
  const path = stripLocale(useLocation().pathname).replace(/\/$/, "");
  const page = c.pages[path] ?? c.pages["/faq"];

  return (
    <SimpleHeader id="soon-title" crumb={page.title} eyebrow={page.eyebrow} title={page.title} text={page.text}>
      <div className="mx-auto mt-10 flex max-w-xl flex-col items-center">
        <span className="inline-flex items-center gap-2 rounded-full bg-gold-soft px-4 py-1.5 text-sm font-semibold text-gold-dark ring-1 ring-gold/25">
          <Clock className="size-4" aria-hidden="true" />
          {c.badge}
        </span>
        <ul className="mt-8 grid w-full gap-2">
          {page.links.map((l) => {
            const Icon = iconFor(l.icon);
            return (
              <li key={l.label}>
                <Link to={localePath(l.to, locale)} className="group flex items-center gap-3 rounded-2xl bg-surface px-5 py-4 transition-colors hover:bg-brand-soft">
                  <Icon className="size-5 text-gold-dark" aria-hidden="true" />
                  <span className="flex-1 font-semibold text-ink">{l.label}</span>
                  <ArrowRight className="size-4 text-muted transition group-hover:translate-x-0.5 group-hover:text-brand" aria-hidden="true" />
                </Link>
              </li>
            );
          })}
        </ul>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <ButtonLink href={whatsappUrl(site.contact.whatsapp, `${greeting(locale)}${page.title}.`)} variant="secondary" icon={WhatsAppIcon} target="_blank" rel="noopener noreferrer">
            {c.whatsapp}
          </ButtonLink>
          <ButtonLink to={localePath("/", locale)}>{c.home}</ButtonLink>
        </div>
      </div>
    </SimpleHeader>
  );
}

/* ───────────── Page introuvable ───────────── */

export function NotFoundPage() {
  const c = useContent(hubs).notFound;
  const locale = useLocale();
  const { t } = useTranslation();
  return (
    <Section>
      <div className="mx-auto max-w-xl text-center">
        <p className="text-7xl font-bold tracking-[-0.04em] text-brand sm:text-8xl">404</p>
        <h1 className="mt-4 text-2xl font-bold tracking-[-0.02em] text-ink sm:text-3xl">{c.title}</h1>
        <p className="mt-3 text-[15px] text-muted">{c.text}</p>
        <ul className="mt-8 flex flex-wrap justify-center gap-2">
          {visibleNav()
            .filter((i) => i.path)
            .map((item) => (
              <li key={item.key}>
                <Link to={localePath(item.path, locale)} className="block rounded-full bg-surface px-4 py-2 text-sm font-semibold text-ink ring-1 ring-line hover:text-brand">
                  {t(`nav.${item.key}`)}
                </Link>
              </li>
            ))}
          <li>
            <Link to={localePath("/services", locale)} className="block rounded-full bg-surface px-4 py-2 text-sm font-semibold text-ink ring-1 ring-line hover:text-brand">
              {t("nav.services")}
            </Link>
          </li>
        </ul>
        <ButtonLink to={localePath("/", locale)} icon={House} arrow={false} className="mt-8 px-6 py-3.5">
          {c.home}
        </ButtonLink>
      </div>
    </Section>
  );
}
