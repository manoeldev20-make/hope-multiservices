import { CalendarCheck, Headset, MessageSquareText, PhoneCall } from "lucide-react";
import { useTranslation } from "react-i18next";

import { SectionHeading } from "~/components/ui/SectionHeading";

const STEPS = [
  { key: "request", icon: MessageSquareText },
  { key: "call", icon: PhoneCall },
  { key: "service", icon: CalendarCheck },
  { key: "followup", icon: Headset },
];

/** « Comment ça marche » : 4 étapes numérotées, reliées par un filet sur ordinateur. */
export function HowItWorksSection() {
  const { t } = useTranslation();

  return (
    <section aria-labelledby="how-title" className="px-4 pb-20 sm:px-6 sm:pb-28">
      <div className="mx-auto max-w-6xl">
        <SectionHeading
          id="how-title"
          eyebrow={t("how.eyebrow")}
          titleStart={t("how.titleStart")}
          titleHighlight={t("how.titleHighlight")}
          text={t("how.text")}
        />

        <ol className="relative mt-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          {/* Filet qui relie les étapes (ordinateur) */}
          <span
            aria-hidden="true"
            className="absolute top-8 right-[12.5%] left-[12.5%] hidden h-px bg-[repeating-linear-gradient(90deg,var(--color-gold)_0_8px,transparent_8px_16px)] lg:block"
          />
          {STEPS.map(({ key, icon: Icon }, i) => (
            <li key={key} className="relative flex flex-col items-center text-center">
              <span className="relative grid size-16 place-items-center rounded-full bg-white text-brand shadow-[0_16px_32px_-20px_rgba(1,49,131,0.45)] ring-1 ring-line">
                <Icon className="size-7" strokeWidth={1.6} aria-hidden="true" />
                <span className="absolute -top-1 -right-1 grid size-6 place-items-center rounded-full bg-gold text-[11px] font-bold text-brand">
                  {i + 1}
                </span>
              </span>
              <h3 className="mt-6 font-sans text-lg font-bold tracking-[-0.01em] text-ink">
                {t(`how.steps.${key}.title`)}
              </h3>
              <p className="mt-2 max-w-[16rem] text-[15px] leading-relaxed text-ink/65">
                {t(`how.steps.${key}.text`)}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
