import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { Link } from "react-router";
import { useTranslation } from "react-i18next";

import logo from "~/assets/brand/logo-hope-multiservices.svg";
import logoGroupe from "~/assets/brand/monogramme-hg-marine.svg";
import { WhatsAppIcon } from "~/components/icons/WhatsAppIcon";
import { brands } from "~/config/brands";
import { isVodunActive, vodunDays } from "~/config/campaign";
import { BrandAnchor } from "~/components/ui/BrandAnchor";
import { site } from "~/config/site";
import { useLocale } from "~/hooks/useLocale";
import { callHref, localePath, whatsappUrl } from "~/lib/links";
import { LanguageSwitch } from "./LanguageSwitch";

const COMPANY_LINKS = [
  { key: "about", path: "/qui-sommes-nous" },
  { key: "business", path: "/entreprises" },
  { key: "careers", path: "/nous-rejoindre" },
  { key: "faq", path: "/faq" },
  { key: "contact", path: "/contact" },
];

const LEGAL_LINKS = [
  { key: "legal", path: "/mentions-legales" },
  { key: "terms", path: "/cgv" },
  { key: "privacy", path: "/confidentialite" },
];

const linkClass = "text-[15px] text-ink/70 transition-colors hover:text-brand";

/**
 * Pied de page (toutes les pages). Les coordonnées ne s'affichent que lorsqu'elles
 * sont renseignées dans app/config/site.js (à fournir par HOPE Groupe).
 */
export function Footer() {
  const { t } = useTranslation();
  const locale = useLocale();
  const { phone, email, address, hours, whatsapp } = site.contact;

  return (
    <footer className="px-1 pt-1 pb-1">
      <div className="rounded-[28px] bg-white px-6 pt-14 pb-8 sm:px-12 lg:px-16 xl:rounded-[34px] xl:px-20">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-[minmax(0,4fr)_repeat(3,minmax(0,2.5fr))] lg:gap-10">
          {/* Marque et caution du groupe */}
          <div>
            <Link to={localePath("/", locale)} aria-label={t("nav.home")} className="inline-block">
              <img
                src={logo}
                alt="Hope Multiservices"
                width="688"
                height="205"
                className="h-12 w-auto"
              />
            </Link>
            <p className="mt-5 max-w-xs text-[15px] leading-relaxed text-ink/70">{t("footer.promise")}</p>
            <a
              href={site.group.url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-flex items-center gap-3 rounded-2xl bg-surface py-2.5 pr-4 pl-2.5 transition-colors hover:bg-brand-soft"
            >
              <img src={logoGroupe} alt="" className="h-9 w-auto" />
              <span className="text-sm leading-tight text-ink/75">
                {t("footer.groupLine1")}
                <br />
                <strong className="font-semibold text-ink">HOPE Groupe</strong>
              </span>
            </a>
          </div>

          {/* Nos marques */}
          <nav aria-labelledby="footer-brands">
            <h2
              id="footer-brands"
              className="font-sans text-sm font-bold tracking-[0.12em] text-ink uppercase"
            >
              {t("footer.brands")}
            </h2>
            <ul className="mt-5 grid gap-3">
              {brands.map((brand) => (
                <li key={brand.id}>
                  <BrandAnchor brand={brand} className={linkClass}>
                    {brand.name}
                  </BrandAnchor>
                </li>
              ))}
            </ul>
          </nav>

          {/* Hope Multiservices */}
          <nav aria-labelledby="footer-company">
            <h2
              id="footer-company"
              className="font-sans text-sm font-bold tracking-[0.12em] text-ink uppercase"
            >
              {site.name}
            </h2>
            <ul className="mt-5 grid gap-3">
              {COMPANY_LINKS.map(({ key, path }) => (
                <li key={key}>
                  <Link to={localePath(path, locale)} className={linkClass}>
                    {t(`footer.links.${key}`)}
                  </Link>
                </li>
              ))}
              {isVodunActive() && (
                <li>
                  <Link to={localePath(vodunDays.path, locale)} className={linkClass}>
                    Vodun Days 2027
                  </Link>
                </li>
              )}
            </ul>
          </nav>

          {/* Contact */}
          <div>
            <h2 className="font-sans text-sm font-bold tracking-[0.12em] text-ink uppercase">
              {t("footer.contact")}
            </h2>
            <ul className="mt-5 grid gap-3 text-[15px] text-ink/70">
              {phone && (
                <li>
                  <a
                    href={callHref(phone, locale)}
                    className="flex items-center gap-2.5 hover:text-brand"
                    data-track="phone_click"
                  >
                    <Phone className="size-4 text-gold" aria-hidden="true" />
                    {phone}
                  </a>
                </li>
              )}
              {email && (
                <li>
                  <a
                    href={`mailto:${email}`}
                    className="flex items-center gap-2.5 hover:text-brand"
                  >
                    <Mail className="size-4 text-gold" aria-hidden="true" />
                    {email}
                  </a>
                </li>
              )}
              {address && (
                <li className="flex items-start gap-2.5">
                  <MapPin className="mt-1 size-4 shrink-0 text-gold" aria-hidden="true" />
                  {address}
                </li>
              )}
              {hours && (
                <li className="flex items-start gap-2.5">
                  <Clock className="mt-1 size-4 shrink-0 text-gold" aria-hidden="true" />
                  {hours}
                </li>
              )}
              <li>
                <a
                  href={whatsappUrl(whatsapp, t("whatsappMessage", { page: t("footer.contact") }))}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 font-semibold text-brand hover:text-brand-dark"
                  data-track="whatsapp_click"
                >
                  <WhatsAppIcon className="size-4" />
                  {t("cta.whatsapp")}
                </a>
              </li>
              <li>
                <Link to={localePath("/contact", locale)} className={linkClass}>
                  {t("footer.contactPage")}
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bas de page */}
        <div className="mt-14 flex flex-col gap-5 border-t border-line pt-8 text-sm text-ink/60 lg:flex-row lg:items-center lg:justify-between">
          <p>
            © {new Date().getFullYear()} {site.name}. {t("footer.rights")}
          </p>
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            {LEGAL_LINKS.map(({ key, path }) => (
              <li key={key}>
                <Link to={localePath(path, locale)} className="transition-colors hover:text-brand">
                  {t(`footer.legal.${key}`)}
                </Link>
              </li>
            ))}
          </ul>
          <LanguageSwitch />
        </div>
      </div>
    </footer>
  );
}
