import { useState } from "react";
import { Building2, ShieldCheck, UserCheck } from "lucide-react";
import { useTranslation } from "react-i18next";

import approachImage from "~/assets/images/about-approach.webp";
import bannerImage from "~/assets/images/about-banner.webp";
import introImage from "~/assets/images/about-intro.webp";
import { ButtonLink } from "~/components/ui/Button";
import { Trap } from "~/components/ui/Form";
import { Img } from "~/components/ui/Img";
import { useLocale } from "~/hooks/useLocale";
import { useQuoteLink } from "~/hooks/useQuoteLink";
import { useRequestForm } from "~/hooks/useRequestForm";
import { cx } from "~/lib/cx";
import { submitNewsletter } from "~/lib/forms";

/*
  Page « Qui sommes-nous » : composition reprise du modèle « Lichen » (09/12/2026),
  aux couleurs Hope Multiservices : bandes terracotta → bleu de la marque,
  blocs sauge → or, titres manuscrits → ligne en italique dorée + titre.
  Sans le décor de feuillage (retiré à la demande du client, 09/12/2026).
  Photos provisoires Pexels, propres à cette page (sources dans docs/FICHE_REFERENCE.md).
*/

// Apparition progressive (désactivée si l'utilisateur limite les animations)
const fadeUp = (ms) => ({ style: { animationDelay: `${ms}ms` } });

/** Titre en deux temps : petite ligne en italique dorée, puis le titre. */
function TwoPartTitle({ id, script, title, dark = false, className }) {
  return (
    <h2 id={id} className={cx("leading-tight", className)}>
      <span
        className={cx(
          "block text-2xl font-light italic sm:text-[1.75rem]",
          dark ? "text-gold" : "text-gold-dark",
        )}
      >
        {script}
      </span>
      <span
        className={cx(
          "mt-1 block text-[2rem] font-semibold tracking-[-0.02em] sm:text-[2.5rem]",
          dark ? "text-white" : "text-ink",
        )}
      >
        {title}
      </span>
    </h2>
  );
}

/** Photo portrait avec bloc doré décalé derrière. */
function FramedPhoto({ src, alt, position, className }) {
  return (
    <div className={cx("relative mx-auto w-full max-w-[340px] pr-5 pb-5", className)}>
      <span
        aria-hidden="true"
        className="absolute top-5 right-0 bottom-0 left-5 rounded-2xl bg-gold"
      />
      <Img
        src={src}
        alt={alt}
        loading="lazy"
        style={{ objectPosition: position }}
        className="relative aspect-[3/4] w-full rounded-2xl object-cover"
      />
    </div>
  );
}

/* ───────────── 1. Bandeau : femme en blazer beige, texte centré en bas ───────────── */

