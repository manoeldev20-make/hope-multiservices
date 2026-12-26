import {
  ArrowUpRight,
  Building2,
  CarFront,
  CalendarSync,
  Check,
  FileSignature,
  FileText,
  GraduationCap,
  MessageSquareText,
  SearchCheck,
  ShieldCheck,
  Wrench,
} from "lucide-react";
import { useTranslation } from "react-i18next";

import cleaningImage from "~/assets/images/b2b-cleaning.webp";
import conciergeImage from "~/assets/images/b2b-concierge.webp";
import fleetImage from "~/assets/images/b2b-fleet.webp";
import heroImage from "~/assets/images/b2b-hero.webp";
import hostessImage from "~/assets/images/hotesses-entreprise.webp";
import { WhatsAppIcon } from "~/components/icons/WhatsAppIcon";
import { ButtonLink } from "~/components/ui/Button";
import { SectionHeading } from "~/components/ui/SectionHeading";
import { getBrand } from "~/config/brands";
import { site } from "~/config/site";
import { useLocale } from "~/hooks/useLocale";
import { cx } from "~/lib/cx";
import { localePath, whatsappUrl } from "~/lib/links";

/*
  Page Entreprises (B2B), dans le style du site : TDR §3 (cible entreprises, bureaux,
  hôtels, résidences : contrat-cadre, devis rapide, références, niveau de service)
  et §5 (devis B2B : entreprise, surface, fréquence).
  Photos provisoires Pexels (sources dans docs/FICHE_REFERENCE.md).
*/

export const FORM_ID = "devis-entreprise";

const fadeUp = (ms) => ({ style: { animationDelay: `${ms}ms` } });

/** Fait défiler jusqu'au formulaire, avec l'offre éventuellement présélectionnée. */
function goToForm(onPick, offer) {
  if (offer) onPick(offer);
  document.getElementById(FORM_ID)?.scrollIntoView({ behavior: "smooth", block: "start" });
}

/* ───────────── 1. Bandeau : texte à gauche, photo à droite ───────────── */

const TRUST = [
  { key: "contract", icon: FileSignature },
  { key: "staff", icon: GraduationCap },
  { key: "insured", icon: ShieldCheck },
];

