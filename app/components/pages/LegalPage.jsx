import { ArrowRight, Mail, Phone } from "lucide-react";
import { Link, useLocation } from "react-router";

import { WhatsAppIcon } from "~/components/icons/WhatsAppIcon";
import { ButtonLink } from "~/components/ui/Button";
import { Breadcrumbs } from "~/components/ui/Page";
import { legal } from "~/config/legal";
import { site } from "~/config/site";
import { legalPages } from "~/content/legal";
import { useContent } from "~/hooks/useContent";
import { useLocale } from "~/hooks/useLocale";
import { greeting } from "~/lib/forms";
import { callHref, localePath, stripLocale, whatsappUrl } from "~/lib/links";

/** Valeurs des jetons {…} des textes légaux (null → « à compléter »). */
function tokenValues() {
  return {
    ...legal,
    phone: site.contact.phone,
    email: site.contact.email,
  };
}

/** Vrai si toutes les valeurs des jetons {…} du texte sont renseignées. */
function complete(text) {
  const values = tokenValues();
  return [...text.matchAll(/\{(\w+)\}/g)].every(([, key]) => Boolean(values[key]));
}

/** Texte avec jetons remplacés (les textes incomplets sont filtrés avant). */
function Rich({ text }) {
  const values = tokenValues();
  return text.replace(/\{(\w+)\}/g, (_, key) => values[key] ?? "");
}

function formatDate(iso, locale) {
  return new Intl.DateTimeFormat(locale === "en" ? "en-GB" : "fr-FR", { day: "numeric", month: "long", year: "numeric" }).format(
    new Date(`${iso}T12:00:00`),
  );
}

/** Pages légales, FR et EN : CGV (/cgv), confidentialité (/confidentialite), mentions légales (/mentions-legales). */
const LEGAL_SLUGS = ["mentions-legales", "cgv", "confidentialite"];

