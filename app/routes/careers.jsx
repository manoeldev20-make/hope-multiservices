import CareersPage from "~/components/pages/CareersPage";
import { careers } from "~/content/careers";
import { pageMeta } from "~/lib/meta";

export const meta = pageMeta(careers);

/** Page « Nous rejoindre » (FR et EN). Contenu : app/content/careers.js */
export default function Careers() {
  return <CareersPage />;
}
