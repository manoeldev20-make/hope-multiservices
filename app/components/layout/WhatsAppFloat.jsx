import { useLocation } from "react-router";
import { useTranslation } from "react-i18next";

import { WhatsAppIcon } from "~/components/icons/WhatsAppIcon";
import { brands } from "~/config/brands";
import { mainNav } from "~/config/navigation";
import { site } from "~/config/site";
import { stripLocale, whatsappUrl } from "~/lib/links";

/** Nom lisible de la page courante, pour le message WhatsApp pré-rempli. */
// Chemins sans entrée de menu : clé de « pages » dans les traductions
const PAGE_KEYS = {
  "/services": "services",
  "/demander-un-devis": "quote",
  "/vodun-days/reserver-un-guide": "guide",
  "/faq": "faq",
  "/mentions-legales": "legal",
  "/cgv": "terms",
  "/confidentialite": "privacy",
};

export function usePageName() {
  const { t } = useTranslation();
  const path = stripLocale(useLocation().pathname).replace(/\/$/, "") || "/";
  if (path === "/") return t("pages.home");
  if (PAGE_KEYS[path]) return t(`pages.${PAGE_KEYS[path]}`);
  // Marque, y compris ses sous-pages (fiches de la Conciergerie)
  const brand = brands.find((b) => path === `/${b.slug}` || path.startsWith(`/${b.slug}/`));
  if (brand) return brand.name;
  const item = mainNav.find((i) => i.path === path);
  return item ? t(`nav.${item.key}`) : path;
}

/**
 * Bouton WhatsApp flottant (grand écran ; sur mobile et tablette, la barre d'action le remplace),
 * avec un message pré-rempli indiquant la page d'origine.
 */
export function WhatsAppFloat() {
  const { t } = useTranslation();
  const page = usePageName();

  return (
    <a
      href={whatsappUrl(site.contact.whatsapp, t("whatsappMessage", { page }))}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={t("cta.whatsapp")}
      data-track="whatsapp_click"
      className="group fixed right-4 bottom-4 z-30 hidden items-center gap-3 sm:right-6 sm:bottom-6 xl:flex"
    >
      {/* Libellé au survol (ordinateur) */}
      <span className="pointer-events-none hidden translate-x-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-brand opacity-0 shadow-[0_12px_32px_-12px_rgba(1,49,131,0.35)] transition duration-300 group-hover:translate-x-0 group-hover:opacity-100 lg:block">
        {t("cta.whatsapp")}
      </span>
      <span className="grid size-14 place-items-center rounded-full bg-brand text-white shadow-[0_16px_32px_-12px_rgba(1,49,131,0.65)] ring-2 ring-white transition duration-300 group-hover:scale-105 group-hover:bg-brand-dark">
        <WhatsAppIcon className="size-7" />
      </span>
    </a>
  );
}
