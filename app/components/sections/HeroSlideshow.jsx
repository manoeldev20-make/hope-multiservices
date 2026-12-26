import { useEffect, useState } from "react";
import { Pause, Play } from "lucide-react";
import { useTranslation } from "react-i18next";

import careClean960 from "~/assets/images/hero-care-clean-960.webp";
import careClean1920 from "~/assets/images/hero-care-clean-1920.webp";
import conciergerie960 from "~/assets/images/hero-conciergerie-960.webp";
import conciergerie1920 from "~/assets/images/hero-conciergerie-1920.webp";
import hotesses960 from "~/assets/images/hotesses-960.webp";
import hotesses1920 from "~/assets/images/hotesses-hero.webp";
import signature960 from "~/assets/images/hero-signature-960.webp";
import signature1920 from "~/assets/images/hero-signature-1920.webp";
import wavigo960 from "~/assets/images/hero-wavigo-960.webp";
import wavigo1920 from "~/assets/images/hero-wavigo-1920.webp";
import { getBrand } from "~/config/brands";
import { BrandAnchor } from "~/components/ui/BrandAnchor";
import { cx } from "~/lib/cx";

/*
  Photos provisoires (Unsplash, licence gratuite), une par marque — à remplacer
  par les photos réelles de l'équipe. Crédits : docs/FICHE_REFERENCE.md.
  Les fichiers sont au format 3:2, comme le cadre : chaque photo est visible en entier.
  - mirror : image inversée horizontalement
*/
const SLIDES = [
  // Équipe Hope Signature (photo fournie par Manoel le 21/12/2026, 735 px de large : à remplacer par une version HD)
  { brand: "signature", src: [signature960, signature1920] },
  { brand: "care-clean", src: [careClean960, careClean1920] },
  // Majordome en uniforme bleu et or avec service en chambre (Pexels) : conciergerie haut de gamme.
  // Inversée pour placer la scène à droite du texte.
  { brand: "conciergerie", src: [conciergerie960, conciergerie1920], mirror: true },
  // Hôtesse en uniforme bleu (Pexels) : Hope Welcome
  { brand: "hotesses-accueil", src: [hotesses960, hotesses1920] },
  // Balade en pirogue (Pexels, Accra) : l'expérience Wavigo
  { brand: "wavigo", src: [wavigo960, wavigo1920] },
];

const INTERVAL = 6000; // ms entre deux photos
const LOAD_OTHERS_AFTER = 1500; // ms : les autres photos se chargent après la première

export function HeroSlideshow() {
  const { t } = useTranslation();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // Pas de défilement automatique si l'utilisateur limite les animations
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setPaused(true);
    const id = setTimeout(() => setReady(true), LOAD_OTHERS_AFTER);
    return () => clearTimeout(id);
  }, []);

  useEffect(() => {
    if (paused || !ready) return;
    const id = setTimeout(() => setIndex((i) => (i + 1) % SLIDES.length), INTERVAL);
    return () => clearTimeout(id);
  }, [index, paused, ready]);

  const current = getBrand(SLIDES[index].brand);
  const CurrentIcon = current.icon;

  return (
    // Mobile : carte 3:2 sous le texte (photo entière).
    // Ordinateur : 74 % droits du bloc (format proche du 3:2, photo quasi entière),
    // fondue vers la gauche dans le blanc cassé du bloc.
    <figure className="relative mx-6 mb-6 aspect-[3/2] overflow-hidden rounded-2xl bg-surface sm:mx-10 sm:mb-10 lg:absolute lg:inset-y-0 lg:right-0 lg:m-0 lg:aspect-auto lg:w-[74%] lg:rounded-none lg:bg-transparent">
      {SLIDES.map((slide, i) => {
        if (i > 0 && !ready) return null;
        const [src960, src1920] = slide.src;
        return (
          <div
            key={slide.brand}
            aria-hidden={i !== index}
            className={cx(
              "absolute inset-0 transition-opacity duration-[1200ms] ease-out",
              i === index ? "opacity-100" : "opacity-0",
            )}
          >
            <div className={cx("size-full", slide.mirror && "-scale-x-100")}>
              <img
                src={src1920}
                srcSet={`${src960} 960w, ${src1920} 1920w`}
                sizes="(min-width: 1024px) 75vw, 100vw"
                alt={t(`hero.slides.${slide.brand}`)}
                width="1920"
                height="1280"
                loading={i === 0 ? "eager" : "lazy"}
                fetchPriority={i === 0 ? "high" : "auto"}
                className={cx("size-full object-cover", i === 0 && "motion-safe:animate-hero-zoom")}
              />
            </div>
          </div>
        );
      })}

      {/* Fondu vers la gauche (lisibilité du texte) ; en haut, la bande vitrée de l'en-tête suffit */}
      <div
        aria-hidden="true"
        className="absolute inset-0 hidden bg-[linear-gradient(90deg,#f2f2ef_0%,#f2f2ef_14%,rgba(242,242,239,0.82)_30%,rgba(242,242,239,0)_56%)] lg:block"
      />

      {/* Marque illustrée + commandes du diaporama */}
      <div className="absolute right-3 bottom-3 z-20 flex items-center gap-3 rounded-full bg-white/90 py-1 pr-1 pl-3.5 shadow-[0_8px_24px_-12px_rgba(1,49,131,0.35)] backdrop-blur-md lg:right-6 lg:bottom-6">
        <BrandAnchor
          brand={current}
          showExternal={false}
          className="flex items-center gap-2 text-sm font-medium whitespace-nowrap text-ink transition-colors hover:text-brand"
        >
          <CurrentIcon className="size-4 text-gold" aria-hidden="true" />
          {current.name}
        </BrandAnchor>

        <span className="h-4 w-px bg-line" aria-hidden="true" />

        <div className="flex items-center" role="group" aria-label={t("hero.slidesLabel")}>
          {SLIDES.map((slide, i) => (
            <button
              key={slide.brand}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={t("hero.showSlide", { name: getBrand(slide.brand).name })}
              aria-current={i === index ? "true" : undefined}
              className="group grid h-8 place-items-center px-1"
            >
              <span
                className={cx(
                  "block h-1.5 rounded-full transition-all duration-300",
                  i === index ? "w-5 bg-brand" : "w-1.5 bg-ink/25 group-hover:bg-ink/50",
                )}
              />
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-label={paused ? t("hero.play") : t("hero.pause")}
          className="grid size-8 place-items-center rounded-full text-brand transition-colors hover:bg-brand-soft"
        >
          {paused ? (
            <Play className="size-3.5" fill="currentColor" aria-hidden="true" />
          ) : (
            <Pause className="size-3.5" fill="currentColor" aria-hidden="true" />
          )}
        </button>
      </div>
    </figure>
  );
}
