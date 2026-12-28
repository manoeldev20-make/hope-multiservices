import { Plus } from "lucide-react";
import { useTranslation } from "react-i18next";

import { ButtonLink } from "~/components/ui/Button";
import { SectionHeading } from "~/components/ui/SectionHeading";
import { useLocale } from "~/hooks/useLocale";
import { localePath } from "~/lib/links";

// Questions dont les réponses reposent uniquement sur le TDR
const QUESTIONS = ["quote", "business", "staff", "subscription"];

/**
 * Extrait de FAQ (accordéon natif <details> : accessible, sans JavaScript).
 * La FAQ complète, par marque, est sur la page /faq (components/pages/FaqPage.jsx).
 */
export function FaqSection() {
  const { t } = useTranslation();
  const locale = useLocale();

  return (
    <section aria-labelledby="faq-title" className="px-4 pb-20 sm:px-6 sm:pb-28">
      <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:gap-16">
        <div>
          <SectionHeading
            id="faq-title"
            align="left"
            eyebrow={t("faq.eyebrow")}
            titleStart={t("faq.titleStart")}
            titleHighlight={t("faq.titleHighlight")}
            text={t("faq.text")}
          />
          <ButtonLink to={localePath("/faq", locale)} className="mt-8">
            {t("faq.cta")}
          </ButtonLink>
        </div>

        <div className="grid gap-3">
          {QUESTIONS.map((key) => (
            <details
              key={key}
              className="group rounded-2xl bg-white px-6 shadow-[0_16px_32px_-28px_rgba(1,49,131,0.35)] open:shadow-[0_24px_48px_-32px_rgba(1,49,131,0.35)]"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 font-semibold text-ink [&::-webkit-details-marker]:hidden">
                {t(`faq.items.${key}.q`)}
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-brand-soft text-brand transition-transform duration-300 group-open:rotate-45">
                  <Plus className="size-4" strokeWidth={2.25} aria-hidden="true" />
                </span>
              </summary>
              <p className="pb-6 text-[15px] leading-relaxed text-ink/70">
                {t(`faq.items.${key}.a`)}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
