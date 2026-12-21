import VodunDaysPage from "~/components/pages/VodunDaysPage";
import { vodunDaysContent } from "~/content/vodunDays";
import { pageMeta } from "~/lib/meta";

export const meta = pageMeta(vodunDaysContent);

/** Page Vodun Days 2027 (FR et EN). Contenu : app/content/vodunDays.js */
export default function VodunDays() {
  return <VodunDaysPage />;
}