export function BusinessHero() {
  const { t } = useTranslation();

  return (
    <section aria-labelledby="b2b-title" className="px-1 pt-1">
      <div className="grid overflow-hidden rounded-[28px] bg-white lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] xl:rounded-[34px]">
        <div className="px-6 pt-12 pb-10 sm:px-10 sm:pt-16 lg:py-20 lg:pl-14 xl:py-24 xl:pl-20">
          <p
            {...fadeUp(80)}
            className="flex items-center gap-4 text-[11px] font-semibold tracking-[0.2em] text-muted uppercase motion-safe:animate-fade-up sm:text-xs sm:tracking-[0.24em]"
          >
            {t("b2b.hero.eyebrow")}
            <span className="h-px w-10 shrink-0 bg-gold sm:w-16" aria-hidden="true" />
          </p>
          <h1
            id="b2b-title"
            {...fadeUp(160)}
            className="mt-5 text-[2.4rem] leading-[1.05] font-bold tracking-[-0.035em] text-ink motion-safe:animate-fade-up sm:text-[3.4rem] xl:text-[4rem]"
          >
            {t("b2b.hero.titleStart")}{" "}
            <span className="text-brand">{t("b2b.hero.titleHighlight")}</span>
          </h1>
          <p
            {...fadeUp(240)}
            className="mt-6 max-w-[34rem] text-base leading-relaxed text-ink/70 motion-safe:animate-fade-up sm:text-lg"
          >
            {t("b2b.hero.text")}
          </p>
          <div
            {...fadeUp(320)}
            className="mt-8 flex flex-col gap-3 motion-safe:animate-fade-up sm:flex-row sm:items-center sm:gap-5"
          >
            <ButtonLink
              href={`#${FORM_ID}`}
              className="justify-between sm:justify-start"
              data-track="quote_click"
              data-service="b2b"
            >
              {t("b2b.hero.cta")}
            </ButtonLink>
            <ButtonLink
              href={whatsappUrl(site.contact.whatsapp, t("whatsappMessage", { page: t("pages.business") }))}
              target="_blank"
              rel="noopener noreferrer"
              variant="secondary"
              icon={WhatsAppIcon}
              className="justify-center"
              data-track="whatsapp_click"
              data-service="b2b"
            >
              {t("cta.whatsapp")}
            </ButtonLink>
          </div>
          <ul
            {...fadeUp(400)}
            className="mt-10 flex flex-wrap gap-x-6 gap-y-3 border-t border-line pt-6 motion-safe:animate-fade-up"
          >
            {TRUST.map(({ key, icon: Icon }) => (
              <li key={key} className="flex items-center gap-2.5 text-sm font-semibold text-ink">
                <Icon className="size-5 text-gold" strokeWidth={1.75} aria-hidden="true" />
                {t(`b2b.hero.trust.${key}`)}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative min-h-[300px] sm:min-h-[380px] lg:min-h-full">
          <img
            src={heroImage}
            alt={t("b2b.hero.imageAlt")}
            fetchPriority="high"
            className="absolute inset-0 size-full object-cover object-[35%_50%] motion-safe:animate-hero-zoom"
          />
        </div>
      </div>
    </section>
  );
}

/* ───────────── 2. Les 4 offres B2B ───────────── */

const OFFERS = [
  { key: "cleaning", brand: "care-clean", image: cleaningImage, position: "50% 60%" },
  { key: "concierge", brand: "conciergerie", image: conciergeImage, position: "50% 50%" },
  // Depuis le 18/12/2026, la location de véhicules fait partie de Hope Conciergerie (plus de marque Hope Location)
  { key: "fleet", brand: "conciergerie", icon: CarFront, image: fleetImage, position: "60% 50%" },
  // Page dédiée, avec son propre formulaire de devis (to)
  { key: "hostess", brand: "hotesses-accueil", image: hostessImage, position: "20% 40%", to: "/hotesses-accueil" },
];

export function BusinessOffers({ onPick }) {
  const { t } = useTranslation();
  const locale = useLocale();

  return (
    <section aria-labelledby="b2b-offers-title" className="px-4 py-20 sm:px-6 sm:py-28">
      <div className="mx-auto max-w-6xl">
        <SectionHeading
          id="b2b-offers-title"
          eyebrow={t("b2b.offers.eyebrow")}
          titleStart={t("b2b.offers.titleStart")}
          titleHighlight={t("b2b.offers.titleHighlight")}
          text={t("b2b.offers.text")}
        />

        <ul className="mt-14 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          {OFFERS.map(({ key, brand: brandId, icon, image, position, to }) => {
            const brand = getBrand(brandId);
            const Icon = icon ?? brand.icon;
            const title = t(`b2b.offers.items.${key}.title`);
            return (
              <li
                key={key}
                className="flex flex-col overflow-hidden rounded-3xl bg-white shadow-[0_24px_48px_-32px_rgba(1,49,131,0.35)]"
              >
                <div className="relative aspect-[4/3]">
                  <img
                    src={image}
                    alt={t(`b2b.offers.items.${key}.alt`)}
                    loading="lazy"
                    style={{ objectPosition: position }}
                    className="absolute inset-0 size-full object-cover"
                  />
                  <span className="absolute bottom-3 left-3 inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-brand">
                    <Icon className="size-3.5 text-gold" aria-hidden="true" />
                    {brand.name}
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-7 xl:p-6">
                  <h3 className="font-sans text-xl font-bold tracking-[-0.01em] text-ink">
                    {title}
                  </h3>
                  <ul className="mt-5 grid flex-1 content-start gap-3">
                    {t(`b2b.offers.items.${key}.points`, { returnObjects: true }).map((point) => (
                      <li key={point} className="flex items-start gap-3">
                        <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-brand-soft text-brand">
                          <Check className="size-3" strokeWidth={3} aria-hidden="true" />
                        </span>
                        <span className="text-[15px] leading-relaxed text-ink/75">{point}</span>
                      </li>
                    ))}
                  </ul>
                  {to ? (
                    <ButtonLink to={localePath(to, locale)} size="sm" className="mt-7 self-start">
                      {t("b2b.offers.more")}
                    </ButtonLink>
                  ) : (
                    <button
                      type="button"
                      onClick={() => goToForm(onPick, title)}
                      className="group mt-7 inline-flex items-center gap-3 self-start rounded-full bg-brand py-1 pr-1 pl-5 text-sm font-semibold text-white transition-colors hover:bg-brand-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                    >
                      {t("b2b.offers.cta")}
                      <span className="grid size-8 place-items-center rounded-full bg-white text-brand">
                        <ArrowUpRight
                          className="size-4 transition-transform duration-300 group-hover:rotate-45"
                          strokeWidth={2.25}
                          aria-hidden="true"
                        />
                      </span>
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

/* ───────────── 3. Pourquoi nous choisir : bande bleue ───────────── */

const WHY = [
  { key: "contract", icon: FileText },
  { key: "staff", icon: GraduationCap },
  { key: "insured", icon: ShieldCheck },
  { key: "frequency", icon: CalendarSync },
  { key: "group", icon: Building2 },
];

export function BusinessWhy() {
  const { t } = useTranslation();
  return (
    <section aria-labelledby="b2b-why-title" className="px-1">
      <div className="rounded-[28px] bg-brand px-5 py-16 sm:px-10 sm:py-20 xl:rounded-[34px] xl:py-24">
        <div className="mx-auto max-w-6xl">
          <SectionHeading
            id="b2b-why-title"
            dark
            eyebrow={t("b2b.why.eyebrow")}
            titleStart={t("b2b.why.titleStart")}
            titleHighlight={t("b2b.why.titleHighlight")}
          />
          <ul className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {WHY.map(({ key, icon: Icon }) => (
              <li
                key={key}
                className="rounded-2xl bg-white/[0.06] p-6 ring-1 ring-white/10 transition-colors hover:bg-white/10"
              >
                <span className="grid size-11 place-items-center rounded-xl bg-gold text-brand">
                  <Icon className="size-5" strokeWidth={1.9} aria-hidden="true" />
                </span>
                <p className="mt-5 text-base leading-snug font-semibold text-white">
                  {t(`b2b.why.points.${key}.title`)}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-white/70">
                  {t(`b2b.why.points.${key}.text`)}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/* ───────────── 4. Comment ça se passe : 4 étapes ───────────── */

const STEPS = [
  { key: "request", icon: MessageSquareText },
  { key: "study", icon: SearchCheck },
  { key: "contract", icon: FileSignature },
  { key: "service", icon: Wrench },
];

export function BusinessSteps() {
  const { t } = useTranslation();
  return (
    <section aria-labelledby="b2b-steps-title" className="px-4 pt-20 sm:px-6 sm:pt-28">
      <div className="mx-auto max-w-6xl">
        <SectionHeading
          id="b2b-steps-title"
          eyebrow={t("b2b.steps.eyebrow")}
          titleStart={t("b2b.steps.titleStart")}
          titleHighlight={t("b2b.steps.titleHighlight")}
        />
        <ol className="relative mt-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          <span
            aria-hidden="true"
            className="absolute top-8 right-[12.5%] left-[12.5%] hidden h-px bg-[repeating-linear-gradient(90deg,var(--color-gold)_0_8px,transparent_8px_16px)] lg:block"
          />
          {STEPS.map(({ key, icon: Icon }, i) => (
            <li key={key} className="relative flex flex-col items-center text-center">
              <span className="relative grid size-16 place-items-center rounded-full bg-white text-brand shadow-[0_16px_32px_-20px_rgba(1,49,131,0.45)] ring-1 ring-line">
                <Icon className="size-7" strokeWidth={1.6} aria-hidden="true" />
                <span className="absolute -top-1 -right-1 grid size-6 place-items-center rounded-full bg-gold text-[11px] font-bold text-brand">
                  {i + 1}
                </span>
              </span>
              <h3 className="mt-6 font-sans text-lg font-bold text-ink">
                {t(`b2b.steps.items.${key}.title`)}
              </h3>
              <p className="mt-2 max-w-[16rem] text-[15px] leading-relaxed text-ink/65">
                {t(`b2b.steps.items.${key}.text`)}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ───────────── 5. Formulaire de devis entreprise (vers WhatsApp) ───────────── */

const fieldClass =
  "w-full rounded-xl border border-line bg-brand-soft/60 px-4 text-[15px] text-ink transition-colors focus:border-brand focus:bg-white focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand/40";

function Field({ label, required, className, children }) {
  return (
    <label className={cx("block", className)}>
      <span className="mb-1.5 block text-sm font-medium text-ink">
        {label}
        {required && <span className="text-gold-dark"> *</span>}
      </span>
      {children}
    </label>
  );
}

export function BusinessQuoteForm({ values, setValues }) {
  const { t } = useTranslation();
  const set = (key) => (event) => setValues((v) => ({ ...v, [key]: event.target.value }));
  const offers = OFFERS.map(({ key }) => t(`b2b.offers.items.${key}.title`));

  const onSubmit = (event) => {
    event.preventDefault();
    const lines = Object.entries(values)
      .filter(([, value]) => value.trim())
      .map(([key, value]) => `${t(`b2b.form.labels.${key}`)} : ${value.trim()}`);
    const message = [t("b2b.form.messageIntro"), "", ...lines].join("\n");
    window.open(whatsappUrl(site.contact.whatsapp, message), "_blank", "noopener,noreferrer");
  };

  const input = (key, props = {}) => (
    <input value={values[key]} onChange={set(key)} className={cx(fieldClass, "h-12")} {...props} />
  );

  return (
    <section id={FORM_ID} aria-labelledby="b2b-form-title" className="scroll-mt-24 px-1 py-1">
      <div className="rounded-[28px] bg-white px-4 py-16 sm:px-8 sm:py-20 xl:rounded-[34px]">
        <div className="mx-auto max-w-4xl rounded-3xl bg-gold-soft/60 p-6 shadow-[0_24px_60px_-30px_rgba(1,49,131,0.3)] ring-1 ring-gold/20 sm:p-10 lg:p-12">
          <p className="text-xs font-bold tracking-[0.22em] text-gold-dark uppercase">
            {t("b2b.form.eyebrow")}
          </p>
          <h2
            id="b2b-form-title"
            className="mt-4 text-[2rem] leading-tight font-semibold tracking-[-0.02em] text-ink sm:text-[2.4rem]"
          >
            {t("b2b.form.title")}
          </h2>
          <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-muted">
            {t("b2b.form.text")}
          </p>

          <form onSubmit={onSubmit} className="mt-8 grid gap-4 sm:grid-cols-2">
            <Field label={t("b2b.form.company")} required>
              {input("company", { type: "text", required: true, autoComplete: "organization" })}
            </Field>
            <Field label={t("b2b.form.name")} required>
              {input("name", { type: "text", required: true, autoComplete: "name" })}
            </Field>
            <Field label={t("b2b.form.phone")} required>
              {input("phone", {
                type: "tel",
                required: true,
                autoComplete: "tel",
                inputMode: "tel",
              })}
            </Field>
            <Field label={t("b2b.form.email")}>
              {input("email", { type: "email", autoComplete: "email" })}
            </Field>
            <Field label={t("b2b.form.service")} required>
              <select
                required
                value={values.service}
                onChange={set("service")}
                className={cx(fieldClass, "h-12 pr-10")}
              >
                <option value="" disabled>
                  {t("b2b.form.servicePlaceholder")}
                </option>
                {offers.map((offer) => (
                  <option key={offer} value={offer}>
                    {offer}
                  </option>
                ))}
                <option value={t("b2b.form.several")}>{t("b2b.form.several")}</option>
              </select>
            </Field>
            <Field label={t("b2b.form.surface")}>
              {input("surface", { type: "number", min: 0, inputMode: "numeric" })}
            </Field>
            <Field label={t("b2b.form.frequency")}>
              <select
                value={values.frequency}
                onChange={set("frequency")}
                className={cx(fieldClass, "h-12 pr-10")}
              >
                <option value="">—</option>
                {t("b2b.form.frequencies", { returnObjects: true }).map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </Field>
            <Field label={t("b2b.form.city")}>
              {input("city", { type: "text", autoComplete: "address-level2" })}
            </Field>
            <Field label={t("b2b.form.message")} className="sm:col-span-2">
              <textarea
                rows={5}
                value={values.message}
                onChange={set("message")}
                className={cx(fieldClass, "resize-y py-3")}
              />
            </Field>

            <label className="flex items-start gap-3 text-sm leading-relaxed text-muted sm:col-span-2">
              <input type="checkbox" required className="mt-1 size-4 shrink-0 accent-[#013183]" />
              <span>{t("b2b.form.consent")}</span>
            </label>

            <div className="flex flex-col gap-3 sm:col-span-2 sm:flex-row sm:items-center sm:gap-5">
              <button
                type="submit"
                data-track="quote_click"
                data-service="b2b-form"
                className="group inline-flex shrink-0 items-center justify-between gap-4 self-start rounded-full bg-brand py-1.5 pr-1.5 pl-6 text-[15px] font-semibold whitespace-nowrap text-white shadow-[0_10px_24px_-12px_rgba(1,49,131,0.6)] transition-colors hover:bg-brand-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
              >
                <span className="flex items-center gap-2.5">
                  <WhatsAppIcon className="size-5" />
                  {t("b2b.form.submit")}
                </span>
                <span className="grid size-10 place-items-center rounded-full bg-white text-brand">
                  <ArrowUpRight
                    className="size-[18px] transition-transform duration-300 group-hover:rotate-45"
                    strokeWidth={2.25}
                    aria-hidden="true"
                  />
                </span>
              </button>
              <p className="text-xs leading-relaxed text-muted">{t("b2b.form.note")}</p>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