/*
  Le personnage est au centre de la photo : le texte, centré, est placé en bas
  pour laisser voir son visage.
  Mobile : photo au-dessus, texte en dessous sur le fond bleu.
*/
export function AboutBanner() {
  const { t } = useTranslation();
  return (
    <section aria-labelledby="about-title" className="px-1 pt-1">
      <div className="relative isolate flex flex-col overflow-hidden rounded-[28px] bg-[#01266a] text-center sm:min-h-[580px] sm:justify-end lg:min-h-[640px] xl:rounded-[34px]">
        <Img
          src={bannerImage}
          alt={t("about.banner.imageAlt")}
          fetchPriority="high"
          className="aspect-[4/3] w-full object-cover object-[50%_30%] motion-safe:animate-hero-zoom sm:absolute sm:inset-0 sm:-z-20 sm:aspect-auto sm:size-full sm:object-[50%_12%]"
        />
        {/* Dégradé : léger en haut (visage visible), dense en bas sous le texte */}
        <span
          aria-hidden="true"
          className="absolute inset-x-0 top-0 aspect-[4/3] bg-gradient-to-t from-[#01266a] via-transparent to-transparent sm:inset-0 sm:-z-10 sm:aspect-auto sm:via-[#01266a]/45 sm:to-[#01266a]/10"
        />

        <div className="relative mx-auto max-w-2xl px-6 pb-12 sm:pt-0 sm:pb-14">
          <p
            {...fadeUp(80)}
            className="flex items-center justify-center gap-4 text-[11px] font-semibold tracking-[0.2em] text-white/85 uppercase motion-safe:animate-fade-up sm:text-xs sm:tracking-[0.24em]"
          >
            <span className="hidden h-px w-12 shrink-0 bg-gold sm:block" aria-hidden="true" />
            {t("about.banner.eyebrow")}
            <span className="hidden h-px w-12 shrink-0 bg-gold sm:block" aria-hidden="true" />
          </p>
          <h1
            id="about-title"
            {...fadeUp(160)}
            className="mt-5 text-[2.1rem] leading-[1.05] font-bold tracking-[-0.035em] whitespace-nowrap text-white motion-safe:animate-fade-up sm:text-6xl"
          >
            {t("about.banner.title")}
          </h1>
          <span
            aria-hidden="true"
            className="mx-auto mt-6 block h-[3px] w-14 rounded-full bg-gold motion-safe:animate-fade-up"
          />
          <p
            {...fadeUp(240)}
            className="mx-auto mt-6 max-w-md text-base leading-relaxed text-white/85 motion-safe:animate-fade-up sm:text-lg"
          >
            {t("about.banner.text")}
          </p>
        </div>
      </div>
    </section>
  );
}

/* ───────────── 2. Présentation : texte centré à gauche, photo encadrée à droite ───────────── */

export function AboutIntro() {
  const { t } = useTranslation();
  return (
    <section aria-labelledby="about-intro-title" className="px-1 pt-1">
      <div className="rounded-[28px] bg-white px-5 py-16 sm:px-10 sm:py-20 xl:rounded-[34px] xl:py-24">
        <div className="mx-auto grid max-w-5xl items-center gap-14 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-20">
          <div className="text-center">
            <TwoPartTitle
              id="about-intro-title"
              script={t("about.intro.script")}
              title={t("about.intro.title")}
            />
            <p className="mx-auto mt-7 max-w-xl text-base leading-relaxed text-muted sm:text-[17px]">
              {t("about.intro.p1")}
            </p>
            <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-muted sm:text-[17px]">
              {t("about.intro.p2")}
            </p>
          </div>
          <FramedPhoto src={introImage} alt={t("about.intro.imageAlt")} position="38% 50%" />
        </div>
      </div>
    </section>
  );
}

/* ───────────── 3. Bande bleue : ce qui fait notre différence ───────────── */

const UNIQUE = [
  { key: "staff", icon: UserCheck },
  { key: "contract", icon: ShieldCheck },
  { key: "group", icon: Building2 },
];

