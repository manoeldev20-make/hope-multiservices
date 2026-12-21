import { useId, useState } from "react";
import { BriefcaseBusiness, Check, FileText, LockKeyhole, MapPin, Phone, ShieldAlert, Star, Upload, X } from "lucide-react";
import { useTranslation } from "react-i18next";

import { WhatsAppIcon } from "~/components/icons/WhatsAppIcon";
import { ButtonLink } from "~/components/ui/Button";
import { Field, FormCard, Input, Select, SubmitButton, Textarea } from "~/components/ui/Form";
import { iconFor } from "~/components/ui/icons";
import { FaqList, Heading, PageHero, scrollToId, Section } from "~/components/ui/Page";
import { site } from "~/config/site";
import { careers, careersImages, JOBS, MAX_CV } from "~/content/careers";
import { useContent } from "~/hooks/useContent";
import { useLocale } from "~/hooks/useLocale";
import { cx } from "~/lib/cx";
import { greeting, isValidPhone, submitRequest } from "~/lib/forms";
import { whatsappUrl } from "~/lib/links";

/*
  Page « Nous rejoindre » : contenus de la version v3, design du site.
  Candidature : sans API, elle part par WhatsApp et le candidat y joint son CV ;
  avec site.apiBaseUrl, le back-office pourra recevoir le fichier.
*/

export default function CareersPage() {
  const c = useContent(careers);
  const locale = useLocale();
  const [role, setRole] = useState("");
  const wa = whatsappUrl(site.contact.whatsapp, `${greeting(locale)}${c.whatsappMessage}`);

  const apply = (value) => {
    setRole(value);
    scrollToId("candidature");
  };

  return (
    <>
      <PageHero
        id="careers-title"
        breadcrumbs={[{ label: c.breadcrumb }]}
        eyebrow={c.hero.eyebrow}
        title={c.hero.title}
        highlight={c.hero.highlight}
        text={c.hero.text}
        image={careersImages.hero}
        imageAlt={c.hero.alt}
        imagePosition="46% 30%"
        badge={{ icon: BriefcaseBusiness, ...c.hero.badge }}
        trust={c.hero.trust.map((label) => ({ label, icon: Check }))}
        actions={
          <>
            <ButtonLink
              href="#postes"
              onClick={(e) => {
                e.preventDefault();
                scrollToId("postes");
              }}
              className="justify-between sm:justify-start"
            >
              {c.hero.cta}
            </ButtonLink>
            <ButtonLink href={wa} variant="secondary" icon={WhatsAppIcon} target="_blank" rel="noopener noreferrer" className="justify-center" data-track="whatsapp_click">
              {c.hero.whatsapp}
            </ButtonLink>
          </>
        }
      />

      {/* Pourquoi nous rejoindre */}
      <Section labelledBy="careers-why-title">
        <Heading id="careers-why-title" eyebrow={c.why.eyebrow} title={c.why.title} highlight={c.why.highlight} text={c.why.text} />
        <ul className="mt-14 grid gap-5 md:grid-cols-3 md:gap-6">
          {c.why.items.map((item) => {
            const Icon = iconFor(item.icon);
            return (
              <li key={item.title} className="rounded-3xl bg-brand-soft p-7 sm:p-8">
                <span className="grid size-12 place-items-center rounded-xl bg-brand text-gold">
                  <Icon className="size-5" strokeWidth={1.8} aria-hidden="true" />
                </span>
                <h3 className="mt-6 font-sans text-xl font-bold tracking-[-0.015em] text-brand">{item.title}</h3>
                <p className="mt-3 text-[15px] leading-relaxed text-muted">{item.text}</p>
              </li>
            );
          })}
        </ul>
      </Section>

      <Jobs c={c.jobs} onApply={apply} />
      <Process c={c.process} />
      <Prepare c={c.prepare} />
      <Application c={c.form} role={role} setRole={setRole} wa={wa} />

      <Section labelledBy="careers-faq-title">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:gap-16">
          <Heading id="careers-faq-title" align="left" eyebrow={c.faq.eyebrow} title={c.faq.title} highlight={c.faq.highlight} />
          <FaqList items={c.faq.items.filter((i) => i.a)} />
        </div>
      </Section>

      {/* Bandeau final */}
      <section aria-labelledby="careers-final-title" className="px-1 pt-1">
        <div className="relative isolate overflow-hidden rounded-[28px] bg-brand px-6 py-16 text-center sm:px-12 sm:py-20 xl:rounded-[34px]">
          <span aria-hidden="true" className="absolute -top-32 -left-24 -z-10 size-80 rounded-full bg-white/5" />
          <span aria-hidden="true" className="absolute -right-20 -bottom-40 -z-10 size-96 rounded-full border-[40px] border-gold/10" />
          <h2 id="careers-final-title" className="mx-auto max-w-3xl text-[2rem] leading-[1.1] font-bold tracking-[-0.03em] text-white sm:text-5xl">
            {c.final.title} <span className="text-gold">{c.final.highlight}</span>
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-white/80 sm:text-lg">{c.final.text}</p>
          <div className="mt-9 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center sm:gap-4">
            <ButtonLink
              href="#postes"
              variant="light"
              onClick={(e) => {
                e.preventDefault();
                scrollToId("postes");
              }}
              className="justify-between sm:justify-start"
            >
              {c.final.cta}
            </ButtonLink>
            <ButtonLink href={wa} variant="ghostLight" icon={WhatsAppIcon} target="_blank" rel="noopener noreferrer" className="justify-center" data-track="whatsapp_click">
              {c.final.whatsapp}
            </ButtonLink>
          </div>
        </div>
      </section>
    </>
  );
}

