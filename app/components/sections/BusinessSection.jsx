import { Check } from "lucide-react";
import { Link } from "react-router";
import { useTranslation } from "react-i18next";

import office960 from "~/assets/images/hero-care-clean-960.webp";
import office1920 from "~/assets/images/hero-care-clean-1920.webp";
import { ButtonLink } from "~/components/ui/Button";
import { Img } from "~/components/ui/Img";
import { SectionHeading } from "~/components/ui/SectionHeading";
import { useLocale } from "~/hooks/useLocale";
import { localePath } from "~/lib/links";

// Offre B2B (TDR §3 et §5, page Entreprises)
const POINTS = ["offices", "industrial", "concierge", "hostess", "quote"];
const POINT_LINKS = { hostess: "/hotesses-accueil" };

/** « Espace Entreprises » : photo à gauche, offre B2B et bouton devis entreprise à droite. */
export function BusinessSection() {
  const { t } = useTranslation();
  const locale = useLocale();

  return (
    <section aria-labelledby="business-title" className="px-1 pb-20 sm:pb-28">
      <div className="grid overflow-hidden rounded-[28px] bg-white lg:grid-cols-2 xl:rounded-[34px]">
        <div className="relative aspect-[3/2] lg:aspect-auto">
          <Img
            slot="entreprises"
            src={office1920}
            srcSet={`${office960} 960w, ${office1920} 1920w`}
            sizes="(min-width: 1024px) 50vw, 100vw"
            alt={t("business.imageAlt")}
            loading="lazy"
            width="1920"
            height="1280"
            className="absolute inset-0 size-full object-cover"
          />
        </div>

        <div className="px-6 py-14 sm:px-12 sm:py-16 lg:px-16 lg:py-20 xl:px-20">
          <SectionHeading
            id="business-title"
            align="left"
            eyebrow={t("business.eyebrow")}
            titleStart={t("business.titleStart")}
            titleHighlight={t("business.titleHighlight")}
            text={t("business.text")}
          />
          <ul className="mt-8 grid gap-4">
            {POINTS.map((key) => (
              <li key={key} className="flex items-start gap-3">
                <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-brand-soft text-brand">
                  <Check className="size-3.5" strokeWidth={3} aria-hidden="true" />
                </span>
                <span className="text-[15px] leading-relaxed text-ink/80">
                  {POINT_LINKS[key] ? (
                    <Link to={localePath(POINT_LINKS[key], locale)} className="font-semibold text-brand underline-offset-4 hover:underline">
                      {t(`business.points.${key}`)}
                    </Link>
                  ) : (
                    t(`business.points.${key}`)
                  )}
                </span>
              </li>
            ))}
          </ul>
          <ButtonLink
            to={localePath("/entreprises", locale)}
            className="mt-10"
            data-track="b2b_click"
          >
            {t("business.cta")}
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
