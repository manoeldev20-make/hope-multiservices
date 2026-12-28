import { MapPin } from "lucide-react";
import { useTranslation } from "react-i18next";

import wavigo960 from "~/assets/images/hero-wavigo-960.webp";
import wavigo1920 from "~/assets/images/hero-wavigo-1920.webp";
import { ArrowUpRight } from "lucide-react";
import wavigoLogo from "~/assets/brand/wavigo-logo.png";
import { Img } from "~/components/ui/Img";
import { getBrand } from "~/config/brands";
import { useLocale } from "~/hooks/useLocale";

// Destinations citées dans le TDR (§5, page Wavigo)
const DESTINATIONS = ["Ganvié", "Lac Nokoué", "Ouidah", "Grand-Popo"];

/**
 * Bloc Wavigo de l'accueil (TDR §5 : « bloc Wavigo »).
 * Bandeau immersif pleine largeur : photo de balade en pirogue, aux couleurs du partenaire
 * Wavigo (charte de wavigo-africa.com : bleu pétrole #0B2A38, or des vagues #E8A33D, logo WaviGo),
 * accroche, destinations et lien vers la plateforme (nouvel onglet). Pas de page /wavigo (18/12/2026).
 * Le site présente Wavigo et renvoie vers elle, sans reproduire son catalogue.
 */
export function WavigoBlock() {
  const { t } = useTranslation();
  const locale = useLocale();
  const brand = getBrand("wavigo");

  return (
    <section aria-labelledby="wavigo-title" className="px-1 pb-20 sm:pb-28">
      <div className="relative isolate overflow-hidden rounded-[28px] bg-[#0B2A38] xl:rounded-[34px]">
        {/* Photo : en haut du bloc sur mobile/tablette, en fond sur ordinateur */}
        <Img
          slot="wavigo"
          src={wavigo1920}
          srcSet={`${wavigo960} 960w, ${wavigo1920} 1920w`}
          sizes="100vw"
          alt=""
          loading="lazy"
          width="1920"
          height="1280"
          className="aspect-[4/3] w-full object-cover sm:aspect-[16/9] lg:absolute lg:inset-0 lg:-z-20 lg:aspect-auto lg:size-full lg:object-[70%_center]"
        />
        {/* Voile bleu (ordinateur) : de la gauche vers la droite, lisibilité du texte */}
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 hidden bg-[linear-gradient(90deg,rgba(11,42,56,0.96)_0%,rgba(11,42,56,0.84)_38%,rgba(29,58,71,0.25)_70%,rgba(29,58,71,0)_100%)] lg:block"
        />

        <div className="flex flex-col px-6 pt-9 pb-12 sm:px-12 sm:pt-12 sm:pb-16 lg:min-h-[620px] lg:max-w-[720px] lg:justify-center lg:px-16 lg:py-16 xl:px-20">
          {/* Logo du partenaire Wavigo */}
          <img src={wavigoLogo} alt="WaviGo" width="187" height="61" className="h-11 w-auto self-start rounded-lg" />

          <p className="mt-8 flex items-center gap-4 text-[11px] font-semibold tracking-[0.2em] text-white/70 uppercase sm:text-xs sm:tracking-[0.24em]">
            {t("wavigo.eyebrow")}
            <span className="h-px w-10 shrink-0 bg-[#E8A33D] sm:w-16" aria-hidden="true" />
          </p>

          <h2
            id="wavigo-title"
            className="mt-4 text-[2rem] leading-[1.08] font-bold tracking-[-0.03em] text-white sm:text-5xl"
          >
            {t("wavigo.title")}
          </h2>

          <p className="mt-5 max-w-[34rem] text-base leading-relaxed text-white/80 sm:text-lg">
            {t("wavigo.text")}
          </p>

          <ul className="mt-7 flex flex-wrap gap-2" aria-label={t("wavigo.destinations")}>
            {DESTINATIONS.map((place) => (
              <li
                key={place}
                className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1.5 text-sm font-medium text-white ring-1 ring-white/20 backdrop-blur-sm"
              >
                <MapPin className="size-3.5 text-[#E8A33D]" aria-hidden="true" />
                {place}
              </li>
            ))}
          </ul>

          <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
            <a
              href={brand.externalUrl[locale]}
              target="_blank"
              rel="noopener noreferrer"
              data-track="wavigo_click"
              className="group inline-flex items-center justify-between gap-4 rounded-full bg-[#E8A33D] py-1.5 pr-1.5 pl-7 text-[15px] font-bold text-[#0B2A38] shadow-[0_10px_24px_-12px_rgba(0,0,0,0.45)] transition-colors hover:bg-[#d48f2a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E8A33D] sm:justify-start"
            >
              {t("wavigo.cta")}
              <span className="grid size-10 place-items-center rounded-full bg-[#0B2A38] text-[#E8A33D]">
                <ArrowUpRight className="size-[18px] transition-transform duration-300 group-hover:rotate-45" strokeWidth={2.25} aria-hidden="true" />
              </span>
            </a>
            <span className="text-sm text-[#A8B3B8]">wavigo-africa.com</span>
          </div>
        </div>
      </div>
    </section>
  );
}
