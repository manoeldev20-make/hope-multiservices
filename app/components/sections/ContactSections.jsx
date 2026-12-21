import { useEffect, useState } from "react";
import { ArrowUpRight, Asterisk, Clock, Mail, MapPin, Phone } from "lucide-react";
import { useSearchParams } from "react-router";
import { useTranslation } from "react-i18next";

import { WhatsAppIcon } from "~/components/icons/WhatsAppIcon";
import { brands } from "~/config/brands";
import { site } from "~/config/site";
import { cx } from "~/lib/cx";
import { whatsappUrl } from "~/lib/links";

/*
  Page Contact : composition reprise du modèle « Contact Us » (09/12/2026),
  aux couleurs Hope Multiservices (dégradé et accents bleu et or au lieu de l'orange).
  Formulaire : champs du devis du TDR §5. En attendant le back-office (Supabase),
  il prépare un message WhatsApp : rien n'est envoyé ni stocké par le site.
*/

/** Petite étiquette en pastille avec astérisque doré (« Get In Touch » du modèle). */
function Pill({ children, className }) {
  return (
    <p
      className={cx(
        "inline-flex items-center gap-2 rounded-full bg-gold-soft px-4 py-1.5 text-sm font-medium text-ink",
        className,
      )}
    >
      <Asterisk className="size-4 text-gold-dark" strokeWidth={2.5} aria-hidden="true" />
      {children}
    </p>
  );
}

/* ───────────── 1. Bandeau : titre sur dégradé (sans fil d'Ariane, à la demande du client) ───────────── */

export function ContactHero() {
  const { t } = useTranslation();
  return (
    <section aria-labelledby="contact-title" className="px-1 pt-1">
      <div className="rounded-[28px] bg-gradient-to-b from-[#c9d6ee] via-brand-soft to-white px-6 pt-20 pb-16 text-center sm:pt-24 sm:pb-20 xl:rounded-[34px]">
        <h1
          id="contact-title"
          className="text-[2.6rem] leading-[1.05] font-semibold tracking-[-0.03em] text-ink sm:text-6xl lg:text-7xl"
        >
          {t("contact.hero.title")}
        </h1>
      </div>
    </section>
  );
}

/* ───────────── 2. Coordonnées (gauche) + formulaire (droite) ───────────── */

export function ContactMain() {
  return (
    <section aria-label="Contact" className="px-1 pt-1">
      <div className="rounded-[28px] bg-white px-4 py-14 sm:px-8 sm:py-20 xl:rounded-[34px]">
        <div className="mx-auto grid max-w-6xl items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.85fr)] lg:gap-8">
          <ContactInfo />
          <ContactForm />
        </div>
      </div>
    </section>
  );
}

