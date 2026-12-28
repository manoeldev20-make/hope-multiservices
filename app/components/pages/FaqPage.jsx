import { useEffect, useId, useState } from "react";
import { ArrowRight, CircleHelp, Drum, Search, X } from "lucide-react";
import { Link, useLocation } from "react-router";
import { useTranslation } from "react-i18next";

import { WhatsAppIcon } from "~/components/icons/WhatsAppIcon";
import { ButtonLink } from "~/components/ui/Button";
import { iconFor } from "~/components/ui/icons";
import { FaqList, scrollToId, Section } from "~/components/ui/Page";
import { SimpleHeader } from "~/components/pages/HubPages";
import { getBrand } from "~/config/brands";
import { site } from "~/config/site";
import { careClean } from "~/content/careClean";
import { careers } from "~/content/careers";
import { conciergerie } from "~/content/conciergerie";
import { faqContent } from "~/content/faq";
import { vodunDaysContent } from "~/content/vodunDays";
import { useContent } from "~/hooks/useContent";
import { cx } from "~/lib/cx";
import { greeting } from "~/lib/forms";
import { localePath, whatsappUrl } from "~/lib/links";
import { useLocale } from "~/hooks/useLocale";

/*
  Questions fréquentes : une section par thème, recherche et filtre.
  Les questions viennent des pages concernées ; une question sans réponse n'est pas affichée.
*/

/** « Où récupérer ma caution ? » → « ou recuperer ma caution ? » : la recherche ignore les accents et les majuscules. */
const fold = (text) => text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[’]/g, "'").toLowerCase();

function useGroups(c, locale) {
  const { t } = useTranslation();
  const home = ["quote", "business", "staff", "subscription"].map((key) => ({ q: t(`faq.items.${key}.q`), a: t(`faq.items.${key}.a`) }));
  const brand = (id, items, to) => ({ id, label: getBrand(id).name, icon: getBrand(id).icon, items, to });
  return [
    { id: "general", label: c.groups.general, icon: CircleHelp, items: [...home, ...c.general.items] },
    brand("care-clean", careClean[locale].faq.items, "/care-clean"),
    brand("conciergerie", conciergerie[locale].faq.items, "/conciergerie"),
    brand("signature", c.signature.items, "/signature"),
    brand("hotesses-accueil", c.welcome.items, "/hotesses-accueil"),
    { id: "tourisme", label: t("nav.tourism"), icon: Drum, items: vodunDaysContent[locale].faq.items, to: "/tourisme" },
    { id: "recrutement", label: t("nav.careers"), icon: iconFor("Briefcase"), items: careers[locale].faq.items, to: "/nous-rejoindre" },
  ].map((group) => ({ ...group, items: group.items.filter((item) => item.q && item.a) }));
}

