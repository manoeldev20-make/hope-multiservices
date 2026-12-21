import { QuotePage } from "~/components/pages/HubPages";
import { hubs } from "~/content/hubs";
import { pageMeta } from "~/lib/meta";

export const meta = pageMeta({ fr: hubs.fr.quote, en: hubs.en.quote });

/** « Demander un devis » : aiguille vers le bon formulaire, pré-rempli (FR et EN). */
export default function Quote() {
  return <QuotePage />;
}
