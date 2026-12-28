import { useEffect, useId, useRef, useState } from "react";
import { ArrowRight, Check, GraduationCap, HeartHandshake, Repeat, UserCheck } from "lucide-react";
import { Link, useSearchParams } from "react-router";
import { useTranslation } from "react-i18next";

import { WhatsAppIcon } from "~/components/icons/WhatsAppIcon";
import { ButtonLink } from "~/components/ui/Button";
import { Consent, Field, FormCard, FormError, FormSuccess, Input, Select, SubmitButton, Textarea, Trap } from "~/components/ui/Form";
import { iconFor } from "~/components/ui/icons";
import { Heading, PageHero, Photo, scrollToId, Section } from "~/components/ui/Page";
import { servicePriceText } from "~/config/pricing";
import { site } from "~/config/site";
import { hostessImages, hostessPlans, hostessServices, hotesses } from "~/content/hotesses";
import { useContent } from "~/hooks/useContent";
import { useLocale } from "~/hooks/useLocale";
import { useRequestForm } from "~/hooks/useRequestForm";
import { cx } from "~/lib/cx";
import { formatDate, greeting, isValidPhone, todayIso } from "~/lib/forms";
import { localePath, whatsappUrl } from "~/lib/links";

/*
  Page Hope Welcome (Hôtesses & Services d'accueil) : quatre prestations, engagement, formulaire de devis.
  Tous les boutons « Demander un devis » mènent au formulaire #devis, pré-rempli selon le bouton.
  Depuis une autre page : /hotesses-accueil?service=evenement&formule=ponctuelle#devis.
*/

const FORM_ID = "devis";
const TRUST_ICONS = [UserCheck, GraduationCap, HeartHandshake];
const known = (list, id) => (list.some((item) => item.id === id) ? id : "");

export default function HotessesPage() {
  const c = useContent(hotesses);
  const locale = useLocale();
  const [params] = useSearchParams();
  // Choix fait avec un bouton de la page (prestation, formule), à reporter dans le formulaire
  const [pick, setPick] = useState({ service: "", plan: "", tick: 0 });

  // Pré-remplissage depuis l'adresse (?service=…&formule=…)
  useEffect(() => {
    const service = known(hostessServices, params.get("service"));
    const plan = known(hostessPlans, params.get("formule"));
    if (service || plan) setPick((p) => ({ service, plan, tick: p.tick + 1 }));
  }, [params]);

  const choose = (partial) => {
    setPick((p) => ({ service: "", plan: "", ...partial, tick: p.tick + 1 }));
    scrollToId(FORM_ID);
  };

  return (
    <>
      <PageHero
        id="hostess-title"
        breadcrumbs={[{ label: c.breadcrumb }]}
        eyebrow={c.hero.eyebrow}
        title={c.hero.title}
        highlight={c.hero.highlight}
        text={c.hero.text}
        image={hostessImages.hero}
        imageAlt={c.hero.alt}
        imagePosition="100% 20%"
        imageClassName="max-lg:origin-[100%_20%] max-lg:scale-[1.35] lg:max-[1150px]:translate-x-[10%]"
        shortFade
        badge={{ icon: Repeat, ...c.hero.badge }}
        trust={c.hero.trust.map((label, i) => ({ label, icon: TRUST_ICONS[i] }))}
        actions={
          <>
            <ButtonLink
              href={`#${FORM_ID}`}
              onClick={(e) => {
                e.preventDefault();
                choose({});
              }}
              className="justify-between sm:justify-start"
              data-track="quote_click"
              data-service="hotesses-accueil"
            >
              {c.hero.cta}
            </ButtonLink>
            <ButtonLink
              href={whatsappUrl(site.contact.whatsapp, `${greeting(locale)}${c.hero.whatsappMessage}.`)}
              variant="secondary"
              icon={WhatsAppIcon}
              target="_blank"
              rel="noopener noreferrer"
              className="justify-center"
              data-track="whatsapp_click"
            >
              {c.hero.whatsapp}
            </ButtonLink>
          </>
        }
      />

      <Services c={c.services} onPick={(service) => choose({ service })} />
      <Commitment c={c.commitment} onPick={(plan) => choose({ plan })} />
      <QuoteSection c={c.quote} services={c.services.items} pick={pick} />
      <More items={c.more} />
    </>
  );
}

/* ───────────── Les quatre prestations ───────────── */

