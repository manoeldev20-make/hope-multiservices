/**
 * Fiches de la Conciergerie à pré-rendre (une ligne par fiche).
 * À compléter quand une fiche est ajoutée dans app/content/fiches.js.
 */
const FICHES = [
  "/conciergerie/logements/villa-duplex-haie-vive",
  "/conciergerie/vehicules/toyota-rav4",
];

/** Aperçus des deux versions de la page Signature (non indexés). */
const SIGNATURE_PREVIEWS = ["/signature/nuit", "/signature/classique"];

/** @type {import("@react-router/dev/config").Config} */
export default {
  // Site statique : chaque page publique est pré-rendue en HTML au build
  // (SEO, aperçus WhatsApp/Facebook, rapidité en 3G). Pas de serveur Node.
  ssr: false,
  async prerender({ getStaticPaths }) {
    const extra = [...FICHES, ...SIGNATURE_PREVIEWS];
    return [...getStaticPaths(), ...extra, ...extra.map((path) => `/en${path}`)];
  },
};
