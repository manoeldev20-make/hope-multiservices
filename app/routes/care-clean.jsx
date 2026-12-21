import CareCleanPage from "~/components/pages/CareCleanPage";
import { careClean } from "~/content/careClean";
import { pageMeta } from "~/lib/meta";

export const meta = pageMeta(careClean);

/** Page Hope Care & Clean (FR et EN). Contenu : app/content/careClean.js */
export default function CareClean() {
  return <CareCleanPage />;
}
