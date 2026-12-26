import { useEffect, useId, useRef, useState } from "react";
import { ArrowRight, ArrowUpRight, BrushCleaning, ChevronDown, ConciergeBell, Gem, IdCardLanyard, Waves } from "lucide-react";
import { Link, useLocation } from "react-router";
import { useTranslation } from "react-i18next";

import { BrandAnchor } from "~/components/ui/BrandAnchor";
import { getBrand, wavigoTheme } from "~/config/brands";
import { site } from "~/config/site";
import { useLocale } from "~/hooks/useLocale";
import { cx } from "~/lib/cx";
import { greeting } from "~/lib/forms";
import { brandLink, localePath, stripLocale, whatsappUrl } from "~/lib/links";

/*
  Menu déroulant « Nos services » (ordinateur), sobre, en grille 2 × 2 (référence du 18/12/2026) :
  Care & Clean · Conciergerie / Signature · Welcome (hôtesses et accueil), puis Wavigo
  sur toute la largeur (partenaire, à ses couleurs, nouvel onglet).
  Chaque marque : pictogramme dans une pastille à sa couleur, nom, une ligne de description.
  En bas : « Voir tous nos services » et « Besoin d'aide pour choisir ? WhatsApp ».
  S'ouvre au survol ou au clic ; Échap, clic extérieur ou navigation le ferment ;
  flèches haut/bas pour passer d'un lien à l'autre.
*/

const HOPE_BRANDS = [
  { id: "care-clean", icon: BrushCleaning, tile: "bg-[#E7F2EC] text-[#1E7A52]" },
  { id: "conciergerie", icon: ConciergeBell, tile: "bg-[#E9EBEF] text-brand" },
  { id: "signature", icon: Gem, tile: "bg-[#F6EDD2] text-gold-dark" },
  { id: "hotesses-accueil", icon: IdCardLanyard, tile: "bg-[#E3F1F8] text-[#1B6E93]" },
];

export function ServicesMenu({ itemClassName }) {
  const { t } = useTranslation();
  const locale = useLocale();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const menuId = useId(); // unique : le menu existe dans la barre et dans les onglets de l'accueil
  const rootRef = useRef(null);
  const panelRef = useRef(null);
  const buttonRef = useRef(null);
  const closeTimer = useRef();
  const current = stripLocale(pathname);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    const onPointer = (e) => !rootRef.current?.contains(e.target) && setOpen(false);
    const onKey = (e) => {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const openNow = () => {
    clearTimeout(closeTimer.current);
    setOpen(true);
  };
  const closeSoon = () => {
    closeTimer.current = setTimeout(() => setOpen(false), 150);
  };

  // Flèches haut/bas : lien précédent / suivant dans le menu
  const onPanelKey = (e) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    const links = [...panelRef.current.querySelectorAll("a[href]")];
    const i = links.indexOf(document.activeElement);
    const next = e.key === "ArrowDown" ? links[(i + 1) % links.length] : links[(i - 1 + links.length) % links.length];
    e.preventDefault();
    next?.focus();
  };
  const onButtonKey = (e) => {
    if (e.key !== "ArrowDown") return;
    e.preventDefault();
    setOpen(true);
    setTimeout(() => panelRef.current?.querySelector("a[href]")?.focus(), 30);
  };

  const wavigo = getBrand("wavigo");
  const isCurrent = (id) => current === `/${getBrand(id).slug}` || current.startsWith(`/${getBrand(id).slug}/`);

  return (
    <li ref={rootRef} onMouseEnter={openNow} onMouseLeave={closeSoon}>
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((o) => !o)}
        onKeyDown={onButtonKey}
        className={cx(itemClassName, "flex items-center gap-1", open && "text-brand")}
      >
        {t("nav.services")}
        <ChevronDown className={cx("size-4 transition-transform duration-200", open && "rotate-180")} aria-hidden="true" />
      </button>

      <div
        id={menuId}
        ref={panelRef}
        onKeyDown={onPanelKey}
        className={cx(
          "absolute top-full left-1/2 z-50 w-[min(720px,calc(100vw-2rem))] -translate-x-1/2 pt-3 transition duration-200",
          open ? "visible opacity-100" : "pointer-events-none invisible -translate-y-1 opacity-0",
        )}
      >
        <div className="overflow-hidden rounded-3xl border border-line bg-white shadow-[0_32px_64px_-28px_rgba(1,49,131,0.3)]">
          <div className="grid grid-cols-2 gap-1.5 p-2.5">
            {HOPE_BRANDS.map(({ id, icon: Icon, tile }) => {
              const brand = getBrand(id);
              return (
                <BrandAnchor
                  key={id}
                  brand={brand}
                  showExternal={false}
                  onClick={() => setOpen(false)}
                  className={cx(
                    "group flex items-start gap-4 rounded-2xl p-4 transition-colors hover:bg-gold-soft focus-visible:bg-gold-soft focus-visible:outline-none",
                    isCurrent(id) && "bg-gold-soft/60",
                  )}
                >
                  <span className={cx("grid size-12 shrink-0 place-items-center rounded-xl", tile)}>
                    <Icon className="size-5" strokeWidth={1.75} aria-hidden="true" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[15px] font-semibold text-ink">{brand.name}</span>
                    <span className="mt-1 block text-[13px] leading-snug text-muted">{t(`menu.desc.${id}`)}</span>
                  </span>
                </BrandAnchor>
              );
            })}

            {/* Partenaire Wavigo : à ses couleurs, ouvre sa plateforme dans un nouvel onglet */}
            <a
              {...brandLink(wavigo, locale)}
              data-track="wavigo_click"
              className="col-span-2 flex items-center gap-4 rounded-2xl px-4 py-3.5 transition-opacity hover:opacity-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E8A33D]"
              style={{ backgroundColor: wavigoTheme.deep }}
            >
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white/8" style={{ color: wavigoTheme.gold }}>
                <Waves className="size-5" strokeWidth={2} aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                  <span className="text-[15px] font-semibold text-white">{wavigo.name}</span>
                  <ArrowUpRight className="size-3.5" style={{ color: wavigoTheme.gold }} aria-hidden="true" />
                  <span className="text-[10px] font-bold tracking-[0.14em] uppercase" style={{ color: wavigoTheme.gold }}>
                    {t("menu.partner")}
                  </span>
                </span>
                <span className="mt-0.5 block text-[13px] leading-snug" style={{ color: wavigoTheme.mist }}>
                  {t("menu.desc.wavigo")}
                </span>
              </span>
            </a>
          </div>

          <div className="flex items-center justify-between gap-4 border-t border-line bg-surface px-6 py-3.5 text-sm">
            <Link
              to={localePath("/services", locale)}
              onClick={() => setOpen(false)}
              className="group inline-flex items-center gap-1.5 font-semibold text-brand"
            >
              {t("menu.allServices")}
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </Link>
            <p className="text-muted">
              {t("menu.help")}{" "}
              <a
                href={whatsappUrl(site.contact.whatsapp, `${greeting(locale)}${t("menu.whatsappMessage")}`)}
                target="_blank"
                rel="noopener noreferrer"
                data-track="whatsapp_click"
                className="font-semibold text-brand underline decoration-ink/25 decoration-2 underline-offset-4 hover:decoration-gold"
              >
                {t("menu.whatsapp")}
              </a>
            </p>
          </div>
        </div>
      </div>
    </li>
  );
}
