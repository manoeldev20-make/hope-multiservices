import { ArrowRight, Car, House, MapPin } from "lucide-react";
import { Link } from "react-router";

import { Img } from "~/components/ui/Img";
import { PhotoSoon } from "~/components/ui/Page";
import { euro, fcfa, showPrices, unit } from "~/config/pricing";
import { conciergerie, LODGING_TYPES, productPath, VEHICLE_TYPES } from "~/content/conciergerie";
import { tr } from "~/hooks/useContent";
import { useLocale } from "~/hooks/useLocale";
import { cx } from "~/lib/cx";
import { localePath } from "~/lib/links";

/** Lien d'une offre : sa page détaillée, ou le formulaire de réservation pré-rempli. */
export function itemPath(item, kind, locale) {
  const page = productPath(item, kind);
  if (page) return localePath(page, locale);
  const choice = encodeURIComponent(tr(item.title, locale));
  return localePath(`/conciergerie?type=${kind}&choix=${choice}#reservation`, locale);
}

/**
 * Carte commune aux logements et aux véhicules (page Conciergerie et « similaires » des fiches).
 * onSelect (page Conciergerie) : une offre sans page détaillée ouvre le formulaire de la page, sans recharger.
 */
export function CatalogueCard({ item, kind, onSelect }) {
  const locale = useLocale();
  const c = conciergerie[locale].card;
  const isVehicle = kind === "vehicule";
  const hasFiche = Boolean(productPath(item, kind));
  const priced = showPrices() && typeof item.price === "number";
  const type = tr((isVehicle ? VEHICLE_TYPES : LODGING_TYPES)[item.type], locale);
  const title = tr(item.title, locale);
  const facts = isVehicle
    ? [c.seats(item.seats), item.driver.length === 2 ? c.both : item.driver[0] === "avec" ? c.with : c.without]
    : [c.guests(item.guests)];
  const href = itemPath(item, kind, locale);

  const onClick = (e) => {
    if (hasFiche || !onSelect) return;
    e.preventDefault();
    onSelect(kind, title);
  };

  return (
    <Link
      to={href}
      onClick={onClick}
      className="group flex h-full flex-row overflow-hidden rounded-2xl bg-white sm:flex-col sm:rounded-3xl shadow-[0_24px_48px_-32px_rgba(1,49,131,0.28)] ring-1 ring-line/70 transition duration-300 hover:-translate-y-1 hover:shadow-[0_32px_64px_-28px_rgba(1,49,131,0.35)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
    >
      <div className={cx("relative w-[38%] shrink-0 overflow-hidden sm:aspect-[4/3] sm:w-auto", item.contain ? "bg-white" : "bg-surface")}>
        {item.image ? (
          <Img
            src={item.image}
            alt={tr(item.alt, locale) || title}
            loading="lazy"
            className={cx(
              "absolute inset-0 size-full transition-transform duration-500 group-hover:scale-105 sm:static",
              item.contain ? "object-contain p-3" : "object-cover",
            )}
          />
        ) : (
          <PhotoSoon />
        )}
        <span className="absolute top-2 left-2 flex items-center gap-1 rounded-full bg-white/95 px-2 py-0.5 text-[11px] font-semibold text-brand shadow-sm sm:top-3 sm:left-3 sm:gap-1.5 sm:px-3 sm:py-1 sm:text-xs">
          {isVehicle ? <Car className="size-3.5" aria-hidden="true" /> : <House className="size-3.5" aria-hidden="true" />}
          {type}
        </span>
        {item.example && (
          <span className="absolute top-3 right-3 hidden rounded-full bg-gold-soft sm:block px-2.5 py-1 text-[11px] font-semibold text-gold-dark">
            {c.example}
          </span>
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col p-3.5 sm:p-5">
        <span className="flex items-center gap-1 text-xs font-semibold text-muted">
          <MapPin className="size-3.5 text-gold-dark" aria-hidden="true" />
          {item.area}
        </span>
        <h3 className="mt-1 font-sans text-[15px] leading-snug sm:mt-2 sm:text-[17px] font-bold tracking-[-0.01em] text-ink">{title}</h3>
        <p className="mt-1.5 hidden text-sm leading-relaxed text-ink/65 sm:block">{tr(item.details, locale)}</p>
        <p className="mt-1 text-[13px] text-muted sm:text-sm">{facts.join(" · ")}</p>
        <div className="mt-auto flex items-end justify-between gap-2 pt-3 sm:gap-3 sm:border-t sm:border-line sm:pt-4">
          <span>
            <span className="block text-[14px] font-bold whitespace-nowrap text-brand sm:text-[15px]">
              {fcfa(item.price, locale)}
              {priced && <span className="font-medium text-muted"> {unit(item.unit, locale)}</span>}
            </span>
            {priced && <span className="block text-xs text-muted">{euro(item.price, locale)}</span>}
          </span>
          <span
            title={hasFiche ? c.see : c.book}
            className="grid size-9 shrink-0 place-items-center rounded-full bg-brand-soft sm:size-10 text-brand transition-colors group-hover:bg-brand group-hover:text-white"
          >
            <ArrowRight className="size-4" aria-hidden="true" />
            <span className="sr-only">{hasFiche ? c.see : c.book}</span>
          </span>
        </div>
      </div>
    </Link>
  );
}
