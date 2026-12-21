import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { ChevronDown, MessageCircleQuestion } from "lucide-react";
import { useTranslation } from "react-i18next";

import { WhatsAppIcon } from "~/components/icons/WhatsAppIcon";
import { brands } from "~/config/brands";
import { site } from "~/config/site";
import { cx } from "~/lib/cx";
import { whatsappUrl } from "~/lib/links";

/**
 * Bouton « Écrire sur WhatsApp » avec choix du service (accueil, hero).
 * Le visiteur choisit une marque : WhatsApp s'ouvre avec un message pré-rempli
 * qui nomme le service et la page d'origine (TDR §5).
 * Le menu s'ouvre vers le bas, ou vers le haut s'il manque de place dans le cadre du hero.
 * Se ferme avec Échap, un clic extérieur ou après un choix.
 */
export function WhatsAppPicker({ page, className }) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [up, setUp] = useState(false);
  const menuId = useId();
  const rootRef = useRef(null);
  const buttonRef = useRef(null);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onPointer = (e) => !rootRef.current?.contains(e.target) && setOpen(false);
    const onKey = (e) => {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // Sens d'ouverture : le hero coupe ce qui dépasse (overflow-hidden).
  useLayoutEffect(() => {
    if (!open) return;
    const button = buttonRef.current.getBoundingClientRect();
    const frame = rootRef.current.closest("[data-menu-frame]")?.getBoundingClientRect();
    const bottom = Math.min(frame?.bottom ?? window.innerHeight, window.innerHeight);
    const menuHeight = menuRef.current.offsetHeight + 8;
    setUp(bottom - button.bottom < menuHeight && button.top - (frame?.top ?? 0) > menuHeight);
  }, [open]);

  const items = [
    ...brands.map((b) => ({
      id: b.id,
      icon: b.icon,
      name: b.name,
      desc: t(`brands.${b.id}`),
      message: t("whatsappPicker.message", { service: b.name, page }),
    })),
    {
      id: "other",
      icon: MessageCircleQuestion,
      name: t("whatsappPicker.other"),
      desc: t("whatsappPicker.otherDesc"),
      message: t("whatsappPicker.otherMessage", { page }),
    },
  ];

  return (
    <div ref={rootRef} className={cx("relative", className)}>
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls={menuId}
        aria-haspopup="true"
        onClick={() => setOpen((o) => !o)}
        className={cx(
          "inline-flex w-full items-center justify-center gap-4 rounded-full px-5 py-3 text-[15px] font-semibold text-brand transition-colors duration-200 hover:bg-brand-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand sm:w-auto sm:justify-start",
          open && "bg-brand-soft",
        )}
      >
        <WhatsAppIcon className="size-5 shrink-0" />
        <span>{t("cta.whatsapp")}</span>
        <ChevronDown
          className={cx("size-4 transition-transform duration-200", open && "rotate-180")}
          aria-hidden="true"
        />
      </button>

      <div
        id={menuId}
        ref={menuRef}
        className={cx(
          "absolute left-0 z-30 w-full min-w-[300px] transition duration-200 sm:w-[380px]",
          up ? "bottom-full pb-2" : "top-full pt-2",
          open ? "visible opacity-100" : "pointer-events-none invisible opacity-0",
        )}
      >
        <div className="rounded-2xl border border-line bg-white p-2 shadow-[0_24px_48px_-16px_rgba(1,49,131,0.25)]">
          <p className="px-3 pt-2 pb-1 text-xs font-medium text-muted">
            {t("whatsappPicker.menu")}
          </p>
          <ul>
            {items.map(({ id, icon: Icon, name, desc, message }) => (
              <li key={id}>
                <a
                  href={whatsappUrl(site.contact.whatsapp, message)}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setOpen(false)}
                  data-track="whatsapp_click"
                  data-service={id}
                  className="flex items-center gap-3 rounded-xl p-2.5 transition-colors hover:bg-surface focus-visible:bg-surface focus-visible:outline-none"
                >
                  <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-gold-soft text-gold">
                    <Icon className="size-[18px]" aria-hidden="true" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold text-ink">{name}</span>
                    <span className="block truncate text-xs text-muted">{desc}</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