/* ───────────── Postes ───────────── */

function Jobs({ c, onApply }) {
  const [filter, setFilter] = useState("all");
  const jobs = JOBS.filter((j) => filter === "all" || j.id === filter);
  const chip = (active) =>
    cx("h-10 rounded-full px-4 text-sm font-semibold transition-colors", active ? "bg-brand text-white" : "bg-white text-ink/70 ring-1 ring-line hover:text-brand");
  return (
    <Section id="postes" labelledBy="jobs-title" tone="surface">
      <Heading id="jobs-title" eyebrow={c.eyebrow} title={c.title} highlight={c.highlight} text={c.text} />
      <div role="group" aria-label={c.eyebrow} className="mt-10 flex flex-wrap justify-center gap-2">
        <button type="button" aria-pressed={filter === "all"} onClick={() => setFilter("all")} className={chip(filter === "all")}>
          {c.all}
        </button>
        {Object.entries(c.filters).map(([id, label]) => (
          <button key={id} type="button" aria-pressed={filter === id} onClick={() => setFilter(id)} className={chip(filter === id)}>
            {label}
          </button>
        ))}
      </div>
      <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {jobs.map((job) => {
          const Icon = iconFor(job.icon);
          const item = c.items[job.id];
          return (
            <li key={job.id} className="flex flex-col rounded-3xl bg-white p-7 shadow-[0_24px_48px_-32px_rgba(1,49,131,0.28)]">
              <div className="flex items-start justify-between gap-3">
                <span className="grid size-12 place-items-center rounded-xl bg-brand-soft text-brand">
                  <Icon className="size-6" strokeWidth={1.7} aria-hidden="true" />
                </span>
                <span className="rounded-full bg-gold-soft px-3 py-1 text-right text-xs font-semibold text-gold-dark">{item.contract}</span>
              </div>
              <h3 className="mt-6 font-sans text-lg font-bold text-ink">{item.title}</h3>
              <p className="mt-1 flex items-center gap-1.5 text-sm text-muted">
                <MapPin className="size-3.5 text-gold-dark" aria-hidden="true" />
                {job.place}
              </p>
              <p className="mt-3 flex-1 text-[15px] leading-relaxed text-ink/65">{item.text}</p>
              <button
                type="button"
                onClick={() => onApply(job.id)}
                className="mt-6 self-start rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-dark"
              >
                {c.apply}
              </button>
            </li>
          );
        })}
        {filter === "all" && (
          <li className="flex flex-col justify-between rounded-3xl bg-brand p-7 text-white">
            <div>
              <span className="grid size-12 place-items-center rounded-xl bg-white/10 text-gold">
                <BriefcaseBusiness className="size-6" aria-hidden="true" />
              </span>
              <h3 className="mt-6 font-sans text-lg font-bold text-white">{c.other.title}</h3>
              <p className="mt-3 text-[15px] leading-relaxed text-white/80">{c.other.text}</p>
            </div>
            <button
              type="button"
              onClick={() => onApply("autre")}
              className="mt-6 self-start rounded-full bg-gold px-5 py-2.5 text-sm font-semibold text-brand transition-colors hover:bg-[#dcbb4f]"
            >
              {c.other.cta}
            </button>
          </li>
        )}
      </ul>
    </Section>
  );
}

/* ───────────── Recrutement en 4 étapes ───────────── */

