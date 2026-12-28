import { useEffect, useId, useState } from "react";
import { Car, Check, ChevronDown, House, KeyRound, Plane, RotateCcw, Search, Building2 } from "lucide-react";
import { useSearchParams } from "react-router";
import { useTranslation } from "react-i18next";

import { WhatsAppIcon } from "~/components/icons/WhatsAppIcon";
import { CatalogueCard } from "~/components/pages/conciergerie/CatalogueCard";
import { ButtonLink } from "~/components/ui/Button";
import { Consent, Field, FormCard, FormError, FormSuccess, Input, Select, SubmitButton, Textarea, Trap } from "~/components/ui/Form";
import { iconFor } from "~/components/ui/icons";
import { FaqList, Heading, PageHero, Photo, scrollToId, Section } from "~/components/ui/Page";
import { priceLabel, servicePriceText, showPrices } from "~/config/pricing";
import { site } from "~/config/site";
import {
  conciergerie,
  conciergerieImages,
  DRIVER_OPTIONS,
  GUEST_OPTIONS,
  lodgingAreas,
  LODGING_TYPES,
  LODGINGS,
  VEHICLE_TYPES,
  VEHICLES,
} from "~/content/conciergerie";
import { tr, useContent } from "~/hooks/useContent";
import { useLocale } from "~/hooks/useLocale";
import { useRequestForm } from "~/hooks/useRequestForm";
import { cx } from "~/lib/cx";
import { greeting, isValidPhone } from "~/lib/forms";
import { whatsappUrl } from "~/lib/links";

/*
  Page Hope Conciergerie : présentation de la version v3 (logements, véhicules, services,
  pack arrivée, étapes, formulaire, FAQ), dans le design du site.
  ?type=logement | vehicule | conciergerie ouvre l'onglet du formulaire #reservation ;
  ?choix=… pré-remplit le message. Sans filtre : 8 offres par grille, puis « Voir tout ».
*/

const TABS = ["logement", "vehicule", "conciergerie"];
const PAGE_SIZE = 8;
const PAGE_SIZE_MOBILE = 4;
const EMPTY_LODGING = { type: "", area: "", guests: "" };
const EMPTY_VEHICLE = { type: "", driver: "" };

const matchLodging = (item, f) =>
  (!f.type || item.type === f.type) && (!f.area || item.area === f.area) && (!f.guests || item.guests >= Number(f.guests));
const matchVehicle = (item, f) => (!f.type || item.type === f.type) && (!f.driver || item.driver.includes(f.driver));

