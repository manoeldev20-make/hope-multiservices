import { useEffect, useId, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play, X } from "lucide-react";
import { Link } from "react-router";

import { WhatsAppIcon } from "~/components/icons/WhatsAppIcon";
import { site } from "~/config/site";
import { tr } from "~/hooks/useContent";
import { useLocale } from "~/hooks/useLocale";
import { cx } from "~/lib/cx";
import { photoFocus } from "~/lib/editable";
import { greeting } from "~/lib/forms";
import { localePath, whatsappUrl } from "~/lib/links";
import { daysLeft, TARGETS } from "~/lib/popup";

const LABELS = {
  fr: { close: "Fermer", previous: "Photo précédente", next: "Photo suivante", photo: (n) => `Photo ${n}`, pause: "Arrêter le défilement", play: "Reprendre le défilement" },
  en: { close: "Close", previous: "Previous photo", next: "Next photo", photo: (n) => `Photo ${n}`, pause: "Stop the slideshow", play: "Resume the slideshow" },
};

/** Fenêtre d'annonce. Fermeture : croix, touche Échap, clic à côté ou choix d'un bouton. */
export default function EventPopup({ popup, onClose }) {
  const locale = useLocale();
  const id = useId();
  const dialog = useRef(null);
  const close = useRef(null);
  const L = LABELS[locale];
  const text = (key) => tr(popup[key], locale) || "";
  const photos = (popup.photos ?? []).filter((p) => p.src);
  const poster = popup.layout === "affiche";
  const hope = popup.ambiance === "hope";
  const countdown = daysLeft(popup.until, locale);

  useEffect(() => {
    const el = dialog.current;
    el.showModal();
    close.current.focus({ preventScroll: true });
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden"; // la page ne défile pas derrière
    return () => {
      document.body.style.overflow = overflow;
      el.close();
    };
  }, []);

  const button = (label, target, main) => {
    if (!label || !target) return null;
    const props = {
      onClick: onClose,
      "data-track": "popup_click",
      "data-service": popup.id,
      className: cx(
        "inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full px-6 py-3 text-center text-[15px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white",
        main ? (hope ? "bg-gold text-brand hover:bg-[#dcbb4f]" : "bg-vd-gold-light text-vd-night hover:bg-white") : "text-white ring-1 ring-white/40 ring-inset hover:bg-white/10",
      ),
    };
    if (TARGETS[target]) return <Link to={localePath(TARGETS[target], locale)} {...props}>{label}</Link>;
    const whatsapp = target === "whatsapp";
    const href = whatsapp ? whatsappUrl(site.contact.whatsapp, `${greeting(locale)}${text("message") || text("title")}`) : popup.url;
    if (!href) return null;
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" {...props}>
        {whatsapp && <WhatsAppIcon className="size-5" />}
        {label}
      </a>
    );
  };
  const main = button(text("cta"), popup.target, true);
  const second = button(text("cta2"), popup.target2, false);

  return (
    <dialog
      ref={dialog}
      aria-labelledby={id}
      data-ambiance={popup.ambiance}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => e.target === dialog.current && onClose()}
      className={cx(
        "popup m-auto max-h-[calc(100dvh-1.5rem)] w-[calc(100vw-1.5rem)] overflow-hidden rounded-[28px] p-0 text-white shadow-2xl",
        hope ? "bg-brand" : "bg-vd-night",
        poster ? "max-w-lg" : photos.length ? "max-w-md md:max-w-[56rem]" : "max-w-lg",
      )}
    >
      <div className={cx("grid max-h-[calc(100dvh-1.5rem)] overflow-y-auto", !poster && photos.length > 0 && "md:grid-cols-[1.05fr_1fr]")}>
        {photos.length > 0 && <Carousel photos={photos} every={popup.every} poster={poster} locale={locale} L={L} />}
        <div className={cx("relative flex flex-col justify-center", poster ? "p-5 sm:p-6" : "px-6 pt-7 pb-6 sm:px-9 md:py-14")}>
          {!hope && !poster && <span aria-hidden="true" className="vd-weave absolute inset-x-0 top-0 h-2" />}
          {!poster && countdown && <p className={cx("mb-4 w-fit rounded-full px-3 py-1 text-xs font-bold", hope ? "bg-gold text-brand" : "bg-vd-gold-light text-vd-night")}>{countdown}</p>}
          {!poster && text("eyebrow") && <p className={cx("text-sm font-semibold", hope ? "text-gold" : "text-vd-gold-light")}>{text("eyebrow")}</p>}
          <h2 id={id} className={poster ? "sr-only" : "mt-2 text-[1.75rem] leading-[1.12] font-bold tracking-[-0.03em] text-balance text-white sm:text-[2.1rem]"}>
            {text("title")}
          </h2>
          {!poster && text("text") && <p className="mt-3 text-[15px] leading-relaxed whitespace-pre-line text-white/85 sm:text-base">{text("text")}</p>}
          {(main || second) && <div className={cx("flex flex-col gap-2.5 sm:flex-row", !poster && "mt-6", !poster && photos.length > 0 && "md:flex-col")}>{main}{second}</div>}
        </div>
      </div>
      <button
        ref={close}
        type="button"
        onClick={onClose}
        aria-label={L.close}
        className="absolute top-3 right-3 z-10 grid size-11 place-items-center rounded-full bg-black/55 text-white backdrop-blur transition-colors hover:bg-black/75 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
      >
        <X className="size-5" aria-hidden="true" />
      </button>
    </dialog>
  );
}

