import { BriefcaseBusiness } from "lucide-react";
import { useTranslation } from "react-i18next";

import { ButtonLink } from "~/components/ui/Button";
import { useLocale } from "~/hooks/useLocale";
import { localePath } from "~/lib/links";

// Postes de terrain cités dans le TDR (§2)
const ROLES = ["cleaning", "homeHelp", "concierge", "driver"];

/** Bandeau « Nous recrutons » : métiers recherchés + lien vers la page Nous rejoindre. */
export function CareersBand() {
  const { t } = useTranslation();
  const locale = useLocale();

  return (
    <section aria-labelledby="careers-title" className="px-4 pb-20 sm:px-6 sm:pb-28">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 rounded-[28px] bg-white px-6 py-10 shadow-[0_24px_48px_-36px_rgba(1,49,131,0.3)] sm:px-12 lg:flex-row lg:items-center lg:justify-between lg:px-14">
        <div className="flex items-start gap-5">
          <span className="hidden size-14 shrink-0 place-items-center rounded-2xl bg-gold-soft text-gold-dark sm:grid">
            <BriefcaseBusiness className="size-6" strokeWidth={1.6} aria-hidden="true" />
          </span>
          <div>
            <h2
              id="careers-title"
              className="text-2xl font-bold tracking-[-0.02em] text-ink sm:text-3xl"
            >
              {t("careers.titleStart")}{" "}
              <span className="text-brand">{t("careers.titleHighlight")}</span>
            </h2>
            <p className="mt-2 text-[15px] text-ink/70">{t("careers.text")}</p>
            <ul className="mt-4 flex flex-wrap gap-2">
              {ROLES.map((key) => (
                <li
                  key={key}
                  className="rounded-full bg-surface px-3.5 py-1.5 text-sm font-medium text-ink/80 ring-1 ring-line"
                >
                  {t(`careers.roles.${key}`)}
                </li>
              ))}
            </ul>
          </div>
        </div>
        <ButtonLink
          to={localePath("/nous-rejoindre", locale)}
          className="shrink-0 justify-between self-start lg:self-center"
          data-track="careers_click"
        >
          {t("careers.cta")}
        </ButtonLink>
      </div>
    </section>
  );
}