export default function ConciergeriePage() {
  const c = useContent(conciergerie);
  const locale = useLocale();
  const [params] = useSearchParams();
  const [searchTab, setSearchTab] = useState("logement");
  const [lodgingFilter, setLodgingFilter] = useState(EMPTY_LODGING);
  const [vehicleFilter, setVehicleFilter] = useState(EMPTY_VEHICLE);
  // Formulaire : onglet et offre choisie
  const [form, setForm] = useState({ tab: "logement", choice: "", tick: 0 });

  useEffect(() => {
    const type = params.get("type");
    const choice = params.get("choix") || "";
    if (TABS.includes(type) || choice) {
      setForm((f) => ({ tab: TABS.includes(type) ? type : f.tab, choice, tick: f.tick + 1 }));
    }
  }, [params]);

  // Première partie affichée du catalogue ; tout est masqué : le formulaire
  const catalogue = LODGINGS.length ? "logements" : VEHICLES.length ? "vehicules" : "reservation";

  const openForm = (tab, choice = "") => {
    setForm((f) => ({ tab, choice, tick: f.tick + 1 }));
    scrollToId("reservation");
  };

  const lodgings = LODGINGS.filter((i) => matchLodging(i, lodgingFilter));
  const vehicles = VEHICLES.filter((i) => matchVehicle(i, vehicleFilter));
  const lodgingFiltered = Object.values(lodgingFilter).some(Boolean);
  const vehicleFiltered = Object.values(vehicleFilter).some(Boolean);

  const wa = whatsappUrl(site.contact.whatsapp, `${greeting(locale)}${c.hero.whatsappMessage}.`);

  return (
    <>
      <PageHero
        id="conciergerie-title"
        breadcrumbs={[{ label: c.breadcrumb.services, to: "/services" }, { label: c.breadcrumb.page }]}
        eyebrow={c.hero.eyebrow}
        title={c.hero.title}
        highlight={c.hero.highlight}
        text={c.hero.text}
        image={conciergerieImages.hero}
        imageAlt={c.hero.alt}
        imagePosition="center 60%"
        trust={c.hero.trust.map((label, i) => ({ label, icon: [House, Car, Plane, Building2][i] }))}
        actions={
          <>
            <ButtonLink
              href={`#${catalogue}`}
              onClick={(e) => {
                e.preventDefault();
                scrollToId(catalogue);
              }}
              className="justify-between sm:justify-start"
            >
              {c.hero.cta}
            </ButtonLink>
            <ButtonLink
              href={wa}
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

      {LODGINGS.length > 0 && VEHICLES.length > 0 && (
        <SearchPanel
          c={c.search}
          tab={searchTab}
          setTab={setSearchTab}
          lodgingFilter={lodgingFilter}
          setLodgingFilter={setLodgingFilter}
          vehicleFilter={vehicleFilter}
          setVehicleFilter={setVehicleFilter}
          count={searchTab === "logement" ? lodgings.length : vehicles.length}
          filtered={searchTab === "logement" ? lodgingFiltered : vehicleFiltered}
        />
      )}

      {/* Logements */}
      {LODGINGS.length > 0 && (
        <Section id="logements" labelledBy="lodgings-title">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <Heading id="lodgings-title" align="left" eyebrow={c.lodgings.eyebrow} title={c.lodgings.title} highlight={c.lodgings.highlight} text={c.lodgings.text} />
            <ChipGroup
              label={c.search.lodgingType}
              value={lodgingFilter.type}
              allLabel={c.lodgings.all}
              options={Object.entries(LODGING_TYPES).map(([value, label]) => ({ value, label: tr(label, locale) }))}
              onChange={(type) => setLodgingFilter((f) => ({ ...f, type }))}
            />
          </div>
          <CatalogueGrid
            items={lodgings}
            kind="logement"
            filtered={lodgingFiltered}
            label={c.lodgings.label}
            grid={c.grid}
            onReset={() => setLodgingFilter(EMPTY_LODGING)}
            onSelect={openForm}
          />
          {showPrices() && <p className="mt-6 text-center text-xs text-muted">{priceLabel("note", locale)}</p>}
        </Section>
      )}

      {/* Véhicules */}
      {VEHICLES.length > 0 && (
        <Section id="vehicules" labelledBy="vehicles-title" tone="surface">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <Heading id="vehicles-title" align="left" eyebrow={c.vehicles.eyebrow} title={c.vehicles.title} highlight={c.vehicles.highlight} text={c.vehicles.text} />
            <div className="flex flex-col gap-3 lg:items-end">
              <ChipGroup
                label={c.search.category}
                value={vehicleFilter.type}
                allLabel={c.vehicles.all}
                options={Object.entries(VEHICLE_TYPES).map(([value, label]) => ({ value, label: tr(label, locale) }))}
                onChange={(type) => setVehicleFilter((f) => ({ ...f, type }))}
              />
              <Segmented
                label={c.search.driver}
                value={vehicleFilter.driver}
                options={[{ value: "", label: c.search.any }, ...DRIVER_OPTIONS.map((o) => ({ value: o.value, label: tr(o.label, locale) }))]}
                onChange={(driver) => setVehicleFilter((f) => ({ ...f, driver }))}
              />
            </div>
          </div>
          <CatalogueGrid
            items={vehicles}
            kind="vehicule"
            filtered={vehicleFiltered}
            label={c.vehicles.label}
            grid={c.grid}
            onReset={() => setVehicleFilter(EMPTY_VEHICLE)}
            onSelect={openForm}
          />
          {showPrices() && <p className="mt-6 text-center text-xs text-muted">{priceLabel("note", locale)}</p>}
        </Section>
      )}

      <ConciergeServices c={c.services} onCta={() => openForm("conciergerie")} />
      <ArrivalPack c={c.arrival} onCta={() => openForm("conciergerie")} />
      <Steps c={c.steps} />
      <ReservationForm c={c.form} form={form} setTab={(tab) => setForm((f) => ({ ...f, tab }))} />

      <Section id="faq" labelledBy="conciergerie-faq-title" tone="surface">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:gap-16">
          <Heading id="conciergerie-faq-title" align="left" eyebrow={c.faq.eyebrow} title={c.faq.title} highlight={c.faq.highlight} />
          <FaqList items={c.faq.items} />
        </div>
      </Section>
    </>
  );
}

/* ───────────── Recherche (sous le bandeau) ───────────── */

function SearchPanel({ c, tab, setTab, lodgingFilter, setLodgingFilter, vehicleFilter, setVehicleFilter, count, filtered }) {
  const locale = useLocale();
  const id = useId();
  const setL = (key) => (e) => setLodgingFilter((f) => ({ ...f, [key]: e.target.value }));
  const setV = (key) => (e) => setVehicleFilter((f) => ({ ...f, [key]: e.target.value }));

  return (
    <section id="recherche" aria-label={c.label} className="px-1 pt-1">
      <div className="rounded-[28px] bg-white px-5 py-8 sm:px-10 lg:px-12 xl:rounded-[34px]">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end">
            <div role="group" aria-label={c.label} className="flex w-fit shrink-0 rounded-full bg-surface p-1.5 ring-1 ring-line">
              {Object.entries(c.tabs).map(([value, label]) => {
                const Icon = value === "logement" ? House : Car;
                return (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={tab === value}
                    onClick={() => setTab(value)}
                    className={cx(
                      "flex h-11 items-center gap-2 rounded-full px-5 text-sm font-semibold transition-colors",
                      tab === value ? "bg-brand text-white" : "text-ink/70 hover:text-brand",
                    )}
                  >
                    <Icon className="size-4" aria-hidden="true" />
                    {label}
                  </button>
                );
              })}
            </div>

            <div className={cx("grid flex-1 gap-3", tab === "logement" ? "sm:grid-cols-3" : "sm:grid-cols-2")}>
              {tab === "logement" ? (
                <>
                  <Field label={c.lodgingType} htmlFor={`${id}-type`}>
                    <Select id={`${id}-type`} value={lodgingFilter.type} onChange={setL("type")}>
                      <option value="">{c.allTypes}</option>
                      {Object.entries(LODGING_TYPES).map(([v, l]) => (
                        <option key={v} value={v}>
                          {tr(l, locale)}
                        </option>
                      ))}
                    </Select>
                  </Field>
                  <Field label={c.area} htmlFor={`${id}-area`}>
                    <Select id={`${id}-area`} value={lodgingFilter.area} onChange={setL("area")}>
                      <option value="">{c.allAreas}</option>
                      {lodgingAreas().map((a) => (
                        <option key={a}>{a}</option>
                      ))}
                    </Select>
                  </Field>
                  <Field label={c.guests} htmlFor={`${id}-guests`}>
                    <Select id={`${id}-guests`} value={lodgingFilter.guests} onChange={setL("guests")}>
                      <option value="">{c.any}</option>
                      {GUEST_OPTIONS.map((o) => (
                        <option key={o.value} value={o.value}>
                          {tr(o.label, locale)}
                        </option>
                      ))}
                    </Select>
                  </Field>
                </>
              ) : (
                <>
                  <Field label={c.category} htmlFor={`${id}-cat`}>
                    <Select id={`${id}-cat`} value={vehicleFilter.type} onChange={setV("type")}>
                      <option value="">{c.allCategories}</option>
                      {Object.entries(VEHICLE_TYPES).map(([v, l]) => (
                        <option key={v} value={v}>
                          {tr(l, locale)}
                        </option>
                      ))}
                    </Select>
                  </Field>
                  <Field label={c.driver} htmlFor={`${id}-driver`}>
                    <Select id={`${id}-driver`} value={vehicleFilter.driver} onChange={setV("driver")}>
                      <option value="">{c.any}</option>
                      {DRIVER_OPTIONS.map((o) => (
                        <option key={o.value} value={o.value}>
                          {tr(o.label, locale)}
                        </option>
                      ))}
                    </Select>
                  </Field>
                </>
              )}
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => scrollToId(tab === "logement" ? "logements" : "vehicules")}
                className="flex h-12 items-center gap-2 rounded-full bg-brand px-6 text-[15px] font-semibold text-white shadow-[0_10px_24px_-12px_rgba(1,49,131,0.6)] transition-colors hover:bg-brand-dark"
              >
                <Search className="size-4" aria-hidden="true" />
                {c.results(count)}
              </button>
              {filtered && (
                <button
                  type="button"
                  onClick={() => (tab === "logement" ? setLodgingFilter(EMPTY_LODGING) : setVehicleFilter(EMPTY_VEHICLE))}
                  className="flex h-12 items-center gap-2 rounded-full px-4 text-sm font-semibold text-brand transition-colors hover:bg-brand-soft"
                >
                  <RotateCcw className="size-4" aria-hidden="true" />
                  {c.reset}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ───────────── Filtres en pastilles ───────────── */

function ChipGroup({ label, value, options, allLabel, onChange }) {
  const chip = (active) =>
    cx(
      "h-10 rounded-full px-4 text-sm font-semibold transition-colors",
      active ? "bg-brand text-white" : "bg-white text-ink/70 ring-1 ring-line hover:text-brand hover:ring-gold/60",
    );
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      <button type="button" aria-pressed={!value} onClick={() => onChange("")} className={chip(!value)}>
        {allLabel}
      </button>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={value === o.value}
          onClick={() => onChange(value === o.value ? "" : o.value)}
          className={chip(value === o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

function Segmented({ label, value, options, onChange }) {
  return (
    <div role="group" aria-label={label} className="flex w-full max-w-full rounded-full bg-white p-1 ring-1 ring-line sm:w-fit">
      {options.map((o) => (
        <button
          key={o.label}
          type="button"
          aria-pressed={value === o.value}
          onClick={() => onChange(o.value)}
          className={cx(
            "h-9 flex-1 rounded-full px-2.5 text-sm font-semibold whitespace-nowrap transition-colors sm:flex-none sm:px-4",
            value === o.value ? "bg-brand-soft text-brand" : "text-ink/60 hover:text-brand",
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/* ───────────── Grille d'offres ───────────── */

function CatalogueGrid({ items, kind, filtered, label, grid, onReset, onSelect }) {
  const [expanded, setExpanded] = useState(false);
  const visible = filtered || expanded ? items : items.slice(0, PAGE_SIZE);

  if (!items.length) {
    return (
      <div className="mt-10 rounded-3xl bg-surface px-6 py-12 text-center ring-1 ring-line">
        <p className="text-[15px] text-muted">{grid.empty}</p>
        <button
          type="button"
          onClick={onReset}
          className="mt-4 inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold text-brand transition-colors hover:bg-brand-soft"
        >
          <RotateCcw className="size-4" aria-hidden="true" />
          {grid.reset}
        </button>
      </div>
    );
  }

  return (
    <>
      <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {visible.map((item, i) => (
          <li key={item.id} className={!filtered && !expanded && i >= PAGE_SIZE_MOBILE ? "hidden sm:block" : undefined}>
            <CatalogueCard item={item} kind={kind} onSelect={onSelect} />
          </li>
        ))}
      </ul>
      {!filtered && items.length > PAGE_SIZE_MOBILE && (
        <div className={cx("mt-8 flex justify-center", items.length <= PAGE_SIZE && "sm:hidden")}>
          <button
            type="button"
            aria-expanded={expanded}
            onClick={() => setExpanded((v) => !v)}
            className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-[15px] font-semibold text-brand ring-1 ring-line transition-colors hover:bg-brand-soft"
          >
            {expanded ? grid.less(label) : grid.more(label, items.length)}
            <ChevronDown className={cx("size-4 transition-transform", expanded && "rotate-180")} aria-hidden="true" />
          </button>
        </div>
      )}
    </>
  );
}

/* ───────────── Services de conciergerie ───────────── */

function ConciergeServices({ c, onCta }) {
  const locale = useLocale();
  return (
    <Section labelledBy="concierge-services-title">
      <Heading id="concierge-services-title" eyebrow={c.eyebrow} title={c.title} highlight={c.highlight} text={c.text} />
      <ul className="mt-14 grid gap-5 md:grid-cols-3 md:gap-6">
        {c.items.map((item, i) => {
          const Icon = iconFor(item.icon);
          const price = servicePriceText(`conciergerie-service-${i + 1}`, locale);
          return (
            <li
              key={item.title}
              className="group flex flex-col items-center rounded-3xl bg-white px-7 pt-10 pb-8 text-center shadow-[0_24px_48px_-32px_rgba(1,49,131,0.28)] ring-1 ring-line/60 transition duration-300 hover:-translate-y-1.5"
            >
              <span className="grid size-16 place-items-center rounded-2xl bg-brand-soft text-brand transition-colors duration-300 group-hover:bg-brand group-hover:text-white">
                <Icon className="size-7" strokeWidth={1.6} aria-hidden="true" />
              </span>
              <h3 className="mt-6 font-sans text-lg font-bold text-ink">{item.title}</h3>
              <p className="mt-3 text-[15px] leading-relaxed text-ink/65">{item.text}</p>
              {price && <p className="mt-4 text-sm font-bold text-brand">{price}</p>}
            </li>
          );
        })}
      </ul>
      <div className="mt-12 flex justify-center">
        <ButtonLink
          href="#reservation"
          onClick={(e) => {
            e.preventDefault();
            onCta();
          }}
        >
          {c.cta}
        </ButtonLink>
      </div>
    </Section>
  );
}

/* ───────────── Pack arrivée : bandeau bleu compact ───────────── */

function ArrivalPack({ c, onCta }) {
  const price = servicePriceText("conciergerie-pack-arrivee", useLocale());
  return (
    <Section id="pack-arrivee" labelledBy="arrival-title" className="py-10! sm:py-12! xl:py-14!">
      <div className="relative overflow-hidden rounded-3xl bg-brand p-4 sm:p-5 lg:grid lg:grid-cols-[220px_minmax(0,1fr)_auto] lg:items-center lg:gap-8 lg:p-5 lg:pr-10">
        <span aria-hidden="true" className="absolute -right-16 -bottom-24 size-64 rounded-full border-[28px] border-gold/10" />
        <div className="relative h-40 overflow-hidden rounded-2xl sm:h-48 lg:h-[200px]">
          <Photo src={conciergerieImages.arrival} alt="" position="center 40%" />
        </div>
        <div className="relative px-2 pt-6 lg:px-0 lg:pt-0">
          <p className="flex items-center gap-2.5 text-[11px] font-bold tracking-[0.2em] text-gold uppercase">
            <KeyRound className="size-4" aria-hidden="true" />
            {c.eyebrow}
          </p>
          <h2 id="arrival-title" className="mt-3 text-2xl leading-tight font-bold tracking-[-0.03em] text-white sm:text-[1.9rem]">
            {c.title} <span className="text-gold">{c.highlight}</span>
          </h2>
          <p className="mt-2 max-w-xl text-[15px] leading-relaxed text-white/80">{c.text}</p>
          {price && <p className="mt-2 text-lg font-bold text-gold">{price}</p>}
          <ul className="mt-4 flex flex-wrap gap-2">
            {c.items.map((item) => (
              <li key={item} className="flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-[13px] font-medium text-white ring-1 ring-white/15">
                <Check className="size-3.5 text-gold" strokeWidth={3} aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
        </div>
        <div className="relative px-2 pt-6 pb-2 lg:p-0">
          <ButtonLink
            href="#reservation"
            variant="gold"
            onClick={(e) => {
              e.preventDefault();
              onCta();
            }}
            className="w-full justify-center whitespace-nowrap sm:w-auto"
          >
            {c.cta}
          </ButtonLink>
        </div>
      </div>
    </Section>
  );
}

/* ───────────── Étapes ───────────── */

function Steps({ c }) {
  return (
    <Section labelledBy="concierge-steps-title">
      <Heading id="concierge-steps-title" eyebrow={c.eyebrow} title={c.title} highlight={c.highlight} />
      <ol className="relative mt-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
        <span
          aria-hidden="true"
          className="absolute top-8 right-[12.5%] left-[12.5%] hidden h-px bg-[repeating-linear-gradient(90deg,var(--color-gold)_0_8px,transparent_8px_16px)] lg:block"
        />
        {c.items.map((step, i) => {
          const Icon = iconFor(step.icon);
          return (
            <li key={step.title} className="relative flex flex-col items-center text-center">
              <span className="relative grid size-16 place-items-center rounded-full bg-white text-brand shadow-[0_16px_32px_-20px_rgba(1,49,131,0.45)] ring-1 ring-line">
                <Icon className="size-7" strokeWidth={1.6} aria-hidden="true" />
                <span className="absolute -top-1 -right-1 grid size-6 place-items-center rounded-full bg-gold text-[11px] font-bold text-brand">
                  {i + 1}
                </span>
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

/* ───────────── Formulaire de réservation ───────────── */

const TAB_FIELDS = {
  logement: ["lodgingType", "people", "district"],
  vehicule: ["vehicleType", "driver", "pickup"],
  conciergerie: ["service", "profile"],
};

function ReservationForm({ c, form, setTab }) {
  const locale = useLocale();
  const { t } = useTranslation();
  const id = useId();
  const [values, setValues] = useState({});
  const { reset, ...request } = useRequestForm();
  const [error, setError] = useState("");

  // Offre choisie dans le catalogue : message pré-rempli
  useEffect(() => {
    if (!form.tick) return;
    reset();
    if (form.choice) setValues((v) => ({ ...v, message: c.fields.interested(form.choice) }));
    const timer = setTimeout(() => document.getElementById(`${id}-name`)?.focus({ preventScroll: true }), 500);
    return () => clearTimeout(timer);
  }, [form.tick, form.choice, c.fields, id]);

  const set = (key) => (e) => setValues((v) => ({ ...v, [key]: e.target.value }));

  const onSubmit = (e) => {
    e.preventDefault();
    if (!isValidPhone(values.phone)) {
      setError(t("form.phoneInvalid"));
      document.getElementById(`${id}-phone`)?.focus();
      return;
    }
    setError("");
    const specific = TAB_FIELDS[form.tab].map((key) => [key, c.fields[key].label, values[key] ?? c.fields[key].options[0]]);
    request.send({
      type: "conciergerie",
      form: e.currentTarget,
      locale,
      title: c.mailTitle(c.tabs[form.tab]),
      details: [["need", c.need, c.tabs[form.tab]]],
      fields: [
        ...specific,
        ["name", c.fields.name, values.name],
        ["phone", c.fields.phone, values.phone],
        ["email", c.fields.email, values.email],
        ["dates", c.fields.dates, values.dates],
        ["message", c.fields.message, values.message],
      ],
    });
  };

  return (
    <Section id="reservation" labelledBy="reservation-title" tone="surface">
      <Heading id="reservation-title" eyebrow={c.eyebrow} title={c.title} text={c.text} />
      <div className="mx-auto mt-12 max-w-4xl">
        {request.status === "done" ? (
          <FormSuccess title={c.success.title} text={c.success.text} link={request.link} reference={request.reference} onReset={() => { setValues({}); reset(); }} />
        ) : (
          <FormCard>
            <div role="tablist" aria-label={c.eyebrow} className="flex flex-wrap gap-2 rounded-full bg-white p-1.5 sm:w-fit">
              {TABS.map((tab) => (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={form.tab === tab}
                  onClick={() => setTab(tab)}
                  className={cx(
                    "flex-1 rounded-full px-3 py-2.5 text-sm font-semibold whitespace-nowrap transition-colors sm:flex-none sm:px-5",
                    form.tab === tab ? "bg-brand text-white" : "text-ink/70 hover:text-brand",
                  )}
                >
                  {c.tabsShort?.[tab] ? (
                    <>
                      <span className="sm:hidden">{c.tabsShort[tab]}</span>
                      <span className="hidden sm:inline">{c.tabs[tab]}</span>
                    </>
                  ) : (
                    c.tabs[tab]
                  )}
                </button>
              ))}
            </div>

            <form onSubmit={onSubmit} className="mt-8 grid gap-4 sm:grid-cols-2">
              <p className="text-xs font-bold tracking-[0.2em] text-gold-dark uppercase sm:col-span-2">{c.specifics[form.tab]}</p>
              {TAB_FIELDS[form.tab].map((key) => (
                <Field key={`${form.tab}-${key}`} label={c.fields[key].label} htmlFor={`${id}-${key}`}>
                  <Select id={`${id}-${key}`} value={values[key] ?? c.fields[key].options[0]} onChange={set(key)}>
                    {c.fields[key].options.map((o) => (
                      <option key={o}>{o}</option>
                    ))}
                  </Select>
                </Field>
              ))}
              <span className="my-2 h-px bg-gold/25 sm:col-span-2" aria-hidden="true" />
              <Field label={c.fields.name} required htmlFor={`${id}-name`}>
                <Input id={`${id}-name`} required autoComplete="name" value={values.name ?? ""} onChange={set("name")} />
              </Field>
              <Field label={c.fields.phone} required htmlFor={`${id}-phone`} error={error}>
                <Input id={`${id}-phone`} type="tel" inputMode="tel" required autoComplete="tel" placeholder="+229 01 00 00 00 00" value={values.phone ?? ""} onChange={set("phone")} error={error} />
              </Field>
              <Field label={c.fields.email} required htmlFor={`${id}-email`}>
                <Input id={`${id}-email`} type="email" required autoComplete="email" value={values.email ?? ""} onChange={set("email")} />
              </Field>
              <Field label={c.fields.dates} optional htmlFor={`${id}-dates`}>
                <Input id={`${id}-dates`} placeholder={c.fields.datesPlaceholder} value={values.dates ?? ""} onChange={set("dates")} />
              </Field>
              <Field label={c.fields.message} optional htmlFor={`${id}-message`} className="sm:col-span-2">
                <Textarea id={`${id}-message`} placeholder={c.fields.messagePlaceholder} value={values.message ?? ""} onChange={set("message")} />
              </Field>
              <Trap />
              <Consent className="sm:col-span-2" />
              <div className="flex flex-col gap-3 sm:col-span-2 sm:flex-row sm:items-center sm:gap-5">
                <SubmitButton disabled={request.sending} data-track="booking_submit" data-service={`conciergerie-${form.tab}`}>
                  {c.submit}
                </SubmitButton>
                <p className="text-xs leading-relaxed text-muted">{c.note}</p>
              </div>
              {request.status === "error" && <FormError {...request} className="sm:col-span-2" />}
            </form>
          </FormCard>
        )}
      </div>
    </Section>
  );
}
