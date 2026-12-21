import { NavLink } from "react-router";
import { useTranslation } from "react-i18next";

import { visibleNav } from "~/config/campaign";
import { useLocale } from "~/hooks/useLocale";
import { localePath } from "~/lib/links";
import { ServicesMenu } from "./ServicesMenu";

/** Point doré animé : campagne en cours (Vodun Days 2027). */
export function CampaignDot() {
  return (
    <span className="relative ml-1.5 inline-flex size-2 align-[0.15em]" aria-hidden="true">
      <span className="absolute inline-flex size-full rounded-full bg-gold opacity-60 motion-safe:animate-ping" />
      <span className="relative inline-flex size-2 rounded-full bg-gold" />
    </span>
  );
}

// Lien du menu : filet doré qui se dessine au survol, et reste sur la page active
export const navItemClass =
  "relative rounded-md px-2 py-2 text-[14px] font-medium whitespace-nowrap text-ink/80 transition-colors hover:text-brand 2xl:px-3 2xl:text-[15px] " +
  "after:absolute after:inset-x-2 after:bottom-1 2xl:after:inset-x-3 after:h-[2px] after:origin-left after:scale-x-0 after:rounded-full after:bg-gold after:transition-transform after:duration-300 " +
  "hover:after:scale-x-100 aria-[current=page]:text-brand aria-[current=page]:after:scale-x-100 " +
  "focus-visible:outline-2 focus-visible:outline-brand";

/** Liens principaux (ordinateur), partagés par la barre d'en-tête et les onglets de l'accueil. */
export function DesktopNav({ className = "hidden xl:block" }) {
  const { t } = useTranslation();
  const locale = useLocale();
  return (
    <nav aria-label={t("nav.main")} className={className}>
      <ul className="relative flex items-center gap-1">
        {visibleNav().map((item) =>
          item.key === "services" ? (
            <ServicesMenu key={item.key} itemClassName={navItemClass} />
          ) : (
            <li key={item.key}>
              <NavLink to={localePath(item.path, locale)} className={navItemClass}>
                {t(`nav.${item.key}`)}
                {item.highlight && <CampaignDot />}
              </NavLink>
            </li>
          ),
        )}
      </ul>
    </nav>
  );
}
