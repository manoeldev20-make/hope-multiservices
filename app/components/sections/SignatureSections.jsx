import { Gem, LockKeyhole, Sparkles } from "lucide-react";
import { useTranslation } from "react-i18next";

import hero960 from "~/assets/images/hero-signature-960.webp";
import hero1920 from "~/assets/images/hero-signature-1920.webp";
import sigArrival from "~/assets/images/sig-arrival.webp";
import sigButler from "~/assets/images/sig-butler.webp";
import sigDetail from "~/assets/images/sig-detail.webp";
import sigDining from "~/assets/images/sig-dining.webp";
import sigEvents from "~/assets/images/sig-events.webp";
import sigFlowers from "~/assets/images/sig-flowers.webp";
import sigHome from "~/assets/images/sig-home.webp";
import sigIntro from "~/assets/images/sig-intro.webp";
import sigPrivate from "~/assets/images/sig-private.webp";
import sigSpace from "~/assets/images/sig-space.webp";
import sigVip from "~/assets/images/sig-vip.webp";
import monogram from "~/assets/brand/monogramme-hm.svg";
import { WhatsAppIcon } from "~/components/icons/WhatsAppIcon";
import { ButtonLink } from "~/components/ui/Button";
import { Img } from "~/components/ui/Img";
import { site } from "~/config/site";
import { useQuoteLink } from "~/hooks/useQuoteLink";
import { cx } from "~/lib/cx";
import { whatsappUrl } from "~/lib/links";

/*
  Page Hope Signature (pôle premium) : composition inspirée de la référence
  « Luxury » du 09/12/2026, aux couleurs Hope Multiservices (bleu, or, neutres).
  TDR : univers plus sobre, services, devis confidentiel, AUCUN prix affiché.
  PHOTOS PROVISOIRES : Pexels (licence gratuite), sources dans docs/FICHE_REFERENCE.md.
*/

const fadeUp = (ms) => ({ style: { animationDelay: `${ms}ms` } });

const eyebrowClass = "text-xs font-bold tracking-[0.22em] text-gold-dark uppercase";

/** Petite ligne d'introduction dorée (texte foncé pour le contraste sur fond clair). */
function Eyebrow({ children, className }) {
  return <p className={cx(eyebrowClass, className)}>{children}</p>;
}

/* ───────────── 1. Bandeau d'accueil : photo pleine largeur, texte centré ───────────── */

