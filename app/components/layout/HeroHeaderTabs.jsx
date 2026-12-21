import { Link } from "react-router";
import { useTranslation } from "react-i18next";

import logo from "~/assets/brand/logo-hope-multiservices.svg";
import { ButtonLink } from "~/components/ui/Button";
import { useLocale } from "~/hooks/useLocale";
import { useContextQuote } from "~/hooks/useQuoteLink";
import { localePath } from "~/lib/links";
import { DesktopNav } from "./DesktopNav";
import { LanguageSwitch } from "./LanguageSwitch";

/*
  En-tête intégré à la section d'accueil (grand écran uniquement) :
  une bande en verre dépoli (glassmorphism) sur toute la largeur, posée sur le haut
  de la photo et fondue dans la section (pas de bord visible) — logo à gauche,
  liens au centre, langue et bouton de devis à droite.
  Les coins supérieurs suivent l'arrondi du bloc (overflow-hidden du parent).
*/
export function HeroHeaderTabs() {
  const { t } = useTranslation();
  const quoteHere = useContextQuote();
  const locale = useLocale();
  return (
    <div className="absolute inset-x-0 top-0 z-30 hidden h-[128px] items-center gap-4 px-6 xl:flex 2xl:gap-6 2xl:px-10">
      {/* Voile blanc cassé léger (sans flou), fondu vers le bas : lisibilité des liens,
          aucune ligne de séparation avec le reste de la section */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 -z-10 h-[180px] bg-mist/55 [mask-image:linear-gradient(to_bottom,black_55%,transparent)]"
      />
      <Link
        to={localePath("/", locale)}
        aria-label={t("nav.home")}
        className="shrink-0 rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand"
      >
        <img src={logo} alt="Hope Multiservices" width="688" height="205" className="h-11 w-auto 2xl:h-14" />
      </Link>

      <DesktopNav className="flex flex-1 justify-center" />

      <div className="flex shrink-0 items-center gap-3 2xl:gap-5">
        <LanguageSwitch />
        <ButtonLink {...quoteHere} arrow={false} className="px-6 py-3" data-track="quote_click">
          {t("cta.quote")}
        </ButtonLink>
      </div>
    </div>
  );
}