function Services({ c, onPick }) {
  const locale = useLocale();
  return (
    <Section id="prestations" labelledBy="hostess-services-title">
      <Heading id="hostess-services-title" eyebrow={c.eyebrow} title={c.title} highlight={c.highlight} />
      <ul className="mt-12 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {hostessServices.map(({ id, icon }) => {
          const Icon = iconFor(icon);
          const item = c.items[id];
          const price = servicePriceText(`hotesses-${id}`, locale);
          return (
            <li
              key={id}
              className="group flex flex-col overflow-hidden rounded-3xl bg-white shadow-[0_24px_48px_-32px_rgba(1,49,131,0.28)] ring-1 ring-line/70 transition duration-300 hover:-translate-y-1.5 hover:shadow-[0_32px_64px_-28px_rgba(1,49,131,0.35)]"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-surface">
                <Photo
                  src={hostessImages.services[id]}
                  alt={item.alt}
                  className="transition-transform duration-500 group-hover:scale-105"
                />
                <span className="absolute top-3 right-3 grid size-11 place-items-center rounded-xl bg-white/95 text-brand shadow-sm">
                  <Icon className="size-5" strokeWidth={1.75} aria-hidden="true" />
                </span>
              </div>
              <div className="flex flex-1 flex-col p-6">
                <h3 className="font-sans text-lg leading-snug font-bold tracking-[-0.01em] text-ink">{item.title}</h3>
                <ul className="mt-4 grid flex-1 content-start gap-2.5">
                  {item.points.map((point) => (
                    <li key={point} className="flex items-start gap-2.5 text-[15px] leading-snug text-ink/75">
                      <Check className="mt-0.5 size-4 shrink-0 text-gold-dark" strokeWidth={2.75} aria-hidden="true" />
                      {point}
                    </li>
                  ))}
                </ul>
                {price && <p className="mt-5 text-sm font-bold text-brand">{price}</p>}
                <button
                  type="button"
                  onClick={() => onPick(id)}
                  aria-label={`${c.cta} : ${item.title}`}
                  className="group/btn mt-6 inline-flex items-center gap-2 self-start text-[15px] font-semibold text-brand transition-colors hover:text-brand-dark"
                  data-track="quote_click"
                  data-service={`hotesses-${id}`}
                >
                  {c.cta}
                  <span aria-hidden="true" className="transition-transform group-hover/btn:translate-x-0.5">→</span>
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}

/* ───────────── Notre engagement : bande bleue, ponctuel ou permanent ───────────── */

function Commitment({ c, onPick }) {
  const locale = useLocale();
  return (
    <Section id="engagement" labelledBy="hostess-commitment-title" tone="brand">
      <div className="grid gap-10 lg:grid-cols-2 lg:items-center lg:gap-16">
        <Heading id="hostess-commitment-title" align="left" dark title={c.title} highlight={c.highlight} text={c.text} />
        <div>
          <p className="text-base leading-relaxed text-white/80 sm:text-lg">{c.plansText}</p>
          <ul className="mt-6 grid gap-4 sm:grid-cols-2">
            {hostessPlans.map(({ id, icon }) => {
              const Icon = iconFor(icon);
              const price = servicePriceText(`hotesses-formule-${id}`, locale);
              return (
                <li key={id} className="flex flex-col rounded-2xl bg-white/8 p-6 ring-1 ring-white/12">
                  <Icon className="size-6 text-gold" strokeWidth={1.7} aria-hidden="true" />
                  <h3 className="mt-4 font-sans text-lg font-bold text-white">{c.plans[id].title}</h3>
                  <p className="mt-2 flex-1 text-[15px] leading-relaxed text-white/75">{c.plans[id].text}</p>
                  {price && <p className="mt-4 text-sm font-bold text-gold">{price}</p>}
                  <button
                    type="button"
                    onClick={() => onPick(id)}
                    aria-label={`${c.choose} : ${c.plans[id].title}`}
                    className="mt-5 inline-flex items-center gap-2 self-start text-[15px] font-semibold text-gold transition-colors hover:text-white"
                    data-track="quote_click"
                    data-service={`hotesses-${id}`}
                  >
                    {c.choose}
                    <span aria-hidden="true">→</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
      <p className="mx-auto mt-14 max-w-3xl border-t border-white/12 pt-10 text-center text-lg leading-relaxed font-semibold text-white sm:text-xl">
        {c.closing}
      </p>
    </Section>
  );
}

/* ───────────── Formulaire de devis ───────────── */

const EMPTY = {
  service: "",
  plan: "ponctuelle",
  company: "",
  name: "",
  phone: "",
  email: "",
  place: "",
  count: "",
  start: "",
  end: "",
  message: "",
};

function QuoteSection({ c, services, pick }) {
  const { t } = useTranslation();
  const locale = useLocale();
  const id = useId();
  const firstRef = useRef(null);
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const { reset, ...request } = useRequestForm();
  const f = c.fields;

  // Reprend la prestation ou la formule choisie avec un bouton de la page, puis place le curseur
  useEffect(() => {
    if (!pick.tick) return;
    reset();
    setValues((v) => ({ ...v, service: pick.service || v.service, plan: pick.plan || v.plan }));
    if (pick.service) setErrors((er) => ({ ...er, service: undefined }));
    const timer = setTimeout(() => firstRef.current?.focus({ preventScroll: true }), 500);
    return () => clearTimeout(timer);
  }, [pick.tick, pick.service, pick.plan]);

  const set = (key) => (e) => {
    setValues((v) => ({ ...v, [key]: e.target.value }));
    if (errors[key]) setErrors((er) => ({ ...er, [key]: undefined }));
  };
  const oneOff = values.plan === "ponctuelle";
  const field = (key) => ({ id: `${id}-${key}`, value: values[key], onChange: set(key), error: errors[key] });

  const onSubmit = (e) => {
    e.preventDefault();
    const er = {};
    if (!values.service) er.service = c.errors.service;
    if (oneOff && values.start && values.end && values.end < values.start) er.end = c.errors.end;
    if (!values.name.trim()) er.name = t("form.nameMissing");
    if (!values.phone.trim()) er.phone = t("form.phoneMissing");
    else if (!isValidPhone(values.phone)) er.phone = t("form.phoneInvalid");
    if (!document.getElementById(`${id}-consent`)?.checked) er.consent = t("form.consentMissing");
    setErrors(er);
    if (Object.keys(er).length) {
      document.getElementById(`${id}-${Object.keys(er)[0]}`)?.focus();
      return;
    }
    request.send({
      type: "hotesses-accueil",
      form: e.currentTarget,
      locale,
      title: c.mailTitle,
      fields: [
        ["service", f.service, services[values.service]?.title ?? f.several],
        ["plan", f.plan, c.plans[values.plan]],
        ["count", f.count, values.count],
        ["place", f.place, values.place.trim()],
        ["start", f.start, formatDate(values.start)],
        ["end", f.end, oneOff ? formatDate(values.end) : ""],
        ["company", f.company, values.company.trim()],
        ["name", f.name, values.name.trim()],
        ["phone", f.phone, values.phone.trim()],
        ["email", f.email, values.email.trim()],
        ["message", f.message, values.message.trim()],
      ],
    });
  };

  return (
    <Section id={FORM_ID} labelledBy="hostess-quote-title">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:gap-14">
        <div>
          <Heading id="hostess-quote-title" align="left" eyebrow={c.eyebrow} title={c.title} text={c.text} />
          <ul className="mt-8 grid gap-4">
            {c.points.map((point) => (
              <li key={point} className="flex items-center gap-3 text-[15px] font-medium text-ink">
                <span className="grid size-7 shrink-0 place-items-center rounded-full bg-brand text-gold">
                  <Check className="size-3.5" strokeWidth={3} aria-hidden="true" />
                </span>
                {point}
              </li>
            ))}
          </ul>
        </div>

        {request.status === "done" ? (
          <FormSuccess
            title={c.success.title}
            text={c.success.text}
            link={request.link}
            reference={request.reference}
            onReset={() => {
              setValues(EMPTY);
              reset();
            }}
          />
        ) : (
          <FormCard>
            <form noValidate onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-2">
              <Field label={f.service} required htmlFor={`${id}-service`} error={errors.service} className="sm:col-span-2">
                <Select {...field("service")} ref={firstRef}>
                  <option value="">{t("form.choose")}</option>
                  {hostessServices.map((s) => (
                    <option key={s.id} value={s.id}>
                      {services[s.id].title}
                    </option>
                  ))}
                  <option value="plusieurs">{f.several}</option>
                </Select>
              </Field>

              <fieldset>
                <legend className="mb-1.5 text-sm font-medium text-ink">{f.plan}</legend>
                <div className="grid h-12 grid-cols-2 gap-1 rounded-xl border border-line bg-brand-soft/60 p-1">
                  {hostessPlans.map((plan) => (
                    <label
                      key={plan.id}
                      className={cx(
                        "grid cursor-pointer place-items-center rounded-lg text-sm font-semibold transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-1 has-[:focus-visible]:outline-brand/60",
                        values.plan === plan.id ? "bg-brand text-white" : "text-ink/70 hover:text-brand",
                      )}
                    >
                      <input
                        type="radio"
                        name={`${id}-plan`}
                        value={plan.id}
                        checked={values.plan === plan.id}
                        onChange={set("plan")}
                        className="sr-only"
                      />
                      {c.plans[plan.id]}
                    </label>
                  ))}
                </div>
              </fieldset>
              <Field label={f.count} optional htmlFor={`${id}-count`}>
                <Input {...field("count")} type="number" min="1" inputMode="numeric" />
              </Field>

              <Field label={f.start} optional htmlFor={`${id}-start`} className={oneOff ? undefined : "sm:col-span-2"}>
                <Input {...field("start")} type="date" min={todayIso()} />
              </Field>
              {oneOff && (
                <Field label={f.end} optional htmlFor={`${id}-end`} error={errors.end}>
                  <Input {...field("end")} type="date" min={values.start || todayIso()} />
                </Field>
              )}

              <Field label={f.place} optional htmlFor={`${id}-place`}>
                <Input {...field("place")} placeholder={f.placePlaceholder} />
              </Field>
              <Field label={f.company} optional htmlFor={`${id}-company`}>
                <Input {...field("company")} autoComplete="organization" />
              </Field>

              <Field label={f.name} required htmlFor={`${id}-name`} error={errors.name}>
                <Input {...field("name")} autoComplete="name" />
              </Field>
              <Field label={f.phone} required htmlFor={`${id}-phone`} error={errors.phone}>
                <Input {...field("phone")} type="tel" inputMode="tel" autoComplete="tel" placeholder={f.phonePlaceholder} />
              </Field>
              <Field label={f.email} optional htmlFor={`${id}-email`} className="sm:col-span-2">
                <Input {...field("email")} type="email" autoComplete="email" />
              </Field>
              <Field label={f.message} optional htmlFor={`${id}-message`} className="sm:col-span-2">
                <Textarea id={`${id}-message`} rows={3} placeholder={f.messagePlaceholder} value={values.message} onChange={set("message")} />
              </Field>

              <Trap />
              <Consent id={`${id}-consent`} error={errors.consent} className="sm:col-span-2" />
              <div className="flex flex-col gap-3 sm:col-span-2 sm:flex-row sm:items-center sm:gap-5">
                <SubmitButton disabled={request.sending} data-track="quote_submit" data-service="hotesses-accueil">
                  {c.submit}
                </SubmitButton>
              </div>
              {request.status === "error" && <FormError {...request} className="sm:col-span-2" />}
            </form>
          </FormCard>
        )}
      </div>
    </Section>
  );
}

/* ───────────── Pour aller plus loin : Signature et recrutement ───────────── */

function More({ items }) {
  const locale = useLocale();
  return (
    <div className="px-4 py-10 sm:px-6 sm:py-14">
      <ul className="mx-auto grid max-w-6xl gap-5 md:grid-cols-2">
        {items.map((item) => {
          const Icon = iconFor(item.icon);
          return (
            <li key={item.to}>
              <Link
                to={localePath(item.to, locale)}
                className="group flex h-full items-start gap-5 rounded-3xl bg-white p-6 shadow-[0_24px_48px_-36px_rgba(1,49,131,0.35)] ring-1 ring-line/70 transition-colors hover:bg-gold-soft sm:p-7"
              >
                <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand">
                  <Icon className="size-5" strokeWidth={1.75} aria-hidden="true" />
                </span>
                <span>
                  <span className="block text-lg font-bold tracking-[-0.01em] text-ink">{item.title}</span>
                  <span className="mt-1 block text-[15px] leading-relaxed text-ink/70">{item.text}</span>
                  <span className="mt-3 inline-flex items-center gap-1.5 text-[15px] font-semibold text-brand">
                    {item.cta}
                    <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
