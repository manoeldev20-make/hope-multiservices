import TourismPage from "~/components/pages/TourismPage";
import { tourismContent } from "~/content/tourism";
import { pageMeta } from "~/lib/meta";

export const meta = pageMeta(tourismContent);

/**
 * Page Tourisme (FR et EN), anciennement /vodun-days (redirection dans vercel.json).
 * Textes : app/content/tourism.js et app/content/vodunDays.js ; événements : app/config/tourism.js.
 */
export default function Tourisme() {
  return <TourismPage />;
}