export function FaqPage() {
  const c = useContent(faqContent);
  const locale = useLocale();
  const { hash } = useLocation();
  const id = useId();
  const [query, setQuery] = useState("");
  const [theme, setTheme] = useState("");
  const groups = useGroups(c, locale);

  // Lien direct vers un thème : /faq#conciergerie
  useEffect(() => {
    if (hash) scrollToId(hash.slice(1));
  }, [hash]);

  const words = fold(query).split(/\s+/).filter(Boolean);
  const matches = (item) => words.every((word) => fold(`${item.q} ${item.a}`).includes(word));
  const shown = groups
    .filter((group) => !theme || group.id === theme)
    .map((group) => ({ ...group, items: group.items.filter(matches) }))
    .filter((group) => group.items.length > 0);
  const count = shown.reduce((n, group) => n + group.items.length, 0);
  const h = c.header;

  return (
    <>
      <SimpleHeader id="faq-page-title" crumb={`${h.title} ${h.highlight.replace(/\.$/, "")}`} eyebrow={h.eyebrow} title={h.title} highlight={h.highlight} text={h.text}>
        <div role="search" className="mx-auto mt-10 max-w-2xl">
          <label htmlFor={`${id}-search`} className="sr-only">
            {h.search}
          </label>
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-5 size-5 -translate-y-1/2 text-muted" aria-hidden="true" />
            <input
              id={`${id}-search`}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={h.placeholder}
              autoComplete="off"
              className="h-14 w-full rounded-full bg-surface pr-14 pl-13 text-base text-ink ring-1 ring-line transition placeholder:text-muted focus:bg-white focus:ring-2 focus:ring-brand focus:outline-none [&::-webkit-search-cancel-button]:hidden"
            />
            {query && (
              <button type="button" onClick={() => setQuery("")} aria-label={h.clear} className="absolute top-1/2 right-2 grid size-10 -translate-y-1/2 place-items-center rounded-full text-muted transition-colors hover:bg-brand-soft hover:text-brand">
                <X className="size-5" aria-hidden="true" />
              </button>
            )}
          </div>
          <p role="status" className="sr-only">
            {query && (count === 1 ? h.results.one : h.results.many.replace("{{count}}", count))}
          </p>
        </div>
        <div role="group" aria-label={h.all} className="mt-6 -mx-5 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:justify-center sm:px-0">
          {[{ id: "", label: h.all }, ...groups].map((group) => (
            <button
              key={group.id}
              type="button"
              aria-pressed={theme === group.id}
              onClick={() => setTheme(group.id)}
              className={cx(
                "min-h-11 shrink-0 rounded-full px-4 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand",
                theme === group.id ? "bg-brand text-white" : "bg-surface text-ink ring-1 ring-line hover:text-brand",
              )}
            >
              {group.label}
            </button>
          ))}
        </div>
      </SimpleHeader>

      <Section tone="surface">
        {shown.length === 0 && (
          <div className="mx-auto max-w-xl text-center">
            <p className="text-lg text-ink/70">{h.none}</p>
            <button type="button" onClick={() => { setQuery(""); setTheme(""); }} className="mt-5 min-h-11 rounded-full bg-white px-5 font-semibold text-brand ring-1 ring-line hover:ring-brand">
              {h.clear}
            </button>
          </div>
        )}
        <div className="grid gap-16">
          {shown.map((group) => {
            const Icon = group.icon;
            return (
              <section key={group.id} id={group.id} aria-labelledby={`${id}-${group.id}`} className="grid scroll-mt-28 gap-6 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-12">
                <div className="lg:sticky lg:top-28 lg:self-start">
                  <span className="grid size-12 place-items-center rounded-xl bg-brand text-gold">
                    <Icon className="size-6" strokeWidth={1.7} aria-hidden="true" />
                  </span>
                  <h2 id={`${id}-${group.id}`} className="mt-4 text-2xl font-bold tracking-[-0.02em] text-ink">
                    {group.label}
                  </h2>
                  {group.to && (
                    <Link to={localePath(group.to, locale)} className="mt-2 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-brand underline-offset-4 hover:underline">
                      {c.groups.more}
                      <ArrowRight className="size-4" aria-hidden="true" />
                    </Link>
                  )}
                </div>
                <FaqList items={group.items} />
              </section>
            );
          })}
        </div>
      </Section>

      <Section tone="brand" labelledBy="faq-cta-title">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-xl">
            <h2 id="faq-cta-title" className="text-[2rem] leading-[1.1] font-bold tracking-[-0.03em] text-white sm:text-4xl">
              {c.cta.title} <span className="text-gold">{c.cta.highlight}</span>
            </h2>
            <p className="mt-4 text-base text-white/80 sm:text-lg">{c.cta.text}</p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <ButtonLink href={whatsappUrl(site.contact.whatsapp, `${greeting(locale)}${c.cta.message}.`)} variant="gold" icon={WhatsAppIcon} target="_blank" rel="noopener noreferrer" data-track="whatsapp_click" className="justify-center">
              {c.cta.whatsapp}
            </ButtonLink>
            <ButtonLink to={localePath("/contact", locale)} variant="ghostLight" className="justify-center">
              {c.cta.contact}
            </ButtonLink>
          </div>
        </div>
      </Section>
    </>
  );
}
