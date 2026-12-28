/**
 * Chemin d'une page dans la langue voulue. Toutes les pages existent en français
 * (sans préfixe) et en anglais (sous /en). Les ancres et paramètres sont conservés.
 */
export function localePath(path, locale) {
  if (locale !== "en" || /^(https?:|mailto:|tel:)/.test(path)) return path;
  if (path === "/") return "/en";
  if (path.startsWith("/#") || path.startsWith("/?")) return `/en${path.slice(1)}`;
  return `/en${path}`;
}

/**
 * Props d'un lien vers une marque : page interne, ou plateforme externe (Wavigo, nouvel onglet).
 * À utiliser avec <ButtonLink {...brandLink(brand, locale)}> ou en choisissant Link / <a>.
 */
export function brandLink(brand, locale) {
  if (brand.external) {
    return {
      href: brand.externalUrl[locale] ?? brand.externalUrl.fr,
      target: "_blank",
      rel: "noopener noreferrer",
    };
  }
  return { to: localePath(`/${brand.slug}`, locale) };
}

/** Chemin sans le préfixe de langue : "/en/contact" → "/contact". */
export function stripLocale(pathname) {
  if (pathname === "/en" || pathname === "/en/") return "/";
  return pathname.startsWith("/en/") ? pathname.slice(3) : pathname;
}

/**
 * Lien WhatsApp avec message pré-rempli (TDR §6.1).
 * Tant que le numéro n'est pas fourni, wa.me ouvre le choix du contact.
 */
export function whatsappUrl(number, message) {
  return `https://wa.me/${String(number ?? "").replace(/\D/g, "")}?text=${encodeURIComponent(message)}`;
}

/** Lien d'appel en un clic ; à défaut de numéro, renvoie vers la page Contact. */
export function callHref(phone, locale) {
  return phone ? `tel:${phone.replace(/\s/g, "")}` : localePath("/contact", locale);
}
