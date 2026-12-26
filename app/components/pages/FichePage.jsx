import { useId, useState } from "react";
import { ArrowRight, Car, Check, ChevronDown, ChevronLeft, ChevronRight, LockKeyhole, MapPin } from "lucide-react";
import { Link, useParams } from "react-router";
import { useTranslation } from "react-i18next";

import { WhatsAppIcon } from "~/components/icons/WhatsAppIcon";
import { CatalogueCard } from "~/components/pages/conciergerie/CatalogueCard";
import { ButtonLink } from "~/components/ui/Button";
import { Consent, Field, FormError, Input, SubmitButton, Trap } from "~/components/ui/Form";
import { iconFor } from "~/components/ui/icons";
import { Breadcrumbs, Photo, Section } from "~/components/ui/Page";
import { euro, fcfa, fcfaWithEuro, priceLabel, SHOW_DRAFT_PRICES, unit } from "~/config/pricing";
import { site } from "~/config/site";
import { conciergerie, LODGINGS, VEHICLES } from "~/content/conciergerie";
import { ficheLabels, FICHES } from "~/content/fiches";
import { useSetActionBarMain } from "~/hooks/useActionBar";
import { tr } from "~/hooks/useContent";
import { useLocale } from "~/hooks/useLocale";
import { useRequestForm } from "~/hooks/useRequestForm";
import { cx } from "~/lib/cx";
import { formatDate, greeting, todayIso } from "~/lib/forms";
import { localePath, whatsappUrl } from "~/lib/links";

/*
  Modèle commun des fiches Hope Conciergerie (logement ou véhicule), repris de la version v3.
  Contenu : content/fiches.js. La carte de réservation envoie une demande (pas de paiement en ligne).
*/

