/** Titre et description d'une page : onglet, Google, aperçu WhatsApp ou Facebook. */
export const pageTags = (title, description) => [
  { title },
  { name: "description", content: description },
  { property: "og:title", content: title },
  { property: "og:description", content: description },
];

/**
 * Balises d'une page, selon la langue de l'URL.
 * `content` : objet { fr: { meta: { title, description } }, en: { … } } d'app/content.
 */
export function pageMeta(content) {
  return ({ location }) => {
    const lng = location.pathname === "/en" || location.pathname.startsWith("/en/") ? "en" : "fr";
    const { title, description } = (content[lng] ?? content.fr).meta;
    return pageTags(title, description);
  };
}
