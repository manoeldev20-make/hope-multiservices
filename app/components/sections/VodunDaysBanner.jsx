import { CalendarDays, MapPin } from "lucide-react";
import { useTranslation } from "react-i18next";

import { ButtonLink } from "~/components/ui/Button";
import { isVodunActive, vodunDays } from "~/config/campaign";
import { useLocale } from "~/hooks/useLocale";
import { cx } from "~/lib/cx";
import { localePath } from "~/lib/links";

/**
 * Bandeau de campagne Vodun Days 2027 (TDR §1.3, §5). S'affiche tant que la
 * campagne est active (app/config/campaign.js).
 */
export function VodunDaysBanner({ titleStart, titleHighlight, text, cta, stacked = false }) {
  const { t } = useTranslation();
  const locale = useLocale();
  if (!isVodunActive()) return null;

  return (
    <section
      aria-labelledby="vodun-title"
      className={stacked ? "px-1 pt-1" : "px-4 pb-20 sm:px-6 sm:pb-28"}
    >
      <div
        className={cx(
          "relative overflow-hidden rounded-[28px] bg-gold-soft px-6 py-12 ring-1 ring-gold/30 sm:px-12 sm:py-14 lg:flex lg:items-center lg:justify-between lg:gap-12 lg:px-16",
          stacked ? "xl:rounded-[34px] xl:px-20" : "mx-auto max-w-6xl",
        )}
      >
        {/* Motif décoratif discret */}
        <span
          aria-hidden="true"
          className="absolute -top-24 -right-24 size-72 rounded-full border-[28px] border-gold/15"
        />
        <div className="relative max-w-2xl">
          <p className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-semibold text-gold-dark">
            <span className="flex items-center gap-1.5">
              <CalendarDays className="size-4" aria-hidden="true" />
              {t("vodun.dates")}
            </span>
            <span className="flex items-center gap-1.5">
              <MapPin className="size-4" aria-hidden="true" />
              {t("vodun.place")}
            </span>
          </p>
          <h2
            id="vodun-title"
            className="mt-4 text-[1.9rem] leading-[1.1] font-bold tracking-[-0.03em] text-ink sm:text-4xl"
          >
            {titleStart ?? t("vodun.titleStart")}{" "}
            <span className="text-brand">{titleHighlight ?? t("vodun.titleHighlight")}</span>
          </h2>
          <p className="mt-4 text-base leading-relaxed text-ink/70 sm:text-lg">{text ?? t("vodun.text")}</p>
        </div>
        <div className="relative mt-8 flex flex-col gap-3 sm:flex-row lg:mt-0 lg:shrink-0 lg:flex-col">
          <ButtonLink
            to={localePath(vodunDays.path, locale)}
            className="justify-between"
            data-track="vodun_click"
          >
            {cta ?? t("vodun.cta")}
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