export function AboutUnique() {
  const { t } = useTranslation();
  return (
    <section aria-labelledby="about-unique-title" className="px-1 pt-1">
      <div className="rounded-[28px] bg-brand px-5 py-16 text-center sm:px-10 sm:py-20 xl:rounded-[34px]">
        <TwoPartTitle
          id="about-unique-title"
          script={t("about.unique.script")}
          title={t("about.unique.title")}
          dark
        />
        <ul className="mx-auto mt-12 grid max-w-4xl gap-10 sm:grid-cols-3 sm:gap-8">
          {UNIQUE.map(({ key, icon: Icon }) => (
            <li key={key} className="flex flex-col items-center">
              <span className="grid size-20 place-items-center rounded-full border-2 border-gold/80">
                <span className="grid size-[60px] place-items-center rounded-full border border-white/40">
                  <Icon className="size-7 text-white" strokeWidth={1.5} aria-hidden="true" />
                </span>
              </span>
              <p className="mt-5 max-w-[15rem] text-[17px] leading-snug font-semibold text-white">
                {t(`about.unique.items.${key}`)}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ───────────── 4. Engagement qualité : photo encadrée à gauche, texte à droite ───────────── */

export function AboutApproach() {
  const { t } = useTranslation();
  const quote = useQuoteLink();
  return (
    <section aria-labelledby="about-approach-title" className="px-1 pt-1">
      <div className="rounded-[28px] bg-white px-5 py-16 sm:px-10 sm:py-20 xl:rounded-[34px] xl:py-24">
        <div className="mx-auto grid max-w-5xl items-center gap-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-20">
          <FramedPhoto
            src={approachImage}
            alt={t("about.approach.imageAlt")}
            position="78% 50%"
            className="order-last lg:order-first"
          />
          <div className="text-center">
            <TwoPartTitle
              id="about-approach-title"
              script={t("about.approach.script")}
              title={t("about.approach.title")}
            />
            <p className="mx-auto mt-7 max-w-xl text-base leading-relaxed text-muted sm:text-[17px]">
              {t("about.approach.p1")}
            </p>
            <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-muted sm:text-[17px]">
              {t("about.approach.p2")}
            </p>
            <ButtonLink
              {...quote()}
              arrow={false}
              className="mt-9 px-7 py-3.5"
              data-track="quote_click"
            >
              {t("cta.quote")}
            </ButtonLink>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ───────────── 5. Bande bleue : inscription aux offres (via WhatsApp) ───────────── */

const fieldClass =
  "h-12 w-full rounded-xl border border-white/20 bg-white px-4 text-[15px] text-ink placeholder:text-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold";

export function AboutNewsletter() {
  const { t } = useTranslation();
  const locale = useLocale();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const request = useRequestForm(submitNewsletter);

  // Inscription enregistrée par le serveur, l'entreprise est prévenue par e-mail
  const onSubmit = (event) => {
    event.preventDefault();
    request.send({
      locale,
      form: event.currentTarget,
      name,
      email,
      title: t("about.newsletter.mailTitle"),
      fields: [
        ["name", t("about.newsletter.firstName"), name],
        ["email", t("about.newsletter.email"), email],
      ],
    });
  };

  return (
    <section aria-labelledby="about-newsletter-title" className="px-1 py-1">
      <div className="rounded-[28px] bg-brand px-5 py-16 text-center sm:px-10 sm:py-20 xl:rounded-[34px]">
        <TwoPartTitle
          id="about-newsletter-title"
          script={t("about.newsletter.script")}
          title={t("about.newsletter.title")}
          dark
        />
        <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-white/80 sm:text-lg">
          {t("about.newsletter.text")}
        </p>

        {request.status === "done" ? (
          <p role="status" className="mx-auto mt-10 max-w-xl text-lg font-semibold text-gold">
            {t(request.link ? "form.readyText" : "about.newsletter.done")}
          </p>
        ) : (
          <form onSubmit={onSubmit} className="relative mx-auto mt-10 grid max-w-xl gap-3 sm:grid-cols-2">
            <Trap />
            <label className="text-left">
              <span className="sr-only">{t("about.newsletter.firstName")}</span>
              <input
                type="text"
                name="prenom"
                required
                autoComplete="given-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t("about.newsletter.firstName")}
                className={fieldClass}
              />
            </label>
            <label className="text-left">
              <span className="sr-only">{t("about.newsletter.email")}</span>
              <input
                type="email"
                name="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t("about.newsletter.email")}
                className={fieldClass}
              />
            </label>
            <button
              type="submit"
              disabled={request.sending}
              data-track="newsletter_submit"
              className="flex h-12 items-center justify-center rounded-xl bg-gold text-[15px] font-semibold text-brand transition-colors hover:bg-[#dcbb4f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:opacity-60 sm:col-span-2"
            >
              {t(request.sending ? "form.sending" : "about.newsletter.submit")}
            </button>
            {request.status === "error" && (
              <p role="alert" className="text-sm text-white sm:col-span-2">
                {request.message ?? t("form.error")}{" "}
                <a href={request.link} className="font-semibold underline underline-offset-4">
                  {t("form.sendMail")}
                </a>
              </p>
            )}
          </form>
        )}
        <p className="mx-auto mt-5 max-w-md text-xs leading-relaxed text-white/60">
          {t("about.newsletter.note")}
        </p>
      </div>
    </section>
  );
}
