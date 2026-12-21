import { Link, useLocation } from "react-router";
import { useTranslation } from "react-i18next";

import { useLocale } from "~/hooks/useLocale";
import { cx } from "~/lib/cx";
import { localePath, stripLocale } from "~/lib/links";

/**
 * FR | EN. Vers l'anglais : même page si elle est traduite, sinon accueil anglais.
 */
export function LanguageSwitch({ className }) {
  const { t } = useTranslation();
  const locale = useLocale();
  const basePath = stripLocale(useLocation().pathname);
  const enPath = localePath(basePath, "en");
  const targets = { fr: basePath, en: enPath.startsWith("/en") ? enPath : "/en" };

  return (
    <nav aria-label={t("nav.language")} className={cx("flex items-center text-sm", className)}>
      {["fr", "en"].map((lng, i) => (
        <span key={lng} className="flex items-center">
          {i > 0 && <span className="mx-1.5 h-3.5 w-px bg-line" aria-hidden="true" />}
          <Link
            to={targets[lng]}
            hrefLang={lng}
            lang={lng}
            aria-current={lng === locale ? "true" : undefined}
            className={cx(
              "rounded px-1 py-0.5 font-medium uppercase transition-colors",
              lng === locale ? "text-brand" : "text-muted hover:text-brand",
            )}
          >
            {lng}
          </Link>
        </span>
      ))}
    </nav>
  );
}