function ContactInfo() {
  const { t } = useTranslation();
  const { phone, email, hours, address, whatsapp } = site.contact;

  const rows = [
    {
      key: "whatsapp",
      icon: WhatsAppIcon,
      value: t("contact.info.whatsappValue"),
      href: whatsappUrl(whatsapp, t("whatsappMessage", { page: t("pages.contact") })),
      external: true,
    },
    { key: "phone", icon: Phone, value: phone, href: phone && `tel:${phone.replace(/\s/g, "")}` },
    { key: "email", icon: Mail, value: email, href: email && `mailto:${email}` },
    { key: "hours", icon: Clock, value: hours },
    { key: "address", icon: MapPin, value: address },
  ]
    // Coordonnée non fournie : emplacement visible en développement, masqué en ligne
    .filter((row) => row.value || import.meta.env.DEV);

  return (
    <div className="rounded-3xl bg-white p-6 shadow-[0_24px_60px_-30px_rgba(1,49,131,0.35)] ring-1 ring-line sm:p-8">
      <h2 className="text-2xl font-semibold tracking-[-0.01em] text-ink">
        {t("contact.info.title")}
      </h2>
      <p className="mt-3 text-[15px] leading-relaxed text-muted">{t("contact.info.text")}</p>

      <ul className="mt-6 divide-y divide-line">
        {rows.map(({ key, icon: Icon, value, href, external }) => (
          <li key={key} className="flex items-start gap-4 py-5 first:pt-2 last:pb-0">
            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand">
              <Icon className="size-5" strokeWidth={1.75} aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <span className="block text-[17px] font-semibold text-ink">
                {t(`contact.info.${key}`)}
              </span>
              {value ? (
                href ? (
                  <a
                    href={href}
                    {...(external && { target: "_blank", rel: "noopener noreferrer" })}
                    data-track={
                      key === "whatsapp"
                        ? "whatsapp_click"
                        : key === "phone"
                          ? "phone_click"
                          : undefined
                    }
                    className="mt-1 block text-[15px] break-words text-muted transition-colors hover:text-brand"
                  >
                    {value}
                  </a>
                ) : (
                  <span className="mt-1 block text-[15px] text-muted">{value}</span>
                )
              ) : (
                <span className="mt-1 block text-sm text-muted/70 italic">
                  {t("contact.info.missing")}
                </span>
              )}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

const fieldClass =
  "w-full rounded-xl border border-line bg-brand-soft/60 px-4 text-[15px] text-ink placeholder:text-muted/80 transition-colors focus:border-brand focus:bg-white focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand/40";

function Field({ label, required, className, children }) {
  const { t } = useTranslation();
  return (
    <label className={cx("block", className)}>
      <span className="mb-1.5 block text-sm font-medium text-ink">
        {label}
        {required && (
          <span className="text-gold-dark" title={t("contact.form.required")}>
            {" "}
            *
          </span>
        )}
      </span>
      {children}
    </label>
  );
}

function ContactForm() {
  const { t } = useTranslation();
  const [params] = useSearchParams();
  // ?service=signature (page Demander un devis) : la marque est présélectionnée
  useEffect(() => {
    const brand = brands.find((b) => b.id === params.get("service"));
    if (brand) setValues((v) => ({ ...v, service: brand.name }));
  }, [params]);
  const [values, setValues] = useState({
    name: "",
    phone: "",
    email: "",
    city: "",
    service: "",
    frequency: "",
    date: "",
    message: "",
  });
  const set = (key) => (event) => setValues((v) => ({ ...v, [key]: event.target.value }));

  // Prépare le message WhatsApp avec les champs remplis (TDR §5 : champs du devis)
  const onSubmit = (event) => {
    event.preventDefault();
    const lines = Object.entries(values)
      .filter(([, value]) => value.trim())
      .map(([key, value]) => `${t(`contact.form.labels.${key}`)} : ${value.trim()}`);
    const message = [t("contact.form.messageIntro"), "", ...lines].join("\n");
    window.open(whatsappUrl(site.contact.whatsapp, message), "_blank", "noopener,noreferrer");
  };

  return (
    <div id="formulaire" className="scroll-mt-24 rounded-3xl bg-gold-soft/60 p-6 shadow-[0_24px_60px_-30px_rgba(1,49,131,0.3)] ring-1 ring-gold/20 sm:p-10">
      <Pill className="bg-white">{t("contact.form.eyebrow")}</Pill>
      <h2 className="mt-5 text-[2rem] leading-tight font-semibold tracking-[-0.02em] text-ink sm:text-[2.4rem]">
        {t("contact.form.title")}
      </h2>
      <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-muted">
        {t("contact.form.text")}
      </p>

      <form onSubmit={onSubmit} className="mt-8 grid gap-4 sm:grid-cols-2">
        <Field label={t("contact.form.name")} required>
          <input
            type="text"
            required
            autoComplete="name"
            value={values.name}
            onChange={set("name")}
            className={cx(fieldClass, "h-12")}
          />
        </Field>
        <Field label={t("contact.form.phone")} required>
          <input
            type="tel"
            required
            autoComplete="tel"
            inputMode="tel"
            value={values.phone}
            onChange={set("phone")}
            className={cx(fieldClass, "h-12")}
          />
        </Field>
        <Field label={t("contact.form.email")}>
          <input
            type="email"
            autoComplete="email"
            value={values.email}
            onChange={set("email")}
            className={cx(fieldClass, "h-12")}
          />
        </Field>
        <Field label={t("contact.form.city")}>
          <input
            type="text"
            autoComplete="address-level2"
            value={values.city}
            onChange={set("city")}
            className={cx(fieldClass, "h-12")}
          />
        </Field>
        <Field label={t("contact.form.service")} required>
          <select
            required
            value={values.service}
            onChange={set("service")}
            className={cx(fieldClass, "h-12 pr-10")}
          >
            <option value="" disabled>
              {t("contact.form.servicePlaceholder")}
            </option>
            {brands.map((brand) => (
              <option key={brand.id} value={brand.name}>
                {brand.name}
              </option>
            ))}
            <option value={t("contact.form.other")}>{t("contact.form.other")}</option>
          </select>
        </Field>
        <Field label={t("contact.form.frequency")}>
          <select
            value={values.frequency}
            onChange={set("frequency")}
            className={cx(fieldClass, "h-12 pr-10")}
          >
            <option value="">—</option>
            <option value={t("contact.form.once")}>{t("contact.form.once")}</option>
            <option value={t("contact.form.subscription")}>{t("contact.form.subscription")}</option>
          </select>
        </Field>
        <Field label={t("contact.form.date")} className="sm:col-span-2">
          <input
            type="date"
            value={values.date}
            onChange={set("date")}
            className={cx(fieldClass, "h-12 sm:max-w-[calc(50%-0.5rem)]")}
          />
        </Field>
        <Field label={t("contact.form.message")} className="sm:col-span-2">
          <textarea
            rows={5}
            value={values.message}
            onChange={set("message")}
            className={cx(fieldClass, "resize-y py-3")}
          />
        </Field>

        <label className="flex items-start gap-3 text-sm leading-relaxed text-muted sm:col-span-2">
          <input type="checkbox" required className="mt-1 size-4 shrink-0 accent-[#013183]" />
          <span>{t("contact.form.consent")}</span>
        </label>

        <div className="flex flex-col gap-3 sm:col-span-2 sm:flex-row sm:items-center sm:gap-5">
          <button
            type="submit"
            data-track="quote_click"
            data-service="contact-form"
            className="group inline-flex shrink-0 items-center justify-between gap-4 self-start rounded-full bg-brand py-1.5 pr-1.5 pl-6 text-[15px] font-semibold whitespace-nowrap text-white shadow-[0_10px_24px_-12px_rgba(1,49,131,0.6)] transition-colors hover:bg-brand-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          >
            <span className="flex items-center gap-2.5">
              <WhatsAppIcon className="size-5" />
              {t("contact.form.submit")}
            </span>
            <span className="grid size-10 place-items-center rounded-full bg-white text-brand">
              <ArrowUpRight
                className="size-[18px] transition-transform duration-300 group-hover:rotate-45"
                strokeWidth={2.25}
                aria-hidden="true"
              />
            </span>
          </button>
          <p className="text-xs leading-relaxed text-muted">{t("contact.form.note")}</p>
        </div>
      </form>
    </div>
  );
}

/* ───────────── 3. Où nous trouver : titre centré + carte ───────────── */

export function ContactMap() {
  const { t } = useTranslation();
  // Tant que l'adresse n'est pas fournie, la carte est centrée sur Cotonou
  const query = site.contact.address ?? "Cotonou, Bénin";

  return (
    <section aria-labelledby="contact-map-title" className="px-1 py-1">
      <div className="rounded-[28px] bg-white px-4 pt-4 pb-14 sm:px-8 sm:pb-20 xl:rounded-[34px]">
        <div className="mx-auto max-w-6xl text-center">
          <Pill>{t("contact.map.eyebrow")}</Pill>
          <h2
            id="contact-map-title"
            className="mx-auto mt-5 max-w-2xl text-[2rem] leading-tight font-semibold tracking-[-0.02em] text-ink sm:text-[2.4rem]"
          >
            {t("contact.map.title")}
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-[15px] leading-relaxed text-muted">
            {t("contact.map.text")}
          </p>
          <div className="mt-10 overflow-hidden rounded-3xl ring-1 ring-line">
            <iframe
              title={t("contact.map.mapTitle")}
              src={`https://maps.google.com/maps?q=${encodeURIComponent(query)}&z=13&output=embed`}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="block h-[340px] w-full border-0 sm:h-[420px]"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
