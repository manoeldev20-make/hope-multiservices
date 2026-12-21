import GuidePage from "~/components/pages/GuidePage";
import { guideContent } from "~/content/guide";
import { pageMeta } from "~/lib/meta";

export const meta = pageMeta(guideContent);

/** Réserver un guide local · Vodun Days 2027 (FR et EN). Contenu : app/content/guide.js */
export default function Guide() {
  return <GuidePage />;
}
