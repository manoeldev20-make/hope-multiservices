import { useEffect, useId, useState } from "react";
import { useSearchParams } from "react-router";
import { CalendarDays, Car, Check, ChevronLeft, ChevronRight, Clock, Info, LockKeyhole, Minus, Plus, X } from "lucide-react";

import { WhatsAppIcon } from "~/components/icons/WhatsAppIcon";
import { Field, FormError, FormSuccess, Input, SubmitButton, Trap } from "~/components/ui/Form";
import { Img } from "~/components/ui/Img";
import { Breadcrumbs, PhotoSoon } from "~/components/ui/Page";
import { servicePriceText } from "~/config/pricing";
import { site } from "~/config/site";
import { BUILD_TIME, festivalDays, TOURISM_EVENTS } from "~/config/tourism";
import { GUIDE_PLACES, guideContent } from "~/content/guide";
import { useSetActionBarMain } from "~/hooks/useActionBar";
import { tr, useContent } from "~/hooks/useContent";
import { useLocale } from "~/hooks/useLocale";
import { useRequestForm } from "~/hooks/useRequestForm";
import { cx } from "~/lib/cx";
import { greeting } from "~/lib/forms";
import { whatsappUrl } from "~/lib/links";

/*
  « Réserver un guide local » (sous-page de Tourisme, /tourisme/reserver-un-guide), reprise de la version v3 :
  configurateur en 4 étapes à gauche, récapitulatif collant à droite.
  Calendrier sur 12 mois : les jours de festival connus (config/tourism.js) sont mis en avant.
  Même univers traditionnel que la page Tourisme (couleurs vd-*, motifs vd-pattern / vd-weave).
*/

const pad = (n) => String(n).padStart(2, "0");
const isoOf = (y, m, d) => `${y}-${pad(m + 1)}-${pad(d)}`;
const dateOf = (iso) => new Date(`${iso}T12:00:00`);
/** Mois affiché : { y, m } (m de 0 à 11). */
const monthOf = (time) => {
  const d = new Date(time + 3600000); // heure du Bénin
  return { y: d.getUTCFullYear(), m: d.getUTCMonth() };
};
const addMonths = ({ y, m }, n) => ({ y: y + Math.floor((m + n) / 12), m: (((m + n) % 12) + 12) % 12 });
const monthIndex = ({ y, m }) => y * 12 + m;

