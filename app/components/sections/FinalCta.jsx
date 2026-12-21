import { useTranslation } from "react-i18next";

import { WhatsAppIcon } from "~/components/icons/WhatsAppIcon";
import { ButtonLink } from "~/components/ui/Button";
import { site } from "~/config/site";
import { useQuoteLink } from "~/hooks/useQuoteLink";
import { whatsappUrl } from "~/lib/links";

/** Bandeau final : dernier appel à l'action (devis + WhatsApp), sur fond bleu de la marque. */
export function FinalCta() {
  const { t } = useTranslation();
  const quote = useQuoteLink();

  return (
    <section aria-labelledby="final-title" className="px-1 pb-1">
      <div className="relative isolate overflow-hidden rounded-[28px] bg-brand px-6 py-16 text-center sm:px-12 sm:py-20 xl:rounded-[34px]">
        {/* Halos décoratifs discrets */}
        <span
          aria-hidden="true"
          className="absolute -top-32 -left-24 -z-10 size-80 rounded-full bg-white/5"
        />
        <span
          aria-hidden="true"
          className="absolute -right-20 -bottom-40 -z-10 size-96 rounded-full border-[40px] border-gold/10"
        />

        <h2
          id="final-title"
          className="mx-auto max-w-3xl text-[2rem] leading-[1.1] font-bold tracking-[-0.03em] text-white sm:text-5xl"
        >
          {t("final.titleStart")} <span className="text-gold">{t("final.titleHighlight")}</span>
        </h2>
        <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-white/80 sm:text-lg">
          {t("final.text")}
        </p>
        <div className="mt-9 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center sm:gap-4">
          <ButtonLink
            {...quote()}
            variant="light"
            className="justify-between sm:justify-start"
            data-track="quote_click"
          >
            {t("cta.quote")}
          </ButtonLink>
          <ButtonLink
            href={whatsappUrl(
              site.contact.whatsapp,
              t("whatsappMessage", { page: t("pages.home") }),
            )}
            variant="ghostLight"
            icon={WhatsAppIcon}
            target="_blank"
            rel="noopener noreferrer"
            className="justify-center"
            data-track="whatsapp_click"
          >
            {t("cta.whatsapp")}
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
