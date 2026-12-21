import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router";

import { cx } from "~/lib/cx";

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand";

const variants = {
  // Pilule bleue, rond blanc avec flèche diagonale intégré à droite (référence)
  primary: "bg-brand text-white shadow-[0_10px_24px_-12px_rgba(1,49,131,0.6)] hover:bg-brand-dark",
  // Discret : texte bleu, fond teinté au survol
  secondary: "text-brand hover:bg-brand-soft",
  // Sur fond sombre : pilule blanche, rond bleu
  light: "bg-white text-brand shadow-[0_10px_24px_-12px_rgba(0,0,0,0.45)] hover:bg-brand-soft",
  // Sur fond bleu : pilule dorée, texte bleu (section diaspora)
  gold: "bg-gold text-brand shadow-[0_10px_24px_-12px_rgba(0,0,0,0.45)] hover:bg-[#dcbb4f]",
  // Sur fond sombre : lien blanc discret
  ghostLight: "text-white hover:bg-white/10",
};

/**
 * Bouton-lien. `to` = lien interne (React Router), `href` = lien externe.
 * `arrow` (primary) : rond blanc avec flèche ↗ qui pivote au survol ; `icon` : icône à gauche.
 * `size` : "md" (par défaut) ou "sm" (cartes).
 */
export function ButtonLink({
  to,
  href,
  variant = "primary",
  arrow = variant === "primary" || variant === "light",
  size = "md",
  icon: Icon,
  className,
  children,
  ...props
}) {
  const sm = size === "sm";
  const classes = cx(
    "group inline-flex items-center rounded-full font-semibold transition-colors duration-200",
    sm ? "gap-3 text-sm" : "gap-4 text-[15px]",
    arrow ? (sm ? "py-1 pr-1 pl-5" : "py-1.5 pr-1.5 pl-7") : "px-5 py-3",
    variants[variant],
    focusRing,
    className,
  );

  const content = (
    <>
      {Icon && <Icon className="size-5 shrink-0" />}
      <span>{children}</span>
      {arrow && (
        <span
          className={cx(
            "grid shrink-0 place-items-center rounded-full",
            variant === "light" ? "bg-brand text-white" : "bg-white text-brand",
            sm ? "size-8" : "size-10",
          )}
        >
          <ArrowUpRight
            className="size-[18px] transition-transform duration-300 group-hover:rotate-45"
            strokeWidth={2.25}
            aria-hidden="true"
          />
        </span>
      )}
    </>
  );

  if (to) {
    return (
      <Link to={to} className={classes} {...props}>
        {content}
      </Link>
    );
  }
  return (
    <a href={href} className={classes} {...props}>
      {content}
    </a>
  );
}

/**
 * Bouton en deux parties (référence d'en-tête) : pilule bleue + rond séparé
 * avec flèche ↗, qui pivote au survol. Un seul lien pour les deux.
 * `to` = lien interne, `href` = lien externe (WhatsApp).
 */
export function SplitButtonLink({ to, href, className, children, ...props }) {
  const Tag = to ? Link : "a";
  return (
    <Tag
      {...(to ? { to } : { href })}
      className={cx("group inline-flex items-center gap-1.5 rounded-full", focusRing, className)}
      {...props}
    >
      <span className="rounded-full bg-brand px-6 py-3 text-[15px] font-semibold text-white transition-colors duration-200 group-hover:bg-brand-dark">
        {children}
      </span>
      <span className="grid size-12 shrink-0 place-items-center rounded-full bg-brand text-white transition-colors duration-200 group-hover:bg-brand-dark">
        <ArrowUpRight
          className="size-5 transition-transform duration-300 group-hover:rotate-45"
          strokeWidth={2.25}
          aria-hidden="true"
        />
      </span>
    </Tag>
  );
}