export default function GuidePage() {
  const c = useContent(guideContent);
  const locale = useLocale();
  const id = useId();
  const [duration, setDuration] = useState("demi-journee");
  const [slot, setSlot] = useState("matin");
  const [days, setDays] = useState([]); // dates "AAAA-MM-JJ", une ou plusieurs, rien de coché d'avance
  const festivals = festivalDays();
  const festivalName = (id) => tr(TOURISM_EVENTS.find((e) => e.id === id)?.name, locale);
  // Aujourd'hui : date de construction au pré-rendu, puis celle du navigateur
  const [today, setToday] = useState(() => monthOf(BUILD_TIME));
  const [todayIso, setTodayIso] = useState(null);
  const [view, setView] = useState(() => monthOf(BUILD_TIME));
  useEffect(() => {
    const t = monthOf(Date.now());
    const d = new Date(Date.now() + 3600000);
    setToday(t);
    setTodayIso(d.toISOString().slice(0, 10));
    setView((v) => (monthIndex(v) < monthIndex(t) ? t : v));
  }, []);
  const [places, setPlaces] = useState([]);
  const [customPlace, setCustomPlace] = useState("");
  const [travelers, setTravelers] = useState(2);
  const [language, setLanguage] = useState(c.contact.languages[0]);
  const [withDriver, setWithDriver] = useState(true);
  const [contact, setContact] = useState({ name: "", phone: "", email: "", message: "" });
  const [phoneError, setPhoneError] = useState(false);
  const [dateError, setDateError] = useState(false);
  const [searchParams] = useSearchParams();
  // Lien depuis le programme (« Réserver un guide pour ce jour ») : ?date=2027-01-04
  const dateParam = searchParams.get("date");
  useEffect(() => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateParam ?? "")) return;
    setDays([dateParam]);
    setView({ y: Number(dateParam.slice(0, 4)), m: Number(dateParam.slice(5, 7)) - 1 });
  }, [dateParam]);
  const request = useRequestForm();

  const togglePlace = (pid) => setPlaces((list) => (list.includes(pid) ? list.filter((p) => p !== pid) : [...list, pid]));
  const dayLabel = (iso) => {
    const label = dateOf(iso).toLocaleDateString(c.dateLocale, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    return label.charAt(0).toUpperCase() + label.slice(1);
  };
  const dayShort = (iso) => dateOf(iso).toLocaleDateString(c.dateLocale, { weekday: "short", day: "numeric", month: "long", year: "numeric" });
  const toggleDay = (d) =>
    setDays((list) => {
      setDateError(false);
      return list.includes(d) ? list.filter((x) => x !== d) : [...list, d].sort();
    });
  const datesText = days.length === 1 ? dayLabel(days[0]) : days.map(dayShort).join(", ");
  // Mois affiché : décalage du 1er (lundi = 0), nombre de jours, festivals du mois
  const firstWeekday = (new Date(view.y, view.m, 1).getDay() + 6) % 7;
  const monthDays = new Date(view.y, view.m + 1, 0).getDate();
  const monthTitle = (() => {
    const label = new Date(view.y, view.m, 1).toLocaleDateString(c.dateLocale, { month: "long", year: "numeric" });
    return label.charAt(0).toUpperCase() + label.slice(1);
  })();
  const monthFestivals = [...new Set(Array.from({ length: monthDays }, (_, i) => festivals[isoOf(view.y, view.m, i + 1)]?.id).filter(Boolean))];
  const canPrev = monthIndex(view) > monthIndex(today);
  const canNext = monthIndex(view) < monthIndex(today) + 12;
  const festivalsChosen = [...new Set(days.map((d) => festivals[d]?.id).filter(Boolean))];
  // Barre mobile : la sélection reste visible et mène au formulaire
  const placeCount = places.length + (customPlace.trim() ? 1 : 0);
  useSetActionBarMain({
    label: c.bar.label,
    sub: c.bar.sub(days.length, placeCount),
    track: "guide_bar",
    onClick: () => document.getElementById(days.length ? "guide-contact" : "guide-dates")?.scrollIntoView({ behavior: "smooth", block: "start" }),
  });
  const slotSummary = duration === "demi-journee" ? c.duration.slots[slot] : duration === "journee" ? c.duration.fullDay : c.duration.multi;
  const set = (key) => (e) => setContact((v) => ({ ...v, [key]: e.target.value }));

  const onSubmit = (e) => {
    e.preventDefault();
    if (days.length === 0) {
      setDateError(true);
      document.getElementById("guide-dates")?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    if (!contact.phone.trim().startsWith("+")) {
      setPhoneError(true);
      document.getElementById(`${id}-phone`)?.focus();
      return;
    }
    setPhoneError(false);
    const L = c.labels;
    request.send({
      type: "tourisme",
      form: e.currentTarget,
      locale,
      title: c.mailTitle,
      fields: [
        ["duration", L.duration, c.duration.options[duration].summary],
        ["slot", L.slot, slotSummary],
        ["dates", L.date, datesText],
        ["places", L.places, [...places.map((p) => c.places.items[p].full), customPlace.trim()].filter(Boolean).join(", ")],
        ["people", L.people, String(travelers)],
        ["language", L.language, language],
        ["driver", L.driver, withDriver ? L.yes : L.no],
        ["name", L.name, contact.name],
        ["phone", L.phone, contact.phone],
        ["email", L.email, contact.email],
        ["message", L.wish, contact.message],
      ],
    });
  };

  return (
    <>
      {/* En-tête */}
      <section aria-labelledby="guide-title" className="px-1 pt-1">
        <div className="vd-pattern relative overflow-hidden rounded-[28px] bg-vd-kaolin px-5 pt-8 pb-14 sm:px-10 lg:px-12 xl:rounded-[34px]">
          <div className="mx-auto max-w-6xl">
            <Breadcrumbs items={[{ label: c.breadcrumb.tourism, to: "/tourisme" }, { label: c.breadcrumb.page }]} />
            <p className="mt-10 flex items-center gap-3 text-[11px] font-bold tracking-[0.22em] text-vd-laterite uppercase sm:text-xs">
              <span aria-hidden="true" className="size-1.5 rotate-45 bg-current" />
              {c.header.eyebrow}
            </p>
            <h1 id="guide-title" className="mt-4 text-[2.4rem] leading-[1.06] font-bold tracking-[-0.035em] text-vd-night sm:text-6xl">
              {c.header.title} <span className="text-vd-laterite">{c.header.highlight}</span>
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-vd-night/70 sm:text-lg">{c.header.text}</p>
            <ol className="mt-8 flex flex-wrap gap-2">
              {c.steps.map((step, i) => (
                <li key={step} className="flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-sm font-semibold text-vd-night ring-1 ring-vd-sand">
                  <span className="grid size-6 place-items-center rounded-full bg-vd-gold text-xs font-bold text-vd-night">{i + 1}</span>
                  {step}
                </li>
              ))}
            </ol>
          </div>
          <span aria-hidden="true" className="vd-weave absolute inset-x-0 bottom-0 h-2" />
        </div>
      </section>

      <section className="px-1 pt-1">
        <div className="rounded-[28px] bg-white px-5 py-14 sm:px-10 lg:px-12 xl:rounded-[34px] xl:py-20">
          <div className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,4fr)] lg:gap-12">
            <div className="contents lg:grid lg:min-w-0 lg:grid-cols-[minmax(0,1fr)] lg:gap-6">
              {/* 1. Durée */}
              <Step n={1} title={c.duration.title} note={c.duration.note}>
                <div role="group" aria-label={c.duration.title} className="grid gap-3 sm:grid-cols-3">
                  {Object.entries(c.duration.options).map(([key, o]) => (
                    <button
                      key={key}
                      type="button"
                      aria-pressed={duration === key}
                      onClick={() => setDuration(key)}
                      className={cx(
                        "rounded-2xl p-4 text-left ring-2 transition",
                        duration === key ? "bg-vd-night text-white ring-vd-gold" : "bg-vd-kaolin text-vd-night ring-transparent hover:ring-vd-gold/50",
                      )}
                    >
                      <span className="block text-lg font-bold">{o.label}</span>
                      <span className={cx("mt-1 block text-sm font-semibold", duration === key ? "text-vd-gold-light" : "text-vd-laterite")}>{o.time}</span>
                      <span className={cx("mt-0.5 block text-xs", duration === key ? "text-white/70" : "text-muted")}>{o.hint}</span>
                      {servicePriceText(`guide-${key}`, locale) && <span className="mt-2 block text-sm font-bold">{servicePriceText(`guide-${key}`, locale)}</span>}
                    </button>
                  ))}
                </div>
                {duration === "demi-journee" && (
                  <div className="mt-4 grid grid-cols-2 gap-2 text-sm sm:flex sm:flex-wrap sm:items-center">
                    <span className="col-span-2 flex items-center gap-1.5 font-medium text-vd-night">
                      <Clock className="size-4 text-vd-laterite" aria-hidden="true" />
                      {c.duration.slotLabel}
                    </span>
                    {Object.entries(c.duration.slots).map(([key, label]) => (
                      <button
                        key={key}
                        type="button"
                        aria-pressed={slot === key}
                        onClick={() => setSlot(key)}
                        className={cx("rounded-2xl px-3 py-2 font-semibold transition-colors sm:rounded-full sm:px-3.5 sm:py-1.5", slot === key ? "bg-vd-night text-white" : "bg-vd-kaolin text-vd-night hover:bg-vd-sand")}
                      >
                        {/* Mobile : « Matin » puis les horaires dessous ; ordinateur : sur une ligne */}
                        <span className="sm:hidden">
                          {label.split(" (")[0]}
                          <span className="block text-xs font-medium opacity-75">{label.includes(" (") ? `(${label.split(" (")[1]}` : ""}</span>
                        </span>
                        <span className="hidden sm:inline">{label}</span>
                      </button>
                    ))}
                  </div>
                )}
              </Step>

              {/* 2. Date */}
              <Step n={2} id="guide-dates" title={c.date.title} note={c.date.note}>
                <div className="rounded-2xl bg-vd-kaolin p-4 sm:p-5">
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setView((v) => addMonths(v, -1))}
                      disabled={!canPrev}
                      aria-label={c.date.prev}
                      className="grid size-9 place-items-center rounded-full bg-white text-vd-night ring-1 ring-vd-sand transition hover:ring-vd-gold disabled:opacity-30"
                    >
                      <ChevronLeft className="size-4" aria-hidden="true" />
                    </button>
                    <p className="flex items-center gap-2 font-bold text-vd-night" aria-live="polite">
                      <CalendarDays className="size-5 text-vd-laterite" aria-hidden="true" />
                      {monthTitle}
                    </p>
                    <button
                      type="button"
                      onClick={() => setView((v) => addMonths(v, 1))}
                      disabled={!canNext}
                      aria-label={c.date.next}
                      className="grid size-9 place-items-center rounded-full bg-white text-vd-night ring-1 ring-vd-sand transition hover:ring-vd-gold disabled:opacity-30"
                    >
                      <ChevronRight className="size-4" aria-hidden="true" />
                    </button>
                  </div>
                  {monthFestivals.length > 0 && (
                    <p className="mt-3 flex flex-wrap items-center gap-2 text-xs font-semibold text-gold-dark">
                      <span aria-hidden="true" className="size-3 rounded bg-vd-gold/30 ring-1 ring-vd-gold" />
                      {monthFestivals.map((id) => festivalName(id)).join(" · ")}
                    </p>
                  )}
                  <p className={cx("mt-2 text-sm", dateError ? "font-semibold text-vd-laterite" : "text-muted")} role={dateError ? "alert" : undefined}>
                    {dateError ? c.date.required : c.date.hint}
                  </p>
                  <div className="mt-4 grid grid-cols-7 gap-1.5 text-center text-sm">
                    {c.date.weekdays.map((w) => (
                      <span key={w} className="py-1 text-xs font-semibold text-muted">
                        {w}
                      </span>
                    ))}
                    {Array.from({ length: firstWeekday }, (_, i) => (
                      <span key={`p${i}`} aria-hidden="true" />
                    ))}
                    {Array.from({ length: monthDays }, (_, i) => i + 1).map((d) => {
                      const iso = isoOf(view.y, view.m, d);
                      const selected = days.includes(iso);
                      const festival = festivals[iso]?.id;
                      const past = todayIso !== null && iso < todayIso;
                      return (
                        <button
                          key={iso}
                          type="button"
                          aria-pressed={selected}
                          aria-label={festival ? `${dayLabel(iso)} · ${festivalName(festival)}` : dayLabel(iso)}
                          onClick={() => toggleDay(iso)}
                          disabled={past}
                          className={cx(
                            "relative rounded-xl py-2.5 font-semibold transition disabled:cursor-not-allowed disabled:text-ink/25",
                            selected
                              ? "bg-vd-night text-white ring-2 ring-vd-gold"
                              : festival
                                ? "bg-vd-gold/20 text-vd-night ring-1 ring-vd-gold/60 hover:bg-vd-gold"
                                : "text-ink hover:bg-white",
                          )}
                        >
                          {d}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </Step>

              {/* 3. Lieux */}
              <Step n={3} title={c.places.title} note={c.places.counter(places.length)}>
                <p className="-mt-2 mb-4 text-[15px] text-muted">{c.places.text}</p>
                <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {GUIDE_PLACES.map((place) => {
                    const item = c.places.items[place.id];
                    const active = places.includes(place.id);
                    return (
                      <li key={place.id}>
                        <button
                          type="button"
                          aria-pressed={active}
                          onClick={() => togglePlace(place.id)}
                          className={cx(
                            "flex w-full items-center gap-3 rounded-2xl p-2.5 pr-4 text-left ring-2 transition",
                            active ? "bg-vd-gold/10 ring-vd-gold" : "bg-white ring-vd-sand hover:ring-vd-gold/50",
                          )}
                        >
                          <span className="size-16 shrink-0 overflow-hidden rounded-xl">
                            {place.image ? <Img src={place.image} alt={item.alt} loading="lazy" className="size-full object-cover" /> : <PhotoSoon label="" />}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="flex items-center justify-between gap-2">
                              <span className="font-bold text-vd-night">{item.name}</span>
                              <span className="text-xs font-semibold text-muted">{place.distance}</span>
                            </span>
                            <span className="mt-0.5 block truncate text-sm text-muted">{item.text}</span>
                            <span className="mt-1 block text-xs font-semibold text-vd-laterite">{item.tag}</span>
                          </span>
                          <span className={cx("grid size-6 shrink-0 place-items-center rounded-full", active ? "bg-vd-night text-vd-gold-light" : "ring-1 ring-vd-sand")}>
                            {active && <Check className="size-3.5" strokeWidth={3} aria-hidden="true" />}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
                <p className="mt-4 flex gap-3 rounded-2xl bg-gold-soft p-4 text-sm leading-relaxed text-gold-dark">
                  <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                  {c.places.advice}
                </p>
                <Field label={c.places.custom} optional htmlFor={`${id}-custom`} className="mt-4">
                  <Input id={`${id}-custom`} value={customPlace} onChange={(e) => setCustomPlace(e.target.value)} placeholder={c.places.customPlaceholder} />
                </Field>
              </Step>

              {/* 4. Contact */}
              <Step n={4} id="guide-contact" title={c.contact.title} note={c.contact.note} className="max-lg:order-2">
                {request.status === "done" ? (
                  <FormSuccess title={c.contact.sentTitle} text={c.contact.sentText} link={request.link} reference={request.reference} onReset={request.reset} />
                ) : (
                  <>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <p className="mb-1.5 text-sm font-medium text-ink">{c.contact.travelers}</p>
                        <div className="flex items-center justify-between rounded-xl bg-vd-kaolin p-2">
                          <button type="button" aria-label={c.contact.less} onClick={() => setTravelers((n) => Math.max(1, n - 1))} className="grid size-9 place-items-center rounded-lg bg-white text-vd-night ring-1 ring-vd-sand">
                            <Minus className="size-4" aria-hidden="true" />
                          </button>
                          <span className="text-center">
                            <span className="block text-lg font-bold text-vd-night" aria-live="polite">{travelers}</span>
                            <span className="block text-xs text-muted">{c.contact.travelerLabel(travelers)}</span>
                          </span>
                          <button type="button" aria-label={c.contact.more} onClick={() => setTravelers((n) => Math.min(15, n + 1))} className="grid size-9 place-items-center rounded-lg bg-white text-vd-night ring-1 ring-vd-sand">
                            <Plus className="size-4" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                      <div>
                        <p className="mb-1.5 text-sm font-medium text-ink">{c.contact.language}</p>
                        <div role="group" aria-label={c.contact.language} className="grid grid-cols-3 gap-1 rounded-xl bg-vd-kaolin p-1.5">
                          {c.contact.languages.map((lng) => (
                            <button
                              key={lng}
                              type="button"
                              aria-pressed={language === lng}
                              onClick={() => setLanguage(lng)}
                              className={cx("rounded-lg py-2.5 text-sm font-semibold transition-colors", language === lng ? "bg-vd-night text-white" : "text-vd-night hover:bg-white")}
                            >
                              {lng}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    <label className="mt-4 flex cursor-pointer items-center gap-4 rounded-2xl bg-vd-kaolin p-4">
                      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-vd-night text-vd-gold-light">
                        <Car className="size-5" aria-hidden="true" />
                      </span>
                      <span className="flex-1">
                        <span className="block font-semibold text-vd-night">{c.contact.driver}</span>
                        <span className="block text-sm text-muted">{c.contact.driverText}</span>
                      </span>
                      <input type="checkbox" checked={withDriver} onChange={(e) => setWithDriver(e.target.checked)} className="size-5 accent-[#0a1b44]" />
                    </label>

                    <form onSubmit={onSubmit} className="mt-6 grid gap-4 sm:grid-cols-2">
                      <Field label={c.contact.name} required htmlFor={`${id}-name`}>
                        <Input id={`${id}-name`} required autoComplete="name" value={contact.name} onChange={set("name")} />
                      </Field>
                      <Field label={c.contact.phone} required htmlFor={`${id}-phone`} error={phoneError ? c.contact.phoneError : undefined}>
                        <Input id={`${id}-phone`} type="tel" inputMode="tel" required autoComplete="tel" placeholder="+229 01 00 00 00 00" value={contact.phone} onChange={set("phone")} error={phoneError} />
                      </Field>
                      <Field label={c.contact.email} required htmlFor={`${id}-email`}>
                        <Input id={`${id}-email`} type="email" required autoComplete="email" value={contact.email} onChange={set("email")} />
                      </Field>
                      <Field label={c.contact.message} optional htmlFor={`${id}-message`}>
                        <Input id={`${id}-message`} placeholder={c.contact.messagePlaceholder} value={contact.message} onChange={set("message")} />
                      </Field>
                      <label className="flex items-start gap-3 text-sm leading-relaxed text-muted sm:col-span-2">
                        <input type="checkbox" required className="mt-1 size-4 shrink-0 accent-[#013183]" />
                        <span>{c.contact.consent}</span>
                      </label>
                      <Trap />
                      <SubmitButton disabled={request.sending} className="sm:col-span-2" data-track="guide_submit">
                        {c.contact.submit}
                      </SubmitButton>
                      {request.status === "error" && <FormError {...request} className="sm:col-span-2" />}
                    </form>
                  </>
                )}
              </Step>
            </div>

            {/* Récapitulatif */}
            <aside className="max-lg:order-1 lg:sticky lg:top-24 lg:self-start">
              <div className="vd-pattern-dark overflow-hidden rounded-3xl bg-vd-night text-white shadow-[0_32px_64px_-32px_rgba(10,27,68,0.6)]">
                <span aria-hidden="true" className="vd-weave block h-2" />
                <div className="p-6 sm:p-7">
                  <p className="text-xs font-bold tracking-[0.2em] text-vd-gold-light uppercase">{c.summary.eyebrow}</p>
                  <h2 className="mt-2 text-2xl font-bold tracking-[-0.02em] text-white">{c.summary.title}</h2>
                  <dl className="mt-6 grid gap-4 text-sm">
                    <Row label={c.summary.duration}>
                      {c.duration.options[duration].summary}
                      <span className="block text-white/60">{slotSummary}</span>
                    </Row>
                    <Row label={c.summary.dates(days.length)}>
                      {days.length === 0 ? (
                        <span className="text-white/60">{c.summary.noDate}</span>
                      ) : days.length === 1 ? (
                        dayLabel(days[0])
                      ) : (
                        <ul className="grid gap-1">
                          {days.map((d) => (
                            <li key={d}>{dayLabel(d)}</li>
                          ))}
                        </ul>
                      )}
                      {festivalsChosen.map((fid) => (
                        <span key={fid} className="mt-1 block w-fit rounded-full bg-vd-gold/20 px-2 py-0.5 text-xs text-vd-gold-light">
                          {c.summary.festival(festivalName(fid))}
                        </span>
                      ))}
                    </Row>
                    <Row label={`${c.summary.places} · ${c.summary.stops(places.length + (customPlace.trim() ? 1 : 0))}`}>
                      <ul className="grid gap-1.5">
                        {places.length === 0 && !customPlace.trim() && <li className="text-white/60">{c.summary.none}</li>}
                        {places.map((pid, i) => {
                          const place = GUIDE_PLACES.find((p) => p.id === pid);
                          return (
                            <li key={pid} className="flex items-center justify-between gap-2 rounded-lg bg-white/8 px-2.5 py-1.5">
                              <span>
                                {i + 1}. {c.places.items[pid].full} <span className="text-white/50">({place.distance})</span>
                              </span>
                              <button type="button" aria-label={c.summary.remove(c.places.items[pid].name)} onClick={() => togglePlace(pid)} className="text-white/60 hover:text-white">
                                <X className="size-3.5" aria-hidden="true" />
                              </button>
                            </li>
                          );
                        })}
                        {customPlace.trim() && (
                          <li className="flex items-center justify-between gap-2 rounded-lg bg-white/8 px-2.5 py-1.5">
                            <span>
                              + {customPlace.trim()} <span className="text-white/50">({c.summary.special})</span>
                            </span>
                            <button type="button" aria-label={c.summary.remove(customPlace.trim())} onClick={() => setCustomPlace("")} className="text-white/60 hover:text-white">
                              <X className="size-3.5" aria-hidden="true" />
                            </button>
                          </li>
                        )}
                      </ul>
                    </Row>
                    <div className="grid grid-cols-2 gap-4">
                      <Row label={c.summary.travelers}>{c.summary.people(travelers)}</Row>
                      <Row label={c.summary.language}>{language}</Row>
                    </div>
                    <Row label={c.summary.transport}>
                      <span className="flex items-center gap-1.5">
                        {withDriver && <Check className="size-4 text-vd-gold" strokeWidth={3} aria-hidden="true" />}
                        {withDriver ? c.summary.withDriver : c.summary.withoutDriver}
                      </span>
                    </Row>
                    <Row label={c.summary.price}>{servicePriceText(`guide-${duration}`, locale) ?? c.summary.priceValue}</Row>
                  </dl>
                  <p className="mt-6 flex gap-2.5 rounded-2xl bg-white/8 p-4 text-xs leading-relaxed text-white/75">
                    <LockKeyhole className="mt-0.5 size-4 shrink-0 text-vd-gold" aria-hidden="true" />
                    <span>
                      <strong className="text-white">{c.summary.noPayment}</strong> {c.summary.noPaymentText}
                    </span>
                  </p>
                  <a
                    href={whatsappUrl(site.contact.whatsapp, `${greeting(locale)}${c.summary.whatsappMessage}`)}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-track="whatsapp_click"
                    className="mt-5 flex items-center justify-center gap-2 rounded-full bg-vd-gold px-5 py-3 text-[15px] font-bold text-vd-night transition-colors hover:bg-vd-gold-light"
                  >
                    <WhatsAppIcon className="size-5" />
                    {c.summary.whatsapp}
                  </a>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}

function Step({ n, id, title, note, className, children }) {
  return (
    <section id={id} className={cx("min-w-0 scroll-mt-24 rounded-3xl bg-white p-5 ring-1 ring-vd-sand sm:p-7", className)}>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-3 text-xl font-bold tracking-[-0.015em] text-vd-night">
          <span className="grid size-8 place-items-center rounded-full bg-vd-laterite text-sm font-bold text-white">{n}</span>
          {title}
        </h2>
        {note && <span className="rounded-full bg-vd-kaolin px-3 py-1 text-xs font-semibold text-vd-laterite">{note}</span>}
      </div>
      {children}
    </section>
  );
}

function Row({ label, children }) {
  return (
    <div>
      <dt className="text-xs font-semibold tracking-[0.08em] text-white/55 uppercase">{label}</dt>
      <dd className="mt-1 font-medium text-white">{children}</dd>
    </div>
  );
}
