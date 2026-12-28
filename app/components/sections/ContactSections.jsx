import { useEffect, useId, useState } from "react";
import { Asterisk, Clock, Mail, MapPin, Phone } from "lucide-react";
import { useSearchParams } from "react-router";
import { useTranslation } from "react-i18next";

import { WhatsAppIcon } from "~/components/icons/WhatsAppIcon";
import { Consent, Field, FormError, FormSuccess, Input, Select, SubmitButton, Textarea, Trap } from "~/components/ui/Form";
import { brands } from "~/config/brands";
import { site } from "~/config/site";
import { tr } from "~/hooks/useContent";
import { useLocale } from "~/hooks/useLocale";
import { useRequestForm } from "~/hooks/useRequestForm";
import { cx } from "~/lib/cx";
import { formatDate, isValidPhone } from "~/lib/forms";
import { whatsappUrl } from "~/lib/links";

/*
  Page Contact : composition reprise du modèle « Contact Us » (09/12/2026),
  aux couleurs Hope Multiservices (dégradé et accents bleu et or au lieu de l'orange).
  Formulaire : champs du devis du TDR §5, envoyés au serveur ou par WhatsApp (lib/forms.js).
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
  const locale = useLocale();
  const { phone, email, address, whatsapp } = site.contact;
  const hours = tr(site.contact.hours, locale);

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

const EMPTY = { name: "", phone: "", email: "", city: "", service: "", frequency: "", date: "", message: "" };

function ContactForm() {
  const { t } = useTranslation();
  const locale = useLocale();
  const id = useId();
  const [params] = useSearchParams();
  const [values, setValues] = useState(EMPTY);
  const [phoneError, setPhoneError] = useState("");
  const request = useRequestForm();
  // ?service=signature (page Demander un devis) : la marque est présélectionnée
  useEffect(() => {
    const brand = brands.find((b) => b.id === params.get("service"));
    if (brand) setValues((v) => ({ ...v, service: brand.name }));
  }, [params]);

  const field = (key) => ({
    id: `${id}-${key}`,
    value: values[key],
    onChange: (event) => setValues((v) => ({ ...v, [key]: event.target.value })),
  });
  const label = (key) => ({ label: t(`contact.form.${key}`), htmlFor: `${id}-${key}` });

  const onSubmit = (event) => {
    event.preventDefault();
    if (!isValidPhone(values.phone)) {
      setPhoneError(t("form.phoneInvalid"));
      document.getElementById(`${id}-phone`)?.focus();
      return;
    }
    setPhoneError("");
    // Wavigo est un partenaire : la demande reste chez Hope Multiservices
    const brand = brands.find((b) => b.name === values.service && !b.partner);
    request.send({
      type: "contact",
      brand: brand?.id,
      form: event.currentTarget,
      locale,
      title: t("contact.form.mailTitle"),
      fields: Object.entries({ ...values, date: formatDate(values.date) }).map(([key, value]) => [
        key,
        t(`contact.form.labels.${key}`),
        value.trim(),
      ]),
    });
  };

  if (request.status === "done") {
    return (
      <div id="formulaire" className="scroll-mt-24">
        <FormSuccess
          link={request.link}
          reference={request.reference}
          onReset={() => {
            setValues(EMPTY);
            request.reset();
          }}
        />
      </div>
    );
  }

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
        <Field {...label("name")} required>
          <Input {...field("name")} required autoComplete="name" />
        </Field>
        <Field {...label("phone")} required error={phoneError}>
          <Input {...field("phone")} type="tel" inputMode="tel" required autoComplete="tel" error={phoneError} />
        </Field>
        <Field {...label("email")}>
          <Input {...field("email")} type="email" autoComplete="email" />
        </Field>
        <Field {...label("city")}>
          <Input {...field("city")} autoComplete="address-level2" />
        </Field>
        <Field {...label("service")} required>
          <Select {...field("service")} required>
            <option value="" disabled>
              {t("contact.form.servicePlaceholder")}
            </option>
            {brands.map((brand) => (
              <option key={brand.id} value={brand.name}>
                {brand.name}
              </option>
            ))}
            <option value={t("contact.form.other")}>{t("contact.form.other")}</option>
          </Select>
        </Field>
        <Field {...label("frequency")}>
          <Select {...field("frequency")}>
            <option value="">—</option>
            <option value={t("contact.form.once")}>{t("contact.form.once")}</option>
            <option value={t("contact.form.subscription")}>{t("contact.form.subscription")}</option>
          </Select>
        </Field>
        <Field {...label("date")} className="sm:col-span-2">
          <Input {...field("date")} type="date" className="sm:max-w-[calc(50%-0.5rem)]" />
        </Field>
        <Field {...label("message")} className="sm:col-span-2">
          <Textarea {...field("message")} rows={5} />
        </Field>

        <Trap />
        <Consent className="sm:col-span-2">{t("contact.form.consent")}</Consent>

        <div className="flex flex-col gap-3 sm:col-span-2 sm:flex-row sm:items-center sm:gap-5">
          <SubmitButton disabled={request.sending} className="whitespace-nowrap" data-track="quote_click" data-service="contact-form">
            {t("contact.form.submit")}
          </SubmitButton>
        </div>
        {request.status === "error" && <FormError {...request} className="sm:col-span-2" />}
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
