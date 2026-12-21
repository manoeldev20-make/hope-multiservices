import { FileText, Phone } from "lucide-react";
import { Link } from "react-router";
import { useTranslation } from "react-i18next";

import { WhatsAppIcon } from "~/components/icons/WhatsAppIcon";
import { site } from "~/config/site";
import { useActionBarMain } from "~/hooks/useActionBar";
import { useLocale } from "~/hooks/useLocale";
import { useContextQuote } from "~/hooks/useQuoteLink";
import { callHref, whatsappUrl } from "~/lib/links";
import { usePageName } from "./WhatsAppFloat";

/**
 * Barre d'action fixe en bas de l'écran (mobile et tablette, jusqu'à 1279 px) :
 * Appeler · WhatsApp (message indiquant la page) · Devis (formulaire de la marque de la page).
 * Une page peut remplacer le bouton principal (hooks/useActionBar.js) : guide, fiches.
 * Remplace le bouton WhatsApp flottant sur ces écrans.
 */
export function MobileActionBar() {
  const { t } = useTranslation();
  const locale = useLocale();
  const page = usePageName();
  const quoteHere = useContextQuote();
  const main = useActionBarMain();
  const mainClass =
    "flex flex-[1.6] items-center justify-center gap-2 rounded-xl bg-brand px-4 text-[15px] font-semibold text-white transition-colors active:bg-brand-dark";

  const item =
    "flex flex-1 flex-col items-center justify-center gap-1 rounded-xl py-2 text-[12px] font-semibold text-brand transition-colors active:bg-brand-soft";

  return (
    <nav
      aria-label={t("actionBar.label")}
      className="fixed inset-x-0 bottom-0 z-40 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] xl:hidden"
    >
      <div className="flex items-stretch gap-1.5 rounded-2xl bg-white p-1.5 shadow-[0_-8px_32px_-12px_rgba(1,49,131,0.35)] ring-1 ring-line">
        <a href={callHref(site.contact.phone, locale)} className={item} data-track="phone_click">
          <Phone className="size-5" aria-hidden="true" />
          {t("actionBar.call")}
        </a>
        <a
          href={whatsappUrl(site.contact.whatsapp, t("whatsappMessage", { page }))}
          target="_blank"
          rel="noopener noreferrer"
          className={item}
          data-track="whatsapp_click"
        >
          <WhatsAppIcon className="size-5" />
          {t("actionBar.whatsapp")}
        </a>
        {main ? (
          <button type="button" onClick={main.onClick} className={mainClass} data-track={main.track}>
            <span className="flex min-w-0 flex-col items-center leading-tight">
              <span>{main.label}</span>
              {main.sub && <span className="truncate text-[11px] font-medium text-white/75">{main.sub}</span>}
            </span>
          </button>
        ) : (
          <Link {...quoteHere} className={mainClass} data-track="quote_click">
            <FileText className="size-5 text-gold" aria-hidden="true" />
            {t("actionBar.quote")}
          </Link>
        )}
      </div>
    </nav>
  );
}