export function SignatureHero() {
  const { t } = useTranslation();
  const quote = useQuoteLink();

  return (
    <section aria-labelledby="signature-title" className="px-1 pt-1">
      <div className="relative isolate grid min-h-[540px] place-items-center overflow-hidden rounded-[28px] px-6 py-24 text-center sm:min-h-[600px] lg:min-h-[min(80vh,720px)] xl:rounded-[34px]">
        <Img
          src={hero1920}
          srcSet={`${hero960} 960w, ${hero1920} 1920w`}
          sizes="100vw"
          alt={t("signature.hero.imageAlt")}
          fetchPriority="high"
          className="absolute inset-0 -z-20 size-full object-cover object-[50%_35%] motion-safe:animate-hero-zoom"
        />
        {/* Voile bleu de la marque, plus dense au centre pour la lisibilité */}
        <span
          aria-hidden="true"
          className="sig-veil absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_center,rgba(1,38,106,0.7),rgba(1,38,106,0.42)_70%)]"
        />

        <div className="max-w-3xl">
          <p
            {...fadeUp(80)}
            className="flex items-center justify-center gap-3 text-[11px] font-semibold tracking-[0.18em] text-white/85 uppercase motion-safe:animate-fade-up sm:gap-4 sm:text-xs sm:tracking-[0.3em]"
          >
            <span className="hidden h-px w-12 bg-gold sm:block" aria-hidden="true" />
            {t("signature.hero.eyebrow")}
            <span className="hidden h-px w-12 bg-gold sm:block" aria-hidden="true" />
          </p>
          <h1
            id="signature-title"
            {...fadeUp(160)}
            className="mt-6 text-[2.25rem] leading-[1.1] font-semibold tracking-[0.02em] text-white uppercase motion-safe:animate-fade-up sm:text-5xl lg:text-6xl"
          >
            <span className="block">{t("signature.hero.titleStart")}</span>
            <span className="block text-gold">{t("signature.hero.titleHighlight")}</span>
          </h1>
          <p
            {...fadeUp(220)}
            className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-white/85 motion-safe:animate-fade-up sm:text-lg"
          >
            {t("signature.hero.text")}
          </p>
          <div {...fadeUp(300)} className="mt-9 motion-safe:animate-fade-up">
            <ButtonLink
              {...quote("Hope Signature")}
              variant="gold"
              arrow={false}
              className="px-7 py-3.5 tracking-[0.04em]"
              data-track="quote_click"
              data-service="signature"
            >
              {t("signature.hero.cta")}
            </ButtonLink>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ───────────── 2. Présentation : texte à gauche, photo encadrée + carte à droite ───────────── */

export function SignatureIntro() {
  const { t } = useTranslation();

  return (
    <section aria-labelledby="signature-intro-title" className="px-1 pt-1">
      <div className="sig-frame rounded-[28px] bg-gold-soft px-5 py-16 sm:px-10 sm:py-20 lg:px-12 xl:rounded-[34px] xl:py-28">
        <div className="mx-auto grid max-w-6xl gap-14 lg:grid-cols-2 lg:items-center lg:gap-20">
          <div>
            <Eyebrow>{t("signature.intro.eyebrow")}</Eyebrow>
            <h2
              id="signature-intro-title"
              className="mt-5 text-[2rem] leading-[1.15] font-semibold tracking-[-0.02em] text-ink sm:text-[2.6rem]"
            >
              {t("signature.intro.title")}
            </h2>
            <p className="mt-6 text-base leading-relaxed text-muted sm:text-[17px]">
              {t("signature.intro.p1")}
            </p>
            <p className="mt-4 text-base leading-relaxed text-muted sm:text-[17px]">
              {t("signature.intro.p2")}
            </p>
            {/* Équivalent du « Recommended on » de la référence : la caution du groupe */}
            <p className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
              <span className="font-semibold text-ink">{t("signature.intro.brandOf")} :</span>
              <span className="font-semibold text-gold-dark">Hope Multiservices</span>
              <a
                href={site.group.url}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-ink/80 transition-colors hover:text-brand"
              >
                {t("signature.intro.group")}
              </a>
            </p>
          </div>

          {/* Photo dans un cadre doré décalé, carte bleue en surimpression */}
          <div className="relative mx-auto w-full max-w-[520px] pt-16 pr-4 pb-4 sm:pt-20">
            <span
              aria-hidden="true"
              className="absolute top-12 right-0 bottom-0 left-4 rounded-3xl border border-gold sm:top-16"
            />
            <Img
              src={sigIntro}
              alt={t("signature.intro.imageAlt")}
              loading="lazy"
              className="relative aspect-[4/3.4] w-full rounded-3xl object-cover"
            />
            <div className="absolute top-0 left-1/2 w-[82%] -translate-x-1/2 rounded-2xl bg-brand px-6 py-7 text-center text-white shadow-[0_24px_48px_-24px_rgba(1,38,106,0.7)] sm:px-8">
              <span className="flex justify-center gap-2 text-gold" aria-hidden="true">
                <Gem className="size-3.5" />
                <Gem className="size-3.5" />
                <Gem className="size-3.5" />
              </span>
              <p className="mt-3 text-sm font-bold tracking-[0.22em] uppercase">
                {t("signature.intro.cardTitle")}
              </p>
              <p className="mt-3 text-sm leading-relaxed text-white/80">
                {t("signature.intro.cardText")}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ───────────── 3. Pour qui : texte, grande photo, liste en surimpression, 2 engagements ───────────── */

const AUDIENCES = [
  { id: "private", thumb: sigHome },
  { id: "institutions", thumb: sigArrival, highlight: true },
  { id: "events", thumb: sigFlowers },
];

const PROMISES = [
  { id: "quote", image: sigDetail, icon: LockKeyhole },
  { id: "bespoke", image: sigSpace, icon: Sparkles },
];

export function SignatureAudiences() {
  const { t } = useTranslation();

  return (
    <section aria-labelledby="signature-audiences-title" className="px-1 pt-1">
      <div className="sig-frame rounded-[28px] bg-white px-5 py-16 sm:px-10 sm:py-20 lg:px-12 xl:rounded-[34px] xl:py-28">
        <div className="mx-auto max-w-6xl">
          <div className="grid gap-12 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:items-center lg:gap-14">
            <div>
              <Eyebrow>{t("signature.audiences.eyebrow")}</Eyebrow>
              <h2
                id="signature-audiences-title"
                className="mt-5 text-[2rem] leading-[1.15] font-semibold tracking-[-0.02em] text-ink sm:text-[2.6rem]"
              >
                {t("signature.audiences.title")}
              </h2>
              <p className="mt-6 text-base leading-relaxed text-muted sm:text-[17px]">
                {t("signature.audiences.text")}
              </p>
              {/* Équivalent de l'auteur de la référence : la marque, sans personne inventée */}
              <p className="mt-8 flex items-center gap-4">
                <span className="grid size-14 shrink-0 place-items-center rounded-full border border-line bg-white p-2.5">
                  <img src={monogram} alt="" className="size-full object-contain" />
                </span>
                <span className="leading-tight">
                  <span className="block font-semibold text-ink">Hope Signature</span>
                  <span className="block text-sm text-muted">
                    {t("signature.audiences.byline")}
                  </span>
                </span>
              </p>
            </div>

            {/* Grande photo + liste qui la chevauche (ordinateur) ; empilées sur mobile */}
            <div className="relative lg:min-h-[520px]">
              <Img
                src={sigDining}
                alt={t("signature.audiences.imageAlt")}
                loading="lazy"
                className="aspect-[4/3] w-full rounded-3xl object-cover sm:aspect-[16/10] lg:absolute lg:inset-y-0 lg:left-0 lg:aspect-auto lg:h-full lg:w-[58%]"
              />
              <ul className="relative mt-5 grid gap-4 lg:absolute lg:top-1/2 lg:right-0 lg:mt-0 lg:w-[62%] lg:-translate-y-1/2">
                {AUDIENCES.map(({ id, thumb, highlight }) => (
                  <li
                    key={id}
                    className={cx(
                      "flex items-center gap-4 rounded-2xl border p-2.5 pr-4 shadow-[0_18px_40px_-28px_rgba(1,49,131,0.45)] sm:gap-5",
                      highlight
                        ? "border-brand bg-brand text-white lg:-translate-x-6"
                        : "border-gold/40 bg-white",
                    )}
                  >
                    <Img
                      src={thumb}
                      alt=""
                      loading="lazy"
                      className="h-16 w-20 shrink-0 rounded-xl object-cover sm:h-[72px] sm:w-24"
                    />
                    <span className="min-w-0 flex-1 leading-tight">
                      <span
                        className={cx("block font-semibold", highlight ? "text-white" : "text-ink")}
                      >
                        {t(`signature.audiences.items.${id}.title`)}
                      </span>
                      <span
                        className={cx(
                          "mt-1 block text-sm",
                          highlight ? "text-white/75" : "text-muted",
                        )}
                      >
                        {t(`signature.audiences.items.${id}.text`)}
                      </span>
                    </span>
                    <span
                      className={cx(
                        "hidden shrink-0 rounded-md px-2.5 py-1 text-[11px] font-bold tracking-[0.06em] uppercase sm:block",
                        highlight ? "bg-gold text-brand" : "bg-gold-soft text-gold-dark",
                      )}
                    >
                      {t("signature.audiences.tag")}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Deux engagements, en cartes horizontales avec vignette (masqués sur mobile) */}
          <ul className="mt-16 hidden gap-5 md:grid md:grid-cols-2 lg:mt-20 lg:gap-8">
            {PROMISES.map(({ id, image, icon: Icon }) => (
              <li
                key={id}
                className="flex items-center gap-5 rounded-2xl bg-white p-3 pr-6 shadow-[0_22px_48px_-30px_rgba(1,49,131,0.4)] ring-1 ring-line"
              >
                <Img
                  src={image}
                  alt=""
                  loading="lazy"
                  className="h-24 w-24 shrink-0 rounded-xl object-cover sm:h-28 sm:w-32"
                />
                <div>
                  <p className="flex items-center gap-2 font-semibold text-ink">
                    <Icon className="size-4 text-gold-dark" aria-hidden="true" />
                    {t(`signature.promises.${id}.title`)}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-muted">
                    {t(`signature.promises.${id}.text`)}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/* ───────────── 4. Services : cartes photo, étiquette dorée, ouverture de WhatsApp ───────────── */

const SERVICES = [
  { id: "private", image: sigPrivate, position: "50% 40%" },
  { id: "butler", image: sigButler, position: "55% 50%" },
  { id: "vip", image: sigVip, position: "62% 50%" },
  { id: "events", image: sigEvents, position: "50% 55%" },
];

export function SignatureServices() {
  const { t } = useTranslation();
  const quote = useQuoteLink();

  return (
    <section id="prestations" aria-labelledby="signature-services-title" className="scroll-mt-24 px-1 pt-1">
      <div className="sig-frame rounded-[28px] bg-gold-soft px-5 py-16 sm:px-10 sm:py-20 lg:px-12 xl:rounded-[34px] xl:py-28">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <Eyebrow>{t("signature.services.eyebrow")}</Eyebrow>
              <h2
                id="signature-services-title"
                className="mt-5 text-[2rem] leading-[1.15] font-semibold tracking-[-0.02em] text-ink sm:text-[2.6rem]"
              >
                {t("signature.services.title")}
              </h2>
            </div>
            <ButtonLink
              {...quote("Hope Signature")}
              arrow={false}
              className="self-start px-6 py-3 sm:self-auto"
              data-track="quote_click"
              data-service="signature"
            >
              {t("signature.services.cta")}
            </ButtonLink>
          </div>

          <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {SERVICES.map(({ id, image, position }) => {
              const title = t(`signature.services.items.${id}.title`);
              return (
                <li key={id}>
                  <a
                    href={whatsappUrl(
                      site.contact.whatsapp,
                      t("signature.services.message", { service: title }),
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={t("signature.services.ask", { service: title })}
                    data-track="whatsapp_click"
                    data-service={`signature-${id}`}
                    className="group relative isolate flex aspect-[4/3] flex-col justify-end overflow-hidden rounded-3xl p-6 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand sm:aspect-[3/4]"
                  >
                    <Img
                      src={image}
                      alt={t(`signature.services.items.${id}.alt`)}
                      loading="lazy"
                      style={{ objectPosition: position }}
                      className="absolute inset-0 -z-20 size-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <span
                      aria-hidden="true"
                      className="absolute inset-0 -z-10 bg-gradient-to-t from-[#01266a]/90 via-[#01266a]/30 to-transparent"
                    />
                    <span className="absolute top-0 right-0 rounded-bl-2xl bg-gold px-4 py-2 text-[11px] font-bold tracking-[0.12em] text-brand uppercase">
                      {t("signature.services.tag")}
                    </span>
                    <span className="text-sm leading-snug text-white/80">
                      {t(`signature.services.items.${id}.text`)}
                    </span>
                    <span className="mt-2 flex items-center justify-between gap-3 text-[15px] font-bold tracking-[0.08em] text-white uppercase">
                      {title}
                      <WhatsAppIcon className="size-5 shrink-0 text-gold opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100" />
                    </span>
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}

/* ───────────── 5. Dernier appel : devis confidentiel + WhatsApp ───────────── */

export function SignatureFinal() {
  const { t } = useTranslation();
  const quote = useQuoteLink();

  return (
    <section aria-labelledby="signature-final-title" className="px-1 py-1">
      <div className="sig-final relative isolate overflow-hidden rounded-[28px] bg-brand px-6 py-16 text-center sm:px-12 sm:py-20 xl:rounded-[34px]">
        <span
          aria-hidden="true"
          className="absolute -right-20 -bottom-40 -z-10 size-96 rounded-full border-[40px] border-gold/10"
        />
        <h2
          id="signature-final-title"
          className="mx-auto max-w-3xl text-[2rem] leading-[1.15] font-semibold tracking-[-0.02em] text-white sm:text-5xl"
        >
          {t("signature.final.titleStart")}{" "}
          <span className="text-gold">{t("signature.final.titleHighlight")}</span>
        </h2>
        <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-white/80 sm:text-lg">
          {t("signature.final.text")}
        </p>
        <div className="mt-9 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center sm:gap-4">
          <ButtonLink
            {...quote("Hope Signature")}
            variant="gold"
            arrow={false}
            className="justify-center px-7 py-3.5"
            data-track="quote_click"
            data-service="signature"
          >
            {t("signature.hero.cta")}
          </ButtonLink>
          <ButtonLink
            href={whatsappUrl(
              site.contact.whatsapp,
              t("whatsappMessage", { page: t("pages.signature") }),
            )}
            variant="ghostLight"
            icon={WhatsAppIcon}
            target="_blank"
            rel="noopener noreferrer"
            className="justify-center"
            data-track="whatsapp_click"
            data-service="signature"
          >
            {t("cta.whatsapp")}
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
