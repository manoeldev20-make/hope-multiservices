import { useEffect, useId, useRef, useState } from "react";
import { Building2, Check, Clock, FileText, GraduationCap, House, MapPin, ShieldCheck, X } from "lucide-react";
import { useSearchParams } from "react-router";
import { useTranslation } from "react-i18next";

import { WhatsAppIcon } from "~/components/icons/WhatsAppIcon";
import { VodunDaysBanner } from "~/components/sections/VodunDaysBanner";
import { ButtonLink } from "~/components/ui/Button";
import { Consent, Field, FormCard, FormError, FormSuccess, Input, Select, SubmitButton, Textarea, Trap } from "~/components/ui/Form";
import { iconFor } from "~/components/ui/icons";
import { Chip, FaqList, Heading, PageHero, Photo, scrollToId, Section } from "~/components/ui/Page";
import { careClean, careImages, careServices, careZones } from "~/content/careClean";
import { servicePriceText } from "~/config/pricing";
import { site } from "~/config/site";
import { useContent } from "~/hooks/useContent";
import { useLocale } from "~/hooks/useLocale";
import { useRequestForm } from "~/hooks/useRequestForm";
import { cx } from "~/lib/cx";
import { greeting, isValidPhone, formatDate, todayIso } from "~/lib/forms";
import { whatsappUrl } from "~/lib/links";

/*
  Page Hope Care & Clean : contenus de la version v3, design du site.
  Tous les boutons « devis » mènent au formulaire #devis, pré-rempli selon le bouton utilisé.
  Depuis la page Demander un devis : /care-clean?service=menage#devis pré-remplit la prestation.
*/

const FORM_ID = "devis";
const TRUST_ICONS = [GraduationCap, FileText, ShieldCheck, Building2];

export default function CareCleanPage() {
  const c = useContent(careClean);
  const locale = useLocale();
  const [params] = useSearchParams();
  // Sélection faite avec un bouton de la page : prestation et/ou formule, à reporter dans le formulaire
  const [pick, setPick] = useState({ service: "", plan: "", district: "", tick: 0 });

  // Pré-remplissage depuis l'adresse (?service=…&quartier=…)
  useEffect(() => {
    const service = params.get("service") || "";
    const district = params.get("quartier") || "";
    if (!service && !district) return;
    const known = careServices.some((s) => s.id === service);
    setPick((p) => ({ ...p, service: known ? service : "", district, tick: p.tick + 1 }));
  }, [params]);

  const choose = (partial) => {
    setPick((p) => ({ ...p, ...partial, tick: p.tick + 1 }));
    scrollToId(FORM_ID);
  };

  const waHero = whatsappUrl(site.contact.whatsapp, `${greeting(locale)}${c.hero.whatsappMessage}.`);

  return (
    <>
      <PageHero
        id="care-title"
        breadcrumbs={[{ label: c.breadcrumb }]}
        eyebrow={c.hero.eyebrow}
        title={c.hero.title}
        highlight={c.hero.highlight}
        text={c.hero.text}
        image={careImages.hero}
        imageAlt={c.hero.alt}
        imagePosition="center 30%"
        badge={{ icon: Clock, ...c.hero.badge }}
        note={c.hero.note}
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
              data-service="care-clean"
            >
              {c.hero.cta}
            </ButtonLink>
            <ButtonLink
              href={waHero}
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
      <Plans c={c.plans} onPick={(plan) => choose({ plan })} />
      <Process c={c.process} onCta={() => choose({})} />
      <WhyTrust c={c.why} />
      <QuoteSection c={c.quote} services={c.services} plans={c.plans} pick={pick} onClearPlan={() => setPick((p) => ({ ...p, plan: "" }))} />
      <FaqZones c={c.faq} />
      <VodunDaysBanner stacked {...c.vodun} />
    </>
  );
}

/* ───────────── Prestations : deux onglets ───────────── */

