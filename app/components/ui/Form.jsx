import { ArrowUpRight, CircleCheck, Info } from "lucide-react";
import { useTranslation } from "react-i18next";

import { cx } from "~/lib/cx";

/*
  Champs de formulaire communs aux pages reconstruites, dans le style des formulaires
  du site (pages Contact et Entreprises) : champs teintés de bleu, bordure fine,
  astérisque dorée, bouton pilule bleu avec rond blanc et flèche.
*/

export const fieldClass =
  "w-full rounded-xl border border-line bg-brand-soft/60 px-4 text-[15px] text-ink placeholder:text-muted/80 transition-colors focus:border-brand focus:bg-white focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand/40 aria-[invalid=true]:border-red-600";

/** Libellé + champ + erreur éventuelle. */
export function Field({ label, required, optional, error, hint, htmlFor, className, children }) {
  const { t } = useTranslation();
  return (
    <div className={cx("block", className)}>
      <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-medium text-ink">
        {label}
        {required && (
          <span className="text-gold-dark" title={t("form.required")}>
            {" "}
            *
          </span>
        )}
        {optional && <span className="font-normal text-muted"> ({t("form.optional")})</span>}
      </label>
      {children}
      {hint && !error && <p className="mt-1.5 text-xs text-muted">{hint}</p>}
      {error && (
        <p id={htmlFor && `${htmlFor}-error`} className="mt-1.5 flex items-center gap-1.5 text-sm text-red-700">
          <Info className="size-4 shrink-0" aria-hidden="true" />
          {error}
        </p>
      )}
    </div>
  );
}

export function Input({ className, error, id, ...props }) {
  return (
    <input
      id={id}
      aria-invalid={error ? "true" : undefined}
      aria-describedby={error ? `${id}-error` : undefined}
      className={cx(fieldClass, "h-12", className)}
      {...props}
    />
  );
}

export function Select({ className, error, id, children, ...props }) {
  return (
    <select
      id={id}
      aria-invalid={error ? "true" : undefined}
      aria-describedby={error ? `${id}-error` : undefined}
      className={cx(fieldClass, "h-12 pr-10", className)}
      {...props}
    >
      {children}
    </select>
  );
}

export function Textarea({ className, id, rows = 4, ...props }) {
  return <textarea id={id} rows={rows} maxLength={3000} className={cx(fieldClass, "resize-y py-3", className)} {...props} />;
}

/** Case de consentement (loi n° 2017-20), obligatoire. id + error : message si la case n'est pas cochée. */
export function Consent({ className, children, id, error }) {
  const { t } = useTranslation();
  return (
    <div className={className}>
      <label className="flex items-start gap-3 text-sm leading-relaxed text-muted">
        <input
          id={id}
          type="checkbox"
          required
          aria-invalid={error ? "true" : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          className="mt-1 size-4 shrink-0 accent-[#013183]"
        />
        <span>{children ?? t("form.consent")}</span>
      </label>
      {error && (
        <p id={`${id}-error`} className="mt-1.5 flex items-center gap-1.5 text-sm text-red-700">
          <Info className="size-4 shrink-0" aria-hidden="true" />
          {error}
        </p>
      )}
    </div>
  );
}

/** Piège à robots : champ invisible qu'un visiteur ne remplit jamais (contrôlé par le serveur). */
export function Trap() {
  return (
    <div aria-hidden="true" className="absolute -left-[9999px]">
      <input type="text" name="website" tabIndex={-1} autoComplete="off" />
    </div>
  );
}

/** Bouton d'envoi : pilule bleue, rond blanc avec flèche. */
export function SubmitButton({ children, disabled, className, ...props }) {
  return (
    <button
      type="submit"
      disabled={disabled}
      className={cx(
        "group inline-flex shrink-0 items-center justify-between gap-4 self-start rounded-full bg-brand py-1.5 pr-1.5 pl-6 text-[15px] font-semibold text-white shadow-[0_10px_24px_-12px_rgba(1,49,131,0.6)] transition-colors hover:bg-brand-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:opacity-60",
        className,
      )}
      {...props}
    >
      <span>{children}</span>
      <span className="grid size-10 place-items-center rounded-full bg-white text-brand">
        <ArrowUpRight
          className="size-[18px] transition-transform duration-300 group-hover:rotate-45"
          strokeWidth={2.25}
          aria-hidden="true"
        />
      </span>
    </button>
  );
}

/**
 * Message affiché après l'envoi (title, text).
 * link : site sans serveur, l'e-mail est ouvert dans la messagerie du visiteur ; il lui reste à l'envoyer (mailText).
 */
export function FormSuccess({ title, text, mailText, link, reference, onReset, resetLabel }) {
  const { t } = useTranslation();
  return (
    <div role="status" className="rounded-3xl bg-white p-8 text-center shadow-[0_24px_60px_-30px_rgba(1,49,131,0.3)] ring-1 ring-line sm:p-10">
      <span className="mx-auto grid size-14 place-items-center rounded-full bg-brand text-gold">
        <CircleCheck className="size-7" aria-hidden="true" />
      </span>
      <h3 className="mt-5 text-2xl font-bold tracking-[-0.02em] text-ink">{link ? t("form.readyTitle") : (title ?? t("form.sentTitle"))}</h3>
      <p className="mx-auto mt-3 max-w-md text-[15px] leading-relaxed text-muted">
        {link ? (mailText ?? t("form.readyText")) : (text ?? t("form.sentText"))}
      </p>
      {reference && <p className="mt-4 text-sm font-semibold text-brand">{t("form.reference", { reference })}</p>}
      {link && (
        <p className="mt-4 text-sm text-muted">
          {t("form.mailHint")}{" "}
          <a href={link} className="font-semibold text-brand underline underline-offset-4">
            {t("form.openMail")}
          </a>
        </p>
      )}
      {onReset && (
        <button
          type="button"
          onClick={onReset}
          className="mt-6 rounded-full px-5 py-2.5 text-sm font-semibold text-brand transition-colors hover:bg-brand-soft"
        >
          {resetLabel ?? t("form.again")}
        </button>
      )}
    </div>
  );
}

/** Envoi impossible : message, et la même demande prête à partir par e-mail. */
export function FormError({ message, link, className }) {
  const { t } = useTranslation();
  return (
    <p role="alert" className={cx("text-sm text-red-700", className)}>
      {message ?? t("form.error")}{" "}
      <a href={link} className="font-semibold underline underline-offset-4">
        {t("form.sendMail")}
      </a>
    </p>
  );
}

/** Carte qui entoure un formulaire (fond doré léger, comme Contact et Entreprises). */
export function FormCard({ className, children }) {
  return (
    <div
      className={cx(
        "rounded-3xl bg-gold-soft/60 p-6 shadow-[0_24px_60px_-30px_rgba(1,49,131,0.3)] ring-1 ring-gold/20 sm:p-10 lg:p-12",
        className,
      )}
    >
      {children}
    </div>
  );
}