export default function FichePage() {
  const { slug } = useParams();
  const locale = useLocale();
  const fiche = FICHES[slug];
  const L = ficheLabels[locale];
  const crumbs = conciergerie[locale].breadcrumb;

  // Barre mobile : le prix et « Réserver » restent sous le pouce, la carte de réservation est plus bas
  const price = fiche?.booking.price;
  useSetActionBarMain(
    fiche
      ? {
          label: L.bar,
          sub: SHOW_DRAFT_PRICES ? `${L.barFrom} ${fcfa(price, locale)} ${unit(fiche.booking.unit, locale)}` : undefined,
          track: "fiche_bar",
          onClick: () => document.getElementById("reserver")?.scrollIntoView({ behavior: "smooth", block: "start" }),
        }
      : null,
  );

  if (!fiche) {
    return (
      <Section>
        <p className="text-center text-lg text-ink/70">{L.notFound}</p>
        <div className="mt-6 flex justify-center">
          <ButtonLink to={localePath("/conciergerie", locale)}>{L.back}</ButtonLink>
        </div>
      </Section>
    );
  }

  const f = fiche[locale];
  const isLodging = fiche.kind === "logement";
  const listPath = isLodging ? "/conciergerie#logements" : "/conciergerie#vehicules";
  const similar = (isLodging ? LODGINGS : VEHICLES).filter((i) => i.fiche !== fiche.id && i.image).slice(0, 3);

  return (
    <>
      <section aria-labelledby="fiche-title" className="px-1 pt-1">
        <div className="rounded-[28px] bg-white px-5 pt-8 pb-10 sm:px-10 lg:px-12 xl:rounded-[34px]">
          <div className="mx-auto max-w-6xl">
            <Breadcrumbs
              items={[
                { label: crumbs.page, to: "/conciergerie" },
                { label: isLodging ? crumbs.lodgings : crumbs.vehicles, to: listPath },
                { label: f.title },
              ]}
            />
            <p className="mt-8 text-[11px] font-semibold tracking-[0.2em] text-muted uppercase sm:text-xs">{f.category}</p>
            <h1 id="fiche-title" className="mt-3 text-[2rem] leading-[1.1] font-bold tracking-[-0.03em] text-ink sm:text-5xl">
              {f.title}
            </h1>
            <p className="mt-3 flex items-center gap-2 text-[15px] text-muted">
              {isLodging ? <MapPin className="size-4 text-gold-dark" aria-hidden="true" /> : <Car className="size-4 text-gold-dark" aria-hidden="true" />}
              {f.subtitle} · {L.ref} {fiche.ref}
            </p>
            <Gallery gallery={fiche.gallery} locale={locale} label={L.photo} />
          </div>
        </div>
      </section>

      <Section tone="surface">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-12">
          <div className="grid gap-6">
            <ul className="flex flex-wrap gap-2.5">
              {f.facts.map((fact) => {
                const Icon = iconFor(fact.icon);
                return (
                  <li key={fact.label} className="flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-sm font-semibold text-ink ring-1 ring-line">
                    <Icon className="size-4 text-brand" aria-hidden="true" />
                    {fact.label}
                  </li>
                );
              })}
            </ul>

            <Block title={f.highlightsTitle}>
              <ul className="grid gap-4">
                {f.highlights.map((h) => {
                  const Icon = iconFor(h.icon);
                  return (
                    <li key={h.title} className="flex gap-4">
                      <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-brand text-gold">
                        <Icon className="size-5" aria-hidden="true" />
                      </span>
                      <span>
                        <span className="block font-semibold text-ink">{h.title}</span>
                        {h.text && <span className="mt-1 block text-[15px] leading-relaxed text-muted">{h.text}</span>}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </Block>

            {f.description && <About paragraphs={f.description} L={L} />}

            {f.rooms && (
              <Block title={L.rooms}>
                <ul className="grid gap-4 sm:grid-cols-3">
                  {f.rooms.map((room) => {
                    const Icon = iconFor(room.icon);
                    return (
                      <li key={room.title} className="rounded-2xl bg-surface p-5">
                        <Icon className="size-6 text-brand" aria-hidden="true" />
                        <p className="mt-3 font-semibold text-ink">{room.title}</p>
                        <ul className="mt-2 grid gap-1 text-sm text-muted">
                          {room.items.map((line) => (
                            <li key={line}>{line}</li>
                          ))}
                        </ul>
                      </li>
                    );
                  })}
                </ul>
              </Block>
            )}

            {f.amenities && (
              <Block title={f.amenitiesTitle}>
                <ul className="grid gap-3 sm:grid-cols-2">
                  {f.amenities.map((a) => {
                    const Icon = iconFor(a.icon);
                    return (
                      <li key={a.label} className="flex items-center gap-3 text-[15px] text-ink">
                        <Icon className="size-5 text-gold-dark" aria-hidden="true" />
                        {a.label}
                      </li>
                    );
                  })}
                </ul>
              </Block>
            )}

            {f.requirements && (
              <Block title={f.requirements.title}>
                <ul className="grid gap-3">
                  {f.requirements.items.map((line) => (
                    <li key={line} className="flex items-start gap-3 text-[15px] text-ink">
                      <Check className="mt-0.5 size-4 shrink-0 text-gold-dark" strokeWidth={2.75} aria-hidden="true" />
                      {line}
                    </li>
                  ))}
                </ul>
                <p className="mt-4 rounded-xl bg-gold-soft px-4 py-3 text-sm font-medium text-gold-dark">{f.requirements.note}</p>
              </Block>
            )}

            {f.location && (
              <Block title={L.location}>
                <p className="text-[15px] leading-relaxed text-ink/75">{f.location.text}</p>
                <ul className="mt-5 grid gap-3 sm:grid-cols-3">
                  {f.location.pois.map((poi) => {
                    const Icon = iconFor(poi.icon);
                    return (
                      <li key={poi.label} className="rounded-2xl bg-surface p-4">
                        <Icon className="size-5 text-brand" aria-hidden="true" />
                        <p className="mt-2 text-sm font-semibold text-ink">{poi.label}</p>
                        <p className="text-sm text-muted">{poi.detail}</p>
                      </li>
                    );
                  })}
                </ul>
                <p className="mt-4 flex items-center gap-2 text-sm text-muted">
                  <LockKeyhole className="size-4 text-gold-dark" aria-hidden="true" />
                  {f.location.note}
                </p>
              </Block>
            )}

            <Block title={L.conditions}>
              <div className="grid gap-2">
                {f.conditions.map((cond, i) => {
                  const Icon = iconFor(cond.icon);
                  return (
                    <details key={cond.title} open={i === 0} className="group rounded-2xl bg-surface px-5">
                      <summary className="flex cursor-pointer list-none items-center gap-3 py-4 font-semibold text-ink [&::-webkit-details-marker]:hidden">
                        <Icon className="size-5 text-brand" aria-hidden="true" />
                        <span className="flex-1">{cond.title}</span>
                        <ChevronDown className="size-4 text-muted transition-transform group-open:rotate-180" aria-hidden="true" />
                      </summary>
                      <p className="pb-5 text-[15px] leading-relaxed text-ink/70">{cond.text}</p>
                    </details>
                  );
                })}
              </div>
            </Block>
          </div>

          <aside className="lg:sticky lg:top-24 lg:self-start">
            <BookingCard fiche={fiche} f={f} L={L} />
          </aside>
        </div>
      </Section>

      {similar.length > 0 && (
        <Section labelledBy="similar-title">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <h2 id="similar-title" className="text-[1.75rem] font-bold tracking-[-0.03em] text-ink sm:text-4xl">
              {f.similar}
            </h2>
            <Link to={localePath(listPath, locale)} className="flex items-center gap-1.5 text-[15px] font-semibold text-brand hover:text-brand-dark">
              {f.all}
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
          <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {similar.map((item) => (
              <li key={item.id}>
                <CatalogueCard item={item} kind={fiche.kind} />
              </li>
            ))}
          </ul>
        </Section>
      )}
    </>
  );
}

/* ───────────── Galerie ───────────── */

function Gallery({ gallery, locale, label }) {
  const photos = gallery.filter((p) => p.src);
  const [index, setIndex] = useState(0);
  const current = photos[index] ?? photos[0];
  if (!current) return null;

  // Grande photo à gauche, colonne de 5 vignettes à droite (mobile : vignettes en ligne dessous).
  // Au-delà de 5 photos, la 5e vignette affiche « +N » et les flèches de la grande photo font défiler.
  const thumbs = photos.slice(0, 5);
  const extra = photos.length - thumbs.length;
  const go = (step) => setIndex((i) => (i + step + photos.length) % photos.length);

  return (
    <div className={cx("mt-8 grid gap-3 sm:gap-4", photos.length > 1 && "lg:grid-cols-[minmax(0,1fr)_22%]")}>
      <div
        className={cx(
          "group relative aspect-[16/10] overflow-hidden rounded-3xl sm:aspect-[2/1]",
          current.contain ? "bg-white ring-1 ring-line" : "bg-surface",
        )}
      >
        <img
          src={current.src}
          alt={tr(current.alt, locale)}
          fetchPriority="high"
          className={cx("size-full", current.contain ? "object-contain p-6" : "object-cover")}
        />
        {photos.length > 1 && (
          <>
            {[
              { step: -1, Icon: ChevronLeft, side: "left-3 sm:left-4", aria: locale === "en" ? "Previous photo" : "Photo précédente" },
              { step: 1, Icon: ChevronRight, side: "right-3 sm:right-4", aria: locale === "en" ? "Next photo" : "Photo suivante" },
            ].map(({ step, Icon, side, aria }) => (
              <button
                key={step}
                type="button"
                onClick={() => go(step)}
                aria-label={aria}
                className={cx(
                  "absolute top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-brand shadow-[0_8px_20px_-10px_rgba(1,49,131,0.5)] backdrop-blur transition hover:bg-white lg:opacity-0 lg:group-hover:opacity-100 lg:focus-visible:opacity-100",
                  side,
                )}
              >
                <Icon className="size-5" aria-hidden="true" />
              </button>
            ))}
            <span className="absolute right-4 bottom-4 rounded-full bg-black/55 px-3 py-1 text-xs font-semibold text-white backdrop-blur">
              {index + 1} / {photos.length}
            </span>
          </>
        )}
      </div>

      {photos.length > 1 && (
        <div className="lg:relative">
          {/* Sur grand écran, la colonne prend exactement la hauteur de la grande photo */}
        <ul className="grid grid-cols-5 gap-2 sm:gap-3 lg:absolute lg:inset-0 lg:grid-cols-1 lg:grid-rows-5 lg:gap-4">
          {thumbs.map((p, i) => {
            const more = extra > 0 && i === thumbs.length - 1;
            const selected = index === i || (more && index >= i);
            return (
              <li key={i} className="min-h-0">
                <button
                  type="button"
                  onClick={() => setIndex(i)}
                  aria-label={label(i + 1)}
                  aria-pressed={selected}
                  className={cx(
                    "relative block aspect-[4/3] w-full overflow-hidden rounded-xl transition lg:aspect-auto lg:h-full lg:rounded-2xl",
                    selected ? "ring-2 ring-gold ring-offset-2 ring-offset-white" : "opacity-80 hover:opacity-100",
                  )}
                >
                  <Photo src={p.src} alt="" />
                  {more && (
                    <span className="absolute inset-0 grid place-items-center bg-brand/60 text-lg font-bold text-white">+{extra}</span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
        </div>
      )}
    </div>
  );
}

/* ───────────── Blocs ───────────── */

function Block({ title, children }) {
  return (
    <section className="rounded-3xl bg-white p-6 shadow-[0_16px_32px_-28px_rgba(1,49,131,0.35)] sm:p-8">
      <h2 className="mb-5 text-xl font-bold tracking-[-0.015em] text-ink">{title}</h2>
      {children}
    </section>
  );
}

function About({ paragraphs, L }) {
  const [more, setMore] = useState(false);
  return (
    <Block title={L.about}>
      <div className="grid gap-3 text-[15px] leading-relaxed text-ink/75">
        {(more ? paragraphs : paragraphs.slice(0, 1)).map((p) => (
          <p key={p.slice(0, 40)}>{p}</p>
        ))}
      </div>
      {paragraphs.length > 1 && (
        <button
          type="button"
          onClick={() => setMore((v) => !v)}
          aria-expanded={more}
          className="mt-4 flex items-center gap-1.5 text-sm font-semibold text-brand"
        >
          {more ? L.readLess : L.readMore}
          <ChevronDown className={cx("size-4 transition-transform", more && "rotate-180")} aria-hidden="true" />
        </button>
      )}
    </Block>
  );
}

/* ───────────── Carte de réservation ───────────── */

function BookingCard({ fiche, f, L }) {
  const locale = useLocale();
  const id = useId();
  const { booking } = fiche;
  const B = L.booking;
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [withDriver, setWithDriver] = useState(true);
  const [options, setOptions] = useState([]);
  const [contact, setContact] = useState({ name: "", phone: "" });
  const request = useRequestForm();
  const { t } = useTranslation();
  const setField = (key) => (e) => setContact((v) => ({ ...v, [key]: e.target.value }));
  const toggle = (o) => setOptions((list) => (list.includes(o) ? list.filter((x) => x !== o) : [...list, o]));

  const onSubmit = (e) => {
    e.preventDefault();
    request.send({
      type: "conciergerie",
      form: e.currentTarget,
      locale,
      title: B.mailTitle(f.title, fiche.ref),
      details: [["listing", B.listing, `${f.title} (${L.ref} ${fiche.ref})`]],
      fields: [
        ["start", f.startLabel, formatDate(start)],
        ["end", f.endLabel, formatDate(end)],
        ...(booking.driverChoice ? [["formula", B.formula, withDriver ? B.withDriver : B.withoutDriver]] : []),
        ["options", B.options, options.map((o) => f.options[o]).join(", ")],
        ["price", priceLabel("from", locale), `${fcfaWithEuro(booking.price, locale)} ${unit(booking.unit, locale)}`],
        ["name", t("form.name"), contact.name.trim()],
        ["phone", t("form.phone"), contact.phone.trim()],
      ],
    });
  };

  return (
    <form id="reserver" onSubmit={onSubmit} className="scroll-mt-24 rounded-3xl bg-white p-6 shadow-[0_24px_60px_-30px_rgba(1,49,131,0.35)] ring-1 ring-line sm:p-7">
      <p className="text-2xl font-bold tracking-[-0.02em] text-brand">
        {fcfa(booking.price, locale)}
        {SHOW_DRAFT_PRICES && <span className="text-base font-medium text-muted"> {unit(booking.unit, locale)}</span>}
      </p>
      {SHOW_DRAFT_PRICES && (
        <p className="mt-1 text-xs text-muted">
          {euro(booking.price, locale)} {unit(booking.unit, locale)} · {priceLabel("note", locale)}
        </p>
      )}

      {booking.driverChoice && (
        <div role="group" aria-label={B.formula} className="mt-6 grid grid-cols-2 rounded-full bg-surface p-1 ring-1 ring-line">
          {[
            [false, B.withoutDriver],
            [true, B.withDriver],
          ].map(([value, label]) => (
            <button
              key={label}
              type="button"
              aria-pressed={withDriver === value}
              onClick={() => setWithDriver(value)}
              className={cx("rounded-full py-2.5 text-sm font-semibold transition-colors", withDriver === value ? "bg-brand text-white" : "text-ink/70 hover:text-brand")}
            >
              {label}
            </button>
          ))}
        </div>
      )}

      <div className="mt-5 grid grid-cols-2 gap-3">
        <Field label={f.startLabel} required htmlFor={`${id}-start`}>
          <Input id={`${id}-start`} type="date" required min={todayIso()} value={start} onChange={(e) => setStart(e.target.value)} className="px-3" />
        </Field>
        <Field label={f.endLabel} required htmlFor={`${id}-end`}>
          <Input id={`${id}-end`} type="date" required min={start || todayIso()} value={end} onChange={(e) => setEnd(e.target.value)} className="px-3" />
        </Field>
      </div>

      <fieldset className="mt-5">
        <legend className="mb-2 text-sm font-medium text-ink">{B.options}</legend>
        <ul className="grid gap-2">
          {booking.options.map((o) => (
            <li key={o}>
              <label className="flex cursor-pointer items-center gap-3 rounded-xl bg-surface px-3.5 py-3 text-sm text-ink">
                <input type="checkbox" checked={options.includes(o)} onChange={() => toggle(o)} className="size-4 accent-[#013183]" />
                {f.options[o]}
              </label>
            </li>
          ))}
        </ul>
      </fieldset>

      {site.apiBaseUrl && (
        <div className="mt-5 grid gap-4">
          <Field label={t("form.name")} required htmlFor={`${id}-name`}>
            <Input id={`${id}-name`} required autoComplete="name" value={contact.name} onChange={setField("name")} />
          </Field>
          <Field label={t("form.phone")} required htmlFor={`${id}-phone`}>
            <Input id={`${id}-phone`} type="tel" inputMode="tel" required autoComplete="tel" placeholder="+229 01 00 00 00 00" value={contact.phone} onChange={setField("phone")} />
          </Field>
          <Consent />
          <Trap />
        </div>
      )}

      <SubmitButton disabled={request.sending} className="mt-6 w-full" data-track="booking_submit" data-service={fiche.id}>
        {B.submit}
      </SubmitButton>
      <p className="mt-3 text-center text-xs text-muted">{B.note}</p>
      {request.status === "done" && (
        <p role="status" className="mt-4 rounded-xl bg-brand-soft px-4 py-3 text-center text-sm font-medium text-brand">
          {request.link ? t("form.readyText") : B.sent}{" "}
          {request.reference && t("form.reference", { reference: request.reference })}
          {request.link && (
            <a href={request.link} className="underline underline-offset-4">
              {t("form.openMail")}
            </a>
          )}
        </p>
      )}
      {request.status === "error" && <FormError {...request} className="mt-4 text-center" />}
      <a
        href={whatsappUrl(site.contact.whatsapp, `${greeting(locale)}${B.questionMessage(f.title, fiche.ref)}`)}
        target="_blank"
        rel="noopener noreferrer"
        data-track="whatsapp_click"
        className="mt-5 flex items-center justify-center gap-2 border-t border-line pt-5 text-sm font-semibold text-brand hover:text-brand-dark"
      >
        <WhatsAppIcon className="size-4" />
        {B.question}
      </a>
    </form>
  );
}