function Services({ c, onPick }) {
  const locale = useLocale();
  const [tab, setTab] = useState("maison");
  const [params] = useSearchParams();
  // ?onglet=entreprise (menu « Nos services ») ouvre l'onglet Entreprises & chantiers
  useEffect(() => {
    if (params.get("onglet") === "entreprise") setTab("entreprise");
  }, [params]);
  const tabsId = useId();
  const items = careServices.filter((s) => s.group === tab);

  return (
    <Section id="prestations" labelledBy="care-services-title">
      <Heading id="care-services-title" eyebrow={c.eyebrow} title={c.title} highlight={c.highlight} text={c.text} />

      {/* Onglets */}
      <div role="tablist" aria-label={c.eyebrow} className="mx-auto mt-10 flex w-fit rounded-full bg-surface p-1.5 ring-1 ring-line">
        {Object.entries(c.tabs).map(([id, label]) => {
          const Icon = id === "maison" ? House : Building2;
          const active = tab === id;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              id={`${tabsId}-${id}`}
              aria-selected={active}
              aria-controls={`${tabsId}-panel`}
              onClick={() => setTab(id)}
              className={cx(
                "flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold transition-colors sm:px-6",
                active ? "bg-brand text-white shadow-[0_10px_24px_-12px_rgba(1,49,131,0.6)]" : "text-ink/70 hover:text-brand",
              )}
            >
              <Icon className="size-4" aria-hidden="true" />
              {label}
            </button>
          );
        })}
      </div>

      <div id={`${tabsId}-panel`} role="tabpanel" aria-labelledby={`${tabsId}-${tab}`}>
        <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((service) => {
            const Icon = iconFor(service.icon);
            const item = c.items[service.id];
            return (
              <li
                key={service.id}
                className="group flex flex-col overflow-hidden rounded-3xl bg-white shadow-[0_24px_48px_-32px_rgba(1,49,131,0.28)] ring-1 ring-line/70 transition duration-300 hover:-translate-y-1.5 hover:shadow-[0_32px_64px_-28px_rgba(1,49,131,0.35)]"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-surface">
                  <Photo
                    src={careImages.services[service.id]}
                    alt={item.alt}
                    className="transition-transform duration-500 group-hover:scale-105"
                  />
                  <span className="absolute top-3 left-3 grid size-11 place-items-center rounded-xl bg-white/95 text-brand shadow-sm">
                    <Icon className="size-5" strokeWidth={1.75} aria-hidden="true" />
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <h3 className="font-sans text-lg font-bold tracking-[-0.01em] text-ink">{item.title}</h3>
                  <p className="mt-2 flex-1 text-[15px] leading-relaxed text-ink/65">{item.text}</p>
                  <p className="mt-4 text-sm font-bold text-brand">{servicePriceText(`care-${service.id}`, locale) ?? c.freeQuote}</p>
                  <button
                    type="button"
                    onClick={() => onPick(service.id)}
                    className="group/btn mt-4 inline-flex items-center gap-2 self-start text-[15px] font-semibold text-brand transition-colors hover:text-brand-dark"
                    data-track="quote_click"
                    data-service={service.id}
                  >
                    {c.cta}
                    <span aria-hidden="true" className="transition-transform group-hover/btn:translate-x-0.5">→</span>
                  </button>
                </div>
              </li>
            );
          })}
        </ul>

        {tab === "maison" && (
          <div className="mt-8 grid gap-6 rounded-3xl bg-gold-soft p-7 ring-1 ring-gold/25 sm:p-9 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:items-center lg:gap-12">
            <div>
              <h3 className="text-xl font-bold tracking-[-0.015em] text-ink sm:text-2xl">{c.reassurance.title}</h3>
              <p className="mt-3 text-[15px] leading-relaxed text-ink/70">{c.reassurance.text}</p>
            </div>
            <ul className="grid gap-3 sm:grid-cols-2">
              {c.reassurance.bullets.map((b) => (
                <li key={b} className="flex items-start gap-3 rounded-2xl bg-white px-4 py-3.5 text-[15px] font-medium text-ink">
                  <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-brand text-white">
                    <Check className="size-3" strokeWidth={3} aria-hidden="true" />
                  </span>
                  {b}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </Section>
  );
}

/* ───────────── Formules ───────────── */

function Plans({ c, onPick }) {
  const locale = useLocale();
  return (
    <Section id="formules" labelledBy="care-plans-title" tone="surface">
      <Heading id="care-plans-title" eyebrow={c.eyebrow} title={c.title} highlight={c.highlight} text={c.text} />
      <ul className="mt-14 grid gap-5 lg:grid-cols-3 lg:items-stretch lg:gap-6">
        {c.items.map((plan) => {
          const Icon = iconFor(plan.icon);
          const hi = plan.highlighted;
          const price = servicePriceText(`care-formule-${plan.id}`, locale);
          return (
            <li
              key={plan.id}
              className={cx(
                "relative flex flex-col rounded-3xl p-8 sm:p-9",
                hi
                  ? "bg-brand text-white shadow-[0_32px_64px_-28px_rgba(1,49,131,0.6)] lg:-my-3 lg:py-12"
                  : "bg-white shadow-[0_24px_48px_-32px_rgba(1,49,131,0.28)]",
              )}
            >
              {plan.badge && (
                <span className="absolute top-6 right-6 rounded-full bg-gold px-3 py-1 text-xs font-bold text-brand">
                  {plan.badge}
                </span>
              )}
              <span className={cx("grid size-12 place-items-center rounded-xl", hi ? "bg-white/10 text-gold" : "bg-brand-soft text-brand")}>
                <Icon className="size-6" strokeWidth={1.75} aria-hidden="true" />
              </span>
              <h3 className={cx("mt-6 font-sans text-2xl font-bold tracking-[-0.02em]", hi ? "text-white" : "text-ink")}>{plan.title}</h3>
              <p className={cx("mt-2 text-[15px] leading-relaxed", hi ? "text-white/80" : "text-ink/65")}>{plan.text}</p>
              {price && <p className={cx("mt-4 text-lg font-bold", hi ? "text-gold" : "text-brand")}>{price}</p>}
              <ul className="mt-6 grid flex-1 gap-3">
                {plan.bullets.map((b) => (
                  <li key={b} className={cx("flex items-start gap-3 text-[15px]", hi ? "text-white/90" : "text-ink/80")}>
                    <Check className={cx("mt-0.5 size-4 shrink-0", hi ? "text-gold" : "text-gold-dark")} strokeWidth={2.75} aria-hidden="true" />
                    {b}
                  </li>
                ))}
              </ul>
              <button
                type="button"
                onClick={() => onPick(plan.id)}
                className={cx(
                  "mt-8 rounded-full px-5 py-3.5 text-[15px] font-semibold transition-colors",
                  hi ? "bg-gold text-brand hover:bg-[#dcbb4f]" : "bg-brand-soft text-brand hover:bg-brand hover:text-white",
                )}
                data-track="quote_click"
                data-plan={plan.id}
              >
                {plan.cta}
              </button>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}

/* ───────────── Déroulement ───────────── */

function Process({ c, onCta }) {
  return (
    <Section labelledBy="care-process-title">
      <Heading id="care-process-title" eyebrow={c.eyebrow} title={c.title} highlight={c.highlight} text={c.text} />
      <ol className="relative mt-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
        <span
          aria-hidden="true"
          className="absolute top-8 right-[12.5%] left-[12.5%] hidden h-px bg-[repeating-linear-gradient(90deg,var(--color-gold)_0_8px,transparent_8px_16px)] lg:block"
        />
        {c.steps.map((step, i) => {
          const Icon = iconFor(step.icon);
          return (
            <li key={step.title} className="relative flex flex-col items-center text-center">
              <span className="relative grid size-16 place-items-center rounded-full bg-white text-brand shadow-[0_16px_32px_-20px_rgba(1,49,131,0.45)] ring-1 ring-line">
                <Icon className="size-7" strokeWidth={1.6} aria-hidden="true" />
                <span className="absolute -top-1 -right-1 grid size-6 place-items-center rounded-full bg-gold text-[11px] font-bold text-brand">
                  {i + 1}
                </span>
              </span>
              <h3 className="mt-6 font-sans text-lg font-bold tracking-[-0.01em] text-ink">{step.title}</h3>
              <p className="mt-2 max-w-[16rem] text-[15px] leading-relaxed text-ink/65">{step.text}</p>
              {step.timing && (
                <span className="mt-3 rounded-full bg-gold-soft px-3 py-1 text-xs font-semibold text-gold-dark">{step.timing}</span>
              )}
            </li>
          );
        })}
      </ol>
      <div className="mt-12 flex justify-center">
        <ButtonLink
          href={`#${FORM_ID}`}
          onClick={(e) => {
            e.preventDefault();
            onCta();
          }}
          data-track="quote_click"
        >
          {c.cta}
        </ButtonLink>
      </div>
    </Section>
  );
}

/* ───────────── Pourquoi nous faire confiance ───────────── */

function WhyTrust({ c }) {
  return (
    <Section labelledBy="care-why-title" tone="surface">
      <div className="grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:items-center lg:gap-16">
        <figure className="relative h-[380px] overflow-hidden rounded-3xl sm:h-[480px]">
          <Photo src={careImages.equipe} alt={c.alt} position="46% 30%" />
          <figcaption className="absolute bottom-4 left-4 flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-brand shadow-sm">
            <ShieldCheck className="size-4 text-gold-dark" aria-hidden="true" />
            {c.caption}
          </figcaption>
        </figure>
        <div>
          <Heading id="care-why-title" align="left" eyebrow={c.eyebrow} title={c.title} highlight={c.highlight} />
          <ul className="mt-10 grid gap-5 sm:grid-cols-2">
            {c.pillars.map((p) => {
              const Icon = iconFor(p.icon);
              return (
                <li key={p.title} className="rounded-3xl bg-white p-6 shadow-[0_16px_32px_-28px_rgba(1,49,131,0.35)]">
                  <span className="grid size-11 place-items-center rounded-xl bg-brand text-gold">
                    <Icon className="size-5" strokeWidth={1.8} aria-hidden="true" />
                  </span>
                  <h3 className="mt-5 font-sans text-[17px] font-bold text-ink">{p.title}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-muted">{p.text}</p>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </Section>
  );
}

/* ───────────── Formulaire de devis ───────────── */

const EMPTY = { name: "", phone: "", service: "", district: "", districtOther: "", date: "", message: "" };

function QuoteSection({ c, services, plans, pick, onClearPlan }) {
  const locale = useLocale();
  const id = useId();
  const nameRef = useRef(null);
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const { reset, ...request } = useRequestForm();
  const { t: i18n } = useTranslation();
  const t = {
    nameMissing: i18n("form.nameMissing"),
    phoneMissing: i18n("form.phoneMissing"),
    phoneInvalid: i18n("form.phoneInvalid"),
    choose: i18n("form.choose"),
  };

  // Reprend la prestation / le quartier choisis avec un bouton de la page, puis place le curseur
  useEffect(() => {
    if (!pick.tick) return;
    reset();
    setValues((v) => {
      const next = { ...v, service: pick.service || v.service };
      if (pick.district) {
        const known = [...careZones.quartiers, ...careZones.communes].find(
          (z) => z.toLowerCase() === pick.district.trim().toLowerCase(),
        );
        if (known) next.district = known;
        else {
          next.district = "autre";
          next.districtOther = pick.district.trim();
        }
      }
      return next;
    });
    const timer = setTimeout(() => nameRef.current?.focus({ preventScroll: true }), 500);
    return () => clearTimeout(timer);
  }, [pick.tick, pick.service, pick.district]);

  const plan = plans.items.find((p) => p.id === pick.plan);
  const set = (key) => (e) => {
    setValues((v) => ({ ...v, [key]: e.target.value }));
    if (errors[key]) setErrors((er) => ({ ...er, [key]: undefined }));
  };

  const onSubmit = (e) => {
    e.preventDefault();
    const er = {};
    if (!values.name.trim()) er.name = t.nameMissing;
    if (!values.phone.trim()) er.phone = t.phoneMissing;
    else if (!isValidPhone(values.phone)) er.phone = t.phoneInvalid;
    if (!values.service) er.service = c.errors.service;
    if (values.district === "autre" && !values.districtOther.trim()) er.districtOther = c.errors.districtOther;
    if (!document.getElementById(`${id}-consent`)?.checked) er.consent = i18n("form.consentMissing");
    setErrors(er);
    if (Object.keys(er).length) {
      document.getElementById(`${id}-${Object.keys(er)[0]}`)?.focus();
      return;
    }
    const district = values.district === "autre" ? values.districtOther.trim() : values.district;
    request.send({
      type: "devis-care-clean",
      form: e.currentTarget,
      locale,
      title: c.title_wa,
      fields: [
        ["service", c.fields.service, services.items[values.service]?.title],
        ["plan", c.fields.plan, plan?.title],
        ["district", c.fields.district, district],
        ["date", c.fields.date, formatDate(values.date)],
        ["name", c.fields.name, values.name.trim()],
        ["phone", c.fields.phone, values.phone.trim()],
        ["message", c.fields.message, values.message.trim()],
      ],
    });
  };

  return (
    <Section id={FORM_ID} labelledBy="care-quote-title">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:gap-14">
        <div>
          <Heading id="care-quote-title" align="left" eyebrow={c.eyebrow} title={c.title} text={c.text} />
          <ul className="mt-8 grid gap-4">
            {c.points.map((p) => (
              <li key={p} className="flex items-center gap-3 text-[15px] font-medium text-ink">
                <span className="grid size-7 place-items-center rounded-full bg-brand text-gold">
                  <Check className="size-3.5" strokeWidth={3} aria-hidden="true" />
                </span>
                {p}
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
              onClearPlan();
            }}
          />
        ) : (
          <FormCard>
            <form noValidate onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-2">
              {plan && (
                <p className="flex items-center justify-between gap-3 rounded-2xl bg-white px-4 py-3 text-sm sm:col-span-2">
                  <span>
                    {c.planChosen} <strong className="text-brand">{plan.title}</strong>
                  </span>
                  <button type="button" onClick={onClearPlan} className="flex items-center gap-1 font-semibold text-muted hover:text-brand">
                    <X className="size-4" aria-hidden="true" />
                    {c.remove}
                  </button>
                </p>
              )}
              <Field label={c.fields.name} required htmlFor={`${id}-name`} error={errors.name}>
                <Input ref={nameRef} id={`${id}-name`} autoComplete="name" value={values.name} onChange={set("name")} error={errors.name} />
              </Field>
              <Field label={c.fields.phone} required htmlFor={`${id}-phone`} error={errors.phone}>
                <Input
                  id={`${id}-phone`}
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  placeholder={c.fields.phonePlaceholder}
                  value={values.phone}
                  onChange={set("phone")}
                  error={errors.phone}
                />
              </Field>
              <Field label={c.fields.service} required htmlFor={`${id}-service`} error={errors.service}>
                <Select id={`${id}-service`} value={values.service} onChange={set("service")} error={errors.service}>
                  <option value="">{t.choose}</option>
                  {Object.entries(services.tabs).map(([group, label]) => (
                    <optgroup key={group} label={label}>
                      {careServices
                        .filter((s) => s.group === group)
                        .map((s) => (
                          <option key={s.id} value={s.id}>
                            {services.items[s.id].title}
                          </option>
                        ))}
                    </optgroup>
                  ))}
                </Select>
              </Field>
              <Field label={c.fields.district} optional htmlFor={`${id}-district`}>
                <Select id={`${id}-district`} value={values.district} onChange={set("district")}>
                  <option value="">{t.choose}</option>
                  {[...careZones.quartiers, ...careZones.communes].map((z) => (
                    <option key={z} value={z}>
                      {z}
                    </option>
                  ))}
                  <option value="autre">{c.fields.other}</option>
                </Select>
              </Field>
              {values.district === "autre" && (
                <Field label={c.fields.districtOther} required htmlFor={`${id}-districtOther`} error={errors.districtOther} className="sm:col-span-2">
                  <Input id={`${id}-districtOther`} value={values.districtOther} onChange={set("districtOther")} error={errors.districtOther} />
                </Field>
              )}
              <Field label={c.fields.date} optional htmlFor={`${id}-date`}>
                <Input id={`${id}-date`} type="date" min={todayIso()} value={values.date} onChange={set("date")} />
              </Field>
              <Field label={c.fields.message} optional htmlFor={`${id}-message`} className="sm:col-span-2">
                <Textarea id={`${id}-message`} rows={3} value={values.message} onChange={set("message")} />
              </Field>
              <Trap />
              <Consent id={`${id}-consent`} error={errors.consent} className="sm:col-span-2" />
              <div className="flex flex-col gap-3 sm:col-span-2 sm:flex-row sm:items-center sm:gap-5">
                <SubmitButton disabled={request.sending} data-track="quote_submit" data-service="care-clean">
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

/* ───────────── FAQ et zones couvertes ───────────── */

function FaqZones({ c }) {
  const locale = useLocale();
  return (
    <Section id="faq" labelledBy="care-faq-title" tone="surface">
      <div className="grid gap-12 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:gap-16">
        <div>
          <Heading id="care-faq-title" align="left" eyebrow={c.eyebrow} title={c.title} highlight={c.highlight} />
          <div className="mt-10 rounded-3xl bg-white p-7 shadow-[0_16px_32px_-28px_rgba(1,49,131,0.35)]">
            <h3 className="flex items-center gap-2 text-lg font-bold text-ink">
              <MapPin className="size-5 text-gold-dark" aria-hidden="true" />
              {c.zonesTitle}
            </h3>
            <p className="mt-2 text-[15px] leading-relaxed text-muted">{c.zonesText}</p>
            <ul className="mt-5 flex flex-wrap gap-2">
              {[...careZones.quartiers, ...careZones.communes].map((z) => (
                <li key={z}>
                  <Chip>{z}</Chip>
                </li>
              ))}
            </ul>
            <p className="mt-5 text-sm text-muted">
              {c.zonesOther}{" "}
              <a
                href={whatsappUrl(site.contact.whatsapp, `${greeting(locale)}${c.zonesMessage}.`)}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-brand underline-offset-4 hover:underline"
              >
                {c.zonesCta} →
              </a>
            </p>
          </div>
        </div>
        <FaqList items={c.items} />
      </div>
    </Section>
  );
}
