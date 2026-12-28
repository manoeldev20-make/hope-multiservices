import { Tag } from "lucide-react";
import { useTranslation } from "react-i18next";

import { ButtonLink } from "~/components/ui/Button";
import { SectionHeading } from "~/components/ui/SectionHeading";
import { getBrand } from "~/config/brands";
import { offers } from "~/config/offers";
import { tr } from "~/hooks/useContent";
import { useLocale } from "~/hooks/useLocale";
import { useNow } from "~/hooks/useNow";
import { useQuoteLink } from "~/hooks/useQuoteLink";

// Emplacements provisoires, visibles uniquement en développement
const PLACEHOLDERS = ["care-clean", "conciergerie", "signature"].map((brand) => ({
  brand,
  placeholder: true,
}));

/** « Offres du moment » : cartes d'offres par marque (contenu fourni par HOPE Groupe). */
export function OffersSection() {
  const { t } = useTranslation();
  const quote = useQuoteLink();
  const locale = useLocale();
  const today = new Date(useNow() + 3600000).toISOString().slice(0, 10); // heure du Bénin
  const current = offers.filter((o) => (!o.from || o.from <= today) && (!o.to || o.to >= today));
  const items = current.length > 0 ? current : import.meta.env.DEV ? PLACEHOLDERS : [];
  if (items.length === 0) return null;

  return (
    <section aria-labelledby="offers-title" className="px-4 pb-20 sm:px-6 sm:pb-28">
      <div className="mx-auto max-w-6xl">
        <SectionHeading
          id="offers-title"
          eyebrow={t("offers.eyebrow")}
          titleStart={t("offers.titleStart")}
          titleHighlight={t("offers.titleHighlight")}
          text={t("offers.text")}
        />

        <ul className="mt-14 grid gap-5 md:grid-cols-3 md:gap-6">
          {items.map((offer, i) => {
            const brand = getBrand(offer.brand);
            const Icon = brand.icon;
            return (
              <li
                key={i}
                className="flex flex-col rounded-3xl bg-white p-7 shadow-[0_24px_48px_-32px_rgba(1,49,131,0.28)]"
              >
                <p className="flex items-center gap-2 text-sm font-semibold text-brand">
                  <Icon className="size-4 text-gold" aria-hidden="true" />
                  {brand.name}
                </p>
                {offer.placeholder ? (
                  <div className="mt-5 flex flex-1 flex-col items-start rounded-2xl border border-dashed border-ink/15 p-5 text-muted">
                    <Tag className="size-5" strokeWidth={1.5} aria-hidden="true" />
                    <p className="mt-3 text-sm">{t("offers.placeholder")}</p>
                  </div>
                ) : (
                  <>
                    <h3 className="mt-4 font-sans text-xl font-bold tracking-[-0.01em] text-ink">
                      {tr(offer.title, locale)}
                    </h3>
                    <p className="mt-2 flex-1 text-[15px] leading-relaxed text-ink/65">
                      {tr(offer.text, locale)}
                    </p>
                    {tr(offer.price, locale) && (
                      <p className="mt-5 text-lg font-bold text-brand">{tr(offer.price, locale)}</p>
                    )}
                  </>
                )}
                <ButtonLink {...quote(brand.name)} size="sm" className="mt-6 self-start">
                  {t("offers.cta")}
                </ButtonLink>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