export function LegalPage() {
  const c = useContent(legalPages);
  const locale = useLocale();
  const path = stripLocale(useLocation().pathname).replace(/^\/|\/$/g, "");
  const slug = LEGAL_SLUGS.includes(path) ? path : "cgv";
  const page = c.pages[slug];
  // Une section dont aucun paragraphe n'est complet n'est pas affichée (ni dans le sommaire)
  const sections = page.sections
    .map((s) => ({
      ...s,
      blocks: s.blocks
        .map((b) => (typeof b === "string" ? (complete(b) ? b : null) : { list: b.list.filter(complete) }))
        .filter((b) => b && (typeof b === "string" || b.list.length)),
    }))
    .filter((s) => s.blocks.length)
    // Numérotation recalculée : pas de trou quand une section est masquée
    .map((s, i) => ({ ...s, title: `${i + 1}. ${s.title.replace(/^\d+\.\s*/, "")}` }));

  return (
    <>
      <section aria-labelledby="legal-title" className="px-1 pt-1">
        <div className="rounded-[28px] bg-white px-5 pt-8 pb-14 sm:px-10 lg:px-12 xl:rounded-[34px] xl:pb-20">
          <div className="mx-auto max-w-6xl">
            <Breadcrumbs items={[{ label: `${page.title} ${page.highlight}` }]} />

            <header className="mt-10 max-w-3xl">
              <p className="text-[11px] font-semibold tracking-[0.2em] text-muted uppercase sm:text-xs sm:tracking-[0.24em]">{page.eyebrow}</p>
              <h1 id="legal-title" className="mt-4 text-[2.2rem] leading-[1.08] font-bold tracking-[-0.035em] text-ink sm:text-[3rem]">
                {page.title} <span className="text-brand">{page.highlight}</span>
              </h1>
              <p className="mt-5 text-base leading-relaxed text-ink/70 sm:text-lg">{page.intro}</p>
              <p className="mt-5 text-sm text-muted">
                {c.updated} <time dateTime={legal.updatedAt}>{formatDate(legal.updatedAt, locale)}</time>
              </p>
            </header>

            <div className="mt-12 grid gap-10 lg:grid-cols-[250px_minmax(0,1fr)] lg:gap-16">
              <nav aria-label={c.toc} className="lg:sticky lg:top-28 lg:self-start">
                <p className="text-xs font-bold tracking-[0.18em] text-muted uppercase">{c.toc}</p>
                <ol className="mt-4 grid gap-1 border-l border-line">
                  {sections.map((s) => (
                    <li key={s.id}>
                      <a
                        href={`#${s.id}`}
                        className="-ml-px block border-l-2 border-transparent py-1.5 pl-4 text-sm text-ink/70 transition-colors hover:border-gold hover:text-brand"
                      >
                        {s.title}
                      </a>
                    </li>
                  ))}
                </ol>
                <div className="mt-6 grid gap-2">
                  {LEGAL_SLUGS.filter((other) => other !== slug).map((other) => (
                    <Link
                      key={other}
                      to={localePath(`/${other}`, locale)}
                      className="group flex items-center gap-2 rounded-2xl bg-surface px-4 py-3 text-sm font-semibold text-ink transition-colors hover:bg-brand-soft"
                    >
                      <span className="flex-1">{c.pageNames[other]}</span>
                      <ArrowRight className="size-4 text-muted transition group-hover:translate-x-0.5 group-hover:text-brand" aria-hidden="true" />
                    </Link>
                  ))}
                </div>
              </nav>

              <div className="max-w-3xl">
                {sections.map((s) => (
                  <section key={s.id} id={s.id} aria-labelledby={`${s.id}-title`} className="scroll-mt-28 border-b border-line py-8 first:pt-0 last:border-0">
                    <h2 id={`${s.id}-title`} className="text-xl font-bold tracking-[-0.02em] text-ink sm:text-2xl">
                      {s.title}
                    </h2>
                    <div className="mt-4 grid gap-4 text-[15px] leading-relaxed text-ink/80 sm:text-base">
                      {s.blocks.map((b, i) =>
                        typeof b === "string" ? (
                          <p key={i}>
                            <Rich text={b} />
                          </p>
                        ) : (
                          <ul key={i} className="grid gap-2.5">
                            {b.list.map((item) => (
                              <li key={item} className="flex gap-3">
                                <span aria-hidden="true" className="mt-[0.6em] size-1.5 shrink-0 rounded-full bg-gold" />
                                <span>
                                  <Rich text={item} />
                                </span>
                              </li>
                            ))}
                          </ul>
                        ),
                      )}
                    </div>
                  </section>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="legal-help" className="px-1 py-1">
        <div className="rounded-[28px] bg-brand px-6 py-12 sm:px-12 xl:rounded-[34px]">
          <div className="mx-auto flex max-w-6xl flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 id="legal-help" className="text-2xl font-bold tracking-[-0.02em] text-white sm:text-3xl">
                {c.questions}
              </h2>
              <p className="mt-2 text-white/75">{c.questionsText}</p>
              <p className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm text-white/85">
                <a href={callHref(site.contact.phone)} className="inline-flex items-center gap-2 hover:text-gold">
                  <Phone className="size-4 text-gold" aria-hidden="true" />
                  {site.contact.phone}
                </a>
                <a href={`mailto:${site.contact.email}`} className="inline-flex items-center gap-2 hover:text-gold">
                  <Mail className="size-4 text-gold" aria-hidden="true" />
                  {site.contact.email}
                </a>
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <ButtonLink to={localePath("/contact", locale)} variant="gold" arrow={false} className="justify-center">
                {c.contact}
              </ButtonLink>
              <ButtonLink
                href={whatsappUrl(site.contact.whatsapp, `${greeting(locale)}${page.title} ${page.highlight}.`)}
                variant="ghostLight"
                icon={WhatsAppIcon}
                target="_blank"
                rel="noopener noreferrer"
                className="justify-center"
              >
                {c.whatsapp}
              </ButtonLink>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
