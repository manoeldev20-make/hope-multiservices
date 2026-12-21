import { ClipboardList, House, PlaneLanding, Users } from "lucide-react";
import { useTranslation } from "react-i18next";

import { WhatsAppIcon } from "~/components/icons/WhatsAppIcon";
import { ButtonLink } from "~/components/ui/Button";
import { site } from "~/config/site";
import { whatsappUrl } from "~/lib/links";

// Besoins de la diaspora (TDR §3), couverts par les services existants :
// Care & Clean (maison, proches), Conciergerie (démarches), Signature et Location (séjours)
const ITEMS = [
  { key: "home", icon: House },
  { key: "family", icon: Users },
  { key: "errands", icon: ClipboardList },
  { key: "stay", icon: PlaneLanding },
];

const STEPS = ["write", "frame", "act"];

/**
 * « Diaspora » (maquette du 09/12/2026) :
 * - en haut : carte bleue (titre, texte, bouton WhatsApp doré) à gauche,
 *   4 cartes de besoins en 2 × 2 à droite ;
 * - en bas : bande « Comment ça se passe » en 3 étapes numérotées.
 * Mobile : tout est empilé.
 */
export function DiasporaSection() {
  const { t } = useTranslation();

  return (
    <section aria-labelledby="diaspora-title" className="px-1 pb-20 sm:pb-28">
      <div className="rounded-[28px] bg-white px-4 py-12 sm:px-10 sm:py-16 lg:px-12 xl:rounded-[34px] xl:py-20">
        <div className="mx-auto grid max-w-6xl gap-4 sm:gap-6">
          <div className="grid gap-4 sm:gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
            {/* Carte bleue */}
            <div className="flex flex-col justify-center rounded-3xl bg-brand px-7 py-12 sm:px-11 sm:py-14">
              <p className="text-xs font-bold tracking-[0.2em] text-gold uppercase">
                {t("diaspora.eyebrow")}
              </p>
              <h2
                id="diaspora-title"
                className="mt-5 text-[2rem] leading-[1.1] font-bold tracking-[-0.035em] text-white sm:text-[2.6rem]"
              >
                {t("diaspora.titleStart")}{" "}
                <span className="text-gold">{t("diaspora.titleHighlight")}</span>
              </h2>
              <p className="mt-6 text-base leading-relaxed text-white/80 sm:text-[17px]">
                {t("diaspora.text")}
              </p>
              <ButtonLink
                href={whatsappUrl(site.contact.whatsapp, t("diaspora.message"))}
                variant="gold"
                arrow={false}
                icon={WhatsAppIcon}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-8 self-start px-6"
                data-track="whatsapp_click"
                data-service="diaspora"
              >
                {t("diaspora.cta")}
              </ButtonLink>
            </div>

            {/* Besoins */}
            <ul className="grid gap-4 sm:grid-cols-2 sm:gap-6">
              {ITEMS.map(({ key, icon: Icon }) => (
                <li
                  key={key}
                  className="rounded-3xl bg-brand-soft p-7 transition duration-300 hover:-translate-y-1 hover:shadow-[0_24px_48px_-32px_rgba(1,49,131,0.35)] sm:p-8"
                >
                  <span className="grid size-12 place-items-center rounded-xl bg-brand text-gold">
                    <Icon className="size-5" strokeWidth={1.8} aria-hidden="true" />
                  </span>
                  <h3 className="mt-6 font-sans text-xl leading-snug font-bold tracking-[-0.015em] text-brand">
                    {t(`diaspora.items.${key}.title`)}
                  </h3>
                  <p className="mt-3 text-[15px] leading-relaxed text-muted">
                    {t(`diaspora.items.${key}.text`)}
                  </p>
                </li>
              ))}
            </ul>
          </div>

          {/* Comment ça se passe */}
          <div className="rounded-3xl border border-line px-7 py-9 sm:px-11 sm:py-10">
            <h3 className="text-xs font-bold tracking-[0.2em] text-brand uppercase">
              {t("diaspora.steps.eyebrow")}
            </h3>
            <ol className="mt-7 grid gap-7 md:grid-cols-3 md:gap-8">
              {STEPS.map((key, i) => (
                <li key={key} className="flex gap-4">
                  <span
                    aria-hidden="true"
                    className="grid size-10 shrink-0 place-items-center rounded-full bg-gold text-sm font-bold text-brand"
                  >
                    {i + 1}
                  </span>
                  <span>
                    <span className="block text-[17px] font-bold text-brand">
                      {t(`diaspora.steps.items.${key}.title`)}
                    </span>
                    <span className="mt-1 block text-[15px] leading-relaxed text-muted">
                      {t(`diaspora.steps.items.${key}.text`)}
                    </span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
