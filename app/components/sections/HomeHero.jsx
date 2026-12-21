import { Building2, ShieldCheck, UserCheck } from "lucide-react";
import { useTranslation } from "react-i18next";

import { HeroHeaderTabs } from "~/components/layout/HeroHeaderTabs";
import { ButtonLink } from "~/components/ui/Button";
import { WhatsAppPicker } from "~/components/ui/WhatsAppPicker";
import { useQuoteLink } from "~/hooks/useQuoteLink";
import { HeroSlideshow } from "./HeroSlideshow";

// Arguments de confiance du TDR (§5) regroupés en 3, comme sur la référence :
// personnel formé et vérifié · contrat et assurance · groupe HOPE
const TRUST = [
  { key: "staff", icon: UserCheck },
  { key: "contract", icon: ShieldCheck },
  { key: "group", icon: Building2 },
];

// Apparition progressive du texte (classe motion-safe:animate-fade-up) :
// chaque bloc reçoit un léger décalage. Désactivée si l'utilisateur limite les animations.
const fadeUp = (ms) => ({ style: { animationDelay: `${ms}ms` } });

/*
  Composition reprise de la référence (docs/modeles/01-header-hero-reference.jpg) :
  grande carte blanche flottante sur fond gris (94 % puis 92 % de la largeur),
  en-tête intégré par onglets, photo immersive à droite fondue vers la gauche,
  texte à gauche. Mobile : éléments empilés, photo en carte sous le texte.
*/
export function HomeHero() {
  const { t } = useTranslation();
  const quote = useQuoteLink();

  return (
    // Pleine largeur : 4 px de marge extérieure seulement (référence Budarina)
    <section aria-labelledby="hero-title" className="px-1 pt-1">
      <div className="rounded-[28px] bg-white xl:rounded-[32px] xl:p-1 xl:shadow-[0_40px_80px_-48px_rgba(1,49,131,0.28)]">
        <div
          data-menu-frame
          className="relative overflow-hidden rounded-[28px] lg:flex lg:min-h-[min(85vh,760px)] lg:items-center lg:bg-mist xl:min-h-[min(calc(100svh-64px),840px)] xl:rounded-[28px]"
        >
          <HeroHeaderTabs />

          {/* Texte */}
          <div className="relative z-10 px-6 pt-10 pb-8 sm:px-10 sm:pt-14 lg:w-[54%] lg:py-16 lg:pr-0 lg:pl-14 xl:pt-48 xl:pl-16 2xl:pl-20">
            {/* Ligne d'introduction en capitales espacées, suivie d'un filet */}
            <p
              {...fadeUp(80)}
              className="flex items-center gap-4 text-[11px] font-semibold tracking-[0.2em] whitespace-nowrap text-muted uppercase motion-safe:animate-fade-up sm:text-xs sm:tracking-[0.24em]"
            >
              {t("hero.eyebrow")}
              <span className="h-px w-10 shrink-0 bg-gold sm:w-20" aria-hidden="true" />
            </p>

            {/* Titre sur deux lignes, la seconde dans la couleur de la marque */}
            <h1
              id="hero-title"
              {...fadeUp(160)}
              className="mt-5 text-[2.5rem] leading-[1.04] font-bold tracking-[-0.035em] text-ink motion-safe:animate-fade-up sm:text-6xl lg:text-[clamp(2.75rem,4.6vw,5.5rem)]"
            >
              <span className="block">{t("hero.titleStart")}</span>
              <span className="block text-brand">{t("hero.titleHighlight")}</span>
            </h1>

            <p
              {...fadeUp(240)}
              className="mt-6 max-w-[30rem] text-base leading-relaxed text-ink/70 motion-safe:animate-fade-up sm:text-lg"
            >
              {t("hero.text")}
            </p>

            <div
              {...fadeUp(320)}
              className="relative z-20 mt-8 flex flex-col gap-3 motion-safe:animate-fade-up sm:flex-row sm:items-center sm:gap-5"
            >
              <ButtonLink
                {...quote()}
                className="justify-between sm:justify-start"
                data-track="quote_click"
              >
                {t("cta.quote")}
              </ButtonLink>
              {/* Choix du service, puis WhatsApp avec message pré-rempli */}
              <WhatsAppPicker page={t("pages.home")} />
            </div>

            {/* Réassurance : icône + titre court + précision, séparateurs discrets */}
            <ul
              {...fadeUp(400)}
              className="mt-10 grid grid-cols-3 border-t border-line pt-6 motion-safe:animate-fade-up sm:flex lg:mt-12 lg:border-0 lg:pt-0"
            >
              {TRUST.map(({ key, icon: Icon }) => (
                <li
                  key={key}
                  className="flex flex-col items-start gap-2 border-line pr-3 not-first:border-l not-first:pl-3 sm:flex-row sm:items-center sm:gap-3 sm:pr-7 sm:not-first:pl-7"
                >
                  <Icon
                    className="size-5 shrink-0 text-gold"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <span className="leading-tight">
                    <span className="block text-sm font-semibold text-ink">
                      {t(`trust.${key}.title`)}
                    </span>
                    <span className="block text-xs text-muted">{t(`trust.${key}.sub`)}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* Photos (une par marque) : carte sous le texte sur mobile, immersive à droite sur ordinateur */}
          <HeroSlideshow />
        </div>
      </div>
    </section>
  );
}
