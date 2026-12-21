import { ServicesPage } from "~/components/pages/HubPages";
import { hubs } from "~/content/hubs";
import { pageMeta } from "~/lib/meta";

export const meta = pageMeta({ fr: hubs.fr.services, en: hubs.en.services });

/** Page « Nos services » : porte d'entrée vers les marques (FR et EN). */
export default function Services() {
  return <ServicesPage />;
}
