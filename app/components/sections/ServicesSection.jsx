import { useTranslation } from "react-i18next";

import { ButtonLink } from "~/components/ui/Button";
import { getBrand } from "~/config/brands";
import { euro, fcfa, priceLabel, servicePrice, unit } from "~/config/pricing";
import { brandPath } from "~/config/navigation";
import { useLocale } from "~/hooks/useLocale";
import { localePath } from "~/lib/links";

// Marques présentées (Hope Location retirée de cette section à la demande du client, 11/11/2026).
// Wavigo aura son propre bloc (TDR : « bloc Wavigo »).

const SERVICE_BRANDS = ["care-clean", "conciergerie", "signature", "hotesses-accueil"];

/**
 * Section « Nos services » : en-tête centré (intro, titre, description, filet doré)
 * puis une grille de cartes (pictogramme, nom, description, bouton « En savoir plus »).
 * Grille : 1 colonne (mobile), 2 (tablette), 4 (ordinateur).
 */
export function ServicesSection() {
  const { t } = useTranslation();
  const locale = useLocale();

  return (
    <section aria-labelledby="services-title" className="px-4 pt-6 pb-20 sm:px-6 sm:pb-28">
      <div className="mx-auto max-w-6xl">
        {/* En-tête */}
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-[11px] font-semibold tracking-[0.2em] text-muted uppercase sm:text-xs sm:tracking-[0.24em]">
            {t("services.eyebrow")}
          </p>
          <h2
            id="services-title"
            className="mt-4 text-4xl font-bold tracking-[-0.03em] text-ink sm:text-5xl"
          >
            {t("services.titleStart")}{" "}
            <span className="text-brand">{t("services.titleHighlight")}</span>
          </h2>
          <p className="mt-5 text-base leading-relaxed text-ink/70 sm:text-lg">
            {t("services.text")}
          </p>
          <span
            aria-hidden="true"
            className="mx-auto mt-7 block h-[3px] w-14 rounded-full bg-gold"
          />
        </div>

        {/* Cartes */}
        <ul className="mt-14 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          {SERVICE_BRANDS.map((id) => {
            const brand = getBrand(id);
            const Icon = brand.icon;
            const price = servicePrice(`accueil-${id}`, locale);
            return (
              <li
                key={id}
                className="group relative flex flex-col items-center rounded-3xl border border-white bg-white px-6 pt-10 pb-8 text-center shadow-[0_24px_48px_-32px_rgba(1,49,131,0.28)] transition duration-300 hover:-translate-y-1.5 hover:shadow-[0_32px_64px_-28px_rgba(1,49,131,0.35)]"
              >
                <span className="grid size-16 place-items-center rounded-2xl bg-brand-soft text-brand transition-colors duration-300 group-hover:bg-brand group-hover:text-white">
                  <Icon className="size-7" strokeWidth={1.6} aria-hidden="true" />
                </span>

                <h3 className="mt-6 font-sans text-lg font-bold tracking-[-0.01em] text-ink">
                  {brand.name}
                </h3>
                <p className="mt-3 flex-1 text-[15px] leading-relaxed text-ink/65">
                  {t(`services.items.${id}`)}
                </p>

                {/* Prix réglé dans le tableau de bord (config/pricing.js) ; sans prix : « Devis gratuit » ou « Sur devis » */}
                <p className="mt-5 text-sm text-muted">
                  {price && !price.text ? (
                    <>
                      {price.from && <>{priceLabel("from", locale)} </>}
                      <strong className="text-base font-bold whitespace-nowrap text-brand">
                        {fcfa(price.price, locale)}
                      </strong>{" "}
                      <span className="whitespace-nowrap">{unit(price.unit, locale)}</span>
                      <span className="mt-0.5 block text-xs">{euro(price.price, locale)}</span>
                    </>
                  ) : (
                    <strong className="text-base font-bold text-brand">
                      {price?.text ?? (brand.freeQuote ? t("services.freeQuote") : t("services.onQuote"))}
                    </strong>
                  )}
                </p>

                <ButtonLink
                  to={localePath(brandPath(brand), locale)}
                  size="sm"
                  className="mt-6"
                  aria-label={`${t("services.more")} : ${brand.name}`}
                >
                  {t("services.more")}
                </ButtonLink>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