function Process({ c }) {
  return (
    <Section labelledBy="careers-process-title">
      <Heading id="careers-process-title" eyebrow={c.eyebrow} title={c.title} highlight={c.highlight} text={c.text} />
      <ol className="relative mt-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
        <span aria-hidden="true" className="absolute top-8 right-[12.5%] left-[12.5%] hidden h-px bg-[repeating-linear-gradient(90deg,var(--color-gold)_0_8px,transparent_8px_16px)] lg:block" />
        {c.steps.map((step, i) => {
          const Icon = iconFor(step.icon);
          return (
            <li key={step.title} className="relative flex flex-col items-center text-center">
              <span className="relative grid size-16 place-items-center rounded-full bg-white text-brand shadow-[0_16px_32px_-20px_rgba(1,49,131,0.45)] ring-1 ring-line">
                <Icon className="size-7" strokeWidth={1.6} aria-hidden="true" />
                <span className="absolute -top-1 -right-1 grid size-6 place-items-center rounded-full bg-gold text-[11px] font-bold text-brand">{i + 1}</span>
              </span>
              <h3 className="mt-6 font-sans text-lg font-bold text-ink">{step.title}</h3>
              <p className="mt-2 max-w-[16rem] text-[15px] leading-relaxed text-ink/65">{step.text}</p>
            </li>
          );
        })}
      </ol>
    </Section>
  );
}

/* ───────────── Ce qu'il faut préparer ───────────── */

