import { FaqPage } from "~/components/pages/FaqPage";
import { faqContent } from "~/content/faq";
import { pageMeta } from "~/lib/meta";

export const meta = pageMeta(faqContent);

/** Questions fréquentes, FR et EN. Textes : app/content/faq.js et les FAQ des autres pages. */
export default function Faq() {
  return <FaqPage />;
}
