import { cx } from "~/lib/cx";

/**
 * En-tête de section commun : ligne d'introduction en capitales espacées,
 * titre (fin en bleu de la marque), texte, filet doré.
 * `align` : "center" (par défaut) ou "left". `dark` : sur fond bleu.
 * `title` (optionnel) : titre complet (élément React), quand le mot mis en valeur
 * n'est pas à la fin ; remplace alors titleStart/titleHighlight.
 */
export function SectionHeading({
  id,
  eyebrow,
  title,
  titleStart,
  titleHighlight,
  text,
  align = "center",
  dark = false,
  className,
}) {
  const center = align === "center";
  return (
    <div className={cx(center && "mx-auto max-w-2xl text-center", className)}>
      {eyebrow && (
        <p
          className={cx(
            "text-[11px] font-semibold tracking-[0.2em] uppercase sm:text-xs sm:tracking-[0.24em]",
            dark ? "text-white/70" : "text-muted",
          )}
        >
          {eyebrow}
        </p>
      )}
      <h2
        id={id}
        className={cx(
          "mt-4 text-[2rem] leading-[1.1] font-bold tracking-[-0.03em] sm:text-5xl",
          dark ? "text-white" : "text-ink",
        )}
      >
        {title ?? (
          <>
            {titleStart}
            {titleHighlight && (
              <>
                {" "}
                <span className={dark ? "text-gold" : "text-brand"}>{titleHighlight}</span>
              </>
            )}
          </>
        )}
      </h2>
      {text && (
        <p
          className={cx(
            "mt-5 text-base leading-relaxed sm:text-lg",
            dark ? "text-white/80" : "text-ink/70",
          )}
        >
          {text}
        </p>
      )}
      <span
        aria-hidden="true"
        className={cx("mt-7 block h-[3px] w-14 rounded-full bg-gold", center && "mx-auto")}
      />
    </div>
  );
}