/** Photos à faire défiler : au doigt, avec les flèches, les points, ou toutes seules toutes les `every` secondes. */
function Carousel({ photos, every, poster, locale, L }) {
  const track = useRef(null);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(() => every > 0 && !window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [held, setHeld] = useState(false); // souris dessus ou bouton actif : la photo reste
  const many = photos.length > 1;

  const go = (i, smooth = true) => {
    const el = track.current;
    el.scrollTo({ left: ((i + photos.length) % photos.length) * el.clientWidth, behavior: smooth ? "smooth" : "instant" });
  };
  useEffect(() => {
    if (!many || !playing || held) return;
    const timer = setInterval(() => go(Math.round(track.current.scrollLeft / track.current.clientWidth) + 1), every * 1000);
    return () => clearInterval(timer);
  });

  const round = "grid size-10 place-items-center rounded-full bg-black/45 text-white backdrop-blur transition-colors hover:bg-black/70 focus-visible:outline-2 focus-visible:outline-white";
  return (
    <div className="relative min-w-0 bg-black/25" onMouseEnter={() => setHeld(true)} onMouseLeave={() => setHeld(false)} onFocus={() => setHeld(true)} onBlur={() => setHeld(false)}>
      <ul
        ref={track}
        tabIndex={-1}
        onScroll={(e) => setIndex(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
        className={cx("flex h-full snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden", !poster && "max-md:h-[clamp(9rem,36dvh,18rem)] md:min-h-[30rem]")}
      >
        {photos.map((photo, i) => (
          <li key={i} aria-hidden={i !== index} className={cx("relative w-full shrink-0 snap-center", poster && "grid place-items-center")}>
            <img
              src={photo.src.split("#")[0]}
              alt={tr(photo.alt, locale) || ""}
              style={{ objectPosition: photoFocus(photo.src) }}
              className={poster ? "max-h-[calc(100dvh-9.5rem)] w-full object-contain" : "absolute inset-0 size-full object-cover"}
            />
          </li>
        ))}
      </ul>
      {many && (
        <>
          <button type="button" onClick={() => go(index - 1)} aria-label={L.previous} className={cx(round, "absolute top-1/2 left-3 -translate-y-1/2")}><ChevronLeft className="size-5" aria-hidden="true" /></button>
          <button type="button" onClick={() => go(index + 1)} aria-label={L.next} className={cx(round, "absolute top-1/2 right-3 -translate-y-1/2")}><ChevronRight className="size-5" aria-hidden="true" /></button>
          <div className="absolute inset-x-0 bottom-3 flex items-center justify-center gap-1">
            <div className="flex items-center rounded-full bg-black/45 px-2 backdrop-blur">
              {photos.map((_, i) => (
                <button key={i} type="button" onClick={() => go(i)} aria-label={L.photo(i + 1)} aria-current={i === index || undefined} className="grid h-8 w-5 place-items-center">
                  <span className={cx("h-2 rounded-full transition-all", i === index ? "w-4 bg-white" : "w-2 bg-white/55")} />
                </button>
              ))}
              {every > 0 && (
                <button type="button" onClick={() => setPlaying(!playing)} aria-label={playing ? L.pause : L.play} className="ml-1 grid size-8 place-items-center text-white">
                  {playing ? <Pause className="size-3.5 fill-current" aria-hidden="true" /> : <Play className="size-3.5 fill-current" aria-hidden="true" />}
                </button>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