function Prepare({ c }) {
  return (
    <Section labelledBy="careers-prepare-title" tone="surface">
      <Heading id="careers-prepare-title" eyebrow={c.eyebrow} title={c.title} highlight={c.highlight} />
      <div className="mt-14 grid gap-5 lg:grid-cols-2 lg:gap-6">
        <div className="rounded-3xl bg-white p-7 sm:p-9">
          <h3 className="flex items-center gap-3 text-xl font-bold text-ink">
            <Star className="size-5 text-gold-dark" aria-hidden="true" />
            {c.qualitiesTitle}
          </h3>
          <ul className="mt-6 grid gap-5">
            {c.qualities.map((q) => (
              <li key={q.title} className="flex gap-3">
                <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-brand text-white">
                  <Check className="size-3.5" strokeWidth={3} aria-hidden="true" />
                </span>
                <span>
                  <span className="block font-semibold text-ink">{q.title}</span>
                  <span className="mt-0.5 block text-[15px] leading-relaxed text-muted">{q.text}</span>
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-6 rounded-xl bg-brand-soft px-4 py-3 text-sm font-medium text-brand">{c.qualitiesNote}</p>
        </div>
        <div className="rounded-3xl bg-white p-7 sm:p-9">
          <h3 className="flex items-center gap-3 text-xl font-bold text-ink">
            <FileText className="size-5 text-gold-dark" aria-hidden="true" />
            {c.goodTitle}
          </h3>
          <ul className="mt-6 grid gap-5">
            {c.good.map((g) => {
              const Icon = iconFor(g.icon);
              return (
                <li key={g.title} className="flex gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-gold-soft text-gold-dark">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <span>
                    <span className="block font-semibold text-ink">{g.title}</span>
                    <span className="mt-0.5 block text-[15px] leading-relaxed text-muted">{g.text}</span>
                  </span>
                </li>
              );
            })}
          </ul>
          <p className="mt-6 text-sm text-muted">{c.help}</p>
        </div>
      </div>
      <div className="mt-5 flex flex-col items-start gap-4 rounded-3xl bg-brand px-7 py-6 text-white sm:flex-row sm:items-center sm:justify-between">
        <p className="flex items-center gap-3 font-semibold">
          <ShieldAlert className="size-6 shrink-0 text-gold" aria-hidden="true" />
          {c.scam}
        </p>
        {site.contact.phone && (
          <a href={`tel:${site.contact.phone.replace(/\s/g, "")}`} className="flex shrink-0 items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm font-semibold ring-1 ring-white/20 hover:bg-white/20" data-track="phone_click">
            <Phone className="size-4 text-gold" aria-hidden="true" />
            {c.scamCall} {site.contact.phone}
          </a>
        )}
      </div>
    </Section>
  );
}

/* ───────────── Formulaire de candidature ───────────── */

const EMPTY_CHIPS = { experience: [], days: [], hours: [], languages: [], licence: [] };

function Application({ c, role, setRole, wa }) {
  const locale = useLocale();
  const { t } = useTranslation();
  const id = useId();
  const [values, setValues] = useState({ name: "", phone: "", city: "", email: "", message: "", licenceSince: "" });
  const [chips, setChips] = useState({ ...EMPTY_CHIPS, languages: [c.languageOptions[0]] });
  const [cv, setCv] = useState(null);
  const [cvError, setCvError] = useState("");
  const [errors, setErrors] = useState({});
  const [sent, setSent] = useState("");
  const set = (key) => (e) => setValues((v) => ({ ...v, [key]: e.target.value }));
  const pick = (group, value, single) =>
    setChips((cur) => {
      const list = cur[group];
      if (single) return { ...cur, [group]: list.includes(value) ? [] : [value] };
      return { ...cur, [group]: list.includes(value) ? list.filter((v) => v !== value) : [...list, value] };
    });

  const onCv = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > MAX_CV) {
      setCvError(c.cvTooBig);
      setCv(null);
      return;
    }
    setCvError("");
    setCv(file);
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    const er = {};
    if (!isValidPhone(values.phone)) er.phone = t("form.phoneInvalid");
    for (const g of ["experience", "days", "hours", "languages"]) if (!chips[g].length) er[g] = c.chooseOne;
    if (role === "chauffeur" && !chips.licence.length) er.licence = c.chooseOne;
    setErrors(er);
    if (Object.keys(er).length) return;
    const L = c.labels;
    const result = await submitRequest({
      kind: "candidature",
      locale,
      title: c.waTitle,
      fields: [
        [L.role, c.roles[role] ?? L.notSet],
        [c.name, values.name],
        [c.phone, values.phone],
        [c.city, values.city],
        [L.experience, chips.experience.join(", ")],
        [L.days, chips.days.join(", ")],
        [L.hours, chips.hours.join(", ")],
        [L.languages, chips.languages.join(", ")],
        ...(role === "chauffeur" ? [[L.licence, chips.licence.join(", ")], [L.licenceSince, values.licenceSince]] : []),
        [c.email, values.email],
        [c.message, values.message],
        [L.cv, cv ? L.cvSent(cv.name) : L.noCv],
      ],
    });
    if (result.ok) setSent(result.channel === "whatsapp" && cv ? c.sentWithCv : c.sent);
  };

  const ChipRow = ({ group, label, options, single }) => (
    <fieldset className="sm:col-span-2">
      <legend className="mb-2 text-sm font-medium text-ink">
        {label}
        <span className="text-gold-dark"> *</span>
      </legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => {
          const active = chips[group].includes(o);
          return (
            <button
              key={o}
              type="button"
              aria-pressed={active}
              onClick={() => pick(group, o, single)}
              className={cx(
                "flex h-10 items-center gap-1.5 rounded-full px-4 text-sm font-semibold transition-colors",
                active ? "bg-brand text-white" : "bg-white text-ink/70 ring-1 ring-line hover:text-brand",
              )}
            >
              {active && <Check className="size-3.5" strokeWidth={3} aria-hidden="true" />}
              {o}
            </button>
          );
        })}
      </div>
      {errors[group] && <p className="mt-1.5 text-sm text-red-700">{errors[group]}</p>}
    </fieldset>
  );

  return (
    <Section id="candidature" labelledBy="application-title">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:gap-14">
        <div>
          <Heading id="application-title" align="left" eyebrow={c.eyebrow} title={c.title} highlight={c.highlight} text={c.text} />
          <ButtonLink href={wa} icon={WhatsAppIcon} arrow={false} target="_blank" rel="noopener noreferrer" className="mt-8 px-6 py-3.5" data-track="whatsapp_click">
            {c.whatsapp}
          </ButtonLink>
          <p className="mt-3 text-sm text-muted">{c.whatsappHint}</p>
          <p className="mt-8 flex gap-3 rounded-2xl bg-surface p-4 text-sm leading-relaxed text-muted">
            <LockKeyhole className="mt-0.5 size-4 shrink-0 text-gold-dark" aria-hidden="true" />
            {c.privacy}
          </p>
        </div>

        <FormCard>
          {sent ? (
            <p role="status" className="flex items-start gap-3 rounded-2xl bg-white p-6 text-[15px] font-medium text-brand">
              <Check className="mt-0.5 size-5 shrink-0 text-gold-dark" strokeWidth={3} aria-hidden="true" />
              {sent}
            </p>
          ) : (
            <form onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-2">
              <div className="flex items-center justify-between gap-3 rounded-2xl bg-white px-4 py-3 text-sm sm:col-span-2">
                <span className="text-muted">
                  {c.selected} :{" "}
                  {role ? <strong className="text-brand">{c.roles[role]}</strong> : <span>{c.none}</span>}
                </span>
                {role && (
                  <button type="button" aria-label={c.remove} onClick={() => setRole("")} className="text-muted hover:text-brand">
                    <X className="size-4" aria-hidden="true" />
                  </button>
                )}
              </div>
              <Field label={c.name} required htmlFor={`${id}-name`}>
                <Input id={`${id}-name`} required autoComplete="name" placeholder={c.namePlaceholder} value={values.name} onChange={set("name")} />
              </Field>
              <Field label={c.phone} required htmlFor={`${id}-phone`} error={errors.phone}>
                <Input id={`${id}-phone`} type="tel" inputMode="tel" required autoComplete="tel" placeholder="+229 01 00 00 00 00" value={values.phone} onChange={set("phone")} error={errors.phone} />
              </Field>
              <Field label={c.city} required htmlFor={`${id}-city`}>
                <Input id={`${id}-city`} required placeholder={c.cityPlaceholder} value={values.city} onChange={set("city")} />
              </Field>
              <Field label={c.role} required htmlFor={`${id}-role`}>
                <Select id={`${id}-role`} required value={role} onChange={(e) => setRole(e.target.value)}>
                  <option value="">{c.rolePlaceholder}</option>
                  {Object.entries(c.roles).map(([v, l]) => (
                    <option key={v} value={v}>
                      {l}
                    </option>
                  ))}
                </Select>
              </Field>
              {ChipRow({ group: "experience", label: c.experience, options: c.experienceOptions, single: true })}
              {ChipRow({ group: "days", label: c.days, options: c.dayOptions })}
              {ChipRow({ group: "hours", label: c.hours, options: c.hourOptions })}
              {ChipRow({ group: "languages", label: c.languages, options: c.languageOptions })}
              {role === "chauffeur" && (
                <div className="grid gap-4 rounded-2xl bg-white p-5 sm:col-span-2 sm:grid-cols-2">
                  <p className="text-xs font-bold tracking-[0.2em] text-gold-dark uppercase sm:col-span-2">{c.driverTitle}</p>
                  {ChipRow({ group: "licence", label: c.licence, options: c.licenceOptions })}
                  <Field label={c.licenceSince} htmlFor={`${id}-since`}>
                    <Select id={`${id}-since`} value={values.licenceSince} onChange={set("licenceSince")}>
                      <option value="">—</option>
                      {c.licenceSinceOptions.map((o) => (
                        <option key={o}>{o}</option>
                      ))}
                    </Select>
                  </Field>
                </div>
              )}
              <Field label={c.email} optional htmlFor={`${id}-email`}>
                <Input id={`${id}-email`} type="email" autoComplete="email" value={values.email} onChange={set("email")} />
              </Field>
              <div>
                <p className="mb-1.5 text-sm font-medium text-ink">
                  {c.cv} <span className="font-normal text-muted">({t("form.optional")})</span>
                </p>
                {cv ? (
                  <div className="flex h-12 items-center justify-between gap-2 rounded-xl bg-white px-4 text-sm ring-1 ring-line">
                    <span className="truncate font-medium text-ink">{cv.name}</span>
                    <button type="button" aria-label={c.cvRemove} onClick={() => setCv(null)} className="text-muted hover:text-brand">
                      <X className="size-4" aria-hidden="true" />
                    </button>
                  </div>
                ) : (
                  <label className="flex h-12 cursor-pointer items-center gap-2 rounded-xl border border-dashed border-gold/60 bg-white px-4 text-sm font-semibold text-brand hover:bg-brand-soft">
                    <Upload className="size-4" aria-hidden="true" />
                    {c.cvChoose}
                    <input type="file" accept=".pdf,.doc,.docx,image/*" onChange={onCv} className="sr-only" />
                  </label>
                )}
                <p className={cx("mt-1.5 text-xs", cvError ? "text-red-700" : "text-muted")}>{cvError || (cv ? c.cvReady : c.cvHint)}</p>
              </div>
              <Field label={c.message} optional htmlFor={`${id}-message`} className="sm:col-span-2">
                <Textarea id={`${id}-message`} rows={3} placeholder={c.messagePlaceholder} value={values.message} onChange={set("message")} />
              </Field>
              <label className="flex items-start gap-3 text-sm leading-relaxed text-muted sm:col-span-2">
                <input type="checkbox" required className="mt-1 size-4 shrink-0 accent-[#013183]" />
                <span>{c.consent}</span>
              </label>
              <div className="flex flex-col gap-3 sm:col-span-2 sm:flex-row sm:items-center sm:gap-5">
                <SubmitButton data-track="application_submit">{c.submit}</SubmitButton>
                <p className="text-xs leading-relaxed text-muted">{c.note}</p>
              </div>
            </form>
          )}
        </FormCard>
      </div>
    </Section>
  );
}
