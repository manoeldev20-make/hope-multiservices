import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router";

import { useLocale } from "~/hooks/useLocale";
import { brandLink } from "~/lib/links";

/**
 * Lien vers une marque : page interne (Link) ou plateforme partenaire (Wavigo, nouvel onglet,
 * petite flèche ↗). Mêmes props qu'un lien (className, onClick…).
 */
export function BrandAnchor({ brand, children, showExternal = true, ...props }) {
  const locale = useLocale();
  const { to, ...external } = brandLink(brand, locale);
  if (to) {
    return (
      <Link to={to} {...props}>
        {children}
      </Link>
    );
  }
  return (
    <a {...external} {...props}>
      {children}
      {showExternal && <ArrowUpRight className="inline size-3.5 shrink-0 opacity-60" aria-hidden="true" />}
    </a>
  );
}
