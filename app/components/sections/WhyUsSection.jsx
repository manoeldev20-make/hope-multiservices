import { useTranslation } from "react-i18next";

import whyField from "~/assets/images/why-field.webp";
import whyTeam from "~/assets/images/why-team.webp";
import whyTraining from "~/assets/images/why-training.webp";
import { ButtonLink } from "~/components/ui/Button";
import { Img } from "~/components/ui/Img";
import { site } from "~/config/site";
import { useQuoteLink } from "~/hooks/useQuoteLink";
import { cx } from "~/lib/cx";

// Arguments de confiance du TDR (§2 « Rassurer », §5 Accueil)
const POINTS = ["trained", "vetted", "contract", "insured"];

/*
  Photos de la mosaïque (maquette du 09/12/2026).
  PROVISOIRES : photos libres de droits Pexels (licence gratuite, usage commercial autorisé),
  à remplacer par de vraies photos des équipes fournies par HOPE Groupe.
  - team : Pexels 6195121 · training : Pexels 31820972 · field : Pexels 6195198
  `position` : cadrage de la photo dans sa case (object-position).
  Sans `src`, un emplacement provisoire décrit la photo attendue.
*/
const PHOTOS = {
  team: { src: whyTeam, position: "94% 30%", tone: "bg-[#dde3ef]", badge: "white" },
  training: { src: whyTraining, position: "60% 50%", tone: "bg-[#e6ebf4]", badge: "gold" },
  field: { src: whyField, position: "50% 40%", tone: "bg-[#eef1f8]", badge: "white" },
};

/**
 * « Pourquoi nous choisir » : mosaïque de 3 photos à gauche (une grande, deux empilées),
 * à droite le titre, 4 engagements à puce dorée, le bouton devis et le lien HOPE Groupe.
 * Mobile : photos au-dessus du texte.
 */
export function WhyUsSection() {
  const { t } = useTranslation();
  const quote = useQuoteLink();

  return (
    <section aria-labelledby="why-title" className="px-1 pb-20 sm:pb-28">
      <div className="rounded-[28px] bg-white px-4 py-12 sm:px-10 sm:py-16 lg:px-12 xl:rounded-[34px] xl:py-24">
        <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[minmax(0,555fr)_minmax(0,460fr)] lg:items-center lg:gap-16 xl:gap-[72px]">
          {/* Mosaïque */}
          <div className="grid h-[440px] grid-cols-[3fr_2fr] grid-rows-2 gap-3 sm:h-[560px] sm:gap-4 lg:h-[616px]">
            <Photo id="team" className="row-span-2" />
            <Photo id="training" />
            <Photo id="field" />
          </div>

          {/* Texte */}
          <div>
            <p className="text-xs font-bold tracking-[0.2em] text-brand uppercase">
              {t("why.eyebrow")}
            </p>
            <h2
              id="why-title"
              className="mt-5 text-[2.1rem] leading-[1.1] font-bold tracking-[-0.035em] text-ink sm:text-[2.75rem]"
            >
              {t("why.titleStart")} <span className="text-brand">{t("why.titleHighlight")}</span>
            </h2>
            <p className="mt-6 text-base leading-relaxed text-muted sm:text-[17px]">
              {t("why.text")}
            </p>

            <ul className="mt-7 grid gap-4">
              {POINTS.map((key) => (
                <li key={key} className="flex gap-4">
                  <span
                    aria-hidden="true"
                    className="mt-[9px] size-2.5 shrink-0 rounded-full bg-gold"
                  />
                  <span className="text-base leading-relaxed text-ink/70">
                    <strong className="font-bold text-ink">{t(`why.points.${key}.lead`)}</strong>{" "}
                    {t(`why.points.${key}.text`)}
                  </span>
                </li>
              ))}
            </ul>

            <div className="mt-9 flex flex-col gap-5 sm:flex-row sm:items-center sm:gap-6">
              <ButtonLink
                {...quote()}
                arrow={false}
                className="justify-center px-6 py-3.5 sm:justify-start"
                data-track="quote_click"
              >
                {t("cta.quote")}
              </ButtonLink>
              <a
                href={site.group.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[15px] font-semibold text-brand transition-colors hover:text-brand-dark"
              >
                {t("why.groupLink")} <span aria-hidden="true">→</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Photo({ id, className }) {
  const { t } = useTranslation();
  const { src, position, tone, badge } = PHOTOS[id];
  const label = t(`why.photos.${id}.label`);

  return (
    <figure className={cx("relative overflow-hidden rounded-3xl", tone, className)}>
      {src ? (
        <Img
          src={src}
          alt={t(`why.photos.${id}.alt`)}
          loading="lazy"
          style={{ objectPosition: position }}
          className="absolute inset-0 size-full object-cover"
        />
      ) : (
        <span className="absolute inset-0 grid place-items-center px-6 text-center text-xs font-medium text-brand/60 sm:text-sm">
          {label}
        </span>
      )}
      <figcaption
        className={cx(
          "absolute bottom-3 left-3 rounded-full px-3 py-1.5 text-[11px] font-semibold text-brand sm:bottom-4 sm:left-4 sm:px-3.5 sm:text-[13px]",
          badge === "gold" ? "bg-gold" : "bg-white",
        )}
      >
        {t(`why.photos.${id}.caption`)}
      </figcaption>
    </figure>
  );
}
