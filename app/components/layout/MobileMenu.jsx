import { useEffect, useRef, useState } from "react";
import { ChevronDown, X } from "lucide-react";
import { Link, NavLink } from "react-router";
import { useTranslation } from "react-i18next";

import logo from "~/assets/brand/logo-hope-multiservices.svg";
import { ButtonLink } from "~/components/ui/Button";
import { brandMenuLinks, brands } from "~/config/brands";
import { visibleNav } from "~/config/campaign";
import { BrandAnchor } from "~/components/ui/BrandAnchor";
import { CampaignDot } from "./DesktopNav";
import { useLocale } from "~/hooks/useLocale";
import { useContextQuote } from "~/hooks/useQuoteLink";
import { cx } from "~/lib/cx";
import { localePath } from "~/lib/links";
import { LanguageSwitch } from "./LanguageSwitch";

/**
 * Menu mobile plein écran. Échap ou la croix le ferment ; le focus reste
 * dans le menu tant qu'il est ouvert, puis revient au bouton d'ouverture.
 */
export function MobileMenu({ open, onClose, returnFocusRef }) {
  const { t } = useTranslation();
  const quoteHere = useContextQuote();
  const locale = useLocale();
  const panelRef = useRef(null);
  const closeRef = useRef(null);
  const [servicesOpen, setServicesOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    const onKey = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key !== "Tab") return;
      // Garde le focus dans le menu
      const focusables = panelRef.current.querySelectorAll("a[href], button:not([disabled])");
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = overflow;
      document.removeEventListener("keydown", onKey);
      returnFocusRef?.current?.focus();
    };
  }, [open, onClose, returnFocusRef]);

  const linkClass =
    "flex w-full items-center justify-between border-b border-line py-4 font-display text-2xl text-brand";

  return (
    <div
      ref={panelRef}
      id="menu-mobile"
      role="dialog"
      aria-modal="true"
      aria-label={t("nav.main")}
      inert={!open}
      className={cx(
        "fixed inset-0 z-50 flex flex-col bg-white transition duration-300 xl:hidden",
        open ? "visible opacity-100" : "invisible opacity-0",
      )}
    >
      <div className="flex h-[72px] shrink-0 items-center justify-between px-5 pt-3 sm:px-8">
        <Link to={localePath("/", locale)} onClick={onClose} aria-label={t("nav.home")}>
          <img src={logo} alt="Hope Multiservices" className="h-9 w-auto" />
        </Link>
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label={t("nav.closeMenu")}
          className="grid size-11 place-items-center rounded-full text-brand transition-colors hover:bg-brand-soft"
        >
          <X className="size-6" aria-hidden="true" />
        </button>
      </div>

      <nav aria-label={t("nav.main")} className="flex-1 overflow-y-auto px-5 pt-4 sm:px-8">
        <ul>
          {visibleNav().map((item) =>
            item.key === "services" ? (
              <li key={item.key}>
                <button
                  type="button"
                  aria-expanded={servicesOpen}
                  aria-controls="menu-mobile-services"
                  onClick={() => setServicesOpen((o) => !o)}
                  className={linkClass}
                >
                  {t("nav.services")}
                  <ChevronDown
                    className={cx(
                      "size-5 text-gold transition-transform duration-200",
                      servicesOpen && "rotate-180",
                    )}
                    aria-hidden="true"
                  />
                </button>
                <ul
                  id="menu-mobile-services"
                  hidden={!servicesOpen}
                  className="border-b border-line py-2"
                >
                  {brands.map((brand) => {
                    const Icon = brand.icon;
                    const dark = brand.premium;
                    return (
                      <li
                        key={brand.id}
                        className={cx("mt-2 rounded-2xl p-2", dark && "bg-[#020F2E]", brand.partner && "bg-[#0B2A38]")}
                      >
                        <BrandAnchor
                          brand={brand}
                          onClick={onClose}
                          className={cx(
                            "flex items-center gap-3 rounded-xl px-2 py-2",
                            dark || brand.partner ? "text-white" : "text-ink",
                          )}
                        >
                          <span
                            className={cx(
                              "grid size-9 place-items-center rounded-lg",
                              brand.partner
                                ? "bg-white/10 text-[#E8A33D]"
                                : dark
                                  ? "bg-white/10 text-gold"
                                  : brand.id === "conciergerie"
                                    ? "bg-brand-soft text-brand"
                                    : "bg-gold-soft text-gold-dark",
                            )}
                          >
                            <Icon className="size-[18px]" aria-hidden="true" />
                          </span>
                          <span className="font-semibold">{brand.name}</span>
                          {dark && (
                            <span className="rounded-full bg-gold px-2 py-0.5 text-[10px] font-bold tracking-[0.12em] text-brand uppercase">
                              {t("menu.premium")}
                            </span>
                          )}
                          {brand.partner && (
                            <span className="text-[11px] font-semibold text-[#E8A33D]">{t("nav.partner")}</span>
                          )}
                        </BrandAnchor>
                        {brandMenuLinks[brand.id] && (
                          <ul className="flex flex-wrap gap-1.5 px-2 pt-1 pb-2 pl-14">
                            {brandMenuLinks[brand.id].map((link) => (
                              <li key={link.label}>
                                <Link
                                  to={localePath(link.to, locale)}
                                  onClick={onClose}
                                  className={cx(
                                    "block rounded-full px-3 py-1.5 text-[13px] font-medium",
                                    dark ? "bg-white/8 text-white/80" : "bg-surface text-ink/75",
                                  )}
                                >
                                  {t(`menu.${link.label}`)}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        )}
                      </li>
                    );
                  })}
                  <li className="mt-2">
                    <Link
                      to={localePath("/services", locale)}
                      onClick={onClose}
                      className="flex items-center justify-between rounded-xl px-3 py-3 text-sm font-semibold text-brand"
                    >
                      {t("menu.allServices")}
                      <span aria-hidden="true">→</span>
                    </Link>
                  </li>
                </ul>
              </li>
            ) : (
              <li key={item.key}>
                <NavLink to={localePath(item.path, locale)} onClick={onClose} className={linkClass}>
                  <span className="flex items-center">
                    {t(`nav.${item.key}`)}
                    {item.highlight && <CampaignDot />}
                  </span>
                </NavLink>
              </li>
            ),
          )}
        </ul>
      </nav>

      <div className="shrink-0 space-y-5 border-t border-line px-5 pt-5 pb-8 sm:px-8">
        <LanguageSwitch />
        <ButtonLink
          {...quoteHere}
          onClick={onClose}
          className="w-full justify-between"
          data-track="quote_click"
        >
          {t("cta.quote")}
        </ButtonLink>
      </div>
    </div>
  );
}
