import { loadEnv } from "vite";

/**
 * Contenu publié depuis le tableau de bord, lu une seule fois à la construction du site (app/lib/editable.js) :
 * il est ainsi dans les pages pré-rendues (Google, aperçus WhatsApp). Serveur absent : null, le site garde ses valeurs de départ.
 */
export function publishedContent(mode = "production") {
  const api = loadEnv(mode, process.cwd(), "VITE_").VITE_API_URL?.replace(/\/$/, "");
  if (!api) return Promise.resolve(null);
  globalThis.__hopeContent ??= fetch(`${api}/content`, { headers: { Accept: "application/json" }, signal: AbortSignal.timeout(10000) })
    .then((response) => (response.ok ? response.json() : Promise.reject(new Error(`réponse ${response.status}`))))
    .catch((error) => {
      console.warn(`Contenu du tableau de bord non lu (${error.message}) : le site est construit avec ses textes de départ.`);
      return null;
    });
  return globalThis.__hopeContent;
}
