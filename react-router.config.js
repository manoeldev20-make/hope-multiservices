import { publishedContent } from "./published-content.js";

/** Logements et véhicules qui ont leur page détaillée au départ (app/content/fiches.js). */
const DETAILS = { logements: ["villa-duplex-haie-vive"], vehicules: ["toyota-rav4"] };

/** Pages détaillées à pré-rendre : celles du tableau de bord (écrans Logements et Véhicules) dès qu'il a été modifié. */
async function detailPages() {
  const values = (await publishedContent())?.values ?? {};
  return Object.entries(DETAILS).flatMap(([kind, start]) => {
    const products = values[`catalogue:${kind}`];
    const ids = products ? products.filter((p) => p.page && !p.off).map((p) => p.id) : start;
    return ids.map((id) => `/conciergerie/${kind}/${id}`);
  });
}

/** Aperçus des deux versions de la page Signature (non indexés). */
const SIGNATURE_PREVIEWS = ["/signature/nuit", "/signature/classique"];

/** @type {import("@react-router/dev/config").Config} */
export default {
  // Site statique : chaque page publique est pré-rendue en HTML au build
  // (SEO, aperçus WhatsApp/Facebook, rapidité en 3G). Pas de serveur Node.
  ssr: false,
  async prerender({ getStaticPaths }) {
    const extra = [...(await detailPages()), ...SIGNATURE_PREVIEWS];
    return [...getStaticPaths(), ...extra, ...extra.map((path) => `/en${path}`)];
  },
};
