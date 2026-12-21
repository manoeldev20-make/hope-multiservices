import { useCallback, useEffect, useRef, useState } from "react";
import { Menu, Phone } from "lucide-react";
import { Link, useLocation } from "react-router";
import { useTranslation } from "react-i18next";

import logo from "~/assets/brand/logo-hope-multiservices.svg";
import { ButtonLink } from "~/components/ui/Button";
import { site } from "~/config/site";
import { useLocale } from "~/hooks/useLocale";
import { useContextQuote } from "~/hooks/useQuoteLink";
import { cx } from "~/lib/cx";
import { callHref, localePath, stripLocale } from "~/lib/links";
import { DesktopNav } from "./DesktopNav";
import { LanguageSwitch } from "./LanguageSwitch";
import { MobileMenu } from "./MobileMenu";

// Au-delà de cette distance de défilement, la barre compacte apparaît sur l'accueil
const SHOW_BAR_AFTER = 220;

/**
 * Barre d'en-tête.
 * - Pages intérieures, et accueil sur mobile/tablette : barre blanche collante.
 * - Accueil sur grand écran : l'en-tête est intégré à la section d'accueil
 *   (onglets, voir HeroHeaderTabs) ; cette barre n'apparaît qu'après défilement.
 */
export function Header() {
  const { t } = useTranslation();
  const quoteHere = useContextQuote();
  const locale = useLocale();
  const { pathname } = useLocation();
  const isHome = stripLocale(pathname) === "/";
  const [scrollY, setScrollY] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButtonRef = useRef(null);
  const closeMenu = useCallback(() => setMenuOpen(false), []);

  useEffect(() => {
    const onScroll = () => setScrollY(window.scrollY);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setMenuOpen(false), [pathname]);

  const scrolled = scrollY > 8;
  const hiddenOnDesktop = isHome && scrollY < SHOW_BAR_AFTER;

  return (
    <header
      className={cx(
        "sticky top-0 z-40 px-1 pt-1",
        isHome && "xl:fixed xl:inset-x-0 xl:transition-[translate,visibility] xl:duration-300",
        hiddenOnDesktop && "xl:invisible xl:-translate-y-[120%]",
      )}
    >
      <div
        className={cx(
          "flex h-[68px] items-center justify-between rounded-2xl bg-white px-4 transition-shadow duration-300 sm:px-6",
          scrolled && "shadow-[0_12px_32px_-16px_rgba(1,49,131,0.25)]",
        )}
      >
        <Link
          to={localePath("/", locale)}
          aria-label={t("nav.home")}
          className="shrink-0 rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand"
        >
          <img
            src={logo}
            alt="Hope Multiservices"
            width="688"
            height="205"
            className="h-9 w-auto sm:h-10"
          />
        </Link>

        <DesktopNav />

        <div className="hidden items-center gap-5 xl:flex">
          <LanguageSwitch />
          <ButtonLink {...quoteHere} arrow={false} className="px-6 py-3" data-track="quote_click">
            {t("cta.quote")}
          </ButtonLink>
        </div>

        <div className="flex items-center gap-1 xl:hidden">
          <a
            href={callHref(site.contact.phone, locale)}
            aria-label={t("nav.call")}
            data-track="phone_click"
            className="grid size-11 place-items-center rounded-full text-brand transition-colors hover:bg-brand-soft"
          >
            <Phone className="size-5" aria-hidden="true" />
          </a>
          <button
            ref={menuButtonRef}
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label={t("nav.openMenu")}
            aria-expanded={menuOpen}
            aria-controls="menu-mobile"
            className="grid size-11 place-items-center rounded-full text-brand transition-colors hover:bg-brand-soft"
          >
            <Menu className="size-6" aria-hidden="true" />
          </button>
        </div>
      </div>

      <MobileMenu open={menuOpen} onClose={closeMenu} returnFocusRef={menuButtonRef} />
    </header>
  );
}
