import HotessesPage from "~/components/pages/HotessesPage";
import { hotesses } from "~/content/hotesses";
import { pageMeta } from "~/lib/meta";

export const meta = pageMeta(hotesses);

/** Page Hope Welcome, Hôtesses & Services d'accueil (FR et EN). Contenu : app/content/hotesses.js */
export default function HotessesAccueil() {
  return <HotessesPage />;
}
