import { Building2 } from "lucide-react";
import { useTranslation } from "react-i18next";

import { partners } from "~/config/partners";
import { cx } from "~/lib/cx";

// Emplacements provisoires, visibles uniquement en développement
const PLACEHOLDERS = Array.from({ length: 8 }, (_, i) => ({ name: `placeholder-${i}` }));

/**
 * Bande de logos qui défile en continu (« Ils nous font confiance »).
 * - Défilement CSS infini : la liste est dupliquée et la piste glisse de -50 %.
 * - Logos en noir (fichiers déjà convertis), légèrement atténués ; pause au survol ; bords en fondu.
 * - Mouvement réduit demandé : pas d'animation, logos côte à côte.
 */
export function PartnersMarquee() {
  const { t } = useTranslation();
  const items = partners.length > 0 ? partners : import.meta.env.DEV ? PLACEHOLDERS : [];
  if (items.length === 0) return null;

  const list = (duplicate) => (
    <ul
      aria-hidden={duplicate || undefined}
      className={
        "flex shrink-0 items-center gap-14 pr-14 sm:gap-20 sm:pr-20" +
        (duplicate ? " motion-reduce:hidden" : "")
      }
    >
      {items.map((item) => (
        <li key={item.name} className="shrink-0">
          {item.logo ? (
            <PartnerLogo item={item} tabIndex={duplicate ? -1 : undefined} />
          ) : (
            <span className="flex h-12 items-center gap-2.5 rounded-xl border border-dashed border-ink/15 px-5 text-sm font-medium text-muted">
              <Building2 className="size-5" strokeWidth={1.5} aria-hidden="true" />
              {t("partners.placeholder")}
            </span>
          )}
        </li>
      ))}
    </ul>
  );

  return (
    <section aria-labelledby="partners-title" className="py-14 sm:py-20">
      <h2
        id="partners-title"
        className="flex items-center justify-center gap-3 px-6 font-sans text-[13px] font-semibold tracking-[0.2em] whitespace-nowrap text-muted uppercase sm:gap-5 sm:text-[15px] sm:tracking-[0.24em]"
      >
        <span className="h-px w-6 shrink-0 bg-gold sm:w-10" aria-hidden="true" />
        {t("partners.title")}
        <span className="h-px w-6 shrink-0 bg-gold sm:w-10" aria-hidden="true" />
      </h2>

      <div className="group mt-10 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)] sm:mt-12">
        {/* Durée proportionnelle au nombre de logos : vitesse de défilement constante */}
        <div
          style={{ animationDuration: `${Math.max(40, items.length * 4)}s` }}
          className="flex w-max animate-marquee group-hover:[animation-play-state:paused] motion-reduce:w-full motion-reduce:animate-none motion-reduce:justify-center"
        >
          {list(false)}
          {list(true)}
        </div>
      </div>
    </section>
  );
}

function PartnerLogo({ item, tabIndex }) {
  const img = (
    <img
      src={item.logo}
      alt={item.name}
      loading="lazy"
      className={cx(
        "w-auto object-contain opacity-80 transition-opacity duration-300 hover:opacity-100",
        item.tall ? "h-14 max-w-[120px] sm:h-16" : "h-9 max-w-[170px] sm:h-11 sm:max-w-[190px]",
      )}
    />
  );
  return item.url ? (
    <a href={item.url} target="_blank" rel="noopener noreferrer" tabIndex={tabIndex}>
      {img}
    </a>
  ) : (
    img
  );
}
